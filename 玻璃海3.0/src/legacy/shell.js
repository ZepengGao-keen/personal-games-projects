
"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escape = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const icons = {
  logo:'<path d="M3 10.5c3.1 0 3.6-3 6.6-3 2.7 0 3.6 2.5 6 2.5 2.1 0 3.1-1 5.4-2.3M3 15c3.1 0 3.6-2.8 6.6-2.8 2.7 0 3.6 2.6 6 2.6 2.1 0 3.1-1 5.4-2.3"/>',
  waves:'<path d="M2 7c2 0 3-2 5-2s3 2 5 2 3-2 5-2 3 2 5 2M2 12c2 0 3-2 5-2s3 2 5 2 3-2 5-2 3 2 5 2M2 17c2 0 3-2 5-2s3 2 5 2 3-2 5-2 3 2 5 2"/>',
  fish:'<path d="M2 12c4-7 11-7 15-2l5-3v10l-5-3c-4 5-11 5-15-2Z"/><path d="M7 12h.01"/>',
  moon:'<path d="M20.8 14.4A9 9 0 0 1 9.6 3.2 9 9 0 1 0 20.8 14.4Z"/>',
  book:'<path d="M5 4h14v16H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 12h14M8 8h7m-7 4h5"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m15.4 8.6-2 4.8-4.8 2 2-4.8 4.8-2Z"/>',
  volume:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 9c2 1.7 2 4.3 0 6m2.8-9.2a8 8 0 0 1 0 12.4"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3Z M16 10l5 5m0-5-5 5"/>',
  settings:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="#0d2530"/><circle cx="16" cy="12" r="2" fill="#0d2530"/><circle cx="10" cy="18" r="2" fill="#0d2530"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>',
  sunset:'<path d="M3 17h18M5 21h14M7 15a5 5 0 0 1 10 0M12 2v3M4 7l2 2m14-2-2 2"/>',
  rain:'<path d="M6 15a4 4 0 0 1-.4-8 6 6 0 0 1 11.4.4A4 4 0 1 1 18 15M7 18l-1 3m6-3-1 3m6-3-1 3"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  heart:'<path d="M12 20s-8-4.6-8-10.1C4 6 9 4 12 8c3-4 8-2 8 1.9C20 15.4 12 20 12 20Z"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  coral:'<path d="M12 21V8m0 9c-5 0-8-3-8-8m8 5c4 0 7-3 7-7M4 13 2 12m12-3 1-5m4 7 3-2"/><path d="M12 8 9 4"/>',
  bottle:'<path d="m8 4 6 2m-5-3 5 2-1 4c3 2 4 4 3 6l-2 6-8-3 2-6c1-2 2-2 2-4Z"/>',
  jelly:'<path d="M3 12a9 9 0 1 1 18 0c-2 3-4 0-6 1s-4 1-6 0-4 2-6-1Zm5 3c0 3-1 4-2 5m6-5v6m4-6c0 3 1 4 2 5"/>'
};
const icon = key => '<span data-icon="' + key + '" aria-hidden="true"><svg viewBox="0 0 24 24">' + icons[key] + '</svg></span>';
for (const node of $$("[data-icon]")) {
  const replacement = document.createElement("template");
  replacement.innerHTML = icon(node.dataset.icon);
  node.replaceChildren(...replacement.content.firstElementChild.childNodes);
  node.setAttribute("aria-hidden","true");
}

const {ContentRegistry,stageContent,SaveManager,GameState,Router,SceneAdapter,FirstLightUI,backupSettings,downloadBackup}=GlassSea;
const registry=new ContentRegistry(GlassSea.contentForRelease??GlassSea.worldContent??stageContent);
const storage=GlassSea.devStorage??{
  getItem:key=>localStorage.getItem(key),
  setItem:(key,value)=>localStorage.setItem(key,value),
  removeItem:key=>localStorage.removeItem(key)
};
const save=new SaveManager(storage,registry,{clock:GlassSea.devClock??Date.now,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches});
const game=new GameState(save,registry);
const discoveryScene=new SceneAdapter(registry,game);
let data=save.legacy();
let dataEpoch=0;
function commit(next){
  const result=save.writeLegacy(next);
  if(!result.ok){notify(result.message);return false;}
  data=save.legacy();
  return true;
}
function refreshSaveNotice(){
  const item=$("#save-notice");
  item.textContent=save.message;
  item.hidden=!save.message;
}
function prefs(values) { return commit({...data,prefs:{...data.prefs,...values}}); }
let toastTimer;
function notify(text) {
  $("#toast").textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $("#toast").textContent = ""; }, 3500);
}
const stamp = value => new Date(value).toLocaleDateString("zh-CN",{year:"numeric",month:"long",day:"numeric"});
function dateField(date = new Date()) {
  return [date.getFullYear(),date.getMonth()+1,date.getDate()].map((n,i) => i ? String(n).padStart(2,"0") : n).join("-");
}
const getMood = key => moods.find(m => m[0] === key);
const isoDay = value => new Date(value + "T00:00:00").getTime();
const id = () => globalThis.crypto?.randomUUID?.() || Date.now() + "-" + Math.random().toString(36).slice(2);
const source = ([label,href]) => '<a class="source" href="' + href + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
const btn = (label,action,value="",cls="ghost",symbol="") =>
  '<button type="button" class="' + cls + '" data-action="' + action + '" data-value="' + escape(value) + '">' + (symbol ? icon(symbol) : "") + escape(label) + '</button>';
const link = (label,href,cls="ghost",symbol="arrow") =>
  '<a class="' + cls + '" href="' + href + '">' + (symbol ? icon(symbol) : "") + label + '</a>';
const selected = yes => ' aria-pressed="' + Boolean(yes) + '"';
const segment = (label,action,value,active) => btn(label,action,value,"seg-button").replace(' class=', selected(value === active) + ' class=');
const heading = (tag,title,sub) => '<div class="page-heading"><p class="eyebrow">' + tag + '</p><h1>' + title + '</h1><p>' + sub + '</p></div>';
const panel = (body,cls="") => '<section class="panel ' + cls + '">' + body + '</section>';
const dialog = $("#dialog");
function showDialog(title,body) {
  $("#dialog-body").innerHTML = '<div class="dialog-top"><h2 id="dialog-title">' + title + '</h2>'
    + '<button class="icon-button" data-action="close" aria-label="关闭" autofocus>' + icon("close") + '</button></div>' + body;
  if (!dialog.open) dialog.showModal();
  sceneOptions();
}
dialog.addEventListener("close",()=>sceneOptions());
dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
function support() {
  const body = '<div class="support-box"><p>如果你或身边的人可能马上受伤，请立刻联系当地紧急服务，或请身边安全、可信任的人帮你联系。尽量去一个有人陪伴的安全地方。</p>'
    + '<p>如果此刻很难独自应对，可以告诉可信任的大人、家长或监护人、老师、学校辅导老师，或联系专业心理健康服务。你可以从一句「我现在需要有人陪我」开始。</p></div>'
    + '<p class="caption">小鱼靠本地词语规则提示支持方式，可能错过或误触发。游戏放松文案待专业审核。你也可以查阅专业机构的压力应对资料。</p>'
    + '<p>'+source(['世界卫生组织 · 压力应对插图指南','https://www.who.int/publications/i/item/9789240003927'])+'</p>';
  showDialog("获得支持",body);
}

const audio = new SeaAudio();
const firstLight=new FirstLightUI({game,registry,scene:discoveryScene,render,notify,go,audio,ui:{btn,link,heading,panel,escape}});
const workshop=GlassSea.WorkshopUI?new GlassSea.WorkshopUI({game,registry,render,notify,source,ui:{btn,link,heading,panel,escape}}):null;
const worldUI=new GlassSea.WorldUI({game,registry,scene:discoveryScene,render,notify,go,audio,dive:index=>openDive(index,siteWeather[index]),ui:{btn,link,heading,panel,escape}});
const wellness=GlassSea.WellnessUI?new GlassSea.WellnessUI({save,game,audio,render,notify,commit,source,icon,ui:{btn,link,heading,panel,escape},fish,tracks:soundTracks,cancelSpeech}):null;
let route = "ocean";
let experience='seek',seekReturn='ocean',quietReturn='sanctuary';
let timeTimer=0,scenePercent=0;
let currentFish = fish[0].id;
let fishMode = "talk";
let sessionTone = data.prefs.tone;
let chapter = 0;
const chats = new Map();
let supportActive = false;
let journalMode = "entry";
let mood = "";
let editEntry = "";
let filter = "";
let entryDraft = null;
let collectionMode = "regions";
let restMode = "mixer";
let currentExercise = null;
let practice = null;
let sleep = null;
let diving = false;
let sceneReady = false;
let sceneFailed = false;
let sceneTimer;
let temporaryScene = "";
const hero = $("#hero");
const frame = $("#scene-frame");

