from pathlib import Path
import os
from playwright.sync_api import sync_playwright, expect

URL=(Path(__file__).resolve().parents[1]/os.getenv("GLASS_SEA_RELEASE","玻璃海3.0-初见.html")).as_uri()
with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(offline=True,viewport={'width':1280,'height':850})
    errors=[];remote=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:remote.append(r.url) if r.url.startswith(('http:','https:')) else None)
    page.goto(URL)
    release=page.locator('#experience-switch').is_visible()
    page.locator('.launch').nth(1).click()
    if release:
        expect(page.get_by_role('progressbar',name='3D 海域载入进度')).to_be_attached()
    expect(page.locator('.hero.live')).to_be_visible(timeout=85000)
    frame=page.frames[1]
    frame.wait_for_function('currentSite===1 && !embeddedPaused')
    pixel=frame.evaluate('''()=>{APP.post.render(U.time.value,sunUV,sunVisible);
      const gl=APP.renderer.getContext(),v=new Uint8Array(4);
      gl.readPixels(gl.drawingBufferWidth>>1,gl.drawingBufferHeight>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,v);return [...v];}''')
    assert max(pixel[:3])>0,pixel
    page.frame_locator('#scene-frame').get_by_role('button',name='雨雾',exact=True).click()
    frame.wait_for_function('rainMode && TimeSys.target===.29')
    assert page.evaluate('data.prefs.scene')=='rain'
    if release:
        page.get_by_role('button',name='设置',exact=True).click()
        page.get_by_label('渲染画质').select_option('low')
        frame.wait_for_function('embeddedQuality==="low"')
        page.get_by_role('button',name='关闭',exact=True).click()
        if page.locator('#stage-loading').is_visible():
            expect(page.locator('#stage-loading')).to_be_hidden()
    page.evaluate("""window.dispatchEvent(new MessageEvent('message',{origin:'https://invalid.example',source:window,data:{glassScene:'failed'}}))""")
    expect(page.locator('.hero.live')).to_be_visible()
    # Compute a visible point on the actual shell mesh and use the normal pointer route.
    frame.evaluate("""()=>{const v=APP.controls;flight=null;v.target.copy(APP.scene.getObjectByName('GiantClam').getWorldPosition(new THREE.Vector3()));v.target.y+=.55;v.theta=v.tTheta=0;v.phi=v.tPhi=.5;v.radius=v.tRadius=5;v.update(.04)}""")
    canvas=page.frame_locator('#scene-frame').locator('canvas')
    box=canvas.bounding_box()
    page.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
    expect(page.get_by_role('heading',name='深海邮局',exact=True)).to_be_visible()
    frame.wait_for_function('embeddedPaused')
    if page.locator('#experience-switch').is_visible():
        assert frame.evaluate('pendingFrame===0')
        page.get_by_role('button',name='返回寻海').click()
    else:
        page.get_by_role('navigation').get_by_role('link',name='海域',exact=True).click()
    frame.wait_for_function('!embeddedPaused')
    page.locator('#exit-dive').click()
    page.evaluate("""document.querySelector('#model-source').textContent =
      document.querySelector('#model-source').textContent.replace('const renderer = new T.WebGLRenderer({','throw new Error("模拟渲染失败"); const renderer = new T.WebGLRenderer({')""")
    page.evaluate("document.querySelector('#scene-frame').removeAttribute('srcdoc');sceneReady=false")
    page.locator('.launch').first.click()
    expect(page.locator('.hero.still')).to_be_visible(timeout=30000)
    page.get_by_role('button',name='初澜湾',exact=True).click()
    expect(page.get_by_role('heading',name='山海寻光记')).to_be_visible()
    page.get_by_role('button',name='进入初澜湾').click()
    page.get_by_role('button',name='观察鱼群').click()
    expect(page.get_by_role('heading',name='礁边鱼群')).to_be_visible()
    if release:
        page.get_by_role('button',name='与阿橘交谈').click()
        for label in ['走向礁石','看看沙地','拾取水纹贝','把贝壳拿给阿橘看','记下听到的潮声','收下石灯和图卷']:
            page.get_by_role('button',name=label,exact=True).click()
        page.get_by_role('link',name='前往一隅沧海',exact=True).click()
        page.get_by_role('button',name='开始布置',exact=True).click()
        page.get_by_role('button',name='石灯 可摆放 1',exact=True).click()
        page.locator('#home-board [data-value="0,0"]').click()
        expect(page.locator('#home-board [data-value="0,0"]')).to_have_attribute('data-instance','placement-1')
        assert page.evaluate('Object.hasOwn(game.snapshot().collection,"reef-note")')
    assert not errors and not remote,(errors,remote)
    print('WebGL实渲染、天气与偏好同步、模型点选、页面暂停恢复、伪造消息拒绝、模拟渲染故障后剧情入口通过')
    browser.close()

