---
title: Prompt 四要素
description: 为什么同样的模型，别人问出来的答案就是比你好
---

# Prompt 四要素


<div class="chapter-meta">
<span>⏱ 约 20 分钟</span>
<span>🧱 必修</span>
<span>前置：<a href="/03-第一次动手/033-上下文窗口">033 上下文窗口</a></span>
<span>🧪 有代码</span>
</div>

<div class="box box-check">
<span class="box-title">✅ 30 秒判断：这章解决什么问题</span>

**同样的模型，别人用得比你好，差距几乎都在提问方式上。** 三个先说死的结论：

1. **模型不读心**——它不知道你是谁、要干什么、基于什么事实。四要素（角色/任务/上下文/约束）补齐四个「不知道」，缺一样它就得猜，一猜你就得返工。
2. **形容词没用，行为才有用**——「专业一点」「别废话」是期望不是指令，模型没有「努力程度」这个旋钮。
3. **没有评测集，一切优化都是玄学**——凭感觉调 prompt 等于蒙眼开车。

能答上来两个，直接跳 [041 结构化输出](/04-把模型用明白/041-结构化输出)。
</div>

## 🧠 生活类比

你雇了一个**能力极强但完全没有背景信息**的实习生。

他名校毕业、阅读量惊人、写作能力一流。但他今天第一天上班，**不知道你们公司做什么、不知道你老板是谁、不知道你上个月因为什么被骂过**。

现在你走过去说：

> "帮我写个方案。"

他会写出什么？大概率是一份**放在任何公司都能用、但放到你公司完全没用**的东西。

<Analogy scene="把 prompt 写成给实习生的任务交接单" limit="但它有一处对不上：实习生没背景时会谨慎、会来问你，而模型不会——它缺的不是「背景常识」（它读过全网），缺的是「你这次的私有上下文」。所以交接单里最值钱的部分，恰恰是那些只有你知道的事。">

给实习生派活，靠谱的做法是给一张**任务交接单**，上面至少四栏：

- **你是谁**（以什么身份做这件事）；
- **做什么**（具体动作 + 具体产出物）；
- **背景材料**（事实、原文、数据——尤其是只有你知道的那些）；
- **验收标准**（多长、什么格式、什么算做好了）。

对模型也一样。**你对人怎么说，就该怎么对它说**——这一章的所有技巧，说到底都是「如何做一个合格的甲方」。

</Analogy>

<Fig caption="左边是随口一句「帮我写个方案」，右边是四栏齐全的交接单。同一个能力极强的实习生（模型），产出天差地别——差距不在能力，在交接质量。">

<img src="/images/040/040-f1.webp" alt="左边一张皱巴巴的便签写着帮我写个方案，旁边实习生耸肩疑惑；右边实习生微笑着拿一张四栏交接单：角色、任务、上下文、约束" />

</Fig>

<div class="box box-analogy">
<span class="box-title">📌 一句话定义</span>

**Prompt 不是命令，是任务交接——把角色、任务、上下文、约束四栏交清楚，模型才不需要猜。**
</div>

## 📖 正式解释

### 四要素总览

