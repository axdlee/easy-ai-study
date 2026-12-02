# 043 · few-shot 与思维链：给例子、给草稿纸

系统提示能给模型安排一个角色，但它不一定知道你们公司怎么分工单。比如规则写了三行，「影响面大」到底怎么算，遇上一条具体反馈，它还是可能按自己的理解分。碰到这种事，可以把做好的例子给它看。要是答案有好几步、你想核对怎么算出来的，就请它把过程写出来。

## ✅ 30 秒判断：这章能解决你的问题吗

- 工单该不该标高优先级，你和模型有不同的判断？
- 听说要让模型「一步步想」，可试的那道题直接问也能答对？
- 本来是给模型示范，结果有一条例子标错了，新来的工单也跟着分错了？

> 💡 **一句话定义**
> **few-shot**：在提示里放 2~5 个完整例子，每个例子都有输入和标准输出。
> **思维链（Chain-of-Thought，CoT）**：让模型把中间步骤写在答案前面，像做题时交上草稿纸。

## 📖 正式解释

**这一章讲两件事，而且它们看起来毫无关系，其实出自同一个原理。**

- **few-shot**（给几个例子）：靠「摆几个样例」教模型你要什么格式
- **思维链**（让它一步步想）：靠「要求它分步」让答案更准

**先说这个共同的原理，因为它是 031 那句「模型只是在接下一个词」的直接推论。**

模型做的唯一一件事，是「顺着前面的文字往下接」。这句话有两个后果：

**后果一：它接的是「模式」，不是「理解」。**你给三个「输入 → 输出」的例子，它不会去总结出一条规则，它只是在模仿「这个位置该出现什么样的话」。所以你给的例子越像你要的真实场景，它接得越准。这也解释了 few-shot 为什么有用——**你不是在教它规则，你是在让它接着那个样子往下走。**

**后果二：它接的下一步长度，决定了它有多少「思考空间」。**让它直接给答案，它就只有「一个词」的空间来装整个推理过程——**装不下，就只能猜。**而让它先写「因为 A，所以 B」再给答案，等于把推理摊开在纸面上，后面的答案就可以「接着上面那几句算出来的结果」往下走。**这就是思维链（CoT）为什么真的能提高正确率，不是玄学。**

所以这两件事是同一个硬币的两面：

```text
few-shot：控制「它的输出应该长什么样」
思维链  ：控制「它在输出答案之前，先输出多少推导」
```

**再补一句最实用的判断：什么时候该用哪个？**

- 你要的是**格式、风格、口径**上的统一（同样的输出结构、同样的用词密度）→ 用 few-shot
- 你要的是**准确率**，尤其是算数、多步推理、需要权衡的判断题 → 用思维链
- **两个都要，就一起用**：给一个「带推理过程」的示例，等于同时告诉它「要分步」和「步骤要写成什么样」——这是最强的一招。

**最后提前说清一个陷阱，它会让 few-shot 悄无声息地失效：**模型学模式学得太好了，**连你示例里的错误、口癖、多余的空格都会学走。**下一节有一整段讲这个（还带实测）。

### 给例子：模型眼里的「公司标准」

你带了个刚入职的实习生，打算让他跟一批客户反馈。有两种带法：

**带法一（讲规则）**：发他一本《反馈处理规范》，第 3 页写着「影响面大的故障算高优先级」。他读完点点头，碰上工单还是过来问：「只有一个人报错，这算不算影响面大？」

**带法二（给例子）**：把已经处理好的工单拿给他看。「图标成了方块，这个是 bug，标中。大促页面打不开，这个也叫 bug，但得标高。想要夜间模式，那是需求，标低。」这样的工单见过几份，他就能拿新来的跟旧的比一比。

<Fig caption="左边：口头讲了十条规则；右边：给三个做好的例子看一眼。模型和实习生一样——照着做，永远比听着做学得快。">

<img src="/images/043/043-f1.webp" alt="左边一个机器人对着写满规则的墙挠头困惑，右边一个机器人看着三张做好的示例卡片恍然大悟" />

</Fig>

拿一条容易分错的反馈来试：

> 我们 CEO 的手机打开 App 闪退了一次，他很生气。

看到「CEO 很生气」，你可能想先标「高」。可这家公司的口径是：只有一个人偶尔出故障，算中；影响面大、涉及钱或者有截止时间，才算高。这回不明说，看模型能不能从三个例子里对上这个口径：

