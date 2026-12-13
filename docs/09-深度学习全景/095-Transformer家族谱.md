---
title: Transformer 家族谱
description: 同一篇论文生出的四兄妹——读书的 BERT、接龙的 GPT、先读懂再开口的 T5、把图片剪成字读的 ViT。这一页给全书出现过的它们画一张全家福，顺便讲清为什么最后是 GPT 系一统江湖。
---

# 095 · Transformer 家族谱：一篇论文，四种活法

<div class="chapter-meta">
<span>⏱ 约 25 分钟</span>
<span>🧱 选修（读过 <a href="/08-模型到底怎么想的/088-拆开Transformer.html">088</a> 再来更好）</span>
<span>前置：<a href="/08-模型到底怎么想的/088-拆开Transformer.html">088 · 拆开 Transformer</a></span>
</div>

<div class="box box-check">
<span class="box-title">✅ 这页解决什么问题</span>

前面在 [088](/08-模型到底怎么想的/088-拆开Transformer) 已经拆过这台机器，但同一种积木，怎么长出了会聊天的 GPT、做检索的 BERT、当翻译的 T5 和看图的 ViT？

它们散落在这本书的不同角落：[062](/06-给模型知识/062-向量数据库) 用它产向量，[102](/10-多模态/102-看图说话) 用它看图。这一页把它们请进同一张全家福，看清各自拿了哪块积木、去了哪个行当，以及为什么最后到处都是 GPT 的影子。

</div>

## 🧠 生活类比：四兄妹，同一本家传菜谱

<Analogy scene="同一本家传菜谱，四兄妹开出四种店" limit="开店比喻能帮你分清四条路线的分工，但真实工程里它们并不是彼此隔绝的四家铺子：如今的看图对话系统常把「看图铺」和「接龙馆」拼成一条流水线，各家底层零件（归一化、位置编码、激活函数）也一直在互相借鉴。">

2017 年那篇把行业改写的文章，就像一本家传菜谱。四个孩子各学了一招，出去开了四种店：

**大哥**开了家「阅读理解班」：做题时把整段话摊在桌上，前后文全都看得见，靠完形填空练习猜出被遮住的词。他最擅长通读全文、提炼意思，后来成了搜索和分类系统的台柱子。

**二哥**开了家「接龙馆」：每次只准看前面的字、猜下一个字。规矩看着最笨，但世界上的每一本书、每一段文章都自带标准答案，不用雇人出题。他越练规模越大，最后成了聊天、写字和干活的主力。

**三姐**把全套手艺都留下了：先把整段原文读透，再一个字一个字开口往外写，天生适合干翻译、摘要这种「先看懂再重说」的活。

**小妹**最出格：她证明这套做法连照片都能读。把整张图剪成一个个小方块，像通读一段话那样把所有方块摊在桌上互相照应，一眼看懂全图画的是什么。

</Analogy>

<Fig caption="同一本家传菜谱养出四家店：阅读班、接龙馆、翻译社、看图铺，各自拿走最顺手的一套手艺。">

![一篇论文四种活法的家族谱](/images/095/095-f1.webp)
</Fig>

## 🖼 图解：谁拿了哪块积木

<svg viewBox="0 0 740 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Transformer 家族分支图：编码器与解码器衍生出 BERT、GPT、T5 与 ViT 四大路线及各自去处，并说明 GPT 胜出的三点原因">
  <rect x="250" y="24" width="240" height="44" rx="10" fill="#fde68a" stroke="#d97706"/>
  <text x="370" y="43" text-anchor="middle" font-size="14" font-weight="700" fill="#92400e">Transformer（2017）</text>
  <text x="370" y="60" text-anchor="middle" font-size="12" fill="#92400e">编码器 + 解码器，全套积木</text>
  <line x1="370" y1="68" x2="370" y2="92" stroke="#a3a3a3"/>
  <line x1="105" y1="92" x2="635" y2="92" stroke="#a3a3a3"/>
  <line x1="105" y1="92" x2="105" y2="112" stroke="#a3a3a3"/>
  <line x1="295" y1="92" x2="295" y2="112" stroke="#a3a3a3"/>
  <line x1="465" y1="92" x2="465" y2="112" stroke="#a3a3a3"/>
  <line x1="635" y1="92" x2="635" y2="112" stroke="#a3a3a3"/>
  <g>
