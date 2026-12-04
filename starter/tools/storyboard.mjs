// 由代码里的镜头清单生成 STORYBOARD.md（表格永远和代码一致），并自动检查四件事：
//   1. 每句歌词都有镜头   2. 每个切点都在拍 / 半拍上   3. 每个镜头都写了 moment   4. 没有后备镜头（todo-）
//   node tools/storyboard.mjs
// 段落文件在 Node 下被导入：建镜头清单时不能碰 DOM（art 在这里是空壳）。
// 表格只写歌词行号，不写歌词文字。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Features } from '../src/engine/features.js';
import { Lyrics } from '../src/engine/lyrics.js';
import { buildShots } from '../src/scenes/index.js';
import { ensureLyrics } from './lyrics.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
try { ensureLyrics({ quiet: true }); } catch (e) { console.error(e.message); process.exit(1); }
const cfg = read('config.json');
const features = new Features(read(cfg.paths.features), cfg);
const lyrics = new Lyrics(read(cfg.paths.lyrics), cfg, features);
const art = new Proxy({}, { get: () => () => null });
const shots = await buildShots({ cfg, features, lyrics, art, script: {}, errors: {} });

const tc = (t) => { const a = Math.abs(t), m = Math.floor(a / 60); return `${t < 0 ? '-' : ''}${m}:${(a - m * 60).toFixed(2).padStart(5, '0')}`; };
const beat = (t) => (t - features.t0) / features.period;
const pos = (t) => {
  if (t <= 0.3) return '开头';
  const b = Math.round(beat(t) * 2) / 2, bar = Math.floor(b / 4), off = Math.abs(beat(t) - b) * features.period * 1000;
  return `${bar}:${(b - bar * 4 + 1).toFixed(1).replace('.0', '')}${off > 2 ? ` (+${off.toFixed(0)}ms)` : ''}`;
};
const cell = (s) => String(s ?? '').replace(/\|/g, '/');
const enterText = (e) => (!e || (e.type === 'cut' && !e.flash) ? 'cut' : [e.type, e.dur ? `${+(e.dur / features.period).toFixed(2)} 拍` : '', e.flash ? `flash ${e.flash}` : ''].filter(Boolean).join(', '));
const end = (s) => Math.min(s.until, features.duration);

const rows = shots.map((s) => {
  const lines = s.lines ? (s.lines[0] === s.lines[1] ? `${s.lines[0] + 1}` : `${s.lines[0] + 1}-${s.lines[1] + 1}`) : '-';
  return `| ${tc(s.at)}-${tc(end(s))} | ${pos(s.at)} | \`${s.id}\` | ${lines} | ${cell(s.moment) || '**(未填)**'} | ${cell(s.layout)} | ${cell(s.state)} | ${enterText(s.enter)} |`;
});

const covered = new Set();
for (const s of shots) if (s.lines && !s.id.startsWith('todo-')) for (let i = s.lines[0]; i <= s.lines[1]; i++) covered.add(i);
const missing = lyrics.lines.map((_, i) => i).filter((i) => !covered.has(i));
const offGrid = shots.filter((s) => s.at > 0.3 && Math.abs(beat(s.at) * 2 - Math.round(beat(s.at) * 2)) * features.period * 500 > 2);
const noMoment = shots.filter((s) => !s.moment && !s.id.startsWith('todo-'));
const fallback = shots.filter((s) => s.id.startsWith('todo-'));
const lens = shots.map((s) => end(s) - s.at);

const md = `# 分镜表（自动生成，别手改）

由 \`node tools/storyboard.mjs\` 从代码生成：共 ${shots.length} 个镜头，平均 ${(lens.reduce((a, b) => a + b, 0) / Math.max(1, lens.length)).toFixed(2)} 秒。
提意见直接引用镜头 id。节拍：${features.bpm} BPM，第 0 拍在 ${features.t0} s。“小节:拍”从 0 小节、第 1 拍算，x.5 = 反拍。

| 时间 | 小节:拍 | 镜头 id | 歌词行 | 时刻（moment） | 构图 | 颜色状态 | 进入转场 |
| --- | --- | --- | --- | --- | --- | --- | --- |
${rows.join('\n')}

## 检查

- 歌词覆盖：${missing.length ? `**缺** 第 ${missing.map((i) => i + 1).join(', ')} 行` : `全部 ${lyrics.lines.length} 行都有镜头`}
- 切点对拍：${offGrid.length ? `**不在半拍网格上**：${offGrid.map((s) => s.id).join(', ')}` : '全部在拍 / 半拍上'}
- moment：${noMoment.length ? `**没写**：${noMoment.map((s) => s.id).join(', ')}` : '每个镜头都写了'}
- 后备镜头：${fallback.length ? `**还有 ${fallback.length} 个**（这些行还没做）` : '没有'}
`;
fs.writeFileSync(path.join(ROOT, 'STORYBOARD.md'), md, 'utf8');
console.log(`STORYBOARD.md: ${shots.length} 镜头; 缺歌词行 ${missing.length}; 不对拍 ${offGrid.length}; 没写 moment ${noMoment.length}; 后备 ${fallback.length}`);
process.exit(offGrid.length || noMoment.length ? 1 : 0);