- 「App 图标显示成方块」→ `{"类别":"bug","优先级":"中"}`（故障但影响面有限）
- 「双 11 大促页面打不开」→ `{"类别":"bug","优先级":"高"}`（影响面大 + 有 deadline）
- 「能不能加个夜间模式」→ `{"类别":"需求","优先级":"低"}`

两种问法，模型给出的答案：

**不给例子，直接问：**

```text
{"分类":"bug","优先级":"高"}
```

**给 3 个示例再问：**

```text
{"类别":"bug","优先级":"中"}
```

优先级变了，字段名也变了：

| 对比点 | 无示例 | 有示例 | 说明 |
| --- | --- | --- | --- |
| 优先级 | 高 | **中** | 加例子后，按单人偶发故障来判 |
| 字段名 | 分类 | **类别** | 采用了示例里的写法 |

<KeyPoint title="示例教的不只是格式，是判断口径">只有一个人的手机闪退了一次。按示例里的做法，这单和「图标成了方块」更接近，不是跟「大促页面打不开」放在一起。</KeyPoint>

<KeyPoint title="示例还顺手锁死了字段名和格式">例子里的键叫「类别」，两次的输出正好一边是「分类」，一边是「类别」。写示例时，把你真想收到的字段名放进去。</KeyPoint>

<Fig caption="few-shot 的本质：把「输入 → 标准输出」的对子摆给模型看。字段名、口径、格式，全在对子里。">

<img src="/images/043/043-f2.webp" alt="三张卡片每张上半写输入下半写输出，旁边一张考题卡片正待模型作答" />

</Fig>

自己选例子时，可以拿三件事检查：

- 示例的输入长什么样，真实输入也照那个样子来。比如示例用「反馈：」开头，新工单也加上这两个字。
- 专门选几条容易弄混的例子。对照「图标显示成方块」和「大促页面打不开」，就能看出什么算中、什么算高。
- 意思重复的可以去掉。每个例子都占 token，三条刚好讲清口径，就不用凑十条。

<svg viewBox="0 0 740 250" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, sans-serif">
<rect x="0" y="0" width="740" height="250" fill="#FDFBF7"/>
<rect x="26" y="30" width="216" height="140" rx="12" fill="#eff6ff"/>
<text x="134" y="62" font-size="16" font-weight="700" fill="#1e40af" text-anchor="middle">对齐</text>
<text x="44" y="94" font-size="12.5" fill="#1f2937">例子格式 = 真实输入格式</text>
<text x="44" y="118" font-size="12.5" fill="#1f2937">例子用「反馈：」开头，</text>
<text x="44" y="142" font-size="12.5" fill="#1f2937">真实提问也要这样开头</text>
<rect x="262" y="30" width="216" height="140" rx="12" fill="#f0fdf4"/>
<text x="370" y="62" font-size="16" font-weight="700" fill="#166534" text-anchor="middle">覆盖</text>
<text x="280" y="94" font-size="12.5" fill="#1f2937">口径的边界要进示例</text>
<text x="280" y="118" font-size="12.5" fill="#1f2937">什么算高、什么算中，</text>
<text x="280" y="142" font-size="12.5" fill="#1f2937">各给一个对照</text>
<rect x="498" y="30" width="216" height="140" rx="12" fill="#fef2f2"/>
<text x="606" y="62" font-size="16" font-weight="700" fill="#991b1b" text-anchor="middle">精简</text>
<text x="516" y="94" font-size="12.5" fill="#1f2937">每个例子都是付费 token</text>
<text x="516" y="118" font-size="12.5" fill="#1f2937">3 个精准例子</text>
<text x="516" y="142" font-size="12.5" fill="#1f2937">&gt; 10 个重复例子</text>
<rect x="26" y="190" width="688" height="40" rx="10" fill="#fef3c7"/>
<text x="370" y="215" font-size="14" font-weight="700" fill="#92400e" text-anchor="middle">缺了任何一样，输出就会往回漂</text>
</svg>

### 示例的阴暗面：错例也会被学走

刚才给的三个例子是对的。现在在后面加一条标错的：「下单后物流一星期没动静」也标成了 `bug`。按公司的规则，这条本该算咨询。看看新工单会怎么分：

> 快递显示已发货但十天了还没到。

模型的回答：

```text
{"类别":"bug","优先级":"高"}
```

这条也被分成了 `bug`，还给了高优先级。模型没有帮你纠正前面那条例子。

<Fig caption="三个例子全对时，模型照标准执行；多出一条错例，新问题就被往错的一边拽——它不会怀疑你给的样子。">