<rect x="30" y="112" width="150" height="124" rx="10" fill="#dbeafe"/>
<text x="105" y="134" text-anchor="middle" font-size="14" font-weight="700" fill="#1d4ed8">BERT</text>
<text x="105" y="152" text-anchor="middle" font-size="12" fill="#1e40af">只拿编码器</text>
<text x="105" y="172" text-anchor="middle" font-size="12" fill="#374151">完形填空式阅读</text>
<text x="105" y="190" text-anchor="middle" font-size="12" fill="#374151">前后文全都看得见</text>
<text x="105" y="214" text-anchor="middle" font-size="12" font-weight="700" fill="#b45309">去处：向量检索</text>
<text x="105" y="228" text-anchor="middle" font-size="11" fill="#b45309">062 · embedding</text>
  </g>
  <g>
<rect x="220" y="112" width="150" height="124" rx="10" fill="#dcfce7"/>
<text x="295" y="134" text-anchor="middle" font-size="14" font-weight="700" fill="#15803d">GPT</text>
<text x="295" y="152" text-anchor="middle" font-size="12" fill="#166534">只拿解码器</text>
<text x="295" y="172" text-anchor="middle" font-size="12" fill="#374151">因果遮罩接龙</text>
<text x="295" y="190" text-anchor="middle" font-size="12" fill="#374151">只准看左边</text>
<text x="295" y="214" text-anchor="middle" font-size="12" font-weight="700" fill="#b45309">去处：全书主角</text>
<text x="295" y="228" text-anchor="middle" font-size="11" fill="#b45309">对话 · 代码 · Agent</text>
  </g>
  <g>
<rect x="390" y="112" width="150" height="124" rx="10" fill="#fce7f3"/>
<text x="465" y="134" text-anchor="middle" font-size="14" font-weight="700" fill="#be185d">T5</text>
<text x="465" y="152" text-anchor="middle" font-size="12" fill="#9d174d">编码器+解码器</text>
<text x="465" y="172" text-anchor="middle" font-size="12" fill="#374151">先读懂，再开口</text>
<text x="465" y="190" text-anchor="middle" font-size="12" fill="#374151">天生干翻译摘要</text>
<text x="465" y="214" text-anchor="middle" font-size="12" font-weight="700" fill="#b45309">去处：思路融入</text>
<text x="465" y="228" text-anchor="middle" font-size="11" fill="#b45309">指令微调 · 072</text>
  </g>
  <g>
<rect x="560" y="112" width="150" height="124" rx="10" fill="#ede9fe"/>
<text x="635" y="134" text-anchor="middle" font-size="14" font-weight="700" fill="#6d28d9">ViT</text>
<text x="635" y="152" text-anchor="middle" font-size="12" fill="#5b21b6">只拿编码器读图</text>
<text x="635" y="172" text-anchor="middle" font-size="12" fill="#374151">图片剪成小方块</text>
<text x="635" y="190" text-anchor="middle" font-size="12" fill="#374151">全图双向互看</text>
<text x="635" y="214" text-anchor="middle" font-size="12" font-weight="700" fill="#b45309">去处：多模态</text>
<text x="635" y="228" text-anchor="middle" font-size="11" fill="#b45309">102 · 看图说话</text>
  </g>
  <rect x="30" y="252" width="680" height="66" rx="10" fill="#fafafa" stroke="#d4d4d4"/>
  <text x="370" y="278" text-anchor="middle" font-size="14" font-weight="700" fill="#525252">为什么最后是 GPT 系一统江湖？</text>
  <text x="370" y="300" text-anchor="middle" font-size="13" fill="#737373">接口最简单（文字进文字出）＋ 考卷免费（下一块预测不用标注）＋ 越大越强可预测（规模定律）</text>
</svg>

## 📖 正式解释：同一台机器的四种用法

2017 年论文《Attention Is All You Need》（[088](/08-模型到底怎么想的/088-拆开Transformer) 拆的那台机器）定义了编码器（负责读）和解码器（负责写）两半套积木。把上面四兄妹和正式架构对上号，差别在于**拿哪块积木、准看哪个方向、读什么原料**：

