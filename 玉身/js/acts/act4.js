(() => {
  const app=YuShen;
  const pieces={
    bracelet:{name:'手镯与镯心牌',size:'镯圈内径 56 mm，镯心牌 32 × 24 mm',weight:'53.4 g'},
    plaque:{name:'玉牌',size:'牌面 48 × 34 mm',weight:'28.6 g'},
    beads:{name:'珠串与小勒子',size:'9 颗珠，珠径 8 mm，小勒子 18 × 12 mm',weight:'18.2 g'}
  };
  // Positions are measured on each finished-piece image in the 100 × 56.25 viewBox.
  const crackEdges={
    bracelet:{plain:87,bats:89.5,hills:92.5},
    plaque:{plain:91,bats:92.5,hills:93.5},
    beads:{plain:85,bats:87,hills:90}
  };
  const motifs={bats:['五福捧寿','wufu'],plain:['平安无事','plain'],hills:['山水','landscape']};
  const calls={archive:'接档',inspect:'上手查验',compare:'对图',correct:'修正档案',label:'写展签',display:'布光',result:'完成入档'};
  const tools={
    light:{name:'手电 · 侧光',file:'tool-light.png'},
    lens:{name:'十倍放大镜',file:'tool-magnifier.png'},
    caliper:{name:'卡尺／秤',file:'tool-caliper.png'}
  };
  const fields={type:'器型',motif:'纹样',material:'材质',craft:'工艺',flaw:'瑕疵',source:'来源'};
  const observed={side:'right',filled:true,degree:'slight'};
  const annotation='右缘轻微裂，已填；取件时已避让。';
  const fracture='M-.8 -6 L.35 -3 L-.18 -.8 L1.05 1.1 L.58 3.1 L1.45 5.6';
  const centerY=28;
  const startPosition=()=>({x:10,y:centerY,rot:0,scale:1});
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const sideName=side=>side==='right'?'右缘':'左缘';
  const crackDescription=record=>sideName(record.side)+'，'+(record.degree==='slight'?'轻微':'明显')+'，'+(record.filled?'已填':'未填');
  const list=rows=>'<dl class="archive-list">'+rows.map(([key,value])=>'<div><dt>'+app.escape(key)+'</dt><dd>'+app.escape(value)+'</dd></div>').join('')+'</dl>';
  const diagram=side=>`<svg class="archive-certificate-map" viewBox="0 0 100 56.25" aria-label="裂纹示意图，裂在${sideName(side)}">
    <rect x="10" y="7" width="80" height="42" rx="5"/><path transform="translate(${side==='right'?78:22} ${centerY})" d="${fracture}"/></svg>`;
  const dictionary=[
    '器型：作品的形制，例如手镯、玉牌。纹样是表面的图案，或留白的方式。',
    '填充痕：裂里与周围玉面不同的一条反光线。记录处理状态时，要写明是否已填。',
    '侧光：从低角度照进来的光。原本看不见的细裂，侧光下会显出来。展柜用中性光，颜色更接近实物。'
  ];
  function newArchive(state){
    const type=Object.hasOwn(pieces,state.act2?.template)?state.act2.template:'plaque';
    const motif=Object.hasOwn(motifs,state.act3?.result?.motif)?state.act3.result.motif:'plain';
    const expected={type:pieces[type].name,motif:motifs[motif][0],material:'翡翠',
      craft:state.act3?.result?.finish??(motif==='plain'?'素面 · 温润抛光':'线刻 · 温润抛光'),
      flaw:'右缘轻微裂，已填',source:'溪谷原石 → 切料 → 成器 → 入档'};
    return {stage:'archive',type,motif,expected,foundCrack:false,foundFill:false,measured:false,tool:null,
      certificate:{side:'left',filled:false,degree:'slight'},actual:{...observed},compare:startPosition(),
      correction:startPosition(),draft:{side:'left',filled:false,degree:'slight'},corrected:false,label:{},light:null,archiveNo:null};
  }
  const caption=s=>list(Object.entries(fields).map(([id,title])=>[title,s.label[id]]));
  function certificate(s,piece,current=false){
    const record=current?s.record:s.certificate;
    return `<section class="archive-paper archive-certificate">
      ${app.art('certificate.jpg','archive-paper-art',true)}
      <h2>${current?'修正后的入档卡':'旧证书'}</h2>
      <p>${current?'云鉴美术馆（教学虚构）':'云鉴珠宝检测中心（教学虚构）'}</p>
      ${list([['名称',piece.name],['材质','翡翠'],['尺寸',piece.size],['重量',piece.weight],
        ['颜色与种水','淡绿，半透明'],['裂',crackDescription(record)]])}
      ${diagram(record.side)}${current?'<p>'+app.escape(record.note)+'</p>':''}
    </section>`;
  }
  function specimen(art,piece,visible,overlay=false,inspect=false){
    const crackPath=`d="${fracture}" transform="translate(${piece.edge} ${centerY})"`;
    return `<div class="archive-specimen">
      ${app.art(art,'archive-piece-art',true)}
      <svg class="archive-map" viewBox="0 0 100 56.25" aria-label="玉件查验区">
        <path class="archive-actual-crack" ${crackPath} ${visible&&!inspect?'':'hidden'}/>
        ${inspect?`<path class="archive-crack-marker" transform="translate(${piece.edge-5} ${centerY})"
          d="M-1.2 -1.9H-3V1.9H-1.2M-1.4 0H0" hidden/>`:''}
        ${overlay?`<g class="archive-trace" tabindex="0" role="group" aria-label="旧证书的裂线，可拖动，也可用方向键移动">
          <path class="archive-trace-hit" d="${fracture}"/>
          <path class="archive-trace-paper" d="M-2.9 -8L2.1 -7.6L3.7 7.4L-1.6 8Z"/>
          <path class="archive-trace-ink" d="${fracture}"/></g>`:''}
      </svg>
      ${inspect?app.inspectionFx(art,'crack-fill.jpg','<path '+crackPath+'/>'):''}
    </div>`;
  }
  function displayArt(art,light){
    return `<div class="archive-case" data-light="${light??'neutral'}">
      ${app.art('museum-case.jpg','archive-case-art',true)}
      ${app.art(art,'archive-case-piece',true)}
    </div>`;
  }

  const traceHint=type=>`拖动${type==='plaque'?'玉牌':'玉件'}图左边带金框的红线，移到右缘那条细裂上。`;
  app.acts.act4={mount(root){
    const state=app.state,s=state.act4??=newArchive(state);
    app.unlock('hard-soft','abc','cert');
    const piece={...pieces[s.type],edge:crackEdges[s.type][s.motif]},art=`finished-${s.type}-${motifs[s.motif][1]}.jpg`;
    const redraw=(focus)=>{app.save();app.show('act4',focus);};
    const advance=(next,button)=>app.transition('ink',()=>{s.stage=next;redraw('#archive-title');},{from:button,duration:350});
    app.save();
    root.innerHTML=`<section class="archive-act"><div class="archive-top">
      <button id="archive-home">玉身</button><strong>第四幕 · 入世 · ${calls[s.stage]}</strong><button id="archive-terms">术语</button><button id="archive-ledger">玉谱</button>
      </div><div class="archive-content"><h1 id="archive-title" tabindex="-1">第四幕 · 入世</h1><div class="archive-content-body"></div></div></section>`;
    const content=root.querySelector('.archive-content-body');
    const next=(id,stage)=>app.bind(content,id,button=>advance(stage,button));
    app.bind(root,'#archive-home',()=>document.querySelector('#home-link').click());
    app.bind(root,'#archive-ledger',()=>document.querySelector('#ledger').click());
    app.bind(root,'#archive-terms',()=>app.modal('入档术语',dictionary.map(text=>'<p>'+text+'</p>').join('')));
    switch(s.stage){
      case 'archive':
        content.innerHTML=`${app.master('这件器物要拿去展出了，先要把它是什么说清楚。我们要给它入档：留一份准确的记录。','welcome')}
          <div class="archive-desk">
            <section class="archive-paper archive-letter">${app.art('archive-letter.jpg','archive-letter-art',true)}
              <h2>入档函</h2><p>云鉴美术馆（教学虚构）</p><small>入档，就是给器物留一份准确的记录。</small><p>先核对实物和旧证书，改正档案里的错处，再为展柜写一张展签。</p>
              <figure>${app.art('stone-c-closed.jpg','archive-old-photo',true)}<figcaption>旧照片 · 溪谷原石</figcaption></figure></section>
            ${certificate(s,piece)}
            <section class="archive-panel"><h2>待入档实物</h2>${specimen(art,piece,false)}<p>${piece.name} · 常光观察</p></section>
          </div><button data-story-progress id="archive-inspect">上手查验</button>`;
        next('#archive-inspect','inspect');
        break;
      case 'inspect':
        content.innerHTML=`<div class="archive-work"><section class="archive-panel"><h2>上手查验</h2>
          ${specimen(art,piece,s.foundCrack&&(s.tool==='light'||s.tool==='lens'),false,true)}
          <div class="archive-tool-tray" aria-label="查验工具">
            ${Object.entries(tools).map(([id,tool])=>`<figure>
              <div class="archive-tool-object" data-archive-tool="${id}" tabindex="0" role="button" aria-label="拿起${tool.name}">
                ${app.art(tool.file,'archive-tool-art',true)}</div>
              <figcaption>${tool.name}</figcaption>
            </figure>`).join('')}
          </div><p class="archive-inspect-status" role="status"></p></section>
          <aside>${app.master('先用侧光找细裂，再用十倍放大镜看裂里是什么，最后用卡尺和秤核对尺寸、重量。')}
            <section class="archive-panel archive-notes"><h2>实物记录</h2>
            <div class="archive-readings"></div><div class="archive-fill" hidden>
              ${app.art('crack-fill.jpg','archive-fill-art',true)}<p>放大特写 · 裂里有一线半透明的填充物。</p></div>
            <button data-story-progress id="archive-compare" disabled>拿旧证书来对图</button></section></aside></div>`;
        bindInspection(content,s,piece);
        next('#archive-compare','compare');
        break;
      case 'compare':
      case 'correct': {
        const correcting=s.stage==='correct';
        content.innerHTML=`<div class="archive-work"><section class="archive-panel">
          <h2>${correcting?'修正裂的记录':'把旧证书的裂图叠到实物上'}</h2>
          ${specimen(art,piece,true,true)}
          <p class="archive-align-status" role="status"></p>
          <div class="archive-fields" hidden>
            <label>位置<select id="archive-side"><option value="left">左缘</option><option value="right">右缘</option></select></label>
            <label>程度<select id="archive-degree"><option value="slight">轻微</option><option value="obvious">明显</option></select></label>
            <label>处理<select id="archive-filled"><option value="false">未填</option><option value="true">已填</option></select></label>
          </div><p class="archive-correction-status" hidden></p>
          <button data-story-progress id="archive-trace-next" disabled>保存修正并写展签</button></section>
          <aside>${app.master(correcting?'按查验记录填字段。旧证书留着，用来对照。':'把红线拖到实物上。叠一叠，就能看出位置对不对；位置对了，再核对文字和填充痕。')}
          ${certificate(s,piece)}</aside></div>`;
        bindTrace(content,s,piece,correcting,button=>advance('label',button));
        break;
      }
      case 'label':
        s.label=archiveLabel(s);
        app.save();
        content.innerHTML=`<section class="archive-panel archive-label-preview"><h2>展签预览</h2>
          ${caption(s)}
          <button data-story-progress id="archive-display">展签无误，去布光</button></section>`;
        next('#archive-display','display');
        break;
      case 'display':
        content.innerHTML=`<div class="archive-work"><section class="archive-panel"><h2>展柜布光</h2>
          ${displayArt(art,s.light)}
          <div class="archive-tools">${[['warm','暖光'],['neutral','中性光'],['cold','冷光']].map(([id,label])=>
            `<button data-archive-light="${id}">${label}</button>`).join('')}</div>
          <p class="archive-light-status" role="status"></p><button data-story-progress id="archive-register" disabled>确认入档</button></section>
          <aside>${app.master('三档灯光都试一遍。暖光会把绿衬浓，冷光会把白提亮。展柜里的灯要让人看到玉的真实颜色，不让它显得更好或更差。')}
            <section class="archive-panel"><h2>展签预览</h2>${caption(s)}</section></aside></div>`;
        bindLight(content,s,button=>{
          s.archiveNo??=`YJ-2026-${s.type.toUpperCase()}-${Date.now()}`;
          advance('result',button);
        });
        break;
      case 'result':
        content.innerHTML=`${app.master('实物、入档卡、展签，都对上了。以后查这件器物，就认这一个档案号。','reflect')}
          <div class="archive-work"><section class="archive-panel"><h2>博物馆展柜</h2>${displayArt(art,'neutral')}
            <p>档案号 <strong class="archive-number">${app.escape(s.archiveNo)}</strong></p><h3>展签</h3>${caption(s)}</section>
            ${certificate(s,piece,true)}<div class="actions"><button id="archive-next">进入第五幕 · 传手</button></div></div>`;
        app.bind(content,'#archive-next',()=>app.go('act5'));
        break;
    }
  }};

  function bindInspection(root,s,piece){
    const surface=root.querySelector('.archive-specimen'), marker=root.querySelector('.archive-crack-marker');
    const message=root.querySelector('.archive-inspect-status');
    const buttons=[...root.querySelectorAll('[data-archive-tool]')];
    let drag=null,ghost=null;
    function render(){
      marker.toggleAttribute('hidden',!s.foundCrack);
      buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.archiveTool===s.tool)));
      root.querySelector('.archive-fill').hidden=!(s.foundFill&&s.tool==='lens');
      root.querySelector('.archive-readings').innerHTML=list([
        ['裂纹',s.foundCrack?'右缘，轻微':'尚未记录'],
        ['处理',s.foundFill?'已填':'尚未记录'],
        ['尺寸／重量',s.measured?piece.size+'；'+piece.weight+'。与证书一致。':'尚未核对']
      ]);
      root.querySelector('#archive-compare').disabled=!(s.foundCrack&&s.foundFill&&s.measured);
    }
    const hints={light:'把侧光扫到实物的右缘。',lens:'对着右缘的细线放大看。',caliper:'把卡尺移到玉件上，核对尺寸和重量。'};
    const showFx=(event,hold)=>app.showInspectionFx(surface,s.tool,event,{hold,
      detail:(x,y)=>s.foundCrack&&Math.abs(x-piece.edge)<=11&&Math.abs(y-50)<=20});
    function select(tool){
      showFx();s.tool=tool;message.textContent=hints[tool];app.save();render();
    }
    function use(event,hold=false){
      if(!s.tool)return;
      showFx(event,hold);
      const box=surface.getBoundingClientRect(),x=(event.clientX-box.left)/box.width*100,y=(event.clientY-box.top)/box.height*100;
      if(x<0||x>100||y<0||y>100)return;
      if(s.tool==='light'){
        if(x>=piece.edge-13&&y>=21&&y<=79){
          if(!s.foundCrack){s.foundCrack=true;app.save();render();}
          message.textContent='侧光下露出一条细线，在右缘。';
        }
      }else if(s.tool==='lens'){
        if(!s.foundCrack){message.textContent='先用侧光找出裂，再对着细线放大。';return;}
        if(x>=piece.edge-13&&y>=21&&y<=79){
          if(!s.foundFill){s.foundFill=true;app.save();render();}
          message.textContent='细线里有填充物的反光，记录为已填。';
        }
      }else if(x>=10&&x<=94&&y>=17&&y<=83){
        if(!s.measured){s.measured=true;app.save();render();}
        message.textContent='实测尺寸和重量，与旧证书一致。';
      }
    }
    function release(){
      ghost?.remove();ghost=null;drag=null;
    }
    buttons.forEach(button=>{
      const tool=button.dataset.archiveTool;
      button.onclick=()=>{if(!drag&&s.tool!==tool)select(tool);};
      button.onkeydown=event=>{
        if(event.key!=='Enter'&&event.key!==' ')return;
        event.preventDefault();select(tool);surface.focus();
      };
      button.onpointerdown=event=>{
        if(event.button!==0||drag)return;
        select(tool);
        drag={id:event.pointerId,x:event.clientX,y:event.clientY};
        button.setPointerCapture(event.pointerId);
      };
      button.onpointermove=event=>{
        if(drag?.id!==event.pointerId)return;
        if(!ghost&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>5){
          button.insertAdjacentHTML('afterend',app.art(tools[tool].file,'archive-tool-ghost',true));
          ghost=button.nextElementSibling;
        }
        if(ghost){
          ghost.style.left=event.clientX+'px';
          ghost.style.top=event.clientY+'px';
        }
        use(event);
      };
      button.onpointerup=event=>{if(drag?.id===event.pointerId){use(event,true);release();}};
      button.onpointercancel=()=>{showFx();release();};
      button.onlostpointercapture=release;
    });
    surface.addEventListener('pointermove',event=>{if(event.buttons===1)use(event);});
    surface.addEventListener('pointerup',event=>showFx(event,true));
    surface.addEventListener('pointerleave',event=>{if(event.buttons===1)showFx();});
    surface.addEventListener('click',event=>use(event,true));
    surface.tabIndex=0;
    surface.setAttribute('aria-label','实物观察区，选择工具后可拖动，或按回车观察对应部位');
    surface.onkeydown=event=>{
      if(event.key!=='Enter'||!s.tool)return;
      const box=surface.getBoundingClientRect();
      use({clientX:box.left+box.width*(s.tool==='caliper'?.5:piece.edge/100),clientY:box.top+box.height/2},true);
    };
    render();
  }

  function bindTrace(root,s,piece,correcting,finish){
    const pos=s.compare;
    if(correcting)Object.assign(pos,{x:piece.edge,y:centerY,rot:0,scale:1});
    if(pos.rot!==0||pos.scale!==1){pos.rot=0;pos.scale=1;app.save();}
    const map=root.querySelector('.archive-map'),trace=map.querySelector('.archive-trace');
    const status=root.querySelector('.archive-align-status'),next=root.querySelector('#archive-trace-next');
    let drag=null,ready=false;
    const fields=root.querySelector('.archive-fields'),correction=root.querySelector('.archive-correction-status');
    function lock(){
      if(s.stage==='correct')return;
      s.stage='correct';
      root.querySelector('.archive-panel h2').textContent='修正裂的记录';
      root.querySelector('aside .master-dialogue').outerHTML=app.master('按查验记录填字段。旧证书留着，用来对照。','reflect');
      root.closest('.archive-act').querySelector('.archive-top strong').textContent='第四幕 · 入世 · 修正档案';
      Object.assign(pos,{x:piece.edge,y:centerY});
      draw();app.save();
      app.stageGuide('act4',root.closest('#screen'));
      root.querySelector('#archive-side').focus({preventScroll:true});
    }
    function draw(){
      trace.setAttribute('transform',`translate(${pos.x} ${pos.y}) rotate(${pos.rot}) scale(${pos.scale})`);
      const angle=Math.abs((pos.rot+180)%360-180);
      const aligned=Math.hypot(pos.x-piece.edge,pos.y-centerY)<5&&angle<=12&&Math.abs(pos.scale-1)<=.21;
      trace.classList.toggle('archive-aligned',aligned);
      status.textContent=aligned?'红线和右缘的细裂重合了。旧证书上写的还是“左缘，未填”。':traceHint(s.type);
      const fieldsMatch=s.draft.side===s.actual.side&&s.draft.filled===s.actual.filled&&s.draft.degree===s.actual.degree;
      const locked=s.stage==='correct';
      fields.hidden=correction.hidden=next.hidden=!locked;
      trace.classList.toggle('archive-trace-fixed',locked);
      if(locked){
        trace.removeAttribute('tabindex');
        trace.setAttribute('aria-label','旧证书的裂线已固定在右缘');
      }
      ready=locked&&aligned&&fieldsMatch;
      if(locked)correction.textContent=ready?'记录和实物一致了。'+annotation:
        '实物查验记录是「右缘，轻微，已填」。';
      next.disabled=!ready;
    }
    function point(event){
      return new DOMPoint(event.clientX,event.clientY).matrixTransform(map.getScreenCTM().inverse());
    }
    trace.onpointerdown=event=>{
      if(event.button!==0||drag||s.stage==='correct')return;
      const p=point(event);drag={id:event.pointerId,x:p.x-pos.x,y:p.y-pos.y};trace.setPointerCapture(event.pointerId);
    };
    trace.onpointermove=event=>{
      if(drag?.id!==event.pointerId)return;
      const p=point(event);pos.x=clamp(p.x-drag.x,4,96);pos.y=clamp(p.y-drag.y,6,50);draw();
    };
    trace.onlostpointercapture=()=>{if(drag){drag=null;app.save();}};
    trace.onpointerup=event=>{
      if(drag?.id===event.pointerId&&trace.classList.contains('archive-aligned'))lock();
    };
    trace.onkeydown=event=>{
      const delta={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[event.key];
      if(!delta||s.stage==='correct')return;
      event.preventDefault();pos.x=clamp(pos.x+delta[0],4,96);pos.y=clamp(pos.y+delta[1],6,50);draw();app.save();
      if(trace.classList.contains('archive-aligned'))lock();
    };
    {
      for(const key of ['side','degree','filled']){
        const input=root.querySelector('#archive-'+key);
        input.value=String(s.draft[key]);
        input.onchange=()=>{s.draft[key]=key==='filled'?input.value==='true':input.value;draw();app.save();};
      }
    }
    next.onclick=()=>{
      if(!ready)return;
      s.corrected=true;s.record={...s.draft,note:annotation};
      s.label=archiveLabel(s);
      finish(next);
    };
    draw();
    if(!correcting&&trace.classList.contains('archive-aligned'))lock();
  }

  function archiveLabel(s){
    const {side,degree,filled}=s.record??s.actual;
    return {...s.expected,flaw:sideName(side)+(degree==='slight'?'轻微':'明显')+'裂，'+(filled?'已填':'未填')};
  }

  function bindLight(root,s,finish){
    const statuses={warm:'暖光把绿衬浓了，和实物不一样。',neutral:'中性光最接近实物颜色，可以入档。',cold:'冷光把灰白部分提亮，绿显得更淡。'};
    const scene=root.querySelector('.archive-case'),note=root.querySelector('.archive-light-status');
    const register=root.querySelector('#archive-register');
    function draw(){
      scene.dataset.light=s.light??'neutral';
      note.textContent=statuses[s.light]??'比较三档灯光，选出最适合展柜的一档。';
      register.disabled=s.light!=='neutral';
      root.querySelectorAll('[data-archive-light]').forEach(button=>button.setAttribute('aria-pressed',String(s.light===button.dataset.archiveLight)));
    }
    app.bind(root,'[data-archive-light]',button=>{s.light=button.dataset.archiveLight;draw();app.save();});
    register.onclick=()=>{if(s.light==='neutral')finish(register);};
    draw();
  }
})();
