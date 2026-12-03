(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const between=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
  const newId=()=> 'pearl-'+Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>n.toString(16).padStart(2,'0')).join('');
  class WellnessUI {
    constructor({save,game,audio,render,notify,commit,source,icon,ui,fish,tracks,cancelSpeech}){
      Object.assign(this,{save,game,audio,render,notify,commit,source,icon,ui,fish,tracks,cancelSpeech});
      this.timeline=new api.WellnessTimeline();
      this.craft=new api.CraftEngine(game);
      this.reset();
    }
    reset(){
      this.leave();
      this.mix='qin';
      this.mixLevels=this.levels(api.quietMixes[0][2]);
      this.minutes=0;
      this.guidance=true;
      this.pearl={colors:[],feeling:'',entryId:null};
      this.mosaic=Array(api.mosaicSize).fill(-1);
      this.undo=[];
      this.pigment=1;
      this.fishId='lan';this.storyIndex=0;
    }
    leave(){
      if(this.ownsAudio)this.audio.stop();
      this.ownsAudio=false;this.pure=false;this.companion=false;this.soundEnabled=true;
      this.timeline.reset();
    }
    poem(){
      const id=location.hash.split('/')[1];
      return api.poems.find(item=>item.id===id);
    }
    route(){return api.Router.resolve(location.hash);}
    page(route){return api.quietViews[route](this);}
    get gardenPearl(){return this.save.legacy().pearls.find(pearl=>pearl.shown);}
    mount(){
      for(const canvas of document.querySelectorAll('[data-quiet-scene]'))api.drawQuietScene(canvas,canvas.dataset.quietScene);
      for(const canvas of document.querySelectorAll('[data-quiet-animal]'))api.drawQuietAnimal(canvas,canvas.dataset.quietAnimal);
    }
    refresh(preferred){
      const element=document.activeElement;
      const key=preferred??(element?.dataset.action==='quietAction'?element.dataset.value:null);
      this.render();
      if(key){
        const control=Array.from(document.querySelectorAll('[data-action="quietAction"]')).find(b=>b.dataset.value===key&&b.getClientRects().length);
        (control??Array.from(document.querySelectorAll('.quiet-detail button,.quiet-ambient-bar button,.quiet-body button')).find(b=>b.getClientRects().length))?.focus({preventScroll:true});
      }
    }
    get busy(){return this.timeline.status==='running'||(this.ownsAudio&&this.audio.playing&&this.audio.endAt>0);}
    tick(){
      if(this.route()==='poem'&&this.poem()){
        const was=this.timeline.status,page=this.poem(),v=this.timeline.update();
        if(was==='running'&&v.status==='ended'){
          if(this.ownsAudio)this.audio.stop();
          this.refresh();return;
        }
        const cue=document.getElementById('quiet-cue'),clock=document.getElementById('quiet-clock'),progress=document.getElementById('quiet-progress');
        if(cue&&this.guidance&&['paused','running'].includes(v.status)&&cue.textContent!==page.cues[v.index])cue.textContent=page.cues[v.index];
        if(clock&&['paused','running'].includes(v.status))clock.textContent=api.quietDuration(Math.ceil(v.totalRemaining/1000));
        if(progress&&['paused','running'].includes(v.status))progress.value=progress.max-v.totalRemaining/1000;
      }
      const clock=document.getElementById('quiet-mix-clock');
      if(clock)clock.textContent=this.audio.endAt&&this.audio.playing?api.quietDuration(Math.max(0,Math.ceil((this.audio.endAt-Date.now())/1000))):'';
    }
    levels(part){return Object.fromEntries(this.tracks.map(([key])=>[key,part[key]??0]));}
    async play(){
      const route=this.route(),poem=this.poem(),v=this.timeline.update();
      const levels=poem?this.levels(poem.mix):route==='soundscape'?this.mixLevels:this.levels({waves:28,current:8});
      if(!Object.values(levels).some(Boolean)){this.notify('打开至少一层声音即可播放音景。');return;}
      const timer=poem&&v.status==='running'?v.totalRemaining/60000:route==='soundscape'?this.minutes:0;
      this.ownsAudio=true;
      this.audio.setTimer(timer);
      try{await this.audio.play(levels,'qin');}
      catch{this.notify('声音暂时无法播放，海景和文字仍可使用。');}
      if(this.route()===route&&this.ownsAudio)this.refresh();
    }
    toggleSound(){
      if(this.audio.playing&&this.ownsAudio){
        this.soundEnabled=false;this.audio.stop();this.refresh();return;
      }
      this.soundEnabled=true;
      void this.play();
    }
    timerAction(command){
      const poem=this.poem();
      if(!poem)return;
      if(command==='start'){
        this.timeline.start(poem.times.map(t=>t*1000));
        this.refresh('pause');
        if(this.soundEnabled)void this.play();
      }
      if(command==='pause'){
        this.timeline.pause();
        if(this.ownsAudio)this.audio.stop();
        this.refresh('resume');
      }
      if(command==='resume'){
        this.timeline.resume();this.refresh('pause');
        if(this.soundEnabled)void this.play();
      }
      if(command==='skip'){
        this.timeline.skip();
        const v=this.timeline.update();
        if(v.status==='ended'&&this.ownsAudio)this.audio.stop();
        else if(this.audio.playing&&this.ownsAudio)this.audio.setTimer(v.totalRemaining/60000);
        this.refresh(v.status==='ended'?'start':'skip');
      }
      if(command==='end'){
        this.timeline.stop();this.pure=false;
        if(this.ownsAudio)this.audio.stop();
        this.refresh('start');
      }
    }
    field(key,value){
      if(key==='guidance'){this.guidance=value;this.refresh();}
      if(key==='timer'){
        if(![0,5,10,15,30,60].includes(Number(value)))return;
        this.minutes=Number(value);
        if(this.audio.playing&&this.ownsAudio)this.audio.setTimer(this.minutes);
        this.refresh();
      }
      if(key==='feeling')this.pearl.feeling=String(value).slice(0,40);
      if(key==='entry')this.pearl.entryId=value||null;
    }
    setLevel(key,value){
      const number=Number(value);
      if(!Object.hasOwn(this.mixLevels,key)||!between(number,0,100))return;
      this.mixLevels[key]=number;
      if(this.audio.playing&&this.ownsAudio)this.audio.set(key,number);
    }
    savePearls(pearls){
      if(!this.commit({...this.save.legacy(),pearls}))return false;
      return true;
    }
    pearlAction(command,value){
      const data=this.save.legacy();
      if(command==='pearl'){
        const index=Number(value);
        if(!between(index,0,api.pearlPalette.length-1))return;
        if(this.pearl.colors.includes(index))this.pearl.colors=this.pearl.colors.filter(n=>n!==index);
        else if(this.pearl.colors.length===3){this.notify('最多可以混合三种颜色。');return;}
        else this.pearl.colors.push(index);
      }
      if(command==='pearl-save'){
        const pearl={...this.pearl,colors:this.pearl.colors.length?this.pearl.colors.slice():[5],feeling:this.pearl.feeling.trim(),id:newId(),created:this.save.clock()};
        if(!this.savePearls([pearl,...data.pearls]))return;
        this.pearl={colors:[],feeling:'',entryId:null};
        this.notify('珍珠已存到此浏览器。');
      }
      if(['detach','pearl-delete','pearl-show'].includes(command)){
        if(!data.pearls.some(pearl=>pearl.id===value))return;
        if(command==='pearl-delete'&&!window.confirm('移除这颗私人珍珠？'))return;
        const updated=command==='pearl-delete'?data.pearls.filter(pearl=>pearl.id!==value):data.pearls.map(pearl=>
          command==='pearl-show'?{...pearl,shown:pearl.id===value}:pearl.id===value?{...pearl,entryId:null}:pearl);
        if(!this.savePearls(updated))return;
      }
      this.refresh();
    }
    weave(command,value){
      const index=Number(value);
      if(command==='pigment'&&between(index,-1,5))this.pigment=index;
      if(command==='cell'&&between(index,0,this.mosaic.length-1)&&this.mosaic[index]!==this.pigment){
        this.undo.push(this.mosaic.slice());this.mosaic[index]=this.pigment;
      }
      if(command==='weave-undo'&&this.undo.length)this.mosaic=this.undo.pop();
      if(command==='weave-clear'&&this.mosaic.some(n=>n>=0)){
        this.undo.push(this.mosaic.slice());this.mosaic.fill(-1);
      }
      if(this.undo.length>60)this.undo.shift();
      if(command==='weave-save'){
        const result=this.craft.save('mosaic',{cells:this.mosaic});
        this.notify(result.ok?'织梦珠屏已收入庭院物品。':result.message);
      }
      this.refresh();
    }
    action(key){
      const [command,value]=key.split('/');
      if(['start','pause','resume','skip','end'].includes(command)){this.timerAction(command);return;}
      if(command==='sound'){this.toggleSound();return;}
      if(command==='stop-sound'){this.audio.stop();this.refresh();return;}
      if(command==='pure'){this.pure=!this.pure;this.cancelSpeech();this.refresh('pure');return;}
      if(command==='mix'){
        const preset=api.quietMixes.find(entry=>entry[0]===value);
        if(!preset)return;
        this.mix=value;this.mixLevels=this.levels(preset[2]);
        if(this.audio.playing&&this.ownsAudio)Object.entries(this.mixLevels).forEach(([k,n])=>this.audio.set(k,n));
        this.refresh();
      }
      if(command==='companion'){
        this.companion=!this.companion;this.cancelSpeech();
        if(!this.companion&&this.ownsAudio)this.audio.stop();
        this.refresh();
      }
      if(command==='fish'&&this.fish.some(f=>f.id===value)){
        this.cancelSpeech();this.fishId=value;this.storyIndex=0;this.refresh();
      }
      if(command==='story'&&between(Number(value),0,this.fish.find(f=>f.id===this.fishId).stories.length-1)){
        this.cancelSpeech();this.storyIndex=Number(value);this.refresh();
      }
      if(['pearl','pearl-save','pearl-delete','detach','pearl-show'].includes(command))this.pearlAction(command,value);
      if(['pigment','cell','weave-undo','weave-clear','weave-save'].includes(command))this.weave(command,value);
    }
  }
  api.WellnessUI=WellnessUI;
})();
