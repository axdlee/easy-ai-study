---
title: token 与分词
description: 模型不是按字读书的，它是按"积木块"读书的。这一章讲清楚这块积木，以及它带来的一切怪事。
---

# token 与分词


<div class="chapter-meta">
<span>⏱ 约 25 分钟</span>
<span>🧱 必修</span>
<span>前置：011 四个词、013 模型</span>
<span>🧪 有代码（可只读不跑）</span>
</div>

<div class="box box-check">
<span class="box-title">⚡ 30 秒判断（会就跳）</span>

如果你能回答下面两个问题，这一章可以跳。

1. 为什么 AI 会算错"1234 × 5678"，却能算对"12 × 12"？
2. 为什么在老模型上，同一段话中文比英文贵，换到新模型又差不多了？

</div>

## 🧠 生活类比

假设你面前有一大盒乐高。

盒子里有各种各样的积木：有 1×1 的小方块，有 2×4 的长条，还有已经拼好的、一大块的门和窗。

现在我要你拼出一句话：**"我爱学习人工智能"**。

你会怎么拼？

你不会去用几十个 1×1 的小方块，一个一个地摞。那太慢了。

你会先翻找：有没有现成的"人"字积木？有没有现成的"工"字积木？有没有一整块的"人工"？有没有更大的"智能"？

找到了就用大的，找不到的才用小方块硬拼。

<Analogy scene="乐高积木" limit="乐高有说明书，告诉你每块该拼哪；模型没有说明书，它是在海量文本里自己统计出「这几块经常挨在一起」。所以它的切法有时候完全不合语法——它不尊重词根，只尊重出现频率。">

AI 读文字，和拼乐高是一模一样的过程：

- **那一盒积木** = 词表（vocabulary），固定就那么多种（现代模型 5 万到 20 万块）
- **每一块积木** = 一个 token
- **"先找大块，找不到才用小方块"** = 按统计频率切分（下面有个纠错框，说明为什么不是简单的"最长匹配"）
- **模型看到的** = 一堆积木的**编号**，不是写在纸上的笔画

**关键在这里：模型拿到的是"第 37046 号积木"这样的编号，它从来没有一笔一画地看过这个字。**

这就是后面所有怪事的源头。

</Analogy>

<div class="box box-warning">
<span class="box-title">⚠️ 但这个类比有一处不准确，必须纠正</span>

上面说"先找大块，找不到才用小方块"，听起来像**贪心最长匹配**——从左往右，每次都咬下最长的那块。

**真实的 BPE 不是这样。** 它按"合并出来的顺序"来切。

实测一个反例（`cl100k_base`）：

| 切法 | `hugging` 的结果 |
| --- | --- |
| 贪心最长匹配（想当然） | `hu` + `gg` + `ing` —— **3 块** |
| BPE（真实结果） | `h` + `ugging` —— **2 块** |

为什么？因为造词表时，`ugging` 这个组合被合并得比 `hu` 更早、更频繁，它就成了一个"更大更值钱"的积木。BPE 认的是**合并的先后顺序**，不是**块的长短**。

**这个细节为什么重要？** 因为它告诉你：token 的边界是**统计出来的**，不是**按语义切的**。所以你才会看到 `strawberry` 切成 `str|aw|berry` 这种"把单词从中间劈开"的结果——它不尊重英语的词根，只尊重出现频率。

**你不需要记住这个算法，但要记住结论：token 边界和"字/词"没有任何必然关系。**
</div>

### 为什么这个类比很重要

因为一旦你接受了"模型是按积木块看世界"，下面这些事就全都顺理成章了：

| 你觉得奇怪的事 | 用积木一解释就通了 |
| --- | --- |
| 它算错 1234 × 5678 | `1234` 可能被切成 `123` 和 `4` 两块，它不是在算数，是在认出积木 |
| 它数不清 strawberry 有几个 r | `r` 分散在两三块积木内部，它没在数单个字母 |
| 中文在旧模型上更贵 | 老词表里中文的"大块积木"少，一个字常要拆成两三块 |
| 它会写错生僻字 | 生僻字没有专用积木，只能用字节碎片拼，拼着拼着就崩了 |
| 提示词里加空格会影响效果 | 空格是粘在积木边上的，`" hello"` 和 `"hello"` 是两块不同的积木 |

<KeyPoint title="本章的地基">模型不是逐字读书的，是按"积木块"读的。所有看起来莫名其妙的行为，根源都在这一句。</KeyPoint>

## 🖼 图解

### 图 1：同一句话，两种切法

这是本章最重要的一张图。请停下来看 30 秒。

