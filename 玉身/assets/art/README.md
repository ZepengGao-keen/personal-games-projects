# 《玉身》美术资产说明

以下为原版素材制作与接入记录。现行五幕仍使用其中的 B2 美术与本地贴图，运行与玩法以游戏目录的 README 为准。

> 本目录放**本地生成图**。生成后按文件名放入；游戏在图片缺失时自动回退到现有 SVG/CSS。
>
> 重要：所有图**不要带文字、logo、水印**。游戏里的场口名、价格、标签全部用 HTML 叠字，避免 AI 生成乱码。

---

## 1. 统一风格

**Style bible（每条 prompt 都带上）**

```text
cinematic still, painterly realism, muted jade-green and amber palette,
rain-soaked night, chiaroscuro lighting, warm tungsten key light from upper left,
cool jade-green rim light, 35mm film grain, shallow depth of field,
no text, no letters, no watermark, no logo, no signature, no famous person,
no recognizable brand, no cartoon, no anime
```

**Negative prompt**

```text
text, letters, Chinese characters, watermark, logo, signature,
extra fingers, deformed hands, cartoon, anime, illustration,
low resolution, oversaturated, plastic skin, modern city, neon signs,
HDR, Instagram filter
```

**统一调色**

- 关键光：左上方暖黄（约 3000K）。
- 轮廓光：右后方冷绿。
- 背景压暗，主体只占 1/3–1/2。
- 后期统一：`saturate(.9) contrast(1.05)`，加一层暖色/绿色叠加。
- 人物脸部可部分在阴影里，避免“AI 脸”违和。

---

## 2. 资产清单

| 文件名 | 尺寸 | 用途 | 优先级 |
|---|---|---|---|
| `home-keyart.jpg` | 2560×1440 | 首页主视觉，左侧留标题空白 | P0 |
| `bg-market-wide.jpg` | 2560×1440 | 第一幕“走近摊位”宽景 | P0 |
| `bg-stall-near.jpg` | 2560×1440 | 第一幕桌面近景/背景（已有石头，作为气氛参考） | P0 |
| `bg-stall-empty.jpg` | 1600×900 | 第一幕桌面/看料底图，**无石头**，用于合成 | P0 |
| `char-seller.png` | 1200×1600 | 货主半身像，暗背景 | P0 |
| `char-rival.png` | 1200×1600 | 同行半身像，暗背景 | P0 |
| `stone-a.jpg` | 1024×1024 | 黑乌砂单石，深色布上 | P1 |
| `stone-b.jpg` | 1024×1024 | 黄沙皮单石 | P1 |
| `stone-c.jpg` | 1024×1024 | 白盐沙单石，开窗见绿（开窗后） | P1 |
| `stone-c-closed.jpg` | 1024×1024 | 白盐沙单石，未开窗（开窗前） | P0 |
| `tex-cloth.jpg` | 1024×1024 | 深靛蓝粗布，可平铺 | P1 |
| `tex-paper.jpg` | 1024×1024 | 米黄手工纸，可平铺 | P1 |
| `char-miner-photo.jpg` | 1024×1024 | 矿工旧照片（可选） | P2 |
| `bg-workshop.jpg` | 2560×1440 | 第二幕切料工坊（后续） | P2 |
| `bg-carving.jpg` | 2560×1440 | 第三幕玉雕工作室（后续） | P2 |

---

## 3. Prompt

### 3.1 首页主视觉 `home-keyart.jpg`

```text
A cinematic still life of one rough jadeite boulder and one carved jade pendant
resting on dark green indigo cloth, a single warm tungsten light from upper left,
deep shadows, subtle rain mist, large empty negative space on the left for a title,
muted jade-green and amber palette, painterly realism, 35mm film grain,
shallow depth of field, no text, no watermark, no logo, no hands, no people
```

### 3.2 第一幕宽景 `bg-market-wide.jpg`