<img src="/images/043/043-f4.webp" alt="左边三张全对的示例卡，机器人规范作答；右边第一张示例卡打叉标错，机器人跟着输出错误答案" />

</Fig>

<KeyPoint title="上线前 review 示例，就像 review 代码">像审代码一样逐条查示例。看看分类和优先级有没有标反，字段名是不是下游要用的，这个例子用到真实工单上会不会冲突。</KeyPoint>

### 思维链：给模型一张草稿纸

<Fig caption="左边直接要答案：对错未知，无从查起；右边一步步想：每一步都可核对，错了能定位到哪步。">

<img src="/images/043/043-f3.webp" alt="左边机器人直接吐出一个答案球看不清对错，右边机器人用草稿纸写下 1、2、3 步骤最后得到答案" />

</Fig>

还是那个实习生。你请他算一笔账，他一下子报了个数。要是账对不上，你得从头算才能找到哪儿出了岔子。给他一张草稿纸，说「每一步先写下来，最后再报总数」，就能对着草稿查。

下面这道题，两轮淘汰的基数不一样。第一轮按 60 算，第二轮要用剩下的 45。先看模型会不会混用：

> 比赛共有 60 人报名。第一轮淘汰报名人数的四分之一，第二轮淘汰剩下人数的三分之一，第三轮又淘汰 12 人。剩下的人进入决赛，每人交 50 元报名费。决赛一共能收多少报名费？

**直接要答案（temperature=0）：**

```text
决赛共有 18 人，报名费一共 **900 元**。
```

**要求一步步想：**

```text
第一轮淘汰：60 ÷ 4 = 15 人
第一轮后剩下：60 − 15 = 45 人

第二轮淘汰：45 ÷ 3 = 15 人
第二轮后剩下：45 − 15 = 30 人

第三轮淘汰 12 人
第三轮后剩下：30 − 12 = 18 人

决赛报名费：18 × 50 = 900 元
```

直接问也答对了：18 人，900 元。一道题既然两种写法都能做对，还要不要让它写草稿？

1. **想核对过程，可以写。** 只有「18 人」，你看不出模型第二轮用的是 60 还是 45。把 60→45→30→18 列出来，十秒钟就能对一遍。批量跑几百条时，这些步骤也能帮你找出错在哪里。
2. **想提高正确率，要看题。** 题目步骤更多、约束更杂时，分步写可能有帮助。这道题不够难，两版都对；你的任务值不值得加，把两种写法都放到 044 的评测里跑跑看。

<KeyPoint title="CoT 的第一价值是透明，第二价值才是正确率">像财务计算、数据清洗、合规判断这类事，有时得拿着结果向别人解释。让模型列出能核对的中间步骤，发现不对也好回头查。</KeyPoint>

<KeyPoint title="别把「请一步步想」当万能咒语">如果本来就能直接答对，加一页草稿只会多花 token。拿自己的题测过，再决定留不留。</KeyPoint>

## 🧭 学完这章，你能干什么

- **分类、打标**：审核内容、分工单、给评论分类，都可以先挑几条典型例子，按你们的口径把结果标好。
- **固定文风**：比起只说「专业、简洁」，给两份你想要的答复让模型照着写。
- **核对计算**：对账、算折扣、做统计时，请模型写出中间结果，方便人去核算。
- **找错在哪一步**：结果不对，先请它把过程写出来。拿过程去对输入，比光猜原因有用。

## 🛠 动手试试（约 20 分钟）

把代码存成 `fewshot_lab.py`，用 `pip install requests` 装依赖，再配好环境变量。脚本会依次跑分类、错例和报名费这三组实验。

