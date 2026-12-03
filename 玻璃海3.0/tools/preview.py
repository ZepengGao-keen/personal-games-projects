"""生成三张初见阶段的本地操作截图。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url=(root/'玻璃海3.0-初见.html').as_uri()
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge')
 for mobile in (False,True):
  page=b.new_context(**(p.devices['Pixel 7'] if mobile else {'viewport':{'width':1180,'height':880}})).new_page()
  page.goto(url+'#journey')
  page.get_by_role('button',name='进入初澜湾',exact=True).click()
  if not mobile:page.screenshot(path=str(root/'docs/阶段二-初澜湾.jpg'),scale='css')
  page.get_by_role('button',name='跳过引导',exact=True).click()
  page.get_by_role('link',name='一隅沧海',exact=True).click()
  page.get_by_role('button',name='开始布置',exact=True).click()
  page.get_by_role('button',name='石灯 可摆放 1').click()
  page.locator('#home-board [data-value="1,0"]').click()
  page.screenshot(path=str(root/('docs/阶段二-庭院手机.jpg' if mobile else 'docs/阶段二-庭院.jpg')),scale='css')
 b.close()

