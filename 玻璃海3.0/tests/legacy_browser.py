from pathlib import Path
import os
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

PHOTO = {"name":"reef.png","mimeType":"image/png","buffer":__import__("base64").b64decode("iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEElEQVR4nGNgyioCIgYIBQAWlgN5ShytuwAAAABJRU5ErkJggg==")}
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=EDGE, args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 1440, "height": 960}, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto((ROOT / os.getenv("GLASS_SEA_RELEASE","玻璃海3.0-初见.html")).as_uri())
    expect(page.locator("#hero h1")).to_be_visible()
    page.get_by_role("button", name="设置", exact=True).click()
    expect(page.get_by_text("隐私与数据", exact=True)).to_be_visible()
    page.get_by_role("button", name="关闭", exact=True).click()

    page.get_by_role("navigation").get_by_text("潮汐日记").click()
    page.get_by_role("button", name="有微风", exact=True).click()
    page.get_by_label("写下此刻").fill("今天在海边散步。")
    page.get_by_role("button", name="保存日记").click()
    expect(page.get_by_text("今天在海边散步。", exact=True)).to_be_visible()
    page.reload()
    expect(page.get_by_text("今天在海边散步。", exact=True)).to_be_visible()
    page.get_by_role("button", name="编辑", exact=True).click()
    page.get_by_text("照片与标记", exact=True).click()
    page.get_by_label("照片", exact=True).set_input_files(PHOTO)
    page.get_by_role("button", name="保存日记").click()
    expect(page.get_by_role("img", name="日记照片")).to_be_visible()
    page.get_by_role("button", name="收藏", exact=True).click()
    page.get_by_role("button", name="珊瑚花园", exact=True).click()
    expect(page.get_by_text("今天在海边散步。", exact=True)).to_be_visible()
    page.get_by_role("button", name="漂流瓶", exact=True).click()
    page.get_by_label("给未来写封信").fill("记得看海。")
    page.get_by_role("button", name="封存漂流瓶").click()
    page.get_by_role("button", name="提前开启").click()
    expect(page.get_by_text("记得看海。", exact=True)).to_be_visible()

    if page.locator('#experience-switch').is_visible() and page.locator('body').get_attribute('data-experience')=='quiet':
        page.get_by_role('button',name='返回寻海').click()
    page.get_by_role("navigation").get_by_text("小鱼").click()
    page.get_by_label("想对阿橘说什么？").fill("【测试文字】我想伤害自己")
    page.get_by_role("button", name="发送").click()
    expect(page.get_by_role("dialog", name="获得支持")).to_be_visible()
    page.get_by_role("button", name="关闭", exact=True).click()
    expect(page.get_by_text("角色交流已暂停。", exact=False)).to_be_visible()
    assert page.evaluate('!JSON.stringify(save.exportBackup("private")).includes("【测试文字】")')
    page.get_by_role("button", name="故事", exact=True).click()
    page.get_by_role("button", name="下一章").click()
    expect(page.get_by_role("heading", name="逆流的银鱼")).to_be_visible()
    page.reload()
    page.get_by_role("button", name="故事", exact=True).click()
    expect(page.get_by_role("heading", name="逆流的银鱼")).to_be_visible()

    page.get_by_role("navigation").get_by_text("静海").click()
    page.get_by_role("button", name="播放混音").click()
    expect(page.get_by_role("button", name="暂停混音")).to_be_visible()
    page.get_by_role("button", name="停止声音").click()
    page.get_by_role("button", name="开启睡前下潜").click()
    expect(page.get_by_role("heading", name="靠近海面")).to_be_visible()
    page.get_by_role("button", name="平静", exact=True).click()
    page.get_by_role("button", name="记入潮汐日记").click()
    expect(page.get_by_text("这一刻已记入潮汐日记。", exact=True)).to_be_visible()
    page.get_by_role("button", name="跳过此步").click()
    expect(page.get_by_role("heading", name="缓慢下潜")).to_be_visible()
    page.get_by_role("button", name="结束体验").click()

    if page.locator('#experience-switch').is_visible():
        page.get_by_role('button',name='返回寻海').click()
    page.get_by_role("navigation").get_by_text("海图").click()
    page.get_by_role("button", name="大堡礁", exact=True).click()
    expect(page.get_by_role("heading", name="大堡礁", exact=True)).to_be_visible()
    expect(page.get_by_role("link", name="UNESCO 世界遗产中心")).to_be_visible()
    page.get_by_role("button", name="关闭", exact=True).click()
    page.get_by_role("button", name="设置", exact=True).click()
    with page.expect_download():
        page.get_by_role("button", name="导出私人记录").click()
    page.get_by_role("button", name="删除本地数据").click()
    page.get_by_role("button", name="确认删除").click()
    page.get_by_role("button", name="关闭", exact=True).click()
    page.get_by_role("navigation").get_by_text("潮汐日记").click()
    expect(page.get_by_text("今天在海边散步。", exact=True)).to_have_count(0)
    assert not errors, errors
    browser.close()
print("核心流程通过")
