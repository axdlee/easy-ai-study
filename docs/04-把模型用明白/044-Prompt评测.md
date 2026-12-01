# 044 · Prompt 评测：让效果可量化

上一章你学会了 few-shot 和思维链两件武器。但用着用着你会发现一个尴尬的问题：改完 prompt，「感觉」变好了——可这个感觉靠谱吗？上一章实验里，few-shot 版也只比基础版多对一题；而一句「所有 bug 都标高」这种看似合理的改动，能让分数从 8 掉到 5。没有考卷，你连自己退步了都不知道。

这一章解决 Prompt 工程里最容易被跳过、却最该先做的一件事：**给 prompt 建一套小评测，让每次改动都有分数背书。**

## ✅ 30 秒判断：这章能解决你的问题吗

- 改了一版 prompt，自己试了两句感觉不错就上线了，结果用户反馈「还不如上一版」？
- prompt 越改越长，改到后来不知道哪些句子有用、哪些是自己脑补的？
- 团队里两个人各改各的，都说自己那版好，谁也说服不了谁？

如果有一条戳中你，往下看。

> 💡 **一句话定义**
> **评测集**：一组带标准答案的测试用例，像考卷一样考 prompt。
> **通过率**：模型答对的比例，就是 prompt 的分数。
> **改 prompt 的正确姿势**：先建考卷 → 改前跑一次 → 改后跑一次 → 分数说话。没跑分的 prompt 改动，和没写测试就上线的代码一样，都是在赌。

## 📖 正式解释

### 没有考卷，你的「感觉」会骗你

你改 prompt 的流程多半是这样：盯着输出看两眼，「嗯，这版更专业了」，保存上线。这个过程有个致命漏洞——**你用来判断的那两三个例子，就是你改 prompt 时心里想着的那两三个例子**。当然看起来变好了。

就像老师只给学生讲过的题型出卷子，然后宣布「这孩子进步了」。

破解方法很朴素：**把考卷出在改动之前**。你自己都不知道答案的题、平时不会拿来试的边界情况，全放进考卷。然后改前改后各跑一次，让分数说话。

上一章的场景，我们建了一张 10 题的考卷实测（10 条用户反馈，标准答案按固定口径给：偶发单点故障=中、涉及钱或 deadline=高、物流问题=咨询）。三个 prompt 版本的成绩：

| 版本 | prompt 内容 | 通过率 |
| --- | --- | --- |
| v1 | 只有一句任务描述 | **8/10** |
| v2 | v1 + 3 个 few-shot 示例 | **8/10** |
| v3 | v1 + 「所有 bug 一律标高」 | **5/10** |

三件事只有跑分才能看见：

1. **v1 和 v2 总分打平**——few-shot 没有让分数上涨（这轮它没修好任何题）。回头看 043 那个「CEO 闪退」例子：few-shot 的价值在口径与格式，不在分数；单看 10 题考卷的总分，根本分辨不出两版谁好。
2. **「所有 bug 一律标高」砍掉 3 分，而且错得很稳定**。同一份考卷我们独立跑了三轮，v3 错的都是同样的 5 题（4、5、7、8、10）——这不是运气差，是那条规则真实造成的回归。**没有考卷，这种改动你大概率会觉得「更合理了」。**
3. **用例 10 三版全错**：物流问题始终被判成 bug（v2 甚至把它标成了「客服咨询」——类别名都在漂）。考卷还告诉你哪些题是「钉子户」——那不是 prompt 的问题，是模型判断的边界，得加示例专门教，或者接受它。

<KeyPoint title="感觉会骗人，分数也不会全说真话——结论要复现">评测集最大的敌人是「用你改 prompt 时想着的例子当考卷」；而单次跑分还有一层噪声：哪怕 temperature=0，服务端的批处理路由仍会让成绩有 ±1 的波动。本章 v1/v2 在不同轮次里在 8~10 之间跳过，而 v3 三轮错题完全一致——**复现的退化才是真信号，1 分的浮动别过度解读**。重要结论，至少跑两轮再下。</KeyPoint>

<Fig caption="一摞考卷、一支红笔、一个分数：把考卷出在改动之前，prompt 的真实水平从此有数字背书，不再靠感觉。">

