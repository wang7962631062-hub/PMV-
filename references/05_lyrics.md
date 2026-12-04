# 05 歌词管线

## 流程

`audio/song.lrc`（你准备的 LRC） → `node tools/lyrics.mjs` → `data/lyrics.json` → 引擎读取。
预览、导出、分镜表都会自动调用：LRC 改了就自动重新生成。

## lyrics.json 每行有什么

| 字段 | 意思 |
| --- | --- |
| `start` / `end` | 秒；end = min(下一行开始, 开始 + `timing.lyricMaxHold`) |
| `section` | 段号：两行间隔超过 `timing.lyricSectionGap` 秒算新的一段 |
| `emphasis` | 全大写的行 = 关键词，会吸附到最近的拍 |
| `words` | 增强 LRC（`<mm:ss.xx>` 逐字时间）才有，逐字打出用 |

## 在镜头里用

```js
import { cues, caption } from './kit.js';
const { T, H, text } = cues(env);
// T(i) 第 i 行开始；H(i) 吸附到半拍（当切点）；text(i) 文字
caption(ctx, env, t);              // 底部歌词条，逐字打出
env.lyrics.state(t)                // { index, line, active, n(已打出的字数), done }
```

镜头定义里写 `lines: [a, b]`，表示这个镜头负责第 a–b 行（从 0 算）。分镜表会检查每行都有镜头负责。

## 中文翻译字幕

做法：第二个 LRC（`audio/song.zh.lrc`），用同样的解析，单独做一个叠加层画在最底下。
- 字体：在 `config.json -> fonts.cjk` 加一项，`text` 里列出所有会出现的汉字（只预加载这些字形）：
  ```json
  "cjk": [{ "role": "zhSans", "family": "Noto Sans SC", "pkg": "noto-sans-sc", "weight": 500, "text": "<所有用到的字>" }]
  ```
  然后 `ctx.text(str, x, y, { font: 'zhSans' })`。
- `text` 可以用脚本从中文 LRC 里自动收集，免得漏字（漏的字会用系统字体顶替，很难发现）。

## LRC 小技巧

- 网易云 / QQ 音乐导出的 LRC 常带制作人员行，解析时会自动放进 `credits`，不会当歌词。
- 时间整体偏了：改 `timing.lyricOffset`，只动歌词不动节拍反应。