<Fig caption="同一句话，在两种「积木盒子」里的切法。上面 12 块，其中 6 块红虚线是「半个字」；下面 6 块，全是完整字。**块数直接等于钱**——你什么都没改，只是换了个模型，账单就少一半。">

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 300" role="img" aria-label="同一句中文在两种分词器下的字节级切法对比，cl100k 切成 12 块其中 6 块是半个字，o200k 切成 6 块">
<defs><style>
.lbl { font-family: -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif; }
.mono { font-family: "SF Mono", Menlo, Consolas, monospace; }
</style></defs>
<text x="24" y="26" class="lbl" font-size="15" font-weight="700" fill="#1f2937">原文：我爱学习人工智能。</text>
<text x="24" y="52" class="lbl" font-size="13" font-weight="700" fill="#dc2626">GPT-3.5 / GPT-4 的分词器（cl100k_base）：12 块</text>
<rect x="40" y="66" width="56" height="46" rx="7" fill="#e8f0ff" stroke="#3b6fd4" stroke-width="1.6"/>
<text x="68.0" y="96" class="lbl" font-size="26" font-weight="700" fill="#3b6fd4" text-anchor="middle">我</text>
<text x="68.0" y="128" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">1</text>
<rect x="102" y="66" width="70" height="46" rx="7" fill="#fde2e2" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4 3"/>
<text x="137.0" y="96" class="mono" font-size="12" font-weight="500" fill="#dc2626" text-anchor="middle">E7 88</text>
<text x="137.0" y="128" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">2</text>
<rect x="178" y="66" width="44" height="46" rx="7" fill="#fde2e2" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4 3"/>
<text x="200.0" y="96" class="mono" font-size="12" font-weight="500" fill="#dc2626" text-anchor="middle">B1</text>
<text x="200.0" y="128" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">3</text>
<rect x="228" y="66" width="56" height="46" rx="7" fill="#e8f0ff" stroke="#3b6fd4" stroke-width="1.6"/>
<text x="256.0" y="96" class="lbl" font-size="26" font-weight="700" fill="#3b6fd4" text-anchor="middle">学</text>
<text x="256.0" y="128" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">4</text>
<rect x="290" y="66" width="70" height="46" rx="7" fill="#fde2e2" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4 3"/>
<text x="325.0" y="96" class="mono" font-size="12" font-weight="500" fill="#dc2626" text-anchor="middle">E4 B9</text>
<text x="325.0" y="128" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">5</text>
<rect x="366" y="66" width="44" height="46" rx="7" fill="#fde2e2" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4 3"/>
<text x="388.0" y="96" class="mono" font-size="12" font-weight="500" fill="#dc2626" text-anchor="middle">A0</text>
<text x="388.0" y="128" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">6</text>
<rect x="416" y="66" width="56" height="46" rx="7" fill="#e8f0ff" stroke="#3b6fd4" stroke-width="1.6"/>
<text x="444.0" y="96" class="lbl" font-size="26" font-weight="700" fill="#3b6fd4" text-anchor="middle">人</text>
<text x="444.0" y="128" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">7</text>
<rect x="478" y="66" width="56" height="46" rx="7" fill="#e8f0ff" stroke="#3b6fd4" stroke-width="1.6"/>
<text x="506.0" y="96" class="lbl" font-size="26" font-weight="700" fill="#3b6fd4" text-anchor="middle">工</text>
<text x="506.0" y="128" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">8</text>
<rect x="540" y="66" width="70" height="46" rx="7" fill="#fde2e2" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4 3"/>
<text x="575.0" y="96" class="mono" font-size="12" font-weight="500" fill="#dc2626" text-anchor="middle">E6 99</text>
<text x="575.0" y="128" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">9</text>
<rect x="616" y="66" width="44" height="46" rx="7" fill="#fde2e2" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4 3"/>
<text x="638.0" y="96" class="mono" font-size="12" font-weight="500" fill="#dc2626" text-anchor="middle">BA</text>
<text x="638.0" y="128" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">10</text>
<rect x="666" y="66" width="56" height="46" rx="7" fill="#e8f0ff" stroke="#3b6fd4" stroke-width="1.6"/>
<text x="694.0" y="96" class="lbl" font-size="26" font-weight="700" fill="#3b6fd4" text-anchor="middle">能</text>
<text x="694.0" y="128" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">11</text>
<rect x="728" y="66" width="44" height="46" rx="7" fill="#e8f0ff" stroke="#3b6fd4" stroke-width="1.6"/>
<text x="750.0" y="96" class="lbl" font-size="26" font-weight="700" fill="#3b6fd4" text-anchor="middle">。</text>
<text x="750.0" y="128" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">12</text>
<text x="24" y="156" class="lbl" font-size="12" fill="#6b7280">虚线红框里的 6 块是"半个字"——一个汉字占 3 个字节，老词表里没有这一整块，只能劈开存。</text>
<text x="24" y="182" class="lbl" font-size="13" font-weight="700" fill="#22803a">GPT-4o 的分词器（o200k_base）：同样这句话，6 块</text>
<rect x="40" y="196" width="56" height="46" rx="7" fill="#e6f7ea" stroke="#22803a" stroke-width="1.6"/>
<text x="68.0" y="226" class="lbl" font-size="26" font-weight="700" fill="#22803a" text-anchor="middle">我</text>
<text x="68.0" y="258" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">1</text>
<rect x="102" y="196" width="56" height="46" rx="7" fill="#e6f7ea" stroke="#22803a" stroke-width="1.6"/>
<text x="130.0" y="226" class="lbl" font-size="26" font-weight="700" fill="#22803a" text-anchor="middle">爱</text>
<text x="130.0" y="258" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">2</text>
<rect x="164" y="196" width="88" height="46" rx="7" fill="#e6f7ea" stroke="#22803a" stroke-width="1.6"/>
<text x="208.0" y="226" class="lbl" font-size="26" font-weight="700" fill="#22803a" text-anchor="middle">学习</text>
<text x="208.0" y="258" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">3</text>
<rect x="258" y="196" width="88" height="46" rx="7" fill="#e6f7ea" stroke="#22803a" stroke-width="1.6"/>
<text x="302.0" y="226" class="lbl" font-size="26" font-weight="700" fill="#22803a" text-anchor="middle">人工</text>
<text x="302.0" y="258" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">4</text>
<rect x="352" y="196" width="88" height="46" rx="7" fill="#e6f7ea" stroke="#22803a" stroke-width="1.6"/>
<text x="396.0" y="226" class="lbl" font-size="26" font-weight="700" fill="#22803a" text-anchor="middle">智能</text>
<text x="396.0" y="258" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">5</text>
<rect x="446" y="196" width="44" height="46" rx="7" fill="#e6f7ea" stroke="#22803a" stroke-width="1.6"/>
<text x="468.0" y="226" class="lbl" font-size="26" font-weight="700" fill="#22803a" text-anchor="middle">。</text>
<text x="468.0" y="258" class="mono" font-size="10" fill="#9aa3af" text-anchor="middle">6</text>
<text x="24" y="286" class="lbl" font-size="12" fill="#6b7280">新词表里"学习""人工""智能"各是一整块，跨了两个汉字。块少了，账单也就少了。</text>
</svg>

</Fig>

这张图说了三件事：

**第一，同样的字，可以切成不同的块。** 上面 12 块，下面 6 块，因为两家用的"积木盒子"不一样。

**第二，红块是"半个字"。** 一个汉字在计算机里占 3 个字节（"爱" = `E7 88 B1`）。老词表里没有"爱"这一整块，只能拆成 `E7 88` + `B1` 两块——**每一块都只装得下半个字，单独解码就是乱码 `�`**。模型读到的就是这两块编号，它从来没看见过完整的"爱"。

**第三，块数直接等于钱。** 12 块比 6 块贵一倍。

> 这组数字不是编的，可用 `tiktoken` 亲自复现，本章末尾有代码。

<KeyPoint title="块数就是钱">同一个字在不同模型的词表里块数不同——`人工智能` 在 cl100k_base 是 5 块、在 o200k_base 只要 2 块。**换模型必须重新实测 token 密度**，账单可能自动减半，也可能变贵。</KeyPoint>

### 图 2：为什么它数不清 strawberry 里有几个 r

<Fig caption="上半部分：人眼看到的 strawberry，字母 r 清清楚楚数得出 3 个。下半部分：模型看到的 3 块积木，编号 496、675、15717——**字母被包在块里面，它没法直接数**。">