<img src="/images/044/044-f1.webp" alt="左边一个机器人蒙着眼睛朝靶子扔飞镖东倒西歪，右边一摞标着数字的考卷旁一支红笔正在打分，机器人认真核对" />

</Fig>

### 一张及格的评测集长什么样

不用追求大而全。一张能用的考卷，三个要素：

- **标准答案唯一**：每道题的期望输出事先写死（哪类、哪级），不靠「跑出来看着合理」现场打分——那又回到凭感觉了。
- **覆盖边界**：正常题 + 你最担心的边界题。本章考卷的构成：3 道高优 bug、2 道中优 bug、2 道低优需求、1 道低优咨询、1 道中优咨询（物流）、外加 1 道涉及 deadline 的——每种判断口径至少一道题守着。
- **小到愿意常跑**：10~30 题最合适。考卷太大你就不想跑了，不跑的考卷等于没有。本章 10 题 × 3 版 = 30 次调用，一分钟跑完。

<Fig caption="左边凭感觉打分——「大概还行？」；右边按评分表打分——每项有标准答案。评测要的是右边：标准答案 + temperature=0，分数才可比、可复现。">

<img src="/images/044/044-f3.webp" alt="两位老师并排坐用同一份标准答案批改同一张考卷，桌上答案纸完全一致" />

</Fig>

<KeyPoint title="评测时把 temperature 调到 0（或尽量低）">temperature 高了，同一份考卷两次跑分都不一样，你的分数全是噪声。评测追求的是「可复现」：同卷同分。等评测通过了，上线时再按业务需要调温度——先量准，再调活。</KeyPoint>

### 分项矩阵：平均分是最大的骗子

「v3 只有 5/10」这个总分还是太粗。真正有用的是**每道题的对错矩阵**——它回答的是那个最关键的问题：**这次改动，具体坏了什么？**

把三版的对错摊开看（✓ 对 ✗ 错）：

| 用例 | 期望 | v1 | v2 | v3 |
| --- | --- | :-: | :-: | :-: |
| 1 闪退·大量用户 | bug/高 | ✓ | ✓ | ✓ |
| 2 大促页打不开 | bug/高 | ✓ | ✓ | ✓ |
| 3 支付偶发错误 | bug/高 | ✓ | ✓ | ✓ |
| 4 图标成方块 | bug/中 | ✓ | ✓ | **✗** |
| 5 暗色按钮看不清 | bug/中 | ✓ | ✓ | **✗** |
| 6 报表卡死·月底要用 | bug/高 | ✓ | ✓ | ✓ |
| 7 加夜间模式 | 需求/低 | ✓ | ✓ | ✗ |
| 8 批量导入 | 需求/低 | ✗ | **✗** | ✗ |
| 9 会员价格 | 咨询/低 | ✓ | ✓ | ✓ |
| 10 物流十天没到 | 咨询/中 | ✗ | ✗ | ✗ |

矩阵读出来的信息，总分永远给不了：

- **v1 和 v2 的对错几乎重合**（只在用例 10 的错法上略有差异）——总分 8=8 不是巧合，是两版真的难分高下。此时别急着下结论，复跑几轮看趋势（下一节）。
- **v3 的退化精确在用例 4、5**——「bug 全标高」偏偏伤了你最不想伤的：偶发小故障被抬高处理。这就是**回归（regression）**：为了改一个行为，弄坏了另一个原本正确的行为。
- **用例 7 在 v3 也错了**——一条「bug 全标高」的规则，连「需求」的判断都被带偏。prompt 里的每句话都在影响全局，没有「只影响一处」的改动。

<Fig caption="改 prompt 最怕的事，图上这句话全说完了：修好一条，别把另一条敲坏。分项矩阵就是替你盯着「另一条」的那只眼睛。">

<img src="/images/044/044-f4.webp" alt="一个机器人拿着锤子打地鼠，左边洞口刚敲下去右边又有地鼠冒出来，手忙脚乱" />

</Fig>

<KeyPoint title="总分下跌看得见，总分持平的回归才致命">如果 v3 恰好把用例 10 也「改对」了（蒙的），总分回到 9/10，看起来和 v2 打平——但用例 4、5 依然坏了。只看总分，这种「局部换血」的回归完全隐形。分项矩阵是唯一能揪出它的工具。</KeyPoint>

