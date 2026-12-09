---
version: alpha
name: 设计变量 Token 规范
description: EA/EED 设计变量基础层规则。用于统一灵创生成页面、组件和业务模块时的颜色、字体、间距、圆角、阴影、边框、遮罩和状态变量。所有页面容器、基础组件和业务组件必须引用本规范，不得自造视觉变量。
priority: high
source:
  colors: "Figma 2187:1484 01-通用场景色"
  shadow: "Figma 2187:4577 02-阴影"
  radius: "Figma 2187:4676 03-圆角"
  spacing: "Figma 2187:9334 04-间距"
  typography: "Figma 5:2 字体样式"
---

# 01 - 设计变量 Token 规范

> 页面规则先行，组件规则后置；容器先行，内容后置；结构先行，代码后置。未完成规则阅读、容器选型和组件来源确认前，不得生成页面或代码。

本规范是所有视觉样式的变量基础层。灵创生成任何页面、设计稿或代码时，必须优先使用本规范中的 Token。

正确阅读顺序：

```text
00-生成前置规则
→ 01-设计变量Token规范
→ 02-页面布局容器模板规范
→ 03-基础组件高精度规范
→ 04-表格业务组件规范（如包含表格）
```

---

## 1. Token 使用总原则

### 1.1 禁止自造 Token

禁止在生成过程中自行新增或估算以下视觉变量：

- 自定义颜色；
- 自定义字号；
- 自定义字重；
- 自定义圆角；
- 自定义阴影；
- 自定义间距体系；
- 自定义边框颜色；
- 自定义遮罩透明度；
- 自定义状态色。

如果本规范未覆盖某个视觉值，应优先：

```text
使用最接近的已有 Token
→ 使用组件自身默认样式
→ 停止并提示需要补充 Token
```

不得凭 AI 默认经验生成“看起来差不多”的样式。

### 1.2 Token 优先级

```text
组件库真实组件默认 Token
> 01-设计变量Token规范
> 页面布局容器规范中的场景规则
> 基础组件 / 表格组件中的局部规则
> 用户业务文案
> AI 默认经验
```

说明：

- 真实组件自带样式优先，不要覆盖组件默认 Token。
- 如果需要自定义样式，只能从本文件选取 Token。
- 页面、基础组件、表格规则中出现的颜色、字体、间距，都必须与本文件保持一致。

---

## 2. 色彩 Token

### 2.1 文本色 Text Color

| Token | 值 | 用途 |
| --- | --- | --- |
| `color-text-primary` | `#1F2329` | 一级正文、强标题、核心信息 |
| `color-text-secondary` | `#5C6066` | 二级正文、普通说明 |
| `color-text-tertiary` | `#95999E` | 三级说明、弱信息 |
| `color-text-quaternary` | `#C4C7CC` | 四级弱信息、占位提示 |
| `color-text-gray` | `#C4C7CC` | 灰色文字，同 quaternary |
| `color-text-white` | `#FFFFFF` | 深色背景上的白字 |
| `color-text-white-disable` | `#FFFFFF` | 白字禁用态，需结合透明度 |

使用规则：

- 标题、主信息、表头、按钮主要文本使用 `color-text-primary`。
- 说明、辅助文案使用 `color-text-secondary` 或 `color-text-tertiary`。
- Placeholder、禁用文本使用 `color-text-quaternary`。
- 深色背景或主色按钮上的文字使用 `color-text-white`。

### 2.2 背景色 Background Color

| Token | 值 | 用途 |
| --- | --- | --- |
| `color-background-primary` | `#FFFFFF` | 卡片、表格、弹窗、抽屉、浮层 |
| `color-background-secondary` | `#F7F8FA` | 页面大背景、侧边栏、次级区域 |
| `color-background-tertiary` | `#F2F5F7` | 第三级背景、输入框底色、抽屉 Body |
| `color-page-background` | `#F5F7FA` | EA 页面框架常用页面底色 |

使用规则：

- 主内容卡片、弹窗、抽屉面板、表格主体必须使用白底。
- 页面底色使用浅灰，常规为 `#F5F7FA` 或 `color-background-secondary`。
- 抽屉 Body、次级内容背景可使用 `color-background-tertiary`。
- 不得在 Main 主内容区域大面积使用页面灰底。

### 2.3 品牌主色 Theme Color

