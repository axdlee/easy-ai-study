---
title: token 与分词
description: 模型不按单个汉字或字母读书，而是按「积木块」读书。这一页讲清楚这块积木，以及它为什么会引发算数失误、数不清字母和账单翻倍。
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

1. 为什么 AI 会算错「1234 × 5678」，却常能答对「12 × 12」？
2. 为什么老模型上同一段中文的块数是英文的两倍多，换到新模型后差距大幅缩小了？

</div>

## 🧠 生活类比

假设你面前放着一大盒乐高积木。

盒子里有各种尺寸的积木：1×1 的小方块、2×4 的长条，还有已经拼好的一整扇门、一整扇窗。每个格子外面都贴着一个编号，比如 37046 号。

现在请你用这盒积木拼出一句话：「我爱学习人工智能」。你会怎么做？

你肯定不会拿几十个 1×1 的小方块一颗颗往上摞，那样太慢了。

你更习惯先在盒子里翻：有没有现成的「人工」大块？有没有「智能」整块？找到了就整块拿出来用，盒里没有现成大块的字，才退回去用小碎片凑出来。

<Analogy scene="用乐高积木拼一句话" limit="乐高会按门、窗的真实用途去分大块，还附带说明书。真实的分词器没有任何说明书，也不懂字词意思，它只统计哪些片段在大量文本里总挨在一起，把常黏在一块的碎片打包成整块，所以有时会把一个完整单词从中间劈开。">

更关键的是，如果你把拼好的积木拆回格子，只把一串格子编号（比如「37046 号、17792 号……」）递给房间另一头的小伙伴，小伙伴手里只有这一串编号，并没有一笔一画看过纸上的汉字。

换一盒不一样的积木，同样那句话用的块数就会变：大块多，一共只要 6 块；大块少，就得拆成 12 块碎片。

</Analogy>

### 为什么先记住这个画面

只要你脑子里先装好「按积木块读文字、只看块编号不看单笔画」这幅画，后面几个常让人摸不着头脑的现象一下子就串起来了：

| 你觉得奇怪的事 | 用积木一想就明白 |
| --- | --- |
| 算错 1234 × 5678 | `1234` 常被切成 `123` 和 `4` 两块，它做的是接龙认块，没按竖式逐位对齐 |
| 数不清 strawberry 有几个 r | 字母 `r` 被包在两三块积木里面，它没在逐个字母点名 |
| 旧模型读中文更费钱 | 老盒子里中文大块少，有些汉字没有整块，只能拆成两三块碎片 |
| 生僻字容易写错 | 生僻字没有整块积木，只能靠底层碎片临时硬拼，很容易拼偏 |
| 多打一个空格效果变了 | 空格会粘在积木边上，带空格和不带空格是两块不同编号的积木 |

需要提醒一句，把文字切成积木块并没有把原文弄丢。把编号按顺序取回对应的积木拼回去，就能完整还原原来的句子。

但「能把整句话拼回去」和「能准确数出第二个字母是什么」是两回事。AI 平时练的是顺着积木往后接着写，不会因为你问了一道数数题就自动把积木拆成字母来数。遇到精确算数或数字符，直接交给程序去做最稳。

<KeyPoint title="按块读文字，不按笔画读">AI 读写的最小单位是一块块编好号的积木。积木怎么切，解释了为什么数字母、列竖式和写生僻字容易翻车，也直接决定了每次对话要花多少钱。</KeyPoint>

## 🖼 图解

### 图 1：同一句话，两种切法

先停下来看 30 秒下面这张对比图，这是这一页最值钱的画面。

<Fig caption="同一句话，在两种「积木盒子」里的切法。上面 12 块，其中 6 块红虚线是「半个字」；下面 6 块，全是完整字。**块数直接影响费用**：同一句话，换一套新词表，块数直接少一半。">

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

这张图把三件事摆在了台面上：

**第一，同样的字，换一套「积木盒」块数会差一倍。** 上面切出 12 块，下面只切出 6 块，差别就在两个分词器里有没有收进常用中文整词。

**第二，红框里的「半个字」其实是半截数字代码。** 电脑存一个汉字时，要按 UTF-8 规则把它拆成 3 小段数字（叫字节），比如「爱」对应 `E7`、`88`、`B1`。老分词器没收进「爱」整块，就把它劈成 `E7 88` 和 `B1` 两块；单拿一块出来解码会显示成乱码占位符 `�`，按顺序拼回原字节依然能还原成「爱」。

