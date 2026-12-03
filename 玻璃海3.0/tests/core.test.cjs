const { test } = require('node:test');
const assert = require('node:assert/strict');
const root = '../src/game/';
require(root+'content.js');
require(root+'save.js');
require(root+'engine.js');
require(root+'home.js');
require(root+'travel.js');
require(root+'adapters.js');
const { ContentRegistry, stageContent, SaveManager, GameState, Router, SceneAdapter, SAVE_KEY, LEGACY_KEY } = globalThis.GlassSea;

function memory(initial={}) {
  const store = new Map(Object.entries(initial));
  return { getItem:k=>store.get(k) ?? null, setItem:(k,v)=>store.set(k,v), removeItem:k=>store.delete(k) };
}
const registry = new ContentRegistry(stageContent);
const old = {
  entries:[{id:'entry-a',note:'仅本人可见',date:'2026-11-30',created:90,photo:'data:image/webp;base64,YQ==',tags:'潮声',mood:'calm',star:true,important:false}],
  bottles:[{id:'letter-a', note:'未来你好', created:91,openDate:'2026-12-01',opened:false}],
  favorites:['aju/0'],progress:{aju:1},prefs:{scene:'night',reduced:true,levels:{waves:12}}
};
const setup = storage => new SaveManager(storage,registry,{clock:()=>1024});
const play = storage => new GameState(setup(storage),registry);
const ids = {region:'chulan',story:'first-tide',fish:'shoal',shell:'ripple-shell',lamp:'stone-lamp'};

