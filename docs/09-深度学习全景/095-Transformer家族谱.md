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

全书叫这个名字，你已经拆过这台机器（[088](/08-模型到底怎么想的/088-拆开Transformer)）——但同一种积木，怎么长出了会聊天的 GPT、做检索的 BERT、当翻译的 T5 和看图的 ViT？它们散落在这本书的不同角落：[062](/06-给模型知识/062-向量数据库) 用它产向量、[102](/10-多模态/102-看图说话) 用它看图。这一页把它们请到同一张全家福里，看清各自拿了哪块积木、去了哪个行业，以及为什么最后到处都是 GPT 的影子。

</div>

## 🧠 生活类比：四兄妹，同一本家传菜谱

<Analogy title="同一套积木，四种活法">

2017 年一篇论文（Attention Is All You Need，就是 088 拆的那台机器）像一本家传菜谱，四个孩子各学了一招，出去开了四种店：

**大哥 BERT** 开了家「阅读理解班」：只留了编码器那半套积木，做题时整段话摊在桌上前后都看得见——完形填空式地学习「被遮住的词是什么」。他后来成了所有**检索系统**的老师（[062](/06-给模型知识/062-向量数据库) 那些把句子变成向量的模型，多半是 BERT 家的门徒）。

**二哥 GPT** 开了家「接龙馆」：只留解码器那半套，每次只准看左边、猜下一个词。规矩最笨，但正是因为「猜下一个词」这个游戏**不需要人工标注答案**——世界上每一本书都是现成的考卷。他越练越大，最后通吃。

**三姐 T5** 把全套积木都留下了：编码器先读懂原文，解码器再开口生成——天生干翻译、摘要这种「读懂了再说」的活。她的思路后来融进了各家指令微调的手艺里（[074](/07-微调训练自己的模型/074-用LoRA微调你的第一个模型) 那类），自己反而淡出了视野。

**小妹 ViT** 最出格：她证明这套积木连图片都能读——把图剪成一个个小方块（[102](/10-多模态/102-看图说话) 里那个 Patch 切块），把每个方块当一个「字」来接龙。看图说话的底层，就是她。

</Analogy>

<Fig caption="Transformer 家族谱：同一本菜谱养出四家店——BERT 的阅读班、GPT 的接龙馆、T5 的翻译社、ViT 的看图铺。">

![一篇论文四种活法的家族谱](/images/095/095-f1.webp)
</Fig>

<Fig caption="Transformer 家族谱：同一篇论文的四条支线，各自拿走积木的不同组合，在检索、对话、翻译、看图四个行当里开枝散叶。">

![一篇论文四种活法的家族谱](/images/095/095-f1.webp)
</Fig>

## 🖼 图解：谁拿了哪块积木