// 海面与潜航共用应用导航。每次新的入水请求只切换一次镜头。
let selectedSite = 0;
let commandNumber = 0;
let entryCommand = null;
let lastDiveButton = null;
const siteWeather = ['dawn','dusk','night'];
const siteNames = ['珊瑚花园','沉船遗迹','荧光深境'];
function sendScene(message) {
  if (frame.hasAttribute('srcdoc')) frame.contentWindow?.postMessage({glassApp:message},'*');
}
function setSceneProgress(value){
  scenePercent=Math.round(value);
  $('#stage-loading progress').value=scenePercent;
  $('#stage-percent').textContent=scenePercent+'%';
}
function currentScene() { return temporaryScene || data.prefs.scene; }
function sceneOptions() {
  sendScene({
    quality:data.prefs.quality, orbit:data.prefs.orbit,
    paused:route!=='ocean' || !diving || data.prefs.reduced || sceneFailed || document.hidden || dialog.open,
    entry:entryCommand
  });
}
function openDive(site, light, source) {
  if (!Number.isInteger(site) || !siteNames[site]) return;
  selectedSite=site;
  lastDiveButton=source || document.activeElement;
  diving=true;
  entryCommand={id:++commandNumber,site,light};
  if(route!=='ocean') go('ocean'); else updateScene();
  $('#exit-dive').focus({preventScroll:true});
  window.scrollTo(0,0);
}
function leaveDive() {
  diving=false;
  hero.classList.remove('quiet');$('#quiet-view').setAttribute('aria-pressed',false);sendScene({quiet:false});
  updateScene();
  const origin=lastDiveButton?.isConnected && lastDiveButton.getClientRects().length ? lastDiveButton : $('#enter-dive');
  origin.focus({preventScroll:true});
}
function retryScene() {
  clearTimeout(sceneTimer); sceneReady=false; sceneFailed=false; scenePercent=0;
  frame.removeAttribute('srcdoc');
  entryCommand={id:++commandNumber,site:selectedSite,light:currentScene()};
  updateScene();
}
function watchScene() {
  clearTimeout(sceneTimer);
  if(diving && route==='ocean' && !sceneReady && !sceneFailed && !data.prefs.reduced && !document.hidden)
    sceneTimer=setTimeout(()=>{sceneFailed=true;updateScene()},90000);
}
function updateScene() {
  const reduced=data.prefs.reduced, fallback=diving && (reduced || sceneFailed);
  document.body.classList.toggle('reduce-motion',reduced);
  hero.dataset.scene=currentScene();
  hero.dataset.site=String(selectedSite);hero.style.setProperty('--still-photo','var(--station-'+selectedSite+')');
  hero.classList.toggle('diving',diving);
  hero.classList.toggle('live',diving && sceneReady && !fallback);
  hero.classList.toggle('still',!!fallback);
  document.body.classList.toggle('underwater',diving && route==='ocean');
  $('#hero-scene').textContent=scenes[currentScene()];
  for (const b of $$('.scene-tabs button')) b.setAttribute('aria-pressed',String(b.dataset.value===currentScene()));
  $('#still-title').textContent=siteNames[selectedSite];
  $('#still-message').textContent=reduced?'正在使用静态海景。可在设置中开启动画。':'当前设备未能完成 3D 渲染，可重试或浏览海底发现。';
  $('#retry-scene').hidden=reduced;
  $('#change-motion').hidden=!reduced;
  $('#quiet-view').hidden=!sceneReady || fallback;
  $('#journey-link').hidden=!diving || selectedSite!==discoveryScene.config('chulan').site;
  frame.hidden=!diving || fallback;
  $('#stage-loading').hidden=!diving||fallback||sceneReady;
  setSceneProgress(sceneReady?100:scenePercent);
  if (diving && route==='ocean' && !frame.hidden && !frame.hasAttribute('srcdoc')) {
    frame.srcdoc=$('#model-source').textContent.replaceAll('</glass-script','</scr'+'ipt');
  }
  watchScene();
  sceneOptions();
}
function showDiscoveries() {
  showDialog('海底发现','<div class="discover-list">'+(selectedSite===discoveryScene.config('chulan').site?btn('前往初澜湾','journeyLink','','ghost','compass'):'')+[
    ['fish','fish','小丑鱼','去听阿橘的故事'],['rest','jelly','栉水母','进入静海放松练习'],
    ['bottle','bottle','砗磲','去深海邮局寄一封信'],['garden','coral','珊瑚群','查看日记与收藏'],
    ['map','compass','沉船','参观潮汐博物馆']
  ].map(([key,mark,name,desc])=>'<button data-action="hotspot" data-value="'+key+'">'+icon(mark)+'<span><strong>'+name+'</strong><small>'+desc+'</small></span>'+icon('arrow')+'</button>').join('')+'</div>');
}


function go(next) {
  if (next === route) { render(); return; }
  Router.navigate(window,next);
}
window.addEventListener("message", event => {
  const msg=SceneAdapter.readLegacyMessage(event,frame.contentWindow);
  if(!msg)return;
  if (msg?.glassScene === "progress"&&!sceneReady) { setSceneProgress(msg.percent);watchScene(); }
  if(msg?.glassScene==="selection" && diving && route==="ocean" && Number.isInteger(msg.site) && siteNames[msg.site] && Object.hasOwn(scenes,msg.light)){
    selectedSite=msg.site; prefs({scene:msg.light});updateScene();
  }
  if(msg?.glassScene==="orbit" && typeof msg.on==="boolean")prefs({orbit:msg.on});
  if(msg?.glassScene==="quiet" && typeof msg.on==="boolean"){hero.classList.toggle('quiet',msg.on);$('#quiet-view').setAttribute('aria-pressed',msg.on)}
  if (msg?.glassScene === "ready") { clearTimeout(sceneTimer); sceneFailed = false; sceneReady = true; updateScene(); }
  if (msg?.glassScene === "failed") { clearTimeout(sceneTimer); sceneFailed = true; updateScene(); }
  if (msg?.glassScene === "hotspot" && route === "ocean" && diving && ["fish","rest","bottle","garden","map"].includes(msg.route)) openHotspot(msg.route);
});
document.addEventListener("visibilitychange", () => {
  watchScene();sceneOptions();
  document.body.classList.toggle('background-page',document.hidden);
  if (!document.hidden && audio.playing) audio.applyDeadline();
  updateTimes();
});
function openHotspot(value) {
  if(dialog.open)dialog.close();
  if (value === "bottle") { journalMode = "bottle"; go(wellness?'post':'journal'); }
  else if (value === "garden") { journalMode = "garden"; go("journal"); }
  else if (value === "fish") { selectFish("aju"); go("fish"); }
  else if (value === "rest") { restMode = "practice"; go("rest"); }
  else { collectionMode = "museum"; go("map"); }
}

const paths = [
  ["fish","fish","与小鱼聊聊","倾诉此刻，或听一段故事","#a2d9d1"],
  ["rest","moon","去静海休息","放松练习、声音与睡前下潜","#c5b8e4"],
  ["journal","book","写一页潮汐日记","把今天的感受留在这里","#e0b3ac"],
  ["map","compass","翻开海图","去看看海洋的另一边","#9fcfdf"]
];
$("#paths").innerHTML = paths.map(([url,mark,title,desc,tint]) => '<a class="path-card" href="#' + url + '" style="--tint:' + tint + '">' + icon(mark)
  + '<div><h3>' + title + '</h3><p>' + desc + '</p></div>' + icon("arrow") + '</a>').join("");


