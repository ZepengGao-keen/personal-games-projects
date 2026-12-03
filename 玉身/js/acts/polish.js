(() => {
  const app=YuShen;
  const grits={rough:'粗磨',fine:'细磨',polish:'抛光'};
  const tools={rough:'polish-rough.png',fine:'polish-fine.png',polish:'polish-wheel.png'};
  const durations={rough:720,fine:580,polish:620};
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function gritEffect(grit){
    const particles=Array.from({length:12},(_,i)=>{
      const angle=i*Math.PI/6,radius=(grit==='rough'?32:20)+(i%3)*8;
      return `<i class="polish-particle" style="--dx:${Math.cos(angle)*radius}px;--dy:${Math.sin(angle)*radius}px;--lag:${i%4*24}ms"></i>`;
    }).join('');
    return `<span class="polish-effect polish-effect-${grit}" aria-hidden="true" style="--grind-time:${durations[grit]}ms">
      <i class="polish-effect-light"></i>
      ${app.art(tools[grit],'polish-effect-tool',true)}${particles}
    </span>`;
  }
  const defects=[
    {id:'deep',grit:'rough',label:'深锯痕'},
    {id:'medium',grit:'fine',label:'中划痕'},
    {id:'haze',grit:'polish',label:'雾面'}
  ];
  const messages={
    deep:{fine:'这道痕深，细磨带不走。换粗磨。',polish:'深锯痕要先用粗磨，抛光盖不住凹痕。'},
    medium:{rough:'这道划痕用细磨就够了，粗磨会添新粗纹。',polish:'抛光跳过了细磨，雾面会花。先用细磨。'},
    haze:{rough:'这层雾很浅，粗磨会留下新划痕。换抛光去雾。',fine:'这是表面发白的细雾，换抛光。'}
  };
  const blankWipe=()=>({progress:0,speed:0,done:false});
  const matchesArt=()=>app.art('polish-marks.jpg','polish-photo',true);
  const count=24,minDuration=440,maxDuration=4200,holdLimit=1450;
  const startTolerance=12,pathTolerance=5.2;
  const scene=(html,master)=>`<div class="craft-layout"><section class="craft-work polish-work">${html}</section><aside class="craft-notes">${app.master(master)}</aside></div>`;

  app.mountPolish=(content,state,redraw,finish)=>{
    if(!state.polish){
      state.polish={marks:Object.fromEntries(defects.map(({id},i)=>[id,i<(state.polishStep??0)])),selectedGrit:null,wipe:blankWipe(),result:null};
      delete state.polishStep;delete state.grit;
      app.save();
    }
    const p=state.polish;
    const complete=defects.every(({id})=>p.marks[id]);
    if(p.result==='clean'){
      content.innerHTML=scene(`<div class="polish-compare">
        <figure>${matchesArt()}<figcaption>打磨前 · 三种痕</figcaption></figure>
        <figure>${app.art('polish-clean.jpg','polish-photo',true)}<figcaption>收光后 · 温润玉面</figcaption></figure>
        </div><p>深痕用粗磨，中痕用细磨，雾面用抛光。收光一次，光泽均匀。</p>
        <button data-story-progress id="craft-finish-polish">进入配座与穿绳</button>`,'斜着看，反光柔和，深痕和细划痕都不抢光。');
      app.bind(content,'#craft-finish-polish',finish);
      return;
    }
    if(!complete){
      content.innerHTML=scene(`<div class="polish-surface">${matchesArt()}
        ${defects.map(({id,label},i)=>`<button type="button" class="polish-mark" data-polish-mark="${id}" ${p.marks[id]?'disabled':''}>
          <small><span>${p.marks[id]?'✓':i+1}</span>${label}</small></button>`).join('')}
        </div><div class="polish-grits" aria-label="磨料">${Object.entries(grits).map(([id,label])=>
          `<button type="button" data-polish-grit="${id}" aria-pressed="${p.selectedGrit===id}">${app.art(tools[id],'polish-grit-icon',true)}<span>${label}</span></button>`).join('')}</div>
        <p class="polish-feedback" role="status">把磨料拖到对应编号上。也可以先选磨料，再点痕迹。</p>`,
      '借斜光看这三道痕。磨料太细，带不走深痕；太粗，又会添新痕。');
      const feedback=content.querySelector('.polish-feedback');
      let drag=null,ignoreClick=false,working=false;
      function select(grit){
        p.selectedGrit=grit;app.save();
        content.querySelectorAll('[data-polish-grit]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.polishGrit===grit)));
      }
      function match(target){
        if(!target||target.disabled||working)return;
        const {id,grit,label}=defects.find(item=>item.id===target.dataset.polishMark);
        if(!p.selectedGrit){feedback.textContent='先选一种磨料，再点这道痕。';return;}
        if(p.selectedGrit!==grit){
          feedback.textContent=messages[id][p.selectedGrit];
          content.querySelector('.master-speech p').textContent=feedback.textContent;
          return;
        }
        const completeMark=()=>{
          if(!target.isConnected)return;
          p.marks[id]=true;p.selectedGrit=null;app.save();
          feedback.textContent=label+'磨掉了。';
          target.querySelector('.polish-effect')?.remove();
          target.classList.remove('polish-mark-working');
          target.removeAttribute('aria-busy');
          target.disabled=true;
          target.querySelector('small span').textContent='✓';
          content.querySelectorAll('[data-polish-grit]').forEach(button=>button.setAttribute('aria-pressed','false'));
          working=false;
          if(defects.every(item=>p.marks[item.id]))redraw('#polish-arc');
        };
        if(reduced()){completeMark();return;}
        working=true;
        target.setAttribute('aria-busy','true');
        target.classList.add('polish-mark-working');
        target.style.setProperty('--grind-time',durations[grit]+'ms');
        target.insertAdjacentHTML('beforeend',gritEffect(grit));
        feedback.textContent=grits[grit]+'正在处理'+label+'。';
        setTimeout(completeMark,durations[grit]);

      }
      content.querySelectorAll('[data-polish-grit]').forEach(button=>{
        button.onclick=event=>{if(working)return;if(ignoreClick&&event.detail){ignoreClick=false;return;}select(button.dataset.polishGrit);feedback.textContent='已选'+grits[p.selectedGrit]+'，请放到对应的痕迹。';};
        button.onpointerdown=event=>{
          if(event.button!==0||drag||working)return;
          ignoreClick=false;
          drag={id:event.pointerId,x:event.clientX,y:event.clientY,grit:button.dataset.polishGrit,ghost:null};
          button.setPointerCapture(event.pointerId);
        };
        button.onpointermove=event=>{
          if(drag?.id!==event.pointerId)return;
          if(!drag.ghost&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>7){
            select(drag.grit);
            drag.ghost=document.createElement('span');drag.ghost.className='polish-grit-ghost';
            drag.ghost.innerHTML=app.art(tools[drag.grit],'polish-grit-icon',true)+grits[drag.grit];content.append(drag.ghost);
          }
          if(drag.ghost){
            drag.ghost.style.left=event.clientX+'px';
            drag.ghost.style.top=event.clientY+'px';
          }
        };
        button.onpointerup=event=>{
          if(drag?.id!==event.pointerId)return;
          const moved=Boolean(drag.ghost);
          drag.ghost?.remove();drag=null;
          if(!moved)return;
          ignoreClick=true;
          const target=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-polish-mark]');
          if(target)match(target);
          else feedback.textContent='把磨料放到玉面上的编号处。';
        };
        button.onpointercancel=()=>{drag?.ghost?.remove();drag=null;};
      });
      app.bind(content,'[data-polish-mark]',match);
      return;
    }
    mountWipe(content,p,redraw);
  };

  function mountWipe(content,p,redraw){
    const issue=p.result==='over'?'这里停太久，玉面磨得过亮，不自然。退回收光前，匀速再走一遍。':'走得太快，光泽不匀。退回收光前，放慢一点再走。';
    content.innerHTML=scene(`<div class="polish-surface polish-wipe">
      ${app.art('polish-clean.jpg','polish-photo',true)}
      <svg id="polish-arc" viewBox="0 0 100 56" tabindex="0" aria-label="收光弧线，从金点开始匀速拖动。也可以按住空格走弧线。">
        <path class="polish-arc-guide" d="M19 40 Q50 5 81 40"/>
        <path class="polish-arc-trail" d="M19 40 Q50 5 81 40"/>
        <path class="polish-arc-progress" d="M19 40 Q50 5 81 40" pathLength="1"/>
        <circle class="polish-arc-dot" r="2"/>
        <g class="polish-wheel-carriage"><image class="polish-wheel-cursor" href="assets/art/b2/polish-wheel.png" x="-8.5" y="-8.5" width="17" height="17"/></g>
      </svg></div>
      <p class="polish-feedback" role="status">${p.result?issue:'三道痕都磨掉了。现在从金点沿弧线收一次光。'}</p>
      ${p.result?'<button id="polish-retry">退回收光前</button>':''}`,
    '沿弧线匀速走一遍。别一掠而过，也别在同一处停太久。');
    app.bind(content,'#polish-retry',()=>{app.syncStats(app.state).act3PolishRetries++;p.wipe=blankWipe();p.result=null;redraw('#polish-arc');});
    const svg=content.querySelector('#polish-arc'),guide=svg.querySelector('.polish-arc-guide');
    const length=guide.getTotalLength();
    const path=Array.from({length:count+1},(_,i)=>guide.getPointAtLength(length*i/count));
    const progress=svg.querySelector('.polish-arc-progress'),dot=svg.querySelector('.polish-arc-dot'),wheel=svg.querySelector('.polish-wheel-cursor');
    const carriage=svg.querySelector('.polish-wheel-carriage'),trail=svg.querySelector('.polish-arc-trail');
    const feedback=content.querySelector('.polish-feedback');
    let gesture=null,holdTimer=null,keyTimer=null;
    const step=()=>Math.min(count,Math.round(p.wipe.progress*count));
    const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
    function render(){
      const at=path[step()];
      progress.style.strokeDasharray=p.wipe.progress+' 1';
      dot.setAttribute('cx',at.x);dot.setAttribute('cy',at.y);
      carriage.setAttribute('transform',`translate(${at.x} ${at.y-4.5})`);
      if(reduced())return;
      wheel.setAttribute('transform',`rotate(${gesture?p.wipe.progress*500:0})`);
      const end=step();
      trail.setAttribute('d',gesture&&end>0?path.slice(Math.max(0,end-6),end+1)
        .map((point,index)=>`${index?'L':'M'}${point.x} ${point.y}`).join(' '):'');
    }
    render();
    if(p.result)return;
    const pointer=event=>new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const duration=()=>gesture.before+performance.now()-gesture.start;
    function recordTime(time){
      p.wipe.speed=time?1000*p.wipe.progress/time:0;
    }
    function stop(){
      clearTimeout(holdTimer);clearInterval(keyTimer);gesture=null;
    }
    function conclude(kind){
      stop();
      if(!svg.isConnected)return;
      p.wipe.done=true;p.result=kind;
      redraw(kind==='clean'?'#craft-finish-polish':'#polish-retry');
    }
    function startGesture(id,point){
      gesture={id,point,holdAnchor:point,start:performance.now(),before:p.wipe.speed?1000*p.wipe.progress/p.wipe.speed:0,checkpoint:{...p.wipe}};
      holdTimer=setTimeout(()=>conclude('over'),holdLimit);
    }
    app.interruptGesture=()=>{
      if(!gesture)return;
      p.wipe=gesture.checkpoint;
      stop();
    };
    function advance(point){
      const previous=gesture.point,before=step();
      // Interpolate pointer events so the same arc works with mouse and touch sampling rates.
      const moves=Math.max(1,Math.ceil(gap(previous,point)/1.1));
      for(let i=1;i<=moves&&step()<count;i++){
        const t=i/moves,probe={x:previous.x+(point.x-previous.x)*t,y:previous.y+(point.y-previous.y)*t};
        if(gap(probe,path[step()+1])<pathTolerance)p.wipe.progress=(step()+1)/count;
      }
      if(step()>before||gap(gesture.holdAnchor,point)>2){
        gesture.holdAnchor=point;
        clearTimeout(holdTimer);holdTimer=setTimeout(()=>conclude('over'),holdLimit);
      }
      gesture.point=point;
      const time=duration();
      recordTime(time);app.save();render();
      if(time>maxDuration)conclude('over');
      else if(step()===count)conclude(time<minDuration?'uneven':'clean');
    }
    svg.onpointerdown=event=>{
      if(event.button!==0||gesture)return;
      const loc=pointer(event);
      if(gap(loc,path[step()])>startTolerance){feedback.textContent='先把皮轮放到金色起点。';return;}
      svg.setPointerCapture(event.pointerId);startGesture(event.pointerId,loc);
    };
    svg.onpointermove=event=>{if(gesture?.id===event.pointerId)advance(pointer(event));};
    const release=event=>{
      if(gesture?.id!==event.pointerId)return;
      recordTime(duration());stop();app.save();render();
      feedback.textContent='从停下的金点继续，沿弧线匀速拖动。';
    };
    svg.onpointerup=release;svg.onpointercancel=release;svg.onlostpointercapture=release;
    svg.onkeydown=event=>{
      if(event.key!==' '||gesture||event.repeat)return;
      event.preventDefault();startGesture('keyboard',path[step()]);
      keyTimer=setInterval(()=>{if(svg.isConnected&&gesture)advance(path[step()+1]);else stop();},50);
    };
    svg.onkeyup=event=>{if(event.key===' '&&gesture?.id==='keyboard'){event.preventDefault();release({pointerId:'keyboard'});}};
    svg.onblur=()=>{if(gesture?.id==='keyboard')release({pointerId:'keyboard'});};
  }
})();
