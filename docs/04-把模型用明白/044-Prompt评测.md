# 044 · Prompt 评测：让效果可量化

你刚改了一句 prompt，手上那条工单答得更好了。可换几条没试过的呢？比如「所有 bug 都标高」听起来挺省事，拿同一份考卷一测，分数却从 8 掉到了 5。想知道改动有没有用，得先挑一批题，留着给改前和改后的版本一起做。

## ✅ 30 秒判断：这章能解决你的问题吗

- 改了一版 prompt，自己试了两句感觉不错就上线了，结果用户反馈「还不如上一版」？
- prompt 越改越长，改到后来不知道哪些句子有用、哪些是自己脑补的？
- 团队里两个人各改各的，都说自己那版好，谁也说服不了谁？

> 💡 **一句话定义**
> **评测集**：一组事先写好标准答案的测试用例，就像给 prompt 准备一张考卷。
> **通过率**：答对的题数除以总题数。
> 改之前跑一次，改完用同一张卷子再跑一次。就像改了代码，你得先跑测试再考虑上线。

## 📖 正式解释

### 没有考卷，你的「感觉」会骗你

你改完 prompt，顺手试了两三个例子，觉得「嗯，这版更专业了」。可动笔改的时候，心里想的也是这几个例子，对吧？它们变好了，别的输入未必也跟着变好。

就像老师只拿课堂上讲过的题型出卷，学生这回考好了，也还不知道他遇到新题会怎么做。

把考卷准备在改动之前。平时不大会拿来试的输入也要放进去，尤其是那些你得翻一下业务规则才判得准的边界题。

还是拿工单分类来试。考卷有 10 条用户反馈，标准答案按同一套口径定：单人偶发故障标中，涉及钱或截止时间的标高，物流问题归咨询。

| 版本 | prompt 内容 | 通过率 |
| --- | --- | --- |
| v1 | 只有一句任务描述 | **8/10** |
| v2 | v1 + 3 个 few-shot 示例 | **8/10** |
| v3 | v1 + 「所有 bug 一律标高」 | **5/10** |

同是 8 分，错的地方也值得看一眼：

1. **v1 和 v2 都是 8/10。** 043 里的例子改变了「CEO 闪退」的分法，也带出了示例里的字段名；在这轮 10 道题里，v2 没比 v1 多答对。
2. **v3 少了 3 分。** 同样的考卷独立跑了三轮，它每次都错在 4、5、7、8、10。有几道本来答对的题，加上新规则反而答错了。
3. **三版都没答对第 10 题。** 按标准应该是「咨询」，v1 和 v3 判成了 bug，v2 写成了「客服咨询」。遇到这种题，可以再给一个专门的例子试试；还是不行，就得想好怎么处理它。

<KeyPoint title="感觉会骗人，分数也不会全说真话——结论要复现">就算 `temperature=0`，服务端的批处理和路由也可能让成绩变动一两分。这次 v1、v2 各轮在 8~10 分之间，v3 错的却一直是那 5 题。只差 1 分先别下结论；要决定上不上线，至少再跑一轮。</KeyPoint>

<Fig caption="一摞考卷、一支红笔、一个分数：把考卷出在改动之前，prompt 的真实水平从此有数字背书，不再靠感觉。">

<img src="/images/044/044-f1.webp" alt="左边一个机器人蒙着眼睛朝靶子扔飞镖东倒西歪，右边一摞标着数字的考卷旁一支红笔正在打分，机器人认真核对" />

</Fig>

### 一张及格的评测集长什么样

不必一上来出一百题。先做一张你改完就愿意拿出来跑的考卷：

- 每道题提前写好标准答案，包括类别和优先级。等跑出来再决定这题算不算对，就没法公平地比两版。
- 平常的题要有，容易分错的也要有。这张卷子有 3 道高优 bug、2 道中优 bug、2 道低优需求、1 道低优咨询、1 道物流类中优咨询，另有 1 道带截止时间的题。
- 先做 10~30 道，太多就很难每次都跑。本章这张 10 道题的考卷跑 3 版，要调用 30 次，大约一分钟。

<Fig caption="左边凭感觉打分——「大概还行？」；右边按评分表打分——每项有标准答案。评测要的是右边：标准答案 + temperature=0，分数才可比、可复现。">

<img src="/images/044/044-f3.webp" alt="两位老师并排坐用同一份标准答案批改同一张考卷，桌上答案纸完全一致" />

</Fig>

<KeyPoint title="评测时把 temperature 调到 0（或尽量低）">评测时先把温度降下来，少一点采样带来的波动。两版用相同的设置比较，上线时再按业务需要调温度。</KeyPoint>

**「10 到 30 道」这个数字看着很随意，其实背后有两个约束在拉扯。**

**往上拉的是「信度」**：题太少，一次运气好就能让准确率跳 20 个百分点。10 道题里错 1 道是 90%，错 2 道是 80%——**你的结论会被单道题的偶然性主导**。这是小样本评测最要命的缺陷，很多人第一次做评测就栽在这里：改完 prompt 跑一遍涨了 10%，高兴完再跑一遍又跌回去了。

**往下压的是「成本」**：每道题一次调用，三版就是 30 次。题多了你就不愿意每次改完都跑，于是评测退化成「偶尔跑一次」，最后彻底不跑。**一个你不用它的评测集，比没有评测集更糟**——因为它给你一种「我们在做科学决策」的错觉。

所以 10 到 30 是折中：**够快，快到你愿意每次都跑；够多，多到能看出趋势。**

**如果你想再进一步，有两个非常实用的做法：**