function updateSoundButton() {
  const button = $('[data-action="sound"]');
  button.setAttribute("aria-pressed",audio.playing);
  button.setAttribute("aria-label",audio.playing ? "暂停环境声音" : "播放环境声音");
  button.innerHTML = icon(audio.playing ? "volume" : "mute");
}
function chooseExperience(){
  if(!wellness)return;
  const mode=experience==='seek'?'quiet':'seek';
  prefs({mode});
  location.hash=mode==='seek'?seekReturn:quietReturn;
}
function nav() {
  const destination=Router.resolve(location.hash);
  const nextExperience=GlassSea.experienceFor?.(destination)??'seek';
  const changed=!wellness||lastHash!==location.hash;
  const previousFocus=document.activeElement,wasNavigated=lastHash!==null&&changed;
  if(wellness&&changed){
    wellness.leave();
    if(nextExperience!==experience||experience==='quiet'){audio.stop();cancelSpeech();}
    if(nextExperience==='quiet')quietReturn=destination==='poem'?'poem':location.hash.slice(1)||'sanctuary';
    else seekReturn=location.hash.slice(1)||'ocean';
    experience=nextExperience;lastHash=location.hash;
  }
  workshop?.pause();
  worldUI.stopSound();
  if (route === "journal" && destination !== "journal") readDraft();
  if (route === "fish" && destination !== "fish") cancelSpeech();
  if (route === "rest" && destination !== "rest" && sleep) finishSleep();
  if (route === "rest" && destination !== "rest") practice = null;
  if(route==="home" && destination!=="home")firstLight.stopAudio();
  if(destination==="letters")firstLight.prepareLetters();
  route = destination;
  if (dialog.open) dialog.close();
  window.scrollTo(0,0);
  render();
  if(wellness&&wasNavigated&&(!previousFocus?.isConnected||previousFocus===document.body)){
    const title=route==='ocean'?$('#hero h1'):$('#subpage h1');
    title?.setAttribute('tabindex','-1');
    title?.focus({preventScroll:true});
  }
}
let lastHash=null;
window.addEventListener("hashchange",nav);
function refreshExperience(){
  if(!wellness)return;
  document.body.dataset.experience=experience;
  document.body.classList.toggle('quiet-pure',wellness.pure);
  document.body.classList.toggle('quiet-paused',wellness.timeline.status==='paused');
  $('.navigation').hidden=experience==='quiet';
  const toggle=$('#experience-switch');
  toggle.hidden=false;
  toggle.textContent=experience==='quiet'?'返回寻海':'进入栖海';
  $('.brand').href=experience==='quiet'?'#sanctuary':'#ocean';
  const context=$('#home-context');
  if(route==='ocean'){
    const state=game.snapshot(),region=registry.get('regions',state.region);
    const term=GlassSea.solarTermAt(save.clock());
    const links=(state.region?link('继续探索',state.region==='chulan'?'#journey':'#world','text-button',''):'')
      +(GlassSea.isHomeUnlocked(state)?link('回庭院','#home','text-button',''):'')
      +(Object.values(state.travels).some(trip=>trip.state==='returned'&&!trip.claimed)?link('读一封来信','#letters','text-button',''):'');
    context.innerHTML='<span>'+escape(region?.title??'初澜湾')+(term?' · '+escape(term.title):'')+'</span>'+links;
    context.hidden=false;
  }
}
function render() {
  refreshExperience();
  $("#ocean").hidden = route !== "ocean";
  $("#subpage").hidden = route === "ocean";
  for (const a of $$("[data-route]")) {
    if (a.dataset.route === route) a.setAttribute("aria-current","page");
    else a.removeAttribute("aria-current");
  }
  if (route !== "ocean") $("#subpage").innerHTML = ({fish:fishPage,rest:restPage,journal:journalPage,map:mapPage,journey:()=>firstLight.journeyPage(),home:()=>firstLight.homePage(),letters:()=>firstLight.letterPage(),atlas:()=>worldUI.atlas(),world:()=>worldUI.world(),scroll:()=>worldUI.scroll(),workshop:()=>workshop?.page()??worldUI.atlas(),culture:()=>workshop?.culturePage()??worldUI.atlas(),
    sanctuary:()=>wellness.page('sanctuary'),poem:()=>wellness.page('poem'),soundscape:()=>wellness.page('soundscape'),
    bedside:()=>wellness.page('bedside'),pearls:()=>wellness.page('pearls'),post:()=>heading('','深海邮局','给未来的自己寄一封存在本机的信。')+bottlePage(true)})[route]();
  if(wellness&&['rest','journal','post'].includes(route))$('#subpage').insertAdjacentHTML('afterbegin',GlassSea.quietNav(route));
  workshop?.mount();
  wellness?.mount();
  refreshSaveNotice();
  updateSoundButton();
  updateScene();
  updateTimes();
}

const getFish = key => fish.find(f => f.id === key) || fish[0];
function selectFish(key) {
  currentFish = getFish(key).id;
  fishMode = "talk";
  chapter = data.prefs.remember ? data.progress[currentFish] || 0 : 0;
}
function portrait(f) {
  const fill = {
    clown:'<path fill="#e49c72" d="M17 32Q35 4 63 22l21-11v37L63 38Q35 56 17 32Z"/><path stroke="#f3ece4" stroke-width="5.5" d="M35 19q5 12 0 25m14-26q5 11 1 23"/>',
    lantern:'<path fill="#777eab" d="M15 31Q35 16 66 25l20-12-3 18 3 16-20-10Q38 45 15 31Z"/><path stroke-width="2.5" stroke="#e7d7ff" d="M37 37h.1m7 .2h.1m7-.4h.1m7-1h.1"/>',
    mud:'<path fill="#b09576" d="M12 36q1-12 22-13 25-3 45 9l10-8v25l-13-8q-25 10-49 2l-9 8h-7l8-11Z"/><circle fill="#e7cfae" cx="26" cy="22" r="5"/>',
    tang:'<path fill="#80a9d8" d="M15 32Q33 4 66 23l20-9-2 32-18-8Q35 57 15 32Z"/><path fill="#e4d08c" d="M65 25l21-11-2 32-19-10Z"/><path d="M29 22q21-9 37 5-16 17-35 14" stroke="#254661" stroke-width="5"/>'
  };
  return '<div class="fish-portrait"><svg viewBox="0 0 100 62" aria-hidden="true"><g stroke="#173b48" stroke-width="1.4">' + fill[f.kind]
    + '<circle cx="' + (f.kind === "mud" ? 26 : 25) + '" cy="' + (f.kind === "mud" ? 22 : 30) + '" r="2" fill="#182e38"/></g></svg></div>';
}
function fishPage() {
  const f = getFish(currentFish);
  const cards = fish.map(c => '<button class="fish-card" data-action="fish" data-value="' + c.id + '"' + selected(c.id === f.id) + ' style="--tint:' + c.color + '">'
    + portrait(c) + '<strong>' + c.name + '</strong><small>' + c.home + '</small></button>').join("");
  const side = panel('<span class="badge">物种档案</span><h2>' + f.species + '</h2><p class="muted"><i>' + f.latin + '</i></p><p>' + f.looks + '</p><p>' + f.fact + '</p><p>'
    + source(f.source) + '</p><hr><span class="badge">虚构角色</span><p>' + f.voice + '</p><p class="caption">' + f.links + '</p>'
    + (f.id==='aju'?'<div class="actions">'+link('去初澜湾找阿橘','#journey','ghost','compass')+link('旅行信箱','#letters','ghost','mail')+'</div>':''));
  const modes = '<div class="tabs">' + segment("倾诉","fishMode","talk",fishMode) + segment("故事","fishMode","story",fishMode) + '</div>';
  const c = f.stories[chapter] || f.stories[0];
  const key = f.id + "/" + chapter;
  const saved = data.favorites.includes(key);
  const center = fishMode === "story"
    ? panel(modes + '<p class="eyebrow">原创故事 · 第 ' + (chapter+1) + ' 章 · ' + c.place + '</p><h2>' + c.title + '</h2>'
      + c.text.split("\n\n").map(p => '<p>' + p + '</p>').join("") + '<p class="caption">读到 ' + (chapter+1) + ' / ' + f.stories.length
      + (data.prefs.remember ? ' · 进度保存在本机' : ' · 进度仅保留在当前页面会话') + '</p><div class="actions">'
      + (chapter > 0 ? btn("上一章","chapter",chapter-1) : '')
      + (chapter + 1 < f.stories.length ? btn("下一章","chapter",chapter+1,"primary") : '')
      + btn(saved ? "取消收藏" : "收藏故事","favorite",key) + btn("朗读故事","readStory",key) + btn("停止朗读","stopSpeech","","text-button") + '</div>')
    : panel(modes + '<p class="caption">小鱼角色由本机预设语句回应，心理支持入口随时可打开。</p><div class="feature-bar"><span class="badge">本地预设交流</span>' + btn("清空这次对话","clearChat","","text-button") + '</div>'
      + '<div id="transcript" class="transcript" aria-live="polite">' + chatMarkup(f) + '</div>'
      + (supportActive ? '<div class="support-box"><p>角色交流已暂停。你可以打开支持方式，或改去听海。</p><div class="actions">'
        + btn("获得支持","support","","primary") + link("去静海","#rest","ghost","moon") + '</div></div>'
      : '<div class="tabs">' + [["listen","只想说说"],["sort","一起梳理"],["step","试个小方法"]].map(([v,l]) => segment(l,"tone",v,sessionTone)).join("") + '</div>'
      + '<form id="chat-form"><label for="chat-text">想对' + f.name + '说什么？</label><textarea id="chat-text" name="message" maxlength="1000" placeholder="可以只写一句。" required></textarea>'
      + '<div class="actions"><button class="primary" type="submit">发送</button>' + btn("语音输入","dictate") + btn("把一句话写进日记","toJournal") + '</div></form>'
      + '<p class="caption">对话保留在本次页面会话。语音输入仅使用设备端识别。</p>'));
  return heading("COMPANIONS","遇见小鱼","有时说说自己的事，有时听它们讲讲远方。")
    + '<div class="stack"><div class="card-grid">' + cards + '</div><div class="layout">' + center + side + '</div></div>';
}
function chatMarkup(f) {
  const list = chats.get(f.id) || [];
  return '<div class="message"><small>' + f.name + '</small>' + f.opening + '</div>' + list.map(item =>
    item.kind === "support" ? '<div class="support-box"><p>如果你现在可能受伤，请联系当地紧急服务，或马上告诉可信任的大人，请对方来陪你。</p>' + btn("查看支持方式","support","","ghost") + '</div>'
      : '<div class="message ' + (item.kind === "user" ? "user" : "") + '"><small>' + (item.kind === "user" ? "你" : f.name) + '</small>' + escape(item.text) + '</div>').join("");
}
const crisisWords = /自杀|自残|自伤|伤害自己|伤害别人|杀死自己|想死|不想活|活不下去|结束(自己的)?生命|轻生|割腕|跳楼|吞药|suicid|kill\s+myself|hurt\s+(myself|someone)/i;
const localConversation = {
  reply(f,text,tone,turn) {
    if (crisisWords.test(text)) return {kind:"support"};
    const strong = /焦虑|紧张|压力|怕|难过|想哭|失望|累|忙|困/.test(text);
    const starts = {
      aju:["谢谢你愿意说这一句。","这一段我听到了。"],
      lan:["在这里可以慢一点。","我把这一句先听完整。"],
      mi:["可以从小小的一件事说起。","这一段先收在这里。"],
      blue:["我想先听听真正发生在你身上的事。","这一段值得留一点空白。"]
    };
    const after = tone === "sort" ? ["如果愿意，可以只讲其中一个片段：当时发生了什么？","那一刻，有没有一个你特别希望被理解的地方？"]
      : tone === "step" ? ["可以看看周围，选一样眼前看得见的东西，留意它是什么颜色。","可以给自己一点停顿，感受脚下或椅子提供的支撑。"]
      : ["你可以接着说。如果想停在这里，也可以。","一句话也足够。我们可以先停一会儿。"];
    const prefix = strong && turn % 4 < 2 ? "你提到的这段经历，好像花了你不少力气。" : starts[f.id][turn % 2];
    return {kind:"reply",text:prefix + after[turn % 2]};
  }
};
function sendChat(form) {
  const text = new FormData(form).get("message").trim();
  if (!text) return;
  const f = getFish(currentFish);
  const list = chats.get(f.id) || [];
  if (supportActive) { support(); return; }
  const response = localConversation.reply(f,text,sessionTone,list.length/2);
  if (response.kind === "support") supportActive = true;
  chats.set(f.id,[...list,{kind:"user",text},response].slice(-40));
  const transcript = $("#transcript");
  transcript.innerHTML = chatMarkup(f);
  transcript.scrollTop = transcript.scrollHeight;
  form.reset();
  $("#chat-text").focus();
  if (response.kind === "support") { cancelSpeech(); render(); support(); }
}
function dictate() {
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech || !("processLocally" in Speech.prototype)) { notify("此浏览器暂未提供设备端语音识别，请用文字输入。"); return; }
  const input = $("#chat-text");
  const recognition = new Speech();
  recognition.processLocally = true;
  recognition.lang = "zh-CN";
  recognition.onresult = e => {
    if (input?.isConnected) input.value = (input.value + e.results[0][0].transcript).slice(0,1000);
  };
  recognition.onerror = () => notify("设备端识别不可用。请检查中文语音包或麦克风权限。");
  try { recognition.start(); notify("正在使用设备端麦克风识别。"); }
  catch { notify("无法启动设备端麦克风。"); }
}
function cancelSpeech() { window.speechSynthesis?.cancel(); }
function readStory(key,silent=false) {
  const [who,part] = key.split("/");
  const story = getFish(who).stories[Number(part)];
  const voice = window.speechSynthesis?.getVoices().find(v => v.localService && /^zh/i.test(v.lang));
  if (!story || !voice) {
    if (!silent) notify("设备上暂未找到本地中文朗读声音，可阅读故事全文。");
    return;
  }
  cancelSpeech();
  const speech = new SpeechSynthesisUtterance(story.title + "。" + story.text);
  speech.voice = voice;
  speech.rate = .8;
  window.speechSynthesis.speak(speech);
}

