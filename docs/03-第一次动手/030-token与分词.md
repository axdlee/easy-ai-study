---
title: token 与分词
description: 模型不是按字读书的，它是按"积木块"读书的。这一章讲清楚这块积木，以及它带来的一切怪事。
---

# 030 · token 与分词

<div class="chapter-meta">
<span>⏱ 约 25 分钟</span>
<span>🧱 必修</span>
<span>前置：027 参数与超参数</span>
<span>💻 含代码</span>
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

先把这个名字拆开：**BPE 是 Byte Pair Encoding 的缩写，中文叫「字节对编码」**。名字就是它的做法——byte（字节）pair（一对）encoding（编码），把「一对一对相邻的字节」反复合并。你不需要记住这个名字，但看到论文里冒出 BPE 三个字母时，知道它就是「造词表的那个算法」即可。

实测一个反例（`cl100k_base`）：

| 切法 | `hugging` 的结果 |
| --- | --- |
| 贪心最长匹配（想当然） | `hu` + `gg` + `ing` —— **3 块** |
| BPE（真实结果） | `h` + `ugging` —— **2 块** |

为什么？分词器不是把 `hu` 和 `ugging` 两个成品拿来比大小。它从最小的碎片出发，碰到几对相邻碎片都能合并时，按造词表时记录的顺序选一对。只要 `u` 先和右边的碎片合到一起，左边的 `h` 就不能再和这个 `u` 单独合成 `hu`。

**这个细节为什么重要？** 因为它告诉你：token 的边界是**统计出来的**，不是**按语义切的**。所以你才会看到 `strawberry` 切成 `str|aw|berry` 这种"把单词从中间劈开"的结果——它不尊重英语的词根，只尊重出现频率。

**你不需要记住这个算法，但要记住结论：token 边界和"字/词"没有任何必然关系。**
</div>

### 为什么这个类比很重要

因为一旦你接受了"模型是按积木块看世界"，下面这些事就全都顺理成章了：

| 你觉得奇怪的事 | 用积木一解释就通了 |
| --- | --- |
| 它算错 1234 × 5678 | `1234` 可能被切成 `123` 和 `4` 两块，它做的是认积木，乘法那几步根本没发生 |
| 它数不清 strawberry 有几个 r | `r` 分散在两三块积木内部，它没在数单个字母 |
| 中文在旧模型上更贵 | 老词表里中文的"大块积木"少，一个字常要拆成两三块 |
| 它会写错生僻字 | 生僻字没有专用积木，只能用字节碎片拼，拼着拼着就崩了 |
| 提示词里加空格会影响效果 | 空格是粘在积木边上的，`" hello"` 和 `"hello"` 是两块不同的积木 |

分词没有把原文弄丢。分词器只要按编号把碎片取出来，照原顺序接好，就能还原文本。但还原整句话和判断「第二个字母是什么」是两回事：后者还得把字母逐个找出来。模型平时练习的是接着写，不会因为你问了计数题就自动调用这一步。遇到算数或数数，可以把原文交给程序，让程序直接做。

<KeyPoint title="模型是按块读的">模型按 token 读写文字。分词解释了为什么某些字母和数位不容易直接处理，答得准不准还和模型学过的做法、有没有工具有关。</KeyPoint>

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

**第一，同样的字，可以切成不同的块。** 上面 12 块，下面 6 块，因为两个分词器用的「积木盒子」不一样。

**第二，红块是「半个字」。** 这里的「半」不指笔画，而是说记录这个字的数字没凑齐。UTF-8 是一套把文字变成字节的规则，`E7`、`88`、`B1` 就是记录「爱」的 3 个字节。图里的老分词器把它切成 `E7 88` 和 `B1`；单看一块会出现占位符 `�`，照顺序接回去仍是「爱」。

**第三，块数乘单价才是费用。** 如果每块输入价格相同，12 块就是 6 块的两倍；换模型也可能换单价，所以图里能直接比较的是块数，不是整张账单。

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

这也解释了为什么让它先把字母列出来再数有时会有效：清单给了它一个可以逐项核对的中间结果。

</Analogy>

