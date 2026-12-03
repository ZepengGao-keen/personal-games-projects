(() => {
  const app=YuShen;
  const timers=new WeakMap();

  app.inspectionFx=(art,detail,crack)=>`<div class="tool-fx" aria-hidden="true">
    <div class="tool-beam"></div>
    <svg class="tool-fx-crack" viewBox="0 0 100 56.25">${crack}</svg>
    <div class="tool-lens">
      ${app.art(art,'tool-lens-img',true)}
      ${app.art(detail,'tool-lens-detail',true)}
    </div>
  </div>`;

  app.showInspectionFx=(surface,tool,event,{detail,hold=false}={})=>{
    const fx=surface.querySelector('.tool-fx');
    clearTimeout(timers.get(fx));
    const hide=()=>fx.classList.remove('fx-light','fx-lens','fx-detail');
    if(!event||(tool!=='light'&&tool!=='lens')){hide();return;}

    const {left,top,width,height}=surface.getBoundingClientRect();
    const x=(event.clientX-left)/width*100,y=(event.clientY-top)/height*100;
    if(x<0||x>100||y<0||y>100){hide();return;}

    fx.style.setProperty('--fx-x',x+'%');
    fx.style.setProperty('--fx-y',y+'%');
    fx.style.setProperty('--fx-width',fx.clientWidth+'px');
    fx.style.setProperty('--fx-height',fx.clientHeight+'px');
    fx.classList.toggle('fx-light',tool==='light');
    fx.classList.toggle('fx-lens',tool==='lens');
    fx.classList.toggle('fx-detail',tool==='lens'&&Boolean(detail?.(x,y)));
    if(hold)timers.set(fx,setTimeout(hide,800));
  };
})();
