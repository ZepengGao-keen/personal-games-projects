(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const kinds=['ink','qin','lantern',...(api.cleanMosaic?['mosaic']:[])];
  const idPattern=/^work-[a-f0-9]{16}$/;
  const inkColors=['#203b49','#416f65','#84a68a','#a25b63','#6c648b','#92865d'];
  const lanternColors=['#efd69a','#e9a89f','#cdb3e5','#a0d0bc','#a2c8e5'];
  const shapes=['lotus','paper','shell'];
  const patterns=['plain','ripples','dots'];
  const stamps=['fish','lotus','coral'];
  const seasonMotifs=Object.freeze({wave:'水纹',leaf:'草叶',moon:'月轮'});
  const bounded=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  function cleanWork(kind,value){
    if(kind==='mosaic'&&api.cleanMosaic)return api.cleanMosaic(value);
    if(kind==='ink'){
      if(!Array.isArray(value?.strokes)||!value.strokes.length||value.strokes.length>96)throw Error('请在绢面留下 1 到 96 笔。');
      return {strokes:value.strokes.map(stroke=>{
        if(!bounded(stroke?.color,0,inkColors.length-1)||!bounded(stroke.width,2,48)||!bounded(stroke.alpha,10,100)
          ||!(stroke.stamp===null||stamps.includes(stroke.stamp))||!Array.isArray(stroke.points)||!stroke.points.length||stroke.points.length>120
          ||!stroke.points.every(point=>Array.isArray(point)&&point.length===2&&point.every(n=>bounded(n,0,1000))))throw Error('水墨笔迹参数无效。');
        if(stroke.stamp&&stroke.points.length!==1)throw Error('印记位置无效。');
        return {color:stroke.color,width:stroke.width,alpha:stroke.alpha,stamp:stroke.stamp,points:stroke.points.map(p=>p.slice())};
      })};
    }
    if(kind==='qin'){
      if(!Array.isArray(value?.notes)||!value.notes.length||value.notes.length>96||!bounded(value.volume,0,100))throw Error('琴谱需要 1 到 96 音。');
      let previous=0;
      return {volume:value.volume,notes:value.notes.map(note=>{
        if(!Array.isArray(note)||note.length!==2||!bounded(note[0],0,6)||!bounded(note[1],previous,60000))throw Error('音序时间或弦号无效。');
        previous=note[1];return note.slice();
      })};
    }
    if(kind==='lantern'){
      if(!shapes.includes(value?.shape)||!patterns.includes(value.pattern)||!bounded(value.color,0,lanternColors.length-1)||!bounded(value.petals,4,10)||!bounded(value.light,15,100))
        throw Error('浮灯的造型参数无效。');
      return {shape:value.shape,pattern:value.pattern,color:value.color,petals:value.petals,light:value.light};
    }
    throw Error('无法识别的作品。');
  }
  function freshCulture(){return {done:{},works:{},display:{},seasonMarks:{}};}
  function validateCulture(culture,registry){
    if(!api.isRecord(culture)||!api.isRecord(culture.done)||!api.isRecord(culture.works)||!api.isRecord(culture.display))
      throw Error('清欢册格式无效。');
    const done={},works={},display={},seasonMarks={};
    for(const [id,value] of Object.entries(culture.done)){
      if(!registry.get('culture',id)||!bounded(value,0,Number.MAX_SAFE_INTEGER))throw Error('清欢记录无效。');
      done[id]=value;
    }
    if(Object.keys(culture.works).length>15)throw Error('作品册超过 15 件。');
    for(const [id,value] of Object.entries(culture.works)){
      if(!idPattern.test(id)||!kinds.includes(value?.kind)||!bounded(value.at,0,Number.MAX_SAFE_INTEGER)||!Object.hasOwn(done,value.kind))
        throw Error('作品条目无效。');
      works[id]={kind:value.kind,at:value.at,design:cleanWork(value.kind,value.design)};
    }
    for(const [kind,id] of Object.entries(culture.display)){
      if(!kinds.includes(kind)||works[id]?.kind!==kind)throw Error('庭院展出作品无效。');
      display[kind]=id;
    }
    if(!api.isRecord(culture.seasonMarks??{}))throw Error('时令印记格式无效。');
    for(const [id,motif] of Object.entries(culture.seasonMarks??{})){
      if(!id.startsWith('term-')||!Object.hasOwn(done,id)||!Object.hasOwn(seasonMotifs,motif))throw Error('时令印记无效。');
      seasonMarks[id]=motif;
    }
    return {done,works,display,seasonMarks};
  }
  function validateNotes(input){
    if(!api.isRecord(input)||Object.keys(input).length>64)throw Error('浮灯私人字笺格式无效。');
    if(!Object.entries(input).every(([id,note])=>idPattern.test(id)&&typeof note==='string'&&note.length<=60))throw Error('浮灯字笺无效。');
    return {...input};
  }
  const makeId=()=> 'work-'+Array.from(globalThis.crypto.getRandomValues(new Uint8Array(8)),i=>i.toString(16).padStart(2,'0')).join('');
  class CraftEngine {
    constructor(game){this.game=game;}
    award(state,id,at,events){
      if(Object.hasOwn(state.culture.done,id))return;
      state.culture.done[id]=at;
      events.push({type:'CULTURE_DISCOVERED',id,at});
      api.applyReward(state,this.game.registry,this.game.registry.get('culture',id).reward,'culture/'+id,at,events);
    }
    complete(id,proof){
      const state=this.game.snapshot();
      if(!this.game.registry.get('culture',id)||kinds.includes(id))return api.reject('culture-id','这项记录需要从对应体验保存。');
      if(Object.hasOwn(state.culture.done,id))return api.noChange();
      const pottery=api.pottery.find(spec=>spec.id===id);
      const chart=api.starCharts.find(spec=>spec.id===id);
      const puzzle=api.goPuzzles.find(spec=>'go-'+spec.id===id);
      if(pottery&&!api.potteryReady(pottery,proof)||chart&&!api.starsReady(chart,proof)||puzzle&&!api.solveGoPuzzle(puzzle,proof).ok)
        return api.reject('puzzle','先在玩法中完成这一小步。');
      if(id.startsWith('term-')){
        const motif=proof??'wave';
        if(!Object.hasOwn(seasonMotifs,motif))return api.reject('season-motif','请先选择一枚时令印。');
        state.culture.seasonMarks[id]=motif;
      }
      const at=this.game.save.clock(),events=[];
      this.award(state,id,at,events);
      return this.game.commit(state,events);
    }
    save(kind,design,inscription=''){
      let clean;
      try{clean=cleanWork(kind,design);}
      catch(error){return api.reject('work',error.message);}
      const state=this.game.snapshot();
      if(Object.keys(state.culture.works).length>=15)return api.reject('work-cap','作品册已有十五件。可整理后再保存。');
      const id=makeId(),at=this.game.save.clock();
      const events=[{type:'WORK_SAVED',id,kind,at}];
      const notes=this.game.save.legacy().lanternNotes;
      const note=kind==='lantern'?String(inscription).trim().slice(0,60):'';
      if(note)notes[id]=note;
      state.culture.works[id]={kind,at,design:clean};
      state.culture.display[kind]=id;
      this.award(state,kind,at,events);
      const result=this.game.save.writeCulture(state,notes);
      if(result.ok)this.game.events.publish(events);
      return {...result,...(result.ok?{id}:{})};
    }
    show(id){
      const state=this.game.snapshot();
      const work=Object.hasOwn(state.culture.works,id)&&state.culture.works[id];
      if(!work)return api.reject('work','作品已移除。');
      if(state.culture.display[work.kind]===id)return api.noChange();
      state.culture.display[work.kind]=id;
      return this.game.commit(state,[{type:'WORK_FEATURED',id,kind:work.kind,at:this.game.save.clock()}]);
    }
    remove(id){
      const state=this.game.snapshot(),work=Object.hasOwn(state.culture.works,id)&&state.culture.works[id];
      if(!work)return api.noChange();
      delete state.culture.works[id];
      if(state.culture.display[work.kind]===id){
        const fallback=Object.entries(state.culture.works).findLast(([,w])=>w.kind===work.kind);
        if(fallback)state.culture.display[work.kind]=fallback[0];
        else delete state.culture.display[work.kind];
      }
      const notes=this.game.save.legacy().lanternNotes;
      delete notes[id];
      const result=this.game.save.writeCulture(state,notes);
      if(result.ok)this.game.events.publish([{type:'WORK_REMOVED',id,kind:work.kind,at:this.game.save.clock()}]);
      return result;
    }
  }
  Object.assign(api,{CraftEngine,freshCulture,validateCulture,validateNotes,cleanWork,inkColors,lanternColors,lanternShapes:shapes,lanternPatterns:patterns,inkStamps:stamps,seasonMotifs});
})();