```text
Wide establishing shot of a rainy night jade rough-stone market on the
Yunnan-Myanmar border, tarpaulin stalls, hanging warm tungsten bulbs,
wet muddy ground with reflections, wooden tables, sacks and rough stones,
distant dark mountains, thin rain, atmospheric haze,
no people in the foreground, cinematic painterly realism,
muted jade-green and amber, 35mm film grain, no text, no watermark, no logo
```

### 3.3 摊位近景 `bg-stall-near.jpg`

```text
Close view of a wooden stall table under a single hanging tungsten bulb,
dark indigo cloth, three rough jadeite boulders in shadow, a chipped enamel teacup,
a brass magnifier, a black flashlight, a paper receipt, a red seal,
rain dripping from the tarpaulin edge, deep green darkness around the light,
cinematic still life, painterly realism, warm key light upper left,
no people, no text, no watermark, no logo
```

### 3.4 货主 `char-seller.png`

```text
Three-quarter portrait of a middle-aged jade rough-stone seller,
weathered sun-darkened face, short greying hair, wearing a dark green jacket
and a miner's headlamp pushed up on his forehead, seated behind a wooden table,
warm tungsten bulb above, rain and dark market bokeh behind,
quiet wary expression, rough hands resting on the table,
cinematic painterly realism, chiaroscuro, muted jade-green and amber,
shallow depth of field, dark background, no text, no watermark, no logo
```

> 如果手部生成不好：改成“bust portrait, hands out of frame”。

### 3.5 同行 `char-rival.png`

```text
Three-quarter portrait of a young female jade trader, dark rain jacket,
standing under a black umbrella, holding a phone, side glance toward the table,
cool jade-green rim light from behind, warm tungsten bulb bokeh,
wet night market background, confident quiet expression,
cinematic painterly realism, shallow depth of field, dark background,
no text, no watermark, no logo
```

### 3.6 三块毛料 `stone-a/b/c.jpg`

共同前缀：

```text
A single rough jadeite boulder resting on dark indigo cloth,
warm tungsten key light from upper left, deep shadow, macro detail,
cinematic still life, painterly realism, no hands, no people,
no text, no watermark, no logo
```

分别替换主体：

- A：
  ```text
  black-grey weathered crust, coarse surface, one thin hairline crack on the upper edge,
  faint green traces in the crust
  ```
- B：
  ```text
  yellow-brown sandy crust, coarse granular surface, dark irregular patches,
  dull and dry, little green visible
  ```
- C：
  ```text
  pale grey-white thin crust, smooth water-worn surface,
  one small polished window revealing vivid green jade inside,
  subtle cotton-like white inclusions
  ```

> 交互仍用现有 SVG 石头做命中区；生成图可作为卡片/背景/纹理层。不要把交互完全交给生成图，否则裂的位置和点击区域会对不上。

### 3.7 布料 `tex-cloth.jpg`

```text
Top-down flat scan of dark indigo handwoven cloth, subtle weave texture,
faint water stains, scattered rock dust, very dark, no objects, no text
```

### 3.8 纸张 `tex-paper.jpg`

```text
Flat scan of aged handmade rice paper, warm beige, visible fibers,
subtle stains and creases, soft even light, no text, no writing
```

### 3.9 矿工旧照片 `char-miner-photo.jpg`（可选）

```text
A faded 1990s photograph of a jade miner at a mountain pit,
dusty work clothes, headlamp, blurred background, creased paper texture,
muted colors, no text, no watermark
```

---

## 4. 生成流程

1. 先用同一组 style/negative prompt 生成 `bg-market-wide` 与 `char-seller`，确定色调和光向。
2. 用同一 seed / reference image 生成其余人物和石头。
3. 每张图只保留一个主体；不要在一张图里塞三块石头（交互会对不上）。
4. 生成后：
   - 裁切到目标比例；
   - 压缩为 JPG/WebP，单张 < 500KB；
   - 去掉 AI 生成的水印/伪文字；
   - 统一调色。
5. 放入 `game/assets/art/`，文件名与上表一致。
6. 在 `manifest.json` 里登记来源、工具、日期、prompt 版本。

---

## 5. 接入原则

