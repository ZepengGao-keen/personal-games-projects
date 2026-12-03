(() => {
  const app=YuShen;
  const dialog=document.querySelector('#dialog');
  app.escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  app.modal=(title,html)=>{
    dialog.setAttribute('aria-labelledby','dialog-title');
    dialog.innerHTML='<h2 id="dialog-title">'+title+'</h2>'+html+'<button data-close>关闭</button>';
    dialog.querySelector('[data-close]').onclick=()=>dialog.close();
    if(!dialog.open)dialog.showModal();
    return dialog;
  };
  const b2Art=new Set(["transport-crate.jpg","condition-report.jpg","repair-materials.jpg","chip-detail.jpg","repair-clamp.jpg","rubbing-paper.jpg","accession-case.jpg","archive-letter.jpg","certificate.jpg","crack-fill.jpg","tool-caliper.png","museum-case.jpg","prologue-mountain.jpg","site-slope.jpg","site-valley.jpg","site-oldpit.jpg","home-keyart.jpg","bg-market-wide.jpg","bg-stall-empty.jpg","stone-c-closed.jpg","stone-c.jpg","stone-c-detail.jpg","window-color.png","window-edge.png","window-thick.png","master.jpg","sawing.jpg","cut-edge.jpg","choice-bracelet.jpg","choice-plaque.jpg","choice-beads.jpg","slab-surface.jpg","slab-band.jpg","slab-crack.jpg","cut-face-clean.jpg","cut-face-chipped.jpg","polish-marks.jpg","polish-wheel.png","polish-rough.png","polish-fine.png","polish-clean.jpg","blank-bracelet.jpg","blank-plaque.jpg","blank-bead.jpg","finished-bracelet-wufu.jpg","finished-bracelet-plain.jpg","finished-bracelet-landscape.jpg","finished-plaque-wufu.jpg","finished-plaque-plain.jpg","finished-plaque-landscape.jpg","finished-beads-wufu.jpg","finished-beads-plain.jpg","finished-beads-landscape.jpg"]);
  const artPath=file=>"assets/art/"+(b2Art.has(file)?"b2/":"")+file;
  app.art=(file,role,eager=false)=>`<img class="art ${role}" alt="" src="${artPath(file)}" loading="${eager?"eager":"lazy"}" decoding="async" onload="this.classList.add('ready')" onerror="this.hidden=true">`;
  const masterPortraits={
    welcome:'assets/art/b2/master-welcome.jpg',
    guide:'assets/art/b2/master-guide.jpg',
    reflect:'assets/art/b2/master-reflect.jpg'
  };
  app.master=(text,pose='guide')=>`<div class="master-dialogue" data-master-pose="${pose}">
    <div class="master-face"><img src="${masterPortraits[pose]??masterPortraits.guide}" alt="师傅"
      onerror="this.onerror=null;this.src='assets/art/b2/master.jpg'"></div>
    <div class="master-speech"><small>师傅</small><p>${app.explain(text)}</p></div></div>`;
  app.sample=id=>({A:'一号料',B:'二号料',C:'三号料'}[id]??'未确认');
  app.crust=name=>({'黑乌砂':'黑灰色粗皮（黑乌砂）','黄沙皮':'黄褐色砂粒外皮（黄沙皮）','白盐沙':'灰白色薄皮（白盐沙）'}[name]??name);
  const terms={
    原石:['还没切开的石头', '也叫毛料。'],
    皮壳:['石头外面的风化层，像一层旧皮', '能提供线索，但看不透里面。'],
    松花:['外皮上的绿色痕迹', '说明里面可能有绿，但看不出绿有多深。'],
    蟒带:['外皮上的带状纹路', '可能和里面的颜色分布有关。'],
    癣:['外皮上的黑灰斑', '可能和杂质有关，也可能和颜色有关。'],
    水头:['光能透进玉里的程度，也就是透光好不好', '打灯的角度和石头厚度，都会影响你看到的亮度。'],
    种水:['玉的质地和透明度', '切开才能看清，单靠打灯，能知道的有限。'],
    开窗:['磨掉一小块外皮，看局部的里面', '磨掉的皮无法复原。'],
    相玉:['看原石，判断值不值得买', '要把看到的线索和自己的猜测分开。'],
    赌石:['买还没切开的原石', '买卖双方知道的信息可能不一样，风险很大。']
  };
  const plain={水头长:"透光好",水头短:"透光较弱",水头中等:"透光一般",原石:'还没切开的石头',皮壳:'外面的旧皮',松花:'绿色痕迹',蟒带:'带状纹路',癣:'黑灰斑',水头:'透光程度',种水:'质地和透明度',开窗:'磨开一点外皮',相玉:'看原石',赌石:'买未切开的石头'};
  app.plain=text=>String(text).replace(/松花/g,"绿色痕迹").replace(/蟒带/g,"带状纹路").replace(/癣/g,"黑灰斑").replace(/水头长/g,"透光好").replace(/水头/g,"透光程度").replace(/棉多/g,"内部白絮多").replace(/少量棉/g,"内部有少量白絮").replace(/阳绿/g,"鲜绿色（阳绿）").replace(/冰糯种/g,"半透明、略带浑浊（冰糯种）").replace(/冰种/g,"较透明、像冰（冰种）").replace(/豆种/g,"颗粒感较明显（豆种）");
  app.explain=text=>{
    const seen=new Set();
    const words=Object.keys(plain).join('|');
    const labels=[...Object.values(plain),'绿点','带状纹','绿色斑点'].sort((a,b)=>b.length-a.length).join('|');
    const pattern=new RegExp('(?:('+labels+')（('+words+')）|('+words+')（('+labels+')）|('+words+'))','g');
    return app.escape(text).replace(pattern,(_match,before,wrapped,leading,after,bare)=>{
      const term=wrapped||leading||bare;
      const key=term.startsWith('水头')?'水头':term;
      if(seen.has(key))return term;
      seen.add(key);
      return '<button type="button" class="term" data-term="'+key+'" title="'+terms[key][0]+'">'+(before||after||plain[term])+'（'+term+'）</button>';
    });
  };
  app.bindTerms=root=>app.bind(root,'[data-term]',button=>{
    const term=button.dataset.term;app.modal(term,terms[term].map(line=>'<p>'+line+'</p>').join(''));
  });
  app.showTerms=()=>app.modal('术语小抄',Object.entries(terms).map(([term,lines])=>'<p><strong>'+term+'</strong>　'+lines.join('。')+'</p>').join(''));
  const stageLayer=document.querySelector('#scene-transition');
  let busy=false,stampAnimation;
  const warmAssets={
    intro:['prologue-mountain.jpg','master.jpg'],
    prologue:['prologue-mountain.jpg','site-slope.jpg','site-valley.jpg','site-oldpit.jpg','master.jpg'],
    act1:['bg-market-wide.jpg','bg-stall-empty.jpg','stone-c-closed.jpg','stone-c-detail.jpg','stone-c.jpg','stone-c-detail.jpg','window-color.png','window-edge.png','window-thick.png','master.jpg','tex-paper.jpg'],
    act5:['transport-crate.jpg','condition-report.jpg','repair-materials.jpg','chip-detail.jpg','repair-clamp.jpg','rubbing-paper.jpg','accession-case.jpg','master.jpg'],
    act4:['archive-letter.jpg','certificate.jpg','crack-fill.jpg','museum-case.jpg','master.jpg'],
    act2:['sawing.jpg','cut-edge.jpg','choice-bracelet.jpg','choice-plaque.jpg','choice-beads.jpg','slab-surface.jpg','slab-band.jpg','slab-crack.jpg','cut-face-clean.jpg','cut-face-chipped.jpg','bg-stall-empty.jpg','master.jpg']
  };
  app.preload=screen=>{
    const files=warmAssets[screen]??[];
    for(const file of files)if(file!=='master.jpg')new Image().src=artPath(file);
    if(screen!=='home')for(const src of Object.values(masterPortraits))new Image().src=src;
  };
  app.transition=(type,swap,options={})=>{
    if(busy)return;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){swap?.();return;}
    const rect=options.from?.getBoundingClientRect();
    const x=rect?100*(rect.left+rect.width/2)/innerWidth:50;
    const y=rect?100*(rect.top+rect.height/2)/innerHeight:42;
    stageLayer.style.setProperty('--x',Math.max(0,Math.min(100,x))+'%');
    stageLayer.style.setProperty('--y',Math.max(0,Math.min(100,y))+'%');
    function seal(label,tone){
      const stamp=stageLayer.querySelector('.transition-seal');
      stampAnimation?.cancel();
      stamp.textContent=label||(tone==='right'?'得解':tone==='wrong'?'再看':'玉');
      stamp.classList.toggle('seal-right',tone==='right');
      stageLayer.hidden=false;
      const animation=stamp.animate([
        {opacity:0,transform:'translate(-50%,-50%) rotate(-9deg) scale(1.5)'},
        {opacity:.92,transform:'translate(-50%,-50%) rotate(-9deg) scale(1)',offset:.55},
        {opacity:0,transform:'translate(-50%,-50%) rotate(-9deg) scale(1)'}
      ],{duration:250,easing:'ease-out'});
      stampAnimation=animation;
      animation.onfinish=()=>{if(!busy)stageLayer.hidden=true;};
    }
    if(type==='seal'){swap?.();seal(options.label,options.tone);return;}
    busy=true;
    const screen=document.querySelector('#screen');
    document.body.setAttribute('aria-busy','true');
    screen.inert=true;
    function finish(){
      busy=false;screen.inert=false;stageLayer.hidden=true;stageLayer.className='scene-transition';
      document.body.removeAttribute('aria-busy');
      screen.querySelector('[data-focus-after]')?.focus({preventScroll:true});
    }
    if(type==='stone'){
      swap?.();
      const market=screen.querySelector('.guide-market');
      market?.classList.add('stone-moving');
      setTimeout(()=>{market?.classList.remove('stone-moving');finish();},450);
      return;
    }
    const duration=options.duration??({light:640,ink:430,page:740}[type]);
    const delay=options.seal?130:0;
    stageLayer.hidden=false;
    stageLayer.className='scene-transition blocking';
    stageLayer.style.setProperty('--duration',duration+'ms');
    if(options.seal)seal(options.seal);
    setTimeout(()=>stageLayer.classList.add(type),delay);
    setTimeout(()=>swap?.(),delay+duration*.49);
    setTimeout(finish,delay+duration);
  };
  app.close=()=>dialog.close();
  app.bind=(root,selector,handler)=>root.querySelectorAll(selector).forEach(node=>node.onclick=()=>handler(node));
  app.summary=handover=>handover?'<p>已告知：'+(handover.disclosed.map(app.escape).join('、')||'无')+'</p><p>备注：'+(app.escape(handover.note)||'无')+'</p>':'<p>还没有交接记录。</p>';
  app.stone=(stone,windowed=false,revealed=false)=>{
    const cracks=revealed&&stone.inside.cracks.length?'<path class="crack" d="M127 36l-20 18 13 13-20 20"/><text x="124" y="63">裂</text>':'';
    const cotton=revealed?Array.from({length:stone.inside.inclusions},(_,i)=>'<circle cx="'+(59+i*13)+'" cy="'+(52+i%2*12)+'" r="4" fill="#fff5dc"/>').join('')+'<text x="49" y="81">棉</text>':'';
    return '<svg class="stone stone-'+stone.id+'" viewBox="0 0 180 110" role="img" aria-label="'+stone.name+'示意图"><path class="skin" d="M17 75L22 46 47 21 77 12 126 23 154 41 168 67 146 88 113 100 60 97 33 89Z"/><path class="vein" d="M28 69Q57 29 102 33T157 63 M38 82Q92 54 136 71"/>'+(windowed||revealed?'<ellipse class="cut" cx="92" cy="58" rx="'+(revealed?60:23)+'" ry="'+(revealed?35:14)+'"/>':'')+cracks+cotton+'</svg>';
  };
})();