盒子的比喻到这里就停了。模型列清单时也可能抄漏一个 `r`；需要确定的答案时，让程序直接读原字符串，每碰到一个 `r` 就加一。这样数的是原文，而不是模型复述出来的清单。

### 图 3：`2024` 被切成 `202` + `4`，所以它会算错

<Fig caption="同一个 2024：人看到一个数，模型看到两块积木 `202` 和 `4`。**它做的是概率匹配，不是竖式乘法**，所以大数乘法会错、小数乘法反而对——后者在训练数据里出现过太多次。">

<img src="/images/030/030-f4.webp" alt="上半部分是被人视为一个整体的 2024，下半部分是模型看到的两块积木 202 与 4，箭头标注拼不回原数" />

</Fig>

<div class="box box-warning">
<span class="box-title">⚠️ 这就是"AI 算术差"的真正原因</span>

很多人以为"AI 数学不好"是因为它笨，其实它只是没拿到数位。

分词器把 `2024` 切成两块，没有把它改成别的数。麻烦在下一步：竖式需要按数位对齐，`4` 是个位，`202` 里还藏着另外三个数位，而分词器不会把这些数位替模型标出来。模型可以学会用文字写竖式，但这不等于有一个计算器会自动替它进位和验算。

<KeyPoint title="积木边界 = 能力边界">模型能稳定处理的最小单位是积木（token），不是字符。凡是要「看进块内部」的任务——数字母、做竖式、读生僻字——都超出它的舒适区，**解法不是「再想想」，是给工具**（代码解释器、检索、重写输入）。</KeyPoint>

所以：

- `12 × 12 = 144` 它能答对 —— 这个组合在训练数据里出现过几百万次，纯记忆
- `8734 × 2916` 它经常错 —— 这个组合在训练数据里几乎没出现过，它只能猜

**正确的做法是给它一个计算器工具，或者让它写代码算；光靠"再想想"没有用。** 这是 [05 章 Agent](/05-让模型会用工具/050-Agent与工具调用) 的核心思想之一。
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

**先数整份语料，不是数画面上的三个词。** 画面只列出了词的样子，没把重复出现的每一份都画出来。比如 `newest` 在材料里写了九次，每次都有一对紧挨着的 `e` 和 `s`，这一对就计九票；隔着别的字符的 `e` 和 `s` 不算。别把九票误读成一个 `newest` 里有九对字母。

**合完一轮，下一轮得重数。** 开头数得到的是 `e + s` 和 `s + t`；把 `e + s` 换成 `es` 后，单独的 `s` 不在那个位置了，现在的搭档是 `es + t`。拿第一轮的表直接往下选，就会去找已经不在原处的 `s + t`。同一轮选中的搭档要按当前边界替换，画面没展示的重复词也一样。

这些轮次发生在**造词表**时，并不是分词器收到你的问题后，从头统计你的问题里哪个组合最常见。词表造好后，合并的顺序就存下来了。即使你只输入一次 `newest`，分词器也用那套已经定好的规则，不需要在你的句子里重新数九遍。

### 图 6：一行账单，拆开看

token 是计费的计量单位。一次调用花多少钱，只看两个数——**发过去多少 token、它答了多少 token**，各乘各的单价。

这一节不讲怎么省钱，只讲一件事：**为什么 token 数会直接变成钱**。完整的成本模型（多轮对话雪球、省钱三招、从一次对话算到月账单）在 [113 · 成本模型：一次对话到底值几块钱](/11-工程化与前沿/113-成本模型)，那里有实测数据。

给单价和块数写上单位，就不容易算错。假如报价写的是「每百万输入 token 多少钱」，你发的块数要先除以一百万，再乘输入报价；输出也用自己的报价算一份。不能把两项的块数先加起来，再全按输入价计费。

<KeyPoint title="这一节你只要记住三件事">

① **输入和输出分别计价**，输出通常更贵，因为它是串行一个个吐出来的，而输入可以并行处理。

② **同一段历史可能被计入多次。** 后台每次把它一并发给模型，就会占这次的输入额度；应用若只送摘要或最近几轮，就按实际送过去的内容算。缓存折扣和具体收费规则以服务商为准。

