from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL=(Path(__file__).resolve().parents[1]/'玻璃海3.0-有灵.html').as_uri()

def button(page,name):
    return page.get_by_role('button',name=name,exact=True)

def fresh(browser):
    return browser.new_context(offline=True,viewport={'width':1260,'height':880})

def choose_branch(page,choice,transcript):
    page.goto(URL+'#journey')
    for key in ['进入初澜湾','与阿橘交谈','走向礁石','观察鱼群','看看沙地','拾取水纹贝','把贝壳拿给阿橘看',choice]:
        button(page,key).click()
    page.reload()
    expect(page.get_by_text(transcript,exact=False)).to_be_visible()
    button(page,'收下石灯和图卷').click()
    assert page.evaluate('game.story("first-tide").completed')
    return page.evaluate('game.story("first-tide").vars.reply')

with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge')
    one=fresh(browser)
    two=fresh(browser)
    page=one.new_page()
    page.set_default_timeout(8500)
    errors=[];remotes=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:remotes.append(r.url) if r.url.startswith(('http:','https:')) else None)
    assert choose_branch(page,'记下听到的潮声','我画两条短线')=='listen'
    assert choose_branch(two.new_page(),'描一描贝壳的纹路','这道弯曲的纹路')=='sketch'
    two.close()

    page.goto(URL+'#atlas')
    button(page,'进入归墟遗梦').click()
    button(page,'寻找瓷器残片').click()
    button(page,'展开寻找瓷器残片').click()
    expect(page.get_by_role('link',name='参考器物 · 故宫博物院龙泉窑青釉盘口瓶')).to_be_visible()
    page.goto(URL+'#atlas')
    button(page,'进入归墟遗梦').click()
    expect(page.locator('[data-value="find/celadon-fragment"]')).to_have_attribute('data-found','true')
    assert page.evaluate('game.snapshot().inventory["celadon-fragment-keepsake"].quantity===1')
    page.goto(URL+'#culture')
    page.get_by_label('图鉴分类').select_option('relic')
    expect(page.get_by_role('heading',name='寻找瓷器残片')).to_be_visible()
    expect(page.get_by_role('heading',name='初澜一页')).to_have_count(0)
    page.get_by_label('图鉴分类').select_option('scroll')
    expect(page.get_by_role('heading',name='初澜一页')).to_be_visible()

    page.evaluate("save.clock=()=>Date.parse('2026-03-20T22:45:00+08:00');render()")
    expect(page.locator('.page-heading')).to_contain_text('惊蛰')
    page.evaluate("save.clock=()=>Date.parse('2026-03-20T22:46:00+08:00');render()")
    expect(page.locator('.page-heading')).to_contain_text('春分')
    page.goto(URL+'#letters')
    button(page,'让阿橘出发').click()
    button(page,'打开阿橘的来信').click()
    button(page,'收下旅行纪念').click()
    page.get_by_label('旅行地点').select_option('sand-channel')
    page.get_by_label('归来方式').select_option('timed')
    button(page,'让阿橘出发').click()
    expect(page.locator('#travel-clock')).to_be_visible()
    page.evaluate("save.clock=()=>Date.parse('2027-01-01T10:00:00+08:00');updateTimes()")
    button(page,'打开阿橘的来信').click()
    button(page,'收下旅行纪念').click()
    assert page.evaluate('firstLight.travel.claim("voyage-2").changed===false')
    assert page.evaluate('game.snapshot().inventory["tide-ribbon"].quantity===1 && game.snapshot().inventory["stone-lamp"].quantity===1')
    assert page.evaluate('game.story("first-tide").completed')
    page.goto(URL+'#culture')
    page.get_by_role('button',name='冬至',exact=True).click()
    button(page,'完成时令互动并收录').click()
    assert page.evaluate('Object.hasOwn(game.snapshot().culture.done,"term-dongzhi")')
    assert not errors and not remotes,(errors,remotes)

    page.goto(URL)
    expect(page.get_by_role('button',name='开发工具（临时存档）')).to_have_count(0)
    before=page.evaluate("localStorage.getItem(GlassSea.SAVE_KEY)")
    page.goto(URL+'?dev=1')
    button(page,'开发工具（临时存档）').click()
    page.get_by_label('模拟日期').fill('2027-02-05')
    expect(page.locator('#dev-state')).to_contain_text('模拟日期已设置')
    page.get_by_label('主线章节').select_option('home-again')
    button(page,'跳转章节').click()
    expect(page.get_by_role('button',name='开始阅读')).to_be_visible()
    assert page.evaluate('Object.values(game.snapshot().stories).filter(s=>s.completed).length')==8
    page.goto(URL)
    assert page.evaluate("localStorage.getItem(GlassSea.SAVE_KEY)")==before
    for width in [320,390,700,940,1440]:
        page.set_viewport_size({'width':width,'height':850})
        assert page.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth'),width
    assert not errors,errors
    print('两个独立存档的分支和刷新、器物来源与分类、节气切换、长期离开后的来信与库存、时间模拟隔离和桌面窄屏通过')
    browser.close()
