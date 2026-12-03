(() => {
  const app=YuShen,stone=app.STONES.C;
  const conclusions=lines=>lines.map(line=>'<p>'+app.explain(line)+'</p>').join('');
  const toolIcon=id=>'<span class="tool-object"><i class="physical-icon icon-'+id+'" aria-hidden="true"></i>'+app.art('tool-'+id+'.png','tool-sprite',true)+'</span>';
  app.acts.act1={mount(root){
    const state=app.state,g=state.guided,tool=app.inspections[g.step];
    const evidence=app.culture.evidenceFor(g.opened);
    const redraw=focus=>{app.save();app.show('act1',focus);};
    const moveScene=(type,to,button)=>app.transition(type,()=>{
      g.scene=to;
      redraw(to==='table'?'#pick-guided':'[data-physical]:not(:disabled)');
      if(to==='inspect')window.scrollTo(0,0);
    },{from:button});
    const bindHud=()=>{
      app.bind(root,'#guide-home',()=>document.querySelector('#home-link').click());
      app.bind(root,'#guide-terms',app.showTerms);
      app.bind(root,'#guide-ledger',()=>document.querySelector('#ledger').click());
      app.bind(root,'#guide-knowledge',()=>document.querySelector('#knowledge').click());
      app.bindTerms(root);
    };
    const hud=`<div class="guide-hud"><button id="guide-home">玉身</button><h1 id="guide-title" tabindex="-1">第一幕 · 相玉</h1><button id="guide-terms">术语</button><button id="guide-ledger">玉谱</button><button id="guide-knowledge">知识卡</button></div>`;
    if(g.scene==='approach'){
      root.innerHTML=hud+`<section class="market approach guide-approach">${app.art('bg-market-wide.jpg','market-art',true)}<div class="rain"></div><div class="approach-prompt">${app.master('把溪谷带来的石头放到桌上。')}<button data-story-progress id="approach">走近摊位</button></div></section>`;
      bindHud();app.bind(root,'#approach',button=>moveScene('light','table',button));return;
    }
    const windowPreview={color:'能看到色，也可能看到边裂。',edge:'能看到裂有没有进肉。',thick:'多半只能看到白棉。'};
    const inspecting=g.scene==='inspect',note=tool&&g.notes.find(item=>item.id===tool.id),cut=g.opened&&app.cutSites[g.opened];
    const marking=inspecting&&g.step===4;
    if(marking)prepareMarks(g);
    g.reveals??={magnifier:g.finds.magnifier?.length??0,light:g.finds.light?.length??0};
    const renderWork=()=>{
      if(!inspecting)return app.master('桌上这块，就是溪谷带来的石头。拿起来，先看外皮。','welcome')+'<button data-story-progress id="pick-guided">拿起这块料</button>';
      if(tool?.id==='window'&&cut&&!note)return '<div class="window-wait" role="status">'+app.master('看看刚磨开的窗口。')+'</div>';
      if(tool)return `${app.master(note?'这件工具看完了，线索已记进笔记。':tool.prompt,note?'reflect':'guide')}
        <small>本幕要用三件工具：放大镜、强光手电、磨头。每件工具看完，线索会自动记进看料笔记。</small><p class="current-tool">当前工具：${tool.name}</p>
        ${note?'<article class="inspection-card"><h2>'+tool.name+' · 检查记录</h2>'+conclusions(note.lines)+'</article><button data-story-progress id="advance">继续</button>':tool.id==='window'&&g.armed?'<p>点石面上的一处位置开窗。</p>':'<p class="tool-instruction">按住拖动。也可以按回车拿起，再用方向键查看。</p><p class="inspection-progress" aria-live="polite"></p>'}`;
      if(g.step===3)return '<article class="inspection-card"><h2>把三次检查合起来看</h2>'+app.master('外皮和透光各有线索。窗口只让你看见这块料的一小处，把亲眼所见和还要核对的事情分开。','reflect')+'</article><button data-story-progress id="advance">用蜡笔标记</button>';
      const complete=Boolean(g.colorMark);
      const prompt=complete?'把窗口里看见的、还没看清的，分别写进交接单。':
        g.markStep===2?'切料师会看到这条裂线。接着在绿色带上点一下，标出颜色最浓的地方。':
          '沿着这条裂点 3 个点。点在裂缝上，不要点到旁边。';
      return `${app.master(prompt,g.colorMark?'reflect':'guide')}
        <p class="wax-progress">${complete?'标记完成':g.markStep===2?'第 2 步 · 标色带':'第 1 步 · 描裂 '+g.crackMark.length+' / 3'}</p>
        <p class="mark-feedback" role="status"></p>
        <div class="actions"><button id="reset-marks" ${g.markStep===1&&!g.crackMark.length?'disabled':''}>擦掉重画</button></div>
        ${complete?`<section class="paper guide-handover"><h2>交接单</h2><p>${handoverNote}</p>${evidence?evidenceFields(evidence,g.evidence):''}<p class="evidence-feedback" role="status"></p><button data-story-progress id="handover-guided">交给切料师</button></section>`:''}`;

    };
    root.innerHTML=hud+`<section class="market guide-market ${inspecting?'guide-inspect':'guide-table'}${marking?' guide-marking':''}">${app.art('bg-stall-empty.jpg','market-art',true)}<div class="rain"></div><div class="guide-layout"><section class="guide-workbench">
      <div class="guide-stage"><div class="workbench-tools ${g.step===3?'guide-tools-reviewed':''}" aria-label="桌上的工具">${app.inspections.map(item=>`<button class="bench-tool bench-${item.id} ${g.notes.some(entry=>entry.id===item.id)?'is-done':''}" data-physical="${item.id}" aria-label="拿起${item.name}" aria-pressed="${item===tool}" ${!inspecting||item!==tool||note?'disabled':''}>${toolIcon(item.id)}${g.notes.some(entry=>entry.id===item.id)?'<small>已看完</small>':''}</button>`).join('')}</div><div class="guide-specimen workshop-stone" tabindex="-1" aria-label="石面观察区域">
      ${app.marketStone(stone,cut?{x:cut.x*1.8,y:cut.y*1.16}:null,'workshop')}${app.art('stone-c-closed.jpg','guide-stone-photo',true)}${detailLayers()}
      ${cut?'<span class="workshop-window '+g.opened+'" style="--cut-x:'+cut.x+'%;--cut-y:'+cut.y+'%">'+app.art('window-'+g.opened+'.png','window-texture',true)+'<i class="window-inclusion"></i></span>':''}
      ${inspecting&&tool?.id==='window'&&g.armed&&!note?Object.entries(app.cutSites).map(([id,item])=>`<button class="guide-point" data-cut="${id}" style="left:${item.x}%;top:${item.y}%">${item.label}</button>`).join(''):''}
      <div class="inspection-optic" aria-hidden="true"><div class="inspection-filter"><i class="inspection-flash" aria-hidden="true"></i>
      ${tool&&tool.id!=='window'?app.art('stone-c-detail.jpg','inspection-texture',true)+'<span class="trace-layer"><i class="trace-speck"></i><i class="trace-band"></i><i class="trace-crack"></i><i class="trace-cotton"></i></span>':''}
      </div></div><div class="inspection-marks" aria-hidden="true"></div>${marking?waxLayer(g):''}</div></div>
      ${tool?'<div class="tool-follow" hidden aria-hidden="true">'+toolIcon(tool.id)+'</div>':''}<div class="guide-work">${inspecting&&tool?.id==='window'&&g.armed&&!note?`<ul class="window-preview">${Object.entries(app.cutSites).map(([id,item])=>`<li><strong>${item.label}</strong> ${windowPreview[id]}</li>`).join('')}</ul>`:''}${renderWork()}</div></section>
      ${inspecting?`<aside class="notebook guide-notebook"><details ${(g.notebookOpen??matchMedia('(min-width:761px)').matches)?'open':''}><summary>看料笔记 · ${g.notes.length} 条</summary>${g.notes.length?'<ol>'+g.notes.map(item=>'<li><button class="term" data-recall="'+item.id+'">'+item.name+'</button>'+conclusions(item.lines)+'</li>').join('')+'</ol>':'<p>看过的线索，会自动记在这里。</p>'}</details><button id="put-back">放回桌上</button></aside>`:''}</div></section>`;
    bindHud();
    const notebook=root.querySelector('.guide-notebook details');
    if(notebook)notebook.ontoggle=()=>{if(notebook.isConnected){g.notebookOpen=notebook.open;app.save();}};
    applyStoneReveal(root,g);
    app.bind(root,'#pick-guided',button=>moveScene('stone','inspect',button));
    app.bind(root,'#put-back',button=>moveScene('stone','table',button));
    app.bind(root,'[data-recall]',button=>{
      const entry=g.notes.find(item=>item.id===button.dataset.recall);
      const dialog=app.modal(entry.name+' · 回看',app.marketStone(stone,entry.id==='window'&&cut?{x:cut.x*1.8,y:cut.y*1.16}:null,'revisit')+(entry.id==='window'?app.art('window-'+g.opened+'.png','window-reference'):'')+conclusions(entry.lines));
      app.bindTerms(dialog);
    });
    function record(lines){
      if(g.notes.some(item=>item.id===tool.id))return;
      g.notes.push({id:tool.id,name:tool.name,lines});
      app.unlock(...tool.knowledge);
      redraw('#advance');
    }
    if(tool?.id==='window'&&cut&&!note){
      const windowMark=root.querySelector('.workshop-window');
      windowMark.classList.add('grinding');
      setTimeout(()=>{if(windowMark.isConnected)record(cut.lines);},matchMedia('(prefers-reduced-motion: reduce)').matches?1000:1450);
    }else if(tool&&!note&&inspecting){
      bindPhysical(root,tool,g,()=>redraw('[data-cut]'),()=>record(tool.lines));
    }
    app.bind(root,'[data-cut]',button=>{
      if(g.opened||!g.armed)return;
      g.opened=button.dataset.cut;g.armed=false;redraw('.window-wait');
    });
    app.bind(root,'#advance',button=>app.transition('ink',()=>{g.step++;redraw('[data-physical]:not(:disabled), #advance, .wax-target:not(:disabled)');},{from:button,duration:350}));
    if(marking)bindMarks(root,g,redraw);
    const fields=[...root.querySelectorAll('[data-evidence-choice]')];
    fields.forEach(field=>field.addEventListener('change',()=>{
      const review=g.evidence??={};
      review.choices=fields.map(select=>select.value);
      root.querySelector('.evidence-feedback').textContent='已更新交接归类。';
      app.save();
    }));
    app.bind(root,'#handover-guided',()=>{
      if(!g.colorMark||g.crackMark.length!==3||!g.marksOk)return;
      if(evidence){
        const feedback=root.querySelector('.evidence-feedback');
        const choices=fields.map(field=>field.value);
        if(choices.some(value=>!value)){
          feedback.textContent='请给两条记录各选一个标签。';
          fields.find(field=>!field.value)?.focus();
          return;
        }
        const correct=app.culture.checkEvidence(g.opened,choices);
        g.evidence??={};
        g.evidence.firstCorrect??=correct;
        g.evidence.confirmed=correct;
        g.evidence.choices=choices;
        if(!correct){
          feedback.textContent='把亲眼看见的记作「窗口实见」。涉及整块料的延伸或分布，先记作「仍待核对」。';
          app.save();
          return;
        }
      }
      Object.assign(state.jade.rough,{stoneId:stone.id,...(g.opened==='edge'?{cracks:['窗口内见裂']}:{})});
      state.jade.flags.crackDisclosed=true;
      state.handover={from:'act1',to:'act2',disclosed:['裂线标记','色带标记',...(evidence?[evidence.seen]:[])],withheld:[],note:handoverNote,
        evidence:evidence?{opening:g.opened,point:[cut.x,cut.y],seen:evidence.seen,pending:evidence.pending}:null};
      app.go('act2',{seal:'交接'});
    });
  }};

  const handoverNote='白盐沙原石。外皮的裂线与疑似色带已标。打灯能看到透光和白棉，内部走向留给切面核对。';
  function evidenceFields(evidence,review){
    return '<div class="evidence-fields">'+[evidence.seen,evidence.pending].map((line,index)=>
      '<label>'+app.escape(line)+'<select data-evidence-choice="'+index+'"><option value="">选择标签</option>'+
      [['seen','窗口实见'],['pending','仍待核对']].map(([value,name])=>'<option value="'+value+'"'+
      (review?.choices?.[index]===value?' selected':'')+'>'+name+'</option>').join('')+'</select></label>').join('')+'</div>';
  }
  const crackPath=[[71,61],[70,64],[68.65,67],[67.45,70],[66,72],[64.6,75],[63.6,77],[62,80],[61,82]];
  const anchors=[crackPath[1],crackPath[4],crackPath[7]];
  const band=[[32,54],[36,50],[41,48],[45,46],[50,43],[53,45],[51,49],[46,52],[39,55],[35,56]];
  const xy=([x,y])=>({x,y});
  const pair=({x,y})=>[x,y];
  const plot=points=>points.map(p=>p.join(',')).join(' ');
  const gap=([x,y],[u,v])=>Math.hypot(x-u,y-v);
  function snapCrack(point){
    let best={distance:Infinity};
    for(const [index,[x,y]] of crackPath.slice(1).entries()){
      const [a,b]=crackPath[index],dx=x-a,dy=y-b;
      const t=Math.max(0,Math.min(1,((point[0]-a)*dx+(point[1]-b)*dy)/(dx*dx+dy*dy)));
      const at=[a+t*dx,b+t*dy],distance=gap(point,at);
      if(distance<best.distance)best={at,distance,index,t};
    }
    return best;
  }
  function inBand([x,y]){
    return band.reduce((inside,[a,b],i)=>{
      const [c,d]=band[(i+1)%band.length];
      return (b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a?!inside:inside;
    },false);
  }
  function prepareMarks(g){
    if(g.markStep)return;
    if(g.marksOk&&g.crackMark.length>=2){
      g.crackMark=anchors.map(xy);
      if(g.colorMark&&!inBand(pair(g.colorMark)))g.colorMark=null;
      g.markStep=2;
    }else{
      Object.assign(g,{markStep:1,crackMark:[],marksOk:false,colorMark:null});
    }
  }
  function waxLayer(g){
    const points=g.crackMark.map(pair);
    const from=points[0]&&snapCrack(points[0]),to=points.at(-1)&&snapCrack(points.at(-1));
    const traced=points.length===1?[crackPath[0],points[0]]:points.length>1?[crackPath[0],points[0],...crackPath.slice(from.index+1,to.index+1),points.at(-1)]:[];
    const color=g.colorMark;
    return `<div class="wax-layer">
      <svg class="wax-marks" viewBox="0 0 100 100" aria-hidden="true">
        <polyline class="wax-crack-guide" points="${plot(crackPath)}"/>
        ${g.markStep===2&&!color?`<polygon class="wax-band" points="${plot(band)}"/>`:''}
        <polyline class="wax-crack-line" pathLength="1" points="${plot(traced)}"/>
        ${points.map(([x,y])=>`<circle class="wax-dot" cx="${x}" cy="${y}" r="1.15"/>`).join('')}
        ${color?`<g transform="translate(${color.x} ${color.y})"><circle class="wax-color" r="4"/><text y=".35em" text-anchor="middle">色</text></g>`:''}
      </svg>
      ${g.markStep===1?anchors.map(([x,y],i)=>`<button class="wax-target wax-crack-target" type="button" style="--x:${x}%;--y:${y}%" data-wax-target="${i}" aria-label="裂缝第 ${i+1} 个点" ${i!==points.length?'disabled':''} ${i<points.length?'data-done':''}>${i+1}</button>`).join(''):
        !color?'<button class="wax-target wax-color-target" type="button" style="--x:43%;--y:49%" data-wax-target="color" aria-label="标记色带">色</button>':''}
    </div>`;
  }
  let waxAudio;
  function waxTap(){
    if(!window.AudioContext)return;
    try{
      waxAudio??=new AudioContext();
      if(waxAudio.state==='suspended')waxAudio.resume().catch(()=>{});
      const now=waxAudio.currentTime,tap=waxAudio.createOscillator(),gain=waxAudio.createGain();
      tap.type='triangle';
      tap.frequency.setValueAtTime(780,now);
      tap.frequency.exponentialRampToValueAtTime(230,now+.036);
      gain.gain.setValueAtTime(.045,now);
      gain.gain.exponentialRampToValueAtTime(.001,now+.055);
      tap.connect(gain).connect(waxAudio.destination);
      tap.start(now);
      tap.stop(now+.06);
    }catch{/* Audio is optional on browsers that block playback. */}
  }
  function bindMarks(root,g,redraw){
    const targetSelector='.wax-target:not(:disabled)';
    app.bind(root,'#reset-marks',()=>{
      if(g.colorMark)g.colorMark=null;
      else Object.assign(g,{crackMark:[],marksOk:false,markStep:1});
      redraw(targetSelector);
    });
    const layer=root.querySelector('.wax-layer');
    layer.addEventListener('click',event=>{
      if(g.colorMark)return;
      const button=event.target.closest('[data-wax-target]');
      const {left,top,width,height}=layer.getBoundingClientRect();
      const point=button&&(event.detail===0||button.dataset.waxTarget==='color')?(button.dataset.waxTarget==='color'?[43,49]:anchors[Number(button.dataset.waxTarget)]):
        [100*(event.clientX-left)/width,100*(event.clientY-top)/height];
      const hint=root.querySelector('.mark-feedback');
      const completesCrack=g.markStep===1&&g.crackMark.length===2;
      let at=point;
      if(g.markStep===1){
        const snapped=snapCrack(point);
        if(snapped.distance>4){hint.textContent='偏'+(point[0]<snapped.at[0]?'左':'右')+'了，再靠近裂缝一点。';return;}
        const next=g.crackMark.length;
        const nearest=anchors.reduce((best,anchor,i)=>gap(snapped.at,anchor)<gap(snapped.at,anchors[best])?i:best,0);
        if(nearest!==next){hint.textContent='顺序错了，先点裂缝上的第 '+(next+1)+' 个点。';return;}
        at=snapped.at;
        g.crackMark.push(xy(at));
        if(g.crackMark.length===3){g.marksOk=true;g.markStep=2;}
      }else{
        if(!inBand(point)){hint.textContent='这里是白肉，不是色带。往绿的地方移。';return;}
        g.colorMark=xy(point);
      }
      waxTap();
      redraw(g.colorMark?'#handover-guided':targetSelector);
      const updated=root.querySelector('.wax-layer');
      if(completesCrack)updated.querySelector('.wax-crack-line').classList.add('wax-crack-drawing');
      const crumbs=document.createElement('span');
      crumbs.className='wax-crumbs';
      crumbs.setAttribute('aria-hidden','true');
      crumbs.style.left=at[0]+'%';
      crumbs.style.top=at[1]+'%';
      crumbs.innerHTML='<i></i><i></i><i></i><i></i>';
      updated.append(crumbs);
      setTimeout(()=>crumbs.remove(),440);
    });
  }

  const detailLayers=()=>app.inspections.filter(item=>item.targets).map(item=>
      '<div class="stone-detail-reveal reveal-'+item.id+'" data-reveal="'+item.id+'" hidden aria-hidden="true">'+
      app.art('stone-c-detail.jpg','reveal-texture',true)+item.targets.map(target=>
        '<i class="reveal-accent accent-'+target.id+'" data-feature="'+target.id+'" style="--fx:'+target.x+'%;--fy:'+target.y+'%" hidden></i>'
      ).join('')+'</div>'
    ).join('');

  const revealSizes={specks:'10% 10%',band:'19% 10%',crack:'10% 13%',glow:'15% 13%',cotton:'11% 11%',break:'14% 15%'};
  function applyStoneReveal(root,g){
    for(const tool of app.inspections.filter(item=>item.targets)){
      const layer=root.querySelector('[data-reveal="'+tool.id+'"]');
      if(!layer)continue;
      const visible=g.finds[tool.id]??[];
      const targets=tool.targets.filter(target=>visible.includes(target.id));
      layer.hidden=!targets.length;
      layer.dataset.count=String(g.reveals[tool.id]??targets.length);
      layer.style.maskImage=targets.map(target=>'radial-gradient(ellipse '+revealSizes[target.id]+' at '+target.x+'% '+target.y+'%, #000 33%, transparent 100%)').join(', ');
      layer.querySelectorAll('[data-feature]').forEach(mark=>{mark.hidden=!visible.includes(mark.dataset.feature);});
    }
  }
  function bindPhysical(root,tool,g,arm,complete){
    const button=root.querySelector('[data-physical="'+tool.id+'"]');
    const stage=root.querySelector('.workshop-stone');
    const progress=root.querySelector('.inspection-progress'),ghost=root.querySelector('.tool-follow');
    const moveGhost=event=>{ghost.hidden=false;ghost.style.transform='translate('+event.clientX+'px,'+event.clientY+'px)';};
    const optic=stage.querySelector('.inspection-optic'), marks=stage.querySelector('.inspection-marks');
    let active=null,cursor={x:50,y:50},highlightTimer,highlighting=false,finishing=false;
    const flash=optic.querySelector('.inspection-flash');
    const seen=g.finds[tool.id]??=[];
    const renderMarks=()=>{
      marks.innerHTML=(tool.targets??[]).filter(t=>seen.includes(t.id)).map(t=>'<span class="found-marker" style="left:'+t.x+'%;top:'+t.y+'%"></span>').join('');
      if(progress&&tool.targets)progress.textContent='已查看 '+seen.length+' / '+tool.targets.length+' 处'+(seen.length?' · '+tool.targets.find(t=>t.id===seen.at(-1)).label:'');
    };
    renderMarks();
    if(tool.targets&&seen.length===tool.targets.length){complete();return;}
    function end(){active=null;ghost.hidden=true;if(!highlighting)optic.className='inspection-optic';button.classList.remove('held');}
    function inspect(point){
      if(finishing)return;
      cursor=point;
      if(point.x<26||point.x>76||point.y<24||point.y>76){if(!highlighting)optic.className='inspection-optic';return;}
      if(tool.id==='window'){end();armWithSave();return;}
      optic.className='inspection-optic active '+tool.id;
      optic.style.setProperty('--look-x',point.x+'%');optic.style.setProperty('--look-y',point.y+'%');
      const found=tool.targets.find(t=>Math.hypot(point.x-t.x,point.y-t.y)<=8&&!seen.includes(t.id));
      if(!found)return;
      seen.push(found.id);
      g.reveals[tool.id]=(g.reveals[tool.id]||0)+1;
      app.save();renderMarks();applyStoneReveal(root,g);
      flash.style.setProperty('--found-x',found.x+'%');
      flash.style.setProperty('--found-y',found.y+'%');
      flash.getAnimations().forEach(animation=>animation.cancel());
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      flash.animate([{opacity:.9},{opacity:.4,offset:.18},{opacity:.35,offset:.82},{opacity:0}],{duration:1000,easing:reduced?'steps(1,end)':'ease-out'});
      highlighting=true;
      finishing=seen.length===tool.targets.length;
      clearTimeout(highlightTimer);
      highlightTimer=setTimeout(()=>{
        highlighting=false;
        if(!stage.isConnected)return;
        if(finishing){end();complete();}
        else if(active===null&&document.activeElement!==stage)end();
      },1000);
    }
    function armWithSave(){g.armed=true;arm();}
    button.onpointerdown=event=>{
      if(event.button!==0)return;
      active=event.pointerId;
      button.classList.add('held');button.setPointerCapture(event.pointerId);moveGhost(event);
    };
    button.onpointermove=event=>{
      if(active!==event.pointerId)return;
      moveGhost(event);
      const rect=stage.getBoundingClientRect();
      inspect({x:(event.clientX-rect.left)/rect.width*100,y:(event.clientY-rect.top)/rect.height*100});
    };
    button.onpointerup=button.onpointercancel=button.onlostpointercapture=end;
    button.onclick=event=>{
      if(event.detail!==0)return;
      if(tool.id==='window'){armWithSave();return;}
      stage.focus();inspect(cursor);
    };
    stage.onkeydown=event=>{
      const shifts={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]};
      if(event.key==='Escape'){end();button.focus();return;}
      if(!shifts[event.key])return;
      event.preventDefault();
      const [x,y]=shifts[event.key];inspect({x:Math.max(27,Math.min(75,cursor.x+x)),y:Math.max(26,Math.min(74,cursor.y+y))});
    };
  }
})();
