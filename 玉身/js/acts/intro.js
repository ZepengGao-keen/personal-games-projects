(() => {
  const app=YuShen;
  const cards=[
    ['很多年前，一块玉在山里醒来。','它不知道自己是玉。','它只知道冷、重、潮湿。'],
    ['后来，人来了。','他们看它、切它、雕它、卖它、传它。','每一双手，都觉得自己懂它。'],
    ['玉不记得人的名字。','它只记得一双双手。']
  ];
  app.acts.intro={mount(root){
    const s=app.state,index=s.introCard??0;
    root.innerHTML=`<section class="story-intro">${app.art('prologue-mountain.jpg','story-background',true)}
      <div class="story-content"><div class="story-lines">${cards[index].map((line,i)=>'<p style="--line-delay:'+i*.28+'s">'+line+'</p>').join('')}</div>
      ${index===2?app.master('翻到第一页了。先跟矿工上山。','welcome'):''}
      <div class="story-actions"><div data-story-progress-bar><button id="intro-next">${index===2?'跟矿工上山':'继续'}</button>${index<2?'<button class="story-skip" id="intro-skip">跳过</button>':''}</div></div></div>
    </section>`;
    const finish=()=>{s.introSeen=true;app.go('prologue');};
    app.bind(root,'#intro-skip',finish);
    app.bind(root,'#intro-next',()=>{if(index===2){finish();return;}s.introCard=index+1;app.save();app.show('intro','#intro-next');});
  }};
})();
