(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const HOME_SIZE=Object.freeze({columns:6,rows:4});
  const HOME_OPTIONS=Object.freeze({
    lighting:Object.freeze({clear:'晴昼',amber:'黄昏',moon:'月夜'}),
    backdrop:Object.freeze({sand:'白沙庭',stone:'青石庭'}),
    sound:Object.freeze({quiet:'静音',current:'轻水流',waves:'远处海浪'})
  });
  const rotations=[0,90,180,270];
  const posValid=pos=>Number.isInteger(pos?.x)&&Number.isInteger(pos?.y)&&pos.x>=0&&pos.y>=0&&pos.x<HOME_SIZE.columns&&pos.y<HOME_SIZE.rows;
  const unlocked=state=>state.onboarding==='free'||state.stories['first-tide']?.completed===true;
  const countPlaced=(layout,id)=>layout.filter(entry=>entry.itemId===id).length;
  const defaults=()=>({layout:[],lighting:'clear',backdrop:'sand',sound:'quiet'});
  function freshHome(){return {...defaults(),previous:null,sequence:0,firstPlacedAt:null}}
  function validateHome(input,inventory,registry){
    const validSeq=Number.isSafeInteger(input?.sequence)&&input.sequence>=0;
    const validStamp=input?.firstPlacedAt===null||Number.isSafeInteger(input?.firstPlacedAt)&&input.firstPlacedAt>=0;
    if(!validSeq||!validStamp)throw Error('庭院存档的序号或时间无效。');
    function cleanLayout(layout){
      if(!Array.isArray(layout)||layout.length>HOME_SIZE.columns*HOME_SIZE.rows)throw Error('庭院布局无效。');
      const cells=new Set(),ids=new Set(),counts=new Map();
      return layout.map(entry=>{
        const {instanceId,itemId,x,y,rotation}=entry??{};
        const number=/^placement-([1-9]\d*)$/.exec(instanceId)?.[1];
        const cell=x+':'+y;
        const item=registry.get('items',itemId);
        const count=(counts.get(itemId)??0)+1;
        if(!number||Number(number)>input.sequence||ids.has(instanceId)||!item?.assetId||count>(inventory[itemId]?.quantity??0)
          ||!posValid(entry)||cells.has(cell)||!rotations.includes(rotation))throw Error('庭院摆件超出库存、重叠或位置无效。');
        cells.add(cell);ids.add(instanceId);counts.set(itemId,count);
        return {instanceId,itemId,x,y,rotation};
      });
    }
    function scene(value){
      if(!api.isRecord(value)||!Object.entries(HOME_OPTIONS).every(([key,options])=>Object.hasOwn(options,value[key])))
        throw Error('庭院环境数据无效。');
      return {layout:cleanLayout(value.layout),lighting:value.lighting,backdrop:value.backdrop,sound:value.sound};
    }
    return {...scene(input),sequence:input.sequence,firstPlacedAt:input.firstPlacedAt,previous:input.previous===null?null:scene(input.previous)};
  }
  class HomeEngine {
    constructor(game){this.game=game}
    unlocked(){return unlocked(this.game.snapshot())}
    available(itemId){
      const state=this.game.snapshot();
      return (state.inventory[itemId]?.quantity??0)-countPlaced(state.home.layout,itemId);
    }
    change(event,mutate){
      const state=this.game.snapshot();
      if(!unlocked(state))return api.reject('home-locked','和阿橘告别后，就能安置庭院。');
      const home=state.home;
      const previous={layout:structuredClone(home.layout),lighting:home.lighting,backdrop:home.backdrop,sound:home.sound};
      const at=this.game.save.clock();
      const outcome=mutate(state,home,at);
      if(outcome?.ok!==undefined)return outcome;
      home.previous=event==='HOME_UNDONE'?null:previous;
      return this.game.commit(state,[{type:event,...outcome,at}]);
    }
    place(itemId,position){
      return this.change('ITEM_PLACED',(state,home,at)=>{
        const spec=this.game.registry.get('items',itemId);
        if(!spec?.assetId)return api.reject('invalid-item','这件物品无法摆放。');
        if(countPlaced(home.layout,itemId)>=(state.inventory[itemId]?.quantity??0))return api.reject('no-stock','这件物品已经摆出或尚未获得。');
        if(!posValid(position))return api.reject('position','请在庭院格内摆放。');
        if(home.layout.some(item=>item.x===position.x&&item.y===position.y))return api.reject('occupied','这里已有一件摆设。');
        const instanceId='placement-'+(++home.sequence);
        home.layout.push({instanceId,itemId,x:position.x,y:position.y,rotation:0});
        if(itemId==='stone-lamp')home.firstPlacedAt??=at;
        return {instanceId,itemId};
      });
    }
    edit(instanceId,event,mutate){
      return this.change(event,(_state,home)=>{
        const item=home.layout.find(entry=>entry.instanceId===instanceId);
        if(!item)return api.reject('missing','没有这件摆设。');
        const result=mutate(home,item);
        return result??{instanceId,itemId:item.itemId};
      });
    }
    move(instanceId,position){
      return this.edit(instanceId,'ITEM_MOVED',(home,item)=>{
        if(!posValid(position))return api.reject('position','请将摆设移到庭院格内。');
        if(item.x===position.x&&item.y===position.y)return api.noChange();
        if(home.layout.some(entry=>entry.x===position.x&&entry.y===position.y))return api.reject('occupied','这里已有一件摆设。');
        Object.assign(item,{x:position.x,y:position.y});
      });
    }
    rotate(instanceId){
      return this.edit(instanceId,'ITEM_ROTATED',(_home,item)=>{item.rotation=(item.rotation+90)%360;});
    }
    remove(instanceId){
      return this.edit(instanceId,'ITEM_REMOVED',(home,item)=>{home.layout=home.layout.filter(entry=>entry!==item);});
    }
    undo(){
      return this.change('HOME_UNDONE',(_state,home)=>{
        if(!home.previous)return api.noChange();
        Object.assign(home,home.previous);
        return {};
      });
    }
    setEnvironment(key,value){
      if(!Object.hasOwn(HOME_OPTIONS,key)||!Object.hasOwn(HOME_OPTIONS[key],value))return api.reject('invalid','庭院环境选项无效。');
      return this.change('HOME_ENVIRONMENT_CHANGED',(_state,home)=>{
        if(home[key]===value)return api.noChange();
        home[key]=value;
        return {field:key,value};
      });
    }
  }
  Object.assign(api,{HomeEngine,HOME_OPTIONS,HOME_SIZE,freshHome,validateHome,isHomeUnlocked:unlocked});
})();