<img src="/images/030/030-f1.webp" alt="上半部分是 strawberry 单词与三个 r 的对勾标记，下半部分是三个不透明积木块和编号 496、675、15717，说明模型看不到字母只看到块编号" />

</Fig>

<Analogy scene="三个封好的盒子" limit="盒子里的糖是固定不变的，模型的记忆是模糊的统计印象。所以同一个问题问两遍，答案可能不一样——它不是查表，是回忆。">

我给你三个**封好的盒子**，上面分别贴着标签："str"、"aw"、"berry"。

我问你："这三个盒子里，一共有几颗糖？"

你只能靠**记忆**回答——你记得以前打开过"berry"，里面是 b-e-r-r-y，有两个糖；"str" 里有一个；"aw" 里没有。

但如果我从货架上换了个同名同色的盒子，你可能就记错了。

**模型的处境一模一样。** 它能答对，是因为它在训练时"打开过"这些盒子几千次，记住了。它答错，是因为记忆不是查表，是模糊的印象。

这也解释了为什么「让它把字母一个个写出来再数」会有效——你等于强迫它把盒子拆开，摆到桌面上。

</Analogy>

### 图 3：`2024` 被切成 `202` + `4`，所以它会算错

<Fig caption="同一个 2024：人看到一个数，模型看到两块积木 `202` 和 `4`。**它做的是概率匹配，不是竖式乘法**，所以大数乘法会错、小数乘法反而对——后者在训练数据里出现过太多次。">

<img src="/images/030/030-f4.webp" alt="上半部分是被人视为一个整体的 2024，下半部分是模型看到的两块积木 202 与 4，箭头标注拼不回原数" />

</Fig>

<div class="box box-warning">
<span class="box-title">⚠️ 这就是"AI 算术差"的真正原因</span>

很多人以为"AI 数学不好"是因为它笨。**不是。**

是因为**数字在它眼里根本不是数字，是积木。** 它做的是"哪块积木最可能跟在 `=` 后面"的概率匹配，不是竖式乘法。

<KeyPoint title="积木边界 = 能力边界">模型能稳定处理的最小单位是积木（token），不是字符。凡是要「看进块内部」的任务——数字母、做竖式、读生僻字——都超出它的舒适区，**解法不是「再想想」，是给工具**（代码解释器、检索、重写输入）。</KeyPoint>

所以：

- `12 × 12 = 144` 它能答对 —— 这个组合在训练数据里出现过几百万次，纯记忆
- `8734 × 2916` 它经常错 —— 这个组合在训练数据里几乎没出现过，它只能猜

**正确的做法不是"让它再想想"，而是给它一个计算器工具，或者让它写代码算。** 这是第 05 章 Agent 的核心思想之一。
</div>

### 图 4：BPE —— 那一盒积木是怎么造出来的

<Fig caption="BPE 的三步，反复循环几万次：拆成单字符 → 统计谁和谁总挨在一起 → 把最高频的组合合并成新块。**词表不是人设计的，是从语料里长出来的**。">

<img src="/images/030/030-f3.webp" alt="BPE 三步流程：拆成单个字符、统计相邻组合出现次数、把高频组合合并成新块" />

</Fig>

<Analogy scene="公司怎么长出部门" limit="公司有老板在做决定，知道「这两个人该不该放一起」；BPE 没有任何决策者，它只数频次。所以它会合并出毫无语义的块（比如 `E7 88` 这种半个字的字节），只要它们出现得够多次。">

一家新公司，一开始每个人都是独立的个体，谁也不属于谁。

干了一段时间，老板发现：**小王和小李总是一起做同一件事**。于是成立一个小组，把这两个人打包成一个单位。

又过了一段时间，发现：**这个小组和那个小组也总在一起干活**。于是成立部门。

再往后，部门合并成事业部……

**BPE 就是这个"不断把高频搭档合并成新单位"的过程。** 合并到最后，你就得到了一个适配这门语言的"组织架构图"——也就是词表。

**这也解释了为什么中文分词器要看训练语料：** 如果当初造词表时中文资料少，那中文的"部门"就建得少，一个字只能被拆成零碎的字节，token 效率极低，你就得多付钱。

</Analogy>

### 图 5：合并过程长什么样（动图）

静态图只能告诉你"有三步"，看不出它是**一轮一轮滚出来**的。这张动图演示前 4 轮：