③ **"1 个 token ≈ 几个汉字"没有标准答案**，只能拿你要用的那个模型实测。这是本章整体最想教会你的动作。

</KeyPoint>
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
| 小（3 万） | embedding 矩阵小（**embedding＝把每个 token 编号翻译成一个向量的那张大查找表**），省显存 | 常见词被拆碎，序列变长，更贵更慢 |
| 大（15 万） | 长词能整块表示，序列短 | embedding 矩阵大，稀有 token 训练不足 |

所以现代模型的词表大致落在 **5 万到 20 万**之间。实测：`r50k_base` 50,257、`cl100k_base` 100,277、`o200k_base` 200,019——**每一代都在翻倍**。

词表里的编号像通讯录的行号，能帮模型找到对应的一行。不过，那一行实际存的是一组数字，供模型拿去计算，不是给人看的词义说明。多收一个块，通常就要多留一行；要是那个块只在训练里出现过很少几次，这一行得到的练习也少。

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

**横着读：左边先找原文，再比较右边两列的块数。** 这张表只量分词的长短，不量翻译得好不好，也不量模型懂不懂这些字。

`中华人民共和国` 在旧词表要 7 块，新词表只要 1 块。从计数只能确认新词表把这串字收成了一块，不能反过来算出训练资料里中文占了多少。

**再看 `龘靐齉` 那一行：两种词表都要 6~7 块。** 因为这三个字在训练语料里出现得太少，永远得不到自己的专属积木。

**最后看 `2024年10月1日`：两种词表都是 7 块，数字的切法完全没变。** 日期这一行只是告诉你这条样本没省下块数，不能拿来断定哪个模型更会算数。

如果你的工作是读发票，测试时就不要只抄表里的中文短语。金额、日期和票号在一张发票里能出现很多次；中文标签少用几个块，不等于数字那一列也会变短。选几份有代表性的样本，连着标点、数字和换行一起测，所得块数才适合拿来估自己的用量。
</div>

### 上下文窗口：一张固定宽度的桌面

**这里提前把一个最容易混淆的概念分清，因为它和 token 直接相关，而且下一章（[033 · 上下文窗口](/03-第一次动手/033-上下文窗口)）要专门讲。**

很多人以为「上下文窗口 = 模型能记住多少」，其实**模型压根没有记忆**。它每次收到你的一段文字，只能看到这段文字；这段文字的 token 数不能超过窗口。**说「忘了」是不准确的，准确的说法是「那部分内容这次没有被重新发过去」。**

所以「32K 上下文」准确的含义是：**一次请求里，模型能看见的 token 上限是 32000 个。**输入和输出共用一个额度。

**这个定义直接推出一条很多人不知道的成本事实：**你每问一句，前面所有对话都要重新发一遍。聊到第 20 轮时，你付的输入费里绝大部分是在为「已经说过的旧话」重复付费。这就是为什么长对话越到后面越贵——**你在为同一份材料反复付费，模型并没有消耗你什么。**

**再补一个和 token 挂钩的实用估算：**如果你的系统提示有 2000 token、历史对话 4000 token、这次问题 500 token，那么每次请求的输入至少 6500 token。一天聊 100 次，光是这些重复输入的账单，乘以单价你就知道为什么「聊天机器人很贵」了。

详细的做法（怎么分配预算、超了怎么办、为什么会「越聊越傻」）都在下一章。

这一点在第 033 章会展开，这里先埋一个伏笔，因为它和 token 直接相关：

<Fig caption="上下文窗口是一张**固定宽度的桌子**，不是仓库。系统提示、历史对话、参考资料、新问题，全都要摆在这一张桌上。摆不下的那份，直接掉出去——模型根本不知道它存在过。">

<img src="/images/030/030-f2.webp" alt="一张有固定宽度的桌子上并排放着系统提示、历史对话、参考资料、新问题四份文档，桌子右边缘之外有一份文档掉出去并打了红叉，上方标着窗口上限" />

</Fig>

**关键认知：模型没有"抽屉"。它只有桌面。**

