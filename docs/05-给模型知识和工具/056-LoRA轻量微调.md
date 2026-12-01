# 056 · LoRA轻量微调：只贴两张便签

<box-check>

**30 秒判断**：上一章说微调「一次花大钱」，但有个省钱绝招——**LoRA**：原模型一个参数都不动，只训练两块插在旁边的小矩阵，参数量只有全参微调的不到 1%，效果却接近。这一章用一个小实验让你亲眼看到「为什么小矩阵装得下新知识」。

</box-check>

## 一句话定义

<box-analogy>

全参微调像**重新装修整栋房子**：每面墙都砸开重砌；LoRA 像**只贴两张便签**：房子原样不动，在墙上贴两张写满新规则的便签，效果大不同。搬家（换模型）时便签一撕一贴就带走——原来的房子还能同时贴别的便签干别的活。

</box-analogy>

## 全参微调到底贵在哪

微调就是把模型的权重（几千亿个数字）往新任务的方向拧。全参微调**每个数字都要动**：梯度要算、显存要存、磁盘要写。而 055 章说过，微调学的多半是「风格、行话、格式」这类小改动——为一个风格重拧几千亿个数字，就像为一个新规矩重新装修整栋房子。

LoRA 的赌注是：**要学的新东西其实很少，少到能用一个「小补丁」装下**。它在每块权重旁边插一条旁路：输出 = 原权重（冻结不动）+ B×A（两块瘦矩阵，只有它们在训练）。

<Fig caption="冰川几乎全部冻结，只有水面上一小角在融化学习——LoRA 冻结原权重，只训旁边两块瘦矩阵。">

<img src="/images/056/056-f1.webp" alt="冻结冰川只有一角在融化" />

</Fig>

## 亲手验证：大矩阵的秘密藏在低维里

「两块瘦矩阵凭什么装得下新知识？」——造一个实验亲眼看。先假装有一份「知识」写满 10×10 = 100 个数字的矩阵，然后看它能不能被两个瘦矩阵压缩复刻：

```python
import numpy as np

np.random.seed(42)

# 「知识」真的写在两个瘦矩阵里：B(10x2) @ A(2x10) = 10x10 满矩阵
B_true = np.round(np.random.randn(10, 2), 2)
A_true = np.round(np.random.randn(2, 10), 2)
M_true = B_true @ A_true          # 100 个数字的「全量权重」

print('满矩阵 M（10x10 = 100 个参数），前 3 行：')
for row in M_true[:3]:
    print('  ' + ' '.join(f'{v:5.2f}' for v in row))

# LoRA 的直觉：不存 100 个数字，只存两个瘦矩阵（秩 r=2）
U, S, Vt = np.linalg.svd(M_true)
for r in (1, 2, 3):
    M_r = U[:, :r] @ np.diag(S[:r]) @ Vt[:r, :]
    stored = r * (10 + 10)         # 两个瘦矩阵的参数量
    max_err = np.abs(M_r - M_true).max()
    print(f'秩 r={r}: 存储 {stored:>3} 个参数 (={stored}%), '
          f'最大误差 {max_err:.4f}')
```

**真实输出**：

```text
满矩阵 M（10x10 = 100 个参数），前 3 行：
   0.82 -0.37  0.04 -0.56 -0.38  0.23 -0.60  0.46 -0.11 -0.17
   0.04  2.66  0.03 -2.53  0.90 -1.78 -0.43 -2.73 -2.41  0.12
  -0.20 -0.37 -0.01  0.57 -0.06  0.26  0.22  0.36  0.44  0.02
秩 r=1: 存储  20 个参数 (=20%), 最大误差 2.0306
秩 r=2: 存储  40 个参数 (=40%), 最大误差 0.0000
秩 r=3: 存储  60 个参数 (=60%), 最大误差 0.0000
```

逐行看这段输出：

1. **这个矩阵本来就是两个瘦矩阵乘出来的**（脚本第一段）——所以 r=2 用 40 个参数**零误差**复刻了 100 个数字：信息真藏在低维里；
2. **r=1 够不着**：只给一个方向，最大误差 2.03——秩太小，「容量旋钮」拧不够，装不下；
3. **r=3 纯浪费**：r=2 已经零误差，多给的方向全用不上——秩不是越大越好，「够用」就好。

真实模型微调时，「新知识」也是低维的（学个客服腔调、行话术语，用不着几千亿个数字）。LoRA 的两块瘦矩阵从随机初始化开始训练，最终收敛出一个能装下这些新东西的低秩补丁。

<Fig caption="大方块 = 两根细条相乘。LoRA 不学大方块，只学两根细条——这就是「低秩」的含义。">

<img src="/images/056/056-f2.webp" alt="大矩阵由两个细长矩阵相乘表示" />

</Fig>