<svg viewBox="0 0 740 340" xmlns="http://www.w3.org/2000/svg">
  <rect x="250" y="24" width="240" height="44" rx="10" fill="#fde68a" stroke="#d97706"/>
  <text x="370" y="43" text-anchor="middle" font-size="14" font-weight="700" fill="#92400e">Transformer（2017）</text>
  <text x="370" y="60" text-anchor="middle" font-size="12" fill="#92400e">编码器 + 解码器，全套积木</text>
  <line x1="370" y1="68" x2="370" y2="92" stroke="#a3a3a3"/>
  <line x1="105" y1="92" x2="635" y2="92" stroke="#a3a3a3"/>
  <line x1="105" y1="92" x2="105" y2="112" stroke="#a3a3a3"/>
  <line x1="295" y1="92" x2="295" y2="112" stroke="#a3a3a3"/>
  <line x1="445" y1="92" x2="445" y2="112" stroke="#a3a3a3"/>
  <line x1="635" y1="92" x2="635" y2="112" stroke="#a3a3a3"/>
  <g>
    <rect x="30" y="112" width="150" height="118" rx="10" fill="#dbeafe"/>
    <text x="105" y="134" text-anchor="middle" font-size="14" font-weight="700" fill="#1d4ed8">BERT</text>
    <text x="105" y="152" text-anchor="middle" font-size="12" fill="#1e40af">只拿编码器</text>
    <text x="105" y="172" text-anchor="middle" font-size="12" fill="#374151">完形填空式阅读</text>
    <text x="105" y="190" text-anchor="middle" font-size="12" fill="#374151">前后文全都看得见</text>
    <text x="105" y="214" text-anchor="middle" font-size="12" font-weight="700" fill="#b45309">去处：向量检索</text>
    <text x="105" y="228" text-anchor="middle" font-size="11" fill="#b45309">062 · embedding</text>
  </g>
  <g>
    <rect x="220" y="112" width="150" height="118" rx="10" fill="#dcfce7"/>
    <text x="295" y="134" text-anchor="middle" font-size="14" font-weight="700" fill="#15803d">GPT</text>
    <text x="295" y="152" text-anchor="middle" font-size="12" fill="#166534">只拿解码器</text>
    <text x="295" y="172" text-anchor="middle" font-size="12" fill="#374151">因果遮罩接龙</text>
    <text x="295" y="190" text-anchor="middle" font-size="12" fill="#374151">只准看左边</text>
    <text x="295" y="214" text-anchor="middle" font-size="12" font-weight="700" fill="#b45309">去处：全书主角</text>
    <text x="295" y="228" text-anchor="middle" font-size="11" fill="#b45309">对话 · 代码 · Agent</text>
  </g>
  <g>
    <rect x="390" y="112" width="150" height="118" rx="10" fill="#fce7f3"/>
    <text x="445" y="134" text-anchor="middle" font-size="14" font-weight="700" fill="#be185d">T5</text>
    <text x="445" y="152" text-anchor="middle" font-size="12" fill="#9d174d">编码器+解码器</text>
    <text x="445" y="172" text-anchor="middle" font-size="12" fill="#374151">先读懂，再开口</text>
    <text x="445" y="190" text-anchor="middle" font-size="12" fill="#374151">天生干翻译摘要</text>
    <text x="445" y="214" text-anchor="middle" font-size="12" font-weight="700" fill="#b45309">去处：思路融入</text>
    <text x="445" y="228" text-anchor="middle" font-size="11" fill="#b45309">指令微调 · 074</text>
  </g>
  <g>
    <rect x="560" y="112" width="150" height="118" rx="10" fill="#ede9fe"/>
    <text x="635" y="134" text-anchor="middle" font-size="14" font-weight="700" fill="#6d28d9">ViT</text>
    <text x="635" y="152" text-anchor="middle" font-size="12" fill="#5b21b6">解码器读「图片字」</text>
    <text x="635" y="172" text-anchor="middle" font-size="12" fill="#374151">图片剪成小方块</text>
    <text x="635" y="190" text-anchor="middle" font-size="12" fill="#374151">方块当 token 接龙</text>
    <text x="635" y="214" text-anchor="middle" font-size="12" font-weight="700" fill="#b45309">去处：多模态</text>
    <text x="635" y="228" text-anchor="middle" font-size="11" fill="#b45309">102 · 看图说话</text>
  </g>
  <rect x="30" y="252" width="680" height="66" rx="10" fill="#fafafa" stroke="#d4d4d4"/>
  <text x="370" y="278" text-anchor="middle" font-size="14" font-weight="700" fill="#525252">为什么最后是 GPT 系一统江湖？</text>
  <text x="370" y="300" text-anchor="middle" font-size="13" fill="#737373">接口最简单（文字进文字出）＋ 考卷免费（下一块预测不用标注）＋ 越大越强可预测（规模定律）</text>
</svg>

## 📖 正式解释：同一台机器的四种用法

088 页拆过积木本身：注意力负责「每个字回头看别的字」，编码器负责读、解码器负责写。四兄妹的差别，说穿了只是**拿哪块积木、准看哪个方向、读什么原料**：

| 家族 | 积木组合 | 看的方向 | 读的原料 | 典型任务 |
| --- | --- | --- | --- | --- |
| BERT | 只编码器 | **双向**（整段都看得见） | 文本 | 搜索、分类、产向量（062） |
| GPT | 只解码器 | **单向**（因果遮罩，只准看左） | 文本 | 对话、写码、Agent（全书） |
| T5 | 编码器+解码器 | 读时双向，写时单向 | 成对的文本 | 翻译、摘要 |
| ViT | 解码器 | 单向 | **图片切块** | 看图说话（102）、多模态（104） |

GPT 系胜出的三个原因，每一个都不是「更聪明」：

**1. 接口最简单。** 文字进、文字出。任何任务都能改写成「续写」：问答是续写答案，翻译是续写译文，写代码是续写代码。用户不用换工具，开发者不用换接口——[020](/02-看懂AI是什么/020-AI到底是什么) 说的「都是文字游戏」，根子在这儿。

