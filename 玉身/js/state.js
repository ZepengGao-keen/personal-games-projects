(() => {
  const app=YuShen;
  const key='yushen-save-v1';
  let replaying=false;
  app.newGuide=()=>({mode:'inspect-v1',step:0,scene:'approach',opened:null,finds:{},reveals:{magnifier:0,light:0},notes:[],crackMark:[],colorMark:null,marksOk:null});
  app.fresh=()=>({version:1,ruleset:2,screen:'intro',introSeen:false,introCard:0,originStone:null,jade:{origin:null,rough:{certainty:1},flags:{}},handover:null,knowledge:[],guided:app.newGuide()});
  app.read=()=>{
    try{
      const saved=JSON.parse(localStorage.getItem(key));
      if(saved?.version!==1||!saved.jade||!Array.isArray(saved.knowledge))return null;
      if(saved.completed===true)return saved;
      if(saved.ruleset!==2){
        saved.ruleset=2;
        if(saved.act5?.rubbing?.result&&['rubbing','accession','result'].includes(saved.act5.stage)){
          saved.act5.stage='rubbing';
          saved.act5.rubbing={coverage:0,result:null,attempts:0,cells:[]};
          saved.act5.report=null;
        }
      }
      if(saved.guided?.mode==='inspect-v1'){
        const g=saved.guided;
        g.step=Math.min(g.step,4);
        g.crackMark??=[];
        g.colorMark??=null;
        g.marksOk??=null;
        return saved;
      }
      if(saved.screen==='act2')return saved;
      const next=app.fresh();next.knowledge=saved.knowledge;return next;
    }catch{return null;}
  };
  app.save=()=>{
    app.syncStats(app.state);
    if(replaying)return;
    try{localStorage.setItem(key,JSON.stringify(app.state));}catch{app.storageError=true;}
  };
  app.reset=()=>{try{localStorage.removeItem(key);}catch{}replaying=false;app.state=null;};
  // A replay lives in memory so even a second sealing leaves the saved archive intact.
  app.startReplay=()=>{
    replaying=true;
    app.state=app.fresh();
    app.go('intro');
  };
  app.leaveReplay=saved=>{
    if(!replaying)return;
    replaying=false;
    app.state=saved;
  };
  app.unlock=(...ids)=>{app.state.knowledge=[...new Set([...app.state.knowledge,...ids])];};
  app.go=(screen,options={})=>{
    app.preload(screen);
    app.transition(['intro','prologue'].includes(screen)?'light':'page',()=>{
      app.state.screen=screen;app.save();app.show(screen,'h1');
    },options);
  };
})();
