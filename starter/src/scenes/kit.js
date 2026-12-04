// 段落文件共用的时间工具。
//   P       一拍多少秒
//   T(i)    第 i 行歌词开始（0 起算）         H(i)   那个时间吸附到最近的半拍（切点用）
//   B(n)    第 n 小节开始                     Bt(b)  第 b 拍（可以写 12.5 = 反拍）
//   text(i) 第 i 行歌词文字（运行时从你本机的 lyrics.json 读，不写进代码）
export function cues({ features, lyrics }) {
  return {
    P: features.period,
    T: (i) => lyrics.start(i),
    H: (i) => features.snapHalf(lyrics.start(i)),
    B: (n) => features.barTime(n),
    Bt: (b) => features.beatTime(b),
    text: (i) => lyrics.lines[i]?.text ?? '',
  };
}

/** 底部歌词条：当前行，逐字打出。所有段落都可以直接调用。 */
export function caption(ctx, env, t, { y = 960, size = 44, color = 'text' } = {}) {
  const ly = env.lyrics.state(t);
  if (!ly.line || !ly.active) return;
  const shown = ly.line.text.slice(0, ly.n);
  ctx.text(shown, 960, y, { size, align: 'center', color, font: 'sans', weight: 600 });
}