**第三，块数乘单价才是账单。** 单价相同时，12 块正好是 6 块的两倍费用。换模型时单价也可能一起变，所以图里能直接比的是块数，算总价还要乘各家报价。

> 这组切分数字来自 `tiktoken` 实跑结果，页面后面的动手环节可以直接复现。

<KeyPoint title="块数跟着词表走">同一个词在不同模型的词表里块数不同：`人工智能` 在 `cl100k_base` 里占 5 块，在 `o200k_base` 里只要 2 块。换模型前一定要重新测密度，别沿用旧账单估算。</KeyPoint>

### 图 2：为什么它数不清 strawberry 里有几个 r

<Fig caption="上半部分：人眼看到的 strawberry，字母 r 清清楚楚数得出 3 个。下半部分：模型看到的 3 块积木，编号 496、675、15717——**字母被包在块里面，它没法直接数**。">

<img src="/images/030/030-f1.webp" alt="上半部分是 strawberry 单词与三个 r 的对勾标记，下半部分是三个不透明积木块和编号 496、675、15717，说明模型看不到字母只看到块编号" />

</Fig>

<Analogy scene="三个封好的糖果盒" limit="糖果盒里的糖数固定不变，拆开一次就永远确定；模型的参数里存的是统计印象，没有一张内置的字母清点表，所以同样的计数题问两遍都可能答出不一样的数字。">

想象桌上放着三个封严实的盒子，外面只贴着标签：「str」「aw」「berry」。我现在问你，这三个盒子里一共藏着几颗写着 r 的糖？

你打不开盒子，只能凭以前的记忆去猜：记得以前拆过叫「berry」的盒子，里面有两颗；「str」里有一颗；「aw」里没有。万一记混了一个标签，总数就会报错。

</Analogy>

模型面对 `strawberry` 时的处境和猜盒子很像。它能答对，是因为训练语料里见过大量关于这些积木块拼写的讨论，靠印象记住了；它答错，是因为统计印象会打滑。让它先把字母逐个拆出来再数有时会变准，相当于在草稿纸上写出了中间步骤。

但写草稿时它依然可能抄漏一个 `r`。只要业务需要 100% 准确的计数，就让程序直接数原字符串，别靠模型默背。

### 图 3：`2024` 被切成 `202` + `4`，所以它会算错

<Fig caption="同一个 2024：人看到一个数，模型看到两块积木 `202` 和 `4`。**它做的是概率匹配，不是竖式乘法**，所以大数乘法会错、小数乘法反而对——后者在训练数据里出现过太多次。">

<img src="/images/030/030-f4.webp" alt="上半部分是被人视为一个整体的 2024，下半部分是模型看到的两块积木 202 与 4，箭头标注拼不回原数" />

</Fig>

<div class="box box-warning">
<span class="box-title">⚠️ 为什么「AI 算术差」</span>

不少人以为 AI 算不对大数乘法是因为它「笨」，其实很大一部分原因是它没拿到整齐的数位。

分词器把 `2024` 劈成 `202` 和 `4` 两块，并没有改掉数值本身。麻烦出在下一步：列竖式需要把个、十、百、千位对齐，可 `202` 里粘着三个数位，分词器不会替模型把它们标出来。模型能学着用文字一步步写竖式，但这和电脑内置计算器自动进位、验算是两码事。

<KeyPoint title="积木边界也是能力边界">模型能直接稳稳抓住的最小单位是积木块，不是单个字符。凡是必须钻进块里面逐位操作的活（数字母、列大数竖式、写生僻字），光靠催它「再仔细想想」收效有限，更可靠的办法是给它配计算器或代码工具。</KeyPoint>

对照这两道乘法题就能看出来：

- `12 × 12 = 144` 几乎总能答对，因为这串组合在训练材料里出现过太多次，靠记忆就能接出来。
- `8734 × 2916` 很容易答错，因为这组数字在语料里几乎没原样出现过，它只能顺着概率去凑。

所以遇到精确计算，正确姿势是交给计算器工具或让它写一段代码去算。这也是 [05 章 Agent](/05-让模型会用工具/050-Agent与工具调用) 的核心思路之一。
</div>

### 图 4：那一盒积木是怎么造出来的

<Fig caption="BPE 的三步，反复循环几万次：拆成单字符 → 统计谁和谁总挨在一起 → 把最高频的组合合并成新块。**词表不是人设计的，是从语料里长出来的**。">

