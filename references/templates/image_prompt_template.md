# 出图单模板（Claude 写 → 人过目 → Codex 用出图能力执行）

存为 `handoff/to_codex/A<编号>_<名字>.md`。

```markdown
# A01 · f_bust · 正面胸像（基础形象）

## 背景（一句话）
用在哪一段、这张图在片里起什么作用。

## 参考
- 角色设定：<路径>（照它的发型、配色、服饰；角色为原创设计）
- 构图参考：<路径>（照它的姿势、裁切、主体大小）
- 已通过的图：<路径>（变体必须和它同姿势、同轮廓）

## 画法（程序会自动分色，必须照做）
- 只用这几种颜色 + 透明：<#色值 名字>、<#色值 名字>、<#色值 名字>
- 硬边平涂，无渐变、无纹理、无噪点（边缘少量抗锯齿可以）
- 明暗只用这几块颜色表达；最深色当阴影
- 背景透明（做不到就纯白 #FFFFFF，后期抠）
- 不要文字、签名、水印

## 规格
- 尺寸：<宽×高> px，PNG
- 构图：主体占画面高度约 <x>%；<裁到哪>；<朝向>
- 特殊要求：<例：没有五官，脸是一整块平色>

## 给出图模型的提示词（可直接用）
> Flat cut-paper silhouette illustration of an original character, <姿势>, <裁切>.
> Exactly <N> flat colors: <hex list>. Hard edges, no gradients, no texture, no outlines, no anti-aliasing.
> Transparent background. No text. <尺寸比例>.

## 交付
- 文件：`handoff/from_codex/A01/f_bust.png`
- 附 `notes.md`：画了什么、哪里没把握、和单子不一样的地方
- 改 `handoff/STATUS.md` 里 A01 的状态为“已交”

## 验收标准（Claude 用 tools/check_art.py 检查）
- 尺寸正好 <宽×高>
- check_art.py 判“合格”：分不清是哪种颜色的实心像素 < 5%
- 不看说明能认出是什么；和参考构图叠起来主体位置一致
```
