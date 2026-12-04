"""出图验收 / 修正：检查 Codex（或任何出图模型）交来的平涂图是否能被引擎自动分色。

检查：尺寸、透明度（有没有半透明像素）、颜色数、每个像素离色板多远、各颜色占比。
修正（--fix）：去背景色、半透明收成全透明 / 不透明、每个像素收到最近的色板颜色、按需等比缩放居中放进目标画布。

用法：
  .venv\\Scripts\\python tools/check_art.py <图.png> --palette "#DD723F,#F4E0C5,#221916" [--size 1086x1448]
  .venv\\Scripts\\python tools/check_art.py <图.png> --palette "..." --fix [--out 修好的.png] [--bg "#FFFFFF"] [--size WxH]
合格（退出码 0）：尺寸对（给了 --size 时），且实心像素（alpha ≥ 250）里离色板超过 2×--tol（默认 48）的不到 5%（分不清是哪种墨的像素少）。
边缘的抗锯齿 / 半透明像素只报告不判错：引擎加载时会自己分色，标杆片原图边缘也有。
"""
import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image


def hex_rgb(h):
    h = h.strip().lstrip("#")
    return [int(h[i:i + 2], 16) for i in (0, 2, 4)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("png")
    ap.add_argument("--palette", required=True, help="逗号分隔的色值")
    ap.add_argument("--size", help="目标尺寸 WxH")
    ap.add_argument("--tol", type=float, default=24, help="离色板最大允许距离（RGB 欧氏距离）")
    ap.add_argument("--alpha", type=int, default=128, help="--fix 时 alpha 低于它算透明")
    ap.add_argument("--bg", help="--fix 时当作背景抠掉的颜色，如 #FFFFFF")
    ap.add_argument("--fix", action="store_true")
    ap.add_argument("--out")
    a = ap.parse_args()

    pal = np.array([hex_rgb(h) for h in a.palette.split(",")], dtype=np.float32)
    im = Image.open(a.png).convert("RGBA")
    px = np.asarray(im).astype(np.float32)
    rgb, al = px[..., :3], px[..., 3]
    W, H = im.size
    want = tuple(int(v) for v in a.size.lower().split("x")) if a.size else None

    opaque = al >= 255
    semi = (al > 0) & (al < 255)
    d = np.sqrt(((rgb[..., None, :] - pal[None, None]) ** 2).sum(-1))       # H, W, N
    near, dist = d.argmin(-1), d.min(-1)
    vis = al > 0
    solid = al >= 250
    colors = len(np.unique(px[vis].astype(np.uint8).view(np.uint32))) if vis.any() else 0

    print(f"[art] {a.png}")
    print(f"  尺寸 {W}x{H}" + (f"  （要求 {want[0]}x{want[1]}{'，✓' if want == (W, H) else '，✗ 不对'}）" if want else ""))
    print(f"  可见像素 {vis.mean() * 100:.1f}%   半透明像素 {int(semi.sum())}   不同颜色 {colors} 种（色板 {len(pal)} 种）")
    if solid.any():
        far = dist[solid]
        print(f"  实心像素离色板距离：中位 {np.median(far):.1f}  99% {np.percentile(far, 99):.1f}  最大 {far.max():.1f}  超过 {a.tol:g} 的像素 {int((far > a.tol).sum())}")
        for i, h in enumerate(a.palette.split(",")):
            print(f"    {h.strip()}  占可见像素 {((near == i) & vis).sum() / vis.sum() * 100:5.1f}%")
    amb = float((dist[solid] > 2 * a.tol).mean()) if solid.any() else 1.0
    print(f"  分不清墨色的实心像素（离色板 > {2 * a.tol:g}）：{amb * 100:.1f}%（要求 < 5%）")
    ok = (not want or want == (W, H)) and solid.any() and amb < 0.05
    print("  结果：" + ("✓ 合格" if ok else "✗ 不合格" + ("（可以试 --fix）" if not a.fix else "")))

    if a.fix:
        alpha = al.copy()
        if a.bg:
            bg = np.array(hex_rgb(a.bg), dtype=np.float32)
            alpha[np.sqrt(((rgb - bg) ** 2).sum(-1)) < a.tol] = 0
        keep = alpha >= a.alpha
        outpx = np.zeros((H, W, 4), dtype=np.uint8)
        outpx[..., :3] = pal[near].astype(np.uint8)
        outpx[..., 3] = np.where(keep, 255, 0)
        outpx[~keep, :3] = 0
        out = Image.fromarray(outpx, "RGBA")
        if want and want != (W, H):
            box = out.getbbox() or (0, 0, W, H)
            crop = out.crop(box)
            s = min(want[0] / crop.width, want[1] / crop.height)
            crop = crop.resize((max(1, round(crop.width * s)), max(1, round(crop.height * s))), Image.NEAREST)
            canvas = Image.new("RGBA", want, (0, 0, 0, 0))
            canvas.paste(crop, ((want[0] - crop.width) // 2, want[1] - crop.height), crop)   # 底边对齐（胸像）
            out = canvas
        dst = Path(a.out) if a.out else Path(a.png).with_name(Path(a.png).stem + "_fixed.png")
        out.save(dst)
        print(f"  已修正 → {dst}（{out.size[0]}x{out.size[1]}，{len(pal)} 色 + 透明）")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
