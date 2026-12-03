(() => {
  const app=YuShen;
  const stops=[
    {name:'山坡',file:'site-slope.jpg',prompt:'沿着岩壁看一眼。我想让你留意：石头是怎么露出来的？',action:'查看山坡岩面',observation:'石块棱角分明，外皮粗糙，边上有裂。',lesson:'直接从山体里开采出来的料，叫山石。外皮和裂能给线索；里面的颜色、裂有多深，这里看不出来。'},
    {name:'溪谷',file:'site-valley.jpg',prompt:'走到水边浅滩，看看水里这些石头的形状。',action:'查看溪边卵石',observation:'石头被磨得比较圆。表面湿亮，水下看不清里面。',lesson:'被溪水冲来、磨圆的料，叫水石。圆润、湿亮只是外观，不能说明里面的玉肉好坏。'},
    {name:'老坑',file:'site-oldpit.jpg',prompt:'停在旧坑口，看看留下的围岩和碎石。',action:'查看坑口岩层',observation:'坑口露着深浅不一的岩层，地上有风化的碎石。',lesson:'老坑是以前开采过的地点。知道石头从哪来，有助于追查来源；这一块料好不好，还要看它本身。'}
  ];
  app.acts.prologue={mount(root){
    const s=app.state,visit=s.fieldVisit??={index:-1,seen:false};
    const stop=stops[visit.index],next=stops[visit.index+1];
    const redraw=focus=>{app.save();app.show('prologue',focus);};
    const move=button=>app.transition('ink',()=>{visit.index++;visit.seen=false;redraw('#observe-site');},{from:button,duration:430});
    root.innerHTML=`<section class="prologue-scene field-route field-${visit.index} ${visit.seen?'observing':''}">${app.art(stop?.file??'prologue-mountain.jpg','mountain-art',true)}
      <div class="mountain-hud"><strong>序章 · 山中来</strong><span>${stop?(visit.index+1)+'/3 · '+stop.name:'跟矿工走一段山路'}</span><button id="mountain-terms">术语</button><button id="mountain-ledger">玉谱</button></div>
      <div class="mountain-content field-intro"><div class="field-caption">
      <h1>${stop?.name??'山中来'}</h1>
      ${stop?`${app.master(visit.seen&&!next?'三处都看过了。矿工带来一块溪谷石，我们到摊位上看看它的外皮。':stop.prompt,visit.seen?'reflect':'guide')}${visit.seen?`<div class="field-observation"><p><strong>看到的</strong> ${stop.observation}</p><p><strong>能知道的</strong> ${stop.lesson}</p></div>${next?'<button data-story-progress id="walk-site">前往'+next.name+'</button>':'<button data-story-progress id="take-rough">接过溪谷原石</button>'}`:'<button data-story-progress id="observe-site">'+stop.action+'</button>'}`:
      app.master('我们先跟矿工走三个地方：山坡、溪谷、老坑口。每到一处，看看石头长什么样、从哪里来。','welcome')+'<button data-story-progress id="walk-site">前往山坡</button>'}
      </div></div></section>`;
    app.bindTerms(root);
    app.bind(root,'#mountain-terms',app.showTerms);
    app.bind(root,'#mountain-ledger',()=>document.querySelector('#ledger').click());
    app.bind(root,'#walk-site',move);
    app.bind(root,'#observe-site',button=>{
      button.disabled=true;
      const scene=root.querySelector('.field-route');
      scene.classList.add('observing');
      const finish=()=>{
        if(!scene.isConnected)return;
        visit.seen=true;app.unlock('origin');redraw(next?'#walk-site':'#take-rough');
      };
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();
      else setTimeout(finish,1080);
    });
    app.bind(root,'#take-rough',()=>{
      const stone=app.STONES.C;
      s.originStone=stone.id;s.jade.origin={site:'溪谷',type:'水石',crust:stone.crust,weight:stone.weight};
      s.handover={from:'prologue',to:'act1',disclosed:['从溪谷取料'],withheld:[],note:'这块在溪谷找到，形状较圆。带到桌上看外皮。'};
      app.go('act1');
    });
  }};
})();