**做法一：先做「冒烟测试」，再做「完整评测」。**挑 3 到 5 道最典型、最能代表核心场景的题，改一次 prompt 就跑这 3 道。三题全过再跑完整 30 道。这样日常迭代的反馈时间从一分钟压到十几秒。

**做法二：加一道「压力题」，专门用来抓退化。**挑一道你的模型目前勉强能过的题，把它固定在卷子里。**每次改 prompt 都盯着它**——很多优化是「修好了 A，悄悄弄坏了 B」，加了压力题你才能发现。这也解释了为什么上面那个表要有 v1、v2、v3 三列的并排对比：**总分一样的两版，可能坏在不同地方。**

**最后补一句关于「标准答案要提前写好」的原因。**这句话听起来像废话，但它是评测能成立的地基。如果你跑完再判断「这个答案算不算对」，那你判断的其实不是模型，而是**你自己当时的心情**——你会不自觉地对手头正在调的版本更宽容。这叫**确认偏误**，是所有评测工作的第一号敌人。提前写死标准，就是把判断权从「此刻的你」交给「昨天的你」。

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

## 🧭 学完这章，你能干什么

- 改 prompt 前后各跑一次。成绩退了，先回滚或查清是哪几题坏了。
- 队友对两个版本有分歧，就用同一张考卷比较，不必靠谁讲得更有道理。
- 同一类题反复做错，可以补专门的示例，或试试换模型。第 10 题就是一个可以先查的地方。
- 把考卷留在项目里。下一次有人只改了一句，也能查到它影响了哪些答案。

## 🛠 动手试试（约 20 分钟）

把代码存成 `eval_lab.py`。不用另外抄题，脚本里已经有 10 条输入和三个 prompt 版本。每跑完一版，它会打印得分和错题。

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
<text x="445" y="296" font-size="11.5" fill="#854d0e">三版全错 = 模型的能力边界，不是 prompt 的锅</text>
<rect x="430" y="143" width="290" height="20" rx="5" fill="#fef9c3"/>
<text x="445" y="158" font-size="11.5" fill="#854d0e">v3 新增错题 = 这次改动引入的回归</text>
<text x="30" y="312" font-size="12" fill="#6b7280">✓ = 判对　✗ = 判错　gpt-5.4-mini · temperature=0 · 2026-12 实测</text>
</svg>

每次先只改一处，再跑一遍原来的题：

1. 给 v2 加一条物流咨询的例子：「反馈：快递三天没动静」，标准答案是 `{"类别":"咨询","优先级":"中"}`。跑完直接看第 10 题有没有改对。
2. 把 v3 改成「涉及钱的 bug 标高」。第 4、5 题不涉及钱，看看它们是不是回到了「中」，再看看有没有别的题出错。
3. 加一道你业务里容易分错的题。先写好答案，再拿它测三个版本。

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

<KeyPoint title="误区 1：感觉变好就够了，不用跑分">「所有 bug 一律标高」光听起来还挺顺，可原先答对的偶发小故障，现在被当成急单处理了。别只试当时想改的事，把没动过的业务场景也留在考卷里。</KeyPoint>

<KeyPoint title="误区 2：评测集越大越专业">十道题能覆盖你担心的几条边界，就先用十道。再添一批重复的正例，如果每次跑起来要半小时，反倒容易被人跳过。</KeyPoint>

<KeyPoint title="误区 3：看总分就够了">一题从错变对，另一题从对变错，分数正好抵掉。翻到每题的结果，查清楚有没有旧功能退步。</KeyPoint>

<KeyPoint title="误区 4：考卷全对才算 prompt 好">三版都没做对的第 10 题，可以补一条物流咨询的示例再跑。如果还是不稳，就考虑换模型，或者为这种工单留个后处理流程。</KeyPoint>

## 🎯 本章小考

<Quiz n="1" q="为什么「改完自己试两句」不可靠？">

动笔时想的往往就是试过的那几条。改完只测它们，容易漏掉别的场景。改之前定好考卷，把不熟的边界输入也放进去。

</Quiz>

<Quiz n="2" q="「所有 bug 一律标高」砍掉了 3 分，它具体坏在哪两题？为什么坏？">

第 4 题是图标成方块，第 5 题是暗色按钮看不清。按口径，两道题都该标 `bug/中`；「一律标高」把这两件小故障都升级了。

</Quiz>

<Quiz n="3" q="评测集为什么要小到 10~30 题？">

要让人每次改完都愿意跑一遍。先把常见情况和容易误判的边界放进去，不必凑题量。

</Quiz>

<Quiz n="4" q="用例 10（物流咨询）三版全错，说明了什么？该怎么办？">

这三个写法都没让第 10 题按标准归到「咨询」。可以先加一个专门的物流示例再跑；如果仍然不稳，就用后处理接住这类工单。

</Quiz>

<Quiz n="5" q="总分持平的两版 prompt，能说明效果一样吗？">

不能。新版可能改对 A 题，同时改错 B 题。就像按下葫芦浮起瓢，得看每题结果才知道这次改动有没有把原来对的题弄错。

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

<KeyPoint title="同一张考卷再跑一遍">改完 prompt，把原来的卷子拿出来再跑一次。总分涨了，也翻一下错题：如果新答对的是不常见的题，答错的却是每天都要处理的工单，先别急着上线。</KeyPoint>

---

评测脚本测的是回答有没有达到要求。给真实用户用时，还要考虑请求失败、响应太慢或调用太贵 → [045 · API 工程：把 demo 变成服务](/04-把模型用明白/045-API工程)

---

**下一章** → [045 · API 工程](/04-把模型用明白/045-API工程)：从单次 API 调用做起，看看怎样处理超时、重试和费用。