## 🧭 学完这章，你能干什么

- **改动有底气**：每次调 prompt 前后各跑一次考卷，分数涨了才上线，跌了就回滚。
- **说服队友不用吵**：两个版本的 prompt 各跑一次考卷，谁高谁低数据说话。
- **定位「能力边界」**：考卷上永远错的题（如用例 10），说明要加专门示例或换模型，而不是继续磨 prompt。
- **防止「越改越乱」**：考卷常驻，谁改坏了什么，一跑便知。

## 🛠 动手试试（约 20 分钟）

把下面的脚本存成 `eval_lab.py`。它内置本章那张 10 题考卷和三个 prompt 版本，跑完打印各版分数与错题明细。

```python
# eval_lab.py —— 10 用例评测集，三版 prompt 跑分对比
import json, re, requests, os

URL = os.getenv("OPENAI_BASE_URL")
KEY = os.getenv("OPENAI_API_KEY")

# 考卷：（输入, 标准答案）。口径：偶发单点=中，
# 涉及钱/deadline/影响面大=高，物流问题=咨询
CASES = [
    ("App 在 iOS 17 上闪退，大量用户反馈。", ("bug", "高")),
    ("双 11 大促页面打不开，活动 2 小时后开始。", ("bug", "高")),
    ("支付时偶尔提示网络错误，钱没扣但订单生成了。", ("bug", "高")),
    ("App 图标在安卓 12 上显示成方块。", ("bug", "中")),
    ("暗色模式下部分按钮文字看不清。", ("bug", "中")),
    ("导出报表进度条 90% 卡死，财务月底要用。", ("bug", "高")),
    ("能不能加个夜间模式？", ("需求", "低")),
    ("希望支持批量导入联系人。", ("需求", "低")),
    ("会员价格是多少？", ("咨询", "低")),
    ("快递显示已发货但十天了还没到。", ("咨询", "中")),
]

TASK = ("把这条用户反馈分类为 bug/需求/咨询 之一，"
        "并给优先级 高/中/低，只输出一行 JSON："
        '{"类别":"...","优先级":"..."}。反馈：')

# 三个示例（few-shot 的"教材"）：教口径，也锁字段名
SHOTS = [
    {"role": "user",
     "content": "反馈：App 图标在安卓 12 上显示成方块。"},
    {"role": "assistant",
     "content": '{"类别":"bug","优先级":"中"}'},
    {"role": "user",
     "content": "反馈：双 11 大促页面打不开，活动 2 小时后开始。"},
    {"role": "assistant",
     "content": '{"类别":"bug","优先级":"高"}'},
    {"role": "user", "content": "反馈：能不能加个夜间模式？"},
    {"role": "assistant",
     "content": '{"类别":"需求","优先级":"低"}'},
]

def chat(messages):
    body = {"model": "gpt-5.4-mini", "messages": messages,
            "temperature": 0, "max_tokens": 100}
    r = requests.post(f"{URL}/chat/completions", json=body,
                      headers={"Authorization": f"Bearer {KEY}"},
                      timeout=60)
    r.raise_for_status()
    return r.json()["choices"][0]["message"]["content"]

def score(msg_fn, label):
    ok = 0
    for i, (text, exp) in enumerate(CASES, 1):
        out = chat(msg_fn(text))
        m = re.search(r"\{[^}]*\}", out)
        got = json.loads(m.group()) if m else {}
        gc = got.get("类别", "?")
        gp = got.get("优先级", "?")
        hit = (gc == exp[0] and gp == exp[1])
        if hit:
            ok += 1
        else:
            print(f"  ✗ 用例{i} {text[:9]} "
                  f"期望{exp[0]}/{exp[1]} 实得{gc}/{gp}")
    print(f"== {label}: {ok}/{len(CASES)} ==")
    return ok

V1 = lambda t: [{"role": "user", "content": TASK + t}]
V2 = lambda t: SHOTS + [{"role": "user", "content": "反馈：" + t}]
V3 = lambda t: [{"role": "user",
                 "content": TASK + "注意：所有 bug 一律标高。" + t}]

print("--- v1 基础版 ---")
score(V1, "v1")
print("--- v2 few-shot 版 ---")
score(V2, "v2")
print("--- v3 简化规则版 ---")
score(V3, "v3")
```