<img src="/images/030/030-f3.webp" alt="BPE 三步流程：拆成单个字符、统计相邻组合出现次数、把高频组合合并成新块" />

</Fig>

<Analogy scene="给总黏在一起的积木涂胶水" limit="人涂胶水时会看两块拼完好不好看、有没有意义；真实的造词算法根本不懂含义，只数谁和谁相邻次数最多，所以也会把毫无词义的半个汉字字节粘成一块。">

假设你有一堆散装的单字小方块，每次拼故事都要把「人」和「工」一块儿拿起来放进同一排。久而久之，你干脆拿胶水把它们粘成一整块「人工」，以后拿一次就行。

再过几天，你发现「学」和「习」也天天挨着出现，就再粘一块「学习」。一轮一轮粘下去，最常结伴出场的小块都会变成整块，整盒积木就成型了。

</Analogy>

大模型造词表用的正是这套办法，正式名字叫 **BPE**（Byte Pair Encoding，字节对编码）：反复数语料里哪一对相邻碎片出现最多，就把它们合成新块。这也解释了为什么训练语料里的中文占比这么关键：如果造词表时中文材料很少，中文里很少有字对能冲进高频榜，汉字就只能长期保持零碎状态，用起来更费块数。

### 图 5：合并过程怎么一轮轮滚出来（动图）

静态流程图只能看出有三个步骤，看不出它怎么一轮接一轮滚动更新。下面这张动图演示前 4 轮：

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

看懂这张动图，要留意两个细节：

**先数整份语料，而不是只数画面里的三个词。** 动图只画了词的样子，没把重复出现的每一遍铺满屏幕。比如 `newest` 在语料里出现 9 次，每次都有一对挨着的 `e` 和 `s`，就计 9 票；中间隔着别的字母不算。

**合完一轮，下一轮必须重新数。** 第一轮把 `e + s` 合成了 `es`，原来的单独 `s` 就不见了，下一轮相邻的搭档变成了 `es + t`。如果偷懒沿用第一轮的统计表，就会去合并已经不存在的 `s + t`。

还要分清时机：这些轮次发生在**造词表**阶段，而不是你提问之后才临时数。词表造好以后，每一步的合并先后顺序都会存成规则清单；哪怕你只输入一次 `newest`，分词器也是直接照清单切，不用现场再数九遍。

### 图 6：一行账单怎么算出来

计费单位就是积木块数（token）。一次 API 调用花多少钱，只看两个数：发给模型多少输入块、模型答了多少输出块，各自乘对应单价再相加。

这里只先立住「块数怎样变成钱」，更完整的成本账（多轮对话雪球效应、省钱策略、月账单估算）在 [113 · 成本模型：一次对话到底值几块钱](/11-工程化与前沿/113-成本模型) 里有实测拆解。

算账时记得盯住单位。报价通常按「每百万 token 多少钱」写，所以输入块数要先除以一百万再乘输入单价，输出块数除以一百万再乘输出单价，不要把输入输出块数直接相加后全按输入价算。

<KeyPoint title="计费的三条基本事实">

① **输入和输出分开计价**，输出单价通常更贵，因为输出必须逐个串行生成，而输入可以一次并行算完。

② **历史对话可能被重复计费。** 每次请求把之前的聊天记录一并发过去，这些旧记录就会再占一次输入额度；应用若只发摘要或最近几轮，就按实际发送量计费。缓存折扣以各家服务商规则为准。

③ **「1 个 token 等于几个汉字」没有固定答案**，换模型就要用实测数说话。

</KeyPoint>

## 📖 正式解释

前面已经通过乐高积木、封好的盒子和动图把直觉搭好了，现在把刚才用到的生活比方正式翻译成专业术语：

| 前面的生活比方 | 正式术语 | 一句话说明 |
| --- | --- | --- |
| 一大盒固定种类的积木 | 词表（vocabulary） | 模型认识的全部积木清单，现代模型常见 5 万到 20 万块 |
| 每一块积木 | token | 模型读写与计费的最小单位 |
| 积木格子上的编号 | token ID | 模型真正拿去计算的整数编号，如 `37046` |
| 把高频相邻碎片反复粘成整块 | BPE（字节对编码） | 现代大模型最常用的造词表与切分算法 |

<div class="box box-warning">
<span class="box-title">⚠️ 进阶纠偏：BPE 按「合并顺序」切，不是贪心找最长</span>