| Token | 值 | 用途 |
| --- | --- | --- |
| `color-theme-default` | `#0C63FA` | 主按钮、主链接、选中态、标题竖线 |
| `color-theme-hover` | `#338BFF` | 主色 hover |
| `color-theme-active` | `#0050DB` | 主色 active |
| `color-theme-disable` | `#BBD4FE` | 主色禁用 |
| `color-theme-light-default` | `#EDF4FF` | 菜单选中背景、浅选中态 |
| `color-theme-light-hover` | `#D0E1FE` | 浅蓝 hover |
| `color-theme-light-active` | `#A5C6FE` | 浅蓝 active |

使用规则：

- 页面主按钮、主链接、当前选中态使用 `color-theme-default`。
- H3 标题左侧竖线使用 `color-theme-default`。
- 菜单选中背景使用 `color-theme-light-default` 或 `color-mouseactive-blue`。

### 2.4 语义色 Semantic Color

| Token | 值 | 用途 |
| --- | --- | --- |
| `color-danger-default` | `#FC3232` | 错误、删除、不匹配、危险操作 |
| `color-danger-hover` | `#FC5656` | 危险 hover |
| `color-danger-active` | `#DB1D1D` | 危险 active |
| `color-danger-light-default` | `#FFF5F5` | 危险浅背景 |
| `color-success-default` | `#06BF75` | 成功、已满足、通过 |
| `color-success-light-default` | `#E8FAF3` | 成功浅背景 |
| `color-warning-default` | `#FC860F` | 告警、特殊关注 |
| `color-warning-light-default` | `#FFF1E5` | 告警浅背景 |

使用规则：

- 删除、停用、不可逆操作使用危险色。
- 成功、通过、已完成使用成功色。
- 告警、待关注、特殊风险使用告警色。
- 不得用语义色做装饰色。

### 2.5 边框 / 分割线 Line Color

| Token | 值 | 用途 |
| --- | --- | --- |
| `color-line-1` | `rgba(31,35,41,0.08)` | 极细边框、Header/Footer 分割线 |
| `color-line-2` | `rgba(31,35,41,0.12)` | 标准描边，输入框、卡片边框 |
| `color-line-3` | `#EBEDF0` | 表格行分割线、普通描边 |
| `color-line-4` | `rgba(255,255,255,0.10)` | 深色背景上的浅分割线 |
| `color-line-5` | `#F2F5F7` | 弱分割线 |

### 2.6 遮罩 Mask Color

| Token | 值 | 用途 |
| --- | --- | --- |
| `color-mask-1` | `rgba(31,35,41,0.50)` | 抽屉背景遮罩 |
| `color-mask-2` | `rgba(255,255,255,0.50)` | 浅色遮罩 |
| `color-modal-mask` | `rgba(0,0,0,0.60)` | 居中弹窗全屏遮罩 |

### 2.7 交互状态色

| Token | 值 | 用途 |
| --- | --- | --- |
| `color-mouseover-1` | `rgba(61,86,128,0.06)` | 通用列表 hover |
| `color-mouseactive-1` | `rgba(61,86,128,0.08)` | 通用列表 active |
| `color-mouseactive-blue` | `rgba(12,99,250,0.08)` | 菜单选中、蓝色选中底 |

---

## 3. 字体 Typography Token

### 3.1 字体家族与字重

- 中文字体统一使用 `PingFang SC`。
- 只允许 `Regular 400` 和 `Medium 500`。
- 禁止使用 `600`、`700`、`Bold`。
- 强调和标题使用 Medium 500。
- 正文和说明使用 Regular 400。

### 3.2 字号体系

