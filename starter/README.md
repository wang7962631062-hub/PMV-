# GMV starter

用代码逐帧渲染歌词 MV 的项目模板。流程说明见 gmv-kit 的 SKILL.md 和 references/。

## 快速开始

```powershell
npm install
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
```

1. 音频放 `audio/song.wav`，歌词放 `audio/song.lrc`
2. `npm run analyze`：节拍和能量 → `data/audio_features.json`
3. `npm run preview`：浏览器预览（空格播放，←/→ 跳秒，, / . 逐帧）
4. 照 `src/scenes/demo.js` 写自己的段落，在 `src/scenes/index.js` 注册
5. `npm run storyboard`：生成分镜表并检查
6. `npm run sheet -- --times 12,13.5`：出静帧自查
7. `npm run export:preview` / `npm run export:4k`

## 文档

- `docs/PLAN.md`：立项（概念、画面类型、颜色、角色、弧线）
- `docs/PROGRESS.md`：进度记录，每段做完追加一条
- `STORYBOARD.md`：自动生成，别手改

## 署名

引擎（`src/engine/`、`export/`、部分 `tools/`）来自 Nyankomintsu/world-execute-me-lyric-mv，MIT License，见 LICENSE。