<svg viewBox="0 0 740 360" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, sans-serif">
<rect x="0" y="0" width="740" height="360" fill="#FDFBF7"/>
<rect x="30" y="24" width="680" height="70" rx="12" fill="#eff6ff"/>
<circle cx="66" cy="59" r="17" fill="#3b82f6"/><text x="66" y="65" font-size="16" fill="#fff" text-anchor="middle" font-weight="700">①</text>
<text x="98" y="52" font-size="15" font-weight="700" fill="#1e40af">角色（Who）</text>
<text x="98" y="76" font-size="13" fill="#334155">"你是一位有 10 年经验的儿科医生"</text>
<text x="500" y="52" font-size="12.5" fill="#64748b">解决：该用什么</text>
<text x="500" y="76" font-size="12.5" fill="#64748b">立场和词汇</text>
<rect x="30" y="104" width="680" height="70" rx="12" fill="#f0fdf4"/>
<circle cx="66" cy="139" r="17" fill="#22c55e"/><text x="66" y="145" font-size="16" fill="#fff" text-anchor="middle" font-weight="700">②</text>
<text x="98" y="132" font-size="15" font-weight="700" fill="#166534">任务（What）</text>
<text x="98" y="156" font-size="13" fill="#334155">"把这份医学报告翻译成家长能懂的话"</text>
<text x="500" y="132" font-size="12.5" fill="#64748b">解决：你要它</text>
<text x="500" y="156" font-size="12.5" fill="#64748b">干什么</text>
<rect x="30" y="184" width="680" height="70" rx="12" fill="#fdf4ff"/>
<circle cx="66" cy="219" r="17" fill="#a855f7"/><text x="66" y="225" font-size="16" fill="#fff" text-anchor="middle" font-weight="700">③</text>
<text x="98" y="212" font-size="15" font-weight="700" fill="#7e22ce">上下文（Context）</text>
<text x="98" y="236" font-size="13" fill="#334155">"病历原文……家长是高中学历，最担心影响上学"</text>
<text x="500" y="212" font-size="12.5" fill="#64748b">解决：基于什么</text>
<text x="500" y="236" font-size="12.5" fill="#64748b">事实回答</text>
<rect x="30" y="264" width="680" height="70" rx="12" fill="#fff7ed"/>
<circle cx="66" cy="299" r="17" fill="#f97316"/><text x="66" y="305" font-size="16" fill="#fff" text-anchor="middle" font-weight="700">④</text>
<text x="98" y="292" font-size="15" font-weight="700" fill="#c2410c">约束（How）</text>
<text x="98" y="316" font-size="13" fill="#334155">"300 字内，不用术语，分三段：是什么、要不要紧、怎么办"</text>
<text x="500" y="292" font-size="12.5" fill="#64748b">解决：什么算</text>
<text x="500" y="316" font-size="12.5" fill="#64748b">做好了</text>
</svg>

四栏各接住模型的一个「不知道」。**四样缺一样，它就得靠猜；它一猜，你就得返工。**

<KeyPoint title="四样缺一样，它就得猜">判断某句 prompt 该不该写，标准不是「长不长」，是「删掉它模型会不会多一个要猜的地方」。会，就留；不会，就删。写得长 ≠ 效果好——500 字里 400 字是「我们是一家致力于……的科技公司」，那不是上下文，是干扰。</KeyPoint>

### 角色：要行为描述，不要头衔

「你是一位世界顶级专家」这类开头，在各种模型上被反复验证**效果微弱**。因为它只改变了模型的自我认知，没改变行为方式。真正起作用的是角色**背后的行为描述**：

| 泛泛的角色 | 具体的角色 + 行为约束 |
| --- | --- |
| "你是专家" | "你是给高中生讲物理的老师，每次解释必须用一个生活例子开头" |
| 只改变了自我认知 | 同时改变了词汇、结构、举例习惯、解释深度 |

<Fig caption="胸前的「顶级专家」徽章正在脱落——头衔改变不了行为。右边那张行为清单（用生活例子开头、不用术语、分三段）才是真正约束输出的东西。">

<img src="/images/040/040-f3.webp" alt="一个机器人胸前写着顶级专家的金色徽章正在脱落，旁边立着一张写着三条行为规则并打勾的卡片" />

</Fig>

<KeyPoint title="头衔是恭维，行为清单才是约束">「你是顶级专家」是一句恭维，模型不知道拿它怎么办。改成「你是 XX，你的回答习惯是 A、B、C」——每一项都是可执行的约束，模型每一条都有明确的动作可做。</KeyPoint>

### 上下文与约束：把形容词翻译成行为

约束是四要素里出错最多的地方。高频错误：用**形容词**提要求，模型不知道边界在哪。改法是给**可观测的行为**：