<KeyPoint title="LoRA 不是压缩原模型，而是假设「新增知识是低维的」">上面的实验里，矩阵天然就是低秩的所以能被完美复刻；LoRA 对微调的假设同理——风格、行话这类「增量知识」维度很低，两块瘦矩阵就装得下。所以它才敢把原权重全部冻结：要学的本来就不多。</KeyPoint>

## 省了多少钱：从 1677 万到 13 万

玩具是 10×10，真实模型一块权重是 4096×4096：

```text
全参微调一块权重：16,777,216 参数
LoRA r=16 只训两块瘦矩阵：131,072 参数（占 0.78%）
```

一块权重不到 1%，整个模型几十上百块权重全部按 LoRA 改造，通常只需训练总参数的 0.1%～1%。省下的不只是参数——梯度、优化器状态、显存全都跟着瘦身：全参微调动辄需要多卡集群，LoRA 在一张消费级显卡上就能跑。

<Fig caption="天平两端：全参微调的数据中心 vs LoRA 的一台笔记本——数量级的差距。">

<img src="/images/056/056-f4.webp" alt="全参微调与 LoRA 成本天平" />

</Fig>

## 意外的礼物：一个底座，多张卡带

LoRA 把「新学的部分」和「原模型」分开了，还带来一个工程红利：**同一个底座模型，插不同 LoRA 就是不同员工**——插「客服」卡带当客服，插「翻译」卡带做翻译，切换只需加载另一块小文件（几十 MB 级，而不是几十 GB 的整模型）。

<Fig caption="同一台游戏机，换卡带换游戏：一个底座模型插不同 LoRA，秒变不同岗位。">

<img src="/images/056/056-f3.webp" alt="换卡带切换不同任务" />

</Fig>

<Anim caption="三帧看懂 LoRA：全参微调每个数字都要动；LoRA 只训两根细条；同一底座换卡带切换任务。">

<svg viewBox="0 0 740 150" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, Microsoft YaHei, sans-serif">
<rect x="0" y="0" width="740" height="150" fill="#FDFBF7"/>
<g id="f1">
<rect x="16" y="16" width="330" height="118" rx="10" fill="#FCE8E6"/>
<text x="181" y="46" text-anchor="middle" font-size="13.5" fill="#8A1F1F" font-weight="bold">全参微调：每个数字都要动</text>
<g>
<rect x="46" y="66" width="270" height="14" rx="4" fill="#F5C6C4"/>
<rect x="46" y="86" width="270" height="14" rx="4" fill="#F5C6C4"/>
<rect x="46" y="106" width="270" height="14" rx="4" fill="#F5C6C4"/>
</g>
<text x="181" y="128" text-anchor="middle" font-size="12" fill="#B04A4A">几千亿参数全要算梯度，集群伺候</text>
<line x1="350" y1="75" x2="392" y2="75" stroke="#8A1F1F" stroke-width="2"/>
<polygon points="392,70 404,75 392,80" fill="#8A1F1F"/>
<rect x="408" y="16" width="316" height="118" rx="10" fill="#E6F4EA"/>
<text x="566" y="46" text-anchor="middle" font-size="13.5" fill="#137333" font-weight="bold">LoRA：只训两根细条</text>
<rect x="438" y="66" width="256" height="14" rx="4" fill="#CFE8D8"/>
<rect x="438" y="86" width="256" height="14" rx="4" fill="#137333"/>
<rect x="438" y="106" width="256" height="14" rx="4" fill="#CFE8D8"/>
<text x="566" y="77" text-anchor="middle" font-size="11" fill="#137333">冻结</text>
<text x="566" y="97" text-anchor="middle" font-size="11" fill="#FDFBF7">B × A 训练中</text>
<text x="566" y="128" text-anchor="middle" font-size="12" fill="#137333">参数占比不到 1%，单卡可跑 ✓</text>
</g>
<g id="f2" opacity="0">
<rect x="16" y="16" width="700" height="118" rx="10" fill="#E8F4FD"/>
<text x="366" y="46" text-anchor="middle" font-size="13.5" fill="#1D5F8A" font-weight="bold">输出 = 原权重（冻结）+ B×A（训练）</text>
<rect x="90" y="66" width="220" height="44" rx="8" fill="#CFE8D8"/>
<text x="200" y="93" text-anchor="middle" font-size="12.5" fill="#137333">原模型，一个参数不动</text>
<text x="352" y="93" text-anchor="middle" font-size="18" fill="#444746">+</text>
<rect x="396" y="66" width="130" height="44" rx="8" fill="#137333"/>
<text x="461" y="93" text-anchor="middle" font-size="12.5" fill="#FDFBF7">B×A 便签</text>
<text x="560" y="93" text-anchor="middle" font-size="18" fill="#444746">=</text>
<rect x="594" y="66" width="120" height="44" rx="8" fill="#FFF7E8"/>
<text x="654" y="93" text-anchor="middle" font-size="12.5" fill="#8A6D1F">新能力</text>
</g>
<g id="f3" opacity="0">
<rect x="16" y="30" width="690" height="46" rx="10" fill="#FFF7E8"/>
<text x="361" y="58" text-anchor="middle" font-size="13.5" fill="#8A6D1F" font-weight="bold">同一底座 +「客服」卡带 = 客服员；换「翻译」卡带 = 翻译员（几十 MB 级切换）</text>
<rect x="120" y="92" width="490" height="40" rx="10" fill="#ECEFF4"/>
<text x="365" y="117" text-anchor="middle" font-size="12.5" fill="#444746">多任务部署不再一任务一模型，一个底座多张卡带</text>
</g>
<animate href="#f1" attributeName="opacity" values="1;1;0;0;0;0" keyTimes="0;0.30;0.34;0.63;0.67;1" dur="6s" repeatCount="indefinite"/>
<animate href="#f2" attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.30;0.34;0.63;0.67;1" dur="6s" repeatCount="indefinite"/>
<animate href="#f3" attributeName="opacity" values="0;0;0;0;1;1" keyTimes="0;0.30;0.34;0.63;0.67;1" dur="6s" repeatCount="indefinite"/>
</svg>
</Anim>