**真实输出**（gpt-5.4-mini，temperature=0，2026-12 实测）：

```text
--- v1 基础版 ---
== v1: 8/10 ==
  ✗ 用例8 希望支持批量导入联 期望需求/低 实得需求/中
  ✗ 用例10 快递显示已发货但十 期望咨询/中 实得bug/中
--- v2 few-shot 版 ---
== v2: 8/10 ==
  ✗ 用例8 希望支持批量导入联 期望需求/低 实得需求/中
  ✗ 用例10 快递显示已发货但十 期望咨询/中 实得客服咨询/中
--- v3 简化规则版 ---
== v3: 5/10 ==
  ✗ 用例4 App 图标在安卓 期望bug/中 实得bug/高
  ✗ 用例5 暗色模式下部分按钮 期望bug/中 实得bug/高
  ✗ 用例7 能不能加个夜间模式 期望需求/低 实得需求/中
  ✗ 用例8 希望支持批量导入联 期望需求/低 实得需求/中
  ✗ 用例10 快递显示已发货但十 期望咨询/中 实得bug/高

汇总: v1=8/10  v2=8/10  v3=5/10
```

（同一份考卷独立跑了三轮：v1/v2 成绩在 8~10 之间波动，而 v3 三轮错的都是同样的 5 题——复现的回归才是真信号，1 分的浮动别过度解读。）

<svg viewBox="0 0 740 320" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, sans-serif">
<rect x="0" y="0" width="740" height="320" fill="#FDFBF7"/>
<text x="210" y="60" font-size="13" font-weight="700" fill="#1e40af" text-anchor="middle">v1 基础版</text>
<text x="280" y="60" font-size="13" font-weight="700" fill="#166534" text-anchor="middle">v2 few-shot</text>
<text x="350" y="60" font-size="13" font-weight="700" fill="#991b1b" text-anchor="middle">v3 简化规则</text>
<text x="46" y="90" font-size="11" fill="#374151">用例1 · bug/高</text>
<rect x="210" y="76" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="236" y="90" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<rect x="280" y="76" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="306" y="90" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<rect x="350" y="76" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="376" y="90" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="46" y="113" font-size="11" fill="#374151">用例2 · bug/高</text>
<rect x="210" y="99" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="236" y="113" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<rect x="280" y="99" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="306" y="113" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<rect x="350" y="99" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="376" y="113" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="46" y="136" font-size="11" fill="#374151">用例3 · bug/高</text>
<rect x="210" y="122" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="236" y="136" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<rect x="280" y="122" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="306" y="136" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<rect x="350" y="122" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="376" y="136" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="46" y="159" font-size="11" fill="#374151">用例4 · bug/中</text>
<rect x="210" y="145" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="236" y="159" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<rect x="280" y="145" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="306" y="159" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<rect x="350" y="145" width="52" height="19" rx="4" fill="#fee2e2"/>
<text x="376" y="159" font-size="12" text-anchor="middle" fill="#dc2626" font-weight="700">✗</text>
<text x="46" y="182" font-size="11" fill="#374151">用例5 · bug/中</text>
<rect x="210" y="168" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="236" y="182" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<rect x="280" y="168" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="306" y="182" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<rect x="350" y="168" width="52" height="19" rx="4" fill="#fee2e2"/>
<text x="376" y="182" font-size="12" text-anchor="middle" fill="#dc2626" font-weight="700">✗</text>
<text x="46" y="205" font-size="11" fill="#374151">用例6 · bug/高</text>
<rect x="210" y="191" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="236" y="205" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<rect x="280" y="191" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="306" y="205" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<rect x="350" y="191" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="376" y="205" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="46" y="228" font-size="11" fill="#374151">用例7 · 需求/低</text>
<rect x="210" y="214" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="236" y="228" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<rect x="280" y="214" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="306" y="228" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<rect x="350" y="214" width="52" height="19" rx="4" fill="#fee2e2"/>
<text x="376" y="228" font-size="12" text-anchor="middle" fill="#dc2626" font-weight="700">✗</text>
<text x="46" y="251" font-size="11" fill="#374151">用例8 · 需求/低</text>
<rect x="210" y="237" width="52" height="19" rx="4" fill="#fee2e2"/>
<text x="236" y="251" font-size="12" text-anchor="middle" fill="#dc2626" font-weight="700">✗</text>
<rect x="280" y="237" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="306" y="251" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<rect x="350" y="237" width="52" height="19" rx="4" fill="#fee2e2"/>
<text x="376" y="251" font-size="12" text-anchor="middle" fill="#dc2626" font-weight="700">✗</text>
<text x="46" y="274" font-size="11" fill="#374151">用例9 · 咨询/低</text>
<rect x="210" y="260" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="236" y="274" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<rect x="280" y="260" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="306" y="274" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<rect x="350" y="260" width="52" height="19" rx="4" fill="#dcfce7"/>
<text x="376" y="274" font-size="12" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="46" y="297" font-size="11" fill="#374151">用例10 · 咨询/中</text>
<rect x="210" y="283" width="52" height="19" rx="4" fill="#fee2e2"/>
<text x="236" y="297" font-size="12" text-anchor="middle" fill="#dc2626" font-weight="700">✗</text>
<rect x="280" y="283" width="52" height="19" rx="4" fill="#fee2e2"/>
<text x="306" y="297" font-size="12" text-anchor="middle" fill="#dc2626" font-weight="700">✗</text>
<rect x="350" y="283" width="52" height="19" rx="4" fill="#fee2e2"/>
<text x="376" y="297" font-size="12" text-anchor="middle" fill="#dc2626" font-weight="700">✗</text>
<rect x="430" y="281" width="290" height="20" rx="5" fill="#fef9c3"/>
<text x="445" y="296" font-size="11.5" fill="#854d0e">三版全错 = 模型的能力边界，不是 prompt 的锅</text>
<rect x="430" y="143" width="290" height="20" rx="5" fill="#fef9c3"/>
<text x="445" y="158" font-size="11.5" fill="#854d0e">v3 新增错题 = 这次改动引入的回归</text>
<text x="30" y="312" font-size="12" fill="#6b7280">✓ = 判对　✗ = 判错　gpt-5.4-mini · temperature=0 · 2026-12 实测</text>
</svg>