| 类比角色 | 家族 | 积木组合 | 看的方向 | 读的原料 | 典型任务 |
| --- | --- | --- | --- | --- | --- |
| 大哥（阅读班） | **BERT** | 只编码器 | 双向（整段都看得见） | 文本 | 搜索、分类、产向量（[062](/06-给模型知识/062-向量数据库)） |
| 二哥（接龙馆） | **GPT** | 只解码器 | 单向（因果遮罩，只准看左） | 文本 | 对话、写码、Agent（全书） |
| 三姐（翻译社） | **T5** | 编码器+解码器 | 读时双向，写时单向 | 文本（预训练遮片段，下游成对输入输出） | 翻译、摘要、文本改写 |
| 小妹（看图铺） | **ViT** | 只编码器（视觉编码器） | 双向（全图切块互看） | 图片切块（Patch） | 图像分类、给多模态当「眼睛」（[102](/10-多模态/102-看图说话)、[104](/10-多模态/104-视频生成)） |

注意小妹 **ViT**（Vision Transformer）和 **BERT** 一样用的是标准双向编码器：一张图各区域没有天然的「先后因果顺序」，左上角和右下角需要互相看见，因此不能加因果遮罩。到了多模态聊天模型（[102](/10-多模态/102-看图说话)）里，通常是让 ViT 充当视觉编码器把图像编码成一串视觉特征，再送进 GPT 系的解码器里逐字生成回答。

GPT 系在通用大模型赛道胜出的三个原因，并不在于结构更复杂：

**1. 接口最简单。** 文字进、文字出。任何任务都能改写成「续写」：问答是续写答案，翻译是续写译文，写代码是续写代码。用户不用换工具，开发者不用换接口，[020](/02-看懂AI是什么/020-AI到底是什么) 说的「都是文字游戏」根子就在这儿。

**2. 考卷免费，且天然对齐生成任务。** 「猜下一个词」的答案就印在原文里，互联网上每一段文字都是现成的训练材料。

其实 BERT 的完形填空和 T5 的预训练也都是**自监督**的：T5 预训练采用掩码片段恢复（span corruption），随机遮掉几段连续文本让解码器还原，同样无需人工标注。区别在于 BERT 偏重「读」，而 T5 带着编解码两套模块，在超大规模预训练和长上下文统一续写上不如纯解码器轻便，许多下游任务也仍习惯按成对文本微调。

**3. 越大越强，而且可预测。** 规模定律（scaling laws）是一条实测规律：参数、数据、算力按比例一起放大，模型的损失就会可预测地下降。「再买十倍算力会变强多少」第一次变成了能算清的账，资本才敢重注。118 页讲的推理、Agent、世界模型这些新方向，底座全是这条曲线铺出来的。

## 🧪 动手 20 分钟：亲眼看两种视角的差别

「双向」和「单向」说了半天，到底差在哪？用一小段代码把**每个词的可见范围**画出来：

```python
# mask095.py —— 同一句话，BERT 视角（双向）vs GPT 视角（因果遮罩）
import numpy as np

words = ["小猫", "追", "毛线", "球", "，", "真淘气"]
n = len(words)

# 注意力分数随便给（这里用词序差的负数模拟「越近越相关」）
score = np.array([[-abs(i - j) for j in range(n)] for i in range(n)], dtype=float)

def softmax(x):
    e = np.exp(x - x.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

def show(name, mask):
    w = softmax(score + mask)          # 看不见的位置加 -inf，权重必为 0
    print(f"\n{name}（行=这个词在看的，列=被看的，■=看得见）")
    print("      " + " ".join(f"{w0:>4}" for w0 in words))
    for i, row in enumerate(w):
        cells = " ".join("   ■" if v > 1e-6 else "   ·" for v in row)
        print(f"{words[i]:>4}  {cells}")
    print("    每行可见词数：", [int((r > 1e-6).sum()) for r in w])

neg = -1e9
bert_mask = np.zeros((n, n))                      # BERT：谁都看得见谁
gpt_mask = np.triu(np.full((n, n), neg), k=1)     # GPT：只许看自己及左边
show("BERT 双向视角", bert_mask)
show("GPT 因果视角", gpt_mask)
```

```text
$ python mask095.py

BERT 双向视角（行=这个词在看的，列=被看的，■=看得见）
         小猫    追   毛线    球    ，  真淘气
  小猫     ■    ■    ■    ■    ■    ■
   追     ■    ■    ■    ■    ■    ■
  毛线     ■    ■    ■    ■    ■    ■
   球     ■    ■    ■    ■    ■    ■
    ，     ■    ■    ■    ■    ■    ■
 真淘气     ■    ■    ■    ■    ■    ■
    每行可见词数： [6, 6, 6, 6, 6, 6]

GPT 因果视角（行=这个词在看的，列=被看的，■=看得见）
         小猫    追   毛线    球    ，  真淘气
  小猫     ■    ·    ·    ·    ·    ·
   追     ■    ■    ·    ·    ·    ·
  毛线     ■    ■    ■    ·    ·    ·
   球     ■    ■    ■    ■    ·    ·
    ，     ■    ■    ■    ■    ■    ·
 真淘气     ■    ■    ■    ■    ■    ■
    每行可见词数： [1, 2, 3, 4, 5, 6]
```

