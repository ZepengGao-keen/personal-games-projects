(() => {
  const app=YuShen;
  const SLAB={
    outline:[[4,7],[18,3],[42,2],[70,4],[92,10],[97,24],[96,46],[88,60],[70,67],[46,68],[22,64],[7,54],[3,34]],
    color:[[7,46],[20,38],[38,30],[56,23],[72,18],[78,26],[62,33],[44,41],[26,50],[12,56]],
    vivid:[[30,42],[40,35],[50,31],[57,36],[48,44],[37,50]],
    cotton:[{x:46,y:46,r:4},{x:52,y:40,r:3}]
  };
  const templates={
    beads:{name:'珠串',level:'易',copy:'件小，最容易避开裂；但好色会被分到几颗珠子上。',margin:[1.5,8],colorMin:25,crackX:52,intact:'珠串完整，裂已避开。',leftover:'好色分到了几颗珠子上，剩料还能做小挂件。',sawn:'锯口切到珠串，几颗珠子崩了。',cracked:'裂穿过几颗珠子，珠串不完整。'},
    plaque:{name:'玉牌',level:'中',copy:'矩形，能绕开裂；比手镯取得的件小。',margin:[2,5],colorMin:40,crackX:56,intact:'牌面完整，裂在牌外。',leftover:'边角还能做珠子。',sawn:'锯口穿过牌面，玉牌断开了。',cracked:'裂穿过牌面，牌子保不住。'},
    bracelet:{name:'手镯',level:'难',copy:'要取完整一圈；裂一穿过就会崩，但价值最高。',margin:[2,4],colorMin:50,crackX:58,intact:'镯圈完整，裂被让到废料那一侧。',leftover:'镯心还能做一块牌子。',sawn:'锯口穿过镯圈，镯子崩了。',cracked:'裂穿过镯圈，镯子崩了。'}
  };
  const initialPos=id=>({x:30,y:id==='plaque'?26.5:35,rot:0});
  const emptyCut=()=>({a:null,b:null});
  const plot=points=>points.map(p=>p.join(',')).join(' ');
  const subtract=([x,y],[u,v])=>[x-u,y-v];
  const dot=([x,y],[u,v])=>x*u+y*v;
  const distance=(a,b)=>Math.hypot(...subtract(a,b));
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const segments=(points,closed=false)=>points.slice(1).map((end,i)=>[points[i],end]).concat(closed?[[points.at(-1),points[0]]]:[]);
  const edges=segments(SLAB.outline,true);
  const crackFor=id=>{
    const x=templates[id].crackX;
    return [[x,2+(x-42)/14],[x+3,18],[x+2,33],[x+5,48],[x+1,61]];
  };
  const cross=([x,y],[u,v])=>x*v-y*u;
  const closest=(p,a,b)=>{
    const d=subtract(b,a);
    if(!dot(d,d))return a;
    const t=clamp(dot(subtract(p,a),d)/dot(d,d),0,1);
    return [a[0]+t*d[0],a[1]+t*d[1]];
  };
  const pointGap=(p,[a,b])=>distance(p,closest(p,a,b));
  function segmentGap([a,b],[c,d]){
    const ab=subtract(b,a),cd=subtract(d,c),ac=subtract(c,a),den=cross(ab,cd);
    if(Math.abs(den)>1e-9){
      const t=cross(ac,cd)/den,u=cross(ac,ab)/den;
      if(t>=0&&t<=1&&u>=0&&u<=1)return 0;
    }
    return Math.min(pointGap(a,[c,d]),pointGap(b,[c,d]),pointGap(c,[a,b]),pointGap(d,[a,b]));
  }
  function snap(p,perimeter){
    return perimeter.map(edge=>closest(p,...edge)).reduce((best,q)=>distance(p,q)<distance(p,best)?q:best);
  }
  const beadCenters=[-7.5,0,7.5].flatMap(y=>[-7.5,0,7.5].map(x=>[x,y]));
  const corners=[[-17,-12],[17,-12],[17,12],[-17,12]];
  const rectEdges=segments(corners,true);
  const inRect=([x,y])=>Math.abs(x)<=17&&Math.abs(y)<=12;
  function rotate([x,y],degrees){
    const radians=degrees*Math.PI/180,s=Math.sin(radians),c=Math.cos(radians);
    return [x*c-y*s,x*s+y*c];
  }
  function world(local,{x,y,rot}){
    const [u,v]=rotate(local,rot);
    return [x+u,y+v];
  }
  const local=(point,{x,y,rot})=>rotate(subtract(point,[x,y]),-rot);
  function clearance(id,pos,segment){
    const line=segment.map(p=>local(p,pos));
    if(id==='beads')return Math.max(0,Math.min(...beadCenters.map(p=>pointGap(p,line)))-3.2);
    if(id==='bracelet'){
      const nearest=pointGap([0,0],line),farthest=Math.max(...line.map(p=>Math.hypot(...p)));
      return Math.max(0,nearest-22,14-farthest);
    }
    return line.some(inRect)?0:Math.min(...rectEdges.map(edge=>segmentGap(line,edge)));
  }
  function marginArt(s,[a,b],gap){
    const line=[a,b];
    let point=[s.pos.x,s.pos.y],end;
    if(s.template==='plaque'){
      const outline=corners.map(p=>world(p,s.pos));
      const pairs=outline.map(p=>[p,closest(p,a,b)]);
      for(const [c,d] of segments(outline,true)){
        pairs.push([closest(a,c,d),a],[closest(b,c,d),b]);
      }
      [point,end]=pairs.reduce((best,pair)=>distance(...pair)<distance(...best)?pair:best);
    }else{
      const centers=s.template==='beads'?beadCenters.map(p=>world(p,s.pos)):[point];
      const insideRing=s.template==='bracelet'&&Math.max(distance(point,a),distance(point,b))<14;
      if(insideRing)end=distance(point,a)>distance(point,b)?a:b;
      else{
        point=centers.reduce((best,p)=>pointGap(p,line)<pointGap(best,line)?p:best);
        end=closest(point,a,b);
      }
      const radius=s.template==='beads'?3.2:insideRing?14:22;
      const length=distance(point,end);
      if(length)point=point.map((v,i)=>v+(end[i]-v)*radius/length);
    }
    if(!gap)point=end;
    const x=clamp((point[0]+end[0])/2,13,87);
    const y=clamp((point[1]+end[1])/2,9,66);
    return `<g class="cut-margin-annotation" aria-hidden="true">
      <defs><marker id="cut-margin-arrow" viewBox="0 0 4 4" refX="3.8" refY="2"
        markerWidth="2.5" markerHeight="2.5" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
        <path d="M0 0L4 2L0 4Z"/></marker></defs>
      ${gap?`<line x1="${point[0]}" y1="${point[1]}" x2="${end[0]}" y2="${end[1]}"
        marker-start="url(#cut-margin-arrow)" marker-end="url(#cut-margin-arrow)"/>`:''}
      <rect x="${x-12}" y="${y-8}" width="24" height="5.5" rx="1"/>
      <text x="${x}" y="${y-4.2}">余量 ${gap.toFixed(1)}</text></g>`;
  }
  function partition(points,a,b){
    const direction=subtract(b,a);
    const side=p=>cross(direction,subtract(p,a));
    return [1,-1].map(sign=>segments(points,true).flatMap(([p,q])=>{
      const u=side(p)*sign,v=side(q)*sign;
      const kept=u>=0?[p]:[];
      if((u>0&&v<0)||(u<0&&v>0)){
        kept.push(p.map((value,i)=>value+(q[i]-value)*u/(u-v)));
      }
      return kept;
    }));
  }
  function retainedArea(s,cut=s.cut1,outline=SLAB.outline){
    const {a,b}=cut;
    const halves=partition(outline,a,b);
    const direction=subtract(b,a);
    const side=p=>cross(direction,subtract(p,a));
    const locations=s.template==='beads'?beadCenters.map(p=>world(p,s.pos)):[[s.pos.x,s.pos.y]];
    if(locations.some(p=>side(p)<0)&&locations.some(p=>side(p)>0)){
      return {outline,waste:[]};
    }
    const index=side(locations[0])>=0?0:1;
    return {outline:halves[index],waste:halves[1-index],index};
  }
  function containsCircle(point,r){
    return edges.every(([a,b])=>{
      const edge=subtract(b,a);
      return cross(edge,subtract(point,a))>=r*Math.hypot(...edge)-1e-7;
    });
  }
  function firstCutGuide(s){
    const crack=crackFor(s.template);
    const left=Math.min(...crack.map(([x])=>x));
    const cuts=[];
    for(let x=Math.ceil(s.pos.x+1);x<left;x++){
      const ends=edges.flatMap(([[ax,ay],[bx,by]])=>
        x>=Math.min(ax,bx)&&x<Math.max(ax,bx)?[[x,ay+(by-ay)*(x-ax)/(bx-ax)]]:[]);
      if(ends.length===2&&clearance(s.template,s.pos,ends)>1)cuts.push(ends);
    }
    const ghost=cuts[Math.floor(cuts.length/2)];
    const waste=[...crack,[crack.at(-1)[0],70],[100,70],[100,0],[crack[0][0],0]];
    return `<g class="cut-first-guide" clip-path="url(#cut-slab-clip)" aria-hidden="true">
      <defs><pattern id="guide-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
        <path class="guide-hatch" d="M0 0V4"/></pattern></defs>
      <polygon class="guide-waste" points="${plot(waste)}"/>
      <polygon fill="url(#guide-hatch)" points="${plot(waste)}"/>
      ${ghost?`<rect class="guide-lane" x="${cuts[0][0][0]-.5}" y="0" width="${cuts.length}" height="70"/>`:''}
      <polyline class="guide-crack" points="${plot(crack)}"/>
    </g>
    ${ghost?`<g class="guide-sample" aria-hidden="true"><polyline class="guide-ghost" points="${plot(ghost)}"/>
      ${ghost.map(([x,y])=>`<circle class="guide-end" cx="${x}" cy="${y}" r="2"/>`).join('')}</g>`:''}`;
  }
  function check(s){
    const {template:id,pos,cut1:{a,b}}=s, line=a&&b?[a,b]:null;
    const insideSlab=id==='bracelet'?containsCircle([pos.x,pos.y],22):
      id==='beads'?beadCenters.every(p=>containsCircle(world(p,pos),3.2)):
      corners.every(p=>containsCircle(world(p,pos),0));
    const cracks=segments(crackFor(id));
    const crackInPiece=cracks.some(segment=>clearance(id,pos,segment)<=1e-7);
    const lineHitsTemplate=Boolean(line&&clearance(id,pos,line)<=.75);
    const lineHitsCrack=Boolean(line&&cracks.some(segment=>segmentGap(line,segment)<1e-7));
    const crackRetained=Boolean(line&&!lineHitsCrack&&
      cross(subtract(b,a),subtract([pos.x,pos.y],a))*cross(subtract(b,a),subtract(cracks[0][0],a))>0);
    return {insideSlab,crackInPiece,lineHitsTemplate,lineHitsCrack,crackRetained};
  }
  const circlePath=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
  const shapePath=id=>id==='beads'?beadCenters.map(([x,y])=>circlePath(x,y,3.2)).join(''):
    id==='plaque'?'M-17 -12H17V12H-17Z':circlePath(0,0,22)+circlePath(0,0,14);
  const shape=id=>`<path fill-rule="evenodd" d="${shapePath(id)}"/>`;
  const transform=({x,y,rot})=>`translate(${x} ${y}) rotate(${rot})`;
  function inheritedMarks(g){
    const line=g?.crackMark?.length>=2
      ? `<polyline class="cut-wax-line ${g.marksOk===false?'cut-off-crack':''}" points="${plot(g.crackMark.map(({x,y})=>[x,y*.7]))}"/>`:'';
    const color=g?.colorMark;
    return line+(color?`<g class="cut-wax-color" transform="translate(${color.x} ${color.y*.7})"><circle r="3.1"/><text y=".34em">色</text></g>`:'');
  }
  function crackArt(crack){
    return segments(crack).map(([a,b])=>{
      const [dx,dy]=subtract(b,a);
      return `<image href="assets/art/b2/slab-crack.jpg" x="-.9" y="-2.8" width="${distance(a,b)+1.8}" height="5.6"
        preserveAspectRatio="none" transform="translate(${a.join(' ')}) rotate(${Math.atan2(dy,dx)*180/Math.PI})"/>`;
    }).join('');
  }
  function slabArt(g,trimming,id){
    const crack=crackFor(id);
    const texture=trimming
      ? '<image href="assets/art/b2/cut-face-clean.jpg" x="-37" y="-13" width="182" height="102" preserveAspectRatio="none"/>'
      : '<image href="assets/art/b2/slab-surface.jpg" width="100" height="70" preserveAspectRatio="xMidYMid slice"/>';
    return `<svg class="cut-slab" viewBox="-3 -4 106 78" aria-label="料面：斜绿色带、边裂和两团白棉">
      <defs>
        <clipPath id="cut-slab-clip"><polygon points="${plot(SLAB.outline)}"/></clipPath>
        <clipPath id="cut-band-clip"><polygon points="${plot(SLAB.color)}"/></clipPath>
        <filter id="cut-band-feather" x="-10%" y="-15%" width="120%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency=".53" numOctaves="2" seed="8" result="grain"/>
          <feDisplacementMap in="SourceGraphic" in2="grain" scale="1.7" xChannelSelector="R" yChannelSelector="G"/>
          <feGaussianBlur stdDeviation=".55"/>
        </filter>
        <mask id="cut-band-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="70">
          <g filter="url(#cut-band-feather)" fill="#fff">
            <polygon points="${plot(SLAB.color)}" opacity=".7"/>
            <polygon points="${plot(SLAB.vivid)}"/>
          </g>
        </mask>
        <mask id="cut-crack-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="70">
          <polyline points="${plot(crack)}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        </mask>
        <radialGradient id="cut-cotton"><stop stop-color="#f6efd6" stop-opacity=".95"/><stop offset=".65" stop-color="#eae9d1" stop-opacity=".68"/><stop offset="1" stop-color="#eae9d1" stop-opacity="0"/></radialGradient>
        <clipPath id="cut-template-clip" clipPathUnits="userSpaceOnUse"><path id="cut-template-mask" clip-rule="evenodd"/></clipPath>
        <g id="cut-material">
          <g clip-path="url(#cut-slab-clip)">${texture}</g>
          <polygon points="${plot(SLAB.outline)}" class="cut-outline"/>
          <g mask="url(#cut-band-mask)">
            <image href="assets/art/b2/slab-band.jpg" width="100" height="70" preserveAspectRatio="xMidYMid slice" class="cut-band-texture"/>
          </g>
          ${SLAB.cotton.map(({x,y,r})=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#cut-cotton)"/>`).join('')}
          <g class="cut-crack-texture" mask="url(#cut-crack-mask)">${crackArt(crack)}</g>
          ${inheritedMarks(g)}
        </g>
        <clipPath id="cut-half-a"><polygon/></clipPath><clipPath id="cut-half-b"><polygon/></clipPath>
      </defs>
      <use href="#cut-material" class="cut-base"/>
      <g class="cut-halves"><g clip-path="url(#cut-half-a)"><use href="#cut-material"/></g><g clip-path="url(#cut-half-b)"><use href="#cut-material"/></g></g>
      <g class="cut-overlays"></g>
    </svg>`;
  }
  const sharedButtons='<button id="cut-cheat">外行小抄</button><button id="cut-terms">术语</button><button id="cut-ledger">玉谱</button><button id="cut-knowledge">知识卡</button>';
  function card([id,item]){
    return `<article class="cut-card">${app.art('choice-'+id+'.jpg','cut-choice-art',true)}<div><h2>${item.name} <small>· ${item.level}</small></h2><p>${item.copy}</p><p class="cut-requirement">余量 ${item.margin.join("–")} · 落色 ≥ ${item.colorMin}%</p><button data-story-progress data-cut-selection data-choose="${id}" aria-label="先做这一件：${item.name}">${item.name} · ${item.level}</button></div></article>`;
  }
  function insideBand([x,y]){
    return SLAB.color.reduce((inside,[a,b],i)=>{
      const [c,d]=SLAB.color[(i+1)%SLAB.color.length];
      return (b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a?!inside:inside;
    },false);
  }
  // Measure jade material area only, excluding the ring hole and the gaps between beads.
  const colorSamples=Object.fromEntries(Object.keys(templates).map(id=>{
    const points=[];
    for(let y=-22;y<=22;y+=.5)for(let x=-22;x<=22;x+=.5){
      const r=x*x+y*y;
      const covered=id==='bracelet'?r>=196&&r<=484:id==='plaque'?inRect([x,y]):
        beadCenters.some(([a,b])=>(x-a)**2+(y-b)**2<=3.2**2);
      if(covered)points.push([x,y]);
    }
    return [id,points];
  }));
  function colorPercent({template,pos}){
    const points=colorSamples[template];
    const colored=points.filter(point=>insideBand(world(point,pos))).length;
    return Math.min(100,Math.round(100*colored/(.6*points.length)));
  }
  function outcome(s){
    const {insideSlab,crackInPiece,lineHitsTemplate,lineHitsCrack}=check(s);
    const item=templates[s.template],intact=insideSlab&&!lineHitsTemplate&&!crackInPiece;
    return {intact,crackInPiece,lineHitsTemplate,wasteChipped:intact&&lineHitsCrack,color:intact?colorPercent(s):null,leftover:intact?item.leftover:'碎料要重新整理。'};
  }
  const lessons=[
    {title:'色带是什么',text:'石头内部的一条绿色带。模版盖住绿色，成品才带色。这块料的色带从左下斜到右上。',
      art:'<rect x="8" y="8" width="104" height="38" rx="6" fill="#c0c0a0"/><path d="M11 34L103 12l8 11-93 20Z" fill="#428053"/><rect x="42" y="20" width="31" height="15" fill="none" stroke="#ffe8a8" stroke-width="2"/>'},
    {title:'锯口是什么',text:'锯片走的那条直线。先在料边点两处，两点连成线。线穿过主件，会切坏；贴得太近，也会崩边。',
      art:'<rect x="8" y="8" width="104" height="38" rx="6" fill="#adb398"/><path d="M8 37L112 16" stroke="#675139" stroke-width="3" stroke-dasharray="4 2"/><circle cx="8" cy="37" r="4" fill="#f4d17c"/><circle cx="112" cy="16" r="4" fill="#f4d17c"/>'}
  ];
  const lessonBody=item=>`<svg viewBox="0 0 120 54" aria-hidden="true">${item.art}</svg><p>${item.text}</p>`;
  function trimGuide(s,outline){
    const [min,max]=templates[s.template].margin,mid=(min+max)/2;
    let best=null,score=Infinity;
    for(const slope of [0,-.25,.25,-.5,.5,-1,1]){
      for(let x=4;x<97;x+=.5){
        const side=([u,v])=>u-x-(v-35)*slope;
        const ends=segments(outline,true).flatMap(([a,b])=>{
          const u=side(a),v=side(b);
          return u*v<0?[a.map((value,i)=>value+(b[i]-value)*u/(u-v))]:[];
        });
        if(ends.length!==2)continue;
        const gap=clearance(s.template,s.pos,ends);
        if(gap<min||gap>max)continue;
        const rank=Math.abs(gap-mid)+Math.abs(slope)*3+(side([s.pos.x,s.pos.y])>0?12:0);
        if(rank<score){best=ends;score=rank;}
      }
    }
    if(!best)return '';
    const [[x,y],[u,v]]=best;
    return `<g class="cut-trim-ghost" aria-hidden="true"><line x1="${x}" y1="${y}" x2="${u}" y2="${v}"/>
      <circle cx="${x}" cy="${y}" r="2.25"/><circle cx="${u}" cy="${v}" r="2.25"/>
      <text x="${(x+u)/2-1}" y="${(y+v)/2+7}" text-anchor="end">第二刀</text></g>`;
  }
  function trimOutcome(s){
    const {a,b}=s.cut2;
    const gap=clearance(s.template,s.pos,[a,b]);
    const [min,max]=templates[s.template].margin;
    const kind=gap<=1e-7?'hit':gap<min-1e-7?'close':gap>max+1e-7?'wide':'clean';
    return {kind,gap,intact:kind==='clean',grade:kind==='clean'?(s.result1.color>=templates[s.template].colorMin?'formed':'reserved'):'broken'};
  }
  function migrate(s){
    if(!s.cut1){
      s.cut1=s.cut??emptyCut();s.cut2=emptyCut();s.result1=s.result??null;s.result2=null;
      delete s.cut;delete s.result;
      if(s.stage==='result'&&s.result1?.intact)s.stage='split';
    }
    return s;
  }
  app.acts.act2={marginGuide:id=>`${templates[id].name}留 ${templates[id].margin.join('–')} 个单位，锯口不碰主件。`,mount(root){
    const guided=app.state.guided;
    const opening=app.state.handover?.evidence;
    const evidence=app.culture.evidenceFor(opening?.opening);
    const s=migrate(app.state.act2??={stage:'select',template:null,pos:initialPos(),cut1:emptyCut(),cut2:emptyCut(),result1:null,result2:null,attempts:0,tried:[]});
    app.unlock('cut','pieces','crack','gamble');
    app.save();
    const redraw=focus=>{app.save();app.show('act2',focus);};
    const resetSaw=()=>{s.cut1=emptyCut();s.cut2=emptyCut();s.result1=null;s.result2=null;s.phase='place';};
    const resetTrim=()=>{s.cut2=emptyCut();s.result2=null;s.stage='trim';redraw('#cut-title');};
    const choose=id=>{
      if(!s.tutorial)s.tutorial='color';
      if(s.template===id&&s.stage==='work')return;
      s.template=id;s.pos=initialPos(id);s.stage='work';resetSaw();redraw('#cut-title');
    };
    const back=()=>{
      s.stage='select';s.template=null;s.pos=initialPos();resetSaw();redraw('#cut-title');
    };
    const titleText={select:'第一刀',work:'第一刀',split:'第一刀切面',trim:'第二刀 · 取件',result:'看切面'}[s.stage]||'第一刀';
    const title='<h1 id="cut-title" tabindex="-1">第二幕 · '+titleText+'</h1>';
    root.innerHTML=`<section class="cut-act">${app.art('bg-stall-empty.jpg','cut-background',true)}
      <div class="cut-top"><button id="cut-home">玉身</button><strong>第二幕 · ${{select:'选件',work:s.phase==='saw'?'画锯口':'放模版',split:'第一刀切面',trim:'第二刀 · 取件',result:'看切面'}[s.stage]}</strong>${sharedButtons}</div>
      <div class="cut-content"></div></section>`;
    const content=root.querySelector('.cut-content');
    app.bind(root,'#cut-home',()=>document.querySelector('#home-link').click());
    app.bind(root,'#cut-cheat',()=>app.modal('外行小抄',`<small>本幕术语：色带（石头内部的绿色条带）、锯口（锯片走的那条直线）、余量（锯口离模版留的距离）。“单位”指料面上的刻度格。</small><div class="cut-lessons">${lessons.map(item=>'<h3>'+item.title+'</h3>'+lessonBody(item)).join('')}<h3>余量是什么</h3><p>锯口到模版边的距离，单位是料面上的刻度格。</p></div>`));
    app.bind(root,'#cut-terms',app.showTerms);
    app.bind(root,'#cut-ledger',()=>document.querySelector('#ledger').click());
    app.bind(root,'#cut-knowledge',()=>document.querySelector('#knowledge').click());
    function bindEvidence(){
      app.bind(root,'#cut-evidence',button=>{
        s.evidenceChecked=true;
        app.save();
        button.textContent='已核对切面';
        button.dataset.checked='true';
        const title=evidence?app.cutSites[opening.opening].label:'留存记录';
        app.modal('切面核对',`<dl class="evidence-review"><dt>开窗位置</dt><dd>${title}</dd>
          <dt>窗口实见</dt><dd>${app.escape(evidence?.seen??'旧档未保存开窗所见')}</dd>
          <dt>接手时待核对</dt><dd>${app.escape(evidence?.pending??'核对料面的色带和主裂')}</dd>
          <dt>现在查到</dt><dd>${app.escape(evidence?.check??'以本幕可见的裂、白棉、色带为准，再定锯口。')}</dd></dl>`);
      });
    }
    const evidenceButton=`<button id="cut-evidence" data-checked="${Boolean(s.evidenceChecked)}">${s.evidenceChecked?'已核对切面':'切面核对'}</button>`;
    if(s.stage==='select'){
      content.innerHTML=title+app.master('同一块料，有三种取法。你先保哪一件？','welcome')+
        `<div class="cut-evidence-note"><p>${app.escape(evidence?.seen??'窗口所见待核对。')}</p>${evidenceButton}</div>`+
        '<div class="cut-cards">'+Object.entries(templates).map(card).join('')+'</div>';
      bindEvidence();
      app.bind(root,'[data-choose]',button=>app.transition('ink',()=>choose(button.dataset.choose),{from:button,duration:350}));
      app.save();
      return;
    }
    const item=templates[s.template];
    if(s.stage==='split'){
      content.innerHTML=title+`<div class="cut-split"><div class="cut-face-frame">${slabArt(guided,false,s.template)}</div>
        ${app.master('沿切开的缝看两边：留住主件，带裂的那半放到一旁。','reflect')}
        <button data-story-progress id="cut-trim">取件</button></div>`;
      const split=root.querySelector('.cut-slab');
      split.classList.add('cut-separated');
      separateSlab(split,s.cut1,SLAB.outline,s);
      app.bind(root,'#cut-trim',button=>app.transition('ink',resetTrim,{from:button,duration:350}));
      return;
    }
    if(s.stage==='result'){
      const first=s.result1,second=s.result2,intact=second?.intact??false;
      const grade=second?.grade??(intact?(first.color>=item.colorMin?'formed':'reserved'):'broken');
      const status={formed:'成器',reserved:'保料',broken:'崩'}[grade];
      const piece=intact?item.intact:second?.kind==='hit'?'第二刀穿过了主模版，主件崩了。':
        second?.kind==='close'?'第二刀离模版太近，主件崩边。':second?.kind==='wide'?'第二刀余料太多，取件偏心。':first.lineHitsTemplate?item.sawn:item.cracked;
      const leftover=intact?[first.leftover,first.wasteChipped?'第一刀切到了裂，废料那一侧崩了一块。':'',
        grade==='reserved'?'玉料保住了，但落色没到成器门槛。':'第二刀余量合适，边缘完整。'].filter(Boolean).join(' '):
        second?'第一刀的切面还在，可以回去重画第二刀。':first.leftover;
      content.innerHTML=title+`<div class="cut-result">
        <div class="cut-face-frame">
          ${intact?`<h2 class="cut-blank-title">已取出：${item.name}粗坯</h2>`:''}
          <div class="cut-result-visual">
            ${intact?app.art({bracelet:'blank-bracelet.jpg',plaque:'blank-plaque.jpg',beads:'blank-bead.jpg'}[s.template],'cut-result-blank',true):slabArt(null,false,s.template)}
            <span class="cut-result-color">落色 ${intact?first.color+'%':'未取出完整主件'}</span>
          </div>
          <dl><div><dt>主件</dt><dd>${status} · ${piece}</dd></div>
          <div><dt>落色</dt><dd>${intact?first.color+'% · 门槛 '+item.colorMin+'%':'主件没能完整取出。'}</dd></div>
          <div><dt>剩料</dt><dd>${leftover}</dd></div></dl>
        <div class="actions">${grade==='formed'?'<button id="cut-retry">换一种器件再试</button><button id="cut-next">进入第三幕 · 成器</button>':grade==='reserved'?'<button id="cut-reposition">重摆模版</button><button id="cut-retry">换一种器件</button>':
          '<button id="cut-rewind">'+(second?'退回第二刀前':'退回下刀前')+'</button><button id="cut-retry">换一种器件</button>'}</div></div></div>`;
      const overlay=root.querySelector('.cut-result-visual .cut-overlays');
      if(overlay)overlay.innerHTML=resultOverlay(s,intact);
      app.bind(root,'#cut-retry',back);
      app.bind(root,'#cut-rewind',()=>{
        if(second){resetTrim();return;}
        s.stage='work';resetSaw();redraw('#cut-title');
      });
      app.bind(root,'#cut-reposition',()=>{s.stage='work';resetSaw();redraw('#cut-title');});
      app.bind(root,'#cut-next',()=>app.go('act3'));
      return;
    }

    const trimming=s.stage==='trim',sawing=trimming||s.phase==='saw';
    const tutorial=!trimming&&['color','ends'].includes(s.tutorial)?s.tutorial:null;
    const cut=trimming?s.cut2:s.cut1;
    const area=trimming?retainedArea(s):{outline:SLAB.outline,waste:[]};
    const perimeter=segments(area.outline,true);
    const guidance=trimming?`锯口离模版要留 ${item.margin.join('–')} 个单位。太近，边会崩；太远，主件会偏心。`:
      sawing?'在料边点两处，再拖端点微调。用键盘时，方向键沿料边走，回车放点。':'拖动模版，或用方向键移动。盖住的绿色越多，落色越高，也要留意边裂。';
    content.innerHTML=title+`<div class="cut-work">
      <section class="cut-bench">
        <div class="cut-slab-frame">${slabArt(guided,trimming,s.template)}</div>
        <p class="cut-notice ${trimming?'cut-trim-notice':''}" role="status"></p>
        ${trimming?`<div class="cut-ruler">
          <span>锯口余量</span>
          <svg viewBox="0 0 96 17" aria-label="余量刻度，${item.name}允许 ${item.margin.join('–')} 个单位">
            <path class="cut-ruler-base" d="M7 6H87"/><path class="cut-ruler-guide" d="M${7+10*item.margin[0]} 6H${7+10*item.margin[1]}"/>
            ${[0,2,4,6,8].map(value=>`<path class="cut-ruler-tick" d="M${7+10*value} 4v5"/><text x="${7+10*value}" y="15">${value===8?'8+':value}</text>`).join('')}
            <circle class="cut-ruler-pin" cy="6" r="2.4" visibility="hidden"/>
          </svg>
        </div>`:''}
        ${tutorial?`<div class="cut-tutorial"><p>${tutorial==='color'?'这是色带，一条贯穿石头的绿色带。主件要压在绿色上，成品才带色。':'我们要画锯口：从一个料边进，从另一个料边出，两点连成一条直线。'}</p><button data-story-progress id="cut-tutorial-next">${tutorial==='color'?'下一步':'开始摆模版'}</button></div>`:''}
        ${!trimming?`<div class="cut-switch" aria-label="器件模版">${Object.entries(templates).map(([id,option])=>`<button data-choose="${id}" aria-pressed="${id===s.template}">${option.name} · ${option.level}</button>`).join('')}</div>`:''}
        <div class="actions">${sawing?
          (trimming?'':'<button id="cut-edit">重摆模版</button>')+'<button id="cut-clear">清除锯口</button><button data-story-progress id="cut-run">下锯</button>':
          '<button id="cut-ccw">左转 15°</button><button id="cut-cw">右转 15°</button><button data-story-progress id="cut-place">就用这个</button>'}</div>
      </section>
      <aside class="cut-check">${app.master(!trimming&&guided?.marksOk===false?'红色虚线是上一幕画偏的记号。下锯以料面上的深色裂纹为准。':guidance)}
        <dl><div><dt>主件</dt><dd data-check="piece"></dd></div><div><dt>裂</dt><dd data-check="crack"></dd></div><div><dt>落色</dt><dd data-check="color"></dd></div></dl>
        <small>余量是锯口到模版边的距离。</small>
        <div class="cut-evidence-note"><p>${app.escape(evidence?.seen??'窗口所见待核对。')}</p>${evidenceButton}</div></aside>
      </div>`;
    const svg=root.querySelector('.cut-slab'),overlay=svg.querySelector('.cut-overlays');
    bindEvidence();
    svg.classList.toggle('cut-trimming',trimming);
    app.bind(root,'#cut-tutorial-next',()=>{
      s.tutorial=tutorial==='color'?'ends':'done';
      redraw(s.tutorial==='ends'?'#cut-tutorial-next':'#cut-place');
    });
    const ruler=root.querySelector('.cut-ruler-pin');
    const notice=root.querySelector('.cut-notice');
    const checks=Object.fromEntries([...root.querySelectorAll('[data-check]')].map(el=>[el.dataset.check,el]));
    let drag=null,finishing=false,keyPoint=null,cursorIndex=0;
    const perimeterPoints=sawing?perimeter.flatMap(([a,b])=>{
      const steps=Math.ceil(distance(a,b)/1.6);
      return Array.from({length:steps},(_,i)=>a.map((v,k)=>v+(b[k]-v)*i/steps));
    }):[];
    svg.tabIndex=0;
    svg.setAttribute('aria-label',sawing?'料面。左右键沿边移动，回车放锯口端点。':'料面。用方向键移动模版。');
    const wrongFirstCut='裂还在主件这一侧，切完它会把主件带崩。锯线要从模版和红裂线之间过：上边点一个点，下边点一个点。';
    const guide=!trimming&&sawing?firstCutGuide(s):'';
    const trimHint=trimming?trimGuide(s,area.outline):'';
    let message='';
    const show=next=>{message=next;notice.textContent=next;};
    function draw(){
      const {insideSlab,crackInPiece,lineHitsTemplate,lineHitsCrack,crackRetained}=check(s),{a,b}=cut;
      const trim=trimming&&a&&b?trimOutcome(s):null;
      if(ruler){
        ruler.setAttribute('visibility',trim?'visible':'hidden');
        if(trim)ruler.setAttribute('cx',7+10*Math.min(8,trim.gap));
      }
      svg.classList.toggle('cut-crack-warning',!trimming&&(crackInPiece||lineHitsCrack));
      const risk=trim?!trim.intact:!trimming&&(crackInPiece||lineHitsTemplate||!insideSlab);
      // The clip path uses the very same outline as collision and the drawn template.
      const mask=svg.querySelector('#cut-template-mask');
      mask.setAttribute('d',shapePath(s.template));
      mask.setAttribute('transform',transform(s.pos));
      svg.classList.toggle('cut-ghost-used',s.firstGuideUsed===true);
      overlay.innerHTML=`${guide}${trimming?`<polygon class="cut-waste" points="${plot(area.waste)}"/>
          <line class="cut-first-seam" x1="${s.cut1.a[0]}" y1="${s.cut1.a[1]}" x2="${s.cut1.b[0]}" y2="${s.cut1.b[1]}"/><text class="cut-first-label" x="${(s.cut1.a[0]+s.cut1.b[0])/2+2}" y="${(s.cut1.a[1]+s.cut1.b[1])/2-8}">第一刀</text>${a&&b?'':trimHint}`:''}
        <polygon class="cut-color-preview" points="${plot(SLAB.color)}" clip-path="url(#cut-template-clip)"/>
        <g class="cut-template ${risk?'cut-risk':''}" transform="${transform(s.pos)}">${shape(s.template)}</g>
        ${a&&b?`<line class="cut-saw-line ${risk?'cut-risk':''}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`:''}
        ${trim?marginArt(s,[a,b],trim.gap):''}
        ${Object.entries(cut).map(([id,p])=>p?`<g data-end="${id}"><circle class="cut-handle-target" cx="${p[0]}" cy="${p[1]}" r="5"/><circle class="cut-handle" cx="${p[0]}" cy="${p[1]}" r="2.4"/></g>`:'').join('')}
        ${keyPoint?`<circle class="cut-key-point" cx="${keyPoint[0]}" cy="${keyPoint[1]}" r="2.8"/>`:''}
        ${tutorial==='color'?`<polygon class="cut-tutorial-band" points="${plot(SLAB.color)}"/>`:''}
        ${tutorial==='ends'?[SLAB.outline[11],SLAB.outline[5]].map(([cx,cy])=>{
          return `<circle class="cut-tutorial-end" cx="${cx}" cy="${cy}" r="3.4"/>`;
        }).join(''):''}`;
      checks.piece.textContent=trimming
        ? !trim?'模版已固定，等着第二刀。':({
          hit:'端点移到模版右侧。',close:`端点再向右 ${Math.ceil(item.margin[0]-trim.gap)} 单位。`,clean:'余量合适，可以干净取件。',wide:`端点再向左 ${Math.ceil(trim.gap-item.margin[1])} 单位。`
        })[trim.kind]+(trim.kind==='hit'?'':' 余量 '+trim.gap.toFixed(1)+' 个单位。') : !insideSlab?'模版越出了料边。':lineHitsTemplate?'锯口穿过主件，这一刀会崩。':item.name+'模版在料面内。';
      checks.crack.textContent=trimming?'第一刀的切面已保留。':crackInPiece?'裂穿过主件。':lineHitsCrack?'锯口穿过裂，废料那一侧会崩边。':crackRetained?'裂还留在主件这一侧，换一个锯口。':'裂在主件外。';
      notice.textContent=message||(trimming
        ? trim?checks.piece.textContent:`在保留的玉料外边缘点两端。${item.name}要留 ${item.margin.join('–')} 个单位。`
        : sawing
          ? crackRetained?wrongFirstCut
            : a&&b&&lineHitsTemplate?'锯口穿过了主件。把端点移回模版和红裂线之间。'
            : a&&b&&lineHitsCrack?'锯口穿过了裂。把端点移到红裂线左边。'
            : a&&b&&crackInPiece?'裂穿过了主件。先重摆模版。':''
          : '');
      const coverage=trimming?s.result1.color:colorPercent(s);
      checks.color.textContent=coverage+'% · 成器至少 '+item.colorMin+'%。模版有 60% 盖住色带，落色就算满值。';
      const run=root.querySelector('#cut-run');
      if(run){
        const pieces=a&&b?partition(area.outline,a,b):[];
        run.disabled=!(insideSlab&&a&&b&&distance(a,b)>=1&&(trimming||!crackRetained||lineHitsTemplate||crackInPiece)&&pieces.every(polygon=>polygon.length>=3));
        run.classList.toggle('cut-danger',risk);
      }
      const place=root.querySelector('#cut-place');
      if(place)place.disabled=!insideSlab||Boolean(tutorial);
    }
    draw();
    const update=()=>{draw();app.save();};
    const fromPointer=event=>{
      const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
      return [p.x,p.y];
    };
    function endpoint(id,p){
      const next=snap(p,perimeter),other=id==='a'?cut.b:cut.a;
      if(distance(p,next)>3){show('端点离料边 3 单位以内，才会吸附上去。');return;}
      if(other&&distance(other,next)<1){show('两个端点要分开，不能点在同一处。');return;}
      cut[id]=next;
      if(!trimming&&cut.a&&cut.b)s.firstGuideUsed=true;
      show('');update();
    }
    svg.addEventListener('pointerdown',event=>{
      if(finishing||event.button!==0||drag)return;
      const p=fromPointer(event);
      if(sawing){
        const handle=event.target.closest('[data-end]');
        if(!handle){
          if(!cut.a||!cut.b)endpoint(cut.a?'b':'a',p);
          else show('可以拖动已有端点，也可以清除后重画。');
          return;
        }
        drag={pointer:event.pointerId,end:handle.dataset.end,checkpoint:[...cut[handle.dataset.end]]};
      }else{
        if(!event.target.closest('.cut-template'))return;
        drag={pointer:event.pointerId,offset:subtract(p,[s.pos.x,s.pos.y]),checkpoint:{...s.pos}};
      }
      svg.setPointerCapture(event.pointerId);
    });
    svg.addEventListener('pointermove',event=>{
      if(drag?.pointer!==event.pointerId)return;
      const p=fromPointer(event);
      if(drag.end){endpoint(drag.end,p);return;}
      const [x,y]=subtract(p,drag.offset);
      Object.assign(s.pos,{x:clamp(x,0,100),y:clamp(y,0,70)});
      draw();
    });
    const endDrag=event=>{
      if(drag?.pointer!==event.pointerId)return;
      drag=null;app.save();
    };
    svg.addEventListener('pointerup',endDrag);
    svg.addEventListener('pointercancel',endDrag);
    svg.addEventListener('lostpointercapture',endDrag);
    app.interruptGesture=()=>{
      if(!drag)return;
      if(drag.end)cut[drag.end]=drag.checkpoint;
      else s.pos=drag.checkpoint;
      drag=null;
    };
    svg.addEventListener('keydown',event=>{
      const movement={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
      if(finishing)return;
      if(sawing&&perimeterPoints.length){
        if(movement){
          event.preventDefault();
          cursorIndex=(cursorIndex+(movement[0]||movement[1])+perimeterPoints.length)%perimeterPoints.length;
          keyPoint=perimeterPoints[cursorIndex];
          draw();
        }else if(event.key==='Enter'||event.key===' '){
          event.preventDefault();
          keyPoint??=perimeterPoints[cursorIndex];
          if(cut.a&&cut.b){show('已放好两个端点。选择「清除锯口」可以重画。');return;}
          endpoint(cut.a?'b':'a',keyPoint);
        }
        return;
      }
      if(!movement)return;
      event.preventDefault();
      s.pos.x=clamp(s.pos.x+movement[0],0,100);s.pos.y=clamp(s.pos.y+movement[1],0,70);update();
    });
    app.bind(root,'[data-choose]',button=>choose(button.dataset.choose));
    app.bind(root,'#cut-ccw',()=>{s.pos.rot=(s.pos.rot+345)%360;update();});
    app.bind(root,'#cut-cw',()=>{s.pos.rot=(s.pos.rot+15)%360;update();});
    app.bind(root,'#cut-place',()=>{s.phase='saw';redraw('#cut-title');});
    app.bind(root,'#cut-edit',()=>{resetSaw();redraw('#cut-title');});
    app.bind(root,'#cut-clear',()=>{Object.assign(cut,emptyCut());show('');update();});
    function runSaw(){
      if(finishing)return;
      finishing=true;s.attempts++;
      if(!s.tried.includes(s.template))s.tried.push(s.template);
      if(trimming){
        s.result2=trimOutcome(s);s.stage='result';
      }else{
        s.result1=outcome(s);s.stage=s.result1.intact?'split':'result';
        if(s.result1.intact)Object.assign(app.state.jade.rough,{stoneId:'C',...app.STONES.C.inside});
      }
      app.save();
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){redraw('#cut-title');return;}
      content.querySelectorAll('button').forEach(button=>{button.disabled=true;});
      svg.insertAdjacentHTML('afterend',`<div class="cut-sawing-shot" aria-hidden="true">${app.art('sawing.jpg','cut-sawing-art',true)}</div>`);
      animateCut(svg,cut,area.outline,s.stage==='split');
      setTimeout(()=>{if(svg.isConnected)redraw('#cut-title');},1350);
    }
    app.bind(root,'#cut-run',()=>{
      const first=check(s),trim=trimming?trimOutcome(s):null;
      const warning=trimming?(trim.kind==='hit'?'第二刀会穿过主件。仍要下锯？':trim.kind==='close'?'锯口离模版太近，会崩边。仍要下锯？':trim.kind==='wide'?'余料超出上限，取件会偏心。仍要下锯？':''):
        first.lineHitsTemplate?'锯口穿过了主件，这一刀必崩。仍要下锯？':
        first.crackInPiece?'裂已经穿过主件，这一刀保不住主件。仍要下锯？':'';
      if(!warning){runSaw();return;}
      const modal=app.modal('确认下锯',`<p>${warning}</p><button id="cut-confirm">仍要下锯</button>`);
      app.bind(modal,'#cut-confirm',()=>{app.close();runSaw();});
    });
  }};

  function resultOverlay(s,intact){
    const first=s.cut1,second=s.cut2;
    const {outline,waste}=s.result1.intact?retainedArea(s):{outline:SLAB.outline,waste:[]};
    const offcuts=[waste];
    if(intact&&second.a&&second.b){
      offcuts.push(retainedArea(s,second,outline).waste);
    }
    const kerf=({a,b},id)=>a&&b?`<line class="cut-map-saw" data-result-cut="${id}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`:'';
    return `${offcuts.filter(points=>points.length>=3).map(points=>
      `<polygon class="cut-map-waste" points="${plot(points)}"/>`).join('')}
      ${kerf(first,1)}${kerf(second,2)}
      <g class="cut-map-template ${intact?'':'cut-map-damaged'}" transform="${transform(s.pos)}">${shape(s.template)}</g>`;
  }
  function splitLabels(svg,s,halves,normal,shift){
    const {index}=retainedArea(s);
    const signed=point=>cross(subtract(s.cut1.b,s.cut1.a),subtract(point,s.cut1.a));
    const keep=index??(signed([s.pos.x,s.pos.y])>=0?0:1);
    const crack=segments(crackFor(s.template));
    const band=segments(SLAB.color,true);
    const labels=halves.map((half,i)=>{
      const sideEdges=segments(half,true);
      const center=half.reduce(([x,y],[u,v])=>[x+u/half.length,y+v/half.length],[0,0]);
      const inward=([x,y])=>sideEdges.every(([a,b])=>cross(subtract(b,a),subtract([x,y],a))>=0);
      const placed=[];
      for(let y=7;y<=64;y+=2)for(let x=11;x<=89;x+=2){
        const box=[[-10,-3.5],[10,-3.5],[10,3.5],[-10,3.5]].map(([dx,dy])=>[x+dx,y+dy]);
        if(!box.every(inward)||insideBand([x,y])||box.some(insideBand))continue;
        const border=segments(box,true);
        const overlaps=line=>border.some(edge=>segmentGap(edge,line)<.7)||
          line.some(([u,v])=>Math.abs(x-u)<=10&&Math.abs(y-v)<=3.5);
        if(band.some(overlaps)||crack.some(overlaps))continue;
        if(border.some(edge=>clearance(s.template,s.pos,edge)<1)||
          (Math.abs(x-s.pos.x)<=10&&Math.abs(y-s.pos.y)<=3.5))continue;
        placed.push([x,y]);
      }
      const point=placed.reduce((best,p)=>!best||distance(p,center)<distance(best,center)?p:best,null);
      const sign=i===0?1:-1;
      const side=i===keep?'keep':'waste';
      const [dx,dy]=normal.map(value=>value*sign*shift);
      const [x,y]=point??[clamp(center[0]+dx,10,90),i===keep?0:70];
      const leader=point?'':`<path d="M${x} ${y}L${center[0]+dx} ${center[1]+dy}"/>`;
      const position=point?[x+dx,y+dy]:[x,y];
      return `<g class="cut-split-label cut-split-label-${side}" data-cut-side="${i}">
        ${leader}<g transform="translate(${position.join(' ')})">
        <rect x="-9.6" y="-3.15" width="19.2" height="6.3" rx=".8"/>
        <text y="1.2">${i===keep?'保留主件':'带裂废料'}</text></g></g>`;
    });
    const {a,b}=s.cut1;
    const [x,y]=a.map((value,i)=>value+(b[i]-value)*.15);
    svg.querySelector('.cut-overlays').innerHTML=labels.join('')+
      `<text class="cut-first-label cut-split-caption" x="${x}" y="${y}" text-anchor="middle">第一刀</text>`;
  }

  function separateSlab(svg,{a,b},outline,finished,offset=7){
    const d=subtract(b,a),length=Math.hypot(...d);
    const normal=[-d[1]/length,d[0]/length];
    const angle=Math.atan2(d[1],d[0])*180/Math.PI-90;
    const halves=partition(outline,a,b);
    const scale=svg.getScreenCTM()?.a||1;
    const shift=offset/scale;
    for(const [index,id] of ['cut-half-a','cut-half-b'].entries()){
      svg.querySelector('#'+id+' polygon').setAttribute('points',plot(halves[index]));
      const half=svg.querySelectorAll('.cut-halves>g')[index];
      const sign=index===0?1:-1;
      half.style.setProperty('--split-x',sign*normal[0]*shift+'px');
      half.style.setProperty('--split-y',sign*normal[1]*shift+'px');
      if(!finished){
        half.insertAdjacentHTML('beforeend',`<image class="cut-edge-art" href="assets/art/b2/cut-edge.jpg" x="-1.45" width="2.9"
          height="${length}" preserveAspectRatio="none" transform="translate(${a.join(' ')}) rotate(${angle})"/>`);
        continue;
      }
      half.insertAdjacentHTML('beforeend',`<g class="cut-map-template" transform="${transform(finished.pos)}">${shape(finished.template)}</g>
        <g class="cut-raw-edge" transform="translate(${a.join(' ')}) rotate(${angle})">
          <rect class="cut-edge-shadow" x="-3" width="6" height="${length}"/>
          <svg class="cut-edge-art" x="-2" width="4" height="${length}" viewBox="197 0 116 512" preserveAspectRatio="none">
            <image href="assets/art/b2/cut-edge.jpg" width="512" height="512"/>
          </svg>
          <path class="cut-wet-rim" d="M1.3 0V${length}"/>
          ${Array.from({length:11},(_,i)=>`<circle class="cut-stone-dust" cx="${sign*(1.4+i%4*.42)}"
            cy="${length*(i+1)/12}" r="${.14+i%3*.12}"/>`).join('')}
          ${[.15,.38,.64,.85].map((t,i)=>`<ellipse class="cut-edge-slurry" cx="${sign*(1.6+i%2*.5)}" cy="${length*t}"
            rx="${1+i%2*.55}" ry="${1.4+i*.48}"/>`).join('')}
        </g>`);
    }
    if(finished)splitLabels(svg,finished,halves,normal,shift);
  }
  function animateCut(svg,{a,b},outline,settling){
    separateSlab(svg,{a,b},outline,null,settling?0:4);
    const d=subtract(b,a),length=Math.hypot(...d);
    const blade=svg.querySelector('.cut-overlays');
    blade.innerHTML=`<line class="cut-running-kerf" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>
      <g transform="translate(${a.join(' ')}) rotate(${Math.atan2(d[1],d[0])*180/Math.PI})"><g class="cut-blade" style="--saw-travel:${length}px">
      <circle r="5.8"/><circle r="2.1" class="cut-blade-hub"/>
      ${Array.from({length:8},(_,i)=>`<circle class="cut-dust ${i%2===0?'cut-slurry':''}" r="${i%2===0?.85:.48}" cx="${3+i%3}" cy="${i-3}" style="--chip-x:${-4-i}px;--chip-y:${(i-3)*2}px;--chip-delay:${i*40}ms"/>`).join('')}
    </g></g>`;
    svg.classList.add('cut-running');
  }
})();
