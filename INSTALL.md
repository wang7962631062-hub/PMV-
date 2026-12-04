# 本地部署 gmv-kit

## 0. 先装好这几样（一次）

| 软件 | 版本 | 检查命令 |
| --- | --- | --- |
| Node.js | 20 以上 | `node -v` |
| Python | 3.10 以上 | `python --version` |
| Chrome 或 Edge | 任意新版 | 渲染用的无头浏览器 |
| Claude Code | 任意 | 用 skill 时需要 |

ffmpeg 不用单独装：npm 会自动带一个（ffmpeg-static）。

## 1. 安装 skill（让 Claude 会用这套流程）

二选一：
- **Claude 桌面版 / claude.ai**：把 `gmv-kit.skill` 拖进对话，点 **Save skill**。
- **Claude Code 本地**：解压后把整个 `gmv-kit` 文件夹放到
  ```
  %USERPROFILE%\.claude\skills\gmv-kit\
  ```
  （确保 `SKILL.md` 就在这个文件夹里面一层）。重开 Claude Code 即可。

## 2. 开一支新片

```powershell
Copy-Item -Recurse "<解压位置>\gmv-kit\starter" "D:\mv\my_first_gmv"
cd "D:\mv\my_first_gmv"
npm install
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
```

然后：
1. 音频放 `audio\song.wav`（mp3 先转：`node_modules\ffmpeg-static\ffmpeg.exe -i song.mp3 audio\song.wav`）
2. 歌词放 `audio\song.lrc`
3. `npm run analyze`：测节拍
4. `npm run preview`：浏览器打开预览，能看到示例镜头跟着拍子跳就是装好了

## 3. 之后怎么用

- 在新片文件夹里打开 Claude Code，说“用 gmv-kit 做这首歌的 MV”。它会从选歌 / PLAN 阶段带你往下走。
- 在**同一个文件夹**里打开 Codex：它会读 `AGENTS.md`。Claude 写好出图单后，你对 Codex 说“读 handoff/to_codex/A01_xxx.md 照做”就行。
- 两边进度都看 `handoff/STATUS.md`。

## 常见问题

- `npm install` 慢：换国内源 `npm config set registry https://registry.npmmirror.com`
- `pip install` 慢：加 `-i https://pypi.tuna.tsinghua.edu.cn/simple`
- 导出报找不到浏览器：`config.json` → `export.browserChannel` 改成 `msedge`
- 没有 NVIDIA 显卡：会自动用 CPU 编码（libx264），1080p 大约 4 帧/秒，长片放后台跑
