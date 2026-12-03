(() => {
  'use strict';
  const api=globalThis.GlassSea;
  function backupSettings(btn){
    return '<h3>存档与备份</h3><p>可以从这里导入 2.0 导出的 JSON。游戏备份与私人记录分别导出。私人备份包含日记、照片、漂流瓶'+(api.WorkshopUI?'、浮灯题字':'')+(api.WellnessUI?'、情绪珍珠':'')+'及旧版收藏与偏好，请妥善保管。</p>'
      +'<div class="actions">'+btn('导出游戏进度','export','game')+btn('导出私人记录','export','private')
      +btn('导入 JSON 备份','pickBackup')+'</div><input type="file" id="backup-file" accept=".json,application/json" hidden>'
      +'<div class="actions">'+btn('清除游戏进度','askDelete','game')+btn('清除私人记录','askDelete','private')
      +btn('删除本地数据','askDelete','all')+'</div>';
  }
  function downloadBackup(save,kind){
    const backup=save.exportBackup(kind);
    const url=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:'application/json;charset=utf-8'}));
    const a=document.createElement('a');
    a.href=url;
    a.download='玻璃海-'+(kind==='game'?'游戏进度':'私人记录')+'-'+backup.exportedAt.slice(0,10)+'.json';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  Object.assign(api,{backupSettings,downloadBackup});
})();