test('v1 migration preserves all fields, photos and the source across repeated startup',()=>{
  const src=JSON.stringify(old), storage=memory({[LEGACY_KEY]:src});
  const first=setup(storage);
  assert.equal(first.status,'migrated');
  const saved=storage.getItem(SAVE_KEY);
  assert.equal(JSON.parse(saved).version,4);
  for(const key of ['entries','bottles','favorites','progress']) assert.deepEqual(first.legacy()[key],old[key]);
  assert.equal(first.legacy().prefs.levels.waves,12);
  assert.equal(first.legacy().prefs.reduced,true);
  assert.deepEqual(setup(storage).legacy(),first.legacy());
  assert.equal(storage.getItem(SAVE_KEY),saved);
  assert.equal(storage.getItem(LEGACY_KEY),src);
});
test('corruption and future versions are protected; unavailable storage is explicit',()=>{
  for(const raw of ['{ broken','{"version":999}']) {
    const storage=memory({[SAVE_KEY]:raw,[LEGACY_KEY]:JSON.stringify(old)});
    const save=setup(storage);
    assert.equal(save.status,'read-only');
    assert.equal(save.writeLegacy(old).ok,false);
    assert.equal(storage.getItem(SAVE_KEY),raw);
  }
  const badLegacy=memory({[LEGACY_KEY]:'{"entries":[null]}'});
  assert.equal(setup(badLegacy).status,'read-only');
  const unavailable=setup({getItem:()=>{throw Error('unavailable')}});
  assert.equal(unavailable.status,'session');
  assert.equal(unavailable.writeLegacy(old).ok,true);
});
test('invalid IDs, out-of-order commands, double pickup and stale taps are harmless',()=>{
  const game=play(memory());
  const seen=[];
  game.events.on('*',e=>seen.push(e.type));
  assert.equal(game.enterRegion('missing').ok,false);
  assert.equal(game.discover(ids.shell).ok,false);
  assert.equal(game.enterRegion(ids.region).ok,true);
  assert.equal(game.startStory(ids.story).ok,true);
  assert.equal(game.advance(ids.story,'shore','continue').ok,true);
  assert.equal(game.advance(ids.story,'watch','continue').ok,false);
  assert.equal(game.discover(ids.fish).ok,true);
  assert.equal(game.discover(ids.fish).changed,false);
  assert.equal(game.advance(ids.story,'watch','continue').ok,true);
  assert.equal(game.discover(ids.shell).ok,true);
  assert.equal(game.discover(ids.shell).changed,false);
  assert.equal(game.snapshot().inventory[ids.shell].quantity,1);
  assert.equal(seen.filter(type=>type==='DISCOVERY_FOUND').length,2);
  assert.equal(seen.filter(type=>type==='ITEM_ACQUIRED').length,1);
});
test('story branches differ and a reopened save continues from the same node with one chapter reward',()=>{
  const lines=[];
  for(const choice of ['listen','sketch']){
    const storage=memory();
    let game=play(storage);
    game.enterRegion(ids.region);game.startStory(ids.story);
    game.advance(ids.story,'shore','continue');
    game.discover(ids.fish);game.advance(ids.story,'watch','continue');
    game.discover(ids.shell);game.advance(ids.story,'shell','continue');
    game.advance(ids.story,'reply',choice);
    const progress=game.story(ids.story);
    assert.equal(progress.vars.reply,choice);
    lines.push(registry.get('stories',ids.story).nodes[progress.node].text);
    game=play(storage);
    assert.deepEqual(game.story(ids.story),progress);
    game.advance(ids.story,progress.node,'continue');
    assert.equal(game.story(ids.story).completed,true);
    assert.equal(game.advance(ids.story,progress.node,'continue').changed,false);
    assert.equal(game.snapshot().inventory[ids.lamp].quantity,1);
    assert.equal(game.markRead('first-light').ok,true);
    assert.equal(game.snapshot().collection['first-light'].read,true);
  }
  assert.notEqual(...lines);
});
test('quota and stale tabs fail without state mutation or events',()=>{
  const storage=memory();
  const a=play(storage),b=play(storage);
  let emitted=0;a.events.on('*',()=>emitted++);
  const set=storage.setItem;
  storage.setItem=()=>{throw Error('quota')};
  assert.equal(a.enterRegion(ids.region).ok,false);
  assert.equal(a.snapshot().region,null);
  assert.equal(emitted,0);
  storage.setItem=set;
  a.enterRegion(ids.region);
  assert.equal(b.enterRegion(ids.region).code,'conflict');
  assert.equal(play(storage).snapshot().region,ids.region);
});
test('independent portable backups validate before replacing and private content never enters game events',()=>{
  const save=setup(memory()), game=new GameState(save,registry);
  const events=[];game.events.on('*',e=>events.push(e));
  assert.equal(save.importBackup(old).ok,true);
  game.enterRegion(ids.region);game.discover(ids.fish);
  const gameBackup=save.exportBackup('game'), privateBackup=save.exportBackup('private');
  assert.equal(JSON.stringify(gameBackup).includes('仅本人可见'),false);
  assert.equal(JSON.stringify(events).includes('仅本人可见'),false);
  assert.equal(JSON.stringify(privateBackup).includes('仅本人可见'),true);
  const copied=setup(memory());
  assert.equal(copied.importBackup(gameBackup).ok,true);
  assert.equal(copied.legacy().entries.length,0);
  assert.equal(copied.importBackup(privateBackup).ok,true);
  assert.equal(copied.legacy().entries.length,1);
  const malformed=structuredClone(gameBackup);malformed.game.inventory.corrupt={quantity:-1};
  assert.equal(copied.importBackup(malformed).ok,false);
  assert.deepEqual(copied.exportBackup('game').game,gameBackup.game);
  assert.equal(copied.clear('private').ok,true);
  assert.equal(copied.legacy().entries.length,0);
  assert.deepEqual(copied.exportBackup('game').game,gameBackup.game);
});
test('registry rejects broken content links and IDs',()=>{
  const invalid = structuredClone(stageContent);
  invalid.discoveries.shoal.reward.items=['unknown'];
  assert.throws(()=>new ContentRegistry(invalid),/unknown/);
  const other = structuredClone(stageContent);
  other.stories['first-tide'].nodes.reply.options.listen.next='missing';
  assert.throws(()=>new ContentRegistry(other),/missing/);
});


test('legacy scene accepts only well-formed messages from the sandboxed frame',()=>{
  const source={};
  const base={source,origin:'null'};
  assert.equal(SceneAdapter.readLegacyMessage({...base,data:{glassScene:'selection',site:'0',light:'dawn'}},source),null);
  assert.equal(SceneAdapter.readLegacyMessage({...base,origin:'https://test.invalid',data:{glassScene:'ready'}},source),null);
  assert.equal(SceneAdapter.readLegacyMessage({...base,source:{},data:{glassScene:'ready'}},source),null);
  assert.deepEqual(SceneAdapter.readLegacyMessage({...base,data:{glassScene:'selection',site:0,light:'dawn',private:'discarded'}},source),{glassScene:'selection',site:0,light:'dawn'});
  assert.equal(Router.resolve('#journey'),'journey');
  assert.equal(Router.resolve('#__proto__'),'ocean');
});
test('content IDs cannot collide with inherited object properties',()=>{
  const invalid=structuredClone(stageContent);
  invalid.items.constructor={title:'reserved'};
  assert.throws(()=>new ContentRegistry(invalid),/constructor/);
});
