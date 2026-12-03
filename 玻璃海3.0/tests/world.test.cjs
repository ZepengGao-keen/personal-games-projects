const assert=require('node:assert/strict');
const {test}=require('node:test');
for(const file of ['content','world-content','save','engine','home','travel','adapters'])require('../src/game/'+file+'.js');
const api=GlassSea;
const registry=new api.ContentRegistry(api.worldContent);
function create(){
  const memory=new Map();
  const store={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};
  const open=()=>new api.GameState(new api.SaveManager(store,registry,{clock:()=>123456}),registry);
  return {open};
}
function discover(game,needed){
  for(const id of needed){
    if(Object.hasOwn(game.snapshot().discoveries,id))continue;
    const spec=registry.get('discoveries',id);
    discover(game,spec.requires??[]);
    const proof=spec.activity?.type==='weave'?[0,1,2,0,1,2]:spec.activity?.order;
    if(proof)assert.equal(game.discover(id,[]).ok,false);
    const result=game.discover(id,proof);
    assert.equal(result.ok,true,result.message);
  }
}
function finish(game,id,choice){
  const story=registry.get('stories',id);
  game.enterRegion(story.region);
  const started=game.startStory(id);
  assert.equal(started.ok,true,started.message);
  while(!game.story(id).completed){
    const node=game.story(id).node;
    const entry=story.nodes[node];
    discover(game,[...api.discoveryRequirements(entry),...entry.requiresAny?.slice(0,1)??[]]);
    const option=Object.hasOwn(entry.options,choice)?choice:Object.keys(entry.options)[0];
    const result=game.advance(id,node,option);
    assert.equal(result.ok,true,result.message);
  }
}
test('eight navigable realms contain real discoveries and four new companions are explicitly fictional',()=>{
  assert.equal(registry.entries('regions').length,8);
  assert.equal(registry.entries('discoveries').length,25);
  assert.equal(registry.entries('companions').length,8);
  assert.equal(registry.entries('companions').filter(([,c])=>c.kind==='mythic-original').length,4);
  assert.equal(registry.entries('letters').length,13);
  const {open}=create(),game=open();
  for(const [id] of registry.entries('regions')){
    assert.equal(game.enterRegion(id).ok,true);
    const spots=registry.entries('discoveries').filter(([,d])=>d.region===id);
    assert.ok(spots.length>=3);
    discover(game,spots.map(([key])=>key));
  }
  assert.equal(Object.keys(open().snapshot().discoveries).length,25);
});
test('all nine chapters gate sequentially, tell different branch stories and assemble a durable scroll',()=>{
  assert.equal(api.mainChapters.length,9);
  const a=create(),b=create();
  for(const [example,branch] of [[a,'keep'],[b,'change']]){
    let game=example.open();
    game.enterRegion('sishi');
    assert.equal(game.startStory('four-seasons').ok,false);
    for(const id of api.mainChapters){
      finish(game,id,branch);
      game=example.open();
      assert.equal(game.story(id).completed,true);
    }
    assert.equal(Object.keys(game.snapshot().collection).filter(id=>registry.get('collections',id).category==='山海图卷').length,9);
  }
  assert.notDeepEqual(a.open().story('four-seasons').history,b.open().story('four-seasons').history);
});
test('all twelve side stories run and each new voyage has a registered companion and deterministic letter',()=>{
  const {open}=create(),game=open();
  finish(game,'first-tide');
  const sides=registry.entries('stories').filter(([,story])=>story.kind==='side');
  assert.equal(sides.length,12);
  for(const [id] of sides)finish(game,id,'keep');
  for(const [id,d] of registry.entries('destinations')){
    game.enterRegion(d.region);
    const travel=new api.TravelEngine(game);
    for(const [supply,letter] of Object.entries(d.letters)){
      assert.equal(travel.start({destinationId:id,supplyId:supply,mode:'instant'}).ok,true);
      const trip=Object.values(game.snapshot().travels).at(-1);
      assert.equal(trip.letterId,letter);
      assert.equal(trip.companionId,d.companion);
      travel.read(trip.id);assert.equal(travel.claim(trip.id).ok,true);
    }
  }
  assert.equal(Object.values(open().snapshot().travels).filter(t=>t.claimed).length,13);
});

