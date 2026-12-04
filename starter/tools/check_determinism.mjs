// 确定性检查：渲染路径（src/，除 main.js 的预览部分）里不得出现墙钟和非种子随机数。
// 思路借自 alpha34727/world_execute_me_web 的测试（MIT）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BANNED = [/Math\.random\s*\(/, /Date\.now\s*\(/, /new Date\s*\(/, /performance\.now\s*\(/, /requestAnimationFrame\s*\(/, /setTimeout\s*\(/, /setInterval\s*\(/];
const ALLOW = new Set(['src/main.js']);   // main.js 的预览循环和导出计时只用于显示，不进画面
let bad = 0;
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name), rel = path.relative(ROOT, p).replaceAll('\\', '/');
    if (f.isDirectory()) { walk(p); continue; }
    if (!/\.(m?js)$/.test(f.name) || ALLOW.has(rel)) continue;
    fs.readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
      if (line.trim().startsWith('//')) return;
      for (const re of BANNED) if (re.test(line)) { console.log(`${rel}:${i + 1}  ${line.trim()}`); bad++; }
    });
  }
})(path.join(ROOT, 'src'));
console.log(bad ? `✗ ${bad} 处违反确定性` : '✓ 渲染路径里没有墙钟和非种子随机数');
process.exit(bad ? 1 : 0);
