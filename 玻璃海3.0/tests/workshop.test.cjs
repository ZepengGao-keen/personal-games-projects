const {test}=require('node:test');
const assert=require('node:assert/strict');
for(const file of ['content','world-content','solar-data','calendar','go','workshop-content','save','engine','home','travel','craft'])require('../src/game/'+file+'.js');
const api=GlassSea;
const registry=new api.ContentRegistry(api.contentForRelease);
function newGame(){
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 const open=()=>{const save=new api.SaveManager(storage,registry,{clock:()=>123456});const game=new api.GameState(save,registry);return {game,save,craft:new api.CraftEngine(game)}};
 return {open};
}
test('Go captures, rejects self-capture and positional superko, accepts pass and scores area',()=>{
 const shape=api.goSetup([1,9,19],[10,2,12,20]);
 const game=new api.GoGame(shape);
 assert.equal(game.play(11).ok,true);
 assert.equal(game.board[10],0);
 assert.equal(game.play(10).code,'repeat');
 assert.equal(game.pass().ok,true);
 assert.equal(game.pass().ok,true);
 assert.equal(game.state,'scoring');
 assert.equal(game.play(30).code,'ended');
 const score=game.score();
 assert.equal(score.black+score.white+score.neutral,81);
 assert.equal(game.confirm().ok,true);
 assert.equal(game.state,'finished');
 const suicide=new api.GoGame(api.goSetup([], [1,9]));
 assert.equal(suicide.play(0).code,'suicide');
 assert.ok(game.undo());
 assert.equal(game.state,'scoring');
});
test('all five Go puzzles have a legal capturing solution and computer never plays illegally',()=>{
 assert.equal(api.goPuzzles.length,5);
 for(const puzzle of api.goPuzzles){
  const result=api.solveGoPuzzle(puzzle,puzzle.solution);
  assert.equal(result.ok,true,puzzle.id);
  assert.equal(api.solveGoPuzzle(puzzle,puzzle.target).ok,false);
 }
 const game=new api.GoGame();
 for(let i=0;i<25;i++){const move=game.computer();assert.equal(move.ok,true);}
});
test('pottery requires a unique target and angle, and star edges accept only the correct links',()=>{
 for(const spec of api.pottery){
  const correct=spec.pieces.map(piece=>[piece.id,piece.slot,piece.angle]);
  assert.equal(api.potteryReady(spec,correct),true);
  assert.equal(api.potteryReady(spec,[...correct.slice(0,-1),correct[0]]),false);
  assert.equal(api.potteryReady(spec,correct.map(([i,s,a])=>[i,s,(a+90)%360])),false);
 }
 for(const chart of api.starCharts){
  assert.equal(api.starsReady(chart,chart.edges.map(s=>s.split('-').reverse().join('-'))),true);
  assert.equal(api.starsReady(chart,[chart.edges[0],chart.edges[0]]),false);
 }
});
test('season calendar uses official minute boundaries and all 24 remain collectible independently of date',()=>{
 const terms=api.solarTermsForYear(2026);
 assert.equal(terms.length,24);
 assert.equal(terms[5].at,Date.parse('2026-03-20T22:46:00+08:00'));
 assert.equal(api.solarTermAt(terms[5].at-1).id,'jingzhe');
 assert.equal(api.solarTermAt(terms[5].at).id,'chunfen');
 assert.equal(api.nextSolarTerm(terms[5].at-1).id,'chunfen');
 assert.equal(api.nextSolarTerm(terms[23].at).id,'xiaohan');
 assert.equal(api.solarTermsForYear(2036)[0].source,'estimate');
 const {open}=newGame();const {craft,game}=open();
 for(const term of terms)assert.equal(craft.complete('term-'+term.id).ok,true);
 assert.equal(Object.keys(game.snapshot().culture.done).length,24);
 assert.equal(craft.complete('term-chunfen').changed,false);
});
test('all creative formats persist, reward homes, and keep lantern inscriptions out of game exports',()=>{
 const app=newGame();let {game,save,craft}=app.open();
 assert.equal(craft.save('ink',{strokes:[{color:0,width:9,alpha:60,stamp:null,points:[[100,200],[300,400]]}]}).ok,true);
 assert.equal(craft.save('qin',{notes:[[0,0],[4,240]],volume:40}).ok,true);
 assert.equal(craft.save('lantern',{shape:'lotus',color:1,petals:6,pattern:'ripples',light:65},'仅保存在本机的文字').ok,true);
 ({game,save,craft}=app.open());
 assert.equal(Object.keys(game.snapshot().culture.works).length,3);
 assert.equal(game.snapshot().inventory['lantern-craft'].quantity,1);
 assert.ok(JSON.stringify(save.exportBackup('private')).includes('仅保存在本机'));
 assert.ok(!JSON.stringify(save.exportBackup('game')).includes('仅保存在本机'));
 assert.equal(craft.save('ink',{strokes:[{points:[[1001,3]]}]}).ok,false);
 assert.equal(craft.complete('pottery-vase',[]).ok,false);
 assert.equal(save.clear('private').ok,true);
 assert.equal(Object.keys(game.snapshot().culture.works).length,3);
 assert.ok(!JSON.stringify(save.exportBackup('private')).includes('仅保存在本机'));
});