读完乐高类比，很容易把切分想成「贪心最长匹配」：从左往右扫，每次咬下词表里最长的那一块。真实的 **BPE** 不是这样，它严格按造词表时记下来的合并先后顺序来切。

看一个 `cl100k_base` 的实测反例，把单词 `hugging` 切开：

| 切法 | `hugging` 的结果 |
| --- | --- |
| 贪心最长匹配（想当然） | `hu` + `gg` + `ing`（3 块） |
| BPE（真实结果） | `h` + `ugging`（2 块） |

为什么会这样？分词器从最小字节碎片起步，遇到好几对相邻碎片都能合并时，只挑造词表里排位最靠前的那一对先合。只要 `u` 抢先和右边合成了大块，左边的 `h` 就再也不能和这个 `u` 凑成 `hu`。

这个细节说明了一件很实在的事：token 边界由语料统计顺序决定，不按词根和语法划界。这就是为什么 `strawberry` 会被劈成 `str | aw | berry` 或 `st | raw | berry`。
</div>

### 三条必须记准的边界

**第一，token 既不等于「字」，也不等于「词」。** 一个 token 可能是半个英文单词（`str`）、一个完整汉字（`人`）、一个标点（`。`）、带前导空格的词（` love`），也可能是一整个短语（`人工智能`）。任何「1 个 token 约等于 X 个字」的说法都只是粗略经验，唯一准的办法是拿目标模型的分词器实测。

**第二，不同模型的词表互不通用。** 同一份文档在 GPT-4 上测出来 1000 token，换到 Claude 或 Qwen 上完全可能变成 800 或 1400。只要换模型，就要重新量。

**第三，词表大小是笔权衡账，不是越大越好。** 每个 token 编号在模型里都对应一张存满数字的「档案卡」（正式叫 **embedding 矩阵**里的一行），用来把编号翻译成模型能算的向量。词表太大，这张档案表会吃掉大量显存，而且出现次数太少的稀有块根本练不熟；词表太小，常见词又会被切碎，句子变长、推理更慢更贵。

| 词表大小 | 好处 | 代价 |
| --- | --- | --- |
| 小（约 3 万） | embedding 矩阵小，省显存 | 常用词容易被拆碎，序列变长、更贵更慢 |
| 大（约 15 万～20 万） | 常见长词整块表示，序列更短 | embedding 矩阵占显存，生僻块训练不足 |

所以现代大模型通常把词表控在 5 万到 20 万之间。OpenAI 几代公开分词器的词表数正是逐代翻倍：`r50k_base` 为 50,257、`cl100k_base` 为 100,277、`o200k_base` 为 200,019。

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

### 两种公开分词器的实测对比

下表用 `tiktoken`（版本 0.14.0）实跑测得：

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

**横着看：先看左边原文，再比右边两列的块数。** 这张表只量切分长短，不代表翻译好坏，也不代表模型理不理解这段话。

`中华人民共和国` 在旧词表占 7 块，新词表合并成 1 块。从数字只能确认新词表收进了这整串词，不能反推出训练语料里中文精确占了多少比例。

**再看 `龘靐齉`**：两种词表都要 6～7 块。生僻字在语料里出场太少，几乎拿不到专属整块。

**最后看 `2024年10月1日`**：两列都是 7 块，数字切法没变。日期行只说明这条样本没省块数，不能用来推论哪个模型算数更强。

如果你的业务是读发票，测试时别只抄表里的中文短语。发票里塞满金额、日期和票号，中文标签省了块数，数字列未必变短。选几份真实业务样本，连标点、数字、换行一起测，才拿得到靠谱预算。
</div>

### 上下文窗口：一张固定宽度的桌面

这里提前把一个常和 token 混为一谈的概念厘清，后面的 [033 · 上下文窗口](/03-第一次动手/033-上下文窗口) 会专门展开预算分配与超窗处理。

不少人把上下文窗口理解成「模型能记住多少」，其实单次请求里模型并没有持久记忆，它只能看见你这一次发过去的整段文字，而这段文字的总块数不能超过窗口上限。所谓「忘了前面说过的话」，准确说是那部分旧话这一次没被重新放进请求里。

因此「32K 上下文」的准确意思是：一次请求中，模型能同时看到的 token 上限是 32,000 个（具体是输入上限还是输入输出共用上限，以对应模型文档为准）。