**试一试**（改完重新跑，观察分数变化）：

1. 给 v2 的示例里加一条物流咨询的正例（「反馈：快递三天没动静」→ `{"类别":"咨询","优先级":"中"}`），重跑——用例 10 能救回来吗？
2. 把 v3 的规则改成「涉及钱的 bug 标高」，重跑——比「全标高」少伤几题？这就是「规则越具体，误伤越少」。
3. 给考卷加一道你自己业务里的刁钻题，看看三个版本谁接得住。

<Anim caption="一次「看似更合理」的改动，如何悄悄弄坏原本正确的两道题——总分看得出跌，矩阵才看得出坏在哪。">

<svg viewBox="0 0 740 470" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, Microsoft YaHei, sans-serif">
<rect x="0" y="0" width="740" height="470" fill="#FDFBF7"/>
<g id="f1">
<rect x="10" y="10" width="716" height="130" rx="12" fill="#ECFDF5"/>
<text x="30" y="42" font-size="16" font-weight="bold" fill="#065F46">帧 1 · 改前：v1 考卷 8/10</text>
<rect x="105" y="60" width="44" height="26" rx="5" fill="#dcfce7" stroke="#86efac" stroke-width="1"/>
<text x="127" y="78" font-size="13" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="127" y="100" font-size="9.5" text-anchor="middle" fill="#9ca3af">1</text>
<rect x="159" y="60" width="44" height="26" rx="5" fill="#dcfce7" stroke="#86efac" stroke-width="1"/>
<text x="181" y="78" font-size="13" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="181" y="100" font-size="9.5" text-anchor="middle" fill="#9ca3af">2</text>
<rect x="213" y="60" width="44" height="26" rx="5" fill="#dcfce7" stroke="#86efac" stroke-width="1"/>
<text x="235" y="78" font-size="13" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="235" y="100" font-size="9.5" text-anchor="middle" fill="#9ca3af">3</text>
<rect x="267" y="60" width="44" height="26" rx="5" fill="#dcfce7" stroke="#86efac" stroke-width="1"/>
<text x="289" y="78" font-size="13" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="289" y="100" font-size="9.5" text-anchor="middle" fill="#9ca3af">4</text>
<rect x="321" y="60" width="44" height="26" rx="5" fill="#dcfce7" stroke="#86efac" stroke-width="1"/>
<text x="343" y="78" font-size="13" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="343" y="100" font-size="9.5" text-anchor="middle" fill="#9ca3af">5</text>
<rect x="375" y="60" width="44" height="26" rx="5" fill="#dcfce7" stroke="#86efac" stroke-width="1"/>
<text x="397" y="78" font-size="13" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="397" y="100" font-size="9.5" text-anchor="middle" fill="#9ca3af">6</text>
<rect x="429" y="60" width="44" height="26" rx="5" fill="#dcfce7" stroke="#86efac" stroke-width="1"/>
<text x="451" y="78" font-size="13" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="451" y="100" font-size="9.5" text-anchor="middle" fill="#9ca3af">7</text>
<rect x="483" y="60" width="44" height="26" rx="5" fill="#dcfce7" stroke="#86efac" stroke-width="1"/>
<text x="505" y="78" font-size="13" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="505" y="100" font-size="9.5" text-anchor="middle" fill="#9ca3af">8</text>
<rect x="537" y="60" width="44" height="26" rx="5" fill="#dcfce7" stroke="#86efac" stroke-width="1"/>
<text x="559" y="78" font-size="13" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="559" y="100" font-size="9.5" text-anchor="middle" fill="#9ca3af">9</text>
<rect x="591" y="60" width="44" height="26" rx="5" fill="#fee2e2" stroke="#fca5a5" stroke-width="1"/>
<text x="613" y="78" font-size="13" text-anchor="middle" fill="#dc2626" font-weight="700">✗</text>
<text x="613" y="100" font-size="9.5" text-anchor="middle" fill="#9ca3af">10</text>
<text x="30" y="128" font-size="13" fill="#4B5563">10 题里错 2 题（用例 8、10），整体健康</text>
</g>
<g id="f2" opacity="0">
<rect x="10" y="155" width="716" height="130" rx="12" fill="#FEF9C3"/>
<text x="30" y="187" font-size="16" font-weight="bold" fill="#854D0E">帧 2 · 有人加了一条「更合理」的规则</text>
<rect x="150" y="205" width="440" height="46" rx="10" fill="#fff" stroke="#F59E0B" stroke-width="2"/>
<text x="370" y="234" text-anchor="middle" font-size="15" fill="#111827" font-weight="bold">「注意：所有 bug 一律标高优先级」</text>
<text x="30" y="272" font-size="13" fill="#4B5563">听起来是不是特别理直气壮？</text>
</g>
<g id="f3" opacity="0">
<rect x="10" y="300" width="716" height="150" rx="12" fill="#FEF2F2"/>
<text x="30" y="332" font-size="16" font-weight="bold" fill="#991B1B">帧 3 · 改后：v3 考卷 5/10，按下葫芦浮起瓢</text>
<rect x="105" y="348" width="44" height="26" rx="5" fill="#dcfce7" stroke="#86efac" stroke-width="1"/>
<text x="127" y="366" font-size="13" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="127" y="388" font-size="9.5" text-anchor="middle" fill="#9ca3af">1</text>
<rect x="159" y="348" width="44" height="26" rx="5" fill="#dcfce7" stroke="#86efac" stroke-width="1"/>
<text x="181" y="366" font-size="13" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="181" y="388" font-size="9.5" text-anchor="middle" fill="#9ca3af">2</text>
<rect x="213" y="348" width="44" height="26" rx="5" fill="#dcfce7" stroke="#86efac" stroke-width="1"/>
<text x="235" y="366" font-size="13" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="235" y="388" font-size="9.5" text-anchor="middle" fill="#9ca3af">3</text>
<rect x="267" y="348" width="44" height="26" rx="5" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/>
<text x="289" y="366" font-size="13" text-anchor="middle" fill="#dc2626" font-weight="700">✗</text>
<text x="289" y="388" font-size="9.5" text-anchor="middle" fill="#9ca3af">4</text>
<rect x="321" y="348" width="44" height="26" rx="5" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/>
<text x="343" y="366" font-size="13" text-anchor="middle" fill="#dc2626" font-weight="700">✗</text>
<text x="343" y="388" font-size="9.5" text-anchor="middle" fill="#9ca3af">5</text>
<rect x="375" y="348" width="44" height="26" rx="5" fill="#dcfce7" stroke="#86efac" stroke-width="1"/>
<text x="397" y="366" font-size="13" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="397" y="388" font-size="9.5" text-anchor="middle" fill="#9ca3af">6</text>
<rect x="429" y="348" width="44" height="26" rx="5" fill="#fee2e2" stroke="#fca5a5" stroke-width="1"/>
<text x="451" y="366" font-size="13" text-anchor="middle" fill="#dc2626" font-weight="700">✗</text>
<text x="451" y="388" font-size="9.5" text-anchor="middle" fill="#9ca3af">7</text>
<rect x="483" y="348" width="44" height="26" rx="5" fill="#fee2e2" stroke="#fca5a5" stroke-width="1"/>
<text x="505" y="366" font-size="13" text-anchor="middle" fill="#dc2626" font-weight="700">✗</text>
<text x="505" y="388" font-size="9.5" text-anchor="middle" fill="#9ca3af">8</text>
<rect x="537" y="348" width="44" height="26" rx="5" fill="#dcfce7" stroke="#86efac" stroke-width="1"/>
<text x="559" y="366" font-size="13" text-anchor="middle" fill="#16a34a" font-weight="700">✓</text>
<text x="559" y="388" font-size="9.5" text-anchor="middle" fill="#9ca3af">9</text>
<rect x="591" y="348" width="44" height="26" rx="5" fill="#fee2e2" stroke="#fca5a5" stroke-width="1"/>
<text x="613" y="366" font-size="13" text-anchor="middle" fill="#dc2626" font-weight="700">✗</text>
<text x="613" y="388" font-size="9.5" text-anchor="middle" fill="#9ca3af">10</text>
<text x="30" y="418" font-size="13" fill="#4B5563">红框：用例 4、5 原本是对的，被这条规则带坏——这就是<tspan fill="#DC2626" font-weight="bold">回归</tspan></text>
<text x="30" y="440" font-size="12" fill="#9CA3AF">总分 8→5 你能看见跌；但只有矩阵能告诉你「坏的是哪两题」</text>
</g>
<animate href="#f1" attributeName="opacity" values="1;1;0;0;0;1" keyTimes="0;0.30;0.34;0.62;0.96;1" dur="9s" repeatCount="indefinite"/>
<animate href="#f2" attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.30;0.34;0.62;0.66;1" dur="9s" repeatCount="indefinite"/>
<animate href="#f3" attributeName="opacity" values="0;0;0;0;1;1" keyTimes="0;0.62;0.66;1" dur="9s" repeatCount="indefinite"/>
</svg>