<Anim caption="BPE 就是这么一轮一轮合并出来的：数谁和谁最常挨在一起，把最频繁的那一对合成一块新积木，全文替换，再重新数。**这里只演示 4 轮，真实模型要跑几万轮。**">

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 190" role="img" aria-label="BPE 合并过程动画：四轮逐步把高频相邻字符对合并成新块">
<defs><style>
.b-lbl { font-family: -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif; }
.b-mono { font-family: "SF Mono", Menlo, Consolas, monospace; }
</style></defs>
<text x="24" y="24" class="b-lbl" font-size="14" font-weight="700" fill="#1f2937">语料里反复出现的搭档，会被合成一块新积木</text>
<g opacity="0">
<rect x="24" y="40" width="712" height="62" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
<text x="42" y="62" class="b-lbl" font-size="12" font-weight="600" fill="#475569">第 0 轮 · 全部拆成单字符</text>
<text x="42" y="86" class="b-mono" font-size="15" fill="#1f2937">l·o·w    l·o·w·e·r    n·e·w·e·s·t</text>
<animate attributeName="opacity" values="0;1;1;0;0;0" keyTimes="0;0.01;0.19;0.20;1;1" dur="12s" repeatCount="indefinite"/>
</g>
<g opacity="0">
<rect x="24" y="40" width="712" height="62" rx="8" fill="#eef4ff" stroke="var(--vp-c-brand-1)" stroke-width="1.6"/>
<text x="42" y="62" class="b-lbl" font-size="12" font-weight="600" fill="#1e3a8a">第 1 轮 · 「e + s」出现 9 次，最频繁 → 合成新块</text>
<text x="42" y="86" class="b-mono" font-size="15" fill="var(--vp-c-brand-1)">l·o·w    l·o·w·e·r    n·e·w·<tspan font-weight="700" fill="#1e3a8a">es</tspan>·t</text>
<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.19;0.20;0.39;0.40;1" dur="12s" repeatCount="indefinite"/>
</g>
<g opacity="0">
<rect x="24" y="40" width="712" height="62" rx="8" fill="#eef4ff" stroke="var(--vp-c-brand-1)" stroke-width="1.6"/>
<text x="42" y="62" class="b-lbl" font-size="12" font-weight="600" fill="#1e3a8a">第 2 轮 · 「es + t」出现 9 次 → 再合成</text>
<text x="42" y="86" class="b-mono" font-size="15" fill="var(--vp-c-brand-1)">l·o·w    l·o·w·e·r    n·e·w·<tspan font-weight="700" fill="#1e3a8a">est</tspan></text>
<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.39;0.40;0.59;0.60;1" dur="12s" repeatCount="indefinite"/>
</g>
<g opacity="0">
<rect x="24" y="40" width="712" height="62" rx="8" fill="#eaf7ee" stroke="#22803a" stroke-width="1.6"/>
<text x="42" y="62" class="b-lbl" font-size="12" font-weight="600" fill="#14532d">第 3 轮 · 「l + o」出现 7 次 → 合成「lo」</text>
<text x="42" y="86" class="b-mono" font-size="15" fill="#22803a"><tspan font-weight="700" fill="#14532d">lo</tspan>·w    <tspan font-weight="700" fill="#14532d">lo</tspan>·w·e·r    n·e·w·est</text>
<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.59;0.60;0.79;0.80;1" dur="12s" repeatCount="indefinite"/>
</g>
<g opacity="0">
<rect x="24" y="40" width="712" height="62" rx="8" fill="#fff8e6" stroke="#f0a020" stroke-width="1.6"/>
<text x="42" y="62" class="b-lbl" font-size="12" font-weight="600" fill="#8a5a00">判断依据只有一个：谁出现得最多</text>
<text x="42" y="86" class="b-lbl" font-size="11.5" fill="#6b7280">不看得当不当，也不看有没有意义——所以才切得出「str | aw | berry」这种破词。</text>
<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.79;0.80;0.97;0.98;1" dur="12s" repeatCount="indefinite"/>
</g>
<g opacity="1">
<text x="24" y="128" class="b-lbl" font-size="11.5" fill="#9ca3af">每一步都在重复同一件事：统计 → 合并 → 替换。没有任何一步在「理解」这门语言。</text>
<text x="24" y="152" class="b-lbl" font-size="11.5" fill="#9ca3af">这就是为什么它的切法跟语法无关，只跟频率有关。</text>
</g>
</svg>

</Anim>

### 图 6：钱是怎么算的

<Fig caption="一次调用的账单只有两块：**输入**（你发过去的东西）和**输出**（模型吐出来的东西）。输出单价通常高于输入，因为它是串行一个个生成的，而输入可以并行处理。">

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 260" role="img" aria-label="大模型调用计费结构">
  <defs>
 <style>
  .lbl { font-family: -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif; }
 </style>
  </defs>
  <text x="20" y="26" class="lbl" font-size="14" font-weight="700" fill="#1f2937">一次调用的账单，由两块拼成</text>
  <!-- 输入 -->
  <rect x="20" y="44" width="330" height="90" rx="10" fill="#eef4ff" stroke="var(--vp-c-brand-1)" stroke-width="2"/>
  <text x="40" y="72" class="lbl" font-size="14" font-weight="700" fill="#1e3a8a">输入（input / prompt）</text>
  <text x="40" y="98" class="lbl" font-size="13" fill="#374151">你发过去的东西：系统提示 + 历史 + 资料 + 问题</text>
  <text x="40" y="120" class="lbl" font-size="13" fill="var(--vp-c-brand-1)" font-weight="600">单价基准：1×</text>
  <!-- 输出 -->
  <rect x="20" y="148" width="330" height="90" rx="10" fill="#fff8e6" stroke="#f0a020" stroke-width="2"/>
  <text x="40" y="176" class="lbl" font-size="14" font-weight="700" fill="#92400e">输出（output / completion）</text>
  <text x="40" y="202" class="lbl" font-size="13" fill="#374151">模型一个字一个字吐出来的东西</text>
  <text x="40" y="224" class="lbl" font-size="13" fill="#c73a3a" font-weight="600">单价基准：通常高于输入（倍数因厂商而异）</text>
  <!-- 右边 -->
  <rect x="380" y="44" width="360" height="194" rx="10" fill="#f8f5ff" stroke="#8b5cf6" stroke-width="2"/>
  <text x="400" y="72" class="lbl" font-size="14" font-weight="700" fill="#5b21b6">→ 两条省钱铁律</text>
  <text x="400" y="104" class="lbl" font-size="13" fill="#1f2937" font-weight="600">① 别让它啰嗦</text>
  <text x="400" y="126" class="lbl" font-size="12" fill="#6b7280">"输出 JSON，不要解释"能把输出砍掉七成，</text>
  <text x="400" y="146" class="lbl" font-size="12" fill="#6b7280">但这七成是"输出部分"的七成，不是总账单的。</text>
  <text x="400" y="182" class="lbl" font-size="13" fill="#1f2937" font-weight="600">② 别重复发同样的长上下文</text>
  <text x="400" y="204" class="lbl" font-size="12" fill="#6b7280">能缓存就缓存，能只发摘要就别发全文。</text>
  <text x="400" y="224" class="lbl" font-size="12" fill="#6b7280">很多厂商提供"上下文缓存"，价格低到 1/10。</text>
</svg>

</Fig>

<div class="box box-warning">
<span class="box-title">⚠️ 输出比输入贵，这条要刻进脑子</span>

多数厂商会**把输出的单价定得比输入高**，但高出多少差别很大——有的接近两倍，有的三四倍，也有按 1:1 定价的。**这是个方向，不是一个固定倍数，必须查你实际用的那家的价目表。**

为什么输出天然更贵？因为生成每个 token 都要完整跑一遍模型，一个接一个地串行吐；而输入可以并行处理。

所以一个反直觉的结论：

> **"让它多想一会儿"和"让它少说废话"，在成本上是两回事。**
>
> 想多久由输入决定（便宜），说多少由输出决定（贵）。

这就是为什么 `"只输出答案，不要过程"` 这种指令，不只是为了整洁，是**真金白银**。
</div>

### 但"砍输出"到底能省多少？别信拍脑袋的数字

常有文章说"输出 JSON 不要解释，省 70% 的钱"。**这个 70% 指的是输出这一块砍掉了七成，不是账单砍掉七成。**

实测两种典型场景（输出价按输入的 3 倍算）：

| 场景 | 输入 token | 输出（原 → 砍后） | 总账单实际降幅 |
| --- | --- | --- | --- |
| 长文总结 / RAG 问答 | 2000 | 200 → 50 | **17.3%** |
| 短文改写 / 对话 | 200 | 200 → 50 | **56.2%** |