由此直接引出一条容易忽略的成本账：每多聊一轮，应用层都要把前面的对话历史重新发一遍。假如你的系统提示占 2000 token、历史对话占 4000 token、新问题占 500 token，单次输入至少 6500 token；一天请求 100 次，大部分费用都花在重复发送旧材料上。

<Fig caption="上下文窗口是一张**固定宽度的桌子**，不是仓库。系统提示、历史对话、参考资料、新问题，全都要摆在这一张桌上。摆不下的那份，直接掉出去——模型根本不知道它存在过。">

<img src="/images/030/030-f2.webp" alt="一张有固定宽度的桌子上并排放着系统提示、历史对话、参考资料、新问题四份文档，桌子右边缘之外有一份文档掉出去并打了红叉，上方标着窗口上限" />

</Fig>

换个好记的画面：模型没有抽屉，只有一张桌面。你觉得「AI 记住了我」，其实是产品程序每次都在后台把旧聊天重新搬回桌上；关掉窗口新开对话，桌面清空，没人再往桌上搬旧记录了。

## 🧪 动手 15 分钟

动手前先装一个本地库 `tiktoken`，这是 OpenAI 开源的分词工具，能直接把文字切成 token 并打印每一块。

```bash
pip install tiktoken
```

为什么要亲手跑一遍而不只看概念？因为亲眼看到「人工智能」被劈成 5 块、夹着两个乱码碎片，比听十遍「中文费 token」记得更牢；而且后面 [113 · 成本模型：一次对话到底值几块钱](/11-工程化与前沿/113-成本模型) 的账单估算也靠它打底。以后再碰到「1 token ≈ 0.5 汉字」之类的经验说法，自己十秒就能拿真实文本验真假。

装完后，确认跑脚本的 Python 和装库的 Python 是同一个环境。如果提示找不到 `tiktoken`，用同一个解释器执行 `python -m pip show tiktoken`（常用 `python3` 就统一用 `python3`）排查即可。

下面两个实验全在本地跑，不需要 API 账号，也不会把你的文本发到线上。首次运行可能需要联网下载词表文件；如果卡住，先看终端是不是网络超时。

### 实验 1：亲眼看同一句话的两种切法

这段脚本只做两件事：把 5 条测试文本分别送进新旧两套词表切块，再把每个块编号单独还原成字符打印出来，方便你直接数块数、看哪里被劈成了半个字。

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

运行前先认清输出里的三个记号，免得误以为脚本出了错：

- `�` 代表半个汉字的字节碎片。比如 `人 | 工 | � | � | 能` 里的两个 `�`，其实就是单个「智」字的 3 个 UTF-8 字节被劈成两块后的残片，单独解码凑不成完整汉字，合回原字节就能还原成「智」。
- `␣` 是空格占位符，方便肉眼看出哪里粘了空格。
- `|` 只是展示用的分隔线，不属于原文。

注意不要试图把屏幕上的两个 `�` 直接拼成汉字：`�` 只是显示替代符，真正还原原文要把所有块的原始字节按顺序接好再统一解码。

