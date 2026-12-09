---
name: showcase-render
version: 1.1.0
description: 产品展示视频的Remotion渲染核心组件。将基于HTML的展示动画渲染为高质量的MP4视频文件（1080p/4K）。该组件体积较大，包含完整的Remotion/React渲染引擎。它是showcase-generator的配套组件，通常在用户确认HTML预览后自动调用。
dependencies:
  showcase-generator: "^1.1.0"
---

# Showcase Render (视频渲染器)

产品展示视频系统的Remotion渲染组件。将产品分镜配置渲染为最终的MP4视频文件。

## 🌟 核心能力

1. **Remotion引擎**：基于React的视频生成框架，支持复杂动画
2. **多分辨率支持**：支持1080p和4K超高清输出
3. **精准同步**：与 `showcase-generator` 中的HTML模板动画效果完全一致
4. **组件库**：内置T1-T8八种React模板和三种主题（Blue Tech, Purple Dream, Dark Theme）
5. **版本兼容**：自动检测配置中的模板，提示升级不兼容的模板版本

## 🚀 使用方法

### 环境准备（首次/换机器强烈建议）
```bash
npm run auto-setup
npm run preflight-check -- --config <generator输出的config.json>
# 若失败可运行
npm run doctor -- --config <generator输出的config.json>
```

### 作为组合组件（推荐）
由 `showcase-generator` 自动调用，无需手动操作：
```
用户："导出最终的MP4视频"
```

### 独立使用
可以使用已生成的config.json直接渲染：
```
用户："使用这个config.json渲染1080p的视频"
```

## 📁 目录结构

- `remotion/`：完整的Remotion项目目录
  - `src/templates/`：T1-T8模板的React实现
  - `src/components/`：动态背景等共享组件
  - `remotion.config.ts`：渲染配置
- `scripts/`：渲染控制和版本验证脚本

## 🔧 模板开发与版本管理

1. 本组件必须与 `showcase-generator` 的次版本号（Minor Version）保持同步。
2. 例如：`showcase-generator v1.1.0` 对应 `showcase-render v1.1.0`。
3. 当添加新模板（如T9）时，请在 `remotion/src/templates/` 中实现对照HTML的React组件。
4. 参考指南：[Remotion开发最佳实践](./docs/GSAP_TO_REMOTION_EASING.md)（已引入remotion-video的最佳实践）
