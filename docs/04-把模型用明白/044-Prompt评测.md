---
title: Prompt 评测
description: 你刚改了一句 prompt，手上那条工单答得更好了。可换几条没试过的呢？比如"所有 bug 都标高"听起来挺省事，拿同一份…
---

# 044 · Prompt 评测：让效果可量化

<div class="chapter-meta">
<span>⏱ 约 15 分钟</span>
<span>🧱 必修</span>
<span>前置：043 few-shot与思维链</span>
<span>💻 含代码</span>
</div>

你刚改了一句 prompt，手上那条工单答得更好了。可换几条没试过的呢？比如「所有 bug 都标高」听起来挺省事，拿同一份考卷一测，分数却从 8 掉到了 5。想知道改动有没有用，得先挑一批题，留着给改前和改后的版本一起做。

## ⚡ 30 秒判断
- 改了一版 prompt，自己试了两句感觉不错就上线了，结果用户反馈「还不如上一版」？
- prompt 越改越长，改到后来不知道哪些句子有用、哪些是自己脑补的？
- 团队里两个人各改各的，都说自己那版好，谁也说服不了谁？

> 💡 **一句话定义**
> **评测集**：一组事先写好标准答案的测试用例，就像给 prompt 准备一张考卷。
> **通过率**：答对的题数除以总题数。
> 改之前跑一次，改完用同一张卷子再跑一次。就像改了代码，你得先跑测试再考虑上线。

## 🧠 生活类比

<Analogy scene="盲测同一批菜" limit="试吃员会疲劳、口味会变，人评有噪声；模型跑同一道题也可能因为采样波动或服务端批处理抖动而差一两分。所以小考卷上一次多一分，不代表新版本一定更好，要做复现核对。">

你换了新配方，怎么知道菜更好吃了？

「我觉得更好吃」不算数。要**同一批菜、同一批人、同一张评分表**，让老配方和新配方的分数能放在一起比。

每次改完配方都把同一批试吃样本原样再尝一遍，照同一张表打分，分数才能放在一起比。

最花心思的是定「评分表」：人尝一口可以说「咸了点」，要想客观对比，必须先定出能逐项勾对的打分项。因为每轮复测成本不高，更要把试吃清单固定下来，不然每次都在比不同的菜。

</Analogy>

## 📖 正式解释

先弄清楚考卷要帮你回答哪个问题。假如你想知道「新提示词能不能换掉旧提示词」，就让两版处理同一批工单。别让新版做刚写的十道简单题，再拿它和旧版做过的十道难题比。哪怕新版分高，也分不清是提示词变好了，还是题变容易了。

把正在练的题和最后验收的题分开。练习题可以反复看错因，也可以拿来写示例；验收题先收起来，等你写完新版本，再让旧版和新版各做一遍。这里借的是考试里「别提前给答案」的做法：模型不会因为做了一次题就自己学会，但写提示词的人会记住题目，越改越贴着题面走。

验收时要是发现一道题出错，可以拿它来找原因。只要你据此改了提示词，这道题就已经帮你练过了。下次仍可留它检查旧毛病，但最好再找一道没见过的同类题，看看改好的到底是一种场景，还是那一句话。验收题也不是越少越方便：如果一改不及格就把难题拿掉，最后留下的高分说明不了以前那批用户的问题解决了多少。

### 没有考卷，你的「感觉」会骗你

你改完 prompt，顺手试了两三个例子，觉得「嗯，这版更专业了」。可动笔改的时候，心里想的也是这几个例子，对吧？它们变好了，别的输入未必也跟着变好。

就像老师只拿课堂上讲过的题型出卷，学生这回考好了，也还不知道他遇到新题会怎么做。这里怕的是卷子偏，不是说模型考一次就会长本事。

把考卷准备在改动之前。平时不大会拿来试的输入也要放进去，尤其是那些你得翻一下业务规则才判得准的边界题。

还是拿工单分类来试。考卷有 10 条用户反馈，标准答案按同一套口径定：单人偶发故障标中，涉及钱或截止时间的标高，物流问题归咨询。

| 版本 | prompt 内容 | 通过率 |
| --- | --- | --- |
| v1 | 只有一句任务描述 | **8/10** |
| v2 | 仅用 3 个 few-shot 示例（不含任务描述） | **8/10** |
| v3 | v1 + 「所有 bug 一律标高」 | **5/10** |

同是 8 分，错的地方也值得看一眼：

