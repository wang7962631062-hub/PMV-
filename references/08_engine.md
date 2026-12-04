# 08 引擎（starter/）

引擎抽自标杆片（Nyankomintsu/world-execute-me-lyric-mv，MIT，署名保留在 starter/LICENSE）。

## 核心原则

- **确定性**：`renderFrame(t)` 只依赖 t。不准用 `Math.random`、`Date.now`、`performance.now`、`setTimeout`。随机数一律用 `prng.js` 的 `rand(seed, i)`。`npm run determinism` 会扫这些。
- **虚拟画布 1920×1080**：所有坐标都按这个写，导出 4K 时自动放大。
- **两个内容层 + 一个叠加层**：同一时刻最多两个镜头（转场重叠），叠加层放警告、片尾字幕。
- **颜色 = 状态**：镜头只写调色板名（`palette: 'base'`），画东西只用角色名（`color: 'me'`），不写死 hex。

## 目录

```
src/engine/   引擎（一般不改；要改先出回归缩略图）
src/scenes/   你的镜头：index.js 注册段落，kit.js 时间工具，cues.js 时间点，demo.js 示例
export/       预览服务器、逐帧导出
tools/        歌词、音频分析、分镜表、自检
config.json   路径、分辨率、调色板、字体、后期、导出参数
```

## 镜头定义（shot.js）

```js
{
  id: 'c1-plate',                 // 段前缀-名字；分镜表和意见都用它
  at: B(32),                      // 切点：一定用网格算
  lines: [32, 35],                // 负责的歌词行（0 起算）
  moment: '副歌第一句：四张版画依次砸下',   // 必填
  layout: '2x2 grid',             // 构图，几个词
  palette: 'hot' | ['base','hot',k] | (t,f,u)=>spec,
  enter: { type: 'glitch', dur: P, align: 'start', flash: 0.4 },
  camera: (t, f, u) => ({ x, y, zoom, rot }),
  hud: 1,                         // 叠加层不透明度
  render(ctx, t, f, u) { ... }    // u = { at, until, dur, since, k(0..1) }
}
```

## f：这一刻的音乐

`beat` `beatInBar`(0–3) `bar` `beatPhase` `beatPulse`(拍上=1 衰减) `barPulse` `lowEnv`(低频包络，鼓) `rms` `high` `onsetPulse`

## ctx：画东西（draw.js）

`text(str,x,y,{size,weight,color,align,font,alpha,stroke})` `fit` `wrap` `measure`
`line` `poly` `rect` `rrect` `circle` `gradRect` `radial` `glow(color,r,fn)`
`clip(rect,fn)` `clipPath` `masked` `at(x,y,fn,{rot,scale,alpha})` `trail(n,dt,fn)`
`camera({x,y,zoom,rot})` `frame(rect)` `flash(v,color)` `setPal(name)` `col(role,a)`

排版（type.js）：`big` 大字自适应 · `typed` 打字机 · `slam` 逐字砸下 · `onPath` 沿路径 · `wall` 字墙 · `sliced` 切片错位 · `limp` 软塌 · `scramble` 乱码
构图（layout.js）：`split` 左右分 · `hsplit` / `vsplit` · `grid(c,r)` · `corner` · `frameRect` · `SAFE` / `FULL`
形状（shapes.js、geom.js）：形状互变（match cut 用）、几何
其他：`ascii.js` 字符画 · `art.js` 立绘（三色剪影分版、半调、字符屏）

## 转场（transitions.js）

`cut` `fade` `glitch` `scan` `circle` `diag` `grid` `zoom` `shatter` `dissolve` `winclose` `winpop` `push` `slices` `flashcut`
每个都要有动机：glitch = 不稳定 / 错误，fade = 消逝 / 结尾，zoom = 深入 / 拉出……（文件顶部注释有完整对照）

## 后期 fx（镜头里改 `ctx.fx.xxx`）

`glow` `bloomAll` `rays` `streak` `zoomBlur` `zoom` `rot` `shake` `aberration` `rgbSplit` `glitch` `mosh` `mosaic` `invert` `desat` `scan` `vignette` `bright` `flash`
全屏闪光被 `safety.maxFlash` 封顶；其他强光效果靠 check_flash.py 把关。

## 立绘（三色剪影）

`config.json -> art.names` 列出 `assets/art/<name>.png`。要求：只用三种颜色 + 透明、硬边。加载时自动分成三块版，可以分别上色、错位、显隐：
`art.inks()` `art.inkClip()` `art.inkPath()` `art.silhouette()` `art.halftone()` `art.ascii()` `art.fit()`
三色以外的画风：需要改 `art.js` 的分色逻辑，或者直接 `ctx.g.drawImage`。

## 加一段

1. 复制 `demo.js` → `03_verse1.js`，函数改名 `verse1Shots`
2. `index.js` 的 SECTIONS 加一行
3. `npm run storyboard` 看检查结果；`npm run preview` 看效果