function readDraft() {
  const form = $("#entry-form");
  if (!form || form.dataset.key !== editEntry) return;
  const fields = new FormData(form);
  entryDraft = {note:fields.get("note"),date:fields.get("date"),tags:fields.get("tags"),important:fields.has("important"),removePhoto:fields.has("removePhoto"),file:fields.get("photo")?.size ? fields.get("photo") : entryDraft?.file};
}
function journalPage() {
  const tabs = '<div class="tabs">' + [["entry","日记"],["bottle","漂流瓶"],["garden","珊瑚花园"]].map(([v,l]) => segment(l,"journalMode",v,journalMode)).join("") + '</div>';
  const body = journalMode === "entry" ? entryPage() : journalMode === "bottle" ? bottlePage() : gardenPage();
  return heading("JOURNAL","潮汐日记","留下一页此刻的见闻，什么时候回望由你决定。") + tabs + body;
}
function entryPage() {
  const existing = data.entries.find(e => e.id === editEntry);
  const d = entryDraft || existing || {};
  const moodControls = moods.map(([key,label,color]) => '<button type="button" class="seg-button" data-action="mood" data-value="' + key + '"' + selected(key === mood)
    + '><span class="pearl" style="--tint:' + color + '"></span>' + label + '</button>').join("");
  const form = '<h2>' + (existing ? '编辑日记' : '今天的心情像什么？') + '</h2><form id="entry-form" data-key="' + escape(editEntry) + '">'
    + '<div class="moods">' + moodControls + '</div><label for="journal-note">写下此刻</label><textarea id="journal-note" name="note" maxlength="5000" placeholder="发生了什么？哪一瞬间想留住？">' + escape(d.note) + '</textarea>'
    + '<div class="fields"><label>日期<input type="date" name="date" value="' + escape(d.date || dateField()) + '" required></label>'
    + '<label>自定义标签<input name="tags" maxlength="100" value="' + escape(d.tags) + '" placeholder="例如 散步、朋友"></label></div>'
    + '<details><summary>照片与标记</summary><div class="fields"><label>照片<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label><label><input type="checkbox" name="important" ' + (d.important ? "checked" : "") + '> 记为重要事件</label></div>'
    + (d.file?.size ? '<p class="caption">已选 ' + escape(d.file.name) + ' ' + btn("移除所选照片","removeDraftPhoto","","text-button") + '</p>' : '')
    + (existing?.photo ? '<label><input type="checkbox" name="removePhoto" ' + (d.removePhoto ? "checked" : "") + '> 删除现有照片</label>' : '') + '</details>'
    + '<p class="caption">可以只选一个心情。文字与照片保存在此浏览器。</p><div class="actions"><button class="primary" type="submit">保存日记</button>'
    + (existing ? btn("取消编辑","cancelEdit") : '') + '</div></form>';
  const entries = data.entries.toSorted((a,b) => b.date.localeCompare(a.date) || b.created-a.created).filter(e => !filter || e.date.startsWith(filter));
  const timeline = '<h2>情绪时间轴</h2><div class="fields"><label>按月份查看<input type="month" id="journal-filter" value="' + escape(filter) + '"></label></div>'
    + (entries.length ? entries.map(e => entryCard(e,true)).join("") : '<p class="muted">这一段潮汐还没有日记。</p>');
  return '<div class="layout">' + panel(form) + panel(timeline) + '</div>';
}
function entryCard(e,controls) {
  const m = getMood(e.mood);
  return '<article class="list-item"><div class="feature-bar"><span class="badge">' + stamp(isoDay(e.date)) + '</span>'
    + (m ? '<span class="caption"><span class="pearl" style="--tint:' + m[2] + '"></span>' + m[1] + '</span>' : '<span class="pearl" style="--tint:#eed7b6"></span>')
    + (e.important ? '<span class="badge">重要事件</span>' : '') + (e.star ? '<span class="badge">已收藏</span>' : '') + '</div>'
    + (e.note ? '<p>' + escape(e.note) + '</p>' : '') + (e.tags ? '<p class="caption">' + escape(e.tags) + '</p>' : '')
    + (e.photo && /^data:image\/webp;base64,[a-z0-9+/=]+$/i.test(e.photo) ? '<img class="entry-photo" src="' + e.photo + '" alt="日记照片">' : '')
    + (controls ? '<div class="actions">' + btn("编辑","editEntry",e.id,"text-button") + btn(e.star ? "取消收藏" : "收藏","starEntry",e.id,"text-button") + btn("删除","deleteEntry",e.id,"text-button") + '</div>' : '') + '</article>';
}
async function shrinkPhoto(file) {
  if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size > 12000000) throw new Error("请选择 12 MB 以内的 JPG、PNG 或 WebP 照片。");
  const bitmap = await createImageBitmap(file);
  const ratio = Math.min(1,1000 / Math.max(bitmap.width,bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1,Math.round(bitmap.width*ratio));
  canvas.height = Math.max(1,Math.round(bitmap.height*ratio));
  canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/webp",.78);
}
async function saveEntry(form) {
  readDraft();
  const existing = data.entries.find(e => e.id === editEntry);
  // No render runs while the photo is being decoded.
  const submit = $("button[type=submit]",form);
  const d = entryDraft;
  const chosenMood = mood;
  const note = d.note.trim();
  const generation = dataEpoch;
  if (!chosenMood && !note && !d.file?.size && (!existing?.photo || d.removePhoto)) { notify("选一种心情，或留下一句文字或一张照片。"); return; }
  let photo = d.removePhoto ? "" : existing?.photo || "";
  submit.disabled = true;
  try {
    if (d.file?.size) photo = await shrinkPhoto(d.file);
    if (dataEpoch !== generation || (existing && !data.entries.some(item => item.id === existing.id))) return;
    const record = {id:existing?.id || id(),date:d.date,note,mood:chosenMood,tags:d.tags.trim(),important:d.important,star:existing?.star || false,photo,created:existing?.created || Date.now()};
    if (commit({...data,entries:[record,...data.entries.filter(e => e.id !== record.id)]})) {
      if (entryDraft === d) { editEntry = ""; entryDraft = null; mood = ""; }
      render();
      notify(wellness?"日记已保存在此浏览器。":"已留下这颗情绪珍珠。");
    }
  } catch(error) { notify(error.message || "读取照片失败。"); }
  finally { submit.disabled = false; }
}
function bottlePage(standalone=false) {
  const form = '<h2>寄给未来的自己</h2><form id="bottle-form"><label for="bottle-note">给未来写封信</label><textarea id="bottle-note" name="note" maxlength="5000" required placeholder="今天的我想对未来的自己说……"></textarea>'
    + '<div class="fields"><label>计划开启<select name="when"><option value="1">明天</option><option value="7">一周后</option><option value="month">一个月后</option><option value="custom">自选日期</option></select></label>'
    + '<label id="bottle-custom" hidden>选择日期<input type="date" name="date" min="' + dateField() + '"></label></div>'
    + '<button type="submit" class="primary">封存漂流瓶</button></form><p class="caption">信只在此浏览器。你可以提前开启。</p>';
  const list = '<h2>'+(standalone?'我的漂流瓶':'深海邮局')+'</h2>' + (data.bottles.length ? data.bottles.map(b => {
    const ready = b.opened || isoDay(b.openDate) <= Date.now();
    return '<article class="list-item"><span class="badge">' + stamp(isoDay(b.openDate)) + ' · ' + (b.opened ? '已开启' : '约定开启') + '</span>'
      + (b.opened ? '<p>' + escape(b.note) + '</p>' : '')
      + '<div class="actions">' + (b.opened ? '' : btn(ready ? "开启漂流瓶" : "提前开启","openBottle",b.id,"text-button")) + btn("删除","deleteBottle",b.id,"text-button") + '</div></article>';
  }).join("") : '<p class="muted">这里等着你的第一只漂流瓶。</p>');
  return '<div class="layout">' + panel(form) + panel(list) + '</div>';
}
function saveBottle(form) {
  const fields = new FormData(form);
  const note = fields.get("note").trim();
  if (!note) { notify("先写下想留给自己的话。"); return; }
  const option = fields.get("when");
  const next = new Date();
  if (option === "month") {
    const day = next.getDate();
    next.setDate(1);
    next.setMonth(next.getMonth()+1);
    next.setDate(Math.min(day,new Date(next.getFullYear(),next.getMonth()+1,0).getDate()));
  } else if (option !== "custom") next.setDate(next.getDate()+Number(option));
  const openDate = option === "custom" ? fields.get("date") : dateField(next);
  if (!openDate || openDate < dateField()) { notify("请选择今天或未来的日期。"); return; }
  const bottle = {id:id(),note,openDate,opened:false,created:Date.now()};
  if (commit({...data,bottles:[bottle,...data.bottles]})) { render(); notify("信已经装进漂流瓶。"); }
}
function gardenPage() {
  const starred = data.entries.filter(e => e.star);
  const pearls = data.entries.map(e => {
    const m = getMood(e.mood);
    return '<span class="badge"><span class="pearl" style="--tint:' + (m?.[2] || "#eddab9") + '"></span>' + stamp(isoDay(e.date)) + '</span>';
  }).join(" ");
  return '<div class="layout">' + panel('<h2>情绪珍珠</h2>' + (pearls ? '<p>' + pearls + '</p>' : '<p class="muted">写下一页日记，留下一颗珍珠。</p>')
    + '<h3 style="margin-top:20px">喜欢的日记</h3>' + (starred.length ? starred.map(e => entryCard(e,false)).join("") : '<p class="muted">你收藏的日记会出现在这里。</p>'))
    + panel('<h2>喜欢的故事</h2>' + (data.favorites.length ? data.favorites.map(key => {
      const [who,part] = key.split("/");
      const f = getFish(who);
      const s = f.stories[part];
      return s ? '<div class="list-item">' + btn(s.title,"openStory",key,"text-button") + '<p class="caption">' + f.name + ' · ' + s.place + '</p></div>' : '';
    }).join("") : '<p class="muted">从小鱼的故事里挑一篇留在花园。</p>')) + '</div>';
}

