// 逐拍缩略图（回归用）。改共用代码（src/engine、调色板、config）之前出一套，改完再出一套，
// 用 compare_sheets.py 逐格算差异：没打算改的地方必须一格都不差。只打开有差异的格去看。
//
//   node tools/sheets.mjs <前缀> [--from 秒] [--to 秒] [--half] [--per 32]
//     例：node tools/sheets.mjs r0                 改之前：全片每拍一格
//         node tools/sheets.mjs r1                 改之后
//         .venv\Scripts\python tools/compare_sheets.py --a r0 --b r1 --sets out/r0_sets.json
//   --half 每半拍一格（副歌、快切段）。输出 out/<前缀>_<组号>.png，每组 --per 格，以及 out/<前缀>_sets.json。
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
const feats = JSON.parse(fs.readFileSync(path.join(ROOT, cfg.paths.features), 'utf8'));
const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const prefix = argv.find((a, i) => !a.startsWith('--') && !(i && argv[i - 1].startsWith('--'))) || 'r0';
const step = argv.includes('--half') ? 0.5 : 1, per = +arg('per', 32);
const from = +arg('from', 0), to = +arg('to', feats.meta.duration);
const { t0, period } = feats.grid;
export const TILE = { w: 640, h: 360, cols: 8, pad: 6 };

const times = [];
for (let b = Math.ceil((from - t0) / period / step) * step; t0 + b * period <= to; b += step) if (t0 + b * period >= 0) times.push(+(t0 + b * period).toFixed(4));
const sets = {};
for (let i = 0; i < times.length; i += per) sets[String(i / per).padStart(2, '0')] = times.slice(i, i + per);

fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });
for (const [name, ts] of Object.entries(sets)) {
  const r = spawnSync(process.execPath, ['export/export.mjs', '--sheet', `out/${prefix}_${name}.png`, '--times', ts.join(','), '--cols', String(TILE.cols), '--width', String(TILE.w), '--height', String(TILE.h)], { cwd: ROOT, stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
fs.writeFileSync(path.join(ROOT, 'out', `${prefix}_sets.json`), JSON.stringify({ tile: TILE, sets }));
console.log(`[sheets] ${times.length} 格 -> out/${prefix}_*.png（${Object.keys(sets).length} 张）`);
