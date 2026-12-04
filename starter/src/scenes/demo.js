// 示例段落：演示一个段落文件该怎么写。新片开工后删掉它，或者照它的样子写自己的段。
//
// 要点：
// 1. 每个镜头的 at 都是节拍网格上的时间（B / Bt / H），不手写秒数 —— 这样切点一定踩拍。
// 2. moment 必填：一句话写“这是什么时刻、观众一眼要看出什么”。分镜表会检查。
// 3. render(ctx, t, f, u) 只依赖 t：f = 这一刻的音频特征（beatPulse、lowEnv……），u.k = 镜头内进度 0..1。
// 4. 颜色只用调色板里的角色名（bg / text / me / err ……），不写死 hex。
import { cues, caption } from './kit.js';

export function demoShots(env) {
  const { B, Bt } = cues(env);
  const n = env.lyrics.lines.length;
  const lastLine = Math.max(0, Math.min(3, n - 1));
  return [
    {
      id: 'demo-title',
      at: 0,
      lines: null,
      moment: '片头：黑底上标题慢慢亮起，告诉观众这是什么片',
      layout: 'centred title',
      palette: 'base',
      render(ctx, t, f, u) {
        ctx.text('GMV KIT', 960, 520, { size: 120, align: 'center', color: 'me', font: 'serif', weight: 900, alpha: Math.min(1, u.since / 1.5) });
        ctx.text('starter template', 960, 610, { size: 32, align: 'center', color: 'sub', font: 'mono', alpha: Math.min(1, u.since / 2) });
      },
    },
    {
      id: 'demo-beat',
      at: B(1),
      lines: n ? [0, lastLine] : null,
      moment: '第一段歌词：圆圈随每一拍跳动，歌词在底部逐字打出（演示卡拍和歌词条）',
      layout: 'pulse ring + caption',
      palette: ['base', 'hot', 0.5],
      enter: { type: 'circle', dur: Bt(1) - Bt(0), align: 'end' },
      render(ctx, t, f, u) {
        const r = 180 + 60 * f.beatPulse + 40 * f.lowEnv;
        ctx.circle(960, 470, r, { color: 'me', width: 6 });
        ctx.circle(960, 470, r * 0.6, { color: 'meHot', fill: true, alpha: 0.25 + 0.5 * f.barPulse });
        ctx.text(`bar ${f.bar}  beat ${f.beatInBar + 1}`, 960, 480, { size: 36, align: 'center', color: 'text', font: 'mono' });
        caption(ctx, env, t);
      },
    },
  ];
}
