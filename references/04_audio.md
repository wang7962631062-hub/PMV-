# 04 音频分析与 cues

**AI 听不到歌。** 所以：凡是需要对声音的时间，一律测出来，集中写在一个文件里，人只用耳朵校这一个文件。

## 步骤

1. 音频放 `audio/song.wav`（mp3 先转：`ffmpeg -i song.mp3 audio/song.wav`）
2. Python 环境（一次）：
   ```
   python -m venv .venv
   .venv\Scripts\pip install -r requirements.txt
   ```
3. `npm run analyze` → `data/audio_features.json`：
   - `bpm`、`grid.t0`（第 0 拍）、`grid.period`（一拍秒数）、`downbeatPhase`（哪拍是小节头）
   - 每帧（60 fps）的 rms / low / mid / high 能量、32 段频谱、起音（onsets）
4. **核对网格**：在预览里（`npm run preview`）打开节拍显示，跟着听 3 个位置（开头、第一段副歌、结尾）。
   - 网格整体早 / 晚：改 `config.json -> timing.offset`（正数 = 画面整体往后）
   - 拍子越走越偏：BPM 测错了，或者歌本身变速 → 要分段处理
5. **写 cues**：`src/scenes/cues.js`。凡是镜头里要对准的、不在拍 / 半拍上的时间（某个字、某声鼓），都写在这里：
   ```js
   keyWord: [53.90, 'initial', '第 29 行重读词，大字砸下来'],
   ```
6. `npm run cues` 跑 `measure_cues.py`：它在每个 cue 附近找人声 / 鼓点的强起音，打印实测值。实测清楚的改成 `'measured'`，测不清的保持 `'initial'`。
7. 交付时打印 `toCheckByEar()`：**需要人耳确认的清单**（一般 10 处以内）。人听完只改 cues.js 的数字，来源改成 `'ear'`。

## 原则

- 切点用网格（B / Bt / H），不用 cues。cue 只管“镜头里面”的事件。
- 歌词行时间来自 LRC，常常差 50–200 ms；关键词行会自动吸附到最近的拍（`timing.keywordSnap`）。
- 同一首歌换了音源（不同版本、不同片头静音），先测偏移再改 `timing.offset`，不要一个个改 cue。
