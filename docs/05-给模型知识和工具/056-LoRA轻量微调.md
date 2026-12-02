# 056 · LoRA轻量微调：只贴两张便签

<BoxCheck>

**30 秒判断**：想让模型学一种新写法，一定要把原来的参数都训一遍吗？**LoRA** 把原模型留在原处，只训练加在旁边的两块小矩阵。训练参数可以不到全参微调的 1%，效果仍可能接近。等会儿我们用一个 10×10 的矩阵看看，小矩阵为什么有机会够用。

</BoxCheck>

## 一句话定义

<BoxAnalogy>

全参微调像**重新装修整栋房子**：连原来的墙都可能要动。LoRA 像**只贴两张便签**：房子不动，新规矩写在便签上。想换一套规矩，就把这两张取下来，换上另一套；原来的房子还是那间房子。

</BoxAnalogy>

## 全参微调到底贵在哪

你接手一份老报价表，想给部分客户换个折扣。可以打开整张表，让每个公式都有机会被改；也可以锁住原表，在旁边加一张折扣表。计算报价时仍然要看原表，只是要改、要记录变化的格子少了。

微调要调整模型的权重，也就是 055 章说的那些数字。做全参微调，每个数字都得算梯度，训练时要留显存，结果还得写到磁盘。你想啊，如果只是让客服说话自然一点，有必要为了这条新规矩，把整栋房子的墙都砸了吗？

LoRA 试的是另一种办法：**用一个小补丁来学新任务**。把需要适配的原权重冻住，在旁边接上两块瘦矩阵。一起用时，相当于把两块瘦矩阵的乘积 B×A 加到原权重上；训练只更新这两块。

<Fig caption="冰川几乎全部冻结，只有水面上一小角在融化学习——LoRA 冻结原权重，只训旁边两块瘦矩阵。">

<img src="/images/056/056-f1.webp" alt="冻结冰川只有一角在融化" />

</Fig>

训练时，梯度告诉程序哪个数字往哪边调，能让答案更贴近训练样本。优化器是负责执行调整的算法，通常还会存一份或几份过去调整的记录。全参微调给每个可训练权重记这些账；LoRA 只给补丁里的可训练参数记账，不给冻住的原权重更新。

冻住不等于卸掉：算答案时还要用原权重，训练也得传递梯度，好让补丁知道自己该怎么改。省掉的是原权重对应的更新记录等开销，不是把底座从显存里拿走。

## 亲手验证：大矩阵的秘密藏在低维里

想把十列配色表压成两种底色加十份比例配方。只要每列本来就是用这两色调出来的，记录比例就够了。两块瘦矩阵也一样：B 存两列底稿，A 的每一列告诉你要把这两列各取多少，合成原表对应的一列。

两块瘦矩阵凭什么替我们省参数？先看个小例子。把两块瘦矩阵乘起来，手里就有了一张 10×10 的表，一共 100 个数字。先把原来两块收起来，再试着从这张表里把它们代表的信息找回来。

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

先看输出右边那一列，也就是最大误差：

1. r=2 时误差显示为 `0.0000`。表本来就是两块瘦矩阵乘出来的，这回用 40 个参数就还原了 100 个数字。
2. r=1 时只留一个方向，最大误差约 2.03。你可以把秩想成容量旋钮，这一格还不够。
3. r=3 多存了 20 个参数，误差却没再降。这个例子里，旋钮拧到 2 正好。

真实模型可没有一张现成的答案表让我们照着拆。LoRA 假设，像客服语气和行话这样的改动，也可以用低秩矩阵来近似。训练时不用拆原矩阵，而是学出两块能配合这个任务的瘦矩阵。

<Fig caption="大方块 = 两根细条相乘。LoRA 不学大方块，只学两根细条——这就是「低秩」的含义。">

<img src="/images/056/056-f2.webp" alt="大矩阵由两个细长矩阵相乘表示" />

</Fig>

<KeyPoint title="原模型不压缩，学的是一块低秩增量">刚才还原的是我们故意用两块瘦矩阵造出来的表。换成真实模型，原权重不用拆，也不用改；要学的是原权重旁边那一小块增量。补丁够不够用，要拿任务去测。</KeyPoint>