1. **v1 和 v2 都是 8/10。** 043 里的例子改变了「CEO 闪退」的分法，也带出了示例里的字段名；在这轮 10 道题里，v2 没比 v1 多答对。
2. **v3 少了 3 分。** 同样的考卷独立跑了三轮，它每次都错在 4、5、7、8、10。有几道本来答对的题，加上新规则反而答错了。
3. **三版都没答对第 10 题。** 按标准应该是「咨询」，v1 和 v3 判成了 bug，v2 写成了「客服咨询」。遇到这种题，可以再给一个专门的例子试试；还是不行，就得想好怎么处理它。

<KeyPoint title="感觉会骗人，分数也不会全说真话——结论要复现">就算 `temperature=0`，服务端的批处理和路由也可能让成绩变动一两分。这次展示的 v1、v2 各得了 8 分，v3 错的一直是那 5 题。只差 1 分先别下结论；要决定上不上线，至少再跑一轮。</KeyPoint>

<Fig caption="一摞考卷、一支红笔、一个分数：把考卷出在改动之前，prompt 的真实水平从此有数字背书，不再靠感觉。">

<img src="/images/044/044-f1.webp" alt="左边一个机器人蒙着眼睛朝靶子扔飞镖东倒西歪，右边一摞标着数字的考卷旁一支红笔正在打分，机器人认真核对" />

</Fig>

### 一张及格的评测集长什么样

不必一上来出一百题。先做一张你改完就愿意拿出来跑的考卷：

- 先从日常工单里挑常见的，再补容易弄反的。比如找两条都写着「打不开」的反馈，一条影响很多人，一条只是单人偶发；这样能看出模型有没有按影响范围区分优先级。
- 平常的题要有，容易分错的也要有。这张卷子有 4 道高优 bug（其中 1 道带截止时间）、2 道中优 bug、2 道低优需求、2 道咨询（1 道低优 + 1 道物流类中优）。
- 先做 10~30 道，太多就很难每次都跑。本章这张 10 道题的考卷跑 3 版，要调用 30 次，大约一分钟。

<Fig caption="左边凭感觉打分——「大概还行？」；右边按评分表打分——每项有标准答案。评测要的是右边：标准答案 + temperature=0，分数才可比、可复现。">

<img src="/images/044/044-f3.webp" alt="两位老师并排坐用同一份标准答案批改同一张考卷，桌上答案纸完全一致" />

</Fig>

<KeyPoint title="评测时把 temperature 调到 0（或尽量低）">评测时先把温度降下来，少一点采样带来的波动。两版用相同的设置比较，上线时再按业务需要调温度。</KeyPoint>

每道题先写下类别、优先级和判定理由。「客服咨询」如果在评分时也算「咨询」，就提前登记；如果程序只认识「咨询」，就按不合格算。看到自己喜欢的新版才给它放宽，这就是确认偏误：人更容易接受支持自己判断的证据。若是业务真的改了口径，用新答案把两版都重跑一遍。

小卷子方便常跑，但十题错一题是 90%，错两题就是 80%，差一题便差十个百分点。平时可先挑三五道题快速查明显错误，过了再跑全卷；别拿这几题的成绩当成验收结果。

### 分项矩阵：平均分是最大的骗子

知道 v3 只对了 5 题，还不够定位问题。把每题的结果并排放，看看哪些从「✓」变成了「✗」：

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

- v1 和 v2 这轮错的是同两道题，第 10 题的错法还不一样。别只凭这一轮就宣布两版没有差别，拿原卷再试几次。
- 第 4、5 题原本按偶发的小故障处理，加了「bug 全标高」后，两题都被抬成了高优先级。旧版本做对的事被新版弄坏了，这就叫**回归（regression）**。
- 第 7 题是「加夜间模式」，明明是需求，也跟着判错了。改的是 bug 的规则，需求题照样要测。

<Fig caption="改 prompt 最怕的事，图上这句话全说完了：修好一条，别把另一条敲坏。分项矩阵就是替你盯着「另一条」的那只眼睛。">

<img src="/images/044/044-f4.webp" alt="一个机器人拿着锤子打地鼠，左边洞口刚敲下去右边又有地鼠冒出来，手忙脚乱" />

</Fig>

<KeyPoint title="总分下跌看得见，总分持平的回归才致命">假如新版碰巧多答对了几道题，总分又追平了，你还得逐题看。就像打地鼠，左边刚按下去，右边可能又冒出来。光数答对几题，看不出哪题从对变错了。</KeyPoint>

