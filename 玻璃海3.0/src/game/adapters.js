(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const routes=new Set(['ocean','fish','rest','journal','map','journey','home','letters','atlas','world','scroll','workshop','culture']);
  if(api.experienceFor)for(const route of ['sanctuary','poem','soundscape','bedside','pearls','post'])routes.add(route);
  class Router {
    static resolve(hash){const raw=hash.slice(1),route=raw.split('/')[0];return routes.has(route)?route:'ocean'}
    static navigate(browser,route){if(routes.has(route))browser.location.hash=route}
  }
  class SceneAdapter {
    constructor(registry,game){this.registry=registry;this.game=game}
    config(regionId){return this.registry.get('regions',regionId)?.scene}
    targets(regionId){return this.registry.entries('discoveries').filter(([,value])=>value.region===regionId)}
    interact(regionId,discoveryId,proof){
      if(this.registry.get('discoveries',discoveryId)?.region!==regionId)return {ok:false,code:'target',message:'这个发现点不在当前海域。'};
      return this.game.discover(discoveryId,proof);
    }
    static readLegacyMessage(event,frameWindow){
      if(!frameWindow||event.source!==frameWindow||event.origin!=='null'||!api.isRecord(event.data))return null;
      const message=event.data;
      switch(message.glassScene){
        case 'ready': case 'failed': return {glassScene:message.glassScene};
        case 'progress': return Number.isFinite(message.percent)&&message.percent>=0&&message.percent<=100?{glassScene:'progress',percent:message.percent}:null;
        case 'selection':
          return [0,1,2].includes(message.site)&&['dawn','dusk','night','rain'].includes(message.light)
            ?{glassScene:'selection',site:message.site,light:message.light}:null;
        case 'quiet': case 'orbit':
          return typeof message.on==='boolean'?{glassScene:message.glassScene,on:message.on}:null;
        case 'hotspot':
          return ['fish','rest','bottle','garden','map'].includes(message.route)?{glassScene:'hotspot',route:message.route}:null;
        default:return null;
      }
    }
  }
  Object.assign(api,{Router,SceneAdapter});
})();

