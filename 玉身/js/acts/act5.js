(() => {
  const app=YuShen;
  const pieces={
    bracelet:{name:'手镯与镯心牌',chip:'镯心牌角',chipSize:'约 2 mm',damage:[89,18],print:[78,21]},
    plaque:{name:'玉牌',chip:'牌角',chipSize:'约 2 mm',damage:[88,13],print:[79,14]},
    beads:{name:'珠串与小勒子',chip:'小勒子的边',chipSize:'约 1 mm',damage:[87,25],print:[81,22]}
  };
  const motifs={bats:['五福捧寿','wufu'],plain:['平安无事','plain'],hills:['山水','landscape']};
  const captions={type:'器型',motif:'纹样',material:'材质',craft:'工艺',flaw:'瑕疵',source:'来源'};
  const titles={intake:'接件与状况检查',materials:'修复材料',join:'拼合保压',fill:'可识别补配',rubbing:'留一张拓片',accession:'永久入藏',result:'归藏'};
  const materials=[
    ['可逆树脂胶（B-72 类）','以后还能再处理，耐老化。用来拼接断口。','师傅选用'],
    ['可逆填充膏','能拆，能辨认。用来补齐局部缺口。','师傅选用'],
    ['环氧树脂','强度高，多数很难逆转，老化后难拆。','不用于本件'],
    ['502（氰基丙烯酸酯）','干得快、较脆，固化后难以逆转。','不用于本件']
  ];
  const inspectionTools={
    light:{name:'手电 · 侧光',art:'tool-light.png'},
    lens:{name:'放大镜',art:'tool-magnifier.png'}
  };
  const materialText=materials.slice(0,2).map(item=>item[0]).join('＋');
  const oldCrack='M88 28l1.1 2.8-.35 2.8 1.25 2.9';
  const oldDamage='右缘轻微裂，已填';
  const closingLine='玉不记得人的名字。它只记得一双双手。';
  const story=closingLine+'现在，这双手不是你的了。';
  const freshRubbing=()=>({coverage:0,result:null,attempts:0,cells:[]});
  const rubbingLabels={old:'旧裂',patch:'补配边界'};
  const rubbingText={clear:'轮廓、旧裂和补配边界都能辨认。',heavy:'墨覆盖太多，轮廓发糊。',light:'墨覆盖太少，拓片偏淡。',missing:'墨量合适，关键痕迹还没拓全。'};
  const freshJoin=()=>({pressure:0,result:null});
  const rows=entries=>'<dl class="handoff-list">'+entries.map(([key,value])=>'<div><dt>'+app.escape(key)+'</dt><dd>'+app.escape(value)+'</dd></div>').join('')+'</dl>';
  const image=(name,role='handoff-art')=>app.art(name+'.jpg',role,true);
  const collegeDate=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const info=(main,aside)=>'<div class="handoff-grid"><section class="handoff-panel">'+main+'</section><aside>'+aside+'</aside></div>';
  const fallbackLabel=(type,motif)=>({type:pieces[type].name,motif:motifs[motif][0],material:'翡翠',craft:motif==='plain'?'素面 · 温润抛光':'线刻 · 温润抛光',flaw:oldDamage,source:'溪谷原石 → 切料 → 成器 → 入档'});

  function initialize(state){
    const type=state.act4?.type??state.act2?.template,motif=state.act4?.motif??state.act3?.result?.motif;
    const safeType=Object.hasOwn(pieces,type)?type:'plaque',safeMotif=Object.hasOwn(motifs,motif)?motif:'plain';
    return {stage:'intake',type:safeType,motif:safeMotif,archiveNo:state.act4?.archiveNo??('YJ-2026-'+safeType.toUpperCase()+'-临时'),
      label:{...fallbackLabel(safeType,safeMotif),...state.act4?.label},opened:false,tool:null,foundOld:false,foundNew:false,
      materialPicked:false,join:freshJoin(),fillDone:false,rubbing:freshRubbing(),report:null};
  }
  function crateArt(art,mode=''){
    return `<div class="handoff-crate ${mode}" aria-hidden="true">
      <div class="handoff-crate-tray"><div class="handoff-crate-foam">${image(art,'handoff-crate-jade')}</div></div>
      <div class="handoff-crate-lid"><i></i></div><div class="handoff-crate-latch"></div>
    </div>`;
  }
  const padArt=()=>`<g class="handoff-pad-body"><path class="handoff-pad-grip" d="M-3 -10Q-4 -16 0 -16Q4 -16 3 -10"/>
    <path class="handoff-pad-cloth" d="M-3 -11Q-1 -12 3 -11Q9 -8 9 -3Q9 1 0 1Q-9 1 -9 -3Q-9 -8 -3 -11Z"/>
    <path class="handoff-pad-tie" d="M-4 -10Q0 -8 4 -10M0 -9l-2 4m2-4 3 3"/>
    <path class="handoff-pad-fold" d="M-3 -7q-3 4 0 7m5-7q3 5 0 7M-7 -3q7 4 14 0"/></g>`;

  function objectView(s,piece,art,patched=false){
    const [x,y]=piece.damage;
    return `<div class="handoff-object">
      ${image(art)}
      <svg viewBox="0 0 100 56.25" aria-hidden="true" class="handoff-damage">
        ${s.tool==='light'||s.foundOld||patched?`<path class="handoff-old-line" d="${oldCrack}"/>`:''}
        ${s.tool==='lens'||s.foundNew||patched?`<path class="${patched?'handoff-patch':'handoff-chip'}"
          d="M${x-2} ${y-1}l5 -1.4-1 4.9-2 .7Z"/>`:''}
      </svg>
      ${!patched?app.inspectionFx(art+'.jpg','chip-detail.jpg',`<path d="${oldCrack}"/>`):''}
      ${!patched&&(s.tool==='light'||s.foundOld)?`<button class="handoff-marker handoff-marker-old" data-handoff-mark="old"
        aria-pressed="${s.foundOld}">${s.foundOld?'✓ 旧裂':'点击登记旧裂'}</button>`:''}
      ${!patched&&(s.tool==='lens'||s.foundNew)?`<button class="handoff-marker handoff-marker-new" data-handoff-mark="new"
        style="--mark-x:${x}%;--mark-y:${y/56.25*100}%" aria-pressed="${s.foundNew}">${s.foundNew?'✓ 新崩角':'点击登记新崩角'}</button>`:''}
    </div>`;
  }
  function report(s){
    const r=s.report;
    return `<section class="handoff-paper"><div class="handoff-paper-bg">${image('condition-report')}</div><h2>状况报告</h2>
      ${rows([['档案号',s.archiveNo],['旧裂',r.old],['新伤',r.fresh],['修复材料',r.materials],['日期',r.date],
       ['可逆',r.reversible],['传拓',r.rubbing]])}<figure class="handoff-report-print">${printSheet(s,true)}<figcaption>实线是轮廓、旧裂和新崩角，虚线是补配边界。</figcaption></figure></section>`;
  }
  function pieceOutline(type){
    if(type==='bracelet')return '<circle cx="36" cy="28" r="18"/><circle cx="36" cy="28" r="12"/><rect x="62" y="20" width="21" height="16" rx="2"/>';
    if(type==='beads')return Array.from({length:9},(_,i)=>{
      const a=i*Math.PI*2/9;
      return `<circle cx="${35+15*Math.cos(a)}" cy="${28+15*Math.sin(a)}" r="4.7"/>`;
    }).join('')+'<path d="M69 20Q79 16 82 21L83 35Q79 40 69 36Z"/>';
    return '<rect x="21" y="13" width="60" height="31" rx="4"/>';
  }
  function printSheet(s,final=false){
    const [x,y]=pieces[s.type].print;
    return `<svg class="handoff-print ${final?'handoff-print-final':''}" viewBox="0 0 100 56" aria-label="拓片，记录器型、旧裂、新崩角和补配边界">
      <rect class="handoff-print-paper" x="1" y="1" width="98" height="54" rx="1"/>
      <g class="handoff-print-shape" data-ink="${s.rubbing.result??'blank'}">
        ${pieceOutline(s.type)}<path data-printed="${s.rubbing.marks?.old??true}" d="M75 27l1 2-1 2 1 3"/><path transform="translate(${x} ${y})" d="M-1 0l3 2-2 3z"/>
        <path data-printed="${s.rubbing.marks?.patch??true}" transform="translate(${x} ${y})" d="M-3 -1l5 2-2 5-3 -1z" stroke-dasharray="1 1"/>
      </g><g class="handoff-ink-cells"></g>
    </svg>`;
  }

  app.acts.act5={mount(root){
    const state=app.state,s=state.act5??=initialize(state);
    app.unlock('provenance','value');
    const piece=pieces[s.type],art=`finished-${s.type}-${motifs[s.motif][1]}`;
    if(s.stage==='ended'||s.stage==='pending'){
      const pending=s.stage==='pending';
      state.score??=app.finaleScore(state);
      const {total,title,comment,dimensions,retries}=state.score;
      const prior=s.submissions??[];
      app.save();
      root.innerHTML=`<section class="handoff-act handoff-finale" aria-labelledby="handoff-finale-title">
        <div class="handoff-finale-page">
          <div class="finale-heading"><div>
            <h1 id="handoff-finale-title" tabindex="-1">${pending?'暂缓入藏':'正式入藏'}</h1>
            <p class="handoff-finale-subtitle">玉身 · 五幕${pending?'已行至归藏':'已完成'}</p>
          </div><span class="finale-seal" data-pending="${pending}">${pending?'待补':'入藏'}</span></div>
          <p class="finale-summary">${pending?'这两张拓片都未达标。玉件与档案已保存，可从传拓补做。':'器物、档案和可辨的拓片一同封存。'}</p>
          <ol class="handoff-finale-acts" aria-label="五幕">
            <li>相玉</li><li>切料</li><li>成器</li><li>入世</li><li>传手</li>
          </ol>
          ${s.report?`<div class="finale-proof"><figure>${image(art,'finale-piece-art')}<figcaption>${app.escape(s.label.type)} · ${app.escape(s.label.motif)}${s.label.craft?' · '+app.escape(s.label.craft):''}</figcaption></figure>
            <figure>${printSheet(s,true)}<figcaption>${pending?'过程拓片':'入档拓片'} · ${rubbingText[s.rubbing.result]??'旧档记录'}</figcaption></figure></div>`:''}
          <section class="finale-score" aria-labelledby="finale-score-title">
            <h2 id="finale-score-title">玉身评</h2>
            <p class="finale-rank"><strong>${title}</strong><span>${total} / 100</span></p>
            <p>${comment}</p>
            <dl>${dimensions.map(([name,value,max])=>`<div>
              <dt>${name}</dt><dd>${name==='完成五幕'?'':`<meter min="0" max="${max}" value="${value}" aria-label="${name}"></meter>`}
              <span>${value} / ${max}</span></dd></div>`).join('')}</dl>
            <p>回溯 ${retries} 次${state.ruleset===2?'':' · 只计入决断'}</p>
            ${prior.length?`<details><summary>本档暂缓记录（${prior.length} 次）</summary><ul>${prior.map(entry=>`<li>${entry.total} 分 · ${rubbingText[entry.result]} 覆盖 ${entry.coverage.toFixed(1)}%。</li>`).join('')}</ul></details>`:''}
          </section>
          <p class="handoff-finale-archive">档案号 <strong>${app.escape(s.archiveNo)}</strong></p>
          <blockquote>${closingLine}</blockquote>
          <section class="handoff-finale-archive" aria-labelledby="handoff-thanks-title">
            <h2 id="handoff-thanks-title">致谢</h2>
            <p>感谢周征宇老师一学期的讲授与指导。</p>
            <p>游戏里的看料、切料、成器、入档，来自课堂上的知识线索；场口、人物、价格和证书仍为教学虚构。</p>
          </section>
          <div class="handoff-finale-actions" data-story-progress-bar><button id="handoff-end-home">回到首页</button>
            ${pending?'<button data-story-progress id="handoff-redo">补拓并重新提交</button>':'<button id="handoff-end-replay">再看一次</button>'}</div>
        </div>
      </section>`;
      app.bind(root,'#handoff-end-home',()=>app.show('home','h1'));
      app.bind(root,'#handoff-end-replay',()=>app.startReplay());
      app.bind(root,'#handoff-redo',()=>{
        if(s.stage!=='pending')return;
        s.rubbing=freshRubbing();
        s.report=null;
        s.stage='rubbing';
        delete state.score;
        app.syncStats(state).act5RubbingRetries++;
        app.save();app.show('act5','#handoff-title');
      });
      const proof=root.querySelector('.finale-proof .handoff-print');
      if(proof)showInk(proof,s.rubbing.cells);
      return;
    }
    const redraw=focus=>{app.save();app.show('act5',focus);};
    const next=(stage,from)=>app.transition('ink',()=>{s.stage=stage;redraw(stage==='join'?'#handoff-press':'#handoff-title');},{from,duration:350});
    app.save();
    root.innerHTML=`<section class="handoff-act"><div class="handoff-top"><button id="handoff-home">玉身</button><strong>第五幕 · ${titles[s.stage]}</strong><button id="handoff-ledger">玉谱</button></div>
      <div class="handoff-content"><h1 id="handoff-title" tabindex="-1">第五幕 · 传手</h1><div class="handoff-body"></div></div></section>`;
    const body=root.querySelector('.handoff-body');
    app.bind(root,'#handoff-home',()=>document.querySelector('#home-link').click());
    app.bind(root,'#handoff-ledger',()=>document.querySelector('#ledger').click());
    const bindNext=(id,stage)=>app.bind(body,id,button=>next(stage,button));

    switch(s.stage){
      case 'intake': {
        const card=`<section class="handoff-paper"><div class="handoff-paper-bg">${image('condition-report')}</div>
          <h2>借展回库点交单</h2>${rows([['档案号',s.archiveNo],['点交实物',s.label.type],['旧档记录',s.label.flaw],['本次点交','运输后查验']])}
          <details><summary>查看第四幕档案</summary>${rows(Object.entries(captions).map(([id,label])=>[label,s.label[id]]))}</details></section>`;
        body.innerHTML=info(s.opened?`<h2>状况检查</h2>${objectView(s,piece,art)}
          <div class="archive-tool-tray handoff-tool-tray" aria-label="查验工具">
            ${Object.entries(inspectionTools).map(([id,tool])=>`<figure>
              <div class="archive-tool-object" data-handoff-tool="${id}" role="button" tabindex="0"
                aria-label="拿起${tool.name}" aria-pressed="${s.tool===id}">${app.art(tool.art,'archive-tool-art',true)}</div>
              <figcaption>${tool.name}</figcaption></figure>`).join('')}
          </div>
          <p class="handoff-tool-hint" role="status">扫到伤痕后，点它的标签来登记。</p>
          ${s.tool==='lens'?image('chip-detail','handoff-chip-art'):''}
          ${rows([['旧裂',s.foundOld?'已记录 · '+oldDamage:'待标记'],['新伤',s.foundNew?'已记录 · '+piece.chip+'有运输崩角':'待标记']])}
          <button data-story-progress id="handoff-materials" ${s.foundOld&&s.foundNew?'':'disabled'}>查看修复材料</button>`:
          `<h2>接件</h2><small>把档案里的旧裂和运输中新添的崩角分开记。</small>${crateArt(art)}<p>运输箱里垫着防震棉。开箱后，先对照旧档，再检查玉件。</p>
          <button data-story-progress id="handoff-open">开箱查验</button>`,
          app.master('旧裂是上一回留下的，这个崩角是这次路上新添的。两笔要分开记。','welcome')+card);
        app.bind(body,'#handoff-open',button=>{
          const crate=body.querySelector('.handoff-crate');
          if(!crate||button.disabled)return;
          const opened=()=>{s.opened=true;redraw('#handoff-title');};
          if(matchMedia('(prefers-reduced-motion: reduce)').matches){opened();return;}
          button.disabled=true;
          crate.classList.add('handoff-crate-opening');
          setTimeout(()=>{if(crate.isConnected)opened();},510);
        });
        if(s.opened)bindInspectionTools(body,piece,tool=>{
          s.tool=tool;
          redraw('[data-handoff-mark="'+(tool==='light'?'old':'new')+'"]');
          return root.querySelector('.handoff-object');
        });
        app.bind(body,'[data-handoff-mark]',button=>{
          if(button.dataset.handoffMark==='old')s.foundOld=true;
          else s.foundNew=true;
          redraw(s.foundOld&&s.foundNew?'#handoff-materials':'[data-handoff-mark="'+button.dataset.handoffMark+'"]');
        });
        bindNext('#handoff-materials','materials');
        break;
      }
      case 'materials':
        body.innerHTML=info(`<h2>材料说明</h2>${image('repair-materials')}
          <p>这是教学示意。真实修复由文保人员按器物的情况判断。</p>
          <ul class="handoff-materials">${materials.map(([label,copy,status],i)=>
            `<li ${i<2?'class="handoff-picked"':''}><strong>${label}</strong><span>${copy}</span><small>${status}</small></li>`).join('')}</ul>
          <button data-story-progress id="handoff-join">按师傅说的做</button>`,
          app.master('拼接我用可逆树脂胶，补崩角用可逆填充膏。这两样，后人看得出修过，也还能再处理。环氧和 502 太强，老了拆不开，不用。'));
        app.bind(body,'#handoff-join',button=>{s.materialPicked=true;next('join',button);});
        break;
      case 'join':
        mountJoin(body,s,redraw,button=>next('fill',button));
        break;
      case 'fill':
        body.innerHTML=info(`<h2>师傅的补配</h2>${objectView(s,piece,art,true)}
          ${rows([['补配',piece.chip+' '+piece.chipSize+'，用可逆填充膏补齐薄缺口'],['辨识','补处略浅，边界看得出来；旧裂保留'],['材料',materialText],['日期',s.repairDate],['可逆','是']])}
          <button data-story-progress id="handoff-rubbing">记录补配，开始传拓</button>`,
          app.master('修好以后，要让人看得出哪里修过，也知道将来怎么处理。补配到这里就够了，旧裂和补配的边界都留着。','reflect'));
        app.bind(body,'#handoff-rubbing',button=>{s.fillDone=true;next('rubbing',button);});
        break;
      case 'rubbing':
        mountRubbing(body,s,redraw,button=>{
          if(s.stage!=='rubbing'||!s.rubbing.result)return;
          const clear=s.rubbing.result==='clear';
          const print=clear?'1 张，旧裂与补配边界均可辨':'1 张过程拓片 · '+rubbingText[s.rubbing.result];
          s.report={old:oldDamage,fresh:piece.chip+'小崩角（'+piece.chipSize+'，教学示意），借展运输中造成',materials:materialText,
            date:s.repairDate,reversible:'是，按档案保留处理信息',rubbing:print};
          if(clear){next('accession',button);return;}
          s.stage='pending';
          state.completed=false;
          state.score=app.finaleScore(state);
          (s.submissions??=[]).push({total:state.score.total,result:s.rubbing.result,coverage:s.rubbing.coverage});
          redraw('#handoff-finale-title');
        });
        break;
      case 'accession':
        body.innerHTML=info(report(s)+'<button data-story-progress id="handoff-accession">确认永久入藏</button>',
          app.master('把状况报告和这张拓片放回档案袋。原档案号留着，后人才能追到每一次处理。','reflect'));
        showInk(body.querySelector('.handoff-print'),s.rubbing.cells);
        bindNext('#handoff-accession','result');
        break;
      case 'result':
        body.innerHTML=info(`<h2>归藏</h2><div class="handoff-case">
          ${image('accession-case','handoff-case-bg')}${image(art,'handoff-case-piece')}
          <div class="handoff-case-light" aria-hidden="true"></div>
          </div><p>档案号 <strong>${app.escape(s.archiveNo)}</strong></p>
          <div class="handoff-closing"><div class="handoff-box" aria-hidden="true"><i></i></div><span>师傅合上了盒子。</span></div>
          <blockquote class="handoff-ending">${story}</blockquote>
          <button data-story-progress id="handoff-seal">封存档案</button>`,report(s));
        showInk(body.querySelector('.handoff-print'),s.rubbing.cells);
        app.bind(body,'#handoff-seal',button=>{
          if(button.disabled||document.body.hasAttribute('aria-busy'))return;
          button.disabled=true;
          const transition=document.querySelector('#scene-transition');
          if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
            transition.insertAdjacentHTML('beforeend',`<div class="handoff-seal-motion" aria-hidden="true">
              <div class="handoff-seal-packet">
                <div class="handoff-seal-paper"></div>
                ${crateArt(art,'handoff-crate-closing')}
              </div>
            </div>`);
            const motion=transition.lastElementChild;
            setTimeout(()=>motion.remove(),660);
          }
          app.transition('page',()=>{
            s.stage='ended';
            state.completed=true;
            state.score=app.finaleScore(state);
            redraw('#handoff-finale-title');
          },{from:button,duration:660});
        });
        break;
    }
  }};

  function bindInspectionTools(body,piece,apply){
    const surface=body.querySelector('.handoff-object'),hint=body.querySelector('.handoff-tool-hint');
    let drag=null,selected=null,ghost=null,ignoreClick=false;
    const [chipX,chipY]=piece.damage;
    const showFx=(target,tool,event,hold)=>app.showInspectionFx(target,tool,event,{hold,
      detail:(x,y)=>Math.abs(x-chipX)<=12&&Math.abs(y-chipY/56.25*100)<=17});
    function use(tool,event){
      const box=surface.getBoundingClientRect();
      const x=event?(event.clientX-box.left)/box.width:(tool==='lens'?chipX/100:.89);
      const y=event?(event.clientY-box.top)/box.height:(tool==='lens'?chipY/56.25:.56);
      const nextSurface=apply(tool),nextBox=nextSurface.getBoundingClientRect();
      showFx(nextSurface,tool,{clientX:nextBox.left+x*nextBox.width,clientY:nextBox.top+y*nextBox.height},true);
    }
    const inside=event=>{
      const {left,right,top,bottom}=surface.getBoundingClientRect();
      return event.clientX>=left&&event.clientX<=right&&event.clientY>=top&&event.clientY<=bottom;
    };
    function release(){
      ghost?.remove();ghost=null;drag=null;
    }
    function pick(tool){
      if(drag)return;
      selected=tool;
      hint.textContent='已拿起'+inspectionTools[tool].name+'，点玉件使用。';
      surface.focus();
    }
    body.querySelectorAll('[data-handoff-tool]').forEach(control=>{
      const tool=control.dataset.handoffTool;
      control.onclick=event=>{if(!ignoreClick||!event.detail)pick(tool);};
      control.onkeydown=event=>{
        if(event.key!=='Enter'&&event.key!==' ')return;
        event.preventDefault();pick(tool);
      };
      control.onpointerdown=event=>{
        if(event.button!==0||drag)return;
        ignoreClick=false;
        drag={id:event.pointerId,x:event.clientX,y:event.clientY};
        control.setPointerCapture(event.pointerId);
      };
      control.onpointermove=event=>{
        if(drag?.id!==event.pointerId)return;
        if(!ghost&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>5){
          control.insertAdjacentHTML('afterend',app.art(inspectionTools[tool].art,'archive-tool-ghost',true));
          ghost=control.nextElementSibling;
        }
        if(ghost){
          ghost.style.left=event.clientX+'px';ghost.style.top=event.clientY+'px';
          showFx(surface,tool,event);
        }
      };
      control.onpointerup=event=>{
        if(drag?.id!==event.pointerId)return;
        const moved=Boolean(ghost),onJade=inside(event);
        release();
        if(!moved)return;
        ignoreClick=true;
        if(onJade){use(tool,event);return;}
        showFx(surface);
        hint.textContent='把工具放到玉件上，再松手。';
      };
      control.onlostpointercapture=release;
      control.onpointercancel=()=>{showFx(surface);release();};
    });
    surface.tabIndex=0;
    surface.setAttribute('aria-label','玉件查验区。拿起工具后，可以点玉件，或按回车。');
    surface.onclick=event=>{if(selected&&!event.target.closest('button'))use(selected,event);};
    surface.onkeydown=event=>{
      if(event.target!==surface||!selected||event.key!=='Enter')return;
      event.preventDefault();use(selected);
    };
  }

  const calibrations={
    join:{low:61,high:70,rate:.075}
  };
  function bindCalibration(button,rate,update,finish){
    let holding=null,frame=null;
    const level=()=>Math.min(100,Math.floor((performance.now()-holding.start)*rate));
    function tick(){
      if(!holding||!button.isConnected)return;
      const value=level();
      update(value);
      if(value<100)frame=requestAnimationFrame(tick);
    }
    function start(id){
      if(holding)return;
      holding={id,start:performance.now()};
      button.classList.add('handoff-pressing');tick();
    }
    function release(id,commit){
      if(holding?.id!==id)return;
      const value=level();
      holding=null;cancelAnimationFrame(frame);button.classList.remove('handoff-pressing');
      if(commit)finish(value);
      else update(0);
    }
    button.onpointerdown=event=>{
      if(event.button!==0||holding)return;
      event.preventDefault();
      button.focus({preventScroll:true});
      button.setPointerCapture(event.pointerId);start(event.pointerId);
    };
    button.onpointerup=event=>release(event.pointerId,true);
    button.onlostpointercapture=event=>release(event.pointerId,false);
    button.onpointercancel=event=>release(event.pointerId,false);
    button.onkeydown=event=>{
      if(event.key!==' '&&event.key!=='Enter')return;
      event.preventDefault();if(!event.repeat)start('key');
    };
    button.onkeyup=event=>{
      if(event.key!==' '&&event.key!=='Enter')return;
      event.preventDefault();release('key',true);
    };
    button.onblur=()=>release('key',false);
    app.interruptGesture=()=>{if(holding)release(holding.id,false);};
  }

  function mountJoin(body,s,redraw,finish){
    const outcome=s.join.result,{low,high,rate}=calibrations.join;
    const message={joined:'断口贴合了。',gap:'压力不够，断口还留着一条缝。再压一次，让指针进绿色区间。',chip:'压力过大，薄边又崩了一小点。退回保压前，轻一点。'};
    body.innerHTML=info(`<h2>拼合保压</h2><div class="handoff-clamp ${outcome?'handoff-clamp-'+outcome:''}">
      ${image('repair-clamp')}<svg class="handoff-joint" viewBox="0 0 100 56" aria-hidden="true">
        <path class="handoff-join-line" d="M51.7 27.3l-1.6 1.5-.4 2.4-1.2 .7"/><path class="handoff-join-chip" d="M51.2 31.3l1.6 1.7-1.9 .8Z"/></svg></div>
      <p>按住压柄或空格升压，松手记录压力。绿色区间 ${low}–${high}。</p>
      <div class="handoff-pressure" role="meter" aria-label="压力" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s.join.pressure}">
        <i class="handoff-pressure-safe" style="left:${low}%;width:${high-low}%"></i><i class="handoff-pressure-needle" style="--level:${s.join.pressure}%"></i></div>
      <p class="handoff-pressure-value">${s.join.pressure} / 100</p>
      <p role="status" class="handoff-join-status">${outcome?message[outcome]:''}</p>
      ${!outcome?'<button id="handoff-press">按住压柄</button>':outcome==='joined'?
        '<button data-story-progress id="handoff-fill">看补配结果</button>':'<button id="handoff-join-retry">退回保压前</button>'}`,
      app.master('把碎片对回断口。压力刚好就松手，太轻粘不牢，太重会崩边。'));
    app.bind(body,'#handoff-fill',button=>{s.repairDate??=collegeDate();finish(button);});
    app.bind(body,'#handoff-join-retry',()=>{app.syncStats(app.state).act5JoinRetries++;s.join=freshJoin();redraw('#handoff-press');});
    const button=body.querySelector('#handoff-press');
    if(!button)return;
    const gauge=body.querySelector('.handoff-pressure'),needle=body.querySelector('.handoff-pressure-needle');
    const value=body.querySelector('.handoff-pressure-value');
    bindCalibration(button,rate,pressure=>{
      s.join.pressure=pressure;
      gauge.setAttribute('aria-valuenow',pressure);needle.style.setProperty('--level',pressure+'%');
      value.textContent=pressure+' / 100';
    },pressure=>{
      s.join.pressure=pressure;
      s.join.result=pressure<low?'gap':pressure>high?'chip':'joined';
      redraw(s.join.result==='joined'?'#handoff-fill':'#handoff-join-retry');
    });
  }

  const {total,cellCenter,rubbingZones,gradeRubbing}=app.culture;
  function showInk(svg,cells,from){
    const dots=[...cells].slice(from??0).map(index=>{
      const [x,y]=cellCenter(index);
      return `<ellipse cx="${x+(index%3-1)*.8}" cy="${y+(index%4-1.5)*.6}" rx="${6+index%4*.6}" ry="${4+index%3*.65}" opacity="${.11+(index%5)*.022}"/>`;
    }).join('');
    const ink=svg.querySelector('.handoff-ink-cells');
    if(from===undefined)ink.innerHTML=dots;
    else ink.insertAdjacentHTML('beforeend',dots);
  }
  function mountRubbing(body,s,redraw,finish){
    const r=s.rubbing,patch=pieces[s.type].print,zones=rubbingZones(patch);
    const low=60,high=85;
    const confirmed=gradeRubbing(r.cells,patch,zones);
    const retry=r.result&&r.result!=='clear'&&r.attempts<2;
    const remaining=Math.max(0,2-r.attempts);
    body.innerHTML=info(`<h2>传拓</h2>
      <p>用拓包扫过纸面，留下旧裂和补配边界。覆盖合适时松手揭纸。</p>
      <div class="handoff-rubbing-meter">
        <div class="handoff-rubbing-track" role="meter" aria-label="拓片覆盖率" aria-valuemin="0" aria-valuemax="100"
          aria-valuenow="${r.coverage}" style="--coverage:${r.coverage}%;--safe-start:${low}%;--safe-end:${high}%"></div>
        <div class="rubbing-readout"><strong>覆盖 <span class="handoff-rubbing-value">${r.coverage.toFixed(1)}%</span></strong>
          <span>合适区 ${low}–${high}%</span><span>${remaining?'余纸 '+remaining+' 张':'两张纸已用完'}</span></div>
        <ul class="rubbing-checks">${Object.entries(rubbingLabels).map(([id,label])=>`<li data-rubbing-mark="${id}" data-found="${confirmed.marks[id]}">${label} · ${confirmed.marks[id]?'已拓到':'待拓'}</li>`).join('')}</ul>
        <p class="handoff-rubbing-status" data-ink="${r.result??''}" role="status">${r.result?rubbingText[r.result]:'从纸面上的痕迹开始。'}${r.result==='missing'?' 漏了'+Object.keys(rubbingLabels).filter(id=>!confirmed.marks[id]).map(id=>rubbingLabels[id]).join('、')+'。':''}</p>
      </div>
      <div class="handoff-sheet">${printSheet(s)}</div>
      ${r.result?'':'<p class="rubbing-controls">鼠标或触屏拖动后松手。键盘用方向键移动，空格落墨，回车揭纸。</p>'}
      ${retry?'<button data-story-progress id="handoff-rubbing-retry">换纸重拓</button>':r.result?
        `<button data-story-progress id="handoff-rubbing-file">${r.result==='clear'?'把拓片附入档案':'保存过程，暂缓入藏'}</button>`:
        ''}
      ${r.result&&r.result!=='clear'&&!retry?'<p>这张拓片先记作过程，之后可以从传拓补做。</p>':''}`,
    app.master('旧裂和补配边界都要留在纸上。拓包扫过关键痕迹，再把墨色铺匀。'));
    const svg=body.querySelector('.handoff-print');
    function zoneMap(marks){
      return `<g aria-hidden="true" class="rubbing-zones">${Object.entries(zones).map(([id,zone])=>`<g data-zone="${id}" data-found="${marks[id]}">${zone.map(index=>{
        const [x,y]=cellCenter(index);
        return `<rect x="${x-3.7}" y="${y-3.5}" width="7.4" height="7" rx=".65"/>`;
      }).join('')}</g>`).join('')}</g>`;
    }
    svg.insertAdjacentHTML('beforeend',zoneMap(confirmed.marks));
    if(r.result){
      showInk(svg,r.cells);
      app.bind(body,'#handoff-rubbing-retry',()=>{
        app.syncStats(app.state).act5RubbingRetries++;
        s.rubbing={...freshRubbing(),attempts:r.attempts};redraw('#handoff-title');
      });
      app.bind(body,'#handoff-rubbing-file',finish);
      return;
    }
    const track=body.querySelector('.handoff-rubbing-track');
    const value=body.querySelector('.handoff-rubbing-value');
    const status=body.querySelector('.handoff-rubbing-status');
    const marks=[...body.querySelectorAll('[data-rubbing-mark]')];
    const cells=new Set();
    let pointer=null,last=null,painted=0,enteredSafe=false,keyPoint=[50,28],pad=null;
    svg.classList.add('handoff-print-calibrating');
    svg.setAttribute('tabindex','0');
    svg.setAttribute('aria-label','拓纸，方向键移动拓包，空格落墨，回车揭纸。');
    function updateMeter(active){
      const grading=gradeRubbing(cells,patch,zones);
      const percent=grading.coverage.toFixed(1),kind=active?grading.result:'';
      track.style.setProperty('--coverage',percent+'%');
      track.setAttribute('aria-valuenow',percent);
      value.textContent=percent+'%';
      status.dataset.ink=kind;
      for(const mark of marks){
        const id=mark.dataset.rubbingMark,found=grading.marks[id];
        if(mark.dataset.found!==String(found)){
          mark.dataset.found=String(found);
          mark.textContent=rubbingLabels[id]+' · '+(found?'已拓到':'待拓');
          svg.querySelector('[data-zone="'+id+'"]').dataset.found=String(found);
        }
      }
      if(kind==='clear'&&!enteredSafe){enteredSafe=true;track.classList.add('handoff-rubbing-safe-flash');}
      const hint={clear:'墨量和痕迹都合适，可以揭纸。',light:'墨覆盖还少，继续扫过空白处。',heavy:'墨盖得太多，揭纸后可查看结果。',missing:'墨量够了，再扫过仍显示「待拓」的痕迹。'}[kind]??'从纸面上的痕迹开始。';
      if(status.textContent!==hint)status.textContent=hint;
    }
    function mark(x,y){
      for(let index=0;index<total;index++){
        const [a,b]=cellCenter(index);
        if(Math.hypot(a-x,b-y)<=18)cells.add(index);
      }
    }
    function ink(x,y,continuous){
      if(continuous&&last){
        const dx=x-last[0],dy=y-last[1],steps=Math.ceil(Math.hypot(dx,dy)/3);
        for(let i=1;i<steps;i++)mark(last[0]+dx*i/steps,last[1]+dy*i/steps);
      }
      mark(x,y);last=[x,y];
      showInk(svg,cells,painted);painted=cells.size;updateMeter(true);
    }
    function showPad([x,y]){
      if(!pad){
        svg.insertAdjacentHTML('beforeend',`<g class="handoff-pad-floating is-pressed" aria-hidden="true">
          <circle class="handoff-pad-contact" r="2.5"/><path class="handoff-pad-pointer" d="M0 -2.5l3 -2"/>
          <g class="handoff-pad-offset">${padArt()}</g></g>`);
        pad=svg.lastElementChild;
      }
      pad.setAttribute('transform',`translate(${x} ${y})`);
      const side=x>81?-1:1,below=y<23;
      pad.querySelector('.handoff-pad-offset').setAttribute('transform',`translate(${side*8} ${below?19:-5})`);
      pad.querySelector('.handoff-pad-pointer').setAttribute('d',`M0 ${below?2.5:-2.5}L${side*4} ${below?8:-5}`);
    }
    function position(event){
      const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const x=Math.max(0,Math.min(100,p.x)),y=Math.max(0,Math.min(56,p.y));
      showPad([x,y]);ink(x,y,true);
    }
    function commit(){
      if(r.result||!cells.size)return;
      const result=gradeRubbing(cells,patch,zones);
      Object.assign(r,{cells:[...cells],marks:result.marks,attempts:r.attempts+1,
        coverage:Math.round(result.coverage*10)/10,result:result.result});
      app.unlock('rubbing');
      redraw(r.result!=='clear'&&r.attempts<2?'#handoff-rubbing-retry':'#handoff-rubbing-file');
      document.querySelector('#screen .handoff-sheet')?.classList.add('handoff-sheet-revealing');
    }
    svg.onpointerdown=event=>{
      if(event.button!==0||pointer!==null)return;
      pointer=event.pointerId;last=null;svg.setPointerCapture(pointer);
      position(event);
    };
    svg.onpointermove=event=>{if(event.pointerId===pointer)position(event);};
    svg.onpointerup=event=>{
      if(event.pointerId!==pointer)return;
      position(event);pointer=null;commit();
    };
    const cancel=event=>{
      if(event.pointerId!==pointer)return;
      pointer=null;last=null;pad?.remove();pad=null;cells.clear();painted=0;
      enteredSafe=false;track.classList.remove('handoff-rubbing-safe-flash');
      showInk(svg,cells);updateMeter(false);
    };
    svg.onpointercancel=svg.onlostpointercapture=cancel;
    svg.onkeydown=event=>{
      if(pointer!==null)return;
      const change={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[event.key];
      if(change){
        event.preventDefault();
        keyPoint=[Math.max(0,Math.min(100,keyPoint[0]+change[0])),Math.max(0,Math.min(56,keyPoint[1]+change[1]))];
        showPad(keyPoint);
      }else if(event.key===' '){
        event.preventDefault();showPad(keyPoint);ink(...keyPoint,false);
      }else if(event.key==='Enter'){
        event.preventDefault();
        if(cells.size)commit();
        else status.textContent='请先按空格落墨，再揭纸。';
      }
    };
  }
})();