- **图片只做气氛，不做信息**：所有场口、价格、标签、裂纹说明用 HTML 叠字。
- **可替换**：图片缺失时，现有 SVG/CSS 仍然成立。
- **不改交互几何**：放大镜/手电/开窗仍作用在现有 SVG 石头上；生成图只做底层/装饰。
- **统一调色**：CSS 里加 `filter: saturate(.9) contrast(1.05)` 和暖/绿叠加层。
- **性能**：首屏只加载 `home-keyart` / `bg-market-wide` / 两张人物；其余 `loading="lazy"`。
- **版权/披露**：生成图是 AI 辅助素材，必须在 README 与成果说明中如实说明；保留 prompt 与生成记录。

---

## 6. 原创声明提示

如果最终使用生成图，成果说明里建议写：

> 本作部分场景与人物概念图由生成式图像工具辅助生成，经本人筛选、裁切、调色与合成；游戏代码、交互设计、文本、知识结构与整体美术方向由本人完成。所有生成图均保留 prompt 与生成记录，未使用他人作品、品牌标识或真实人物肖像。

不要写“全部手绘”或“完全独立绘制”。课程要求原创声明，如实说明 AI 辅助部分即可。

## 当前交付

本目录已接入 8 张 P0 美术和 2 张 P1 材质。实际尺寸、生成次数、候选选择理由和提示词见 `manifest.json`。候选原图留在 ImageGen 输出目录，游戏仅加载选用的压缩版本。


---

## 7. V3 补充图（只补两张）

### 7.1 `bg-stall-empty.jpg`

```text
16:9 close view of a rainy night jade stall table, dark indigo cloth on aged wood,
one hanging amber tungsten bulb upper left, rain dripping from the tarpaulin edge,
a chipped enamel cup, brass magnifier, black flashlight, blank paper receipt,
red seal, no stones, no people, clear empty center for three stones,
cinematic painterly realism, warm amber key from upper left and cool muted
jade-green rim light, low saturation, subtle 35mm grain,
no text, no letters, no watermark, no logo.
```

### 7.2 `stone-c-closed.jpg`

```text
Square macro still life of a single pale grey-white jadeite rough boulder
on dark indigo cloth, thin smooth water-worn crust, no window, no green opening,
subtle white cotton texture under the surface, warm tungsten key from upper left,
deep shadow, no hands, no people, cinematic painterly realism,
no text, no watermark, no logo.
```

> 这两张是为了“合成”而不是“展示”：空桌用来放三块石头；C 的未开窗版本用来做开窗前后对比。

---

## 8. 序章场景图

### 8.1 `prologue-mountain.jpg`（16:9）

```text
Pre-dawn misty mountain ridge on the Yunnan–Myanmar border, a narrow miners'
trail, distant camp lights, cold blue-green fog, a warm lantern in the foreground,
no people, cinematic painterly realism, muted jade-green and amber, 35mm grain,
no text, no letters, no watermark, no logo.
```

### 8.2 `site-slope.jpg`（4:3）

```text
Steep rocky mountain slope at dawn, exposed jadeite outcrop with dark weathered
crust, loose stones, a rope and a pickaxe, thin mist, no people,
cinematic painterly realism, warm amber key and cool green rim light,
no text, no watermark, no logo.
```

### 8.3 `site-valley.jpg`（4:3）

```text
Shallow stream valley at dawn, rounded jade boulders in clear water, wet pebbles,
thin mist between dark green hills, no people, cinematic painterly realism,
warm amber key and cool green rim light, no text, no watermark, no logo.
```

### 8.4 `site-oldpit.jpg`（4:3）

```text
Abandoned old jade pit, timber supports, mossy rock walls, a dark tunnel,
a rusty miner's lamp, faint dawn light from the entrance, no people,
cinematic painterly realism, no text, no watermark, no logo.
```

### 师傅头像

`b2/master.jpg` 是唯一显示的人脸。当前从已有教师参考衍生图
`b2/char-npc-shared.jpg` 裁取头像。TODO：补齐 `reference/teacher.jpg` 后，
换成同一张脸的 B2 工笔肖像。