| 你想要的 | 别这么写 | 这么写 |
| --- | --- | --- |
| 更简洁 | "简短一点" | "不超过 100 字，只保留结论和一条依据" |
| 更专业 | "专业一点" | "使用行业标准术语，不要用比喻和口语" |
| 更有条理 | "有条理" | "用三级标题组织，每节不超过 3 段" |
| 别胡说 | "不要编造" | "只使用我提供的材料作答；材料里没有的，明确说'材料中未提及'" |
| 别客套 | "别废话" | "直接输出结果，不要开场白、不要总结、不要解释你做了什么" |

<KeyPoint title="形容词要翻译成可观测行为">「废话」对模型没有定义——它不知道你指的是「好的，我来帮您」还是「总结一下」。凡是形容词要求（简短/专业/有条理），都翻译成可检查的具体行为：字数、结构、禁用词、判断标准。**这是好 prompt 和坏 prompt 之间最大的差别。**</KeyPoint>

看一个完整可用的例子——会议记录整理：

````text
【角色】
你是一位严谨的技术文档编辑，擅长把口语化的内容改写成结构清晰的书面
文档。
你的习惯是：不添加原文没有的信息，遇到不确定的地方会标注出来。

【任务】
把下面这段会议记录整理成一份《技术方案评审纪要》。

【上下文】
会议记录：
"""
张三：这个接口响应太慢了，压测 500 并发直接超时。
李四：是数据库那边的问题吧，我看慢查询日志里有好几条 3 秒以上的。
王五：先加个缓存？还是先优化索引？
张三：索引先看看，缓存以后再说吧。
李四：那我这周把索引梳理一下，周五之前给结论。
王五：行，那前端这边先做降级方案，接口挂了显示兜底文案。
"""

【约束】
- 输出 Markdown，包含三个小节：议题、结论、待办
- 待办用表格，列：事项 | 负责人 | 截止时间 | 状态
- 只使用记录里出现的信息，记录里没提到的负责人/时间写"未指定"
- 不要添加任何总结性评论或建议
````

输出会是标准的三节纪要（议题/结论/待办表格），这个例子的价值在三条约束上：

<KeyPoint title="「未指定」两个字掐死了编造">「记录里没提到的写未指定」直接堵住模型最爱犯的毛病——自动补全不存在的信息。「不要添加总结性评论」掐死「综上所述，这次会议很成功」这类废话。给出完整原文（而不是「关于接口性能的会议记录」这种概括）保住了细节。**这三条约束，比任何「请认真回答」的恳求都有效。**</KeyPoint>

### 风格说不清的要求：给例子

有一类要求，规则怎么说都说不明白。比如你要新人做一份「大气一点」的 PPT——他做不出来，因为「大气」对他没有操作性；你给他看三份**你觉得大气**的历史 PPT，说「就这个感觉」——他立刻就懂了。

对模型也一样：**规则传达的是逻辑，例子传达的是品味。** 输出格式特殊、有风格腔调、边界情况多的时候，与其绞尽脑汁写规则，不如直接给两三个例子（few-shot）。展开技法在 [043 Few-shot与思维链](/04-把模型用明白/043-few-shot与思维链)，这里先记住选择标准：

<Fig caption="岔路口的两块路牌：任务逻辑简单、只是措辞难，走「讲规则」；格式特殊、有风格要求、边界情况多，走「给例子」。">

<img src="/images/040/040-f4.webp" alt="岔路口两块路牌：左边讲规则配规则书图标，右边给例子配三张示例卡图标，小机器人站在路口头顶天平思考" />

</Fig>

<KeyPoint title="规则传达逻辑，例子传达品味">措辞类要求（简洁、专业）用规则；品味类要求（腔调、格式感、分类边界）用例子。判断方法很简单：这个要求你能写成可检查的清单吗？能，写规则；不能，找两三个好例子给它看。</KeyPoint>

### 调试循环：改 prompt 的正确姿势

prompt 几乎不可能一次写对。正确的做法是把它当成一个**有纪律的实验循环**：

