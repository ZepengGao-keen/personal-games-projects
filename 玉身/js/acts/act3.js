(() => {
  const app=YuShen;
  const stages=['trim','design','carve','polish','mount','result'];
  const blanks={
    braceletCore:{name:'手镯与镯心牌',detail:'雕刻对象是镯心牌，镯圈保留素面，不雕。',size:'镯圈内径 56 mm，镯心牌 32 × 24 mm',art:'blank-bracelet.jpg',artKey:'bracelet',mount:'座',color:62},
    plaque:{name:'玉牌',detail:'在牌面上安排颜色和纹样。',size:'牌面 48 × 34 mm',art:'blank-plaque.jpg',artKey:'plaque',mount:'绳',color:71},
    beadPendant:{name:'珠串与小勒子',detail:'珠子保持圆润；纹样刻在边角料做的小勒子上。',size:'9 颗珠，珠径 8 mm，小勒子 18 × 12 mm',art:'blank-bead.jpg',artKey:'beads',mount:'绳',color:48}
  };
  const blankTypes={bracelet:'braceletCore',plaque:'plaque',beads:'beadPendant'};
  const steps={
    trim:{title:'修形与粗磨',goal:'沿轮廓用砂轮磨掉锯痕、余量和边上的裂尖。',master:'从金点开始，顺着虚线磨。砂轮往里走多了，会磨掉要留的好料。',term:'修形余量',help:'修形余量，是锯切时在轮廓外多留的一圈玉料，用来磨净锯痕和裂尖。磨完这一圈，才是真正的形状。',diagram:'<rect x="9" y="9" width="54" height="30" rx="7"/><rect x="14" y="14" width="44" height="20" rx="5" class="craft-mini-line"/>'},
    design:{title:'画样',goal:'选一个纹样，把主纹放进绿色里，同时避开裂和白棉。',master:'先把纹样挪到绿的地方，再检查右边的裂和下面的白棉。',term:'俏色',help:'俏色，是借玉里本来的颜色来表现纹样，比如让一抹绿正好落在山峰上。',diagram:'<rect x="9" y="9" width="54" height="30" rx="7"/><path d="M12 30L51 12L59 18L19 36Z" class="craft-mini-green"/><circle cx="35" cy="23" r="7" class="craft-mini-line"/>'},
    carve:{title:'雕刻',goal:'沿金色刻线拖动工具，先粗雕轮廓，再细雕纹样。',master:'从亮点下刀。粗雕先把形定下来，细雕再顺着每条短线走。',term:'粗雕与细雕',help:'粗雕，是先做出大轮廓；细雕，是再做线条和层次。刀走偏或刻太深，都会伤到玉。',diagram:'<path d="M9 36L24 12L43 35L55 18L65 36Z"/><path d="M18 23L23 26L27 20M48 28L54 30L58 25" class="craft-mini-line"/>'},
    polish:{title:'打磨与抛光',goal:'先看痕，给每道痕配对应的磨料，再沿玉面收一次光。',term:'打磨顺序',help:'打磨顺序是：粗磨先磨掉刀痕，细磨再磨掉粗磨留下的划痕，最后抛光，才把光泽提起来。',diagram:'<circle cx="15" cy="24" r="9"/><circle cx="36" cy="24" r="7"/><circle cx="57" cy="24" r="5"/><path d="M24 24H29M43 24H52" class="craft-mini-line"/>'},
    mount:{title:'配座与穿绳',goal:'把成品放到座或绳上，再把正面转向对的方向。',master:'把玉件拖到金色落点，转正了再固定。放偏了不稳，也可能挡住纹样。',term:'配座重心',help:'配座重心，指重心要落在底座能撑住的范围内，玉件才立得稳。挂件要让绳结离开主纹，正面朝光。',diagram:'<path d="M17 38H55L49 31H23Z"/><circle cx="36" cy="20" r="11"/><path d="M36 20V35" class="craft-mini-line"/>'},
    result:{title:'成品',goal:'对照成品单，回看这块坯料的颜色、纹样和工艺。',master:'料里的颜色和纹样都留下来了。来看看这件成品的成品单。'}
  };
  const motifs={
    bats:{artKey:'wufu',name:'五福捧寿',meaning:'五只蝙蝠围着寿字纹。“蝠”和“福”同音，借蝠取福。',lines:[[[0,-5],[4,-2],[4,2],[0,5],[-4,2],[-4,-2],[0,-5]],...[-90,-18,54,126,198].map(angle=>[[-4,-10],[-2,-12],[0,-10],[2,-12],[4,-10]].map(p=>rotate(p,angle+90)))]},
    plain:{artKey:'plain',name:'平安无事',meaning:'留出大片素面，只修边线，让人看玉本身的颜色和质地。',lines:[[[-13,-9],[13,-9],[13,9],[-13,9],[-13,-9]]]},
    hills:{artKey:'landscape',name:'山水',meaning:'让玉的天然色带当山势，表现远近层次。',lines:[[[-13,6],[-6,-8],[0,0],[6,-6],[13,6]],[[-12,9],[-4,6],[4,9],[12,7]],[[2,-8],[4,-10],[7,-10]]]}
  };
  const finishedArt=(blank,motif)=>motifs[motif]?`finished-${blank.artKey}-${motifs[motif].artKey}.jpg`:null;
  const outline=[[26,17],[45,12],[66,14],[80,23],[83,41],[78,53],[64,59],[36,58],[21,49],[18,33],[26,17]];
  const plaque=[[25,18],[73,18],[77,22],[77,50],[72,54],[25,54],[21,50],[21,22],[25,18]];
  const pendant=[[27,24],[42,19],[62,19],[73,23],[77,35],[73,50],[61,54],[42,54],[28,49],[23,36],[27,24]];
  const color=[[22,38],[44,26],[66,20],[71,31],[56,40],[36,46],[24,49]];
  const crack=[[74,23],[69,31],[73,40],[68,47]];
  const cotton=[59,48];
  const plainColorPoints=[[35,39],[47,35],[58,30]];
  const seat=[72,37];
  const spot=()=>({x:47,y:32,rot:0,scale:1});
  const hanger=()=>({x:28,y:37,rot:0});
  const emptyTrace=()=>({stroke:0,node:0});
  const fresh=(type,colorPercent)=>({stage:'trim',blankType:type,motif:null,motifPos:spot(),trace:emptyTrace(),carveProgress:0,
    carvePass:0,depth:0,mount:hanger(),result:null,color:colorPercent,error:'',seen:[]});
  const clamp=(n,low,high)=>Math.max(low,Math.min(high,n));
  const plot=points=>points.map(p=>p.join(',')).join(' ');
  const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  function rotate([x,y],angle){
    const r=angle*Math.PI/180,c=Math.cos(r),s=Math.sin(r);
    return [x*c-y*s,x*s+y*c];
  }
  const place=([x,y],p)=>{
    const [a,b]=rotate([x*p.scale,y*p.scale],p.rot);
    return [a+p.x,b+p.y];
  };
  function inPolygon([x,y],points){
    return points.reduce((inside,[a,b],i)=>{
      const [c,d]=points[(i+1)%points.length];
      return (b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a?!inside:inside;
    },false);
  }
  const pointLine=(p,[a,b])=>{
    const dx=b[0]-a[0],dy=b[1]-a[1],length=dx*dx+dy*dy;
    const t=length?clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/length,0,1):0;
    return gap(p,[a[0]+dx*t,a[1]+dy*t]);
  };
  const ellipse=(cx,cy,rx,ry)=>Array.from({length:17},(_,i)=>[cx+rx*Math.cos(i*Math.PI/8),cy+ry*Math.sin(i*Math.PI/8)]);
  function samples(path,spacing=2){
    return path.slice(1).reduce((all,b,i)=>{
      const a=path[i],n=Math.max(1,Math.ceil(gap(a,b)/spacing));
      for(let k=1;k<=n;k++)all.push(a.map((v,j)=>v+(b[j]-v)*k/n));
      return all;
    },[path[0]]);
  }
  function checkDesign(s){
    const surface=s.blankType==='beadPendant'?pendant:plaque;
    const lines=motifs[s.motif].lines.map(line=>line.map(p=>place(p,s.motifPos)));
    const points=lines.flatMap(line=>samples(line));
    const problems=p=>({outside:!inPolygon(p,surface),
      crack:crack.slice(1).some((q,i)=>pointLine(p,[crack[i],q])<2.2),cotton:gap(p,cotton)<4.1});
    const fault=points.map(problems);
    const outside=fault.some(p=>p.outside),split=fault.some(p=>p.crack),white=fault.some(p=>p.cotton);
    let markers,message,ideal;
    if(s.motif==='bats'){
      const heart=[s.motifPos.x,s.motifPos.y],colored=inPolygon(heart,color);
      const bats=lines.slice(1).map(line=>samples(line).every(point=>!Object.values(problems(point)).some(Boolean)));
      const count=bats.filter(Boolean).length;
      markers=[{point:heart,hit:colored},...lines.slice(1).map((line,i)=>({point:line[2],hit:bats[i]}))];
      ideal=colored&&count===5;
      message=`寿心${colored?'已入色':'待入色'} · 五蝠可辨 ${count}/5`;
    }else{
      const landscape=s.motif==='hills';
      markers=(landscape?lines[0]:plainColorPoints).map(point=>({point,hit:inPolygon(point,landscape?color:lines[0].slice(0,-1))}));
      const count=markers.filter(item=>item.hit).length,target=landscape?3:2;
      ideal=count>=target;
      message=`${landscape?'山脊入色':'素面留色'} ${count}/${markers.length} · 目标 ${target} 处`;
    }
    return {outside,crack:split,cotton:white,culture:{met:!outside&&!split&&!white&&ideal,markers,message}};
  }
  function shapingPaths(s){
    if(s.blankType==='braceletCore')return [ellipse(50,35,28,24),ellipse(50,35,16,13),[[69,51],[74,54],[78,53]]];
    if(s.blankType==='beadPendant')return [outline,[[72,54],[76,55],[78,53]]];
    return [outline,[[72,54],[76,55],[78,53]]];
  }
  function workPaths(s){
    if(s.stage==='trim')return shapingPaths(s);
    if(s.stage==='carve'){
      const lines=s.carvePass===0?[ellipse(0,0,13,10)]:motifs[s.motif].lines;
      return lines.map(line=>line.map(p=>place(p,s.motifPos)));
    }
    return [];
  }
  function pieceShape(type,stage){
    if(stage==='trim'&&type==='braceletCore'){
      return '<ellipse class="craft-stone" cx="50" cy="35" rx="30" ry="26"/><ellipse class="craft-hole" cx="50" cy="35" rx="14.4" ry="11.5"/>';
    }
    const shape=stage==='trim'?outline:type==='beadPendant'?pendant:plaque;
    return '<polygon class="craft-stone" points="'+plot(shape)+'"/>';
  }
  const 寿纹=({x,y,rot,scale})=>`<text class="craft-shou" transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})" y=".33em" text-anchor="middle">寿</text>`;
  // Register image and SVG using the existing game coordinates.
  const benchViews={
    braceletCore:{trim:'translate(-13.7 -8.6) scale(1.04 1.24)',detail:'translate(-6.9 0) scale(1.14 1)'},
    plaque:{trim:'translate(-4.3 -2.5) scale(1.07 1.06)',detail:'translate(-11 -14.6) scale(1.25 1.38)'},
    beadPendant:{trim:'translate(-10.3 -10.1) scale(.9 1.25)'}
  };
  const mini=step=>`<svg class="craft-mini" viewBox="0 0 72 48" aria-hidden="true">${step.diagram}</svg>`;
  const title='<h1 id="craft-title" tabindex="-1">第三幕 · 成器</h1>';
  function controls(s){
    if(s.stage==='trim')return '<button data-story-progress id="craft-finish-trim">完成修形</button>';
    if(s.stage==='design')return `<div class="craft-choices">${Object.entries(motifs).map(([id,m])=>`<button data-motif="${id}" aria-pressed="${s.motif===id}">${m.name}</button>`).join('')}</div>
      <div class="craft-choices"><button data-adjust="left">左转</button><button data-adjust="right">右转</button><button data-adjust="minus">缩小</button><button data-adjust="plus">放大</button><button id="craft-reference" aria-pressed="false">按住看参考点</button><button data-story-progress id="craft-design-lock">定稿</button></div>`;
    if(s.stage==='carve')return `<p>当前：${s.carvePass?'细雕 · 玉刀':'粗雕 · 砣机'}</p>
      <div class="craft-choices"><button data-depth="-1">浅一点</button><button data-depth="1">深一点</button><button data-story-progress id="craft-next-pass">${s.carvePass?'完成雕刻':'换细雕工具'}</button></div>`;
    return `<div class="craft-choices"><button data-turn="-15">左转</button><button data-turn="15">右转</button><button data-story-progress id="craft-mount-lock">固定成品</button></div>`;
  }
  function mountShape(type,motif){
    const detail=linesArt(motifs[motif].lines.map(line=>line.map(([x,y])=>[x*.55,y*.55])),'craft-motif-line');
    if(type==='braceletCore')return '<path class="craft-stone" fill-rule="evenodd" d="M-15 0a11 11 0 1 0 22 0a11 11 0 1 0-22 0M-11 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0"/><g transform="translate(13 4) scale(.55)"><rect class="craft-stone" x="-9" y="-11" width="18" height="22" rx="3"/>'+detail+'</g>';
    if(type==='beadPendant'){
      const beads=Array.from({length:9},(_,i)=>rotate([0,-9],i*40)).map(([x,y])=>`<circle class="craft-bead" cx="${x}" cy="${y-2}" r="2.4"/>`).join('');
      return beads+'<g transform="translate(0 11) scale(.55)"><rect class="craft-stone" x="-8" y="-9" width="16" height="18" rx="4"/>'+detail+'</g>';
    }
    return '<rect class="craft-stone" x="-10" y="-11" width="20" height="22" rx="4"/>'+detail;
  }
  function workSvg(){
    return `<svg class="craft-surface" viewBox="0 0 100 70" tabindex="0" aria-label="第三幕工作台。可以拖动操作；描线时按回车逐点前进，摆放时用方向键移动。">
      <g class="craft-drawing"></g></svg>`;
  }
  const linesArt=(lines,kind)=>lines.map(line=>`<polyline class="${kind}" points="${plot(line)}"/>`).join('');

  app.acts.act3={evaluateDesign:checkDesign,mount(root){
    const state=app.state,second=state.act2;
    const type=blankTypes[second?.template];
    if(!type){
      root.innerHTML=title+'<p>先在第二幕完成取件，再把粗坯带来。</p><button id="craft-back">回第二幕</button>';
      app.bind(root,'#craft-back',()=>app.go('act2'));
      return;
    }
    const s=state.act3??=fresh(type,second.result1?.color??second.result?.color??blanks[type].color);
    const blank=blanks[s.blankType],step=steps[s.stage],stage=s.stage;
    const redraw=(focus='#craft-title')=>{app.save();app.show('act3',focus);};
    const go=(next,from)=>app.transition('ink',()=>{
      s.stage=next;s.trace=emptyTrace();s.error='';redraw();
    },{from,duration:350});
    const first=!s.seen.includes(stage);
    if(first){s.seen.push(stage);app.save();}
    root.innerHTML=`<section class="craft-act"><div class="craft-top">
      <button id="craft-home">玉身</button><span>第 ${stages.indexOf(stage)+1} / 6 段 · ${step.title}</span><button id="craft-cheat">外行小抄</button>
      <button id="craft-terms">术语</button><button id="craft-ledger">玉谱</button></div>
      <div class="craft-content">${title}<h2>${step.title}</h2><p class="craft-goal">${step.goal}</p><div class="craft-content-body"></div></div></section>`;
    const content=root.querySelector('.craft-content-body');
    app.bind(root,'#craft-home',()=>document.querySelector('#home-link').click());
    app.bind(root,'#craft-ledger',()=>document.querySelector('#ledger').click());
    app.bind(root,'#craft-terms',app.showTerms);
    app.bind(root,'#craft-cheat',()=>app.modal('外行小抄',`<div class="craft-cheat"><p>制作中叫“坯”或“玉件”，做完以后叫“成品”。成品上留下的裂叫“裂纹”。</p>${stages.slice(0,5).map(id=>{
      const item=steps[id];return '<section><h3>'+item.term+'</h3>'+mini(item)+'<p>'+item.help+'</p></section>';
    }).join('')}</div>`));
    if(stage==='result'){
      const result=s.result,motif=motifs[result?.motif];
      const art=finishedArt(blank,result?.motif);
      content.innerHTML=`<section class="craft-result">
        ${art?app.art(art,'craft-result-art',true):''}
        <p class="craft-art-unavailable" role="status">对应的成品图未载入。</p>
        ${art?`<dl><div><dt>器型</dt><dd>${blank.name}</dd></div><div><dt>纹样</dt><dd>${motif.name}</dd></div>
        <div><dt>工艺</dt><dd>${result.finish}</dd></div><div><dt>落色</dt><dd>${s.color}%</dd></div>
        <div><dt>构图</dt><dd>${result.cultureMet?'达到题材目标':'普通工艺'}${result.cultureNote?' · '+app.escape(result.cultureNote):''}</dd></div>
        <div><dt>成品尺寸</dt><dd>${blank.size}（教学示意）</dd></div></dl>`:''}</section>
        ${app.master(step.master,'reflect')}
        <div class="craft-choices"><button id="craft-restart">换一种器型重做</button><button id="craft-next">进入第四幕 · 入世</button></div>`;
      app.bind(root,'#craft-restart',()=>{
        delete state.act3;
        Object.assign(second,{stage:'select',template:null,pos:{x:30,y:35,rot:0},phase:'place',cut1:{a:null,b:null},cut2:{a:null,b:null},result1:null,result2:null});
        app.go('act2');
      });
      app.bind(root,'#craft-next',()=>app.go('act4'));
      return;
    }

    if(stage==='polish'){
      app.mountPolish(content,s,redraw,button=>go('mount',button));
      return;
    }
    const traceStage=['trim','carve'].includes(stage);
    const crackTipStroke=stage==='trim'?shapingPaths(s).length-1:-1;
    const stageArt=(stage==='mount'&&finishedArt(blank,s.motif))||blank.art;
    content.innerHTML=`<div class="craft-layout"><section class="craft-work">
      <div class="craft-bench ${first?'craft-first':''}" data-blank="${blank.artKey}" data-stage="${stage}">
        ${stage==='mount'?'':app.art(stageArt,'craft-stage-art',true)}${workSvg()}</div>
      <div class="craft-status" aria-live="polite"></div><div class="craft-tip ${stage==='carve'?'craft-carve-tip':''}" role="status"></div>
      <div class="craft-controls">${controls(s)}</div>
      <div class="craft-failure" ${s.error?'':'hidden'}><p role="alert">${s.error}</p><button id="craft-rewind">退回${s.trace.stroke===crackTipStroke?'裂尖开始':stage==='trim'?'修形':step.title}前</button></div>
    </section><aside class="craft-notes">${app.master(stage==='design'&&s.motif?({
      bats:'先让寿字入色。五只蝠的线条都要留在料面，避开裂和白棉。',
      hills:'顺着天然绿带摆主山脊，让至少三处参考点入色。浅色处可以留作远景。',
      plain:'素面只修边。摆好边线，让里面保住至少两个天然色点。'
    })[s.motif]:step.master)}${stage==='mount'?`<figure class="craft-mount-reference">
        ${app.art(stageArt,'craft-mount-reference-image',true)}<figcaption>成品正面参考</figcaption></figure>`:''}<p>${stage==='trim'?'先沿轮廓磨掉锯痕，最后处理右下裂尖。':blank.detail}</p><small>做到一半叫“坯”，做完以后叫“成品”。</small>
        </aside></div>`;
    const svg=root.querySelector('.craft-surface'),drawing=svg.querySelector('.craft-drawing');
    const view=benchViews[s.blankType][stage==='trim'?'trim':'detail'];
    if(view&&stage!=='mount')drawing.setAttribute('transform',view);
    const status=root.querySelector('.craft-status'),tip=root.querySelector('.craft-tip');
    let showReference=false;
    const panel=root.querySelector('.craft-controls');
    let routes=[],drag=null,lastStroke=s.trace.stroke,mountSettling=false;
    const tell=message=>{tip.textContent=message;};
    function fail(message){
      s.error=message;
      redraw('#craft-rewind');
    }
    function resetStage(){
      s.error='';
      s.trace=s.trace.stroke===crackTipStroke?{stroke:crackTipStroke,node:0}:emptyTrace();
      if(stage==='design'){s.motif=null;s.motifPos=spot();}
      if(stage==='carve'){s.carvePass=0;s.carveProgress=0;s.depth=0;}
      if(stage==='mount')s.mount=hanger();
      redraw();
    }
    function showCrackTipDirection(route){
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const [x,y]=route[0],view=drawing.getAttribute('transform')??'';
      const path='M'+route.map(point=>point.join(' ')).join('L');
      svg.insertAdjacentHTML('beforeend',`<g class="craft-crack-demo" transform="${view}" aria-hidden="true">
        <circle class="craft-crack-pulse" cx="${x}" cy="${y}" r="3.1"/>
        <circle class="craft-crack-traveler" r="1.65">
          <animateMotion path="${path}" begin="indefinite" dur="380ms" calcMode="paced"/>
        </circle></g>`);
      const demo=svg.lastElementChild;
      demo.querySelector('animateMotion').beginElement();
      setTimeout(()=>demo.remove(),380);
    }
    function drawTrace(route){
      const progress=s.trace;
      const previous=routes.slice(0,progress.stroke);
      const current=route?.slice(0,progress.node)??[];
      const goal=route?.[progress.node];
      const atCrackTip=progress.stroke===crackTipStroke;
      const next=route?.[progress.node+1];
      const direction=stage==='carve'&&next&&goal
        ? `<path class="craft-direction" d="M4 -1.15L6 0L4 1.15" transform="translate(${goal.join(' ')})
            rotate(${Math.atan2(next[1]-goal[1],next[0]-goal[0])*180/Math.PI})"/>`:'';
      const shaped=crackTipStroke>=0&&progress.stroke>=crackTipStroke;
      return (shaped?linesArt(previous.slice(0,crackTipStroke),'craft-finished-outline')+
        linesArt([routes[crackTipStroke]],'craft-crack-tip')
        :linesArt(routes,'craft-target-line')+linesArt(previous,'craft-trace-line'))+
        linesArt([current],'craft-trace-line')+
        (goal?`<circle class="craft-next-point ${atCrackTip?'craft-crack-start':''}" cx="${goal[0]}" cy="${goal[1]}" r="2.4"/>`:'')+direction;
    }
    function draw(){
      panel.hidden=Boolean(s.error);
      if(stage==='mount'){
        const p=s.mount,stand=blank.mount==='座';
        const offset=gap([p.x,p.y],seat),aligned=offset<=6,facing=p.rot<=30||p.rot>=330;
        const [x,y]=seat;
        drawing.innerHTML=`<g class="craft-mount-fixture ${aligned?'craft-mount-near':''}">
          <text class="craft-mount-label" x="26" y="15">手里的玉件</text>
          <text class="craft-mount-label" x="${x}" y="15">${stand?'座槽':'穿绳口'}</text>
          ${stand?`<path class="craft-stand-body" d="M54 52H90L85 46H59Z"/>
            <path class="craft-stand-slot" d="M61 47Q72 50 83 47"/>`:
            `<path class="craft-cord" d="M66 18Q64 26 70 28M78 18Q81 25 74 28"/>
            <circle class="craft-cord-eye" cx="72" cy="26" r="2.5"/>`}
          <circle class="craft-seat-target" cx="${x}" cy="${y}" r="8"/>
          <path class="craft-mount-facing" d="M69 57l3-3l3 3m-3-3v6"/>
          <text class="craft-mount-label" x="${x}" y="66">正面朝上</text>
        </g>
        <g class="craft-mount-shift"><g class="craft-mount-piece" data-drag-piece
          transform="translate(${p.x} ${p.y}) rotate(${p.rot})">
          <rect x="-16" y="-15" width="33" height="31" fill="transparent"/>
          ${mountShape(s.blankType,s.motif)}
          <path class="craft-piece-facing" d="M-2 -16l2-2l2 2"/>
        </g></g>`;
        status.textContent=(stand?'底座':'绳扣')+' · '+(aligned?'位置已对齐':'拖向金色落点')+
          ' · 朝向 '+p.rot+'°'+(facing?'（正面已对齐）':'（转到箭头同向）');
        return;
      }
      const hasDesign=stage==='design'&&s.motif;
      const damaged=stage==='trim'&&Boolean(s.error);
      const base=pieceShape(s.blankType,stage);
      svg.classList.toggle('craft-damaged',damaged);
      drawing.innerHTML=base+
        (stage==='trim'?(s.trace.stroke<shapingPaths(s).length?'<path d="M73 48L76 50L75 52L78 54" class="craft-crack"/>':'')+
          (damaged?'<path class="craft-chip" d="M75 40L69 47L76 52L81 45Z"/><path class="craft-chip" d="M83 47L89 49L84 52Z"/>':''):
          `<polygon class="craft-band" points="${plot(color)}"/><polyline class="craft-crack" points="${plot(crack)}"/><circle class="craft-cotton-guide" cx="59" cy="48" r="4.1"/>`);
      if(stage==='design'){
        if(!hasDesign){status.textContent='先选一个纹样，再把主纹放在绿色上。';return;}
        const choice=checkDesign(s);
        const lines=motifs[s.motif].lines.map(line=>line.map(p=>place(p,s.motifPos)));
        drawing.innerHTML+=`<g data-drag-piece class="${choice.crack||choice.cotton||choice.outside?'craft-danger':choice.culture.met?'craft-match':''}">
          <circle class="craft-motif-grip" cx="${s.motifPos.x}" cy="${s.motifPos.y}" r="${15*s.motifPos.scale}"/>
          ${linesArt(lines,'craft-motif-line')}${s.motif==='bats'?寿纹(s.motifPos):''}</g>`;
        if(showReference)drawing.insertAdjacentHTML('beforeend',`<g class="craft-reference-points">${choice.culture.markers.map(({point:[x,y],hit})=>`<circle data-hit="${hit}" cx="${x}" cy="${y}" r="1.55"/>`).join('')}</g>`);
        const fault=choice.outside?'纹样超出了坯料，移回料面。':choice.crack?'纹样压在裂上。':choice.cotton?'纹样压在白棉上。':'可定稿。';
        const message=fault+' '+choice.culture.message+(choice.culture.met?' · 达到题材目标。':'。');
        if(status.textContent!==message)status.textContent=message;
        const submit=root.querySelector('#craft-design-lock');
        submit.disabled=choice.outside;
        submit.textContent=choice.crack||choice.cotton?'检查摆样':choice.culture.met?'确认定稿':'按普通工艺定稿';
        return;
      }
      if(stage==='carve'&&s.motif==='bats')drawing.innerHTML+=寿纹(s.motifPos);
      routes=workPaths(s).map(path=>samples(path));
      const route=routes[s.trace.stroke];
      drawing.innerHTML+=drawTrace(route);
      if(route&&s.trace.stroke===crackTipStroke&&lastStroke!==crackTipStroke)showCrackTipDirection(route);
      lastStroke=s.trace.stroke;
      const toolPoint=drag?.point??route?.[s.trace.node];
      if(toolPoint){
        const [x,y]=toolPoint;
        drawing.innerHTML+=`<g class="craft-tool ${drag?'':'craft-tool-ready'}" transform="translate(${x} ${y})">${stage==='carve'?'<path d="M2 2l6 6"/><circle r="1.25"/>':'<circle r="3.2"/><path d="M2 2l5 5"/>'}</g>`;
      }
      if(stage==='trim')status.textContent=!route?'轮廓和裂尖已修净。':s.trace.stroke===crackTipStroke?'松手，再从右下金点贴着亮线横磨一下。':'从金点出发，沿虚线拖砂轮。';
      if(stage==='carve'){
        const total=routes.reduce((sum,line)=>sum+line.length,0);
        const completed=routes.slice(0,s.trace.stroke).reduce((sum,line)=>sum+line.length,0)+s.trace.node;
        status.textContent=(s.carvePass?'细雕':'粗雕')+' '+Math.round(100*completed/total)+'% · 深度：'+(s.depth===2?'深':s.depth===1?'中':'浅');
        root.querySelector('#craft-next-pass').disabled=Boolean(route);
      }

    }
    draw();

    const pointer=event=>{
      const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(drawing.getScreenCTM().inverse());
      return [p.x,p.y];
    };
    const currentRoute=()=>routes[s.trace.stroke];
    function workPoint(point){
      const route=currentRoute();
      if(!route)return false;
      const progress=s.trace;
      const next=route[progress.node];
      if(gap(point,next)<=2.7){
        progress.node++;
        if(stage==='carve'){
          const prior=routes.slice(0,progress.stroke).reduce((sum,line)=>sum+line.length,0);
          const total=routes.reduce((sum,line)=>sum+line.length,0);
          s.carveProgress=(s.carvePass+(prior+progress.node)/total)/2;
        }
        if(progress.node===route.length){progress.stroke++;progress.node=0;}
        drag.drift=0;
      }else{
        const nearest=route.slice(1).reduce((best,q,i)=>Math.min(best,pointLine(point,[route[i],q])),Infinity);
        if(nearest>5.4){
          drag.drift++;
          if(drag.drift>=3&&stage==='carve'){
            drag.offPath=true;
            tell('走偏了。从现在的金点继续。');
            return false;
          }
          if(drag.drift>=3&&stage==='trim'&&inPolygon(point,outline)){fail(s.trace.stroke===crackTipStroke?'裂尖这一段磨过头了。退回裂尖开始前，从右下金点贴着亮线再磨一下。':'砂轮吃进了要留的玉料，磨过头了。退回这一段开始前，手放轻，沿亮线再磨一遍。');return false;}
        }else drag.drift=0;
      }
      return true;
    }
    function finishPointer(event){
      if(drag?.id!==event.pointerId)return;
      drag=null;
      app.save();
      if(svg.isConnected)draw();
    }
    svg.addEventListener('pointerdown',event=>{
      if(s.error||drag||mountSettling||event.button!==0)return;
      const point=pointer(event);
      if(traceStage){
        const target=currentRoute()?.[s.trace.node];
        if(!target)return;
        if(gap(point,target)>5){tell(stage==='carve'?'从现在的金点继续。':'把工具放到金色起点，再拖动。');return;}
        if(stage==='carve'&&s.depth===2){fail('刻得太深，刀尖刻穿了这一处。换浅一档重刻。');return;}
        svg.querySelector('.craft-crack-demo')?.remove();
        drag={id:event.pointerId,point,drift:0,trace:{...s.trace},progress:s.carveProgress};
        workPoint(point);
      }else{
        if(!event.target.closest('[data-drag-piece]'))return;
        const p=stage==='mount'?s.mount:s.motifPos;
        drag={id:event.pointerId,offset:[point[0]-p.x,point[1]-p.y],position:{...p}};
      }
      tell('');
      svg.setPointerCapture(event.pointerId);
      draw();
    });
    svg.addEventListener('pointermove',event=>{
      if(drag?.id!==event.pointerId)return;
      const point=pointer(event);
      if(traceStage){
        const before=drag.point,changed=s.trace.stroke;
        for(const p of samples([before,point],1.7).slice(1)){
          if(!workPoint(p))break;
          if(s.trace.stroke!==changed)break;
        }
        if(!svg.isConnected)return;
        drag.point=point;
        if(s.trace.stroke!==changed||drag.offPath){
          finishPointer(event);
          if(svg.isConnected&&svg.hasPointerCapture(event.pointerId))svg.releasePointerCapture(event.pointerId);
          return;
        }
      }else{
        const p=stage==='mount'?s.mount:s.motifPos;
        p.x=clamp(point[0]-drag.offset[0],0,100);
        p.y=clamp(point[1]-drag.offset[1],0,70);
      }
      draw();
    });
    svg.addEventListener('pointerup',finishPointer);
    svg.addEventListener('lostpointercapture',finishPointer);
    svg.addEventListener('pointercancel',finishPointer);
    app.interruptGesture=()=>{
      if(!drag)return;
      if(traceStage){s.trace=drag.trace;s.carveProgress=drag.progress;}
      else if(stage==='mount')s.mount=drag.position;
      else s.motifPos=drag.position;
      drag=null;
    };
    svg.addEventListener('keydown',event=>{
      if(s.error||mountSettling)return;
      if(traceStage){
        if(event.key!=='Enter'&&event.key!==' ')return;
        event.preventDefault();
        const point=currentRoute()?.[s.trace.node];
        if(!point)return;
        if(stage==='carve'&&s.depth===2){fail('刻得太深，刀尖刻穿了这一处。换浅一档重刻。');return;}
        drag={drift:0};
        workPoint(point);drag=null;app.save();
        if(svg.isConnected)draw();
        return;
      }
      const delta={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[event.key];
      if(!delta||!(stage==='mount'||s.motif))return;
      event.preventDefault();
      const p=stage==='mount'?s.mount:s.motifPos;
      p.x=clamp(p.x+delta[0],0,100);p.y=clamp(p.y+delta[1],0,70);
      app.save();draw();
    });

    app.bind(root,'#craft-rewind',()=>{
      app.syncStats(app.state).act3Rewinds++;
      resetStage();
    });
    app.bind(root,'#craft-finish-trim',button=>{
      if(currentRoute()){
        tell(s.trace.stroke===routes.length-1?'裂尖还在，后面会崩。把右下角这条短线磨完。':
          '轮廓上还留着锯痕。沿目标线磨完，再处理裂尖。');
        return;
      }
      go('design',button);
    });
    app.bind(root,'[data-motif]',button=>{
      s.motif=button.dataset.motif;
      app.unlock(s.motif==='bats'?'wufu':'peace');
      redraw('[data-motif="'+s.motif+'"]');
    });
    const reference=root.querySelector('#craft-reference');
    if(reference){
      reference.disabled=!s.motif;
      const reveal=visible=>{
        showReference=visible;
        reference.setAttribute('aria-pressed',String(visible));
        if(s.motif)draw();
      };
      reference.onpointerdown=event=>{if(event.button===0){reference.setPointerCapture(event.pointerId);reveal(true);}};
      reference.onpointerup=reference.onlostpointercapture=reference.onpointercancel=reference.onblur=()=>reveal(false);
      reference.onkeydown=event=>{if([' ','Enter'].includes(event.key)){event.preventDefault();reveal(true);}};
      reference.onkeyup=event=>{if([' ','Enter'].includes(event.key)){event.preventDefault();reveal(false);}};
      reference.onclick=event=>{if(event.detail===0)reveal(!showReference);};
    }
    app.bind(root,'[data-adjust]',button=>{
      if(!s.motif){tell('先选一个纹样，再调整。');return;}
      const p=s.motifPos,action=button.dataset.adjust;
      if(action==='left'||action==='right')p.rot=(p.rot+(action==='left'?345:15))%360;
      else p.scale=clamp(p.scale+(action==='minus'?-.1:.1),.55,1.35);
      app.save();draw();
    });
    app.bind(root,'#craft-design-lock',button=>{
      if(!s.motif){tell('先选一个纹样。');return;}
      const check=checkDesign(s);
      if(check.outside)return;
      if(check.crack||check.cotton){fail(check.crack?'纹样压在裂上，照着刻会崩。重新摆样，让纹样离开裂。':'纹样盖住了白棉，主纹会发糊。重新摆样，避开白棉。');return;}
      s.culture={met:check.culture.met,message:check.culture.message};
      s.jadeColor=check.culture.met&&s.motif!=='plain';
      app.unlock('design','color-carve');
      go('carve',button);
    });
    app.bind(root,'[data-depth]',button=>{
      s.depth=clamp(s.depth+Number(button.dataset.depth),0,2);
      app.save();draw();
    });
    app.bind(root,'#craft-next-pass',button=>{
      if(currentRoute())return;
      if(s.carvePass){go('polish',button);return;}
      s.carvePass=1;s.carveProgress=.5;s.trace=emptyTrace();s.depth=0;
      redraw();
    });
    app.bind(root,'[data-turn]',button=>{
      if(mountSettling)return;
      s.mount.rot=(s.mount.rot+Number(button.dataset.turn)+360)%360;
      app.save();draw();
    });
    app.bind(root,'#craft-mount-lock',button=>{
      if(mountSettling)return;
      const p=s.mount;
      if(gap([p.x,p.y],seat)>6){fail('重心偏了，玉件放不稳。重新找准金色落点。');return;}
      if(p.rot>30&&p.rot<330){fail('朝向偏了，'+(blank.mount==='绳'?'绳结会挡住纹样。':'座沿会遮住纹样。')+'转正再固定。');return;}
      s.result={motif:s.motif,cultureMet:Boolean(s.culture?.met),cultureNote:s.culture?.message,
        finish:s.motif==='plain'?'素面 · 温润抛光':s.jadeColor?'俏色'+motifs[s.motif].name:motifs[s.motif].name+' · 线刻'};
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){go('result',button);return;}
      mountSettling=true;drag=null;
      const stand=blank.mount==='座';
      const shift=drawing.querySelector('.craft-mount-shift');
      shift.style.setProperty('--mount-x',seat[0]-p.x+'px');
      shift.style.setProperty('--mount-y',seat[1]-p.y+'px');
      svg.classList.add(stand?'craft-mount-seating':'craft-mount-threading');
      if(!stand)drawing.insertAdjacentHTML('beforeend',`<path class="craft-cord-thread" pathLength="1"
        d="M78 18Q81 23 75 26L70 29Q68 31 72 32L74 30"/>`);
      button.disabled=true;
      status.textContent=stand?'玉件落入座槽。':'绳头穿过，绳结收紧。';
      setTimeout(()=>{if(svg.isConnected)go('result',button);},320);
    });
  }};
})();
