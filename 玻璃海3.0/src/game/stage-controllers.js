(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const byId=id=>document.getElementById(id);
  class FirstLightUI {
    constructor({game,registry,scene,render,notify,go,audio,ui}){
      Object.assign(this,{game,registry,scene,render,notify,go,audio,ui});
      this.home=new api.HomeEngine(game);
      this.travel=new api.TravelEngine(game);
      this.listening=false;
      this.resetView();
      api.bindHomeDrag(document,(id,cell)=>this.move(id,cell));
    }
    resetView(){
      this.review=false; this.spot=null;
      this.homeView={edit:false,itemId:null,instanceId:null};
      this.failedArrival=null;
      this.stopAudio();
    }
    journeyPage(){
      return api.renderJourney({registry:this.registry,game:this.game,scene:this.scene,review:this.review,focusSpot:this.spot,ui:this.ui});
    }
    homePage(){
      return api.renderHome({registry:this.registry,state:this.game.snapshot(),ui:this.ui,view:this.homeView,listening:this.listening&&this.audio.playing});
    }
    letterPage(){
      return api.renderTravel({registry:this.registry,state:this.game.snapshot(),ui:this.ui});
    }
    result(result,focus){
      if(!result.ok){this.notify(result.message);return false;}
      this.render();
      if(focus)document.querySelector(focus)?.focus({preventScroll:true});
      return true;
    }
    find(id){
      const result=this.scene.interact('chulan',id);
      if(result.ok)this.spot=id;
      return this.result(result,'[data-action="journeyFind"][data-value="'+CSS.escape(id)+'"]');
    }
    handleJourney(result){
      return this.result(result,'[data-action="journeyAdvance"], [data-action="journeyStart"]');
    }
    setReview(){this.review=!this.review;this.render()}
    toggleEdit(){
      this.homeView={edit:!this.homeView.edit,itemId:null,instanceId:null};
      this.render();
      document.querySelector('[data-action="homeToggle"]')?.focus({preventScroll:true});
    }
    chooseStock(id){
      if(!this.homeView.edit||this.home.available(id)<1)return;
      this.homeView.itemId=this.homeView.itemId===id?null:id;
      this.homeView.instanceId=null;
      this.render();
      document.querySelector('[data-action="homeStock"][data-value="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});
    }
    position(cell){
      const [x,y]=cell.split(',').map(Number);
      return {x,y};
    }
    focusCell(cell){return '[data-action="homeCell"][data-value="'+CSS.escape(cell)+'"]'}
    selectCell(cell){
      if(!this.homeView.edit)return;
      const position=this.position(cell), state=this.game.snapshot();
      const occupying=state.home.layout.find(item=>item.x===position.x&&item.y===position.y);
      if(occupying){
        this.homeView.instanceId=this.homeView.instanceId===occupying.instanceId?null:occupying.instanceId;
        this.homeView.itemId=null;
        return this.result(api.noChange(),this.focusCell(cell));
      }
      if(this.homeView.instanceId)return this.move(this.homeView.instanceId,cell);
      if(!this.homeView.itemId){this.notify('先从物品栏选一件摆设。');return;}
      const result=this.home.place(this.homeView.itemId,position);
      if(result.ok){
        this.homeView.itemId=null;
        this.homeView.instanceId=this.game.snapshot().home.layout.find(item=>item.x===position.x&&item.y===position.y)?.instanceId??null;
      }
      return this.result(result,this.focusCell(cell));
    }
    move(id,cell){
      if(!this.homeView.edit)return;
      const result=this.home.move(id,this.position(cell));
      if(result.ok){this.homeView.instanceId=id;this.homeView.itemId=null;}
      return this.result(result,this.focusCell(cell));
    }
    rotate(id){return this.result(this.home.rotate(id),'[data-action="homeRotate"]')}
    remove(id){
      const result=this.home.remove(id);
      if(result.ok)this.homeView.instanceId=null;
      return this.result(result,'[data-action="homeToggle"]');
    }
    undo(){
      const result=this.home.undo();
      if(result.ok){this.homeView.instanceId=null;this.homeView.itemId=null;this.stopAudio();}
      return this.result(result,'[data-action="homeToggle"]');
    }
    setEnvironment(field,value){
      const result=this.home.setEnvironment(field,value);
      if(result.ok&&field==='sound')this.stopAudio();
      return this.result(result,'[data-home-env="'+CSS.escape(field)+'"]');
    }
    async toggleAudio(){
      if(this.listening&&this.audio.playing){this.stopAudio();this.render();return;}
      const key=this.game.snapshot().home.sound;
      if(key==='quiet')return;
      this.audio.setTimer(0);
      this.listening=true;
      try{await this.audio.play({waves:0,current:0,rain:0,forest:0,piano:0,ambient:0,[key]:28});}
      catch{this.listening=false;this.notify('当前浏览器没有播放庭院音景。');}
      this.render();
    }
    stopAudio(){
      if(!this.listening)return;
      this.listening=false;
      this.audio.stop();
    }
    prepareLetters(){
      this.failedArrival=null;
      const result=this.travel.settle();
      if(!result.ok){this.failedArrival=result.message;this.notify(result.message);}
    }
    changeTravelDestination(form){
      const destination=this.registry.get('destinations',form.elements.destinationId.value);
      if(!destination)return;
      const supplies=form.elements.supplyId,previous=supplies.value;
      for(const option of supplies.options){
        option.disabled=!Object.hasOwn(destination.letters,option.value);
        option.hidden=option.disabled;
      }
      supplies.value=Object.hasOwn(destination.letters,previous)?previous:Array.from(supplies.options).find(option=>!option.disabled).value;
      form.querySelector('button[type="submit"]').textContent='让'+this.registry.get('companions',destination.companion).title+'出发';
    }
    startTravel(form){
      const values=Object.fromEntries(new FormData(form));
      const selected=this.registry.get('destinations',values.destinationId);
      if(selected&&!Object.hasOwn(selected.letters,values.supplyId)){this.notify('这条水路暂不使用那件用品，换一件就可以出发。');return false;}
      return this.result(this.travel.start(values),'[data-action="openTravelLetter"]');
    }
    tick(){
      const clock=byId('travel-clock');
      if(!clock)return;
      const seconds=Math.ceil((Number(clock.dataset.deadline)-this.game.save.clock())/1000);
      if(seconds>0){clock.textContent='预计 '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' 后归来';return;}
      if(this.failedArrival){clock.textContent=this.failedArrival;return;}
      const result=this.travel.settle();
      if(!result.ok){this.failedArrival=result.message;clock.textContent=result.message;}
      else if(result.changed)this.render();
    }
  }
  api.FirstLightUI=FirstLightUI;
})();

