(() => {
  'use strict';
  if(new URLSearchParams(location.search).get('dev')!=='1')return;
  const api=globalThis.GlassSea,records=new Map();
  let simulated=null;
  api.devStorage={getItem:key=>records.get(key)??null,setItem:(key,value)=>records.set(key,value),removeItem:key=>records.delete(key)};
  api.devClock=()=>simulated??Date.now();
  api.mountDev=({save,game,registry,go,render,firstLight,worldUI,scene,openDive,staticScene,resetLegacyView})=>{
    const link=document.createElement('button');
    link.type='button';link.className='text-button';link.textContent='开发工具（临时存档）';
    const dialog=document.createElement('dialog');
    dialog.setAttribute('aria-labelledby','dev-title');
    const options=api.mainChapters.map(id=>'<option value="'+id+'">'+registry.get('stories',id).title+'</option>').join('');
    dialog.innerHTML='<div class="dialog-top"><h2 id="dev-title">开发工具</h2><form method="dialog"><button class="ghost" type="submit">关闭</button></form></div>'
      +'<div class="fields"><label>模拟日期<input type="date" id="dev-date"></label><label>主线章节<select id="dev-chapter">'+options+'</select></label></div>'
      +'<div class="actions"><button class="ghost" data-dev="jump">跳转章节</button><button class="ghost" data-dev="land">结算旅行</button>'
      +'<button class="ghost" data-dev="static">模拟 3D 降级</button><button class="ghost" data-dev="reset">重置测试档</button>'
      +'<button class="ghost" data-dev="inspect">查看进度与库存</button></div><pre id="dev-state"></pre>';
    document.body.append(dialog);
    document.querySelector('.footer').append(link);
    link.addEventListener('click',()=>dialog.showModal());
    const inspect=message=>{
      const state=game.snapshot();
      dialog.querySelector('#dev-state').textContent=message||JSON.stringify({
        region:state.region,stories:state.stories,inventory:state.inventory,travels:state.travels},null,2);
    };
    const check=result=>{if(!result.ok)throw Error(result.message);};
    function complete(id){
      const story=registry.get('stories',id);
      check(game.enterRegion(story.region));check(game.startStory(id));
      function discover(key){
        const entry=registry.get('discoveries',key);
        for(const required of api.discoveryRequirements(entry))discover(required);
        const proof=entry.activity?.type==='weave'?[0,1,2,0,1,2]:entry.activity?.order;
        check(scene.interact(story.region,key,proof));
      }
      while(!game.story(id).completed){
        const step=game.story(id).node,node=story.nodes[step];
        for(const required of [...api.discoveryRequirements(node),...node.requiresAny?.slice(0,1)??[]])discover(required);
        check(game.advance(id,step,Object.keys(node.options)[0]));
      }
    }
    dialog.querySelector('#dev-date').addEventListener('change',event=>{
      const timestamp=Date.parse(event.target.value+'T12:00:00+08:00');
      simulated=Number.isFinite(timestamp)?timestamp:null;
      render();inspect(simulated===null?'使用设备时间。':'模拟日期已设置。');
    });
    const actions={
      inspect:()=>inspect(),
      reset:()=>{check(save.clear('all'));resetLegacyView();firstLight.resetView();worldUI.reset();dialog.close();go('ocean');},
      land:()=>{
        const voyage=Object.values(game.snapshot().travels).find(trip=>trip.state==='sailing');
        if(voyage)simulated=voyage.returnsAt;
        check(firstLight.travel.settle());render();inspect(voyage?'已模拟归来。':'没有航行中的旅行。');
      },
      static:()=>{dialog.close();openDive(0,'dawn');staticScene();},
      jump:()=>{
        const id=dialog.querySelector('#dev-chapter').value;
        for(const previous of api.mainChapters){if(previous===id)break;complete(previous);}
        const story=registry.get('stories',id);
        dialog.close();worldUI.open(story.region,id);
      }
    };
    dialog.addEventListener('click',event=>{
      const key=event.target.closest('button')?.dataset.dev;
      if(!Object.hasOwn(actions,key))return;
      try{actions[key]();}catch(error){inspect(error.message);}
    });
  };
})();