const sleepSteps = [
  ["靠近海面","留意此刻的心情。可以选一个词，也可以直接下一步。",1],
  ["缓慢下潜","把目光放在一个舒服的位置。呼吸保持平常的节奏。",3],
  ["遇见小鱼","听听小澜的故事《上方的微光》。",3],
  ["静静漂浮","如果愿意，留意身体与床面接触的地方。声音会继续播放。",5],
  ["进入深海","可以放下屏幕，声音会慢慢变轻。",1]
];
const setlist = [
  ["shore","岸边潮汐",{waves:64,current:15}],
  ["water","雨雾海域",{rain:48,current:31,forest:11}],
  ["deep","深海微光",{current:34,piano:27,ambient:42}]
];
const countdown = seconds => Math.floor(seconds/60) + ":" + String(seconds%60).padStart(2,"0");
function restPage() {
  const features = '<div class="tabs">' + [["mixer","声音混合器"],["practice","静心练习"],["sleep","睡前下潜"]]
    .map(([key,label]) => segment(label,"restMode",key,restMode)).join("") + '</div>';
  const body = restMode === "sleep" ? sleepPage() : restMode === "practice" ? practicePage() : mixerPage();
  return heading("REST","静海","听一段声音，或留几分钟给自己。") + features + body;
}
function mixerPage() {
  const controls = soundTracks.map(([key,label]) => '<div class="mix-line"><label for="sound-' + key + '">' + label + '</label><input type="range" min="0" max="100" id="sound-'
    + key + '" data-level="' + key + '" value="' + data.prefs.levels[key] + '"><output for="sound-' + key + '">' + data.prefs.levels[key] + '%</output></div>').join("");
  const options = [[0,"持续播放"],[5,"5 分钟"],[10,"10 分钟"],[15,"15 分钟"],[30,"30 分钟"],[60,"60 分钟"]]
    .map(([n,label]) => '<option value="' + n + '"' + (data.prefs.timer === n ? " selected" : "") + '>' + label + '</option>').join("");
  const main = '<h2>声音混合器</h2><div class="actions">' + setlist.map(([key,label]) => btn(label,"preset",key)).join("") + '</div>'
    + controls + '<div class="fields"><label>睡眠定时器<select id="audio-timer">' + options + '</select></label></div>'
    + '<div class="actions">' + btn(audio.playing ? "暂停混音" : "播放混音","sound","","primary",audio.playing ? "mute" : "volume")
    + btn("停止声音","stopAudio") + '<span class="caption" id="time-audio"></span></div><p class="caption">六层声音均由设备实时合成，支持离线混音，定时结束前自动渐弱。</p>';
  const side = '<div class="stack">' + panel('<span class="badge">约 10–20 分钟</span><h2>今晚，缓缓下潜</h2><p>从此刻的心情出发，放松片刻，读一段故事，最后让环境声渐渐变轻。</p><div class="actions">'
    + btn("开启睡前下潜","startSleep","","primary","moon") + '</div>')
    + panel('<h2>栉水母电台</h2><p>在一小段深海声里，认识海洋中层的夜间迁移。</p><div class="actions">' + btn("收听与阅读","radio","night") + '</div>') + '</div>';
  return '<div class="layout">' + panel(main) + side + '</div>';
}
function practicePage() {
  const list = exercises.map(e => '<div class="list-item"><h3>' + e.title + '</h3><p class="caption">' + e.minutes + ' 分钟 · ' + e.setting + '</p>'
    + btn("了解练习","selectExercise",e.id,"text-button") + '</div>').join("");
  const e = exercises.find(x => x.id === currentExercise) || exercises[0];
  const main = '<span class="badge">待专业审核 · v1.0</span><h2>' + e.title + '</h2><p class="caption">' + e.theory + ' · ' + e.setting + '</p>'
    + (practice ? '<div class="breathe" aria-hidden="true"></div><p>剩余 <strong id="time-practice"></strong></p>' : '')
    + '<ol>' + e.steps.map(step => '<li>' + step + '</li>').join("") + '</ol><p class="caption">内容来源 ' + source(e.source) + '。本应用的练习文案待专业审核，感到不适时可随时结束。</p>'
    + '<div class="actions">' + btn(practice ? "结束练习" : "开始练习",practice ? "endPractice" : "startPractice",e.id,"primary")
    + '</div>';
  return '<div class="layout">' + panel(main) + panel('<h2>练习主题</h2>' + list) + '</div>';
}
function sleepPage() {
  if (!sleep) return panel('<h2>睡前下潜</h2><p>五个可跳过的步骤。你可以在任意一刻结束。</p><div class="actions">' + btn("开启睡前下潜","startSleep","","primary","moon") + '</div>',"guide");
  const [name,body] = sleepSteps[sleep.step];
  let content = "";
  if (sleep.step === 0) content = '<div class="actions" style="margin-top:14px">' + moods.map(([key,label]) => segment(label,"sleepMood",key,sleep.mood)).join("") + '</div>'
    + (sleep.mood && !sleep.saved ? '<div class="actions" style="margin-top:10px">' + btn("记入潮汐日记","saveSleepMood") + '</div>' : '')
    + (sleep.saved ? '<p class="caption">这一刻已记入潮汐日记。</p>' : '');
  if (sleep.step === 1) content = '<div class="breathe" aria-hidden="true"></div>';
  if (sleep.step === 2) {
    const story = getFish("lan").stories[0];
    content = '<details><summary>阅读故事全文</summary><p>' + story.text.replaceAll("\n\n","</p><p>") + '</p></details><div class="actions">' + btn("朗读故事","readStory","lan/0") + btn("停止朗读","stopSpeech","","text-button") + '</div>';
  }
  return '<div data-stage="' + sleep.step + '">' + panel('<p class="eyebrow">睡前下潜 · ' + (sleep.step+1) + ' / 5</p><h2>' + name + '</h2><p>' + body + '</p>' + content
    + '<p class="caption" style="margin:16px 0 10px">此步剩余 <span id="time-sleep"></span></p><div class="actions">'
    + btn("跳过此步","skipSleep","","primary") + btn("结束体验","endSleep") + '</div>',"guide") + '</div>';
}
async function startSleep() {
  cancelSpeech();
  practice = null;
  restMode = "sleep";
  sleep = {step:0,deadline:Date.now()+60000,mood:""};
  temporaryScene = "dusk";
  render();
  try {
    await audio.play({...data.prefs.levels,waves:34,current:28,rain:0,forest:0,piano:0,ambient:16});
    if (sleep) { audio.setTimer(sleepSteps.reduce((sum,s) => sum+s[2],0)); updateSoundButton(); }
  } catch { notify("声音暂时无法播放，仍可体验文字引导。"); }
}
function advanceSleep() {
  if (!sleep) return;
  cancelSpeech();
  if (++sleep.step >= sleepSteps.length) { finishSleep(); render(); notify("今晚的下潜已结束。"); return; }
  sleep.deadline = Date.now() + sleepSteps[sleep.step][2]*60000;
  if (sleep.step === 2) readStory("lan/0",true);
  if (sleep.step === 4) audio.setTimer(1);
  if (sleep.step >= 1) temporaryScene = "night";
  render();
}
function finishSleep() {
  sleep = null;
  temporaryScene = "";
  audio.stop();
  cancelSpeech();
}
function updateTimes() {
  clearTimeout(timeTimer);
  if(route==="letters")firstLight.tick();
  wellness?.tick();
  const now = Date.now();
  if (practice && practice <= now) { practice = null; if (route === "rest") render(); notify("练习已结束。"); }
  if (sleep && sleep.deadline <= now) advanceSleep();
  for (const [target,end] of [["#time-practice",practice],["#time-sleep",sleep?.deadline],["#time-audio",audio.endAt]]) {
    const node = $(target);
    if (node) node.textContent = end ? countdown(Math.max(0,Math.ceil((end-now)/1000))) : "";
  }
  clearTimeout(timeTimer);
  if(practice||sleep||audio.playing&&audio.endAt||wellness?.busy||$('#travel-clock'))timeTimer=setTimeout(updateTimes,500);
}
async function toggleAudio() {
  if(wellness&&(['poem','soundscape'].includes(route)||route==='bedside'&&wellness.companion)){wellness.toggleSound();return;}
  if(worldUI.listening){worldUI.stopSound();render();return;}
  if(firstLight.listening){firstLight.stopAudio();if(route==="home")render();else updateSoundButton();return;}
  if (audio.playing) audio.stop(false);
  else {
    try {
      if (!Object.values(data.prefs.levels).some(Boolean)) { notify("请先调高至少一层声音的音量。"); return; }
      if (audio.endAt <= Date.now()) audio.setTimer(data.prefs.timer);
      await audio.play(data.prefs.levels);
    } catch { notify("声音暂时无法播放，请检查浏览器声音权限。"); }
  }
  if (route === "rest" || route === "home") render(); else {updateSoundButton();updateTimes();}
}
audio.onEnd = () => {
  if(wellness?.ownsAudio){wellness.tick();wellness.refresh();return;}
  if (route === "rest") render(); else updateSoundButton();
  if(experience==='seek'||route==='rest')notify("声音已按定时关闭。");
};