| Token | font-size | line-height | weight | 适用场景 |
| --- | --- | --- | --- | --- |
| `font-10-regular` | 10px | auto | 400 | 极小辅助信息，慎用 |
| `font-10-medium` | 10px | auto | 500 | 极小强调，慎用 |
| `font-12-regular` | 12px | 16px | 400 | 小文本、次要备注、副标签 |
| `font-12-medium` | 12px | 16px | 500 | 小标签强调、Badge 数字 |
| `font-13-regular` | 13px | 18px | 400 | Dropdown 列表项、紧凑型正文 |
| `font-13-medium` | 13px | 18px | 500 | Dropdown 选中项、紧凑型标题 |
| `font-14-regular` | 14px | 20px | 400 | 正文、表格单元格、表单内容 |
| `font-14-medium` | 14px | 20px | 500 | 表头、表单 Label、强调正文 |
| `font-15-regular` | 15px | 175% | 400 | AI 气泡正文等特殊场景 |
| `font-16-regular` | 16px | 20px | 400 | 常规标题 |
| `font-16-medium` | 16px | 20px | 500 | 模块标题、H3 16px |
| `font-18-regular` | 18px | 22px | 400 | 弹窗普通标题 |
| `font-18-medium` | 18px | 22px | 500 | 页面级标题、弹窗头部 |
| `font-20-regular` | 20px | 24px | 400 | 四级标题特殊展示 |
| `font-20-medium` | 20px | 24px | 500 | 四级标题强调 |
| `font-22-regular` | 22px | 32px | 400 | 3.5 级标题 |
| `font-22-medium` | 22px | 32px | 500 | 3.5 级标题强调 |
| `font-24-regular` | 24px | 28px | 400 | 三级标题展示 |
| `font-24-medium` | 24px | 28px | 500 | 三级标题强调 |
| `font-28-regular` | 28px | 32px | 400 | 二级标题展示 |
| `font-28-medium` | 28px | 32px | 500 | 二级标题强调 |
| `font-32-regular` | 32px | 36px | 400 | 一级标题展示 |
| `font-32-medium` | 32px | 36px | 500 | 一级标题强调、大看板核心数字 |

### 3.3 B 端常用字体决策

| 场景 | 推荐 Token |
| --- | --- |
| 页面级标题 | `font-18-medium` |
| 弹窗 / 抽屉 Header 标题 | `font-18-medium` |
| H2 / 内容一级标题 | `font-18-medium` |
| H3 / 内容二级标题 | `font-16-medium` |
| H3 二级内容标题 | `font-15-medium` |
| H4 / 小标题 | `font-14-medium` |
| 表头 / 表单 Label | `font-14-medium` |
| 正文 / 表格单元格 | `font-14-regular` |
| 辅助说明 / 标题备注 | `font-13-regular` |
| 小标签 / 副标签 | `font-12-regular` |

---

## 4. 间距 Spacing Token

EED 间距以 4px 为基础单位递增。

| Token | 值 | 用途 |
| --- | --- | --- |
| `spacing-none` | 0px | 无间距 |
| `spacing-mini` | 4px | 图标与文字之间 |
| `spacing-small` | 8px | 按钮与按钮之间、小间距 |
| `spacing-medium` | 12px | 中等间距、操作组间距 |
| `spacing-large` | 16px | 安全边距、筛选项间距、卡片 gap |
| `spacing-page-padding` | 20px | Main 面板 padding，来自页面框架实测 |
| `spacing-x-large` | 24px | 大安全边距、卡片内 padding |
| `spacing-section-gap` | 32px | 二级内容组 gap |
| `spacing-group-gap` | 40px | 一级内容组 gap |
| `spacing-doc-gap` | 88px | 规范文档展示间距，不用于普通业务页面 |

使用规则：

- 图标与文字：4px。
- 按钮组：8px 或 12px。
- 筛选项：16px。
- Main 面板内部 gap：16px。
- Main 面板 padding：20px。
- 卡片内 padding：24px。
- 一级内容组间距：40px。
- 二级内容组间距：32px。
- 不得随意使用 7px、11px、13px、17px、19px 等非体系间距。

---

## 5. 圆角 Radius Token

圆角原则：使用圆角描述容器与界面元素轮廓，遵循“外大内小”的物理规则，保持视觉圆角一致感。

| Token | 值 | 用途 |
| --- | --- | --- |
| `radius-none` | 0px | 无圆角，分割线、直角区域 |
| `radius-xs` | 2px | 极小元素、微弱圆角 |
| `radius-sm` | 4px | 按钮、输入框、选择器、标签 |
| `radius-md` | 8px | 页面主卡片、弹窗、抽屉卡片、内容卡片 |
| `radius-lg` | 12px | 强调卡片、特殊浮层，谨慎使用 |
| `radius-full` | 10000px | 胶囊标签、圆形头像、圆形按钮 |

使用规则：

- 外层容器圆角应大于或等于内层元素。
- 页面 Main、内容卡片、弹窗、抽屉卡片统一使用 8px。
- 按钮、输入框、Select、DatePicker 常规使用 4px。
- 圆形头像和胶囊标签使用 full。
- 不得随意新增 6px、10px、14px 等非规范圆角。

---

## 6. 阴影 Shadow Token

EED 阴影用于表达组件元素的高度层级，分为多个梯度层级。阴影只能用于浮层、弹窗、抽屉、悬浮卡片等需要层级表达的场景。