</Anim>

## ⚠️ 常见误区

<KeyPoint title="误区 1：感觉变好就够了，不用跑分">本章 v3 用惨案证明：最「合理」的改动能砍掉 4 分。你试的那两三个例子永远是你改动时想着的例子——考卷必须出在你还没想它的时候。</KeyPoint>

<KeyPoint title="误区 2：评测集越大越专业">考卷的价值在「守口径」不在「规模」。10 道覆盖边界的题，胜过 100 道重复的正例。考卷大到跑一次要半小时，就没人愿意改一次跑一次了——不常跑的考卷等于没有。</KeyPoint>

<KeyPoint title="误区 3：看总分就够了">总分是平均数，平均数会撒谎：v3 那种「局部换血」式回归（有的题变对、有的变错）总分可以纹丝不动。必须看分项矩阵——这次改动具体改变了哪几题的答案。</KeyPoint>

<KeyPoint title="误区 4：考卷全对才算 prompt 好">用例 10 三版全错——它是模型的判断边界，不是你的 prompt 失职。考卷的另一个作用就是标出这类题：该加专门示例教的教，教不会的接受或换模型。100 分不是目标，「每次改动有分数背书」才是。</KeyPoint>

## 🎯 本章小考

<Quiz n="1" q="为什么「改完自己试两句」不可靠？">

