// 歌词：你本机的 LRC（config.json -> paths.lrc）-> data/lyrics.json
//   node tools/lyrics.mjs          生成 / 更新 data/lyrics.json
// 预览服务器、导出、分镜表会自动调用 ensureLyrics()：LRC 比 lyrics.json 新才重新生成。
//
// 规则（和标杆片的 parse_lrc 一致）：
//   [mm:ss.xx] 行标签；增强 LRC 的 <mm:ss.xx> 逐字标签会保留为 words（逐字打出）
//   [ti:..] 这类元信息存进 meta；网易云的 {"t":..} 制作人员行存进 credits
//   end = min(下一行开始, 开始 + timing.lyricMaxHold)
//   两行间隔超过 timing.lyricSectionGap 秒 = 新的一段（section）
//   全大写的行 = 关键词（emphasis），引擎会把它吸附到最近的拍上（timing.keywordSnap）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LINE_TAG = /\[(\d+):(\d+(?:\.\d+)?)\]/g, WORD_TAG = /<(\d+):(\d+(?:\.\d+)?)>/, META_TAG = /^\[([a-zA-Z]+):(.*)\]$/;
const sec = (m, s) => +m * 60 + +s;
const r3 = (x) => Math.round(x * 1000) / 1000;

function decode(buf) {
  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) return new TextDecoder('utf-8').decode(buf.subarray(3));
  if ((buf[0] === 0xff && buf[1] === 0xfe) || (buf[0] === 0xfe && buf[1] === 0xff)) return new TextDecoder('utf-16').decode(buf);
  for (const enc of ['utf-8', 'gb18030', 'big5', 'shift_jis']) {
    try { return new TextDecoder(enc, { fatal: true }).decode(buf); } catch { /* next */ }
  }
  return new TextDecoder('latin1').decode(buf);
}

export function parseLrc(text, cfg, source = '') {
  const credits = [], meta = {}, lines = [];
  let hasWords = false;
  for (let row of text.split(/\r?\n/)) {
    row = row.trim();
    if (!row) continue;
    if (row.startsWith('{')) { try { credits.push((JSON.parse(row).c || []).map((c) => c.tx || '').join('')); } catch { /* not json */ } continue; }
    const tags = [...row.matchAll(LINE_TAG)];
    const mm = META_TAG.exec(row);
    if (mm && !tags.length) { meta[mm[1]] = mm[2].trim(); continue; }
    if (!tags.length) continue;
    let body = row.replace(LINE_TAG, '').trim(), words;
    if (WORD_TAG.test(body)) {
      hasWords = true;
      const parts = body.split(new RegExp(WORD_TAG.source));
      words = [];
      for (let i = 1; i + 2 < parts.length; i += 3) words.push({ t: r3(sec(parts[i], parts[i + 1])), text: parts[i + 2] });
      body = words.map((w) => w.text).join('').trim();
    }
    if (!body) continue;
    for (const t of tags) lines.push({ start: r3(sec(t[1], t[2])), text: body, ...(words ? { words } : {}) });
  }
  lines.sort((a, b) => a.start - b.start);
  const { lyricMaxHold: hold, lyricSectionGap: gap } = cfg.timing;
  let section = 0;
  lines.forEach((ln, i) => {
    const next = lines[i + 1]?.start ?? ln.start + hold;
    if (i > 0 && ln.start - lines[i - 1].start > gap) section++;
    const letters = [...ln.text].filter((c) => /\p{L}/u.test(c));
    Object.assign(ln, { index: i, end: r3(Math.min(next, ln.start + hold)), section, emphasis: letters.length > 0 && letters.every((c) => c === c.toUpperCase() && c !== c.toLowerCase()) });
  });
  const sections = [];
  for (let s = 0; s <= section; s++) {
    const ls = lines.filter((l) => l.section === s);
    if (ls.length) sections.push({ index: s, start: ls[0].start, end: ls.at(-1).end, firstLine: ls[0].index, lastLine: ls.at(-1).index });
  }
  return { source, hasWordTimestamps: hasWords, credits, meta, sections, lines };
}

/** data/lyrics.json 不存在或比 LRC 旧时重新生成。没有 LRC：报错说明放哪。 */
export function ensureLyrics({ quiet = false } = {}) {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
  const src = path.join(ROOT, cfg.paths.lrc), out = path.join(ROOT, cfg.paths.lyrics);
  if (!fs.existsSync(src)) {
    if (fs.existsSync(out)) return;                       // 只有 lyrics.json 也能跑
    throw new Error(`[lyrics] 找不到歌词文件 ${cfg.paths.lrc}（config.json -> paths.lrc）。把 LRC 放到那里再跑。`);
  }
  if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs) return;
  const data = parseLrc(decode(fs.readFileSync(src)), cfg, path.basename(src));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(data, null, 1), 'utf8');
  if (!quiet) {
    console.log(`[lyrics] ${data.lines.length} 行, ${data.sections.length} 段, 关键词行 ${data.lines.filter((l) => l.emphasis).length}, 逐字时间 ${data.hasWordTimestamps}`);
    for (const s of data.sections) console.log(`  段 ${s.index}: ${s.start.toFixed(2)}-${s.end.toFixed(2)} s  行 ${s.firstLine + 1}-${s.lastLine + 1}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
  try { fs.rmSync(path.join(ROOT, cfg.paths.lyrics), { force: true }); ensureLyrics(); } catch (e) { console.error(e.message); process.exit(1); }
}
