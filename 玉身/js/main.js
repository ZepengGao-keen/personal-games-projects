(() => {
  const app=YuShen,root=document.querySelector('#screen');
  const names={home:'首页',intro:'引子',prologue:'序章 · 山中来',act1:'第一幕 · 相玉',act2:'第二幕 · 第一刀',act3:'第三幕 · 成器',act4:'第四幕 · 入世',act5:'第五幕 · 传手'};
  let homeSeen=false;
  app.show=(screen,focus)=>{
    app.interruptGesture=null;
    delete document.body.dataset.scene;
    document.body.classList.toggle('story-mode',screen==='intro');
    document.body.classList.toggle('prologue-mode',screen==='prologue');
    document.querySelector('#chapter').textContent=names[screen]||'';
    document.body.classList.toggle('guided-mode',screen==='act1');
    document.body.classList.remove('market-mode');
    if(screen==='home'){
      const saved=app.read();
      app.leaveReplay(saved);
      const complete=saved?.completed===true;
      const pending=saved?.act5?.stage==='pending';
      const primary=complete?'<button data-story-progress id="home-score">查看入藏档案</button><button id="replay">再看一次</button>':
        saved?'<button data-story-progress id="continue">'+(pending?'查看暂缓档案':'继续')+'</button>':'<button data-story-progress id="start">开始看玉</button>';
      root.innerHTML=`<section class="hero home-keyart" data-enter="${homeSeen?'off':'on'}" data-visual>${app.art('home-keyart.jpg','home-art',true)}
        <div class="wrap home-frame"><div class="hero-text home-copy">
          <h1 tabindex="-1">玉身</h1><p class="home-subtitle">一块翡翠的五次转手</p>
          <p>从溪谷看料，到博物馆入藏。亲手决定如何雕琢这块玉，又给下一双手留下什么。</p>
          <div class="actions home-actions">${primary}${saved?'<button id="home-more">更多</button>':''}</div>
          ${saved?`<p class="home-save">存档 · ${complete?'正式入藏':pending?'暂缓入藏':names[saved.screen]??'已保存'}</p>`:''}
          <p class="home-author">5 幕翡翠叙事解谜</p>
          <p class="home-disclosure">场口、人物、价格和证书均为教学虚构。</p>
        </div></div></section>`;
      homeSeen=true;
      app.bind(root,'#start',()=>{app.state=app.fresh();app.go('intro');});
      app.bind(root,'#continue',()=>{app.state=app.read();if(app.state)app.show(app.state.screen,'h1');});
      app.bind(root,'#replay',()=>app.startReplay());
      app.bind(root,'#home-score',()=>{app.state=saved;app.show('act5','#handoff-finale-title');});
      app.bind(root,'#home-more',()=>{
        const more=app.modal('更多','<button id="restart">重新开始</button>');
        app.bind(more,'#restart',()=>{
          const restart=()=>{app.reset();app.state=app.fresh();app.go('intro');};
          app.close();
          const d=app.modal('重新开始','<p>这会清除你当前的存档，没有办法找回。</p><button id="confirm-reset">清除存档并开始</button>');
          d.querySelector('#confirm-reset').onclick=()=>{app.close();restart();};
        });
      });
    }else if(app.acts[screen])app.acts[screen].mount(root);
    else root.innerHTML='<p class="eyebrow">'+names[screen]+'</p><h1 tabindex="-1">下一幕开发中</h1><section class="paper"><h2>切料师只看到这些</h2>'+app.summary(app.state.handover)+'</section>';
    app.stageGuide(screen,root);
    if(focus){
      const target=root.querySelector(focus);
      if(target){target.setAttribute('data-focus-after','');if(!root.inert)target.focus();}
    }
    else window.scrollTo(0,0);
  };
  document.querySelector('#home-link').onclick=event=>{
    event.preventDefault();
    if(document.body.hasAttribute('aria-busy'))return;
    if(app.interruptGesture){app.interruptGesture();app.save();}
    app.show('home');
  };
  document.querySelector('#ledger').onclick=()=>{
    const jade=(app.state||app.read())?.jade,origin=jade?.origin,r=jade?.rough;
    const output=(label,value)=>'<dt>'+label+'</dt><dd>'+app.escape(value??'未确认')+'</dd>';
    app.modal('玉谱','<p>玉谱记着这块玉到目前为止确认过的信息。</p><small>种水是玉的质地和透明度。棉是玉里的白色絮状物。</small><dl>'+output('来源',origin&&origin.site+' · '+origin.type)+output('皮壳与重量',origin&&app.crust(origin.crust)+' · '+origin.weight+' 公斤')+output('已接原石',r?.stoneId?app.sample(r.stoneId):null)+output('质地和透明度（种水）',r?.species)+output('颜色',r?.color)+output('裂',r?.cracks?r.cracks.length?r.cracks.join('、'):'无裂':null)+output('棉',r?.inclusions===undefined?null:r.inclusions+' 处')+output('知识卡',(app.state||app.read())?.knowledge.length??0)+'</dl><h3>当前交接</h3>'+app.summary((app.state||app.read())?.handover));
  };
  document.querySelector('#knowledge').onclick=()=>{
    const known=(app.state||app.read())?.knowledge||[];
    app.modal('知识档案 · '+known.length+' / '+app.KNOWLEDGE.length,app.KNOWLEDGE.map(card=>'<section class="knowledge"><h3>'+card.title+'</h3>'+(known.includes(card.id)?'<p>'+card.text+'</p><small>'+card.source+'</small>':'<small>继续往下玩，这张卡会解锁。</small>')+'</section>').join(''));
  };
  app.show('home');
})();
