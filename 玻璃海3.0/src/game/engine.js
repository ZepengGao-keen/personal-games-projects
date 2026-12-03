(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const reject=(code,message)=>({ok:false,code,message});
  const noChange=()=>({ok:true,changed:false});
  class EventBus {
    #listeners=new Map();
    #queue=[];
    #delivering=false;
    on(type,listener){
      if(!this.#listeners.has(type))this.#listeners.set(type,new Set());
      const listeners=this.#listeners.get(type);
      listeners.add(listener);
      return ()=>listeners.delete(listener);
    }
    publish(events){
      this.#queue.push(...events);
      if(this.#delivering)return;
      this.#delivering=true;
      try{
        while(this.#queue.length){
          const event=this.#queue.shift();
          Object.freeze(event);
          const listeners=new Set([...this.#listeners.get(event.type)??[],...this.#listeners.get('*')??[]]);
          for(const listener of listeners){
            try{listener(event)}catch(error){console.error('游戏事件监听器失败',error);}
          }
        }
      }finally{this.#delivering=false}
    }
  }
  function applyReward(game,registry,reward,source,at,events){
    if(!reward)return;
    for(const itemId of reward.items??[]){
      const item=registry.get('items',itemId);
      const owned=game.inventory[itemId];
      if(owned&&(item.unique||owned.sources.includes(source)))continue;
      game.inventory[itemId]={quantity:(owned?.quantity??0)+1,sources:[...owned?.sources??[],source]};
      events.push({type:'ITEM_ACQUIRED',itemId,source,at});
    }
    for(const collectionId of reward.collections??[]){
      if(Object.hasOwn(game.collection,collectionId))continue;
      game.collection[collectionId]={foundAt:at,read:false,source};
      events.push({type:'COLLECTION_ADDED',collectionId,source,at});
    }
  }
  function checkActivity(activity,proof){
    if(!activity)return true;
    if(!Array.isArray(proof))return false;
    if(activity.type==='order')return proof.length===activity.order.length&&proof.every((value,index)=>value===activity.order[index]);
    if(activity.type==='weave')return proof.length===6&&proof.every(value=>Number.isInteger(value)&&value>=0&&value<activity.tiles.length);
    return false;
  }
  class GameState {
    constructor(save,registry){
      this.save=save;
      this.registry=registry;
      this.events=new EventBus();
    }
    snapshot(){return this.save.game()}
    story(storyId){return this.registry.get('stories',storyId)?this.snapshot().stories[storyId]:undefined}
    commit(game,events){
      const result=this.save.writeGame(game);
      if(result.ok)this.events.publish(events);
      return result;
    }
    enterRegion(regionId){
      if(!this.registry.get('regions',regionId))return reject('region','未知海域。');
      const game=this.snapshot();
      if(game.region===regionId)return noChange();
      const at=this.save.clock();
      game.region=regionId;
      game.visits[regionId]??=at;
      return this.commit(game,[{type:'REGION_ENTERED',regionId,at}]);
    }
    discover(discoveryId,proof){
      const entry=this.registry.get('discoveries',discoveryId);
      if(!entry)return reject('discovery','未知发现点。');
      const game=this.snapshot();
      if(game.region!==entry.region)return reject('region-required','请先进入该海域。');
      if(Object.hasOwn(game.discoveries,discoveryId))return noChange();
      const missing=api.discoveryRequirements(entry).find(id=>!Object.hasOwn(game.discoveries,id));
      if(missing)return reject('discovery-required','先到地图上'+this.registry.get('discoveries',missing).action+'。');
      if(!checkActivity(entry.activity,proof))return reject('activity-required','先完成这个发现点的互动。');
      const at=this.save.clock();
      game.discoveries[discoveryId]=at;
      const events=[{type:'DISCOVERY_FOUND',discoveryId,regionId:entry.region,at}];
      applyReward(game,this.registry,entry.reward,'discoveries/'+discoveryId,at,events);
      return this.commit(game,events);
    }
    startStory(storyId){
      const story=this.registry.get('stories',storyId);
      if(!story)return reject('story','未知故事。');
      const game=this.snapshot();
      if(game.region!==story.region)return reject('region-required','请先进入故事所在的海域。');
      if(Object.hasOwn(game.stories,storyId))return noChange();
      if(story.previous&&!game.stories[story.previous]?.completed)return reject('chapter-required','先读完《'+this.registry.get('stories',story.previous).title+'》。');
      game.stories[storyId]={node:story.start,completed:false,vars:{},history:[story.start]};
      return this.commit(game,[{type:'STORY_STARTED',storyId,nodeId:story.start,at:this.save.clock()}]);
    }
    advance(storyId,expectedNodeId,choiceId){
      const story=this.registry.get('stories',storyId);
      if(!story)return reject('story','未知故事。');
      const game=this.snapshot();
      const progress=game.stories[storyId];
      if(!progress)return reject('not-started','这段故事还未开始。');
      if(progress.completed||progress.node!==expectedNodeId)return noChange();
      if(game.region!==story.region)return reject('region-required','请先返回故事所在的海域。');
      const node=story.nodes[progress.node];
      if(node.requiresAny?.length&&!node.requiresAny.some(id=>Object.hasOwn(game.discoveries,id)))return reject('discovery-required','在浮岛任选一项活动后再回来。');
      if(api.discoveryRequirements(node).some(id=>!Object.hasOwn(game.discoveries,id)))return reject('discovery-required','请先完成这一步观察。');
      if(!Object.hasOwn(node.options,choiceId))return reject('choice','无效的剧情选项。');
      const option=node.options[choiceId];
      const at=this.save.clock();
      const events=[{type:'STORY_NODE_COMPLETED',storyId,nodeId:expectedNodeId,at}];
      if(option.set){
        progress.vars[option.set.key]=option.set.value;
        events.push({type:'CHOICE_SELECTED',storyId,nodeId:expectedNodeId,choiceId,at});
      }
      if(option.next===null){
        progress.completed=true;
        events.push({type:'CHAPTER_COMPLETED',storyId,at});
        applyReward(game,this.registry,story.reward,'stories/'+storyId,at,events);
      }else{
        progress.node=option.next;
        progress.history.push(option.next);
      }
      return this.commit(game,events);
    }
    skipIntro(){
      const game=this.snapshot();
      if(game.onboarding==='free'||game.stories['first-tide']?.completed)return noChange();
      if(game.region!=='chulan')return reject('region-required','请先进入初澜湾。');
      const at=this.save.clock();
      const events=[{type:'INTRO_SKIPPED',at}];
      game.onboarding='free';
      applyReward(game,this.registry,{items:['stone-lamp']},'stories/first-tide',at,events);
      return this.commit(game,events);
    }
    markRead(collectionId){
      if(!this.registry.get('collections',collectionId))return reject('collection','未知收藏。');
      const game=this.snapshot();
      const entry=game.collection[collectionId];
      if(!entry)return reject('not-found','先在海域中发现这项收藏。');
      if(entry.read)return noChange();
      entry.read=true;
      return this.commit(game,[{type:'COLLECTION_READ',collectionId,at:this.save.clock()}]);
    }
  }
  Object.assign(api,{GameState,EventBus,applyReward,reject,noChange,checkActivity});
})();