## 🧭 能干什么，不能干什么
- 改 prompt 前后各跑一次。成绩退了，先回滚或查清是哪几题坏了。
- 队友对两个版本有分歧，就用同一张考卷比较，不必靠谁讲得更有道理。
- 同一类题反复做错，可以补专门的示例，或试试换模型。第 10 题就是一个可以先查的地方。
- 把考卷留在项目里。下一次有人只改了一句，也能查到它影响了哪些答案。

拿「付款后订单找不到」来说，光记模型答错还不够。把输入、你想要的结果和判分理由一起留下，否则下个同事只看到「优先级高」，可能以为是因为顾客抱怨得厉害，没看出真正要紧的是付款有没有成功。以后遇到措辞很客气的付款问题，照样得查。

上线前也可以和同事约好哪些错不能接受。比如付款类工单分到低优先级，会让该马上看的人晚一点收到，所以这类错就算只多了一条，也先不发布。反过来，如果只是可从别名表统一的字样不同，就查清是评分还没登记这个别名，还是下游真的接不住。两种错处理方法不同，别都归成「模型不够聪明」。

## 🧪 动手 20 分钟
下面这段脚本分三步完成自动评测：先用 `CASES` 固定 10 条工单与标准答案，再用 `score()` 逐条发请求、解析 JSON 并按「类别 + 优先级全对」计分，最后分别跑 `V1`（纯任务）、`V2`（纯示例）和 `V3`（强加一律标高规则）打印错题清单。读代码时重点盯 `score()` 里的严格比对逻辑，以及下文指出的 `V2` 变量对照细节。

