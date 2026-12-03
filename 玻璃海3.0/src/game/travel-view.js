(() => {
  'use strict';
  const api=globalThis.GlassSea;
  function renderTravel({registry,state,ui}){
    const {btn,link,heading,panel,escape}=ui;
    const title=heading('GLASS SEA · A WORLD WITHIN','阿橘的旅行信箱','从已到访的水域挑一条路，和伙伴交换见闻。')+api.seaNav('letters');
    if(!api.isHomeUnlocked(state))return title+panel('<h2>等阿橘打个招呼</h2><p>先到初澜湾。阿橘在那里等潮水退去。</p>'+link('返回初澜湾','#journey','primary'));
    const trips=Object.values(state.travels);
    const active=trips.find(trip=>!trip.claimed);
    const blueChoice=state.stories['letters-from-afar']?.vars.route;
    const blueTravel=state.region==='yuanfan'&&blueChoice;
    const preparedSupply=({keep:'blank-note',change:'shell-token',other:'compass-token'})[blueChoice];
    const destinations=registry.entries('destinations').filter(([,entry])=>Object.hasOwn(state.visits,entry.region));
    const chosen=blueTravel?'quiet-mooring':destinations[0]?.[0];
    const destination=registry.get('destinations',chosen);
    if(!destination)return title+panel('<h2>找一条水路</h2><p>先到访一片水域，再替伙伴选旅行用品。</p>'+link('查看山海舆图','#atlas','primary'));
    const supplyOptions=registry.entries('supplies').map(([id,entry])=>'<option value="'+escape(id)+'"'
      +(blueTravel&&id===preparedSupply?' selected':'')+(Object.hasOwn(destination.letters,id)?'':' disabled hidden')+'>'+escape(entry.title)+'</option>').join('');
    const destinationOptions=destinations.map(([id,entry])=>'<option value="'+escape(id)+'"'
      +(id===chosen?' selected':'')+'>'+escape(entry.title)+'</option>').join('');
    const companion=registry.get('companions',destination.companion).title;
    const destinationList=registry.entries('destinations').map(([,entry])=>'<p><strong>'+escape(entry.title)+'</strong> · '+escape(registry.get('companions',entry.companion).title)+' · '+escape(entry.description)+(Object.hasOwn(state.visits,entry.region)?'':'（先到访所在海域）')+'</p>').join('');
    const supplyList=registry.entries('supplies').map(([,entry])=>'<p><strong>'+escape(entry.title)+'</strong> · '+escape(entry.description)+'</p>').join('');
    const plan='<h2>给伙伴挑一条水路</h2><p>每条水路都有熟悉它的伙伴，带去的用品会改变信里的见闻。</p>'
      +'<form id="travel-form"><div class="fields"><label>旅行地点<select name="destinationId" aria-label="旅行地点">'+destinationOptions+'</select></label>'
      +'<label>带上什么<select name="supplyId" aria-label="带上什么">'+supplyOptions+'</select></label></div>'
      +(trips.length?'<label>归来方式<select name="mode" aria-label="归来方式"><option value="instant">读一次即时旅行</option><option value="timed">随真实时间航行（约 3 分钟）</option></select></label>':
        '<input type="hidden" name="mode" value="instant"><p class="caption">第一次可以马上读到归来的来信。</p>')
      +'<div class="actions"><button type="submit" class="primary">让'+escape(companion)+'出发</button></div></form>';
    const companions='<div class="traveler-card"><div class="traveler-mark" aria-hidden="true"><i></i></div><div><h3>阿橘</h3><p>喜欢把见过的水纹画在纸上。</p></div></div>';
    const readLetter=trip=>{
      const letter=registry.get('letters',trip.letterId),place=registry.get('destinations',trip.destinationId);
      const supply=registry.get('supplies',trip.supplyId);
      const rewards=(letter.reward.items??[]).map(id=>registry.get('items',id).title).join('、');
      return '<article class="tide-letter"><p class="letter-kicker">'+escape(place.title)+' · 带上'+escape(supply.title)+'</p>'
        +'<h3>'+escape(letter.title)+'</h3><p>'+escape(letter.body)+'</p><p class="letter-observation">'+escape(letter.observation)+'</p>'
        +'<p class="letter-signature">'+escape(registry.get('companions',trip.companionId).title)+'</p><p>旅行纪念 · '+escape(rewards)+'</p>'
        +(trip.claimed?'<p class="letter-status">已收进物品栏和图鉴</p>':btn('收下旅行纪念','claimLetter',trip.id,'primary'))+'</article>';
    };
    const traveler=active?registry.get('companions',active.companionId).title:'阿橘';
    const current=active?(active.state==='sailing'
      ?'<h2>'+escape(traveler)+'在路上</h2><p>它沿'+escape(registry.get('destinations',active.destinationId).title)+'慢慢往前游。你可以先回庭院。</p><p id="travel-clock" data-deadline="'+active.returnsAt+'">等潮水把信带回来。</p>'
      :active.read?'<h2>这一趟的来信</h2>'+readLetter(active)
      :'<h2>'+escape(traveler)+'回来啦</h2><p>它把一封还带着潮纹的信留在了信箱里。</p>'+btn('打开'+traveler+'的来信','openTravelLetter',active.id,'primary','mail')):plan;
    const archive=trips.filter(trip=>trip.claimed).reverse().map(trip=>'<details class="letter-archive"><summary>'
      +escape(registry.get('letters',trip.letterId).title)+'</summary>'+readLetter(trip)+'</details>').join('');
    return title+'<div class="sea-spread letter-spread">'+panel(current+(archive?'<h2 class="archive-title">旅行手记</h2>'+archive:''),'travel-main')
      +'<aside class="stack">'+panel(companions+'<h3>水路</h3>'+destinationList+'<h3>旅行用品</h3>'+supplyList,'travel-side')
      +panel('<div class="actions">'+link('回庭院布置','#home','ghost')+link('去初澜湾探索','#journey','ghost','compass')+'</div>')+'</aside></div>';
  }
  api.renderTravel=renderTravel;
})();

