(() => {
  'use strict';
  const api=globalThis.GlassSea;
  const quietLinks=[
    ['sanctuary','栖海'],['poem','诗中有海'],['soundscape','海声'],['bedside','睡前故事'],
    ['journal','潮汐日记'],['pearls','情绪珍珠'],['post','深海邮局']
  ];
  const marks={sanctuary:'moon',poem:'moon',soundscape:'volume',bedside:'fish',journal:'book',pearls:'coral',post:'mail'};
  const duration=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  function ambientButton(app,label,action,value,mark){
    return '<button type="button" data-action="'+action+'" data-value="'+value+'" title="'+label+'" aria-label="'+label+'">'+app.icon(mark)+'</button>';
  }
  function quietNav(route){
    return '<nav class="quiet-nav" aria-label="栖海导航">'+quietLinks.map(([key,label])=>
      '<a href="#'+key+'"'+(key===route?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>';
  }
  function canvas(scene){
    const animal=['moon-water','kun-shadow'].includes(scene)?'<canvas class="quiet-animal" width="1100" height="480" data-quiet-animal="'+scene+'"></canvas>':'';
    return '<div class="quiet-view" aria-hidden="true"><canvas width="1100" height="480" data-quiet-scene="'+scene+'"></canvas>'+animal+'<i class="quiet-swell"></i></div>';
  }
  function quietHero(){
    return '<section class="quiet-landing">'+canvas('moon-water')+'<div class="quiet-title"><p class="quiet-eyebrow">玻璃海 · 沧溟有灵</p>'
      +'<h1>栖海</h1><p>听一会儿潮声，或者让这一页静静留白。</p></div></section>';
  }
  function shell(app,route,body){
    return quietNav(route)+'<div class="quiet-body">'+body+'</div>';
  }
  function landing(app){
    const {link}=app.ui;
    const choices=[
      ['poem','读一段古诗，看看月色和水纹。'],['soundscape','调和潮声、竹叶雨和合成古琴。'],
      ['bedside','读一段原创故事，或只和小鱼待一会儿。'],['journal','在此浏览器留下自己的文字。'],
      ['pearls','用颜色记录，也可以只做一件小作品。'],['post','事先约一个日子，再拆开自己的信。']
    ];
    return shell(app,'sanctuary',quietHero()+'<div class="quiet-cards">'+choices.map(([key,desc])=>{
      const label=quietLinks.find(([id])=>id===key)[1];
      return '<a class="quiet-card" href="#'+key+'">'+app.icon(marks[key])+'<span><strong>'+label+'</strong><small>'+desc+'</small></span></a>';
    }).join('')+'</div><div class="actions quiet-further">'+link('打开原版放松练习和睡前下潜','#rest','ghost','moon')
      +'</div>');
  }
  function poemPage(app){
    const {heading,link,btn,escape,panel}=app.ui;
    const poem=app.poem();
    if(!poem)return shell(app,'poem',heading('','诗中有海','四段取意于古诗文的海景。')+'<div class="quiet-poem-list">'+api.poems.map(scene=>
      '<a class="quiet-poem-card" href="#poem/'+scene.id+'">'+canvas(scene.scene)+'<div><h2>'+escape(scene.title)+'</h2><p>'+escape(scene.credit)
      +'</p><p>'+escape(scene.summary)+'</p></div></a>').join('')+'</div>');
    const v=app.timeline.update(),active=v.status==='running'||v.status==='paused';
    const ambient=app.pure;
    const soundBtn=btn(app.audio.playing?'静音':'打开诗境声音','quietAction','sound','ghost',app.audio.playing?'volume':'mute');
    const decor='<section class="quiet-immersive">'+canvas(poem.scene)
      +(ambient?'<h1 class="visually-hidden">'+escape(poem.title)+'</h1><div class="quiet-ambient-bar">'
        +ambientButton(app,'退出纯音景','quietAction','pure','arrow')
        +ambientButton(app,app.audio.playing?'静音':'打开诗境声音','quietAction','sound',app.audio.playing?'volume':'mute')
        +ambientButton(app,'结束体验','quietAction','end','close')+ambientButton(app,'获得支持','support','','heart')+'</div>'
        :'<div class="quiet-title"><p class="quiet-eyebrow">'+escape(poem.credit)+'</p><h1>'+escape(poem.title)+'</h1><p>'+escape(poem.quote)+'</p></div>')+'</section>';
    if(ambient)return decor;
    const reading=app.guidance&&active?poem.cues[v.index]:v.status==='ended'?'这一页已经合上。可以再读一次。':'可以只看海景，也可以打开音景和文字。';
    const main=panel('<p class="quiet-cue" id="quiet-cue" role="status">'+escape(reading)+'</p><div class="quiet-time"><span id="quiet-clock">'
      +(active?duration(Math.ceil(v.totalRemaining/1000)):'约 '+Math.round(poem.times.reduce((a,b)=>a+b,0)/60)+' 分钟')+'</span>'
      +'<progress id="quiet-progress" max="'+poem.times.reduce((a,b)=>a+b,0)+'" value="'+(active?poem.times.reduce((a,b)=>a+b,0)-v.totalRemaining/1000:v.status==='ended'?poem.times.reduce((a,b)=>a+b,0):0)
      +'" aria-label="诗境体验进度"></progress></div><div class="actions">'
      +(v.status==='running'?btn('暂停体验','quietAction','pause','primary'):v.status==='paused'?
        btn('继续体验','quietAction','resume','primary'):btn(v.status==='ended'?'再看一遍':'开始体验','quietAction','start','primary'))
      +(active?btn('跳过这段','quietAction','skip')+btn('结束体验','quietAction','end'):'')+soundBtn+btn('纯音景','quietAction','pure')+'</div>'
      +'<p><label><input type="checkbox" data-quiet-field="guidance"'+(app.guidance?' checked':'')+'> 显示原创文字引导</label></p>');
    const foot=panel('<h2>诗文出处</h2><p>'+escape(poem.credit)+'</p><p>'+app.source(['阅读古籍原文',poem.source])
      +'</p><p class="caption">诗境文字和海景为游戏创作，月相按意境绘制。体验文案待专业审核。</p><div class="actions">'+link('返回四个诗境','#poem','ghost')+'</div>');
    return shell(app,'poem',decor+'<div class="layout quiet-detail">'+main+foot+'</div>');
  }
  function soundPage(app){
    const {btn,heading,panel,escape}=app.ui;
    const levels=app.mixLevels;
    const selected=app.mix;
    const presets=api.quietMixes.map(([key,label])=>'<button type="button" class="seg-button" data-action="quietAction" data-value="mix/'+key+'" aria-pressed="'
      +(key===selected)+'">'+escape(label)+'</button>').join('');
    const tracks=app.tracks.map(([key,label])=>'<div class="mix-line"><label for="quiet-'+key+'">'+(key==='piano'?'合成古琴':escape(label))+'</label>'
      +'<input type="range" min="0" max="100" value="'+(levels[key]??0)+'" id="quiet-'+key+'" data-quiet-level="'+key+'"><output for="quiet-'+key+'">'+(levels[key]??0)+'%</output></div>').join('');
    const timers=[0,5,10,15,30,60].map(n=>'<option value="'+n+'"'+(n===app.minutes?' selected':'')+'>'+(n?n+' 分钟':'持续播放')+'</option>').join('');
    const mixer=panel('<h2>声音混合器</h2><div class="tabs">'+presets+'</div>'+tracks+'<div class="fields"><label>定时淡出<select data-quiet-field="timer">'+timers+'</select></label></div>'
      +'<div class="actions">'+btn(app.audio.playing?'暂停音景':'播放音景','quietAction','sound','primary')+btn('停止声音','quietAction','stop-sound')
      +btn('纯音景','quietAction','pure')+'<span id="quiet-mix-clock" class="caption"></span></div><p class="caption">声音由设备合成，定时结束前会渐弱。</p>');
    const scene=selected==='bamboo'?'bamboo-rain':selected==='deep'?'kun-shadow':'moon-water';
    if(app.pure)return '<section class="quiet-immersive">'+canvas(scene)+'<h1 class="visually-hidden">海声</h1><div class="quiet-ambient-bar">'
      +ambientButton(app,'退出纯音景','quietAction','pure','arrow')
      +ambientButton(app,app.audio.playing?'暂停音景':'播放音景','quietAction','sound',app.audio.playing?'mute':'volume')
      +ambientButton(app,'停止声音','quietAction','stop-sound','close')+ambientButton(app,'获得支持','support','','heart')+'</div></section>';
    return shell(app,'soundscape',heading('','海声','可以只留一种声音，也可以调出自己的音景。')+'<div class="layout">'
      +mixer+'<section class="quiet-sound-art">'+canvas(scene)+'</section></div>');
  }
  function bedtime(app){
    const {btn,heading,panel,escape}=app.ui;
    const f=app.fish.find(item=>item.id===app.fishId)??app.fish[0];
    const fishControls=app.fish.map(item=>'<button type="button" class="seg-button" data-action="quietAction" data-value="fish/'+item.id
      +'" aria-pressed="'+(f===item)+'">'+escape(item.name)+'</button>').join('');
    const current=f.stories[app.storyIndex],key=f.id+'/'+app.storyIndex;
    const stories=f.stories.map((story,index)=>btn(story.title,'quietAction','story/'+index,index===app.storyIndex?'primary':'ghost')).join('');
    const body=app.companion?'<section class="quiet-immersive">'+canvas('moon-water')+'<div class="quiet-title"><h2>和'+escape(f.name)+'待一会儿</h2></div></section>'
      :panel('<p class="caption">原创睡前故事 · '+escape(current.place)+'</p><h2>'+escape(current.title)+'</h2>'
        +current.text.split('\n\n').map(p=>'<p>'+escape(p)+'</p>').join('')+'<div class="actions">'+btn('本地朗读','readStory',key)+btn('停止朗读','stopSpeech')+'</div>');
    return shell(app,'bedside',heading('','睡前故事','可以读一段，也可以只看海。')+'<div class="quiet-bed-options"><div class="tabs">'+fishControls+'</div><div class="actions">'
      +btn(app.companion?'返回故事':'安静陪伴','quietAction','companion')+(app.companion?btn(app.audio.playing?'暂停潮声':'听一点潮声','quietAction','sound'):'')
      +'</div></div>'+(app.companion?'':'<div class="actions quiet-story-links">'+stories+'</div>')+body);
  }
  function pearlsPage(app){
    const {btn,escape,heading,panel,link}=app.ui;
    const data=app.save.legacy(),draft=app.pearl;
    const choices=api.pearlPalette.map(([label,color,mood],i)=>'<button type="button" class="seg-button" data-action="quietAction" data-value="pearl/'+i+'" aria-pressed="'
      +draft.colors.includes(i)+'"><span class="pearl" style="--tint:'+color+'"></span>'+label+'<small>'+mood+'</small></button>').join('');
    const diaries=data.entries.toSorted((a,b)=>b.date.localeCompare(a.date)).map(entry=>'<option value="'+escape(entry.id)+'"'
      +(draft.entryId===entry.id?' selected':'')+'>'+escape(entry.date)+'</option>').join('');
    const pearls=data.pearls.map(pearl=>'<article class="list-item"><div class="quiet-pearls">'+pearl.colors.map(n=>'<span class="quiet-gem" style="--pearl:'+api.pearlPalette[n][1]+'"></span>').join('')
      +'</div><p class="caption">'+(pearl.feeling?escape(pearl.feeling)+' · ':'')+(pearl.entryId?'已关联日记':'独立珍珠')+'</p><div class="actions">'
      +(pearl.entryId?btn('解除日记关联','quietAction','detach/'+pearl.id,'text-button'):'')+btn('放进私人花园','quietAction','pearl-show/'+pearl.id,'text-button')
      +btn('移除珍珠','quietAction','pearl-delete/'+pearl.id,'text-button')+'</div></article>').join('');
    const garden=app.gardenPearl?'<div class="quiet-pearls" aria-label="私人花园展出">'+app.gardenPearl.colors.map(n=>'<span class="quiet-gem" style="--pearl:'+api.pearlPalette[n][1]+'"></span>').join('')+'</div>':'';
    const composer=panel('<h2>做一颗珍珠</h2><div class="quiet-pearls">'+(draft.colors.length?draft.colors.map(n=>'<span class="quiet-gem" style="--pearl:'+api.pearlPalette[n][1]+'"></span>').join('')
      :'<span class="quiet-gem"></span>')+'</div><div class="moods quiet-moods">'+choices+'</div>'
      +'<div class="fields"><label>自定义心情（选填）<input maxlength="40" data-quiet-field="feeling" value="'+escape(draft.feeling)+'"></label>'
      +'<label>关联一页日记（选填）<select data-quiet-field="entry"><option value="">不关联</option>'+diaries+'</select></label></div>'
      +'<p class="caption">可选至多三种颜色。留空时，珍珠以月白保存。</p><div class="actions">'
      +btn('保存私人珍珠','quietAction','pearl-save','primary')+link('写一页日记','#journal','ghost')+'</div>');
    const mosaic=app.mosaic.map((n,i)=>'<button type="button" aria-label="第 '+(Math.floor(i/8)+1)+' 行第 '+(i%8+1)+' 列'
      +(n<0?'空格':'，'+api.pearlPalette[n][0])+'" data-action="quietAction" data-value="cell/'+i+'" '+(n<0?'':'style="--pearl:'+api.pearlPalette[n][1]+'"')+'></button>').join('');
    const pigments=api.pearlPalette.map(([label,color],i)=>'<button type="button" class="seg-button" data-action="quietAction" data-value="pigment/'+i+'" aria-pressed="'
      +(app.pigment===i)+'"><span class="pearl" style="--tint:'+color+'"></span>'+label+'</button>').join('');
    const weaving=panel('<h2>织梦</h2><p class="caption">从空格开始排一个图案。保存到庭院的作品只包含格子颜色。</p>'
      +'<div class="tabs quiet-moods">'+pigments+btn(app.pigment<0?'正在擦除':'擦除','quietAction','pigment/-1')
      +'</div><div class="weave-grid" role="group" aria-label="织梦图案格">'+mosaic+'</div><div class="actions">'
      +btn('撤销','quietAction','weave-undo')+btn('清空','quietAction','weave-clear')+btn('保存为庭院珠屏','quietAction','weave-save','primary')+'</div>');
    return shell(app,'pearls',heading('','情绪珍珠','颜色由你选，心情可以留白。')+'<div class="layout">'+composer
      +panel('<h2>私人花园和珍珠册</h2>'+garden+(pearls||'<p class="caption">保存的私人珍珠会出现在这里。</p>'))+'</div>'+weaving);
  }
  Object.assign(api,{quietNav,quietViews:{sanctuary:landing,poem:poemPage,soundscape:soundPage,bedside:bedtime,pearls:pearlsPage},quietDuration:duration});
})();