<svg viewBox="0 0 740 380" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, sans-serif">
<rect x="0" y="0" width="740" height="380" fill="#FDFBF7"/>
<defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L7 3 L0 6 Z" fill="#94a3b8"/></marker></defs>
<rect x="150" y="20" width="440" height="52" rx="12" fill="#eff6ff"/>
<text x="370" y="52" font-size="14" font-weight="700" fill="#1e40af" text-anchor="middle">① 写第一版 prompt（四要素填齐）</text>
<line x1="370" y1="72" x2="370" y2="94" stroke="#94a3b8" stroke-width="2" marker-end="url(#ar)"/>
<rect x="150" y="96" width="440" height="52" rx="12" fill="#f0fdf4"/>
<text x="370" y="128" font-size="14" font-weight="700" fill="#166534" text-anchor="middle">② 跑 20 条测试输入</text>
<line x1="370" y1="148" x2="370" y2="170" stroke="#94a3b8" stroke-width="2" marker-end="url(#ar)"/>
<rect x="150" y="172" width="440" height="52" rx="12" fill="#fef2f2"/>
<text x="370" y="204" font-size="14" font-weight="700" fill="#991b1b" text-anchor="middle">③ 把失败的挑出来（比如 5 条）</text>
<line x1="370" y1="224" x2="370" y2="246" stroke="#94a3b8" stroke-width="2" marker-end="url(#ar)"/>
<rect x="150" y="248" width="440" height="96" rx="12" fill="#fff7ed"/>
<text x="370" y="274" font-size="14" font-weight="700" fill="#c2410c" text-anchor="middle">④ 给失败分类（原因不同，药方完全不同）</text>
<text x="200" y="300" font-size="12.5" fill="#334155">没理解任务 → 改描述</text>
<text x="200" y="322" font-size="12.5" fill="#334155">缺信息 → 补上下文</text>
<text x="430" y="300" font-size="12.5" fill="#334155">格式乱 → 加约束或示例</text>
<text x="430" y="322" font-size="12.5" fill="#334155">能力不够 → 换模型</text>
<line x1="370" y1="344" x2="370" y2="356" stroke="#94a3b8" stroke-width="2"/>
<path d="M370 356 L120 356 L120 122 L148 122" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#ar)"/>
<text x="128" y="248" font-size="13" fill="#64748b" transform="rotate(-90 128 248)" text-anchor="middle">⑤ 改一处，回到 ②（直到不再提升）</text>
<rect x="602" y="248" width="126" height="96" rx="12" fill="#fef3c7"/>
<text x="665" y="286" font-size="13" font-weight="700" fill="#92400e" text-anchor="middle">纪律：一次</text>
<text x="665" y="310" font-size="13" font-weight="700" fill="#92400e" text-anchor="middle">只改一处</text>
</svg>

<KeyPoint title="每次只改一处">同时改三处然后效果变好了——你根本不知道是哪一处起的作用，下次遇到新场景你还是不会调。**一次一个变量，这是所有实验科学的底层规矩**，调 prompt 没有特权。</KeyPoint>

## 🧭 能干什么

四要素是后面一切高阶技巧的地基：

- **[042 系统提示与角色](/04-把模型用明白/042-系统提示与角色)**：把「角色」栏固化到系统提示里，产品级地管住模型的立场和底线；
- **[043 Few-shot与思维链](/04-把模型用明白/043-few-shot与思维链)**：约束栏的进阶——用示例（few-shot）和「一步步想」（思维链）表达规则说不清的要求；
- **[044 Prompt评测](/04-把模型用明白/044-Prompt评测)**：调试循环的工业化——把「跑 20 条」变成自动回归测试；
- **[045 API工程](/04-把模型用明白/045-API工程)**：把整套 prompt 当资产管理起来（版本、模板、监控）。

## ✍️ 动手 20 分钟

同一需求三个版本，亲眼对比差距。跑完你会看到：**信息量决定下限，约束决定上限。**

<Fig caption="三张任务卡对应三种产出：一句话产出灰蒙蒙的通用文档；加任务产出说明书；四要素齐全才有带画面、能上架的文案。差距不在模型能力，在任务卡。">

