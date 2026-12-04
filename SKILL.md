---
name: gmv-kit
description: 用代码逐帧渲染做歌词 MV / GMV / 同人 MV 的全流程工具包：选歌评分、参考片拆解、立项 PLAN、音频节拍分析与 cues、LRC 歌词上屏和中文字幕、自动检查的分镜表、九段式需求交接单（给 Claude / Codex）、可直接复制的确定性渲染引擎（Canvas2D + WebGL 后期、无头 Chrome → ffmpeg、4K60）、光敏和卡点自检、发布清单。只要用户想做 MV、GMV、歌词视频、卡点视频、音乐可视化，想选歌、拆一支参考 MV、给 AI 写 MV 需求、让 Codex 画 MV 角色素材、渲染或检查一支代码做的 MV，就用这个 skill，即使他没提“gmv-kit”。
---

# GMV Kit：用代码做 MV 的全流程

来源：逆向一支由 Claude Code 写代码做成的高质量歌词 MV（87 个镜头、4K60、4 版加 1 轮修复），以及我们自己照着它做第一支片时踩的坑。

**一句话：质量来自“定死的概念 + 写到秒和拍的交接单 + 可检验的合格标准 + 一轮轮出图自查”。人当制片人（定概念、看片、写需求、用耳朵确认、拍板），Claude 当导演兼技术，Codex 用出图能力当美术（也可兼做代码审查）。两个 AI 不共享记忆，靠项目里的 `handoff/` 单子和 `CLAUDE.md` / `AGENTS.md` 协作。**

本 skill 的目录（下文用 `<kit>` 表示本 SKILL.md 所在的文件夹）：
```
<kit>/SKILL.md            本文件：流程总图
<kit>/references/         每个阶段一份说明（按需读，不用一次读完）
<kit>/references/templates/  需求交接单、修复轮、进度记录、素材单模板
<kit>/starter/            可直接复制的项目模板（引擎 + 工具 + 示例镜头）
```

## 流程总图

先判断用户在哪个阶段，只读对应的 reference。

| 阶段 | 做什么 | 产出 | 读 |
| --- | --- | --- | --- |
| 1 选歌 | 8 项评分卡打分 | `docs/SONG.md` | `references/01_song.md` |
| 2 拆参考 | 静帧表 + 逐段笔记（镜头数、切点规律、画面类型） | `docs/ref_study/` | `references/02_reference.md` |
| 3 立项 | 一句话概念、画面类型、颜色 = 状态、角色、弧线、高光。**人拍板，没定不往下走** | `docs/PLAN.md` | `references/03_plan.md` |
| 4 开项目 | 复制 starter，装依赖，放音频和 LRC | 能预览的空项目 | 下方“开新项目” |
| 5 音频 | 测节拍网格，核对偏移，写 cues，列出需要人耳确认的点 | `data/audio_features.json`、`src/scenes/cues.js` | `references/04_audio.md` |
| 6 歌词 | LRC → lyrics.json；中文字幕 | `data/lyrics.json` | `references/05_lyrics.md` |
| 7 分镜 | 每镜写 moment，切点在拍上，代码生成表并自动检查 | `STORYBOARD.md` | `references/06_storyboard.md` |
| 8 需求 | 九段式交接单 + 四张表（首次出现、伏笔回收、画面进出、颜色状态）；改版前先做“体检报告” | `docs/BRIEF_vN.md` | `references/07_brief.md` + `references/15_patterns.md` + `templates/` |
| 9 角色素材 | 给 Codex 写出图单（用它的出图能力），先交一张试；`check_art.py` 验收 / 自动修 | `assets/art/*.png` | `references/09_assets.md` + `references/14_collab.md` |
| 10 做片 | 一段一段写镜头，每镜出图自查，每段记 PROGRESS | `src/scenes/*.js` | `references/08_engine.md` |
| 11 自检 | 静帧、回归缩略图、确定性、光敏、同步 | 检查结果 | `references/11_qa.md` |
| 12 渲染 | 草稿 → 1080p 审片 → 4K 定稿 | `out/*.mp4` | `references/10_render.md` |
| 13 发布 | 署名、简介、封面、光敏提示 | 发布包 | `references/12_release.md` |
| 随时 | Claude × Codex 怎么分工、怎么传单子 | `handoff/` | `references/14_collab.md` |
| 写需求前 | 从标杆片源码逆向出的 12 个需求模式、8 个句式、做的顺序 | | `references/15_patterns.md` |
| 随时 | 翻车了先查这里 | | `references/13_pitfalls.md` |

一般会循环：10–12 做一版 → 人看片 → 写下一版交接单（8）→ 再做。3–4 版之后用修复轮收尾。

## 开新项目

```powershell
Copy-Item -Recurse "<kit>\starter" "<新项目路径>"
cd "<新项目路径>"
npm install
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
```
starter 里已带好 `CLAUDE.md`（给 Claude）、`AGENTS.md`（给 Codex）、`handoff/`（两边传单子）。
然后：音频放 `audio/song.wav`，歌词放 `audio/song.lrc` → `npm run analyze` → `npm run preview` 打开预览，应该能看到示例镜头跟着拍子跳。
需要：Node 20+、Python 3.10+、Chrome 或 Edge。

## 做片时的几条铁律（每条都有原因）

1. **概念定死再精修。** 概念没定就开工，AI 会自己发明设定，越修越怪。有标杆片就先照标杆做，学像了再革新。
2. **歌里唱什么，画面就演什么。** 第一支片先直译，观众才看得懂；比喻、反差是学像以后的事。
3. **代码不画角色。** 代码画的人“不像人”。角色交给画手，代码只负责让它动、上色、做效果。
4. **确定性。** `renderFrame(t)` 只依赖 t，随机数用带种子的 PRNG。这样每次导出完全一样，回归比对才有意义。
5. **切点用网格算，不手写秒数。** 对声音的其他时间全部集中在 cues.js，人只校这一个文件。
6. **每镜必写 moment**（这是什么时刻、一眼要看出什么）。写不出来就是没想清楚。
7. **每镜出图自查**（切点后第一帧、主事件、结束前一帧）。AI 看不到成片，不出图等于盲做。
8. **改共用代码前后出缩略图逐格比对。** 改一处不坏别处。
9. **每段做完记 PROGRESS**，特别是“哪里没照需求做、为什么”。多次对话接力靠它。
10. **需求攒成一份交接单一次给**，不在聊天里零散追加。

## 人（制片人）每一轮只做四件事

1. **看片**：看预览、看单帧，判断对不对、好不好看
2. **写需求**：把意见写成交接单（AI 起草，人定稿）
3. **用耳朵确认**：只改 cues.js 里 AI 列出的那几处时间
4. **拍板**：只在 AI 列出的“需要你决定”处做选择

AI 要主动帮人守住这四件事：把人的口头意见整理进下一版交接单，交付时附上“需要你耳朵确认的 N 处”和“需要你决定的问题”。