**真实输出**（`tiktoken 0.14.0` 实跑）：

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
龘靐齉                    6   [� | � | � | � | � | �]
2024年10月1日              7   [202 | 4 | 年 | 10 | 月 | 1 | 日]
```

<div class="box box-hands-on">
<span class="box-title">🧪 从这组真实输出里，对照看四件事</span>

1. `人工智能` 在旧词表占 5 块，其中 2 块乱码正是「智」字被劈开后的字节残片。
2. `strawberry` 在两套词表里切法不同（`str | aw | berry` 与 `st | raw | berry`），但都没按单个字母切，这就是数不清 `r` 的来由。
3. `2024年10月1日` 在两套词表里完全一样，都是 `202 | 4` 起头，换新词表并没有自动消除数字被拆开的现象。
4. `龘靐齉` 三个生僻字在旧词表占 7 块、新词表仍占 6 块，明显比常见汉字费 token。
</div>

### 实验 2：给你的模型量一次「密度」

这段脚本拿同一句意思的中文和英文，分别测它们在两套词表里各占多少 token，并换算出「每 1000 token 大约能装多少个字符」，方便以后做预算评估。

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

脚本按「字符数 ÷ 块数 × 1000」算出最后一列。字符数包含空格和标点，不只是汉字；测出来的密度只适合估同类文本，别拿一段散文的密度去套代码或 JSON。

**真实输出**（`tiktoken 0.14.0` 实跑）：

```text
实测 token 密度
--------------------------------------------------------------
中文  cl100k_base      51 字符 ->  64 token   1000 token ≈   796 个字符
英文  cl100k_base     140 字符 ->  24 token   1000 token ≈  5833 个字符
中文  o200k_base       51 字符 ->  33 token   1000 token ≈  1545 个字符
英文  o200k_base      140 字符 ->  23 token   1000 token ≈  6086 个字符
```

<BoxHandsOn title="这张表让你看到什么">

**① 同一段中文，换词表块数几乎腰斩**（64 降到 33）。所以凭感觉估「10 万字约等于 10 万 token」，错一倍很常见。

**② 中文在旧词表明显吃亏，新词表差距大减但仍没追平。** 旧词表里中文 64 块、英文 24 块（约 2.7 倍）；新词表里中文 33 块、英文 23 块，差距从两倍多缩小到约四成（+43%）。所以「中文一定贵两倍」在新词表上过时了，但「中英已经完全一样」也不准确。

注意比较口径：这两段表达的是同一句意思，字符总数本来就不一样（51 字符对 140 字符）。上面比的是「表达同一件事，两种语言各占多少块」，这才是实际花钱时该盯的数字。

**③ 英文一个词和中文一个字不是一个量级。** 英文 140 字符只占 23～24 块（一个常用词常是一整块），中文单个字承载的信息密得多，所以别直接拿「字符数」跨语言比成本。

最值得带走的其实不是这四个具体数字，而是「动手量一次」的习惯：只要换模型、换语种或换文档类型，花几分钟重跑一遍，就能避开后面一堆基于错估做的决策。

</BoxHandsOn>

<KeyPoint title="先量密度，再算预算">砍输出、换小模型和多轮对话省钱策略留在 [113 · 成本模型：一次对话到底值几块钱](/11-工程化与前沿/113-成本模型) 细讲；这一节只要养成一个动作：报成本前先用真实样本量一遍块数。</KeyPoint>

## ⚠️ 常见误区

<KeyPoint title="误区一：把 token 当成「字」来估算成本">「10 万字大概就是 10 万 token」这种估法很容易错出几倍。可靠做法只有两个：用目标模型的分词器本地实测，或直接调用服务商提供的 token 计数接口。</KeyPoint>

<KeyPoint title="误区二：以为换新模型 token 就一定变少">未必。有的新词表扩充了中文整词，块数明显下降；有的小词表模型反而切得更碎。前面表里就看得很清楚：`人工智能` 从 5 块降到 2 块，而 `2024年10月1日` 依然是 7 块，换模型必须实测。</KeyPoint>

<KeyPoint title="误区三：以为「窗口大」就等于「能处理整本长文档」">窗口大只说明装得下，不代表模型对中间每一段都看得同样清。文档太长时，埋在中部的信息召回率会下降（Lost in the Middle，[033 · 上下文窗口](/03-第一次动手/033-上下文窗口) 详谈）。实战里更稳的做法是先检索出最相关的几段再喂给模型，也就是 RAG。</KeyPoint>

<KeyPoint title="误区四：为了省 token 把提示词砍到含糊不清">省输入没错，但把约束砍没了导致模型答偏、返工重跑，总账单反而更贵。比如只写 `"总结这个"` 反复重试 3 次，远不如一次写清 `"用 3 个要点总结，每点不超过 20 字"`，多花十几个输入块换来一次通过更划算。</KeyPoint>

## 🎯 自测 5 题

<Quiz n="1" q="「人工智能」这四个字，在 GPT-3.5/4 的分词器里是几个 token？在 GPT-4o 里呢？">

实测结果分别是 **5 个**（`cl100k_base`）和 **2 个**（`o200k_base`）。

在 `cl100k_base` 里切成 `人 | 工 | � | � | 能`，中间两块是「智」字被劈开的字节碎片；在 `o200k_base` 里切成 `人工 | 智能` 两整块。换一套词表，同一句话的块数就能差一倍以上。

</Quiz>


<Quiz n="2" q="为什么 AI 算不对 8734 × 2916，却常能答对 12 × 12？">

因为模型默认靠概率接龙，没有自动调用竖式计算器。

`12 × 12 = 144` 在训练语料里高频出现，靠记忆就能稳稳答对；`8734 × 2916` 几乎没原样见过，而且 `8734` 还可能被切成 `873 | 4` 破坏数位对齐，模型只能按统计规律去凑一个「看起来像」的结果。需要准确算数时，应把计算交给计算器工具或代码执行。

</Quiz>


<Quiz n="3" q="同事说：「这句话我数了是 12 个字，那大概就是 12 个 token 吧？」你怎么回答？">

不一定，误差常常很大，主要看三件事：

1. **用哪套词表**：同一段 51 字中文在 `cl100k_base` 占 64 块，在 `o200k_base` 只要 33 块，相差近一倍。
2. **文本内容类型**：常见中文短语可能合并成整块，生僻字、emoji 和代码符号往往拆得很碎；长英文词 `strawberry` 在两套实测词表里都被切成了 3 块（`str | aw | berry` 或 `st | raw | berry`），`2024` 也会被拆成 `202 | 4`。
3. **空格与标点**：空格、换行和标点都可能单独占块或粘在词边改变切分。

最稳的答复是：拿目标模型的分词器跑一遍实验 2 的 `density.py`，用实测数说话。

</Quiz>


<Quiz n="4" q="有同学说：我用了 128K 上下文的模型，所以我可以把整本 20 万字的书丢进去。这句话哪里有问题？">

主要有三个隐患：

1. **很可能装不下**：按实验 2 旧词表 `cl100k_base` 的中文密度（1000 token ≈ 796 字符）估算，20 万字约 25 万 token；哪怕换新词表 `o200k_base`（1000 token ≈ 1545 字符），仍约 12.9 万 token，依然贴近甚至超出 128K（约 13.1 万或 12.8 万，且还要留输出与指令空间）。
2. **装下了也容易漏读**：上下文拉满时，中部细节的召回表现通常会下降（Lost in the Middle）。
3. **成本偏高**：假设输入单价为每百万 token 0.5 美元（仅作数量级示例，实际价格随模型与服务商变化），25 万输入单次约 0.125 美元，每天跑 1 万次就要 1250 美元。

更实用的做法是先用检索（RAG）挑出和当前问题最相关的几段再发给模型，既省预算又更容易答准。

</Quiz>


<Quiz n="5" q="为什么 AI 写生僻字（比如「龘」「靐」「齉」）经常写错，或者干脆写成别的字？">

因为模型平时读写的是积木编号，不是笔画结构。

生僻字在词表里几乎没有专属整块，只能拆成好几个底层 UTF-8 字节碎片。模型没把整个字当成一个完整单位练熟，生成时只能按概率逐个吐出字节碎片，只要拼偏一块，解码出来就成了错字或乱码。

反过来，你把生僻字打给它，它有时还能认出来，因为输入时只要匹配到对应碎片序列就行；让它凭空写出来，相当于盲拼一串很少练过的底层碎片。工程上遇到必须精确输出生僻字的场景，可以让模型输出拼音或编码，再由程序查表替换回原字。

</Quiz>


## 📌 本章小结

<Fig caption="三句话带走这一章。">

<svg viewBox="0 0 740 260" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, sans-serif" role="img" aria-label="分词三要点卡片：模型按积木块读词、按块计费需实测中英密度、看不见块内字符故算数数数要给工具">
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
<text x="280" y="134" font-size="12.5" fill="#1f2937">中英差距大减，但仍差约四成</text>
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

三件事带走：

1. 模型按「积木块（token）」读字，块数既决定账单大小，也决定了它看不清块内部的字母和数位。
2. 一次调用花多少钱，看输入块数与输出块数各乘各自单价（完整多轮成本账见 [113 章](/11-工程化与前沿/113-成本模型)）。
3. 换模型必须重测 token 密度：新旧词表读中文可差近一倍，「中文一定贵两倍」在新词表上已过期，但中英差距也并未完全归零。

实际做预算时，先抽几份原样业务文本（保留代码、表格、数字和标点），放进候选模型各自的分词器跑一遍；上线后再拿平台返回的真实用量对账，确认有没有漏算系统指令或历史轮次。

<KeyPoint title="报成本前先实测">任何要拍板 token 预算的地方，花十秒用目标分词器实测一遍。靠字数拍脑袋估出来的数，和真实账单差出几倍并不罕见。</KeyPoint>

---

**下一章** → [031 · 大模型到底在做什么](/03-第一次动手/031-大模型在做什么)

拿到这些积木编号之后，模型究竟靠哪一步核心动作把文字接下去？下一章把这件最根本的事拆给你看。
