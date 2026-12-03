(() => {
  'use strict';
  const api=globalThis.GlassSea;
  function seaNav(active){
    const links=[['journey','初澜湾'],['atlas','山海舆图'],['scroll','山海图卷'],['home','一隅沧海'],['letters','阿橘来信']];
    if(api.WorkshopUI)links.push(['workshop','清欢坊'],['culture','时令与图鉴']);
    return '<nav class="sea-nav" aria-label="山海寻光记">'+links.map(([hash,label])=>
      '<a href="#'+hash+'"'+((active===hash||active==='world'&&hash==='atlas')?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>';
  }
  function renderJourney({registry,game,scene,ui,review,focusSpot}){
    const {btn,link,heading,panel,escape}=ui;
    const regionId='chulan',storyId='first-tide';
    const region=registry.get('regions',regionId),story=registry.get('stories',storyId),state=game.snapshot();
    const progress=state.stories[storyId];
    const entered=state.region===regionId;
    const homeOpen=api.isHomeUnlocked(state);
    const picked=scene.targets(regionId).find(([id])=>id===focusSpot&&Object.hasOwn(state.discoveries,id));
    const pins=entered?scene.targets(regionId).map(([id,spot])=>{
      const found=Object.hasOwn(state.discoveries,id);
      const [x,y]=spot.spot;
      return '<button type="button" class="sea-pin" data-action="journeyFind" data-value="'+escape(id)+'" data-found="'+found+'" style="--x:'+x+'%;--y:'+y+'%"'
        +' aria-label="'+escape(found?'重看'+spot.title:spot.action)+'"><span class="pin-dot"></span>'+escape(spot.action)+'</button>';
    }).join(''):'';
    const coast='<section class="sea-chart" aria-label="初澜湾探索地图">'
      +'<div class="chart-moor"><h2>初澜湾</h2><p>'+escape(region.description)+'</p>'
      +(entered?'':btn('进入初澜湾','journeyEnter',regionId,'primary','compass'))+'</div>'+pins
      +'<span class="chart-watermark" aria-hidden="true">白石礁</span></section>';
    const details=picked?'<div class="sea-discovery" role="status"><strong>'+escape(picked[1].title)+'</strong><p>'+escape(picked[1].description)+'</p></div>':
      '<div class="sea-discovery"><p>'+(entered?'点选地图上的位置，观察、拾取或重看发现。':'从湾口入水，礁背有几处可停下查看的地方。')+'</p></div>';
    let narrative='<h2>'+escape(story.title)+'</h2>';
    if(!progress){
      narrative+='<p>阿橘在礁石背后。想听听这片海的故事，可以先和它打个招呼。</p>'
        +(entered?'<div class="actions">'+btn('与阿橘交谈','journeyStart',storyId,'primary','fish')
          +(!homeOpen?btn('跳过引导','journeySkip','','text-button'):'')+'</div>':'');
    }else if(progress.completed){
      const note=state.home.firstPlacedAt===null?'庭院已经留给你。可以把石灯摆在喜欢的位置。':
        Object.values(state.travels).some(trip=>trip.claimed)?'来信已经收好。下一次想去哪里，可以等潮水转向再决定。':'石灯曾在院里亮过。阿橘想出门走一圈，你可以给它挑一条水路。';
      narrative+='<p>'+note+'</p><div class="actions">'+link('前往一隅沧海','#home',state.home.firstPlacedAt===null?'primary':'ghost')
        +link('去看阿橘的来信','#letters','ghost','mail')+btn(review?'合上故事':'回顾这一段故事','journeyReview','','text-button')+'</div>';
      if(review)narrative+=progress.history.map(id=>{
        const node=story.nodes[id];
        return '<article class="list-item"><strong>'+escape(registry.get('companions',node.speaker)?.title??'旁白')+'</strong><p>'+escape(node.text)+'</p></article>';
      }).join('');
    }else{
      const node=story.nodes[progress.node],speaker=registry.get('companions',node.speaker);
      const required=node.requires&&!Object.hasOwn(state.discoveries,node.requires)?registry.get('discoveries',node.requires):null;
      narrative+='<p class="speaker-name">'+escape(speaker?.title??'旁白')+'</p><p>'+escape(node.text)+'</p>'
        +(required?'<p class="sea-cue">去地图上'+escape(required.action)+'，再回来听阿橘说。</p>':
          '<div class="actions">'+Object.entries(node.options).map(([id,option])=>btn(option.label,'journeyAdvance',[storyId,progress.node,id].join('/'),'primary')).join('')+'</div>');
      if(!homeOpen)narrative+=btn('跳过引导','journeySkip','','text-button');
    }
    const side=registry.entries('stories').filter(([,entry])=>entry.kind==='side'&&entry.region===regionId);
    if(entered&&side.length)narrative+='<h3>礁边的其他见闻</h3><div class="actions">'+side.map(([key,entry])=>btn(entry.title,'world','visit/'+regionId+'/'+key)).join('')+'</div>';
    const inventory=Object.entries(state.inventory).map(([id,item])=>{
      const spec=registry.get('items',id);
      return '<article class="list-item"><h3>'+escape(spec.title)+' × '+item.quantity+'</h3><p>'+escape(spec.description)+'</p></article>';
    }).join('');
    const collection=Object.entries(state.collection).map(([id,record])=>{
      const spec=registry.get('collections',id);
      const [kind,key]=record.source.split('/');
      const trip=kind==='travels'?state.travels[key]:null;
      const source=trip?registry.get('letters',trip.letterId):registry.get(kind,key);
      return '<article class="list-item"><h3>'+escape(spec.title)+'</h3><p class="caption">'+escape(spec.category)+' · '+escape(source?.title??spec.title)+'</p>'
        +(record.read?'<p>'+escape(spec.description)+'</p>':btn('展开'+spec.title,'journeyRead',id,'text-button'))+'</article>';
    }).join('');
    return heading('GLASS SEA · A WORLD WITHIN','山海寻光记','序章 · 初见沧海')+seaNav('journey')
      +'<div class="sea-spread"><div>'+coast+details+'<div class="actions sea-shortcuts">'
        +btn('潜入珊瑚花园','journeyDive','','ghost','waves')+link('去静海','#rest','ghost','moon')+'</div></div>'
      +panel(narrative,'sea-story')+'</div><div class="layout sea-ledger">'+panel('<h2>物品栏</h2>'+(inventory||'<p class="muted">拾取的纪念物会留在这里。</p>'))
      +panel('<h2>山海录</h2>'+(collection||'<p class="muted">发现后可以回到这里阅读。</p>'))+'</div>';
  }
  Object.assign(api,{renderJourney,seaNav});
})();

