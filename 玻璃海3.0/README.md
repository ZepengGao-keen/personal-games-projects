# 玻璃海 3.0 · 沧溟有灵

本次更新入口为 **[玻璃海3.0-沧溟有灵.html](玻璃海3.0-沧溟有灵.html)**。进入「沉船遗迹」→「归墟遗梦 · 沉船船舱」，移动到尽头（也可点「前往深水舷窗」），点击「归墟」指示牌进入山林裂谷；归墟右下角的返回按钮可回到沉船。请将主文件与「归墟.html」保留在同一文件夹；归墟需要联网加载 Three.js。此定制版本不应使用下方旧阶段构建命令覆盖。接入说明见 [归墟接入与山林改造](docs/归墟接入与山林改造.md)。

双击 **[玻璃海3.0-有灵.html](玻璃海3.0-有灵.html)**，用 Edge 或 Chrome 打开。最终版是单个 HTML，玩法、场景与合成音频可以离线使用。主动打开文化、诗文和支持资料链接时需要联网。

## 从哪里开始

- **寻海**　从首页打开「山海寻光记」。在初澜湾拾取贝壳、听阿橘的故事，摆好第一盏灯，再去旅行信箱收信。通过「山海舆图」可自由前往八片海域，「山海图卷」可以继续九章主线。
- **清欢坊**　六项玩法可分别进入，作品与纪念物可以带回庭院。「时令与图鉴」提供日期查询、24 枚时令印、古典资料和按类别查看的已发现图鉴。
- **栖海**　点击右上角「进入栖海」。可选择四个诗境、合成古琴与环境声、睡前故事和陪伴，也可以写日记、制作私人珍珠或寄一只漂流瓶。纯音景保留静音、退出和支持控件，桌面可按 Esc 返回。
- **3D 潜点**　从首页进入珊瑚花园、沉船遗迹或荧光深境。支持拖动视角和缩放。可在设置中使用低画质或减少动态效果。剧情、收藏与庭院也可从二维入口继续。
- **支持、设置和备份**　两种模式都能访问。声音由主动操作开启。日记、题字和珍珠文字默认保存在当前浏览器。

## 接着已有进度玩

在旧 HTML 的设置中分别导出「游戏进度」和「私人记录」，再在最终版导入对应的两个 JSON。浏览器可能按文件路径隔离存储，每份导入只替换所选范围。

最终版可读取 3.0 的 v3、v4、v5 存档，以及 2.0 的 `glass-sea.v1` 和 JSON 备份。共享存储时下次提交会写入 v6。请保留旧版备份以便以后使用旧体验文件。手机实机的文件打开方式和存储行为取决于浏览器。

## 发行文件

| 阶段 | 文件 |
| --- | --- |
| 六 · 有灵 | [最终版](玻璃海3.0-有灵.html) |
| 五 · 栖海 | [阶段五版](玻璃海3.0-栖海.html) |
| 四 · 清欢 | [阶段四版](玻璃海3.0-清欢.html) |
| 三 · 寻光 | [阶段三版](玻璃海3.0-寻光.html) |
| 二 · 初见 | [阶段二版](玻璃海3.0-初见.html) |
| 一 · 筑基 | [阶段一版](玻璃海3.0-筑基.html) |

## 构建与复核

在本目录的 PowerShell 中运行下列命令。构建使用 Python 标准库。测试使用 Node.js、Python Playwright、Edge 与可选的 WebKit。

```powershell
python tools/build.py
python tools/build.py --stage 5
python tools/build.py --check
python tools/build.py --stage 5 --check
node --test tests/*.test.cjs

$env:GLASS_SEA_RELEASE = '玻璃海3.0-有灵.html'
python tests/first_light_browser.py
python tests/stage_browser.py
python tests/world_browser.py
python tests/workshop_browser.py
python tests/legacy_browser.py
python tests/scene_browser.py
python tests/wellness_browser.py
python tests/acceptance_browser.py
python tests/mobile_webkit.py
Remove-Item Env:GLASS_SEA_RELEASE
```

在最终版的文件地址后加 `?dev=1`，可用独立的临时存档模拟日期、跳转剧情、结算旅行或模拟场景失败。普通用户的存档不会进入该模式。

## 文档

- [阶段五 · 栖海](docs/阶段五-栖海.md)
- [阶段六 · 最终验收](docs/阶段六-最终验收.md)
- [最终版架构与迁移](docs/最终版-架构与存档.md)
- [后续 3D 美术清单与替换接口](docs/后续3D资产与替换接口.md)
- [阶段三 · 寻光](docs/阶段三-寻光.md) · [阶段四 · 清欢](docs/阶段四-清欢.md)
- [阶段二 · 初见](docs/阶段二-初见.md) · [阶段一 · 筑基](docs/阶段一-筑基.md)
