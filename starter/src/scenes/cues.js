// CUES：片中所有“不是简单落在拍 / 半拍 / 小节线上”的时间，全部集中在这一个文件。
// AI 听不到歌：这里的时间是用 tools/measure_cues.py 从音频里测出来的，或者是需求里给的估计值。
// 人用耳朵校正时，只改这个文件的数字，并把来源改成 'ear'。
//
//   名字: [秒（歌曲时间）, 来源, 说明]
//     来源 'measured' = 音频里测到的强起音（measure_cues.py）
//          'initial'  = 需求给的估计值，没测到清楚的起音 —— 交付时列进“需要你耳朵确认”的清单
//          'ear'      = 人听过确认 / 改过
//
// 镜头里用 cue('名字') 取时间。切点一般直接用节拍网格（kit: B(n) / Bt(b) / H(i)），不从这里取。
export const CUES = {
  // 例：
  // firstDrop:  [29.40, 'measured', '第一次鼓点进来，画面整体闪入'],
  // keyWord:    [53.90, 'initial',  '第 29 行的重读词，需要耳朵确认'],
};

export function cue(name) {
  const c = CUES[name];
  if (!c) throw new Error(`cues.js 里没有 "${name}"`);
  return c[0];
}

/** 需要人耳确认的清单（交付时打印出来）。 */
export const toCheckByEar = () => Object.entries(CUES).filter(([, c]) => c[1] === 'initial').map(([k, c]) => `${k}  ${c[0]} s  ${c[2]}`);
