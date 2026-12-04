# 10 渲染导出

无头 Chrome 逐帧调用 `renderFrame(t)` → 原始像素经 WebSocket → ffmpeg stdin → mp4。不录屏，所以每次导出完全一样。

## 档位

| 命令 | 规格 | 用途 |
| --- | --- | --- |
| `npm run sheet -- --times 12,13.5,15` | 静帧拼图 | 每段做完自查，最常用 |
| `npm run export:draft` | 960×540 30fps | 看节奏、给人看草稿 |
| `npm run export:preview` | 1080p60 | 审片、光敏检测 |
| `npm run export:4k` | 3840×2160 60fps | 定稿 |

片段：加 `-- --start 59 --end 75`（歌曲时间，秒）。

## 时间估算（先实测）

速度取决于显卡和编码器。先导 10 秒测 fps，再乘时长。参考（Intel 核显、无 NVENC、libx264）：
- 1080p60 约 4 fps → 3.5 分钟歌（约 12,700 帧）≈ 55 分钟
- 4K60 大约再慢 3–4 倍 → 3–4 小时
有 NVIDIA 显卡会自动用 h264_nvenc，快很多。

## 长时间渲染

- 放后台跑，输出写日志，结束时追加一行 DONE：
  ```
  start /b cmd /c "npm run export:preview > out\render.log 2>&1 && echo DONE >> out\render.log"
  ```
- 渲染时别动 `src/` 和 config.json（引擎是渲染开始时加载的，中途改不影响，但容易忘了哪版是哪版）
- 确认用的是 GPU：日志里 renderer 不能是 SwiftShader / llvmpipe

## 常见问题

- 宽高必须是偶数
- 找不到浏览器：`config.json -> export.browserChannel` 改成 `msedge`
- 字体变成系统字：字体没登记，或中文字没列进 `fonts.cjk.text`