## 学完这章，你能干什么

- 说清 LoRA 为什么有效：新增知识是低维的，两块瘦矩阵装得下（实验亲手验证过）；
- 算清成本账：一块 4096×4096 权重，r=16 的 LoRA 只训 0.78% 的参数；
- 理解「卡带」模式：一个底座模型插多个 LoRA，多任务部署省显存省运维；
- 知道秩 r 是「容量旋钮」：小了装不下（误差 2.03 那行），大了浪费——从 r=8 试起。

## 动手试试（约 20 分钟）

亲手跑低秩分解实验，感受「秩」这个旋钮：

```python
import numpy as np

np.random.seed(42)

B_true = np.round(np.random.randn(10, 2), 2)
A_true = np.round(np.random.randn(2, 10), 2)
M_true = B_true @ A_true

U, S, Vt = np.linalg.svd(M_true)
for r in (1, 2, 3, 5):
    M_r = U[:, :r] @ np.diag(S[:r]) @ Vt[:r, :]
    stored = r * (10 + 10)
    max_err = np.abs(M_r - M_true).max()
    print(f'秩 r={r}: 存储 {stored:>3} 个参数, '
          f'最大误差 {max_err:.4f}')
```

**真实输出**：

```text
秩 r=1: 存储  20 个参数, 最大误差 2.0306
秩 r=2: 存储  40 个参数, 最大误差 0.0000
秩 r=3: 存储  60 个参数, 最大误差 0.0000
秩 r=5: 存储 100 个参数, 最大误差 0.0000
```

逐段看这段脚本：

1. **造一份「天生低秩」的知识**：B_true @ A_true——两个瘦矩阵乘出满矩阵，模拟「要学的东西其实不多」；
2. **SVD 是透视镜**：`np.linalg.svd` 把满矩阵拆回「重要方向」列表，取前 r 个方向重构——这就是 LoRA 数学内核的玩具版；
3. **误差列就是答案**：r=1 装不下，r=2 完美，r=3/5 白花钱——LoRA 的 r 也一样，够用就好。

**试一试**（改完重新跑，观察变化）：

1. 把 `np.random.seed(42)` 改成 7，看 r=2 还是不是零误差（提示：矩阵换了，但「r=2 就够」的结论不变——因为它还是 rank-2 生成的）；
2. 把 `B_true` 改成 `np.random.randn(10, 4)` 再跑——现在要 r=4 才零误差，体会「知识越多秩越高」；
3. 把 r=1 和 r=2 的 `M_r` 各打印前 3 行对比——r=1 的每个数字都偏，直观感受「装不下」长什么样。

<box-hands-on>

**试一试**：第 2 步把生成秩改成 4 后，r=2 的误差立刻变大、r=4 归零——「秩」就是容量旋钮：知识多就拧大一点。真实 LoRA 常用 r=8～64，就是因为任务的新知识量比玩具大但仍然有限。

</box-hands-on>

## 常见误区

<KeyPoint title="误区一：秩 r 越大效果一定越好">r=3、r=5 在实验里零收益——容量过了「装下」这条线就是纯浪费，还更容易过拟合。从 r=8 试起，用 044 章的评测集对比增减 r 的收益，数字说话。</KeyPoint>

<KeyPoint title="误区二：LoRA 学完就合并进原模型，卡带就丢了">合并（merge）确实能省一次乘法，但会失去「多卡带」红利：不合并才能一个底座插多个任务、随时回滚、逐个升级。部署前先想清楚要不要合并。</KeyPoint>