<div class="box box-diagram">
<span class="box-title">🖼 这张表的规律</span>

**输入越大，砍输出对总账单的影响越小。**

因为总账单 = 输入 × 输入价 + 输出 × 输出价。输入占了 2000，输出那 150 的差额就被稀释了。

**所以先看清你的场景属于哪一类**：做长文总结/RAG 的，压输出收益有限，该去想怎么减少检索片段；做短对话的，压输出才是第一优先级。
</div>

## 📖 正式解释

### 三个必须准确的说法

**说法一：token 不是"字"，也不是"词"**

一个 token 可能是：半个单词（`str`）、一个完整汉字（`人`）、一个标点（`。`）、一个空格加一个词（` love`）、一段常用短语（`人工智能`）。

**唯一准确的判断方式是用对应模型的分词器实测。** 任何"1 个 token ≈ X 个字"的说法都只是经验值。

**说法二：不同模型的 token 不通用**

你在 GPT-4 上测出来 1000 token，换到 Claude 或 Qwen 上完全可能变成 800 或 1400。**换模型必须重新测。**

**说法三：词表大小是一个权衡**

| 词表大小 | 好处 | 代价 |
| --- | --- | --- |
| 小（3 万） | embedding 矩阵小，省显存 | 常见词被拆碎，序列变长，更贵更慢 |
| 大（15 万） | 长词能整块表示，序列短 | embedding 矩阵大，稀有 token 训练不足 |

所以现代模型的词表大致落在 **5 万到 20 万**之间。实测：`r50k_base` 50,257、`cl100k_base` 100,277、`o200k_base` 200,019——**每一代都在翻倍**。

<Fig caption="词表大小是一架天平，不是越大越好。**小词表省显存，但把常用词拆碎，序列变长，反而更贵**；大词表能整块表示长词，但矩阵变大、稀有 token 训练不足。现代模型都在这两端之间找平衡点。">

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 320" role="img" aria-label="词表大小的权衡：小词表与大词表各有利弊，需在天平两端之间找平衡">
<defs><style>
.w-lbl { font-family: -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif; }
.w-mono { font-family: "SF Mono", Menlo, Consolas, monospace; }
</style></defs>
<text x="30" y="30" class="w-lbl" font-size="15" font-weight="700" fill="#1f2937">词表大小是一架天平</text>
<line x1="390" y1="70" x2="390" y2="180" stroke="#94a3b8" stroke-width="3"/>
<path d="M330 180 L450 180 L390 120 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
<line x1="150" y1="100" x2="630" y2="100" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
<line x1="390" y1="100" x2="390" y2="82" stroke="#64748b" stroke-width="4"/>
<circle cx="390" cy="78" r="7" fill="var(--vp-c-brand-1)"/>
<rect x="88" y="106" width="128" height="86" rx="8" fill="#eef4ff" stroke="var(--vp-c-brand-1)" stroke-width="2"/>
<text x="152" y="130" class="w-lbl" font-size="13" font-weight="700" fill="#1e3a8a" text-anchor="middle">小词表</text>
<text x="152" y="150" class="w-mono" font-size="12" fill="var(--vp-c-brand-1)" text-anchor="middle">3 万</text>
<text x="152" y="172" class="w-lbl" font-size="11" fill="#475569" text-anchor="middle">embedding 矩阵小</text>
<text x="152" y="186" class="w-lbl" font-size="11" fill="#475569" text-anchor="middle">省显存</text>
<rect x="564" y="106" width="128" height="86" rx="8" fill="#e6f7ea" stroke="#22803a" stroke-width="2"/>
<text x="628" y="130" class="w-lbl" font-size="13" font-weight="700" fill="#14532d" text-anchor="middle">大词表</text>
<text x="628" y="150" class="w-mono" font-size="12" fill="#22803a" text-anchor="middle">20 万</text>
<text x="628" y="172" class="w-lbl" font-size="11" fill="#475569" text-anchor="middle">长词能整块表示</text>
<text x="628" y="186" class="w-lbl" font-size="11" fill="#475569" text-anchor="middle">序列短</text>
<rect x="52" y="212" width="240" height="88" rx="8" fill="#fff4f4" stroke="#e04b4b" stroke-width="1.6" stroke-dasharray="5 3"/>
<text x="172" y="234" class="w-lbl" font-size="12" font-weight="700" fill="#a02020" text-anchor="middle">代价</text>
<text x="172" y="256" class="w-lbl" font-size="11.5" fill="#7f1d1d" text-anchor="middle">常用词被拆碎</text>
<text x="172" y="274" class="w-lbl" font-size="11.5" fill="#7f1d1d" text-anchor="middle">序列变长 → 更贵更慢</text>
<text x="172" y="292" class="w-lbl" font-size="11" fill="#9ca3af" text-anchor="middle">「人工智能」拆成 5 块</text>
<rect x="488" y="212" width="240" height="88" rx="8" fill="#fff4f4" stroke="#e04b4b" stroke-width="1.6" stroke-dasharray="5 3"/>
<text x="608" y="234" class="w-lbl" font-size="12" font-weight="700" fill="#a02020" text-anchor="middle">代价</text>
<text x="608" y="256" class="w-lbl" font-size="11.5" fill="#7f1d1d" text-anchor="middle">embedding 矩阵变大</text>
<text x="608" y="274" class="w-lbl" font-size="11.5" fill="#7f1d1d" text-anchor="middle">稀有 token 训练不足</text>
<text x="608" y="292" class="w-lbl" font-size="11" fill="#9ca3af" text-anchor="middle">「龘靐齉」还是 6 块</text>
</svg>

</Fig>

### 主流分词器的实测对比

下表是用 `tiktoken` 实测的结果（版本 0.14.0）：

| 原文 | cl100k_base<br>（GPT-3.5/4） | o200k_base<br>（GPT-4o） |
| --- | --- | --- |
| `人工智能` | 5 | **2** |
| `我爱学习人工智能。` | 12 | **6** |
| `中华人民共和国` | 7 | **1** |
| `谢谢` | 4 | **1** |
| `龘靐齉` | 7 | 6 |
| `2024年10月1日` | 7 | 7 |
| `strawberry` | 3 | 3 |

<div class="box box-diagram">
<span class="box-title">🖼 这张表怎么读</span>

**看第一列和第二列的差距，那就是"中文适配度"的差距。**

