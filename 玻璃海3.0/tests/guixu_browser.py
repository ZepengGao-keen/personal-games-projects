from pathlib import Path
import json
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'检查'; OUT.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1280,'height':850},device_scale_factor=1)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto((ROOT/'玻璃海3.0-沧溟有灵.html').as_uri())
    page.locator('.launch').nth(1).click()
    page.locator('#cabin-entry').click(timeout=90000)
    frame=page.frame_locator('#cabin-frame')
    page.wait_for_function("document.querySelector('#cabin-frame').dataset.ready==='true'",timeout=90000)
    expect(frame.locator('[data-object="guixu-abyss"]')).to_be_hidden()
    # A message from the wrong sender must never navigate the parent.
    page.evaluate("window.dispatchEvent(new MessageEvent('message',{origin:'null',source:window,data:{glassCabin:'open-guixu'}}))")
    assert '沧溟' in __import__('urllib.parse',fromlist=['unquote']).unquote(page.url)
    frame.get_by_role('button',name='前往深水舷窗',exact=True).click()
    try:
        frame.locator('[data-object="guixu-abyss"]').wait_for(state='visible',timeout=45000)
    except Exception:
        page.screenshot(path=str(OUT/'入口调试.png'))
        print(page.frames[-1].evaluate('({zone:Guixu.zone,travelling:Guixu.travelling,camera:Guixu.camera.position.toArray()})'),flush=True)
        raise
    page.screenshot(path=str(OUT/'沉船尽头-归墟入口.png'))
    frame.locator('[data-object="guixu-abyss"]').click()
    page.wait_for_url('**/*from=cangming',timeout=15000)
    page.wait_for_function('window.sceneReady===true',timeout=90000)
    page.wait_for_timeout(2100)
    landscape=page.evaluate('window.guixuLandscape')
    assert landscape['trees']>400,landscape
    assert max(landscape['rimSamples'])/min(landscape['rimSamples'])>2
    page.screenshot(path=str(OUT/'归墟-山林裂谷-桌面.png'))
    page.get_by_role('button',name='开启声音',exact=True).click()
    page.wait_for_function("window.guixuStats.audio==='running'&&!window.guixuStats.muted")
    page.get_by_role('button',name='静音',exact=True).click()
    page.wait_for_function('window.guixuStats.muted')
    page.set_viewport_size({'width':390,'height':844})
    page.wait_for_timeout(500)
    page.screenshot(path=str(OUT/'归墟-山林裂谷-手机.png'))
    page.get_by_role('button',name='返回沉船',exact=True).click()
    page.wait_for_url('**/*#wreck-cabin',timeout=15000)
    page.wait_for_function("document.querySelector('#cabin-frame').dataset.ready==='true'",timeout=90000)
    assert not errors,errors
    print(json.dumps({'navigation':'home → shipwreck → cabin → end sign → abyss → cabin passed','audio':'start/mute passed','trees':landscape['trees'],'rim_min':min(landscape['rimSamples']),'rim_max':max(landscape['rimSamples']),'pageerrors':errors},ensure_ascii=False))
    browser.close()