**2. 考卷免费。** 「猜下一个词」的答案就印在原文里，互联网上每一段文字都是现成的训练材料。BERT 的完形填空也自带答案，但它练出来的是「读」，不是「写」；T5 需要成对的语料（原文+译文），标注成本高出一截。

**3. 越大越强，而且可预测。** 规模定律（scaling laws）是一条实测规律：参数、数据、算力按比例一起放大，模型的损失就**可预测地**下降。「再买十倍算力会变强多少」第一次变成了能算的账——资本敢下注，因为回报曲线画得出来。118 页讲的推理、Agent、世界模型这些新方向，底座全是这条曲线铺出来的。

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

右下角的三角形就是 088 说的「因果遮罩」实物：第 3 个词「毛线」在 GPT 视角只看得见前 3 个词，在 BERT 视角看得见全部 6 个——所以 BERT 天然知道这句话结尾是「真淘气」，适合判断整句的情绪；GPT 写到「毛线」时还不知道后面会夸它，这正是「生成」一词的本义：**边写边猜，猜完才知道全文**。那个加 `-1e9` 再过 softmax 的小技巧也值得记住：把看不见的位置的权重精确压成 0，而不是把代码写满 if——**掩码比分支干净**。

## ⚠️ 常见误区

<KeyPoint title="误区一：BERT 已经过时，不用学了">

检索系统的向量（062）、搜索排序、文本分类，大量在跑的仍是 BERT 家的门徒——它读得快、读得细，成本远低于让 GPT 读一遍。你每天用的搜索，背后大概率有一只「完形填空」模型在工作。

</KeyPoint>

<KeyPoint title="误区二：GPT 胜出是因为架构更先进">

四兄妹用的是同一套积木。GPT 赢在**商业逻辑**：接口最简单、训练数据免费、放大有回报可算。架构上 088 也说了，各家还在换零件（RMSNorm、位置编码花样）——赢家的优势不在积木，在玩法。

</KeyPoint>

<KeyPoint title="误区三：ViT 只能处理图片，和语言模型没关系">

ViT 恰恰是「万物皆可 token」的证明：把任何东西切成小块序列，Transformer 就能处理。今天的看图（102）、生视频（104）走的都是这条路——先变成一串块，再交给同一套积木。

</KeyPoint>

<KeyPoint title="误区四：T5 消失了，说明编码器+解码器路线是错的">

它没有消失，是被吸收了。把任务写成「指令 + 输入」再让模型续写答案（074 页那套），本质上就是 T5「先读懂再生成」思路的普及版。路线没有对错，只是被更通用的接口吃掉了。

</KeyPoint>

## 🎯 自测

<div class="quiz">

**1. 为什么「猜下一个词」这种训练方式堪称免费？**

答案就印在原文里：任何一段文字，遮住最后一个词就是一道现成的考题。互联网的海量文本因此不需要人工标注就能当训练材料——这是 GPT 系规模能滚起来的根本原因。

</div>

<div class="quiz">

**2. 同样是 Transformer，为什么 BERT 适合判情绪、GPT 适合写作文？**

判情绪要通读全句再下结论，BERT 的双向视角让每个词都看得见整句；写作文要一个词一个词往外蹦，GPT 的因果遮罩保证了「每个位置只依赖已生成内容」，于是既能训练（同一次算一轮里多个位置同时练猜词）又能推理（写一个接一个）。

</div>

<div class="quiz">

**3. 规模定律为什么重要到能撬动整个行业？**

它把「做大模型」从赌博变成了可算的账：参数、数据、算力按比例放大，损失按实测曲线下降。「再投十倍钱能得到多少提升」第一次可以提前估算——资本敢下注，行业才有今天。118 页那些前沿方向，全是踩着这条曲线起的飞。

</div>

<KeyPoint title="一句话记住这页">

同一套积木，四种活法：BERT 去做了阅读理解，T5 的手艺融进了指令微调，ViT 证明图片也能切块来读，GPT 靠「接口最简、考卷免费、越大越强」通吃——你手里的每一次对话，都是这本家传菜谱最出息的一支。

</KeyPoint>

---

**下一章** → [100 · 文生图原理](/10-多模态/100-文生图原理)：文字接龙玩明白了，下一章看图片是怎么「接龙」出来的。