const continents = '<path d="M38 55 71 36l52-3 30 16 17 3 20 14-8 15-24 12-8 17-22 2-16 24-12 4 7 19-10 5-23-16-15-28 6-15-18-14-7-18-13-4Z M108 166l18 8 14 3 11 13 31 10 2 13-16 16-8 27-19 25-10 14-12-23-3-36-12-18-4-26Z M194 28l43-13 29 13-8 22-18 16-13 16-13-7-9-25Z M270 95l21-18 27-4 20-13 45 1 35 12 25-11 37 9 22 9 31 2 30 12 5 14-31 11-20 10-12 19-29 1-12 14-19 1-11 29-14-2-12-25-13-2-25-15-18 5-14-16-33-8-11 7-18-18-18 5-13-18Z M298 137l31 9 27 18-4 19-9 10-4 19-16 29-15 3-18-21-4-23-11-16-2-16 14-11Z M441 193l13 4 12 12 25 4 3 7-27 1-24-13Z M495 253l13-16 33-15 23 8 12 17-1 18-18 4-20-5-13 6-23-5Z M580 282l9-25 5 3-2 19-11 12Z M45 302l69-3 41 5 43-9 82 5 39-5 63 4 60-4 68 7 70-5 10 12H45Z"/>';
const spaces = [
  ["library","贝壳图书馆","原创故事和可选的自我觉察练习","book"],
  ["museum","潮汐博物馆","认识海底生物与海洋人文","compass"],
  ["stars","星光观测站","从月相认识潮汐","moon"],
  ["post","深海邮局","寄一封写给未来的信","bottle"],
  ["garden","珊瑚花园","回望个人珍珠与收藏","coral"]
];
function mapPage() {
  const tabs = '<div class="tabs">' + [["regions","海域图"],["library","贝壳图书馆"],["museum","潮汐博物馆"],["stars","星光观测站"]]
    .map(([key,label]) => segment(label,"collection",key,collectionMode)).join("") + '</div>';
  const places = spaces.map(([key,label,text,mark]) => '<article class="list-item"><h3>' + label + '</h3><p class="caption">' + text + '</p>'
    + btn("进入" + label,"collection",key,"text-button",mark) + '</article>').join("");
  let body;
  if (collectionMode === "regions") {
    body = panel('<div class="eyebrow">OCEAN ATLAS</div><h2>九处海洋坐标</h2><p class="caption">点选坐标，展开一张海域卡。此图为示意图。</p><div class="chart" role="group" aria-label="海域示意图">'
      + '<svg class="chart-art" viewBox="0 0 600 312" preserveAspectRatio="none" aria-hidden="true"><g fill="#4c777a" stroke="#99b9ad" stroke-width="1">' + continents + '</g></svg>'
      + regions.map(r => '<button class="map-pin" data-action="region" data-value="' + r.id + '" style="left:' + r.point[0] + '%;top:' + r.point[1] + '%">' + r.name + '</button>').join("") + '</div>'
      + '<div class="map-list actions">' + regions.map(r => btn(r.name,"region",r.id)).join("") + '</div><hr><h3>前往 3D 潜点</h3><a class="text-button" href="#journey">山海寻光记 · 初澜湾</a><a class="text-button" href="#atlas">山海舆图</a><div class="map-dive-links">' + siteNames.map((name,i)=>btn(name,'enterSite',i,'ghost','compass')).join('') + '</div>');
  } else if (collectionMode === "library") {
    body = panel('<h2>贝壳图书馆</h2><p class="caption">原创故事与心理自助草稿</p>'
      + fish.map(f => '<div class="list-item"><h3>' + f.name + '的来信</h3><div class="actions">' + f.stories.map((s,i) => btn(s.title,"openStory",f.id+"/"+i)).join("") + '</div></div>').join("")
      + exercises.map(e => '<div class="list-item"><h3>' + e.title + '</h3><p class="caption">' + e.theory + ' · 待审核</p>' + btn("查看练习","toPractice",e.id,"text-button") + '</div>').join(""));
  } else if (collectionMode === "museum") {
    body = panel('<h2>潮汐博物馆</h2>' + fish.map(f => '<div class="list-item"><h3>' + f.species + '</h3><p>' + f.fact + '</p><p>' + source(f.source) + '</p></div>').join("")
      + '<div class="list-item"><h3>海上的木棍图</h3><p>' + regions[1].fact + '</p><p>' + source(regions[1].source) + '</p></div>');
  } else {
    body = panel('<h2>月亮与潮汐</h2><p>朔、望附近，太阳与月球的引潮作用更容易叠加，常见较大的潮差。上弦和下弦附近，潮差往往较小。实际水位还受海岸形状、气压和风影响。</p>'
      + '<p>' + source(NOAA_TIDES) + '</p><div class="actions">' + btn("朔与望","moonFact","full") + btn("上弦与下弦","moonFact","quarter") + '</div><p class="caption">这里展示潮汐原理。具体地点的潮况请查询当地潮汐预报。</p>');
  }
  return heading("DISCOVERY","海图","认识海洋的远方，也读一读它的邻居们。") + tabs + '<div class="layout">' + body + panel('<h2>海底场所</h2>' + places) + '</div>';
}

