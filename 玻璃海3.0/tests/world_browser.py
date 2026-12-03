import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
url=(root/os.getenv('GLASS_SEA_RELEASE','玻璃海3.0-寻光.html')).as_uri()
with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge')
    page=browser.new_page(offline=True,viewport={'width':1270,'height':880})
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(url+'#atlas')
    expect(page.locator('.atlas-pin')).to_have_count(8)
    chapter_ids=page.evaluate('GlassSea.mainChapters')
    for chapter_id in chapter_ids:
        page.goto(url+'#scroll')
        choice=page.locator('[data-action=world][data-value$="/'+chapter_id+'"]')
        choice.click()
        page.wait_for_function('location.hash==="#world"')
        page.get_by_role('button',name='开始阅读',exact=True).click()
        requirements=page.evaluate("""id=>Object.values(registry.get('stories',id).nodes).flatMap(n=>[...GlassSea.discoveryRequirements(n),...(n.requiresAny||[]).slice(0,1)])""",chapter_id)
        for item in requirements:
            if page.evaluate("id=>Object.hasOwn(game.snapshot().discoveries,id)",item):
                continue
            page.locator('.sea-pin[data-value="find/'+item+'"]').click()
            activity=page.evaluate("id=>registry.get('discoveries',id).activity",item)
            if activity:
                for index in activity.get('order',[0,1,2,0,2,1]):
                    page.locator('[data-action=world][data-value="tile/'+str(index)+'"]').click()
        while not page.evaluate("id=>game.story(id).completed",chapter_id):
            page.locator('button[data-action=world][data-value^="advance/"]').first.click()
        expect(page.get_by_role('button',name='回顾已走的分支')).to_be_visible()
    page.goto(url+'#scroll')
    expect(page.locator('.scroll-found')).to_have_count(9)
    page.reload()
    expect(page.locator('.scroll-found')).to_have_count(9)
    page.goto(url+'#letters')
    destinations=page.get_by_label('旅行地点')
    supplies=page.get_by_label('带上什么')
    destinations.select_option('quiet-mooring')
    supplies.select_option('compass-token')
    default_destination=destinations.locator('option').first.get_attribute('value')
    destinations.select_option(default_destination)
    assert supplies.input_value()!='compass-token'
    expect(supplies.locator('option[value=compass-token]')).to_have_js_property('disabled', True)
    destinations.select_option('quiet-mooring')
    supplies.select_option('compass-token')
    page.get_by_role('button',name='让蓝蓝出发').click()
    page.get_by_role('button',name='打开蓝蓝的来信').click()
    expect(page.get_by_role('heading',name='船尾画了一道短线')).to_be_visible()
    page.get_by_role('button',name='收下旅行纪念').click()
    page.reload()
    expect(page.locator('summary',has_text='船尾画了一道短线')).to_be_visible()
    page.set_viewport_size({'width':390,'height':844})
    page.goto(url+'#atlas')
    assert page.evaluate('document.documentElement.scrollWidth===document.documentElement.clientWidth')
    assert not errors,errors
    print('八海域舆图、九章真实按钮流程、路线与织珠操作、九页合卷、蓝蓝专属信与用品切换、刷新及窄屏通过')
    browser.close()