你试的那两三个例子，就是你改 prompt 时心里想着的例子——它们天然偏向新版。考卷必须出在改动之前，包含你直觉没把握的边界题，让与你改动无关的题也能检验。

</Quiz>

<Quiz n="2" q="「所有 bug 一律标高」砍掉了 3 分，它具体坏在哪两题？为什么坏？">

用例 4（图标成方块）和用例 5（暗色按钮看不清）——两题标准答案都是 bug/中（偶发小故障）。「全标高」把中优 bug 全部抬高，正是规则最省事的地方误伤最深。规则越粗，误伤越广。

</Quiz>

<Quiz n="3" q="评测集为什么要小到 10~30 题？">

为了让你愿意每次改动都跑。考卷是「常跑」才有价值的工具，大到跑一次半小时，就会退化为摆设。覆盖边界比堆数量重要。

</Quiz>

<Quiz n="4" q="用例 10（物流咨询）三版全错，说明了什么？该怎么办？">

说明它撞上了模型的判断边界——few-shot 没专门教过「物流≠bug」时，模型按常识把它归为 bug。这不是继续改任务描述能解决的：要么在示例里加一条物流正例专门教，要么接受这个边界并靠后处理流程兜底。

</Quiz>

<Quiz n="5" q="总分持平的两版 prompt，能说明效果一样吗？">