"AI 记住了我"，全是产品层在每次调用时把历史重新搬到桌上而已。关掉对话框再打开，桌子被擦干净了——它没有忘，只是没人再搬。

## 🧪 动手 15 分钟

**动手之前先装一样东西：`tiktoken`。**它是 OpenAI 开源的分词器库，能把一段文字切成 token 并告诉你切成了哪几块。

```bash
pip install tiktoken
```

**为什么必须装它，而不是「看个概念就行」？**因为分词是那种**你说一百遍「中文比英文费 token」，不如亲眼看一次「人工智能」被切成 5 块有冲击力**的东西。而且它是这本书后面所有成本计算的地基——[113 · 成本模型：一次对话到底值几块钱](/11-工程化与前沿/113-成本模型) 里的每一笔账，底层都是这个库算出来的数。

**还有一个现实的好处：你以后可以自己量。**网上到处是「1 个 token 约等于 0.5 个汉字」这类说法，但词表一换全都不准。装了 `tiktoken`，你随时能用真实文本量一次，不必依赖别人的经验值。

安装完，先确认用来跑练习的 Python 就是装库的那个。若脚本说找不到 `tiktoken`，用同一个 Python 执行 `python -m pip show tiktoken`，看它能不能找到库；如果你平时用的是 `python3`，这里也用 `python3`。电脑上可以装着两套 Python，给一套装了工具，另一套不会自动多出它。

这两个实验只做本地分词，不需要模型账号，也不会把你填进去的文本发给聊天模型。第一次加载时可能需要下载词表；如果卡在这里，先看终端是不是报了联网错误，再去查代码。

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

**先别急着跑，先看懂这段输出该怎么读**，否则你会以为它出 bug 了：

- **`�` 是半个汉字的字节碎片**：它代表「这个 token 只占了某个汉字的一部分，单独解码出来凑不成字」。`人 | 工 | � | � | 能` 里的两个 `�`，合起来才是「智能」两个字的一部分。**这恰恰是这一节要给你看的东西**：模型眼里的单位，和汉字的边界根本不对齐。
- **`␣` 是空格的占位符**，为了让肉眼看得出来「这里有个空格」。
- **`|` 是分块的分隔线**，不是原文里有的字符。
- **左边那列是原文，中间是块数，右边是切成了什么样**。中文那几行最值得盯：`人工智能` 四个字，切成了 5 块——在旧词表里，它几乎是逐字切的（多出来的那一块来自「智」字被拆成了字节）。

单块看不懂时，不必把屏幕上的 `�` 拼在一起试。`�` 是脚本为了显示而用的替代符号；要还原原文，应当先按顺序拼接所有块的原始字节，再一次解码。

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

### 实验 2：给你的模型量一次「密度」

这是本章最该带走的一个动作。网上的"1 token ≈ 几个汉字"全是拍脑袋，**你必须量你自己要用的那个模型**。

```python
# density.py
# 量一次就够，以后再也不用猜

# 一段 51 个字的中文：日常说明文的典型长度
ZH_SAMPLE = ("人工智能正在改变我们的生活方式，从语音助手到自动驾驶，"
             "从医疗诊断到金融风控，它几乎渗透到了每一个行业。")

# 同一段意思的英文，用来做对照
EN_SAMPLE = ("Artificial intelligence is changing our lives, from voice "
             "assistants to self-driving cars, from medical diagnosis "
             "to financial risk control.")

def measure(enc_name, text, label):
    import tiktoken
    enc = tiktoken.get_encoding(enc_name)
    n = len(enc.encode(text))
    chars = len(text)
    print(f"{label:<4}{enc_name:<14}{chars:>4} 字符 ->{n:>4} token"
          f"   1000 token ≈ {int(1000 / n * chars):>5} 个字符")

def main():
    print("实测 token 密度")
    print("-" * 62)
    for enc_name in ["cl100k_base", "o200k_base"]:
        measure(enc_name, ZH_SAMPLE, "中文")
        measure(enc_name, EN_SAMPLE, "英文")

main()
```

