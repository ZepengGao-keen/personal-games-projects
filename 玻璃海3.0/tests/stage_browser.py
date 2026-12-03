from pathlib import Path
import os
import json
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
URL=(ROOT/os.getenv("GLASS_SEA_RELEASE","玻璃海3.0-初见.html")).as_uri()
LEGACY={
    'entries':[{'id':'test-entry','date':'2026-11-30','note':'测试用旧日记','mood':'calm','tags':'潮声','important':True,'star':True,'photo':'','created':100}],
    'bottles':[{'id':'test-bottle','note':'测试用旧书信','openDate':'2026-12-01','opened':True,'created':120}],
    'favorites':['aju/0'],'progress':{'aju':1},'prefs':{'scene':'dusk','reduced':True,'levels':{'waves':31}}
}
with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge',args=['--enable-unsafe-swiftshader'])
    context=browser.new_context(offline=True,viewport={'width':1280,'height':880},accept_downloads=True)
    page=context.new_page()
    errors=[];remote=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda req:remote.append(req.url) if req.url.startswith(('http:','https:')) else None)
    page.goto(URL)
    # The seed belongs to a clean temporary browser profile, never to the user's browser.
    page.evaluate('(old)=>localStorage.setItem("glass-sea.v1",JSON.stringify(old))',LEGACY)
    page.reload()
    expect(page.locator('#save-notice')).to_contain_text('已迁移')
    assert page.evaluate('save.legacy().entries[0].note')=='测试用旧日记'
    assert page.evaluate('JSON.parse(localStorage["glass-sea.v1"])')==LEGACY
    page.get_by_role('link',name='山海寻光记',exact=True).click()
    page.get_by_role('button',name='进入初澜湾').click()
    page.get_by_role('button',name='与阿橘交谈').click()
    page.get_by_role('button',name='走向礁石').click()
    expect(page.get_by_role('button',name='看看沙地')).to_have_count(0)
    page.get_by_role('button',name='观察鱼群').click()
    page.get_by_role('button',name='看看沙地').click()
    page.get_by_role('button',name='拾取水纹贝').click()
    page.get_by_role('button',name='把贝壳拿给阿橘看').click()
    page.get_by_role('button',name='描一描贝壳的纹路').click()
    page.reload()
    expect(page.get_by_text('这道弯曲的纹路',exact=False)).to_be_visible()
    page.get_by_role('button',name='收下石灯和图卷').click()
    expect(page.get_by_role('heading',name='石灯 × 1')).to_be_visible()
    page.get_by_role('button',name='展开初澜一页').click()
    expect(page.get_by_text('观潮人在初澜湾留下的第一页。')).to_be_visible()
    page.get_by_role('button',name='回顾这一段故事').click()
    expect(page.get_by_text('这道弯曲的纹路',exact=False)).to_be_visible()
    settings=page.get_by_role('button',name='设置',exact=True)
    settings.click()
    with page.expect_download() as d:
        page.get_by_role('button',name='导出游戏进度').click()
    game_backup=json.loads(Path(d.value.path()).read_text('utf8'))
    assert game_backup['kind']=='game' and 'legacy' not in game_backup
    assert game_backup['game']['inventory']['stone-lamp']['quantity']==1
    imported={**LEGACY,'version':1,'entries':[{**LEGACY['entries'][0],'note':'导入的 2.0 记录'}]}
    page.once('dialog',lambda dialog:dialog.accept())
    page.locator('#backup-file').set_input_files({'name':'legacy.json','mimeType':'application/json','buffer':json.dumps(imported).encode()})
    expect(page.locator('#toast')).to_have_text('备份已导入。')
    assert page.evaluate('save.legacy().entries[0].note')=='导入的 2.0 记录'
    assert page.evaluate('game.snapshot().inventory["stone-lamp"].quantity')==1
    invalid={**game_backup,'version':999}
    page.locator('#backup-file').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':json.dumps(invalid).encode()})
    expect(page.locator('#toast')).to_contain_text('版本')
    page.get_by_role('button',name='清除私人记录').click()
    page.get_by_role('button',name='确认删除').click()
    assert page.evaluate('save.legacy().entries.length===0 && game.snapshot().inventory["stone-lamp"].quantity===1')
    assert page.evaluate('localStorage.getItem("glass-sea.v1")') is None
    page.get_by_role('button',name='关闭',exact=True).click()
    page.get_by_role('button',name='潜入珊瑚花园').click()
    expect(page.locator('.hero.still')).to_be_visible()
    expect(page.get_by_role('button',name='初澜湾',exact=True)).to_be_visible()
    page.get_by_role('button',name='初澜湾',exact=True).click()
    expect(page.get_by_role('heading',name='石灯 × 1')).to_be_visible()
    page.set_viewport_size({'width':390,'height':844})
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors and not remote,(errors,remote)
    print('离线剧情、恢复、回顾、图鉴、同空间迁移、跨路径导入、隐私清除、静态降级与窄屏通过')
    browser.close()