<img src="/images/040/040-f2.webp" alt="三列对比：一句话小卡片对应灰色无趣文档，加任务中等卡片对应说明书式文档，四要素大卡片对应带闪光点的精美文档" />

</Fig>

```python
# prompt_ab_test.py —— 同一需求，三个版本对比
import os, requests

URL = os.environ.get("U")   # 你的接口地址
KEY = os.environ.get("K")   # 你的 key

def chat(prompt):
    r = requests.post(f"{URL}/chat/completions",
        json={"model": "gpt-5.4-mini",
              "messages": [{"role": "user", "content": prompt}],
              "temperature": 0.7},
        headers={"Authorization": f"Bearer {KEY}"}, timeout=120)
    r.raise_for_status()
    return r.json()["choices"][0]["message"]["content"].strip()

v1 = "写个产品介绍。"

v2 = "写一个智能手环的产品介绍，200 字左右，突出续航能力。"

v3 = """你是一位擅长写消费电子文案的资深文案，
习惯用具体场景切入，不写空洞形容词。

为一个面向 25-35 岁都市白领的智能手环写电商详情页主文案。

产品卖点：
- 一次充电用 14 天
- 睡眠监测，早上给出睡眠评分
- 50 米防水，可游泳佩戴
- 售价 399 元

要求：
- 300 字以内
- 开头用一个具体的生活场景切入，
  不要用"在当今快节奏的生活中"这种开头
- 不要出现"极致""赋能""生态""闭环"这类词
- 最后一句是行动号召
"""

for name, p in [("v1 一句话", v1), ("v2 加任务", v2), ("v3 四要素", v3)]:
    print(f"\n{'=' * 20}\n【{name}】\n{'=' * 20}")
    print(chat(p))
```

**真实输出**（2026-12 实测，gpt-5.4-mini，温度 0.7；你的输出字句一定不同，看结构）：

```text
====================
【v1 一句话】
====================
可以。请告诉我以下信息，我就能帮你写一版合适的产品介绍：

- **产品名称和类型**
- **主要功能或特点**
- **适用人群**
- **核心优势**（比如价格、材质、效果、使用体验）
- **使用场景**
- **发布平台或风格**（如电商详情页、宣传海报、朋友圈；专业、简洁、
活泼等）

也可以直接把产品资料发给我，我来整理成文案。

====================
【v2 加任务】
====================
这款智能手环专为忙碌的日常生活设计，轻巧贴合手腕，运动、通勤或休息
时都能舒适佩戴。它支持心率监测、睡眠分析、步数统计与多种运动模式，
帮助你随时了解身体状态，让健康管理更简单。

续航表现尤其出色：一次充电即可满足多日使用需求，减少频繁充电的麻烦。
出差旅行时，无须总惦记电量；日常佩戴也能持续记录健康与运动数据。
搭配便捷的磁吸充电设计，电量补充轻松省心。

简洁外观、实用功能与持久续航兼备，让这款手环成为陪伴你保持活力、养
成健康习惯的贴心伙伴。

====================
【v3 四要素】
====================
早上 7:10，闹钟响了，你看一眼手环上的睡眠评分，知道昨晚睡得怎么样，
再决定今天是晨跑，还是多留十分钟给自己。

出差、通勤、加班，不必总惦记充电：一次充电可用 14 天。洗澡、游泳也
不用摘，50 米防水，陪你从泳池到日常。

睡眠状况有记录，早晨安排有依据。售价 399 元，现在就把它戴上，开始
更从容地过每一天。
```

从这三段能读出三层东西：

1. **v1 连文案都没写——它反问你要信息了**。这次实测它没有硬编，而是回了一张「需求清单」。这恰恰证明任务没交接清楚：连模型都要停下来反问，你的自动化流程等到的就不是文案，是一次澄清往返；
2. **v2 信息够了但没有风格**，所以它按最安全的写法——「这款智能手环集……」的说明书体；
3. **v3 的每句约束都在消除一种失败可能**：禁套话开头、禁行业黑话、强制场景画面——于是有了「早上 7:10，闹钟响了，你看一眼手环上的睡眠评分」。