脚本用「字符数 ÷ 块数」算出这一段平均一块装几个字符，乘 1000 就得到最后一列。字符数包含空格和标点，不是只数汉字；它适合估同类资料，不适合拿一段说明文去估一份代码。

**你会看到类似这样的输出：**

```text
实测 token 密度
--------------------------------------------------------------
中文  cl100k_base      51 字符 ->  64 token   1000 token ≈   796 个字符
英文  cl100k_base     140 字符 ->  24 token   1000 token ≈  5833 个字符
中文  o200k_base       51 字符 ->  33 token   1000 token ≈  1545 个字符
英文  o200k_base      140 字符 ->  23 token   1000 token ≈  6086 个字符
```

<BoxHandsOn title="这张表让你看到什么">

**① 同一段中文，换词表块数几乎腰斩**（64 → 33）。所以「我的文档 10 万字约等于 10 万 token」这种估法，错一倍是常态、错十倍也不稀奇。

**② 中文在旧词表上确实吃亏，新词表上大幅拉近**（中文 33 vs 英文 23，中文仍多约 43%）。"中文一定贵两倍"（64 ÷ 24 ≈ 2.7 倍）确实过期了，但"已经追平"也不成立——**还是更贵，只是从两倍多降到四成。**

这里要小心一件事：**这两段是同一句话的中英对照，长度本来就不同**（51 字符 vs 140 字符）。所以不能拿"33 对 23"直接说"中文每个字比英文每个词贵"——它们比的是「表达同一件事，两种语言各要多少块」，这才是你真正关心的那个数。

**③ 英文「一个词」和中文「一个字」不是一个量级**：英文 140 个字符只用了 24 个 token（一个词常常就是一整块），中文每个字都要单独过一遍。**所以别拿"字数"跨语言比成本。**

**这几个数字本身不重要，重要的是「量一次」这个动作。** 换模型、换语种、换文档类型，都值得重跑一遍——十分钟的活，能挡住后面所有基于错误估算做的决策。

</BoxHandsOn>

<KeyPoint title="这一节只讲密度，不讲省钱">什么时候该砍输出、什么时候该换小模型、多轮对话怎么滚雪球——那是 [113 · 成本模型：一次对话到底值几块钱](/11-工程化与前沿/113-成本模型) 的活。这一节你只要记住一句：**块数是可以量的，不要猜。**</KeyPoint>

## ⚠️ 常见误区

<KeyPoint title="误区一：把 token 当成「字」来估算成本">"我的文档 10 万字，大概 10 万 token"——这个估法可能错 10 倍。正确做法只有两个：用对应模型的分词器实测，或用厂商的 token 计数接口。**成本估算错了，整个产品的商业模型都是错的。**</KeyPoint>

<KeyPoint title="误区二：以为换更新的模型 token 就一定变少">不一定。有的新模型词表更好，同一段话 token 更少；有的新模型为了压缩词表，反而拆得更碎。**唯一可靠的方式是实测**——本章的表就展示了：「人工智能」从 5 块降到 2 块（变好了），「2024年10月1日」却一点没变。</KeyPoint>

<KeyPoint title="误区三：以为「窗口大」就等于「能处理长文档」">窗口大只说明**装得下**，不代表**看得清**。真实的失败模式：文档塞进去了，模型却忽略中间部分（Lost in the Middle，[033 · 上下文窗口](/03-第一次动手/033-上下文窗口)详谈）。正确做法：不要塞整本，先检索最相关的几段再塞——这就是 RAG。</KeyPoint>

<KeyPoint title="误区四：为了省 token 把提示词砍到模型看不懂">省钱是对的，但省到模型理解不了就要重试，反而更贵。真正划算的做法是"砍冗余、留约束"：`"总结这个"` 方向不对重试 3 次，总成本反涨 3 倍；`"用 3 个要点总结，每点不超过 20 字"` 一次成功。**多花 10 个 token 说清要求，省下 3000 个 token 的返工。**</KeyPoint>

## 🎯 自测 5 题

<Quiz n="1" q="「人工智能」这四个字，在 GPT-3.5/4 的分词器里是几个 token？在 GPT-4o 里呢？">

实测结果是 **5 个** 和 **2 个**。