| Token | 值 | 用途 |
| --- | --- | --- |
| `box-shadow-down-1` | `0 2px 6px rgba(4,21,63,0.08)` | 低层级浮起、轻量卡片 hover |
| `box-shadow-down-2` | `0 4px 10px rgba(4,21,63,0.08)` | Dropdown、Popover、轻浮层 |
| `box-shadow-down-3` | `0 6px 16px rgba(4,21,63,0.08)` | Modal、较强浮层 |
| `box-shadow-down-4` | `0 10px 25px rgba(4,21,63,0.08)` | 高层级浮层、大弹窗 |
| `box-shadow-drawer-left` | `-8px 0 12px rgba(31,35,41,0.08)` | 右侧抽屉左投影 |
| `box-shadow-sticky-left` | `-6px 0 12px rgba(31,35,41,0.06)` | 表格固定列阴影 |

使用规则：

- 普通页面卡片默认不加明显阴影，主要通过白底、圆角和背景区分层级。
- Dropdown / Popover 可使用低层级阴影。
- Modal 可使用中高层级阴影。
- 抽屉使用左侧投影，不使用四周均匀投影。
- 表格固定列可使用横向 sticky 阴影。
- 不得为所有卡片都加阴影，避免 B 端页面视觉噪音。

---

## 7. 场景决策规则

### 7.1 页面容器

| 场景 | Token 决策 |
| --- | --- |
| 页面背景 | `color-page-background` / `color-background-secondary` |
| Main 主内容 | `color-background-primary` + `radius-md` |
| 内容卡片 | `color-background-primary` + `radius-md` |
| Header/Footer 分割线 | `color-line-1` |
| 页面主色强调 | `color-theme-default` |

### 7.2 基础组件

| 场景 | Token 决策 |
| --- | --- |
| 主按钮 | `color-theme-default` + `color-text-white` + `radius-sm` |
| 次按钮 | `color-background-primary` + `color-text-primary` + `color-line-2` + `radius-sm` |
| 输入框 | `color-background-primary` + `color-line-2` + `radius-sm` |
| Placeholder | `color-text-quaternary` |
| 表单 Label | `font-14-medium` + `color-text-primary` |
| 表单正文 | `font-14-regular` + `color-text-primary` |

### 7.3 表格

| 场景 | Token 决策 |
| --- | --- |
| 表头文字 | `font-14-medium` + `color-text-primary` |
| 单元格文字 | `font-14-regular` + `color-text-primary` |
| 表格分割线 | `color-line-3` |
| 行 hover | `color-mouseover-1` |
| 行选中 | `color-mouseactive-blue` |
| 表格主操作链接 | `color-theme-default` |

### 7.4 弹窗与抽屉

| 场景 | Token 决策 |
| --- | --- |
| 弹窗遮罩 | `color-modal-mask` |
| 弹窗面板 | `color-background-primary` + `radius-md` + `box-shadow-down-3` |
| 抽屉遮罩 | `color-mask-1` |
| 抽屉面板 | `color-background-primary` + `box-shadow-drawer-left` |
| 抽屉 Body | `color-background-tertiary` |

---

## 8. 禁止事项

禁止以下行为：

- 使用未在本文件定义的颜色。
- 页面中混用多个近似灰色，例如随意新增 `#F6F7F9`、`#F3F4F6`。
- 使用 600 / 700 字重。
- 正文使用小于 12px 的字号，除非极小辅助信息且有明确规则。
- 自造 6px、10px、14px 圆角。
- 自造阴影或给所有卡片增加阴影。
- 使用非 4px 节奏间距。
- 用颜色装饰代替语义表达。
- 用红色做非危险操作强调。
- 用绿色做普通装饰。
- 弹窗/抽屉遮罩透明度随意变化。

---

## 9. Token 验收 Checklist

生成完成后必须检查：

- [ ] 是否先阅读本 Token 规范。
- [ ] 页面颜色是否来自本文件定义。
- [ ] 字体是否统一为 PingFang SC。
- [ ] 字重是否只使用 400 / 500。
- [ ] 间距是否遵循 4px 节奏。
- [ ] Main padding 是否为 20px。
- [ ] 卡片 padding 是否为 24px。
- [ ] 页面卡片圆角是否为 8px。
- [ ] 按钮/输入框圆角是否为 4px。
- [ ] 弹窗/抽屉阴影是否使用指定 Token。
- [ ] 是否没有自造颜色、圆角、阴影、字号。
- [ ] 语义色是否只用于对应语义场景。