<KeyPoint title="别赌模型的自律，给硬约束">上面这次实测，v3 很自律——所有数字（14 天、50 米、399 元）都能对回卖点清单，一个没编。但这是温度 0.7 的单次样本：换个模型、换一轮生成、换一版措辞，它随时会为了「画面感」补上卖点清单里不存在的细节（另一轮实测里它编过「6 小时 42 分睡眠」）。**创意任务容忍润色；事实任务必须像前面的会议纪要例子那样给「材料里没有的写未指定」这种硬约束——防线永远是约束，不是运气。**</KeyPoint>

<Anim caption="三个版本的产出动画对比：v1 空洞模板、v2 说明书体、v3 场景化文案。注意看 v3 是怎么被四条约束「逼」出来的。">

<svg viewBox="0 0 740 300" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, sans-serif">
<rect x="0" y="0" width="740" height="300" fill="#FDFBF7"/>
<g><animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.30;0.34;0.96;1" dur="12s" repeatCount="indefinite"/>
<text x="40" y="60" font-size="13" font-weight="700" fill="#6b7280">v1「写个产品介绍。」</text>
<rect x="40" y="80" width="420" height="130" rx="10" fill="#fafbfc" stroke="#e5e7eb" stroke-width="2"/>
<text x="60" y="110" font-size="12.5" fill="#9ca3af">可以。请告诉我以下信息，我就能帮你写一版</text>
<text x="60" y="132" font-size="12.5" fill="#9ca3af">合适的产品介绍：产品名称和类型、主要功能、</text>
<text x="60" y="154" font-size="12.5" fill="#9ca3af">适用人群、使用场景、发布平台或风格……</text>
<rect x="500" y="110" width="220" height="70" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/>
<text x="610" y="140" font-size="12.5" font-weight="700" fill="#dc2626" text-anchor="middle">反问你要信息 📝</text>
<text x="610" y="162" font-size="12" fill="#7f1d1d" text-anchor="middle">你要的是文案，它给的是表单</text>
</g>
<g opacity="0"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.34;0.36;0.62;0.66;1" dur="12s" repeatCount="indefinite"/>
<text x="40" y="60" font-size="13" font-weight="700" fill="#6b7280">v2「……200 字左右，突出续航能力。」</text>
<rect x="40" y="80" width="420" height="130" rx="10" fill="#fafbfc" stroke="#e5e7eb" stroke-width="2"/>
<text x="60" y="110" font-size="12.5" fill="#64748b">这款智能手环采用低功耗芯片与智能省电算法，</text>
<text x="60" y="132" font-size="12.5" fill="#64748b">一次充电可实现长达 14 天的续航表现，</text>
<text x="60" y="154" font-size="12.5" fill="#64748b">让您告别频繁充电的烦恼……</text>
<rect x="500" y="110" width="220" height="70" rx="10" fill="#fff7ed" stroke="#f97316" stroke-width="2"/>
<text x="610" y="140" font-size="12.5" font-weight="700" fill="#c2410c" text-anchor="middle">说明书体 📖</text>
<text x="610" y="162" font-size="12" fill="#7c2d12" text-anchor="middle">能用了，但没有打动人的点</text>
</g>
<g opacity="0"><animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.66;0.68;1" dur="12s" repeatCount="indefinite"/>
<text x="40" y="60" font-size="13" font-weight="700" fill="#6b7280">v3 四要素齐全（角色+任务+卖点+四条约束）</text>
<rect x="40" y="80" width="420" height="130" rx="10" fill="#fafbfc" stroke="#16a34a" stroke-width="2"/>
<text x="60" y="110" font-size="12.5" fill="#1f2937">早上 7:10，闹钟响了，你看一眼手环上的</text>
<text x="60" y="132" font-size="12.5" fill="#1f2937">睡眠评分……一次充电可用 14 天，50 米防水。</text>
<text x="60" y="154" font-size="12.5" fill="#1f2937">售价 399 元，现在就把它戴上。</text>
<rect x="500" y="110" width="220" height="70" rx="10" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/>
<text x="610" y="140" font-size="12.5" font-weight="700" fill="#16a34a" text-anchor="middle">有画面、有节奏 ✨</text>
<text x="610" y="162" font-size="12" fill="#14532d" text-anchor="middle">改两个字就能上架</text>
</g>
<rect x="20" y="230" width="700" height="30" rx="8" fill="#fef3c7"/>
<text x="370" y="250" font-size="13" font-weight="700" fill="#92400e" text-anchor="middle">信息量决定下限，约束决定上限。</text>
<text x="370" y="286" font-size="12" fill="#9ca3af" text-anchor="middle">gpt-5.4-mini，温度 0.7，2026-12 实测；本次 v3 未编造数字，但润色编造风险见正文 KeyPoint</text>
</svg>

