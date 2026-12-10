# Fonts

`bricolage-cover-800.woff2` is the self-hosted Latin subset of **Bricolage Grotesque** (weight 800, optical size 84) used by the animated Skills covers. It comes from Google Fonts and is licensed under the [SIL Open Font License 1.1](bricolage-OFL.txt). The covers pair it with the existing `fraunces-light-italic-latin.woff2`.

`fraunces-soft-italic-latin.woff2` is **Fraunces Italic**, licensed under the [SIL Open Font License 1.1](fraunces-OFL.txt). It is a self-hosted Latin subset from Google Fonts for the About page headings (500 weight, 72 optical size, 70 softness, wonky forms enabled). The subset retains Basic Latin and the headings’ curly apostrophe, along with the font’s shaping features.

`tiancha-sub.woff2` is a subset of **TianChaWeiDeLianAi (甜茶味的恋爱)**, a commercial font by Tianjin ZHUOMAN Technology Co., Ltd. (字语字库). The subset supports handwritten notes on `skill/showcase-video.html` and `skill/ea-design-system.html`, and the before/after annotations on `work/wanxiang.html`. It is used here for personal portfolio display only. Do not redistribute it separately.

**Before the site goes public, confirm a web-embedding licence.** If there isn't one, delete this file and the TianCha `@font-face` rules in `notebook.css`, `wk.css`, and `wanxiang-diagnosis.css`. The affected text then falls back to the system Kaiti handwriting style.

When extending the subset, run `pyftsubset` on the licensed source with `--flavor=woff2 --layout-features='*'`. Include the union of the current subset’s Unicode cmap and any new characters so all three pages retain coverage.