`中华人民共和国` 在旧词表要 7 块，新词表只要 1 块。这不是玄学，是因为新词表的训练语料里中文占比高得多，所以"中华人民共和国"这个高频切片被合并成了一整块。

**再看 `龘靐齉` 那一行：两种词表都要 6~7 块。** 因为这三个字在训练语料里出现得太少，永远得不到自己的专属积木。

**最后看 `2024年10月1日`：两种词表都是 7 块，数字的切法完全没变。** 这说明数字处理是老词表就有的问题，换新模型也不会自动解决——所以**让模型算数，永远要加工具**。
</div>

### 中文到底比英文贵多少？（实测打脸）

网上流传一个说法："中文比英文贵。"**这话一两年前对，现在基本不成立。**

拿同一段意思的两种语言实测（cl100k_base vs o200k_base）：

> 中：「人工智能正在改变世界。它从语音助手走到自动驾驶，从医疗诊断走到金融风控。」
> 英："Artificial intelligence is changing the world. From voice assistants to self-driving cars, from medical diagnosis to financial risk control."

| 同一段意思的两种写法 | cl100k_base | o200k_base |
| --- | --- | --- |
| 中文 36 字（见下方原文） | **51** token | **25** token |
| 英文 19 词（见下方原文） | **24** token | **23** token |
| 中文 ÷ 英文（贵多少倍） | **2.1 倍** | **1.1 倍** |

<div class="box box-diagram">
<span class="box-title">🖼 这张表推翻了什么</span>

**在 GPT-3.5/4 的老词表上，同样意思的中文确实贵一倍（2.1 倍）。**

**但换成 GPT-4o 的新词表，中文只贵 10%，基本可以忽略。**

原因还是"积木盒子"：新词表的训练语料里中文多了，中文的"大块积木"就多了，一个字不再被劈成两三块。

**所以千万别再拿"中文一定贵两倍"去做成本预算。** 你必须按你实际要用的那个模型去实测——这正是本章反复强调的那句话。
</div>

### 上下文窗口：不是记忆，是桌面

这一点在第 033 章会展开，这里先埋一个伏笔，因为它和 token 直接相关：

<Fig caption="上下文窗口是一张**固定宽度的桌子**，不是仓库。系统提示、历史对话、参考资料、新问题，全都要摆在这一张桌上。摆不下的那份，直接掉出去——模型根本不知道它存在过。">

<img src="/images/030/030-f2.webp" alt="一张有固定宽度的桌子上并排放着系统提示、历史对话、参考资料、新问题四份文档，桌子右边缘之外有一份文档掉出去并打了红叉，上方标着窗口上限" />

</Fig>

**关键认知：模型没有"抽屉"。它只有桌面。**

所谓"AI 记住了我"，全是产品层在每次调用时，把历史重新搬到桌上而已。关掉对话框再打开，桌子被擦干净了——不是它忘了，是没人再搬了。

## 🧪 动手 15 分钟

### 实验 1：亲眼看同一句话的两种切法

```python
# count_tokens.py
# 安装：pip install tiktoken
import tiktoken

def to_text(enc, token_id):
    """把单个 token 还原成字面量；劈开的半个汉字会变成乱码占位符"""
    raw = enc.decode_single_token_bytes(token_id)
    return raw.decode("utf-8", errors="replace")

def show(enc_name, texts):
    enc = tiktoken.get_encoding(enc_name)
    print(f"\n{'=' * 62}")
    print(f"分词器：{enc_name}")
    print(f"{'=' * 62}")
    print(f"{'原文':<20}{'块数':>6}   切成什么样")
    print("-" * 62)
    for t in texts:
        ids = enc.encode(t)
        pieces = [to_text(enc, i) for i in ids]
        shown = " | ".join(p if p.strip() else "␣" for p in pieces)
        print(f"{t:<20}{len(ids):>6}   [{shown}]")

texts = [
    "人工智能", "我爱学习人工智能。",
    "strawberry", "龘靐齉", "2024年10月1日",
]
show("cl100k_base", texts)
show("o200k_base", texts)
```

**真实输出**（tiktoken 0.14.0 实测）：

```text
==============================================================
分词器：cl100k_base
==============================================================
原文                    块数   切成什么样
--------------------------------------------------------------
人工智能                   5   [人 | 工 | � | � | 能]
我爱学习人工智能。             12   [我 | � | � | 学 | � | � | 人 | 工 | � | � | 能 | 。]
strawberry             3   [str | aw | berry]
龘靐齉                    7   [� | � | � | � | � | � | �]
2024年10月1日              7   [202 | 4 | 年 | 10 | 月 | 1 | 日]

==============================================================
分词器：o200k_base
==============================================================
原文                    块数   切成什么样
--------------------------------------------------------------
人工智能                   2   [人工 | 智能]
我爱学习人工智能。              6   [我 | 爱 | 学习 | 人工 | 智能 | 。]
strawberry             3   [st | raw | berry]
龘靐齉                    6   [� | � | � | � | �]
2024年10月1日              7   [202 | 4 | 年 | 10 | 月 | 1 | 日]
```

<div class="box box-hands-on">
<span class="box-title">🧪 从这组真实输出里，请你自己找出四件事</span>

1. **`人工智能` 在旧词表里是 5 块，其中 2 块是乱码。** 那两块是"智"字被劈开的残骸。
2. **`strawberry` 在两种词表里切法不同**（`str|aw|berry` vs `st|raw|berry`），但**都不是按字母切的**。这就是数不清 r 的根源。
3. **`2024年10月1日` 在两种词表里完全一样**，都是 `202 | 4`。**换新模型也没解决数字被劈开的问题。**
4. **`龘靐齉` 三个字吃掉 6~7 块**，是普通汉字的三倍。生僻字真的很贵。
</div>

### 实验 2：算一笔真实的账

