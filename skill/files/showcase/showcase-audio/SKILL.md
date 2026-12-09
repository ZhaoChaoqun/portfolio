---
name: showcase-audio
version: 1.1.0
description: 产品展示视频的音频处理核心组件。支持添加企业风格背景音乐、调用CodeFlicker主AI生成配音稿、调用Edge-TTS合成语音，并自动混音。这是showcase-generator的配套组件，通常由generator自动调用，但也可以独立运行为任何视频或HTML添加音频。配音稿由CodeFlicker主AI根据时长规则自动生成，无需配置API Key。
---

# Showcase Audio (音频处理器)

产品展示视频系统的音频处理组件。为生成的视频或HTML页面提供背景音乐和专业的AI配音。

## 🌟 核心能力

1. **背景音乐库**：内置3首企业宣传风格背景音乐，自动循环
2. **AI文案生成**：利用GPT-4按“时长-字数映射规则”生成配音稿（先展示给用户确认）
3. **语音合成**：仅在用户确认配音稿后，调用Edge-TTS生成高质量自然语音
4. **智能混音**：自动平衡背景音乐（1.2倍）和配音（3.0倍）音量
5. **双模式支持**：
   - 注入到HTML（为HTML预览添加音频播放器）
   - 混合到Video（使用FFmpeg为MP4添加音轨）

## 🚀 使用方法

### 环境准备（首次/换机器强烈建议）
```bash
npm run preflight-check -- --config <generator输出的config.json>
```

### 作为组合组件（推荐）
由 `showcase-generator` 自动调用，无需手动操作：
```
用户："使用demo.xlsx生成带AI配音的视频"
```

### 独立使用
可以为已有的视频添加配音：
```
用户："为这个展示视频添加企业背景音乐和解说配音，文案是..."
```

## 📁 目录结构

- `libraries/background-music/`：内置的企业级背景音乐库
- `scripts/`：音频处理核心脚本（TTS、混音、文案生成）
- `install-edge-tts.sh`：Edge-TTS自动安装脚本

## 🔧 环境要求

首次使用语音合成功能时，系统会自动执行 `install-edge-tts.sh` 安装所需的 Python 依赖。无需手动配置。