## 省了多少钱：从 1677 万到 13 万

想把一间店的整张价目表改掉，可以逐格填新价；如果每种商品的改价都能用少数几套折扣规则配出来，只记录这些规则和用量就能省下很多格。上面的十行十列表是在演示这种省法，下面把格数换成模型里一块实际大小的表。

刚才用的是 10×10。现在拿模型里一块 4096×4096 的权重算算：

```text
全参微调一块权重：16,777,216 参数
LoRA r=16 只训两块瘦矩阵：131,072 参数（占 0.78%）
```

全参要让这块表的每个位置都能调整，所以数的是 `4096×4096 = 16,777,216` 格。取秩 `r=16`，B 有 `4096×16` 格，A 有 `16×4096` 格，各是 `65,536` 格，相加得到 `131,072`。相乘之后的增量能与原表逐格相加，但训练的仍是这两张小表。

用小表的格数除以原表的格数，等于 `1/128`，约 `0.78%`。这只是单块权重的可训练参数之比：整机还要放原权重、前向计算的中间结果，以及补丁的更新记录。因此不能说省了一百二十八倍显存或训练时间。整机能不能在一张卡上跑，要看底座大小、序列长度和实际测得的显存。整套训练也不一定给每一层都接补丁。自己算预算时，先列出准备改哪些层，再按每层的行数和列数分别数格子并相加；评测时别忘了对照小补丁和大补丁能不能完成同一批任务。

<Fig caption="天平两端：全参微调的数据中心 vs LoRA 的一台笔记本——数量级的差距。">

<img src="/images/056/056-f4.webp" alt="全参微调与 LoRA 成本天平" />

</Fig>

## 意外的礼物：一个底座，多张卡带

想象桌上有台老游戏机：想换游戏，换卡带，不用搬一台新的来。LoRA 文件也能这样用。同一个底座，加载「客服」卡带就做客服，换成「翻译」卡带就做翻译。卡带文件可以比整份底座小得多，前提是应用已经把底座留在内存里，并支持按需切换。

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

比如工单 A 要润色客服回复，工单 B 要翻译。两次请求按用途选不同的适配器，模型读的底座还是同一份；在对应的层里，额外加上所选适配器算出来的增量。客服版本上线后要是退步，可以只把客服适配器换回旧版，不影响翻译那一套。

卡带也挑机器。训练时用的底座版本、插入层和矩阵大小都要对得上，换个同名的底座也不说明一定能用。若把增量直接加进原权重并存成一份合并模型，部署时不再需要按请求选这张卡；想方便地换回原状，就得保留未合并的底座和适配器。会不会合并，取决于你是常换任务，还是长期只跑这一套。准备发布时，把它依赖的底座版本和适用的任务一起记下，避免部署时光凭文件名猜该加载哪张卡。

## 学完这章，你能干什么

- 借刚才的矩阵实验说清低秩是什么意思。实验能验证这个例子，真实任务要另外测。
- 拿到权重的大小和 r，就能算要训多少参数。4096×4096 这一块在 r=16 时是 0.78%。
- 同一个底座要做几件事，可以考虑分开保存 LoRA 文件，像换卡带那样切换。
- 试真实任务时，可以从 r=8 开始。想想误差 2.03 那行，再决定要不要往上调。

## 动手试试（约 20 分钟）

像核对一张重新抄出的价目表，先看哪一格和原价差得最多。跑一遍，把眼睛放在误差那一列。等它不再下降了，再回头看多存了多少参数。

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

读脚本可以先找到 `B_true @ A_true`，那是原表，不是训练结果：

1. `B_true @ A_true` 用两块瘦矩阵造出一张满表，方便我们试试少存一些数行不行。
2. `np.linalg.svd` 像一面透视镜，能把表拆成按重要程度排好的方向。重构时只拿前 r 个，就能看出舍掉其他方向的代价。
3. r=1 的误差还很显眼；到了 r=2，r=3 和 r=5 再加的参数没有改善结果。给 LoRA 选 r 时也要问：多出来的参数到底有用吗？

