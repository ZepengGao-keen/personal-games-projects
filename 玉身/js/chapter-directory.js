(() => {
  const app=YuShen,root=document.querySelector('#screen');
  const chapters={
    intro:'剧情引子',
    prologue:'序章 · 山中来',
    act1:'第一幕 · 相玉',
    act2:'第二幕 · 第一刀',
    act3:'第三幕 · 成器',
    act4:'第四幕 · 入世',
    act5:'第五幕 · 传手'
  };
  const toolbar={
    home:()=>document.querySelector('header nav'),
    intro:()=>root.querySelector('.story-actions'),
    prologue:()=>root.querySelector('.mountain-hud'),
    act1:()=>root.querySelector('.guide-hud'),
    act2:()=>root.querySelector('.cut-top'),
    act3:()=>root.querySelector('.craft-top'),
    act4:()=>root.querySelector('.archive-top'),
    act5:()=>root.querySelector('.handoff-top')
  };
  const show=app.show,save=app.save;
  let screen='home',original=null;

  function addDirectory(){
    const bar=toolbar[screen]?.()??document.querySelector('header nav');
    const old=document.querySelector('#chapter-directory');
    old?.remove();
    if(root.querySelector('.handoff-finale'))return;
    const button=document.createElement('button');
    button.type='button';
    button.id='chapter-directory';
    button.textContent='目录';
    button.setAttribute('aria-haspopup','dialog');
    button.onclick=openDirectory;
    bar.append(button);
    if(screen==='home')return;
    bar.classList.add('chapter-toolbar');
    const act=screen.match(/^act([1-5])$/);
    if(act){
      const progress=document.createElement('button');
      progress.className='chapter-count';
      progress.type='button';
      const step='第 '+act[1]+' / 5 幕';
      progress.textContent=step;
      progress.setAttribute('aria-label',step+'，查看当前目标与累计得分');
      progress.setAttribute('aria-haspopup','dialog');
      progress.onclick=()=>app.modal('本步目标',`<p>玉身评累计 ${app.finaleScore(app.state).total} / 100</p>`+
        (root.querySelector('.stage-goal')?.innerHTML??'<p>查看当前操作区的提示。</p>'));
      bar.append(progress);
      const score=document.createElement('span');
      score.className='chapter-score';
      score.setAttribute('aria-label','玉身评累计得分');
      bar.append(score);
      showRunningScore();
    }
    if(['act3','act4','act5'].includes(screen)){
      const knowledge=document.createElement('button');
      knowledge.type='button';
      knowledge.textContent='知识卡';
      knowledge.onclick=()=>document.querySelector('#knowledge').click();
      bar.append(knowledge);
    }
    const pause=document.createElement('button');
    pause.type='button';
    pause.id='chapter-pause';
    pause.setAttribute('aria-haspopup','dialog');
    pause.textContent='暂停';
    pause.onclick=openPause;
    bar.append(pause);
  }
  function showRunningScore(){
    const score=root.querySelector('.chapter-score');
    if(!score||!app.state)return;
    const value=app.finaleScore(app.state).total+' 分';
    if(score.textContent!==value)score.textContent=value;
  }
  function openPause(){
    if(screen==='home'||root.querySelector('.handoff-finale')||document.body.hasAttribute('aria-busy'))return;
    const dialog=document.querySelector('#dialog');
    if(dialog.open)return;
    app.interruptGesture?.();
    app.save();
    app.show(screen,'#chapter-pause');
    root.querySelector('#chapter-pause')?.focus({preventScroll:true});
    const modal=app.modal('已暂停',`<p>${chapters[screen]}已停在上次确认的步骤。</p>
      <div class="pause-actions"><button id="pause-resume" autofocus>继续本步</button><button id="pause-home">返回首页</button></div>`);
    modal.querySelector('[data-close]').hidden=true;
    app.bind(modal,'#pause-resume',app.close);
    app.bind(modal,'#pause-home',()=>{app.close();app.show('home','h1');});
  }
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||screen==='home'||document.querySelector('#dialog').open||root.querySelector('.handoff-finale'))return;
    event.preventDefault();
    openPause();
  });
  function restore(){
    const previous=original;
    original=null;
    app.state=previous.state;
    return previous.screen;
  }
  app.show=(next,focus)=>{
    if(next==='home'&&original)restore();
    show(next,focus);
    screen=next;
    addDirectory();
  };
  app.save=()=>{
    if(!original)save();
    showRunningScore();
  };

  function jump(next){
    original??={screen,state:app.state};
    const s=app.fresh();
    s.screen=next;
    if(['act1','act2','act3'].includes(next)){
      const stone=app.STONES.C;
      s.introSeen=true;
      s.originStone=stone.id;
      s.jade.origin={site:'溪谷',type:'水石',crust:stone.crust,weight:stone.weight};
    }
    if(next==='act3'){
      const previous=original.state?.act2??app.read()?.act2;
      const template=['bracelet','plaque','beads'].includes(previous?.template)?previous.template:'plaque';
      s.act2={stage:'select',template,result1:{color:previous?.result1?.color??{bracelet:62,plaque:71,beads:48}[template]},attempts:0,tried:[]};
    }
    if(next==='act4'||next==='act5'){
      const earlier=original.state??app.read();
      if(earlier?.act2)s.act2={template:earlier.act2.template};
      if(earlier?.act3?.result)s.act3={result:{...earlier.act3.result}};
      if(next==='act5'&&earlier?.act4)s.act4=structuredClone(earlier.act4);
    }
    app.state=s;
    app.preload(next);
    app.show(next,'h1, #chapter-directory');
  }
  function openDirectory(){
    if(document.body.hasAttribute('aria-busy'))return;
    const modal=app.modal('临时章节目录',`<p>从所选章节的开头预览。预览里的操作不会写入你的存档。</p>
      <div class="chapter-directory-list">${Object.entries(chapters).map(([id,label])=>
        `<button type="button" data-directory-chapter="${id}">${label}</button>`).join('')}
      ${original?'<button type="button" id="chapter-directory-return">返回原进度</button>':''}</div>`);
    app.bind(modal,'[data-directory-chapter]',button=>{
      app.close();
      jump(button.dataset.directoryChapter);
    });
    app.bind(modal,'#chapter-directory-return',()=>{
      app.close();
      app.show(restore(),'h1, #chapter-directory');
    });
  }

  addDirectory();
  const preview=new URLSearchParams(location.search).get('preview');
  if(Object.hasOwn(chapters,preview)){
    history.replaceState(history.state,'',location.pathname+location.hash);
    jump(preview);
  }
})();
