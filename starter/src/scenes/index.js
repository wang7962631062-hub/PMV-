// 镜头注册表。每个段落一个文件，返回镜头定义数组（格式见 shot.js 顶部注释）；sequence() 把它们排好、算出转场重叠。
// 新做一段：复制 demo.js -> 05_chorus.js 之类，在 SECTIONS 里加一行。
// 某段文件加载失败或还没做，会用后备镜头顶上（只显示歌词），整片不会挂。分镜表（tools/storyboard.mjs）会把后备镜头列出来。
import { sequence } from './shot.js';

/** [文件, 导出的函数名] 按片中顺序 */
const SECTIONS = [
  ['./demo.js', 'demoShots'],
];

/** 没有被任何镜头覆盖的歌词行：一句一个后备镜头（id 以 todo- 开头，分镜表会报出来）。 */
function fallbacks(env, covered) {
  const { lyrics, features } = env;
  return lyrics.lines.map((ln, i) => i).filter((i) => !covered.has(i)).map((i) => ({
    id: `todo-${i + 1}`,
    at: features.snapHalf(lyrics.start(i)),
    lines: [i, i],
    moment: '',
    layout: 'fallback: lyric only',
    palette: 'base',
    render(ctx) {
      ctx.text(lyrics.lines[i].text, 960, 560, { size: 54, align: 'center', color: 'sub', font: 'sans' });
    },
  }));
}

/** 全部镜头（tools/storyboard.mjs 也用它）。 */
export async function buildShots(env) {
  const defs = [];
  for (const [file, fn] of SECTIONS) {
    try { defs.push(...(await import(file))[fn](env)); } catch (e) { console.warn(`[scenes] ${file} 没用上: ${e.message}`); }
  }
  const covered = new Set(defs.flatMap((s) => (s.lines ? Array.from({ length: s.lines[1] - s.lines[0] + 1 }, (_, i) => s.lines[0] + i) : [])));
  defs.push(...fallbacks(env, covered));
  return sequence(defs, env.features.duration + 1);
}

export async function buildScenes(env) {
  return buildShots(env);
}