```python
# fewshot_lab.py —— few-shot 与思维链三组实验
import json, requests, os

URL = os.getenv("OPENAI_BASE_URL")   # 你的接口地址
KEY = os.getenv("OPENAI_API_KEY")    # 你的 key

def chat(messages, temperature=0.0):
    body = {"model": "gpt-5.4-mini", "messages": messages,
            "temperature": temperature, "max_tokens": 300}
    r = requests.post(f"{URL}/chat/completions", json=body,
                      headers={"Authorization": f"Bearer {KEY}"},
                      timeout=60)
    r.raise_for_status()
    return r.json()["choices"][0]["message"]["content"]

task = ("把这条用户反馈分类为 bug/需求/咨询 之一，"
        "并给优先级 高/中/低，输出一行 JSON。反馈：")

# 实验一：口径藏在示例里（测试句：CEO 闪退一次）
shots = [
    {"role": "user", "content": "反馈：App 图标在安卓 12 上显示成方块。"},
    {"role": "assistant", "content": '{"类别":"bug","优先级":"中"}'},
    {"role": "user",
     "content": "反馈：双 11 大促页面打不开，活动 2 小时后开始。"},
    {"role": "assistant", "content": '{"类别":"bug","优先级":"高"}'},
    {"role": "user", "content": "反馈：能不能加个夜间模式？"},
    {"role": "assistant", "content": '{"类别":"需求","优先级":"低"}'},
]
q_ceo = "我们 CEO 的手机打开 App 闪退了一次，他很生气。"
ask = lambda q: {"role": "user", "content": "反馈：" + q}

print("A 无示例：", chat([{"role": "user",
      "content": task + q_ceo}]))
print("B 有示例：", chat(shots + [ask(q_ceo)]))

# 实验二：错例带偏（在三个正确示例后面追加一条错例）
bad = shots + [
    {"role": "user", "content": "反馈：下单后物流一星期没动静。"},
    {"role": "assistant", "content": '{"类别":"bug","优先级":"高"}'},  # 物流慢 ≠ bug，埋个错
]
q_logi = "快递显示已发货但十天了还没到。"
print("C 错例带偏：", chat(bad + [ask(q_logi)]))

# 实验三：思维链（同一道多步题，两种问法）
q_math = ("比赛共有 60 人报名。第一轮淘汰报名人数的四分之一，"
          "第二轮淘汰剩下人数的三分之一，第三轮又淘汰 12 人。"
          "剩下的人进入决赛，每人交 50 元报名费。决赛一共能收多少报名费？")
print("D 直接问：", chat([{"role": "user",
      "content": "直接给答案，不要解释。" + q_math}]))
q_e = ("请一步一步算，每一轮之后都先写清剩下多少人，"
       "最后再算钱。" + q_math)
print("E 一步步：", chat([{"role": "user", "content": q_e}]))
```

**真实输出**（gpt-5.4-mini，temperature=0，2026-12 实测）：

```text
A 无示例： {"分类":"bug","优先级":"高"}
B 有示例： {"类别":"bug","优先级":"中"}
C 错例带偏： {"类别":"bug","优先级":"高"}
D 直接问： 决赛共有 18 人，报名费一共 **900 元**。
E 一步步： 第一轮淘汰：60 ÷ 4 = 15 人
第一轮后剩下：60 − 15 = 45 人

第二轮淘汰：45 ÷ 3 = 15 人
第二轮后剩下：45 − 15 = 30 人

第三轮淘汰 12 人
第三轮后剩下：30 − 12 = 18 人

决赛报名费：18 × 50 = 900 元
```

跑完先对比 A、B 的「分类」和「类别」，再看 C 有没有被新加的那条例子带偏。最后看看 E 里第二轮用的除数前面是哪个数；只有 D 的最终答案时，这一步是看不出来的。

<Anim caption="同一条反馈，三种示例集，模型的答案跟着变。看到最后：示例是标准，错的标准也是标准。">