```python
# cost_estimate.py
# 用实测的 token 密度来估算，而不是抄网上的"经验公式"

# 实测：51 个汉字的中文段落
ZH_SAMPLE = ("人工智能正在改变我们的生活方式，从语音助手到自动驾驶，"
             "从医疗诊断到金融风控，它几乎渗透到了每一个行业。")

def measure():
    import tiktoken
    zh_chars = len(ZH_SAMPLE)
    print("实测 token 密度")
    print("-" * 56)
    for name in ["cl100k_base", "o200k_base"]:
        n = len(tiktoken.get_encoding(name).encode(ZH_SAMPLE))
        per_1k = int(1000 / n * zh_chars)
        print(f"{name:<14} {zh_chars} 字 -> {n:>3} token"
              f"   1000 token ≈ {per_1k} 个汉字")

def cost(input_tokens, output_tokens, price_in, price_out, calls=1):
    """价格单位：美元 / 百万 token"""
    cost_in = input_tokens * price_in
    cost_out = output_tokens * price_out
    per_call = (cost_in + cost_out) / 1_000_000
    return per_call, per_call * calls

if __name__ == "__main__":
    measure()

    print("\n\n场景：每天 1000 次调用，"
          "每次 3000 token 输入 + 500 token 输出")
    print("-" * 70)
    print(f"{'模型档位':<22}{'单次':>10}{'每天':>12}{'每月':>14}")
    print("-" * 70)
    tiers = [
        ("旗舰（2.5 / 10.0）",    2.50, 10.0),
        ("中端（0.5 / 1.5）",      0.50,  1.5),
        ("轻量（0.15 / 0.6）",     0.15,  0.6),
    ]
    for name, pi, po in tiers:
        per, day = cost(3000, 500, pi, po, calls=1000)
        print(f"{name:<22}{per:>10.6f}{day:>12.2f}{day * 30:>14,.0f}")
```

**真实输出**（token 密度是真测的；三档价格是**示例值**，请换成你手上的实际报价）：

```text
实测 token 密度
--------------------------------------------------------
cl100k_base    51 字 ->  64 token   1000 token ≈ 796 个汉字
o200k_base     51 字 ->  33 token   1000 token ≈ 1545 个汉字


场景：每天 1000 次调用，每次 3000 token 输入 + 500 token 输出
----------------------------------------------------------------------
模型档位                        单次          每天            每月
----------------------------------------------------------------------
旗舰（2.5 / 10.0）          0.012500       12.50           375
中端（0.5 / 1.5）           0.002250        2.25            68
轻量（0.15 / 0.6）          0.000750        0.75            23
```

<div class="box box-warning">
<span class="box-title">⚠️ 上面三行价格是编的，别当真</span>

「旗舰 / 中端 / 轻量」三档的美元单价只是为了让算术跑起来，**不是任何厂商的真实价目**。真实价格随时在变，而且输入输出还有阶梯、缓存折扣、批量折扣。

**你要带走的不是具体数字，是这张表的形状**：只要输出单价高于输入，成本就对"输出长度"极度敏感。把你自己查到的价格填进 `tiers` 数组，跑一遍，才是你能用的数。
</div>

<div class="box box-hands-on">
<span class="box-title">🧪 这张表该让你做什么决定</span>

**同一个任务，从旗舰档换到轻量档，成本差 16 倍以上。**

所以工程上的第一反应应该是：

> **先用便宜模型跑通，用评测集验证够不够用，不够再升级。**

而不是一上来就上最贵的。

**这就是 [044 · Prompt 评测](/04-把模型用明白/044-Prompt评测) 存在的理由**——没有评测，你根本不知道便宜的够不够用，只能一直买贵的。

还有第二条更重要的：**注意上面两行的"1000 token ≈ N 个汉字"差了将近一倍。** 这意味着如果你从旧模型迁移到新模型，**同样的中文内容，账单会自动降一半**。这种"免费的优化"不做就等于在浪费钱。
</div>

## ⚠️ 常见误区

<KeyPoint title="误区一：把 token 当成「字」来估算成本">"我的文档 10 万字，大概 10 万 token"——这个估法可能错 10 倍。正确做法只有两个：用对应模型的分词器实测，或用厂商的 token 计数接口。**成本估算错了，整个产品的商业模型都是错的。**</KeyPoint>

<KeyPoint title="误区二：以为换更新的模型 token 就一定变少">不一定。有的新模型词表更好，同一段话 token 更少；有的新模型为了压缩词表，反而拆得更碎。**唯一可靠的方式是实测**——本章的表就展示了：「人工智能」从 5 块降到 2 块（变好了），「2024年10月1日」却一点没变。</KeyPoint>

<KeyPoint title="误区三：以为「窗口大」就等于「能处理长文档」">窗口大只说明**装得下**，不代表**看得清**。真实的失败模式：文档塞进去了，模型却忽略中间部分（Lost in the Middle，[033 · 上下文窗口](/03-第一次动手/033-上下文窗口)详谈）。正确做法：不要塞整本，先检索最相关的几段再塞——这就是 RAG。</KeyPoint>

<KeyPoint title="误区四：为了省 token 把提示词砍到模型看不懂">省钱是对的，但省到模型理解不了就要重试，反而更贵。真正划算的做法不是"少说话"，而是"砍冗余、留约束"：`"总结这个"` 方向不对重试 3 次，总成本反涨 3 倍；`"用 3 个要点总结，每点不超过 20 字"` 一次成功。**多花 10 个 token 说清要求，省下 3000 个 token 的返工。**</KeyPoint>

## 🎯 自测 5 题

<Quiz n="1" q="「人工智能」这四个字，在 GPT-3.5/4 的分词器里是几个 token？在 GPT-4o 里呢？">

实测结果是 **5 个** 和 **2 个**。

GPT-3.5/4（cl100k_base）切成 `人 | 工 | ␣ | ␣ | 能` —— 一共 **5 块**，中间两块是"智"字被劈开的字节碎片（显示为乱码 `�`）。

GPT-4o（o200k_base）切成 `人工 | 智能`，两个完整的词。

**考点**：同样的文字，换分词器块数可以差一倍以上。这也直接决定了你付多少钱。

</Quiz>


<Quiz n="2" q="为什么 AI 算不对 8734 × 2916，却能算对 12 × 12？">

因为**它不是在算数，是在做概率匹配**。

`12 × 12 = 144` 这个组合在训练数据里出现过几百万次，它记住了。

`8734 × 2916` 几乎没出现过，它只能靠"看起来像"的方式生成一个数字——大概率是错的。

**而且更糟**：`8734` 还可能被切成 `873 | 4` 两块，连"这是一个四位数"这件事都不直观。

**解法**：给它计算器工具，或者让它写代码执行。不要指望它心算。

</Quiz>


<Quiz n="3" q="你要做一个每天 5 万次调用的客服机器人，每次输入 2000 token、输出 300 token。你会怎么设计成本策略？">

分四步，**顺序不能乱**：

**① 先算清基线**：查清你这家「输入价 / 输出价」各是多少，用轻量模型跑一遍真实流量，得到实测单价。**别用别人文章里的倍数套，那个数经常是错的。**