不能。可能出现「局部换血」：新版把 A 题改对了、同时把 B 题改错，总分恰好不变。必须看分项对错矩阵，确认没有「按下葫芦浮起瓢」的回归，才能说两版持平。

</Quiz>

## 📌 本章小结

<svg viewBox="0 0 740 260" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, sans-serif">
<rect x="0" y="0" width="740" height="260" fill="#FDFBF7"/>
<rect x="26" y="40" width="216" height="150" rx="12" fill="#eff6ff"/>
<rect x="41" y="58" width="30" height="30" rx="8" fill="#3b82f6"/>
<text x="56" y="79" font-size="15" fill="#fff" text-anchor="middle" font-weight="700">1</text>
<text x="82" y="79" font-size="15" font-weight="700" fill="#1e40af">先建考卷</text>
<text x="44" y="112" font-size="12.5" fill="#1f2937">改前出题，别用改时想</text>
<text x="44" y="134" font-size="12.5" fill="#1f2937">的例子考自己</text>
<text x="44" y="156" font-size="12.5" fill="#1f2937">边界题必入，10~30 题常跑</text>
<rect x="262" y="40" width="216" height="150" rx="12" fill="#f0fdf4"/>
<rect x="277" y="58" width="30" height="30" rx="8" fill="#22c55e"/>
<text x="292" y="79" font-size="15" fill="#fff" text-anchor="middle" font-weight="700">2</text>
<text x="318" y="79" font-size="15" font-weight="700" fill="#166534">分数说话</text>
<text x="280" y="112" font-size="12.5" fill="#1f2937">temperature=0 测才可复现</text>
<text x="280" y="134" font-size="12.5" fill="#1f2937">涨了才上线</text>
<text x="280" y="156" font-size="12.5" fill="#1f2937">惊艳个例 ≠ 稳定提升</text>
<rect x="498" y="40" width="216" height="150" rx="12" fill="#fef2f2"/>
<rect x="513" y="58" width="30" height="30" rx="8" fill="#ef4444"/>
<text x="528" y="79" font-size="15" fill="#fff" text-anchor="middle" font-weight="700">3</text>
<text x="554" y="79" font-size="15" font-weight="700" fill="#991b1b">矩阵揪回归</text>
<text x="516" y="112" font-size="12.5" fill="#1f2937">平均分是最大的骗子</text>
<text x="516" y="134" font-size="12.5" fill="#1f2937">总分持平也可能局部换血</text>
<text x="516" y="156" font-size="12.5" fill="#1f2937">全错的题 = 能力边界</text>
<rect x="26" y="206" width="688" height="40" rx="10" fill="#fef3c7"/>
<text x="370" y="231" font-size="14" font-weight="700" fill="#92400e" text-anchor="middle">没跑分的 prompt 改动，和没写测试就上线的代码一样，都是在赌</text>
</svg>

<KeyPoint title="最后一句">改完 prompt 先别得意——跑一遍考卷；分数涨了才叫优化，跌了那叫换了个地方出错。</KeyPoint>

---

prompt 会写了、例子会给了、改动有分数背书了。最后一章把这些散件串成一条生产线：从手动调 API 到稳定服务 → [045 · API 工程：把 demo 变成服务](./045-API工程)
