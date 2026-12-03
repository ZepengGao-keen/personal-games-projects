(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const size=9, count=size*size;
  const points=Array.from({length:count},(_,i)=>i);
  const neighbors=points.map(i=>[i%size>0?i-1:-1,i%size<size-1?i+1:-1,i-size,i+size].filter(n=>n>=0&&n<count));
  const encode=board=>board.join('');
  const empty=()=>Array(count).fill(0);
  const issue=code=>({ok:false,code});
  function goSetup(black,white){
    const board=empty();
    black.forEach(i=>{board[i]=1;});
    white.forEach(i=>{board[i]=2;});
    return board;
  }
  function group(board,start){
    const color=board[start],stones=[start],visited=new Set(stones),liberties=new Set();
    for(const i of stones)for(const n of neighbors[i]){
      if(!board[n])liberties.add(n);
      else if(board[n]===color&&!visited.has(n)){visited.add(n);stones.push(n);}
    }
    return {stones,liberties};
  }
  function candidate(board,turn,point,positions){
    if(!Number.isInteger(point)||point<0||point>=count)return issue('outside');
    if(board[point])return issue('occupied');
    const next=board.slice(),opponent=3-turn,removed=[];
    next[point]=turn;
    for(const n of neighbors[point]){
      if(next[n]!==opponent)continue;
      const enemy=group(next,n);
      if(enemy.liberties.size)continue;
      for(const i of enemy.stones){next[i]=0;removed.push(i);}
    }
    const own=group(next,point);
    if(!own.liberties.size)return issue('suicide');
    if(positions.has(encode(next)))return issue('repeat');
    return {ok:true,board:next,removed,liberties:own.liberties.size};
  }
  function areaScore(source,dead=[]){
    const board=source.slice(),seen=new Set();
    for(const i of dead)board[i]=0;
    const score={black:0,white:0,neutral:0,komi:5.5};
    for(const i of points){
      if(board[i]===1){score.black++;continue;}
      if(board[i]===2){score.white++;continue;}
      if(seen.has(i))continue;
      const section=[i],borders=new Set();
      seen.add(i);
      for(const j of section)for(const n of neighbors[j]){
        if(board[n])borders.add(board[n]);
        else if(!seen.has(n)){seen.add(n);section.push(n);}
      }
      const color=borders.size===1?[...borders][0]:0;
      score[color===1?'black':color===2?'white':'neutral']+=section.length;
    }
    const difference=score.black-score.white-score.komi;
    return {...score,margin:Math.abs(difference),winner:difference>0?'black':'white'};
  }
  class GoGame {
    constructor(board=empty(),turn=1){
      this.history=[{board:board.slice(),turn,passes:0,state:'play',dead:[],resigned:null,move:null}];
    }
    get current(){return this.history.at(-1)}
    get board(){return this.current.board}
    get turn(){return this.current.turn}
    get state(){return this.current.state}
    get previousBoards(){return new Set(this.history.map(v=>encode(v.board)))}
    play(point){
      if(this.state!=='play')return issue('ended');
      const result=candidate(this.board,this.turn,point,this.previousBoards);
      if(!result.ok)return result;
      this.history.push({...this.current,board:result.board,turn:3-this.turn,passes:0,move:point});
      return result;
    }
    pass(){
      if(this.state!=='play')return issue('ended');
      const passes=this.current.passes+1;
      this.history.push({...this.current,turn:3-this.turn,passes,state:passes===2?'scoring':'play',move:'pass'});
      return {ok:true};
    }
    markDead(point){
      if(this.state!=='scoring'||!this.board[point])return issue('not-stone');
      const stones=group(this.board,point).stones,dead=new Set(this.current.dead);
      const restore=dead.has(point);
      stones.forEach(i=>restore?dead.delete(i):dead.add(i));
      this.history.push({...this.current,dead:[...dead]});
      return {ok:true};
    }
    score(){return areaScore(this.board,this.current.dead)}
    resume(){
      if(this.state!=='scoring')return issue('ended');
      this.history.push({...this.current,state:'play',passes:0,dead:[]});
      return {ok:true};
    }
    confirm(){
      if(this.state!=='scoring')return issue('ended');
      this.history.push({...this.current,state:'finished'});
      return {ok:true};
    }
    resign(){
      if(this.state!=='play')return issue('ended');
      this.history.push({...this.current,state:'finished',resigned:this.turn});
      return {ok:true};
    }
    undo(){
      if(this.history.length===1)return false;
      this.history.pop();
      return true;
    }
    computer(){
      if(this.state!=='play')return issue('ended');
      const previous=this.previousBoards;
      let best=-1,value=-Infinity;
      for(const i of points){
        const move=candidate(this.board,this.turn,i,previous);
        if(!move.ok)continue;
        const distance=Math.abs(i%9-4)+Math.abs(Math.floor(i/9)-4);
        const rate=move.removed.length*20+Math.min(4,move.liberties)*2-distance*.45-(move.liberties===1?7:0);
        if(rate>value){best=i;value=rate;}
      }
      if(this.current.passes&&value<2)return this.pass();
      return best<0?this.pass():this.play(best);
    }
  }
  const goPuzzles=[
    {id:'corner',title:'角上一口气',black:[9],white:[0],turn:1,target:0,solution:1,hint:'角上的白子只有两个相邻交叉点。'},
    {id:'edge',title:'沿边收气',black:[3,4,12],white:[13],turn:1,target:13,solution:22,hint:'留意白子四个方向，右侧那一格已经有黑子相邻。'},
    {id:'cross',title:'十字中心',black:[31,39,41],white:[40],turn:1,target:40,solution:49,hint:'三边都有黑子，沿棋盘向下找唯一的空邻点。'},
    {id:'pair',title:'提走相连的两子',black:[10,11,19,28,29],white:[20,21],turn:1,target:20,solution:22,hint:'两颗白子共用同一口气。'},
    {id:'white',title:'白先收住角底',black:[80],white:[71],turn:2,target:80,solution:79,hint:'右下角还有一处与黑子相邻的空点。'}
  ];
  goPuzzles[1].black=[4,12,14];
  goPuzzles[3].black=[11,12,19,29,30];
  function solveGoPuzzle(spec,point){
    const game=new GoGame(goSetup(spec.black,spec.white),spec.turn);
    const result=game.play(point);
    return result.ok&&result.removed.includes(spec.target)?result:issue('not-capture');
  }
  Object.assign(api,{GoGame,goSetup,goPuzzles,solveGoPuzzle,areaScore});
})();

