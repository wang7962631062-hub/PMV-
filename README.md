# GMV Kit

用代码逐帧渲染歌词 MV / GMV 的全流程工具包，同时是一个 Claude Code skill。

- `SKILL.md`：流程总图（选歌 → 拆参考 → 立项 → 音频 → 歌词 → 分镜 → 需求 → 素材 → 做片 → 自检 → 渲染 → 发布）
- `references/`：每个阶段的说明和模板（需求交接单、修复轮、进度记录、给 Codex 的出图单）
- `starter/`：可直接复制的项目模板：确定性渲染引擎（Canvas 2D + WebGL 后期，无头 Chrome → ffmpeg，最高 4K60）和自检工具
- `research/`：对一支开源歌词 MV 源码的逐段逆向解码，以及从中提炼的需求写法
- `INSTALL.md`：本地部署说明

## 致谢

`starter/` 的引擎与部分工具派生自 [Nyankomintsu/world-execute-me-lyric-mv](https://github.com/Nyankomintsu/world-execute-me-lyric-mv)（MIT License，见 `starter/LICENSE`）。`research/` 是对该项目公开源码和制作文档的学习笔记。

本仓库不包含任何歌曲音频、歌词文本或角色图片；使用时请自备有授权的素材。
