const {test}=require('node:test');
const assert=require('node:assert/strict');
for(const file of ['content','world-content','solar-data','calendar','go','workshop-content','wellness-model','wellness-content','save','engine','home','travel','craft','adapters'])require('../src/game/'+file+'.js');
const api=GlassSea;
const registry=new api.ContentRegistry(api.contentForRelease);
function open(){
  const map=new Map(),storage={getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)};
  const save=new api.SaveManager(storage,registry,{clock:()=>12345});
  return {save,storage,game:new api.GameState(save,registry)};
}
test('four independent poetry sessions pause, skip, finish and ignore backwards clocks',()=>{
  assert.equal(api.poems.length,4);
  assert.ok(api.poems.every(item=>item.credit&&item.source&&item.cues.length>=3));
  let time=1000;
  const t=new api.WellnessTimeline(()=>time);
  t.start([2000,3000,4000]);
  time+=500;t.pause();
  time+=6000;assert.equal(t.update().remaining,1500);
  t.resume();time+=1100;assert.equal(t.update().remaining,400);
  time-=700;assert.equal(t.update().remaining,400);
  t.skip();assert.equal(t.update().index,1);
  t.skip();assert.equal(t.update().index,2);
  time+=4700;assert.equal(t.update().status,'ended');
  assert.equal(t.update().remaining,0);
});
test('seek and quiet destinations route without mixing their navigation',()=>{
  assert.equal(api.Router.resolve('#poem/moon'),'poem');
  assert.equal(api.experienceFor('poem'),'quiet');
  assert.equal(api.experienceFor('journal'),'quiet');
  assert.equal(api.experienceFor('workshop'),'seek');
});
test('v5 migration preserves notes and standalone pearls stay private when a colour-only pattern enters the game',()=>{
  const {save,storage,game}=open();
  const legacy=save.legacy();
  legacy.entries=[{id:'example',date:'2026-11-30',created:1,note:'私人笔记',tags:'',mood:'',star:false,important:false,photo:''}];
  legacy.lanternNotes={'work-0000000000000001':'旧浮灯笔记'};
  delete legacy.pearls;
  storage.setItem(api.SAVE_KEY,JSON.stringify({version:5,revision:1,game:save.game(),legacy}));
  const upgraded=new api.SaveManager(storage,registry,{clock:()=>12345});
  assert.equal(upgraded.status,'ready');
  assert.equal(upgraded.legacy().lanternNotes['work-0000000000000001'],'旧浮灯笔记');
  const record={id:'pearl-0011223344556677',colors:[1,4],feeling:'私人自定义心情',entryId:'example',created:12345};
  assert.equal(upgraded.writeLegacy({...upgraded.legacy(),pearls:[record]}).ok,true);
  const craft=new api.CraftEngine(new api.GameState(upgraded,registry));
  const cells=Array(48).fill(-1);cells[2]=4;
  assert.equal(craft.save('mosaic',{cells}).ok,true);
  const ordinary=JSON.stringify(upgraded.exportBackup('game'));
  assert.match(ordinary,/mosaic/);
  assert.doesNotMatch(ordinary,/私人|pearl-|entryId/);
  assert.match(JSON.stringify(upgraded.exportBackup('private')),/私人自定义心情/);
  assert.equal(upgraded.writeLegacy({...upgraded.legacy(),entries:[]}).ok,true);
  assert.equal(upgraded.legacy().pearls[0].entryId,null);
  assert.equal(upgraded.writeLegacy({...upgraded.legacy(),pearls:[{...record,colors:[6]}]}).ok,false);
  assert.equal(upgraded.clear('private').ok,true);
  assert.equal(upgraded.legacy().pearls.length,0);
  assert.ok(Object.hasOwn(upgraded.game().inventory,'mosaic-craft'));
  assert.ok(game);
});