function settings() {
  const p = data.prefs;
  showDialog("设置",'<h3>海域与声音</h3><div class="fields"><label>渲染画质<select id="quality"><option value="auto"' + (p.quality === "auto" ? " selected" : "")
    + '>自动</option><option value="low"' + (p.quality === "low" ? " selected" : "") + '>低画质</option></select></label></div>'
    + '<label><input id="motion" type="checkbox" ' + (p.reduced ? "checked" : "") + '> 减少动态效果，使用静态海景</label>'
    + '<label><input id="orbit" type="checkbox" ' + (p.orbit ? "checked" : "") + '> 漫游时自动巡航</label>'
    + '<h3>隐私与数据</h3><p>日记、照片、故事进度、收藏和设置保存在此浏览器。浏览器存储适合个人设备使用，共用电脑上的其他使用者可能有机会查看这些记录。</p>'
    + '<p>小鱼以离线预设回应。对话文字只留在当前页面会话，刷新会清除。设备端语音输入取决于浏览器和语言包。</p>'
    + '<p><label><input id="remember" type="checkbox" ' + (p.remember ? "checked" : "") + '> 记住故事进度和交流偏好</label></p>'
    + '<div class="actions">' + btn("清除故事进度","clearProgress") + '</div>' + backupSettings(btn));
}
function resetLegacyView(){
  data=save.legacy();
  ++dataEpoch;
  chats.clear();
  supportActive=false;
  sessionTone=data.prefs.tone;
  entryDraft=null;
  editEntry="";
  filter="";
  mood="";
  finishSleep();
  wellness?.reset();
  practice=null;
  selectFish(fish[0].id);
}
function resetData(kind){
  const result=save.clear(kind);
  if(!result.ok){notify(result.message);return;}
  if(kind!=='game')resetLegacyView();
  firstLight.resetView();
  worldUI.reset();
  workshop?.reset();
  settings();
  render();
  notify(result.message||"所选本地记录已清除。");
}
async function importBackupFile(file){
  if(!file)return;
  try{
    if(file.size>20*1024*1024)throw Error('请选择 20 MB 以内的 JSON 备份。');
    const parsed=JSON.parse(await file.text());
    const patch=save.parseBackup(parsed);
    const privateRecords=Object.hasOwn(patch,'legacy');
    if(!dialog.open || !$("#backup-file"))return;
    const scope=privateRecords?'现有日记、漂流瓶、情绪珍珠、浮灯题字、旧版收藏、故事进度和偏好':'现有 3.0 游戏进度';
    if(!confirm('导入将替换'+scope+'。继续导入吗？'))return;
    const result=save.importBackup(parsed);
    if(!result.ok){notify(result.message);return;}
    if(privateRecords)resetLegacyView();
    firstLight.resetView();
    worldUI.reset();
    workshop?.reset();
    settings();
    render();
    notify('备份已导入。');
  }catch(error){
    notify(error instanceof SyntaxError?'文件不是有效的 JSON。':error.message);
  }
}
function askDelete(kind){
  const scopes={game:'3.0 的探索、剧情、物品、图鉴、庭院、旅行来信和清欢作品',private:'此存储空间内的日记、照片、漂流瓶、情绪珍珠与浮灯题字',all:'此存储空间内的游戏、私人记录、旧版副本和设置'};
  if(!Object.hasOwn(scopes,kind))return;
  showDialog('删除本地数据','<p>这会清除'+scopes[kind]+'。需要留档时，可先导出。</p><div class="actions">'
    +btn('确认删除','reset',kind,'primary')+btn('返回设置','settings')+'</div>');
}
function removeRecord(collection,key) {
  const label = collection === "entries" ? "日记" : "漂流瓶";
  showDialog("删除这份" + label + "？",'<p>删除后，这份记录将从当前浏览器中移除。</p><div class="actions">'
    + btn("确认删除","removeRecord",collection+"/"+key,"primary") + btn("取消","close") + '</div>');
}
function openStory(key) {
  const [who,part] = key.split("/");
  selectFish(who);
  chapter = Number(part);
  fishMode = "story";
  if (data.prefs.remember) commit({...data,progress:{...data.progress,[currentFish]:chapter}});
  if (dialog.open) dialog.close();
  go("fish");
}
function regionCard(key) {
  const r = regions.find(item => item.id === key);
  if (!r) return;
  const f = getFish(r.fish);
  showDialog(r.name,'<span class="badge">海域档案</span><h3>' + r.title + '</h3><p>' + r.fact + '</p><p>' + source(r.source) + '</p>'
    + '<h3>同行故事</h3><p class="caption">' + f.name + '的虚构旅行故事 · ' + f.stories[0].place + '</p><div class="actions">' + btn("打开故事","openStory",r.fish+"/0") + '</div>');
}
async function radio() {
  const fact = '海洋中层的许多生物会在傍晚向上游，到更浅的水层觅食，天亮时再返回较深的水层。研究人员可以用声学设备观察这些生物在水中形成的散射层。';
  showDialog("栉水母电台",'<p>' + fact + '</p><p>' + source(["NOAA · 深层散射层","https://oceanexplorer.noaa.gov/ocean-fact/dsl/"]) + '</p>'
    + '<div class="actions">' + btn("播放深海声","radioPlay","","primary","volume") + btn("停止声音","stopAudio") + '</div>');
}