**② 砍输出**：让模型"只输出答案，不要复述问题、不要客套"，把输出从 300 token 压到 100。

**这里要自己算一遍，不能想当然。** 输入 2000、输出 300 的场景下：

| 输出价 ÷ 输入价 | 砍输出后的总成本降幅 |
| --- | --- |
| 1 倍 | 8.7% |
| 2 倍 | 15.4% |
| 3 倍 | **20.7%** |
| 4 倍 | 25.0% |

**看懂这张表**：在"输入远大于输出"的典型场景里，砍输出只能降两成左右，**降不到 40%**。想靠砍输出把成本砍一半，得是"输出和输入量级相当"的对话场景（实测：输入 1000、输出 1000、输出 3 倍价，砍掉 2/3 输出可降 50%）。

**所以省钱的真实优先级，取决于你的输入输出配比**，不是一句"砍输出最划算"就能概括的。

**③ 砍重复输入**：把固定的系统提示和知识库做**上下文缓存**，这部分通常能降到 1/10 价格。

**④ 才考虑换模型**：先用评测集证明轻量模型够用，再切。没有评测就切，是在赌。

**核心心法**：省钱的顺序是「砍输出 → 缓存输入 → 换模型」，不是反过来。

</Quiz>


<Quiz n="4" q="有同学说：我用了 128K 上下文的模型，所以我可以把整本 20 万字的书丢进去。这句话哪里有问题？">

三个问题：

**① 装不下**：20 万汉字按实测密度（1000 token ≈ 800 汉字）算，约 25 万 token，超过 128K。

**② 装下了也看不清**：即使勉强塞进去，中间部分的信息召回率会显著下降（Lost in the Middle）。

**③ 太贵**：25 万 token 的输入，按中端价格算单次就要 0.125 美元。如果一天调用 1 万次，就是 1250 美元/天。

**正确做法**：RAG。先检索出和当前问题最相关的 3~5 段（约 3000 token），再喂给模型。又快又准又便宜。

</Quiz>


<Quiz n="5" q="下面两个 prompt，哪个更可能省钱？为什么？">

**先自己想一想，再往下看。**

> **A**：`请仔细阅读以下内容，然后非常认真地总结出要点，注意一定要准确，这对我很重要。以下是内容：……`
>
> **B**：`用 3 个要点总结，每点一行，不超过 20 字。内容：……`

**B 更省钱，而且不止省一点。**

**原因一（输入）**：A 的前半段全是无效的"恳求"，对模型没有约束力，纯粹是白花钱。B 的指令短且全是可执行约束。

**原因二（输出，更关键）**：B 明确限制了输出格式和长度，模型不会啰嗦。A 没有限制，模型很可能输出一大段加上"总之""综上所述""希望对您有帮助"之类的废话——**而这些全是按输出价计费的，而输出单价通常就是比输入贵。你是在为废话付溢价。**

**原因三（返工率）**：A 的"准确"没有可操作性，输出往往需要人工返工。B 的要求具体，一次成功的概率高得多。

**结论**：把"恳求"换成"约束"，是 prompt 优化里性价比最高的一步。

</Quiz>


## 📌 本章小结

<Fig caption="三句话带走这一章。">

<svg viewBox="0 0 740 260" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, sans-serif">
<rect x="26" y="40" width="216" height="150" rx="12" fill="#eff6ff"/>
<rect x="41" y="58" width="30" height="30" rx="8" fill="#3b82f6"/>
<text x="56" y="79" font-size="15" fill="#fff" text-anchor="middle" font-weight="700">1</text>
<text x="82" y="79" font-size="15" font-weight="700" fill="#1e40af">怎么读</text>
<text x="44" y="112" font-size="12.5" fill="#1f2937">按积木块读，不按字读</text>
<text x="44" y="134" font-size="12.5" fill="#1f2937">同一句话，块数随词表变</text>
<text x="44" y="156" font-size="12.5" fill="#1f2937">换模型 → 重新实测密度</text>
<rect x="262" y="40" width="216" height="150" rx="12" fill="#f0fdf4"/>
<rect x="277" y="58" width="30" height="30" rx="8" fill="#22c55e"/>
<text x="292" y="79" font-size="15" fill="#fff" text-anchor="middle" font-weight="700">2</text>
<text x="318" y="79" font-size="15" font-weight="700" fill="#166534">多贵</text>
<text x="280" y="112" font-size="12.5" fill="#1f2937">块数就是钱，输出更贵</text>
<text x="280" y="134" font-size="12.5" fill="#1f2937">省钱顺序：砍输出→缓存→换模型</text>
<text x="280" y="156" font-size="12.5" fill="#1f2937">报价前先实测，别拍脑袋</text>
<rect x="498" y="40" width="216" height="150" rx="12" fill="#fef2f2"/>
<rect x="513" y="58" width="30" height="30" rx="8" fill="#ef4444"/>
<text x="528" y="79" font-size="15" fill="#fff" text-anchor="middle" font-weight="700">3</text>
<text x="554" y="79" font-size="15" font-weight="700" fill="#991b1b">为什么笨</text>
<text x="516" y="112" font-size="12.5" fill="#1f2937">看不见块内部</text>
<text x="516" y="134" font-size="12.5" fill="#1f2937">数 r、算竖式、写生僻字</text>
<text x="516" y="156" font-size="12.5" fill="#1f2937">解法是给工具，不是再想想</text>
<rect x="26" y="206" width="688" height="40" rx="10" fill="#fef3c7"/>
<text x="370" y="231" font-size="14" font-weight="700" fill="#92400e" text-anchor="middle">模型看到的不是字，是积木块编号——所有「莫名其妙」的行为，根源都在这。</text>
</svg>

</Fig>

三句话带走：

1. **模型按"积木块"读字，块数决定成本，也决定了它看不见什么。**
2. **输出单价通常高于输入**（倍数看厂商，别记死数字），省钱先砍输出，再缓存输入，最后才换模型。
3. **换模型必须重新测 token 密度**，中文尤其如此——新旧词表能差一倍。

<KeyPoint title="最后一句">从今天起，凡是要报 token 成本，先花十秒用 tiktoken 实测一遍——**估出来的成本错 10 倍，不是夸张，是常态**。</KeyPoint>

---

**下一章** → [031 · 大模型在做什么](/03-第一次动手/031-大模型在做什么)

那一章会回答一个更根本的问题：**它拿到这些积木块之后，到底做了什么？** 答案是——它只做了一件事，而这一件事解释了 AI 的几乎所有优点和几乎所有缺陷。