GPT-3.5/4（cl100k_base）切成 `人 | 工 | � | � | 能` —— 一共 **5 块**，中间两块是"智能"被劈开的字节碎片（显示为乱码 `�`）。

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


<Quiz n="3" q="同事说：「这句话我数了是 12 个字，那大概就是 12 个 token 吧？」你怎么回答？">

**不一定，而且经常差得远。**

要看三件事：

**① 用的是哪个词表。** 同一句话在 `cl100k_base` 和 `o200k_base` 上能差一倍（本章实验 2 实测：51 个字分别是 64 和 33 块）。

**② 是什么内容。** 常见中文词块数少，生僻字、emoji、代码符号块数多。`strawberry` 这种长英文词看起来是一个词，可能被切成 `straw` + `berry` 两块；而 `2024` 会被切成 `202` + `4`。

**③ 有没有空格和标点。** 空格、换行、标点都可能是独立的块。

**唯一正确的做法**：拿你要用的那个模型的分词器实测一遍（实验 2 的 `density.py` 就是干这个的）。

</Quiz>


<Quiz n="4" q="有同学说：我用了 128K 上下文的模型，所以我可以把整本 20 万字的书丢进去。这句话哪里有问题？">

三个问题：

**① 装不下**：20 万汉字按实测密度（1000 token ≈ 800 汉字）算，约 25 万 token，超过 128K。

**② 装下了也看不清**：即使勉强塞进去，中间部分的信息召回率会显著下降（Lost in the Middle）。

**③ 太贵**：25 万 token 的输入，按中端价格算单次就要 0.125 美元。如果一天调用 1 万次，就是 1250 美元/天。

**正确做法**：RAG。先检索出和当前问题最相关的 3~5 段（约 3000 token），再喂给模型。又快又准又便宜。

</Quiz>


<Quiz n="5" q="为什么 AI 写生僻字（比如「龘」「靐」「齉」）经常写错，或者干脆写成别的字？">

因为**它看到的是块，不是笔画**。

生僻字在词表里往往是「单个字节碎片」或者干脆不在词表里（要用好几个 UTF-8 字节拼出来）。模型从来没有在高层"见过"这个字的完整形状——它看到的是几个互不相干的碎片编号。

写的时候，它只是按概率把碎片一个个吐出来。**碎片拼错一块，字就错了。**

**注意一个反直觉的现象**：这些字你打给它的时候它也认，因为它只要把你给的碎片序列对上就行；但让它凭空"写"出来，就等于让它盲拼一堆它没整体见过的碎片。

**工程上的处理**：不要让模型输出生僻字原文，让它输出拼音或编号，再由你的程序替换成真字。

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
<text x="280" y="112" font-size="12.5" fill="#1f2937">块数就是钱，按块计费</text>
<text x="280" y="134" font-size="12.5" fill="#1f2937">中英差价已缩到几乎为零</text>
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
2. **块数就是钱**：一次调用花多少，只看"发了多少块、答了多少块"各乘各自单价（完整的成本模型在 [113 章](/11-工程化与前沿/113-成本模型)，那里有多轮对话的实测账单）。
3. **换模型必须重新测 token 密度**，中文尤其如此——新旧词表能差一倍，「中文一定贵两倍」这个流传很广的说法在新词表上已经不再成立。

实际用时，可以先取一份原样材料，保留代码、表格和标点，再把同一份材料交给候选模型各自的分词器。若平台会返回实际用量，拿它核对一下，看是否漏算后台追加的指令。账单超出预期时，你就知道该先比单价，还是先查输入。

<KeyPoint title="报成本前先实测">任何要报 token 成本的地方，花十秒用 tiktoken 跑一遍。**估出来的数和实际差 10 倍，这种情况我见过不止一次。**</KeyPoint>

---

**下一章** → [031 · 大模型到底在做什么](/03-第一次动手/031-大模型在做什么)

那一章会回答一个更根本的问题：**它拿到这些积木块之后，到底做了什么？** 答案是——它只做了一件事，而这一件事解释了 AI 的几乎所有优点和几乎所有缺陷。