</Anim>

<div class="box box-hands-on">
<span class="box-title">🧪 试一试（每条 2 分钟）</span>

1. 把 v3 的四条约束删掉重跑 3 次——数数「在当今快节奏的生活中」「赋能」「极致」回来了几次；
2. 给 v1 只加角色（「你是资深文案」）不加其他——看它有没有变好（预期：变化很小，想想为什么）；
3. 把 v3 的温度改成 0.3 再跑——对比同一 prompt 在不同温度下的稳定性（呼应 [032 采样参数](/03-第一次动手/032-采样参数)）。
</div>

## ⚠️ 常见误区

<KeyPoint title="误区一：以为 prompt 越长越好">长度不是目标，**信息密度**才是。判断标准：这句话删掉之后，输出质量会下降吗？一段 prompt 里有一半是「请你务必认真仔细地思考，这对我非常重要」——那是在自我安慰，不是在写 prompt。</KeyPoint>

<KeyPoint title="误区二：把「请务必」当强化手段">模型不会因为你说「非常重要」就更努力——**它没有「努力程度」这个旋钮**。有效的是改变约束的明确性：「请务必准确」是期望；「材料里没有的，直接回答未提及」是可执行的分支逻辑。</KeyPoint>

<KeyPoint title="误区三：以为 prompt 能突破能力上限">再好的 prompt 也不能让一个不会做数学的模型学会做数学。**prompt 优化的是信息传递效率，不是能力上限。** 优化到极致还是不行，就该换模型、加工具（计算器、检索）或者微调——别在 prompt 上无限投入，这是很多人浪费几个月的地方。</KeyPoint>

<KeyPoint title="误区四：没有评测集就开始调">「我觉得这个版本更好」——凭感觉调 prompt 等于蒙眼开车。今天改好了 A 场景，明天 B 场景挂了你也不知道。最低要求：20 条真实输入 + 认可的判定标准，每次改完跑一遍看通过率。这就是 [044 Prompt评测](/04-把模型用明白/044-Prompt评测) 的全部内容——**没有它，前面所有技巧都是玄学。**</KeyPoint>

## 🎯 自测 5 题

<Quiz n="1" q="四要素分别是什么？各自解决模型的哪个「不知道」？">

**角色**（不知道该用什么立场/词汇）、**任务**（不知道要干什么）、**上下文**（不知道基于什么事实）、**约束**（不知道什么算做好了）。缺一样它就得猜，一猜你就得返工。

</Quiz>

<Quiz n="2" q="把「回答要专业」翻译成一个可执行的约束，你会怎么写？">

例如："使用行业标准术语，不使用比喻、口语和感叹号；每个结论后面附一条依据；不确定的信息标注'待确认'。" 关键是**把形容词换成可观测的行为特征**——模型能执行动作，执行不了期望。

</Quiz>

<Quiz n="3" q="什么时候该用 few-shot 给例子，而不是继续加规则描述？">

四种情况：① 输出格式很特殊，文字描述比举例还啰嗦；② 有风格/品味要求，规则说不清；③ 边界情况多，需要示范「这种算、那种不算」；④ 已经讲了三遍规则还是不稳定。**规则传达逻辑，例子传达品味**——就像教新人做 PPT，说「大气一点」没用，给他看三份你觉得大气的立刻就懂。