<KeyPoint title="误区三：用 LoRA 给模型「灌」公司知识库">和 055 章的结论一样：会过时的知识放 RAG，LoRA 管不过时的能力和行话。用 LoRA 灌知识，知识一更新就得重训——又回到「焊死」的老路。</KeyPoint>

<KeyPoint title="误区四：LoRA 微调完不用评测直接上线">LoRA 便宜不等于免检。训完跑同一套评测集（044 章），和「提示词版」「RAG 版」三个成绩单摆在一起对比——LoRA 要赢过便宜方案才值得上。</KeyPoint>

## 本章小考

<Quiz n="1" q="LoRA 为什么敢把原权重全部冻结？">因为它假设「要学的新知识是低维的」——风格、行话这类增量用两块瘦矩阵就能装下，实验里 r=2 用 40% 的参数零误差复刻了整个矩阵。</Quiz>

<Quiz n="2" q="实验里 r=1 误差 2.03、r=2 零误差、r=3 零误差，说明秩 r 是什么？">容量旋钮：小了装不下（信息不够），过了「够用」线再加大是纯浪费还可能过拟合。真实 LoRA 从 r=8 试起，用评测对比决定。</Quiz>

<Quiz n="3" q="一块 4096×4096 的权重，LoRA r=16 要训多少参数、占多少？">4096×16×2 = 131,072 个参数，占全块 16,777,216 的约 0.78%——整个模型加起来通常只训总参数的 0.1%～1%。</Quiz>

<Quiz n="4" q="「一个底座多张卡带」是什么意思？">LoRA 把新学的部分和原模型分开存：同一个底座插不同 LoRA 文件就是不同员工（客服/翻译/写诗），切换只加载几十 MB 的小文件，不必一任务一整模。</Quiz>

<Quiz n="5" q="什么需求该用 LoRA、什么需求千万别用？">该用：私有行话、稳定格式、蒸馏小模型降成本这类「不过时的能力」。千万别用：会过时的知识（公司制度、产品资料）——那该放 RAG，灌进权重等于焊死。</Quiz>

## 📌 本章小结

<Fig caption="三个关键词带走本章：原权重全冻结、两块瘦矩阵装下新知识、一个底座多张卡带。">

<svg viewBox="0 0 740 260" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, Microsoft YaHei, sans-serif">
<rect x="0" y="0" width="740" height="260" fill="#FDFBF7"/>
<rect x="14" y="20" width="216" height="150" rx="12" fill="#FFF7E8"/>
<text x="122" y="52" text-anchor="middle" font-size="15" fill="#8A6D1F" font-weight="bold">冻结 + 两便签</text>
<text x="122" y="84" text-anchor="middle" font-size="12.5" fill="#6B5A1E">原权重不动，只训 B×A；</text>
<text x="122" y="106" text-anchor="middle" font-size="12.5" fill="#6B5A1E">一块 4096² 权重</text>
<text x="122" y="128" text-anchor="middle" font-size="12.5" fill="#6B5A1E">只训 0.78%</text>
<rect x="262" y="20" width="216" height="150" rx="12" fill="#E8F4FD"/>
<text x="370" y="52" text-anchor="middle" font-size="15" fill="#1D5F8A" font-weight="bold">秩是容量旋钮</text>
<text x="370" y="84" text-anchor="middle" font-size="12.5" fill="#2A6B94">实验：r=1 误差 2.03、</text>
<text x="370" y="106" text-anchor="middle" font-size="12.5" fill="#2A6B94">r=2 零误差、r=3 白花钱；</text>
<text x="370" y="128" text-anchor="middle" font-size="12.5" fill="#2A6B94">真实从 r=8 试起</text>
<rect x="510" y="20" width="216" height="150" rx="12" fill="#E6F4EA"/>
<text x="618" y="52" text-anchor="middle" font-size="15" fill="#137333" font-weight="bold">卡带模式</text>
<text x="618" y="84" text-anchor="middle" font-size="12.5" fill="#1E7A46">一个底座多任务，</text>
<text x="618" y="106" text-anchor="middle" font-size="12.5" fill="#1E7A46">几十 MB 级切换；</text>
<text x="618" y="128" text-anchor="middle" font-size="12.5" fill="#1E7A46">训完先评测再上线</text>
<text x="370" y="222" text-anchor="middle" font-size="13.5" fill="#444746">顺序不变：提示词 → RAG → LoRA，能力类需求才走第三步</text>
</svg>

</Fig>

<KeyPoint title="最后一句">模型调教的三板斧（提示词、RAG、LoRA）都齐了——接下来让模型学会**自己动手**：调用搜索、查数据库、执行代码，这就是下一章《Agent与工具调用》。</KeyPoint>

---

下一章：[057 · Agent与工具调用](/05-给模型知识和工具/057-Agent与工具调用) —— 模型不再只动嘴，开始真的动手。
