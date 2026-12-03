"""把模块、样式和沙盒海域打包成离线单文件。"""
from pathlib import Path
import argparse
import hashlib

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'src'
RELEASES = {5: '玻璃海3.0-栖海.html', 6: '玻璃海3.0-有灵.html'}
ARCHIVE = {
    3: ('玻璃海3.0-寻光.html', '3b1971173aa3948921d4a5ff30034f7fa984e79e49d0e60c46c845c835ecb1d4'),
    4: ('玻璃海3.0-清欢.html', '386520c6c6ed66e84abf842360fdc749df6094b5823d2ccd1981523cff1dc09c'),
}
SCRIPTS = [
    'legacy/content.js', 'legacy/audio.js',
    'game/content.js', 'game/world-content.js', 'game/solar-data.js', 'game/calendar.js', 'game/go.js',
    'game/workshop-content.js', 'game/wellness-model.js', 'game/wellness-content.js', 'game/dev.js',
    'game/save.js', 'game/engine.js', 'game/adapters.js', 'game/home.js', 'game/travel.js',
    'game/journey-view.js', 'game/home-view.js', 'game/travel-view.js',
    'game/stage-controllers.js', 'game/world-view.js', 'game/craft.js',
    'game/workshop-media.js', 'game/workshop-view.js', 'game/workshop-ui.js', 'game/backup-view.js',
    'game/wellness-scenes.js', 'game/wellness-view.js', 'game/wellness-ui.js', 'legacy/shell.js',
]
STYLES = ['legacy/style.css', 'game/stage.css', 'game/first-light.css', 'game/world.css',
          'game/workshop.css', 'game/wellness.css']


def read(path):
    return path.read_text(encoding='utf-8-sig')


def digest(data):
    return hashlib.sha256(data).hexdigest()


def build(stage):
    title = '栖海' if stage == 5 else '有灵'
    shell = read(SRC / 'shell.html').replace('· 清欢</title>', f'· {title}</title>')
    styles = '\n'.join(read(SRC / css) for css in STYLES)
    scene = read(ROOT / 'assets/legacy-dive.html').replace('</script', '</glass-script')
    scripts = ['<script type="text/plain" id="model-source">' + scene + '</script>']
    for script in SCRIPTS:
        if stage == 5 and script == 'game/dev.js':
            continue
        javascript = read(SRC / script)
        if '</script' in javascript.lower():
            raise ValueError('运行时代码含有未转义的结束标签 ' + script)
        scripts.append('<script>\n' + javascript + '\n</script>')
    return shell.replace('<!-- APP_STYLES -->', '<style>\n' + styles + '\n</style>').replace('<!-- APP_SCRIPTS -->', '\n'.join(scripts))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--stage', type=int, default=6, choices=[*ARCHIVE, *RELEASES])
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    if args.stage in ARCHIVE:
        name, expected = ARCHIVE[args.stage]
        if not args.check:
            raise SystemExit('这是已归档的发行版本。使用 --check 核对归档文件。')
        saved = (ROOT / name).read_bytes()
        if digest(saved) != expected:
            raise SystemExit('存档版本的校验值有变化。')
        print(f'{name} {len(saved)} bytes SHA256 {expected}（归档文件）')
    else:
        output = ROOT / RELEASES[args.stage]
        release = build(args.stage).encode('utf-8')
        if args.check:
            if not output.exists() or output.read_bytes() != release:
                raise SystemExit('体验版与源码不同步，请重建。')
        else:
            output.write_bytes(release)
        print(f'{output.name} {len(release)} bytes SHA256 {digest(release)}')