</Quiz>

<Quiz n="4" q="为什么「你是一位世界顶级专家」这种开头效果有限？">

它只改变模型的**自我认知**，不改变**行为方式**。有效的角色设定要带具体行为描述（「你的回答习惯是……」），从词汇、结构、举例习惯多个维度约束输出。头衔是恭维，行为清单才是约束。

</Quiz>

<Quiz n="5" q="prompt 在 100 条测试数据上通过率 78%，想提到 95%，第一步做什么？">

**先把 22 条失败的拿出来分类**：没理解任务 / 缺信息 / 格式乱 / 能力不够。四类原因对应完全不同的药方（改描述、补上下文、加约束或示例、换模型加工具）。不分类就瞎改，通过率只会在 78% 上下随机波动——这也是为什么调试循环里「分类」那一步是核心。

</Quiz>

## 📌 本章小结

<Fig caption="三句话带走这一章。">

<svg viewBox="0 0 740 260" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, sans-serif">
<rect x="0" y="0" width="740" height="260" fill="#FDFBF7"/>
<rect x="26" y="40" width="216" height="150" rx="12" fill="#eff6ff"/>
<rect x="41" y="58" width="30" height="30" rx="8" fill="#3b82f6"/>
<text x="56" y="79" font-size="15" fill="#fff" text-anchor="middle" font-weight="700">1</text>
<text x="82" y="79" font-size="15" font-weight="700" fill="#1e40af">写 prompt 的本质</text>
<text x="44" y="112" font-size="12.5" fill="#1f2937">任务交接，不是命令</text>
<text x="44" y="134" font-size="12.5" fill="#1f2937">四栏交清楚：角色/任务/</text>
<text x="44" y="156" font-size="12.5" fill="#1f2937">上下文/约束</text>
<rect x="262" y="40" width="216" height="150" rx="12" fill="#f0fdf4"/>
<rect x="277" y="58" width="30" height="30" rx="8" fill="#22c55e"/>
<text x="292" y="79" font-size="15" fill="#fff" text-anchor="middle" font-weight="700">2</text>
<text x="318" y="79" font-size="15" font-weight="700" fill="#166534">怎么写有效</text>
<text x="280" y="112" font-size="12.5" fill="#1f2937">形容词 → 可观测行为</text>
<text x="280" y="134" font-size="12.5" fill="#1f2937">头衔 → 行为清单</text>
<text x="280" y="156" font-size="12.5" fill="#1f2937">风格说不清 → 给例子</text>
<rect x="498" y="40" width="216" height="150" rx="12" fill="#fef2f2"/>
<rect x="513" y="58" width="30" height="30" rx="8" fill="#ef4444"/>
<text x="528" y="79" font-size="15" fill="#fff" text-anchor="middle" font-weight="700">3</text>
<text x="554" y="79" font-size="15" font-weight="700" fill="#991b1b">别忘了</text>
<text x="516" y="112" font-size="12.5" fill="#1f2937">每次只改一处</text>
<text x="516" y="134" font-size="12.5" fill="#1f2937">没有评测集 = 玄学</text>
<text x="516" y="156" font-size="12.5" fill="#1f2937">prompt 突破不了能力上限</text>
<rect x="26" y="206" width="688" height="40" rx="10" fill="#fef3c7"/>
<text x="370" y="231" font-size="14" font-weight="700" fill="#92400e" text-anchor="middle">对模型提要求之前，先问自己：换成人，我能听懂吗？</text>
</svg>

</Fig>

<KeyPoint title="最后一句">下次写完 prompt，先做一件事——**把它读给一个真人同事听，如果他也要反问「哪个方案？给谁写的？多长？」，那模型也一样想问**。</KeyPoint>

---

**下一章** → [041 结构化输出](/04-把模型用明白/041-结构化输出)：四要素解决「说什么」，下一章解决「怎么让回答直接进代码」——让模型稳定吐出程序能解析的 JSON。
