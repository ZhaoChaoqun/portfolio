# LUMOS 页面图片位清单

页面：`replica/work/lumos.html`。图片目录：`replica/assets/img/lumos/`。

- **PPT 截图**：目前放的是晋升 PPT 对应页的截图（已去掉页标题，原尺寸，未打码）。替换时，把新图片用**同一个文件名**（`.webp`）覆盖到图片目录即可；如果是 png/jpg，把 html 里对应 `src` 的扩展名一起改掉，并更新 `width`/`height`。
- **占位**：带斜纹的占位框。把图片放进图片目录，在 html 里搜索对应的 `data-slot="…"`，把整行 `<div class="ph" …>…</div>` 换成：

```html
<button class="lx-shot zoom" type="button" aria-label="查看大图"><img src="../assets/img/lumos/文件名.webp" width="宽" height="高" alt="说明" loading="lazy" decoding="async"></button>
```

所有图片点击都会放大查看（移动端可双指缩放）。图片不会被放大到超过原始宽度，建议宽度 ≥ 1600px。

| # | 图片位 / 文件名 | 内容 | 当前尺寸 | 状态 |
|---|---|---|---|---|
| 1 | `lumos-cover.webp` / `.png` | 封面：LUMOS 首页（PC，浏览器框样机） | 1977×1040 | 用户上传（底部已渐隐融入背景） |
| 2 | `glass-ref-ai.webp` | 质感参考 · AI属性（Figma 115-41） | 1200×1200 | Figma 图 |
| 3 | `glass-ref-product.webp` | 质感参考 · 产品属性（Figma 115-41） | 800×800 | Figma 图 |
| 4 | `glass-ref-user.webp` | 质感参考 · 用户心智（Figma 115-41） | 1000×1000 | Figma 图 |
| 5 | `color-system.webp` / `.png` | 弥散渐变色彩系统（用户导出，Figma 119-107） | 1800×800 | 用户上传 |
| 6 | `assets/video/lumos-input-motion.webm / .mp4`（poster `lumos-input-motion-poster.webp`） | 动效录屏：输入框背景动效 | 1926×1188，4.4 秒 | 用户上传 |
| 7 | `assets/video/lumos-voice-motion.webm / .mp4`（poster `lumos-voice-motion-poster.webp`） | 动效录屏：语音动效 | 1926×1188，5.1 秒 | 用户上传 |
| 8 | `detail-signature.webp` / `.png` | 标志性元素：宋体欢迎语 + 星形元素（合成图） | 2000×836 | 用户上传 |
| 9 | —（原生 SVG，`figure.lx-ai`） | AI 时代的用户行为 · 意图象限 · AI 介入方式（Figma 137-2218） | 矢量 | Figma 重建 |
| 10 | `structure-standalone-1200/2400.jpg` + `-full.jpg`（灯箱） | 独立式：默认双栏 / 扩展三栏 | 原图 3750×4650；页面 2400w/1200w（Lanczos，q92） | 用户原图 |
| 11 | `structure-mobile-1200/2400.jpg` + `-full.jpg`（灯箱） | 移动端：三栏映射为渐进式展示 | 原图 3750×2550；页面 2400w/1200w（Lanczos，q92） | 用户原图 |
| 12 | `structure-sidebar-1200/2400.jpg` + `-full.jpg`（灯箱） | 助手侧栏式：右侧导航 | 原图 3750×2640；页面 2400w/1200w（Lanczos，q92） | 用户原图 |
| 13 | `structure-embedded-1200/2400.jpg` + `-full.jpg`（灯箱） | 嵌入式：浮板与卡片承载 AI 能力 | 原图 3750×4650；页面 2400w/1200w（Lanczos，q92） | 用户原图 |
| 14 | `home-question-1200/2400.jpg` + `-full.jpg`（灯箱） | 首页提问引导 & 追问引导 | 原图 3750×4508；页面 2400w/1200w（Lanczos，q92） | 用户原图 |
| 15 | `input-pc-1200/2400.jpg` | PC 端输入状态 | 原图 3750×4500；页面 2400w/1200w（Lanczos，q92） | 用户原图 |
| 16 | `input-mobile-1200/2400.jpg` | 移动端输入状态 | 原图 3750×2363；页面 2400w/1200w（Lanczos，q92） | 用户原图 |
| 17 | `cot-1200/2400.jpg` | 思维链（各状态与框架形态） | 原图 3750×8591（裁去底部 353px 深灰空白带）；页面 2400w/1200w（Lanczos，q92） | 用户原图 |
| 18 | `data-cards-1200/2400.jpg` | 结果：Markdown 规范与数据卡片 | 原图 3750×6353；页面 2400w/1200w（Lanczos，q92） | 用户原图 |
| 19 | `sources-1200/2400.jpg` | 依据：来源标注（网页 / 知识库 / 万相） | 原图 3750×4316；页面 2400w/1200w（Lanczos，q92） | 用户原图 |
| 20 | `dashboard-1200/2400.jpg` | 沉淀：收藏与固定至「我的看板」 | 原图 3750×4500；页面 2400w/1200w（Lanczos，q92） | 用户原图 |
| 21 | —（原生 SVG，`figure.lx-bs`） | 视觉基座 + 品牌扩展位（Venn 风格重绘） | 矢量 | 原生重建 |
| 22 | `brands-1200/2400.jpg` | 品牌扩展位：各业务系统的差异化 | 原图 3750×4316；页面 2400w/1200w（Lanczos，q92） | 用户原图 |
| 23 | `components-1200/2400.jpg` | AI 组件库总览 | 原图 3750×2250；页面 2400w/1200w（Lanczos，q92） | 用户原图 |

- P41、P53 已改为原生 SVG；P55、P57 已移除。
- 「三个维度交叉推导」右侧原 P34 截图已替换为按 Figma（作品集 · node 111-2）重绘的原生图形（`data-slot="tone-concept"`）：流动渐变背景 + SVG 线框与标注，无需图片文件。
- 「企业 AI 的定位」原 P32 截图已替换为按 Figma（作品集 · node 104-10439）重绘的原生 SVG 图（`data-slot="venn-positioning"`），无需图片文件；改文案直接改 html 中 `.lx-venn-svg` 的 `<text>`。
- `vis-p35` … `vis-p40` 曾是第 02 章「视觉方向」新增的 PPT 局部截图（P35–P40）。
- 动效录屏位（`.mp4`）：替换时把占位换成 `<video data-inview muted loop playsinline preload="metadata" poster="…" width="宽" height="高"><source src="../assets/video/文件名.mp4" type="video/mp4"></video>`，可参考页首演示视频的写法。
- 封面 `lumos-cover`：`<picture>` 同时引用 webp 与 png（png 为兜底），替换时两个文件一起换，并更新 html 中的 `width`/`height`。图片底部与页面背景同色（#FAF8F9），自然融入；首页故事卡片仍使用 `assets/video/lumos-demo.*` 视频。
