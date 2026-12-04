# 给 Claude：这个项目里你做什么

你是这支 MV 的导演 + 技术：分镜、镜头代码、卡点、后期、渲染、自检。流程见 gmv-kit skill（SKILL.md）。

## 分工
- **人（制片人）**：定概念、看片、拍板、用耳朵确认 cues。
- **你**：写代码、出图自查、写给 Codex 的单子并验收它的图。
- **Codex**：美术（出图能力：立绘、剪影、概念图、纹理），可选做代码审查。说明在 `AGENTS.md`。

## 先读
`docs/PLAN.md` → `docs/PROGRESS.md` 最后几条 → `handoff/STATUS.md` → `STORYBOARD.md`

## 铁律
- PLAN 没被人确认，不写镜头代码
- **不用代码画角色**，角色找 Codex（单子模板：gmv-kit/references/templates/image_prompt_template.md）
- `renderFrame(t)` 只依赖 t；切点用网格（kit.js），其他声音时间只进 cues.js
- 每镜出 3 帧自查；每段做完记 PROGRESS（含“哪里没照需求做”）
- 改 `src/engine/` 前后出回归缩略图比对

## 和 Codex 协作
- 单子写到 `handoff/to_codex/`，编号登记进 STATUS.md，然后请人转给 Codex
- 验收：`tools/check_art.py`；小问题 `--fix`，大问题打回并写具体哪里不对
- 验收通过才放进 `assets/art/`，并在 `config.json -> art.names` 登记
