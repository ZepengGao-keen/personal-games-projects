from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect

RELEASE=Path(__file__).resolve().parents[1]/'玻璃海3.0-有灵.html'

class LocalPage(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path!='/preview.html':
            self.send_error(404)
            return
        body=RELEASE.read_bytes()
        self.send_response(200)
        self.send_header('Content-Type','text/html; charset=utf-8')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass

def check(url):
    with sync_playwright() as p:
        browser=p.webkit.launch()
        profile=browser.new_context(**p.devices['iPhone 13'],reduced_motion='reduce')
        page=profile.new_page()
        errors=[];remote=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        def isolate(route):
            if route.request.url.startswith(url):
                route.continue_()
            else:
                remote.append(route.request.url)
                route.abort()
        page.route('http*://**/*',isolate)
        for route,name in [('journey','山海寻光记'),('sanctuary','栖海'),('poem/moon','海上生明月'),
                           ('pearls','情绪珍珠'),('post','深海邮局'),('workshop','清欢坊'),('culture','时令与图鉴')]:
            page.goto(url+'#'+route)
            expect(page.get_by_role('heading',name=name,exact=True)).to_be_visible()
            assert page.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth'),route
            if route=='poem/moon':
                page.get_by_role('button',name='纯音景',exact=True).tap()
                expect(page.get_by_role('button',name='退出纯音景')).to_be_visible()
                page.get_by_role('button',name='退出纯音景').tap()
            if route=='pearls':
                page.get_by_role('button',name='保存私人珍珠').tap()
                expect(page.get_by_text('独立珍珠',exact=True)).to_be_visible()
                page.reload()
                expect(page.get_by_text('独立珍珠',exact=True)).to_be_visible()
        assert not errors and not remote,(errors,remote)
        print('WebKit iPhone 13 模拟通过（本机 HTTP），触控、窄屏、无外部访问、刷新恢复通过')
        browser.close()

with ThreadingHTTPServer(('127.0.0.1',0),LocalPage) as httpd:
    Thread(target=httpd.serve_forever,daemon=True).start()
    try:
        check(f'http://127.0.0.1:{httpd.server_port}/preview.html')
    finally:
        httpd.shutdown()
