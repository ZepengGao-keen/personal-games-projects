(() => {
  const app=YuShen;
  const entries={
    intro:['读完引子，认识这块玉。','读完故事，跟矿工上山。','#intro-next','读完这一页就可以继续。'],
    route:['走近下一处矿点。','到矿点后查看现场。','#walk-site','先按下「前往」按钮。'],
    observe:['看这里的石头和周围环境。','打开观察记录。','#observe-site','按查看按钮，对照图和记录。'],
    fieldDone:['读完这一站的观察记录。','前往下一站，或接过溪谷原石。','#walk-site,#take-rough','看看这里的石头和上一处有什么不同。'],
    approach:['走近摊位。','走到桌前，看原石。','#approach','先走近，才能动手看料。'],
    table:['拿起桌上的原石。','进入原石查验。','#pick-guided','点原石旁的按钮，把它拿起来。'],
    magnifier:['用放大镜扫原石表面。','找到绿点、带状纹和边裂。','[data-physical]','把镜片慢慢移过石头中部，再看右下的边缘。'],
    light:['用手电从侧面照原石。','看到透光、白棉，和裂处断开的光。','[data-physical]','沿石面慢慢移动灯光，留意亮带在哪里断开。'],
    window:['用磨头在石皮上磨开一个小窗。','选定一处，并看完窗口记录。','[data-physical],[data-cut]','先把磨头拖到石面，再选一处。'],
    observeDone:['读完这次工具观察的记录。','确认这次发现，再继续。','#advance','这次发现已经写进看料笔记。'],
    summary:['把三次检查合起来看。','读完结论，拿起蜡笔。','#advance','结论里有下一位切料师要知道的信息。'],
    crack:['沿裂点三个蜡笔点。','三个点连成一条贴着裂的红线。','.wax-target','从编号 1 开始，沿裂依次点。'],
    color:['在绿色带上标一个点。','色带上留下一个「色」字。','.wax-target','对准绿色里的「色」目标。'],
    transfer:['核对交接单，区分亲眼所见与待核对项。','两条归类正确，再把标记交给切料师。','.evidence-fields select','窗口只显示一小处。整块料的分布还要到切面核对。'],
    select:['选一件先做。三件都能做，难度不同。','选定一个器型。','.cut-choice button,[data-choose]','先看每件器型要保住多大的玉面。'],
    cutColor:['先认出玉料上的绿色带。','看过色带，再看锯口示意。','#cut-tutorial-next','主件盖住的绿越多，落色越多。'],
    cutEnds:['看料边上的两个高亮点。','认出锯口的起点和终点，再开始摆模版。','#cut-tutorial-next','两点连起来，就是下一步要画的锯口。'],
    place:['把模版放到色带上，避开裂和白棉。','模版放进料面，再确认位置。','.cut-slab','拖模版看落色预览，需要时转一转。'],
    saw:['在模版和红裂线之间画一刀，把裂留在右边。','锯口穿过浅黄色带，不穿过主件，裂在废料那一侧。','.cut-slab','先看主件和淡红裂线之间的空隙，再去两个料边落点。'],
    split:['看第一刀分出的两半。','留下主件这一半，进入取件。','#cut-trim','先认清哪一边留着主件。'],
    trim:['第二刀：也在玉料外边缘点两个端点，让锯线从模版旁边经过。',state=>app.acts.act2.marginGuide(state.act2.template),'.cut-slab','余量看这件器型对应的刻度；珠串可以放宽。'],
    cutResult:['看主件、落色和剩料。','确认切面结果，再决定继续还是重新取件。','#cut-next,#cut-rewind,#cut-reposition','先看主件完整不完整，再看落色够不够。'],
    craftTrim:['沿虚线磨掉锯痕，最后磨掉右下的裂尖。','磨完轮廓和裂尖，确认修形。','.craft-work','砂轮沿虚线慢慢移动。'],
    design:['按题材摆样，先避开裂和白棉。','安全就能定稿。按住参考点可检查用色目标。','.craft-work','试着转一转、缩一缩，观察本题材的达标提示。'],
    carve:['从金点下刀，先粗雕，再细雕。','粗雕和细雕都沿刻线完成。','.craft-work','看亮点，从那里下刀，沿刻线走。'],
    polish:['先给三道痕配磨料，再沿弧线收一次光。','三道痕都处理好，收光均匀。','.polish-surface,.polish-sheet,.polish-arc','深痕用粗磨，浅划痕用细磨，雾面用抛光。'],
    polishWipe:['沿弧线收一次光。','沿弧线走完，光泽均匀温润。','#polish-arc','不要停在一点，沿弧线匀速走。'],
    mount:['拖到金点，转正，固定。','成品朝向合适，底座或挂绳固定好。','.craft-work','先对准金点，再看成品朝向。'],
    craftResult:['核对成品图和成品单。','确认器型和纹样，再送去入档。','#craft-next','看图上的纹样，和你选的是否一致。'],
    archive:['核对入档函、旧证书和实物。','打开上手查验。','#archive-inspect','先记下旧证书写的裂在哪一侧、有没有填。'],
    inspect:['先用侧光找裂，再用放大镜看有没有填充，最后用卡尺核对。','记下裂、填充，以及尺寸和重量。','[data-archive-tool="light"]','先把手电扫到玉件右缘。'],
    compare:['用带金框的红线核对裂的位置。','红线和右缘的细裂重合。','.archive-trace','看实物右缘，那里有一条浅浅的细裂。'],
    correct:['按实物记录，改正位置、程度和处理。','三个字段和查验记录一致，再保存修正。','#archive-side','查验记录写的是：右缘、轻微、已填。'],
    label:['只读核对展签，确认无误。','核对展签，再去布光。','#archive-display','留意展签有没有写明填充。'],
    display:['选最接近实物颜色的中性光。','在中性光下确认入档。','[data-archive-light="neutral"]','比较三档灯光下的颜色，再确认。'],
    archiveResult:['核对档案号和展签。','确认入档记录，再接下一次转手。','#archive-next','把档案号留给下一位接件人。'],
    intake:['开箱，旧裂和新崩角分开标。','两处伤痕各登记一次。','#handoff-open,[data-handoff-tool="light"]','用侧光照旧裂，用放大镜看新崩角。'],
    inspectHandoff:['在玉件上分别查验旧裂和新崩角。','两处都标记后，查看修复材料。','[data-handoff-tool="light"]','先拖手电，再用放大镜看新崩角。'],
    materials:['看师傅选用的修复材料。','看完材料说明，按师傅说的做。','#handoff-join','留意哪两种材料以后还能再处理。'],
    join:['按住压柄，松手时压力落在 61–70。','断口贴合，再查看补配。','#handoff-press,#handoff-join-retry,#handoff-fill','指针进绿色区间就松手。'],
    fill:['看补配结果，确认看得出修过。','核对补配记录，再开始传拓。','#handoff-rubbing','留意补配处的颜色和边界。'],
    rubbing:['在纸面留下旧裂和补配边界。','墨盖 60–85%，两处痕迹都显示已拓到。','.handoff-sheet','两处都拓到了，再扫其余空白，别盖满。'],
    accession:['确认状况报告，永久入藏。','核对档案号和拓片，确认永久入藏。','#handoff-accession','旧裂和新伤，在报告里各有一条记录。'],
    handoffResult:['核对永久入藏记录。','封存档案，查看终局。','#handoff-seal','合上盒子后，别忘了封存档案。']
  };
  function current(screen,s){
    switch(screen){
      case 'intro':return 'intro';
      case 'prologue':return s.fieldVisit.index<0?'route':s.fieldVisit.seen?'fieldDone':'observe';
      case 'act1':{
        const g=s.guided;
        if(g.scene==='approach'||g.scene==='table')return g.scene;
        if(g.step===4)return g.colorMark?'transfer':g.markStep===2?'color':'crack';
        if(g.step===3)return 'summary';
        const tool=['magnifier','light','window'][g.step];
        return g.notes.some(note=>note.id===tool)?'observeDone':tool;
      }
      case 'act2':return {work:s.act2.phase==='saw'?'saw':s.act2.tutorial==='color'?'cutColor':s.act2.tutorial==='ends'?'cutEnds':'place',result:'cutResult'}[s.act2.stage]??s.act2.stage;
      case 'act3':return {trim:'craftTrim',result:'craftResult',
        polish:['deep','medium','haze'].every(id=>s.act3?.polish?.marks?.[id])?'polishWipe':'polish'}[s.act3?.stage]??s.act3?.stage;
      case 'act4':return s.act4.stage==='result'?'archiveResult':s.act4.stage;
      case 'act5':return s.act5.stage==='result'?'handoffResult':s.act5.stage==='intake'&&s.act5.opened?'inspectHandoff':s.act5.stage;
    }
  }
  let timer,events;
  const seen=new WeakMap();
  app.stageGuide=(screen,root)=>{
    clearTimeout(timer);events?.abort();
    if(screen==='intro')return;
    const state=app.state;
    const key=state&&current(screen,state),entry=entries[key];
    if(!entry)return;
    root.querySelector('.stage-goal')?.remove();
    root.querySelector('.stage-guide-first')?.classList.remove('stage-guide-first');
    const [goal,done,target,hint]=entry;
    const anchor=root.querySelector('.guide-hud,.mountain-hud,#cut-title,#craft-title,#archive-title,#handoff-title,.story-lines');
    if(!anchor)return;
    anchor.insertAdjacentHTML(anchor.matches('.story-lines')?'beforebegin':'afterend',
      `<aside class="stage-goal"><p><strong>本步目标：</strong> ${goal}</p><p><strong>完成条件：</strong> ${typeof done==='function'?done(state):done}</p><p class="stage-hint" role="status" hidden>师傅 · ${hint??''}</p></aside>`);
    const tip=root.querySelector('.stage-hint');
    const visitKey=screen+':'+key+':'+(screen==='prologue'?state.fieldVisit.index:screen==='intro'?state.introCard:'');
    if(!seen.has(state))seen.set(state,new Set());
    const visited=seen.get(state);
    if(!visited.has(visitKey)){
      const focus=root.querySelector(target);
      if(focus){
        focus.classList.add('stage-guide-first');
        visited.add(visitKey);
        setTimeout(()=>focus.classList.remove('stage-guide-first'),1700);
      }
    }
    if(!hint||key==='saw'||key==='trim'||key==='carve')return;
    events=new AbortController();
    const wait=()=>{
      clearTimeout(timer);
      if(tip.hidden)timer=setTimeout(()=>{tip.hidden=false;},10000);
    };
    const options={signal:events.signal,passive:true};
    for(const type of ['pointerdown','pointerup','keydown','change'])root.addEventListener(type,wait,options);
    root.addEventListener('pointermove',event=>{if(event.buttons)wait();},options);
    wait();
  };
})();