**试一试**（改完重新跑，观察变化）：

1. 把 `np.random.seed(42)` 改成 7。表换了，但还是用秩最多为 2 的矩阵乘积造出来的。r=2 那行还会是零误差吗？
2. 把 `B_true` 和 `A_true` 一起改成 4 维——`B_true = np.random.randn(10, 4)`、`A_true = np.random.randn(4, 10)`（**两个必须同时改**：只改一个会让 `B_true @ A_true` 的中间维度对不上，直接报 `matmul` 维度不匹配）。再跑一遍，再把循环的列表补上 `r=4`，观察到哪一档才把误差降到接近零。
3. 把 r=1 和 r=2 的 `M_r` 各打印前 3 行，和原表放在一起看。r=1 究竟把哪些数改偏了？

<BoxHandsOn>

**试一试**：生成秩改到 4，留两个方向就不够了，留四个才能还原。到真实任务里，这个容量旋钮常设在 r=8～64；别把玩具矩阵里刚好够用的 2 当成通用设置。

</BoxHandsOn>

## 常见误区

<KeyPoint title="误区一：秩 r 越大效果一定越好">实验里 r=3 和 r=5 没让误差再降。参数多了还有可能**过拟合**：训练题背得熟，换道题却不会，[024 章](/02-模型是怎么想的/024-过拟合) 讲过这个问题。可以从 r=8 试起，用 044 章的评测集看看调大或调小有没有用。</KeyPoint>

<KeyPoint title="误区二：LoRA 学完就合并进原模型，卡带就丢了">合并（merge）可以省掉一次乘法。可如果还想在同一个底座上换卡带，或者单独回滚、升级某一套，就别急着合并。</KeyPoint>

<KeyPoint title="误区三：用 LoRA 给模型「灌」公司知识库">行话可以慢慢教，昨天改的公司制度却得让模型今天就查到。把那份制度写进权重，改一条就可能要重新训练；放在 RAG 的资料库里，换原文就行。</KeyPoint>

<KeyPoint title="误区四：LoRA 微调完不用评测直接上线">训练省钱，评测还是要做。把微调后、只用提示词、用 RAG 的版本都拿来做 044 章那套题。先看看 LoRA 赢在什么地方，再决定值不值得上。</KeyPoint>

## 本章小考

<Quiz n="1" q="LoRA 为什么敢把原权重全部冻结？">LoRA 假设任务需要的改动能由两块瘦矩阵来表示。小实验给了一个例子：r=2 时用 40% 的参数还原了整张表。</Quiz>

<Quiz n="2" q="实验里 r=1 误差 2.03、r=2 零误差、r=3 零误差，说明秩 r 是什么？">它像容量旋钮。r=1 没装下，r=2 足够，再拧也只多占地方，还可能过拟合。做真实任务时，可以从 r=8 试起，用同一套题比较。</Quiz>

<Quiz n="3" q="一块 4096×4096 的权重，LoRA r=16 要训多少参数、占多少？">两块合计 4096×16×2 = 131,072 个参数。除以原来的 16,777,216，大约是 0.78%。整个模型通常只训总参数的 0.1%～1%。</Quiz>

<Quiz n="4" q="「一个底座多张卡带」是什么意思？">客服、翻译、写诗各自有 LoRA 文件。要换任务时，用原来的底座加载几十 MB 的新卡带，不用重新载入一个完整模型。</Quiz>

<Quiz n="5" q="什么需求该用 LoRA、什么需求千万别用？">想让模型学会行话、稳定地输出某种格式，或者靠蒸馏给小模型省成本，可以试 LoRA。公司制度、产品资料更新得勤，放在 RAG 的资料库里更好换。</Quiz>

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

<KeyPoint title="先用小秩试一试">别急着把 r 往上加。它跟实验里的旋钮一样，得看多训的参数有没有帮模型在新题上答得更好。</KeyPoint>

---

靠提示词、资料和微调都能改变答法；要查数据库、执行代码，还得给模型接上工具。[057 · Agent与工具调用](/05-给模型知识和工具/057-Agent与工具调用)