把代码存成 `eval_lab.py`，配好环境变量即可运行。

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
    body = {"model": os.getenv("BOOK_MODEL", "gpt-5.4-mini"), "messages": messages,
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
        try:
            got = json.loads(m.group()) if m else {}
        except json.JSONDecodeError:
            got = {}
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
s1 = score(V1, "v1")
print("--- v2 few-shot 版 ---")
s2 = score(V2, "v2")
print("--- v3 简化规则版 ---")
s3 = score(V3, "v3")
print(f"\n汇总: v1={s1}/{len(CASES)}  v2={s2}/{len(CASES)}  v3={s3}/{len(CASES)}")
```

**真实输出**（gpt-5.4-mini，temperature=0，2026-12 实测）：

```text
--- v1 基础版 ---
  ✗ 用例8 希望支持批量导入联 期望需求/低 实得需求/中
  ✗ 用例10 快递显示已发货但十 期望咨询/中 实得bug/中
== v1: 8/10 ==
--- v2 few-shot 版 ---
  ✗ 用例8 希望支持批量导入联 期望需求/低 实得需求/中
  ✗ 用例10 快递显示已发货但十 期望咨询/中 实得客服咨询/中
== v2: 8/10 ==
--- v3 简化规则版 ---
  ✗ 用例4 App 图标在安卓 期望bug/中 实得bug/高
  ✗ 用例5 暗色模式下部分按钮 期望bug/中 实得bug/高
  ✗ 用例7 能不能加个夜间模式 期望需求/低 实得需求/中
  ✗ 用例8 希望支持批量导入联 期望需求/低 实得需求/中
  ✗ 用例10 快递显示已发货但十 期望咨询/中 实得bug/高
== v3: 5/10 ==

汇总: v1=8/10  v2=8/10  v3=5/10
```

<svg viewBox="0 0 740 320" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, sans-serif" role="img" aria-label="十题三版本评测对错矩阵：区分三版全错需核查题目的用例 8 和 10，以及 v3 改坏回归的用例 4、5、7">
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
<rect x="280" y="237" width="52" height="19" rx="4" fill="#fee2e2"/>
<text x="306" y="251" font-size="12" text-anchor="middle" fill="#dc2626" font-weight="700">✗</text>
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
<text x="445" y="296" font-size="11.5" fill="#854d0e">三版全错 = 固定 prompt 救不回来，先查题和判分</text>
<rect x="430" y="143" width="290" height="20" rx="5" fill="#fef9c3"/>
<text x="445" y="158" font-size="11.5" fill="#854d0e">v3 新增错题 = 这次改动引入的回归</text>
<text x="30" y="312" font-size="12" fill="#6b7280">✓ = 判对　✗ = 判错　gpt-5.4-mini · temperature=0 · 2026-12 实测</text>
</svg>

判分前先记住一件事：**「三版都错」不等于「模型做不到」**。它同样可能是三版共用了同一句含糊的指令、同一道题的标准答案本身有争议，或者判分口径卡在一个模型不认的写法上。这三样都得先排除，才有资格说「这是模型的边界」。

先看懂脚本在比什么。`CASES` 是题目和答案，`score` 拿它们一题一题去比，类别和优先级全对才加一分。每版都新开请求，旧版答错的话不会被接进新版的聊天记录。运行前确认环境里已经有接口地址和密钥；没收到接口回复是本次测试没跑完，别把它当成工单分类答错。

这份练习为了让结果好对照，直接拿了第 2、4、7 题给 v2 当示例。照着跑能看懂计分，但它们不能证明 v2 会做没见过的题。真拿它当验收时，请给示例换成不同的工单。

**泄漏的证据就摆在这轮的分数里，值得单独看一眼**：v2 少答的是用例 8 和 10；用例 4、5 它对而 v3 错——其中用例 4 是原样给过的示例，答对是理所当然的。用例 8「批量导入联系人」v1 做错、v2 也没答出来，说明**示例没帮上忙**。八分里有几分是「记住了题」，这份卷子分不出来。

另外，**v2 还悄悄少了 V1 和 V3 都有的那段 `TASK`**（`V2 = lambda t: SHOTS + [{...}]`，前面没有 `TASK +`）。少了任务说明，多了三条示例，**这是两个变量同时变**。所以哪怕 v2 真赢了，也不能说赢在 few-shot 上。要做干净对照，得让它变成 `TASK + t` 再接示例。

每次先只改一处，再跑一遍原来的题：

1. 给 v2 加一条物流咨询的例子：「反馈：快递三天没动静」，标准答案是 `{"类别":"咨询","优先级":"中"}`。跑完直接看第 10 题有没有改对。
2. 把 v3 改成「涉及钱的 bug 标高」。第 4、5 题不涉及钱，看看它们是不是回到了「中」，再看看有没有别的题出错。
3. 加一道你业务里容易分错的题。先写好答案，再拿它测三个版本。

<Anim caption="一次「看似更合理」的改动，如何悄悄弄坏原本正确的三道题（用例 4、5、7）——总分看得出跌，矩阵才看得出坏在哪。">

<svg viewBox="0 0 740 470" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, Microsoft YaHei, sans-serif" role="img" aria-label="回归三帧动画：8 分初版加「所有 bug 标高」规则后跌至 5 分，考卷矩阵红框定位变错的用例 4、5、7">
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
<rect x="483" y="60" width="44" height="26" rx="5" fill="#fee2e2" stroke="#fca5a5" stroke-width="1"/>
<text x="505" y="78" font-size="13" text-anchor="middle" fill="#dc2626" font-weight="700">✗</text>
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
<text x="30" y="418" font-size="13" fill="#4B5563">红框：用例 4、5、7 原本是对的，被这条规则带坏——这就是<tspan fill="#DC2626" font-weight="bold">回归</tspan></text>
<text x="30" y="440" font-size="12" fill="#9CA3AF">总分 8→5 你能看见跌；但只有矩阵能告诉你「坏的是哪三题」</text>
</g>
<animate href="#f1" attributeName="opacity" values="1;1;0;0;0;1" keyTimes="0;0.30;0.34;0.62;0.96;1" dur="9s" repeatCount="indefinite"/>
<animate href="#f2" attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.30;0.34;0.62;0.66;1" dur="9s" repeatCount="indefinite"/>
<animate href="#f3" attributeName="opacity" values="0;0;0;0;1;1" keyTimes="0;0.62;0.66;1" dur="9s" repeatCount="indefinite"/>
</svg>

</Anim>

## ⚠️ 常见误区

<KeyPoint title="误区 1：感觉变好就够了，不用跑分">「所有 bug 一律标高」光听起来还挺顺，可原先答对的偶发小故障，现在被当成急单处理了。别只试当时想改的事，把没动过的业务场景也留在考卷里。</KeyPoint>

<KeyPoint title="误区 2：评测集越大越专业">十道题能覆盖你担心的几条边界，就先用十道。再添一批重复的正例，如果每次跑起来要半小时，反倒容易被人跳过。</KeyPoint>

<KeyPoint title="误区 3：看总分就够了">一题从错变对，另一题从对变错，分数正好抵掉。翻到每题的结果，查清楚有没有旧功能退步。</KeyPoint>

<KeyPoint title="误区 4：考卷全对才算 prompt 好">三版都没做对的第 10 题，可以补一条物流咨询的示例再跑。如果还是不稳，就考虑换模型，或者为这种工单留个后处理流程。</KeyPoint>

只想看一条难题有没有改善时，可以先单独跑它。但如果你把它加进了提示词，再测到它答对，只能说明模型跟上了这条示范。比如示范写「快递三天没动静」，另找一条问「包裹一直在同一个站点」，检查看的是不是物流咨询，而不是它恰好认出了「快递」两个字。

## 🎯 自测
<Quiz n="1" q="为什么「改完自己试两句」不可靠？">

动笔时想的往往就是试过的那几条。改完只测它们，容易漏掉别的场景。改之前定好考卷，把不熟的边界输入也放进去。

</Quiz>

<Quiz n="2" q="「所有 bug 一律标高」砍掉了 3 分，它具体坏在哪三题？为什么坏？">

第 4 题（图标成方块）和第 5 题（暗色按钮看不清）原本按口径该标 `bug/中`，被「一律标高」硬升成了高优；连第 7 题（加夜间模式，属于需求/低）也跟着跑偏成了 `需求/中`。三条原本做对的题同时退步，这就是典型的回归。

</Quiz>

<Quiz n="3" q="评测集为什么要小到 10~30 题？">

要让人每次改完都愿意跑一遍。先把常见情况和容易误判的边界放进去，不必凑题量。

</Quiz>

<Quiz n="4" q="用例 10（物流咨询）三版全错，说明了什么？该怎么办？">

这三个写法都没让第 10 题按标准归到「咨询」。可以先加一个专门的物流示例再跑；如果仍然不稳，就用后处理接住这类工单。

</Quiz>

<Quiz n="5" q="总分持平的两版 prompt，能说明效果一样吗？">

不能。新版可能改对 A 题，同时改错 B 题。要按题号对照，才知道这次改动有没有把原来对的题弄错。若新错的是涉及付款的题，即使找回了一道普通咨询，团队也可以决定暂不替换旧版。

</Quiz>

## 📌 本章小结

<svg viewBox="0 0 740 260" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, sans-serif" role="img" aria-label="提示词评测三卡小结：改前先建含边界题考卷、低温跑分凭数据上线、用逐题矩阵防总分掩盖局部回归与题面问题">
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
<text x="516" y="156" font-size="12.5" fill="#1f2937">全错先查题与判分</text>
<rect x="26" y="206" width="688" height="40" rx="10" fill="#fef3c7"/>
<text x="370" y="231" font-size="14" font-weight="700" fill="#92400e" text-anchor="middle">没跑分的 prompt 改动，和没写测试就上线的代码一样，都是在赌</text>
</svg>

拿不准从哪开始，就从手头正在改的那个任务挑题。先留最常见的几条，再选两条看起来像、却该分到不同类的。写好评分理由后，请一个没改提示词的人独立判一遍；要是你们连这条该分给谁都没谈拢，先别根据分数选版本。

记下当时用的题、评分规则和模型版本，方便过一阵子重新跑。比如工单规则没变、只换了模型，就保持卷子和提示词不变；如果同时换了规则和模型，分数变了也很难判断是谁带来的变化。

<KeyPoint title="同一张考卷再跑一遍">改完 prompt，把原来的卷子拿出来再跑一次。总分涨了，也翻一下错题：如果新答对的是不常见的题，答错的却是每天都要处理的工单，先别急着上线。</KeyPoint>

<KeyPoint title="这页教你出卷，下一步是让它自动跑">这一页的卷子还是你手工跑的。把它接进开发流程——每次改动全量重跑、逐题对比新旧分数、不到线不放行——是 [047 · 评测驱动开发](/04-把模型用明白/047-评测驱动开发) 的事。等系统真上了线，考卷要应付真实流量的各种意外，那在 [116 · 生产级评测](/11-工程化与前沿/116-生产级评测)。三页一条线：出卷 → 自动跑 → 管生产。</KeyPoint>

---

评测脚本测的是回答有没有达到要求。给真实用户用时，还要考虑请求失败、响应太慢或调用太贵 → [045 · API 工程：把 demo 变成服务](/04-把模型用明白/045-API工程)

---

**下一章** → [045 · API 工程：把 demo 变成服务](/04-把模型用明白/045-API工程)：从单次 API 调用做起，看看怎样处理超时、重试和费用。
