(() => {
  'use strict';
  const api = globalThis.GlassSea;
  const {isRecord}=api;
  const SAVE_KEY='glass-sea.v3', LEGACY_KEY='glass-sea.v1', VERSION=api.validatePearls?6:api.contentForRelease?5:4;
  const string=value=>typeof value==='string';
  const stamp=value=>Number.isSafeInteger(value)&&value>=0;
  const day=value=>string(value)&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value));
  const recordList=(list,valid)=>Array.isArray(list)&&list.every(valid)&&new Set(list.map(v=>v.id)).size===list.length;
  const check=(result,message)=>{if(!result)throw Error(message)};
  const fail=(code,message)=>({ok:false,code,message});
  const freshLegacy=(reduced=false)=>({
    entries:[],bottles:[],favorites:[],progress:{},...(VERSION>=5?{lanternNotes:{}}:{}),...(VERSION===6?{pearls:[]}:{}),
    prefs:{...(VERSION===6?{mode:'seek'}:{}),scene:'dawn',quality:'auto',reduced,orbit:false,remember:true,tone:'listen',timer:0,levels:{waves:46,current:22,rain:0,forest:0,piano:0,ambient:16}}
  });
  const upgradeGame=(game,version)=>{
    check(isRecord(game),'游戏存档格式无效。');
    const base=version===3?{...game,home:api.freshHome(),travels:{},onboarding:'guided'}:game;
    return VERSION>=5&&version<5?{...base,culture:api.freshCulture()}:base;
  };
  const freshGame=()=>upgradeGame({region:null,visits:{},discoveries:{},stories:{},inventory:{},collection:{}},3);
  function validateLegacy(input, defaults) {
    check(isRecord(input),'旧版记录应为对象。');
    const {entries=[],bottles=[],favorites=[],progress={},prefs={}}=input;
    const hasId=v=>isRecord(v)&&string(v.id)&&v.id.length>0;
    check(recordList(entries,v=>hasId(v)&&day(v.date)&&stamp(v.created)&&string(v.note)&&string(v.tags)&&string(v.mood)
      &&typeof v.star==='boolean'&&typeof v.important==='boolean'&&(v.photo===''||string(v.photo)&&/^data:image\/webp;base64,[a-z0-9+/=]+$/i.test(v.photo))),'日记或照片格式无效。');
    check(recordList(bottles,v=>hasId(v)&&string(v.note)&&day(v.openDate)&&stamp(v.created)&&typeof v.opened==='boolean'),'漂流瓶格式无效。');
    check(Array.isArray(favorites)&&favorites.every(v=>string(v)&&/^[a-z][a-z0-9-]*\/\d+$/.test(v)),'旧版收藏格式无效。');
    check(isRecord(progress)&&Object.entries(progress).every(([k,v])=>/^(aju|lan|mi|blue)$/.test(k)&&Number.isSafeInteger(v)&&v>=0&&v<=1),'旧版故事进度格式无效。');
    check(isRecord(prefs),'用户设置格式无效。');
    if(prefs.levels!==undefined)check(isRecord(prefs.levels),'音量设置格式无效。');
    const controls={...defaults.prefs,...prefs,levels:{...defaults.prefs.levels,...prefs.levels}};
    check(['dawn','dusk','night','rain'].includes(controls.scene)&&['auto','low'].includes(controls.quality)
      &&['reduced','orbit','remember'].every(k=>typeof controls[k]==='boolean')
      &&string(controls.tone)&&Number.isFinite(controls.timer)&&controls.timer>=0
      &&Object.values(controls.levels).every(v=>Number.isFinite(v)&&v>=0&&v<=100),'用户设置含无效值。');
    if(VERSION===6)check(['seek','quiet'].includes(controls.mode),'体验模式设置无效。');
    return structuredClone({entries,bottles,favorites,progress,prefs:controls,
      ...(VERSION>=5?{lanternNotes:api.validateNotes(input.lanternNotes??{})}:{}),
      ...(VERSION===6?{pearls:api.validatePearls(input.pearls??[],entries)}:{})});
  }
  function validateGame(input,registry) {
    check(isRecord(input),'游戏存档格式无效。');
    const {region,visits,discoveries,stories,inventory,collection,onboarding}=input;
    check(['guided','free'].includes(onboarding),'引导状态无效。');
    const travels=api.validateTravels(input.travels,registry);
    const culture=VERSION>=5?api.validateCulture(input.culture,registry):null;
    const lookup=(kind,id)=>registry.get(kind,id);
    const table=(value,kind,valid)=>{
      check(isRecord(value)&&Object.entries(value).every(([id,entry])=>lookup(kind,id)&&valid(entry,lookup(kind,id),id)), '游戏存档含无效 '+kind+'。');
    };
    table(visits,'regions',stamp);
    check(region===null||lookup('regions',region)&&Object.hasOwn(visits,region),'当前海域无效。');
    table(discoveries,'discoveries',(value,spec)=>stamp(value)&&Object.hasOwn(visits,spec.region));
    table(stories,'stories',(v,story)=>{
      if(!isRecord(v)||!Object.hasOwn(visits,story.region)||!Object.hasOwn(story.nodes,v.node)||typeof v.completed!=='boolean'
        ||!isRecord(v.vars)||!Array.isArray(v.history)||!v.history.length||!v.history.every(id=>Object.hasOwn(story.nodes,id)))return false;
      const variables=Object.values(story.nodes).flatMap(n=>Object.values(n.options).flatMap(o=>o.set?[o.set]:[]));
      return Object.entries(v.vars).every(([key,value])=>variables.some(set=>set.key===key&&set.value===value))
        && v.history[0]===story.start && v.history.at(-1)===v.node;
    });
    const origin=(value,group,entryId)=>{
      if(!string(value))return false;
      const [kind,id,...rest]=value.split('/');
      if(rest.length)return false;
      if(kind==='travels'){
        const trip=Object.hasOwn(travels,id)&&travels[id];
        return trip?.claimed&&lookup('letters',trip.letterId).reward?.[group]?.includes(entryId);
      }
      if(kind==='culture')return culture&&Object.hasOwn(culture.done,id)&&lookup(kind,id)?.reward?.[group]?.includes(entryId);
      if(!['discoveries','stories'].includes(kind))return false;
      return lookup(kind,id)?.reward?.[group]?.includes(entryId);
    };
    table(inventory,'items',(v,spec,id)=>isRecord(v)&&Number.isSafeInteger(v.quantity)&&v.quantity>=1
      &&(!spec.unique||v.quantity===1)&&Array.isArray(v.sources)&&v.sources.length>0&&new Set(v.sources).size===v.sources.length&&v.sources.every(source=>origin(source,'items',id)));
    table(collection,'collections',(v,_spec,id)=>isRecord(v)&&stamp(v.foundAt)&&typeof v.read==='boolean'&&origin(v.source,'collections',id));
    const cleanStories=Object.fromEntries(Object.entries(stories).map(([key,v])=>[key,{node:v.node,completed:v.completed,vars:v.vars,history:v.history}]));
    const cleanItems=Object.fromEntries(Object.entries(inventory).map(([key,v])=>[key,{quantity:v.quantity,sources:v.sources}]));
    const cleanCollection=Object.fromEntries(Object.entries(collection).map(([key,v])=>[key,{foundAt:v.foundAt,read:v.read,source:v.source}]));
    const home=api.validateHome(input.home,cleanItems,registry);
    check(onboarding==='free'||cleanStories['first-tide']?.completed||(!home.layout.length&&home.firstPlacedAt===null&&!Object.keys(travels).length),'庭院和旅行尚未开放。');
    for(const trip of Object.values(travels)){
      if(!trip.claimed)continue;
      const reward=lookup('letters',trip.letterId).reward;
      check((reward.items??[]).every(id=>Object.hasOwn(cleanItems,id))&&(reward.collections??[]).every(id=>Object.hasOwn(cleanCollection,id)),'旅行领取记录缺少纪念物。');
    }
    for(const id of Object.keys(culture?.done??{})){
      const reward=lookup('culture',id).reward;
      check(reward.items.every(key=>Object.hasOwn(cleanItems,key))&&reward.collections.every(key=>Object.hasOwn(cleanCollection,key)),'清欢收藏记录不完整。');
    }
    return structuredClone({region,visits,discoveries,stories:cleanStories,inventory:cleanItems,collection:cleanCollection,onboarding,home,travels,...(culture?{culture}:{})});
  }
  class SaveManager {
    constructor(storage,registry,{clock=Date.now,reduced=false}={}) {
      this.storage=storage;this.registry=registry;this.clock=clock;
      this.defaults=freshLegacy(reduced);
      this.state={version:VERSION,revision:0,game:freshGame(),legacy:freshLegacy(reduced)};
      this.status='ready';this.message='';this.lastRaw=null;
      this.load();
    }
    load() {
      let raw,old;
      try{
        raw=this.storage.getItem(SAVE_KEY);
        old=raw===null?this.storage.getItem(LEGACY_KEY):null;
      }catch{
        this.status='session';this.message='当前浏览器无法访问本地存储，此次进度仅保留在页面中。离开前可以导出备份。';return;
      }
      try{
        if(raw!==null){
          const parsed=JSON.parse(raw);
          check(Number.isInteger(parsed.version)&&parsed.version>=3&&parsed.version<=VERSION,'存档版本与当前页面不兼容。');
          check(stamp(parsed.revision),'存档修订信息无效。');
          this.state={version:VERSION,revision:parsed.revision,game:validateGame(upgradeGame(parsed.game,parsed.version),this.registry),legacy:validateLegacy(parsed.legacy,this.defaults)};
          this.lastRaw=raw;
        }else if(old!==null){
          const parsed=JSON.parse(old);
          check(isRecord(parsed)&&['entries','bottles','favorites','progress','prefs'].some(k=>Object.hasOwn(parsed,k)),'无法识别 2.0 存档。');
          this.state.legacy=validateLegacy(parsed,this.defaults);
          const saved=this.commit({});
          if(saved.ok){this.status='migrated';this.message='已迁移同一存储空间中的 2.0 记录，原始存档保留。';}
          else{this.status='read-only';this.message='读取了旧记录，但迁移未写入。请先导出备份，确认浏览器权限和剩余空间后刷新重试。';}
        }
      }catch{
        this.status='read-only';this.message='现有存档损坏或版本不兼容，已保护原始记录。请先备份原文件或在独立浏览器配置中体验。';
      }
    }
    legacy(){return structuredClone(this.state.legacy)}
    game(){return structuredClone(this.state.game)}
    commit(patch){
      if(this.status==='read-only')return fail('read-only',this.message);
      const next={...this.state,...patch,revision:this.state.revision+1};
      if(this.status!=='session'){
        try{
          if(this.storage.getItem(SAVE_KEY)!==this.lastRaw)return fail('conflict','存档在另一个页面发生了变化。请刷新后重试。');
          const raw=JSON.stringify(next);
          this.storage.setItem(SAVE_KEY,raw);
          this.lastRaw=raw;
        }catch{return fail('storage','未能写入存档。请检查浏览器存储权限或空间后重试。');}
      }
      this.state=next;
      return {ok:true,changed:true};
    }
    writeGame(game){
      try{return this.commit({game:validateGame(game,this.registry)})}
      catch(error){return fail('invalid',error.message)}
    }
    writeLegacy(legacy){
      try{return this.commit({legacy:validateLegacy({...legacy,...(VERSION>=5?{lanternNotes:this.state.legacy.lanternNotes}:{})},this.defaults)})}
      catch(error){return fail('invalid',error.message)}
    }
    writeCulture(game,notes){
      try{return this.commit({game:validateGame(game,this.registry),legacy:validateLegacy({...this.state.legacy,lanternNotes:notes},this.defaults)})}
      catch(error){return fail('invalid',error.message)}
    }
    exportBackup(kind){
      if(!['game','private'].includes(kind))throw Error('无法识别备份类型');
      return {format:'glass-sea',version:VERSION,kind,exportedAt:new Date(this.clock()).toISOString(),
        ...(kind==='game'?{game:this.game()}:{legacy:this.legacy()})};
    }
    parseBackup(data) {
      check(isRecord(data),'备份应为 JSON 对象。');
      if(data.format==='glass-sea'){
        check(Number.isInteger(data.version)&&data.version>=3&&data.version<=VERSION,'备份版本与当前页面不兼容。');
        if(data.kind==='game')return {game:validateGame(upgradeGame(data.game,data.version),this.registry)};
        if(data.kind==='private')return {legacy:validateLegacy(data.legacy,this.defaults)};
        throw Error('无法识别备份类型。');
      }
      check((data.version===undefined||data.version===1)&&['entries','bottles','favorites','progress','prefs'].every(k=>Object.hasOwn(data,k)),'无法识别 2.0 备份。');
      return {legacy:validateLegacy(data,this.defaults)};
    }
    importBackup(data){
      try{return this.commit(this.parseBackup(data))}
      catch(error){return fail('invalid',error.message)}
    }
    clear(kind){
      if(!['game','private','all'].includes(kind))return fail('invalid','无法识别清除范围。');
      const patch={};
      if(kind!=='private')patch.game=freshGame();
      if(kind==='all')patch.legacy=structuredClone(this.defaults);
      if(kind==='private')patch.legacy={...this.legacy(),entries:[],bottles:[],...(VERSION>=5?{lanternNotes:{}}:{}),...(VERSION===6?{pearls:[]}:{} )};
      const result=this.commit(patch);
      if(result.ok&&kind!=='game'&&this.status!=='session'){
        try{this.storage.removeItem(LEGACY_KEY);if(this.status==='migrated'){this.status='ready';this.message='';}}
        catch{return {...result,message:'3.0 记录已清除。当前存储空间的旧版副本清除失败，请在浏览器内清理。'};}
      }
      return result;
    }
  }
  Object.assign(api,{SaveManager,SAVE_KEY,LEGACY_KEY,validateGame});
})();