<svg viewBox="0 0 740 470" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, Microsoft YaHei, sans-serif">
<rect x="0" y="0" width="740" height="470" fill="#FDFBF7"/>
<defs>
<g id="shotcard043a">
<rect width="196" height="52" rx="8"/>
<text x="98" y="21" text-anchor="middle" font-size="12">「大促页面打不开」</text>
<text x="98" y="40" text-anchor="middle" font-size="12" font-weight="bold">→ bug · 高</text>
</g>
<g id="shotcard043b">
<rect width="196" height="52" rx="8"/>
<text x="98" y="21" text-anchor="middle" font-size="12">「图标显示成方块」</text>
<text x="98" y="40" text-anchor="middle" font-size="12" font-weight="bold">→ bug · 中</text>
</g>
<g id="shotcard043c">
<rect width="196" height="52" rx="8"/>
<text x="98" y="21" text-anchor="middle" font-size="12">「加个夜间模式？」</text>
<text x="98" y="40" text-anchor="middle" font-size="12" font-weight="bold">→ 需求 · 低</text>
</g>
</defs>
<!-- ===== 帧1 无示例 ===== -->
<g id="f1">
<rect x="10" y="10" width="716" height="130" rx="12" fill="#EEF2FF"/>
<text x="30" y="42" font-size="16" font-weight="bold" fill="#3730A3">帧 1 · 没有示例</text>
<text x="30" y="68" font-size="13" fill="#4B5563">「CEO 的手机闪退了一次，他很生气」→ 该判什么优先级？</text>
<rect x="250" y="80" width="240" height="44" rx="8" fill="#fff" stroke="#A5B4FC"/>
<text x="370" y="107" text-anchor="middle" font-size="14" fill="#111827">靠常识 → <tspan fill="#DC2626" font-weight="bold">高</tspan>（CEO = 大事）</text>
</g>
<!-- ===== 帧2 正例口径 ===== -->
<g id="f2" opacity="0">
<rect x="10" y="155" width="716" height="130" rx="12" fill="#ECFDF5"/>
<text x="30" y="187" font-size="16" font-weight="bold" fill="#065F46">帧 2 · 给 3 个正例（口径藏进去了）</text>
<use href="#shotcard043a" x="30" y="200" fill="#D1FAE5" stroke="#34D399"/>
<use href="#shotcard043b" x="250" y="200" fill="#D1FAE5" stroke="#34D399"/>
<use href="#shotcard043c" x="470" y="200" fill="#D1FAE5" stroke="#34D399"/>
<text x="30" y="278" font-size="13" fill="#4B5563">同一句话，模型按示例口径 → <tspan fill="#059669" font-weight="bold">中</tspan>（单人偶发故障）</text>
</g>
<!-- ===== 帧3 错例带偏 ===== -->
<g id="f3" opacity="0">
<rect x="10" y="300" width="716" height="150" rx="12" fill="#FEF2F2"/>
<text x="30" y="332" font-size="16" font-weight="bold" fill="#991B1B">帧 3 · 多给一条错例</text>
<rect x="30" y="345" width="196" height="52" rx="8" fill="#FEE2E2" stroke="#F87171"/>
<text x="128" y="366" text-anchor="middle" font-size="12" fill="#7F1D1D">「物流慢三天没到」</text>
<text x="128" y="385" text-anchor="middle" font-size="12" font-weight="bold" fill="#DC2626">→ bug · 高（错标）</text>
<use href="#shotcard043b" x="250" y="345" fill="#D1FAE5" stroke="#34D399"/>
<use href="#shotcard043c" x="470" y="345" fill="#D1FAE5" stroke="#34D399"/>
<text x="30" y="428" font-size="13" fill="#4B5563">新反馈「快递十天没到」→ 跟着错判 <tspan fill="#DC2626" font-weight="bold">bug</tspan>：错的标准也是标准</text>
</g>
<!-- 时间轴 -->
<g font-size="11" fill="#9CA3AF">
<text x="30" y="462">帧1 常识</text><text x="240" y="462">帧2 口径</text><text x="450" y="462">帧3 带偏</text>
</g>
<!-- SMIL 轮播 -->
<animate href="#f1" attributeName="opacity" values="1;1;0;0;0;1" keyTimes="0;0.30;0.34;0.62;0.96;1" dur="9s" repeatCount="indefinite"/>
<animate href="#f2" attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.30;0.34;0.62;0.66;1" dur="9s" repeatCount="indefinite"/>
<animate href="#f3" attributeName="opacity" values="0;0;0;0;1;1" keyTimes="0;0.62;0.66;1" dur="9s" repeatCount="indefinite"/>
</svg>

</Anim>

下面每次只动一个地方，改完再跑：

1. 把大促页面那条例子的「高」改成「低」，重跑实验一。CEO 的工单还是「中」吗？
2. 物流错例仍标 `bug`，但优先级换成「低」。新来的物流工单会跟着它错在哪儿？
3. 在 D 的问法里加「如果计算复杂可以分步」。看看模型会不会真的列出中间步骤。

## ⚠️ 常见误区

<KeyPoint title="误区 1：例子越多越好">三条能分清边界的例子，比十条意思差不多的例子有用。重复的例子既占上下文，也可能让模型更偏向那一种判法。</KeyPoint>

<KeyPoint title="误区 2：示例随便写写就行，反正模型会理解">物流那条例子一标错，新来的物流工单也被归到了 bug。对照你们的规则先检查一遍，别指望模型看出来哪一条是笔误。</KeyPoint>

<KeyPoint title="误区 3：CoT 是万能药，什么任务都加一步思考">拿报名费那题来说，D 直接问就答对了。有很多步骤、或者结果得留着复查时，再试试分步写，拿 044 的方法测一下。</KeyPoint>