右上角那片点点就是 088 说的「因果遮罩」实物：第 3 个词「毛线」在 GPT 视角只看得见前 3 个词，在 BERT 视角看得见全部 6 个（ViT 看图片切块用的也是这种全亮双向矩阵）。所以 BERT 天然知道整句结尾是「真淘气」，适合做情绪判断或检索；GPT 写到「毛线」时还不知道后文，这正是「生成」的本义：**边写边猜，猜完才见全文**。

代码里给不可见位置加上 `-1e9` 再送进 `softmax` 的小技巧也值得记住：它直接把不可见位置的权重压成 0，比在矩阵循环里写满 `if` 分支干净得多，也方便显卡整块并行算完。

## ⚠️ 常见误区

<KeyPoint title="误区一：BERT 已经过时，不用学了">

检索系统的向量（[062](/06-给模型知识/062-向量数据库)）、搜索排序、文本分类，大量在跑的仍是 BERT 家的门徒。它读得快、读得细，成本远低于让大语言模型通读一遍，你每天用的搜索背后大概率仍有一只「完形填空」模型在工作。

</KeyPoint>

<KeyPoint title="误区二：GPT 胜出是因为架构更先进">

四兄妹用的是同一套积木。GPT 赢在工程与规模逻辑：接口最简单、训练语料天然自监督、放大有回报可算。架构上 088 也说过，各家一直在换零件（RMSNorm、旋转位置编码等），决定胜负的关键在玩法与规模效应。

</KeyPoint>

<KeyPoint title="误区三：ViT 只能处理图片，和语言模型没关系">

ViT 证明了图像也能切块放进 Transformer 编码器里处理。今天的看图对话（[102](/10-多模态/102-看图说话)）和视频生成（[104](/10-多模态/104-视频生成)），普遍先用 ViT 类视觉编码器把画面转成一串特征块，再交给后续的语言或视频骨干网络继续处理。

</KeyPoint>

<KeyPoint title="误区四：T5 消失了，说明编码器+解码器路线是错的">

它没有消失，而是思路被吸收了。把任务写成「指令 + 输入」再让模型续写答案（[072](/07-微调训练自己的模型/072-亲手跑一次SFT) 那套），在任务形态上接过了 T5「统一文本进、文本出」的衣钵，同时特定翻译与重排场景里编解码器结构也依然在服役。

</KeyPoint>

## 🎯 自测

<div class="quiz">

**1. 为什么「猜下一个词」这种训练方式堪称免费？**

答案就印在原文里：任何一段文字，遮住后面的词就是一道现成的考题。互联网的海量文本因此不需要人工标注就能当训练材料，这是 GPT 系规模能滚起来的根本原因。

</div>

<div class="quiz">

**2. 同样是 Transformer，为什么 BERT 适合判情绪、GPT 适合写作文？**

判情绪要通读全句再下结论，BERT 的双向视角让每个词都看得见整句；写作文要一个词一个词往外蹦，GPT 的因果遮罩保证了「每个位置只依赖已生成内容」，于是既能训练（同一次算一轮里多个位置同时练猜词）又能推理（写一个接一个）。

</div>

<div class="quiz">

**3. 规模定律为什么重要到能撬动整个行业？**

它把「做大模型」从赌博变成了可算的账：参数、数据、算力按比例放大，损失按实测曲线下降。「再投十倍钱能得到多少提升」第一次可以提前估算，资本才敢大规模下注。118 页那些前沿方向，全是踩着这条曲线起飞的。

</div>

<KeyPoint title="一句话记住这页">

同一套积木，四种活法：BERT 用双向编码器做阅读检索，ViT 用双向编码器把图片切块看懂，T5 用编解码器先读再写，GPT 靠纯解码器「接口最简、语料免费、越大越强」拿下了通用对话赛道。

</KeyPoint>

---

**下一章** → [096 · MoE 与稀疏专家](/09-深度学习全景/096-MoE与稀疏专家)：既然一个 Transformer 已经这么能打，为什么大模型还要在它里面塞八组专家？
