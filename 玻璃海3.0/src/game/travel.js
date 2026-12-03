(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const TRAVEL_TIME=3*60*1000;
  const isTime=t=>Number.isSafeInteger(t)&&t>=0;
  function validateTravels(records,registry){
    if(!api.isRecord(records))throw Error('旅行存档不是有效记录。');
    const clean={};
    let active=0;
    const ordered=Object.entries(records).sort(([a],[b])=>Number(a.slice(7))-Number(b.slice(7)));
    for(const [index,[id,trip]] of ordered.entries()){
      const correctId=id==='voyage-'+(index+1)&&trip?.id===id;
      const destination=registry.get('destinations',trip?.destinationId);
      const hasSupply=registry.get('supplies',trip?.supplyId);
      if(!correctId||!destination||!hasSupply||destination.letters[trip.supplyId]!==trip.letterId||trip.companionId!==destination.companion
        ||!isTime(trip.departedAt)||!isTime(trip.returnsAt)||![0,TRAVEL_TIME].includes(trip.returnsAt-trip.departedAt)
        ||!['sailing','returned'].includes(trip.state)||typeof trip.read!=='boolean'||typeof trip.claimed!=='boolean'
        ||(trip.state==='sailing'&&(trip.read||trip.claimed||trip.returnsAt===trip.departedAt))||(trip.claimed&&!trip.read))
        throw Error('来信路线、时间或领取状态无效。');
      if(!trip.claimed)active++;
      clean[id]={
        id,companionId:trip.companionId,destinationId:trip.destinationId,supplyId:trip.supplyId,letterId:trip.letterId,
        departedAt:trip.departedAt,returnsAt:trip.returnsAt,state:trip.state,read:trip.read,claimed:trip.claimed
      };
    }
    if(active>1)throw Error('旅行存档有多条尚未完结的行程。');
    return clean;
  }
  class TravelEngine {
    constructor(game){this.game=game}
    unlocked(){return api.isHomeUnlocked(this.game.snapshot())}
    start({destinationId,supplyId,mode}){
      const state=this.game.snapshot(), registry=this.game.registry;
      if(!api.isHomeUnlocked(state))return api.reject('travel-locked','先在初澜湾认识阿橘。');
      const destination=registry.get('destinations',destinationId);
      if(destination&&!Object.hasOwn(state.visits,destination.region))return api.reject('travel-region','先到访旅行水路所在的海域。');
      const supply=registry.get('supplies',supplyId);
      const letterId=supply&&destination?.letters[supplyId];
      if(!letterId||!['instant','timed'].includes(mode))return api.reject('travel-option','请选择可用的路线和用品。');
      const trips=Object.values(state.travels);
      if(trips.some(trip=>!trip.claimed))return api.reject('travel-busy','先打开这次旅行带回的信。');
      const at=this.game.save.clock();
      const duration=trips.length&&mode==='timed'?TRAVEL_TIME:0;
      const id='voyage-'+(trips.length+1);
      const companionId=destination.companion;
      state.travels[id]={
        id,companionId,destinationId,supplyId,letterId,departedAt:at,returnsAt:at+duration,
        state:duration?'sailing':'returned',read:false,claimed:false
      };
      const events=[{type:'TRAVEL_STARTED',travelId:id,companionId,destinationId,at}];
      if(!duration)events.push({type:'TRAVEL_RETURNED',travelId:id,companionId,at});
      return this.game.commit(state,events);
    }
    settle(){
      const state=this.game.snapshot();
      const at=this.game.save.clock();
      const trip=Object.values(state.travels).find(trip=>trip.state==='sailing'&&trip.returnsAt<=at);
      if(!trip)return api.noChange();
      trip.state='returned';
      return this.game.commit(state,[{type:'TRAVEL_RETURNED',travelId:trip.id,companionId:trip.companionId,at}]);
    }
    read(id){
      const state=this.game.snapshot();
      const trip=Object.hasOwn(state.travels,id)&&state.travels[id];
      if(!trip||trip.state!=='returned')return api.reject('letter-unavailable','阿橘回来后就可以打开这封信。');
      if(trip.read)return api.noChange();
      trip.read=true;
      return this.game.commit(state,[{type:'LETTER_READ',travelId:id,letterId:trip.letterId,at:this.game.save.clock()}]);
    }
    claim(id){
      const state=this.game.snapshot();
      const trip=Object.hasOwn(state.travels,id)&&state.travels[id];
      if(!trip?.read)return api.reject('letter-unread','请先读这封信。');
      if(trip.claimed)return api.noChange();
      trip.claimed=true;
      const at=this.game.save.clock();
      const events=[{type:'SOUVENIR_CLAIMED',travelId:id,letterId:trip.letterId,at}];
      api.applyReward(state,this.game.registry,this.game.registry.get('letters',trip.letterId).reward,'travels/'+id,at,events);
      return this.game.commit(state,events);
    }
  }
  Object.assign(api,{TravelEngine,validateTravels});
})();