<KeyPoint title="误区 4：「一步步想」写了就等于 CoT 生效">如果模型还是只回「900 元」，就直接要求它列出每一轮结束后剩下多少人。也可以给一份写了过程的样例，再检查它有没有照着答。</KeyPoint>

## 🎯 本章小考

<Quiz n="1" q="实验一里，模型为什么把「CEO 闪退一次」判成了中优先级？">

三个例子提供了参照。偶尔发生、只影响一个人，和那条「App 图标显示成方块」更接近，所以它这次给了「中」。

</Quiz>

<Quiz n="2" q="prompt 里写字段名「分类」，示例里写「类别」，模型输出用了哪个？说明了什么？">

它用了「类别」，跟示例的字段名一样。示例除了告诉它怎么分，还让它看到结果该写成什么样。

</Quiz>

<Quiz n="3" q="怎么防止错例带偏？">

逐条对照正式口径，查分类、优先级和字段名。多给几个正确例子，也不能当作已有错例没问题。

</Quiz>

<Quiz n="4" q="什么任务最值得上思维链？">

计算分好几步、结果需要给别人核对，或者出了错得查到哪一步时，适合把过程写出来。像 D 那样能直接答对的题，就不用为了分步多花 token。

</Quiz>

<Quiz n="5" q="模型收到「请一步步想」却只回了答案，最有效的补救是什么？">

把「一步步想」换成「先列出每一轮之后剩下多少人」，或者给一份写了过程的 few-shot 示例。跑完看中间步骤是不是真的出现在答复里。

</Quiz>

## 📌 本章小结

<svg viewBox="0 0 740 260" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, sans-serif">
<rect x="0" y="0" width="740" height="260" fill="#FDFBF7"/>
<rect x="26" y="40" width="216" height="150" rx="12" fill="#eff6ff"/>
<rect x="41" y="58" width="30" height="30" rx="8" fill="#3b82f6"/>
<text x="56" y="79" font-size="15" fill="#fff" text-anchor="middle" font-weight="700">1</text>
<text x="82" y="79" font-size="15" font-weight="700" fill="#1e40af">示例 = 公司标准</text>
<text x="44" y="112" font-size="12.5" fill="#1f2937">口径藏在例子里</text>
<text x="44" y="134" font-size="12.5" fill="#1f2937">字段名也跟着示例走</text>
<text x="44" y="156" font-size="12.5" fill="#1f2937">3 个精准 &gt; 10 个重复</text>
<rect x="262" y="40" width="216" height="150" rx="12" fill="#fef2f2"/>
<rect x="277" y="58" width="30" height="30" rx="8" fill="#ef4444"/>
<text x="292" y="79" font-size="15" fill="#fff" text-anchor="middle" font-weight="700">2</text>
<text x="318" y="79" font-size="15" font-weight="700" fill="#991b1b">错例也是标准</text>
<text x="280" y="112" font-size="12.5" fill="#1f2937">模型不会怀疑示例</text>
<text x="280" y="134" font-size="12.5" fill="#1f2937">上线前 review 每个例子</text>
<text x="280" y="156" font-size="12.5" fill="#1f2937">格式靠例子锁死</text>
<rect x="498" y="40" width="216" height="150" rx="12" fill="#f0fdf4"/>
<rect x="513" y="58" width="30" height="30" rx="8" fill="#22c55e"/>
<text x="528" y="79" font-size="15" fill="#fff" text-anchor="middle" font-weight="700">3</text>
<text x="554" y="79" font-size="15" font-weight="700" fill="#166534">草稿纸（CoT）</text>
<text x="516" y="112" font-size="12.5" fill="#1f2937">答案对 ≠ 过程可信</text>
<text x="516" y="134" font-size="12.5" fill="#1f2937">可审计是保底价值</text>
<text x="516" y="156" font-size="12.5" fill="#1f2937">复杂任务才显威力</text>
<rect x="26" y="206" width="688" height="40" rx="10" fill="#fef3c7"/>
<text x="370" y="231" font-size="14" font-weight="700" fill="#92400e" text-anchor="middle">模型会成为你示例的样子，而不是你希望它成为的样子</text>
</svg>

<KeyPoint title="先把样例过一遍">给模型看示例之前，先核对每个标准答案。连「物流慢」都标成了 bug，模型照着做，下一条物流咨询就也可能进错队列。</KeyPoint>

---

加了示例或分步要求，别只拿一条跑得不错的结果判断有没有用。拿同一组题测两版 → [044 · Prompt 评测：让效果可量化](/04-把模型用明白/044-Prompt评测)