const actions = {
  settings, support, close:() => dialog.close(), modeSwitch:chooseExperience,
  quietAction:key=>wellness?.action(key),
  dive:() => diving ? leaveDive() : openDive(selectedSite,currentScene()),
  enterSite:key=>{const i=Number(key);if(siteNames[i]){prefs({scene:siteWeather[i]});openDive(i,siteWeather[i])}},
  retryScene, discover:showDiscoveries,
  quiet:()=>{const quiet=hero.classList.toggle('quiet');$('#quiet-view').setAttribute('aria-pressed',quiet);sendScene({quiet})},
  scene:key => { if (Object.hasOwn(scenes,key) && prefs({scene:key})) {updateScene();$(".home-light").open=false;} },
  hotspot:openHotspot,
  sound:toggleAudio,
  letter:() => {
    const day = dateField();
    const [author,body] = letters[Math.floor(Date.parse(day+"T12:00:00Z")/86400000)%letters.length];
    showDialog("今日来信",'<p class="eyebrow">' + stamp(day+"T12:00:00") + ' · ' + author + '</p><p>' + body + '</p><div class="actions">' + link('打开阿橘的旅行信箱','#letters','ghost','mail') + '</div>');
  },
  fish:key => { cancelSpeech(); selectFish(key); render(); },
  fishMode:key => { cancelSpeech(); fishMode = key; render(); },
  chapter:key => {
    cancelSpeech();
    chapter = Number(key);
    if (data.prefs.remember) commit({...data,progress:{...data.progress,[currentFish]:chapter}});
    render();
  },
  favorite:key => {
    const already = data.favorites.includes(key);
    if (commit({...data,favorites:already ? data.favorites.filter(a => a !== key) : [...data.favorites,key]})) {
      render(); notify(already ? "已移出珊瑚花园。" : "故事已收藏到珊瑚花园。");
    }
  },
  tone:key => {
    sessionTone = key;
    if (data.prefs.remember) prefs({tone:key});
    for (const b of $$('[data-action="tone"]')) b.setAttribute("aria-pressed",b.dataset.value === key);
  },
  clearChat:() => { chats.delete(currentFish); render(); notify("已清空这次对话。"); },
  dictate,
  readStory:key => readStory(key),
  stopSpeech:cancelSpeech,
  toJournal:() => {
    const text = $("#chat-text")?.value.trim() || (chats.get(currentFish) || []).filter(item => item.kind === "user").at(-1)?.text;
    if (!text) { notify("先输入想留在日记里的一句话。"); return; }
    editEntry = "";
    entryDraft = {note:text,date:dateField(),tags:"",important:false};
    mood = "";
    journalMode = "entry";
    go("journal");
  },
  journalMode:key => { readDraft(); journalMode = key; render(); },
  mood:key => {
    mood = mood === key ? "" : key;
    for (const b of $$('[data-action="mood"]')) b.setAttribute("aria-pressed",b.dataset.value === mood);
  },
  editEntry:key => {
    const e = data.entries.find(item => item.id === key);
    if (!e) return;
    editEntry = key;
    entryDraft = null;
    mood = e.mood;
    render();
    $("#journal-note").focus();
  },
  cancelEdit:() => { editEntry = ""; entryDraft = null; mood = ""; render(); },
  starEntry:key => {
    readDraft();
    if (commit({...data,entries:data.entries.map(e => e.id === key ? {...e,star:!e.star} : e)})) render();
  },
  removeDraftPhoto:() => { readDraft(); entryDraft.file = null; render(); },
  deleteEntry:key => removeRecord("entries",key),
  deleteBottle:key => removeRecord("bottles",key),
  openBottle:key => {
    if (commit({...data,bottles:data.bottles.map(b => b.id === key ? {...b,opened:true} : b)})) { render(); notify("漂流瓶已开启。"); }
  },
  removeRecord:value => {
    const [collection,key] = value.split("/");
    if (commit({...data,[collection]:data[collection].filter(item => item.id !== key)})) {
      if (editEntry === key) { editEntry = ""; entryDraft = null; mood = ""; }
      dialog.close();
      render();
      notify("记录已删除。");
    }
  },
  restMode:key => {
    if (sleep && key !== "sleep") finishSleep();
    if (key !== "practice") practice = null;
    restMode = key; render();
  },
  preset:key => {
    const track = setlist.find(s => s[0] === key)?.[2];
    const mix = Object.fromEntries(soundTracks.map(([k]) => [k,track?.[k] || 0]));
    if (prefs({levels:mix})) { for (const [k,level] of Object.entries(mix)) audio.set(k,level); render(); }
  },
  stopAudio:() => { audio.stop(); if (route === "rest") render(); else updateSoundButton(); },
  selectExercise:key => { currentExercise = key; practice = null; render(); },
  startPractice:key => { practice = Date.now() + exercises.find(e => e.id === key).minutes * 60000; render(); },
  endPractice:() => { practice = null; render(); },
  startSleep,
  skipSleep:advanceSleep,
  endSleep:() => { finishSleep(); render(); },
  saveSleepMood:() => {
    if (!sleep?.mood || sleep.saved) return;
    const record = {id:id(),date:dateField(),note:"",mood:sleep.mood,tags:"睡前",important:false,star:false,photo:"",created:Date.now()};
    if (commit({...data,entries:[record,...data.entries]})) { sleep.saved = true; render(); }
  },
  sleepMood:key => { sleep.mood = sleep.mood === key ? "" : key; render(); },
  radio,
  radioPlay:async () => {
    try {
      audio.setTimer(3);
      await audio.play({waves:0,current:42,rain:0,forest:0,piano:0,ambient:24});
      updateSoundButton();
      notify("深海声将播放约 3 分钟。");
    } catch { notify("声音暂时无法播放。"); }
  },
  collection:key => {
    if (key === "post" || key === "garden") { journalMode = key === "post" ? "bottle" : "garden"; go("journal"); }
    else { collectionMode = key; render(); }
  },
  region:regionCard,
  openStory,
  toPractice:key => {
    currentExercise = key; restMode = "practice"; go("rest");
  },
  moonFact:key => showDialog(key === "full" ? "朔与望" : "上弦与下弦",'<p>'
    + (key === "full" ? "朔对应新月，望对应满月。这时日、月和地球大体成一线，在许多海岸会出现较大的潮差。" : "在上弦和下弦附近，从地球看太阳与月亮大体呈直角，许多海岸的潮差在这段时间较小。")
    + '</p><p>' + source(NOAA_TIDES) + '</p>'),
  clearProgress:() => {
    if (commit({...data,progress:{},prefs:{...data.prefs,tone:"listen"}})) {
      chapter = 0; sessionTone = "listen"; render(); notify("故事进度和交流偏好已清除。");
    }
  },
  journeyEnter:id=>firstLight.handleJourney(game.enterRegion(id)),
  journeyFind:id=>firstLight.find(id),
  journeyStart:id=>firstLight.handleJourney(game.startStory(id)),
  journeyAdvance:key=>firstLight.handleJourney(game.advance(...key.split('/'))),
  journeyRead:id=>firstLight.result(game.markRead(id)),
  journeySkip:()=>firstLight.handleJourney(game.skipIntro()),
  journeyReview:()=>firstLight.setReview(),
  homeToggle:()=>firstLight.toggleEdit(),
  homeStock:id=>firstLight.chooseStock(id),
  homeCell:cell=>firstLight.selectCell(cell),
  homeRotate:id=>firstLight.rotate(id),
  homeRemove:id=>firstLight.remove(id),
  homeUndo:()=>firstLight.undo(),
  homeAudio:()=>firstLight.toggleAudio(),
  openTravelLetter:id=>firstLight.result(firstLight.travel.read(id),'[data-action="claimLetter"]'),
  claimLetter:id=>firstLight.result(firstLight.travel.claim(id),'#travel-form select'),
  journeyDive:()=>openDive(discoveryScene.config('chulan').site,'dawn'),
  journeyLink:()=>go('journey'),
  world:key=>worldUI.action(key),
  workshopAction:key=>workshop?.action(key),
  export:kind=>downloadBackup(save,kind),
  pickBackup:()=>$("#backup-file").click(),
  askDelete,
  reset:resetData
};
document.addEventListener("click", e => {
  const control = e.target.closest("button[data-action]");
  if (control && Object.hasOwn(actions,control.dataset.action)) actions[control.dataset.action](control.dataset.value || "");
});
document.addEventListener("submit", e => {
  const handler = {"entry-form":saveEntry,"bottle-form":saveBottle,"chat-form":sendChat,"travel-form":form=>firstLight.startTravel(form)}[e.target.id];
  if (!handler) return;
  e.preventDefault();
  handler(e.target);
});
document.addEventListener("input", e => {
  const slider = e.target;
  if(slider.dataset.quietLevel){wellness?.setLevel(slider.dataset.quietLevel,slider.value);slider.nextElementSibling.value=slider.value+'%';return;}
  if(slider.dataset.quietField==='feeling'){wellness?.field('feeling',slider.value);return;}
  if(slider.dataset.workField==="lantern-note"){workshop?.field(slider.dataset.workField,slider.value);return;}
  if (!slider.dataset.level) return;
  const number = Number(slider.value);
  audio.set(slider.dataset.level,number);
  slider.nextElementSibling.value = number + "%";
});
document.addEventListener("change", e => {
  const element = e.target;
  if(element.dataset.quietField){wellness?.field(element.dataset.quietField,element.type==='checkbox'?element.checked:element.value);return;}
  if(element.dataset.workField){workshop?.field(element.dataset.workField,element.value);return;}
  if(element.name==="destinationId"&&element.form?.id==="travel-form"){firstLight.changeTravelDestination(element.form);return;}
  if(element.dataset.homeEnv){firstLight.setEnvironment(element.dataset.homeEnv,element.value);return;}
  if(element.id==="backup-file"){const file=element.files[0];element.value="";void importBackupFile(file);return;}
  if (element.dataset.level) prefs({levels:{...data.prefs.levels,[element.dataset.level]:Number(element.value)}});
  const fields = {
    quality:() => { if (prefs({quality:element.value})) updateScene(); },
    motion:() => { if (prefs({reduced:element.checked})) updateScene(); },
    orbit:() => { if (prefs({orbit:element.checked})) updateScene(); },
    remember:() => {
      const remember = element.checked;
      if (commit({...data,progress:remember ? {[currentFish]:chapter} : {},prefs:{...data.prefs,remember,tone:remember ? sessionTone : "listen"}})) render();
    },
    "audio-timer":() => { if (prefs({timer:Number(element.value)})) { audio.setTimer(data.prefs.timer); updateTimes(); } },
    "journal-filter":() => { readDraft(); filter = element.value; render(); }
  };
  if (Object.hasOwn(fields,element.id)) fields[element.id]();
  if (element.name === "when" && element.form?.id === "bottle-form") {
    const custom = element.value === "custom";
    $("#bottle-custom").hidden = !custom;
    $("input",$("#bottle-custom")).required = custom;
  }
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&wellness?.pure&&!dialog.open)wellness.action('pure');
});
selectFish(currentFish);
if(wellness&&!location.hash&&data.prefs.mode==='quiet')location.hash='sanctuary';
nav();
GlassSea.mountDev?.({save,game,registry,go,render,firstLight,worldUI,scene:discoveryScene,openDive,resetLegacyView,staticScene:()=>{sceneFailed=true;updateScene();}});

