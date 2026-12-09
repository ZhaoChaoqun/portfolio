# Fonts

`bricolage-cover-800.woff2` is the self-hosted Latin subset of **Bricolage Grotesque** (weight 800, optical size 84) used by the animated Skills covers. It comes from Google Fonts and is licensed under the [SIL Open Font License 1.1](bricolage-OFL.txt). The covers pair it with the existing `fraunces-light-italic-latin.woff2`.

`fraunces-soft-italic-latin.woff2` is **Fraunces Italic**, licensed under the [SIL Open Font License 1.1](fraunces-OFL.txt). It is a self-hosted Latin subset from Google Fonts for the About page headings (500 weight, 72 optical size, 70 softness, wonky forms enabled). The subset retains Basic Latin and the headings’ curly apostrophe, along with the font’s shaping features.

`tiancha-sub.woff2` is a subset of **TianChaWeiDeLianAi (甜茶味的恋爱)**, a commercial font by Tianjin ZHUOMAN Technology Co., Ltd. (字语字库). It keeps only the glyphs used for the handwritten notes on `skill/showcase-video.html`. It is used here for personal portfolio display only. Do not redistribute it separately.

**Before the site goes public, confirm a web-embedding licence.** If there isn't one, delete this file and the `@font-face` rule at the top of `assets/notebook.css`. The `--hand` stack then falls back to the system Kaiti handwriting style. For an open-source web font instead, add **Long Cang** (SIL OFL) from Google Fonts to the page head; `--hand` already lists it.

Regenerate the subset with `files/work/nb2_build.py`, which runs `pyftsubset` over the handwritten text.
