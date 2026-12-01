# 043 · few-shot 与思维链：给例子、给草稿纸

上一章你学会了用系统提示给模型「人设」，让它知道自己是谁。但很快你会发现新问题：明明规则写了三行，模型输出还是自说自话——分类的口径和你想的不一样，字段名和你要的不一样。这一章教你两件 Prompt 工程里性价比最高的武器：**few-shot**（在提示里塞几个做好的例子）和**思维链**（让它把过程写出来）。

它们背后是同一个朴素道理：**对模型来说，「看三个做好的样子」远比「读十条规矩」管用。**

## ✅ 30 秒判断：这章能解决你的问题吗

- 想让模型按**你公司的口径**做事（什么算高优先级、什么算违规），写了规则它还是按常识自作主张？
- 听说「一步步想」很神，试了发现简单题它直接就答对了，不知道 CoT 到底图什么？
- 给模型的例子里有一个是错的，结果它把后面全带偏了，你还没发现？

如果有一条戳中你，往下看。

> 💡 **一句话定义**
> **few-shot**：在提示里附上 2~5 个「输入→标准输出」的完整例子，让模型照着做。
> **思维链（Chain-of-Thought，CoT）**：要求模型把中间步骤写出来，再给最终答案。
> 规则管不住模型的时候，给它看做好的样子；过程可疑的时候，给它一张草稿纸。

## 📖 正式解释

### 给例子：模型眼里的「公司标准」

想象你带一个刚入职的实习生处理客户反馈。你有两种带法：

**带法一（讲规则）**：发他一本《反馈处理规范》，第 3 页写了「影响面大的故障算高优先级」。他看完点点头，然后遇到具体问题还是来问你。

**带法二（给例子）**：丢给他三个处理完的工单：「图标显示成方块→bug/中」「大促页面打不开→bug/高」「加夜间模式→需求/低」，说"照这个标准来"。他立刻就能独立干活——**因为你已经把你的判断标准，藏在例子里传给了他。**

模型就是那个实习生。prompt 里写十条规则，不如放三个例子。

<Fig caption="左边：口头讲了十条规则；右边：给三个做好的例子看一眼。模型和实习生一样——照着做，永远比听着做学得快。">

<img src="/images/043/043-f1.webp" alt="左边一个机器人对着写满规则的墙挠头困惑，右边一个机器人看着三张做好的示例卡片恍然大悟" />

</Fig>

我们实测过这件事。任务：给用户反馈分类、定优先级。测试反馈是一条**边界情况**：

> 我们 CEO 的手机打开 App 闪退了一次，他很生气。

按常识，CEO + 生气 → 你会判「高优先级」。但假设你公司的口径其实是「**单人偶发故障只算中**，影响面大、涉及钱或 deadline 才算高」——这条口径没有明说，只藏在三个示例里：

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

两处差异，全是示例教的：

| 对比点 | 无示例 | 有示例 | 说明 |
| --- | --- | --- | --- |
| 优先级 | 高 | **中** | 常识判「CEO 生气=高」；示例口径判「偶发单点=中」 |
| 字段名 | 分类 | **类别** | prompt 里写的是「分类为」，示例里写的是「类别」——模型跟了示例 |

<KeyPoint title="示例教的不只是格式，是判断口径">很多人以为 few-shot 只是让输出「长得像」。实测说明：模型会把示例当成「公司标准」来执行——示例里什么算「中优先级」，它就按什么算。你把口径写进规则它未必听，藏进例子它照办。</KeyPoint>

<KeyPoint title="示例还顺手锁死了字段名和格式">我们的 prompt 里写的字段名是「分类」，示例里是「类别」——模型输出用了「类别」。示例对格式的约束力比文字指令更强，因为对模型来说，**例子就是最具体的指令**。</KeyPoint>

<Fig caption="few-shot 的本质：把「输入 → 标准输出」的对子摆给模型看。字段名、口径、格式，全在对子里。">

<img src="/images/043/043-f2.webp" alt="三张卡片每张上半写输入下半写输出，旁边一张考题卡片正待模型作答" />

</Fig>

那示例具体该怎么写？记住三个字：**对、盖、省**。

- **对齐**：例子的输入格式要和真实输入一模一样。例子以「反馈：」开头，真实提问也要以「反馈：」开头。
- **覆盖**：口径的**边界**要进示例。「大促打不开→高」和「夜间模式→低」之间那条线，正是模型最需要的参照。
- **精简**：每个例子都是要付费的 token。3 个精准例子 > 10 个重复例子。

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

few-shot 强大的另一面是：**示例是标准，错的标准也是标准。**

我们在三个示例里故意埋了一个错的——「下单后物流一星期没动静」被标成了 `bug`（物流问题其实该算咨询或其他）。然后问一条新反馈：

> 快递显示已发货但十天了还没到。

模型的回答：

```text
{"类别":"bug","优先级":"高"}
```

它不光没发现示例错了，还**顺着错的口径**把物流问题判成了 bug——优先级也跟着「对客户影响大」的逻辑给了高。一个错例，带偏一片。

<Fig caption="三个例子全对时，模型照标准执行；第一个例子就错，标准就跟着错——它不会怀疑你给的样子。">

<img src="/images/043/043-f4.webp" alt="左边三张全对的示例卡，机器人规范作答；右边第一张示例卡打叉标错，机器人跟着输出错误答案" />

</Fig>

<KeyPoint title="上线前 review 示例，就像 review 代码">代码有 bug 会算错数，示例有错会教坏模型——而且模型错得理直气壮，因为「标准就是这样」。给模型看例子之前，先把每个例子自己过一遍：分类对不对、字段名对不对、有没有和真实场景冲突的地方。</KeyPoint>

### 思维链：给模型一张草稿纸

few-shot 管的是「做得像不像」，思维链管的是「想得对不对」。

<Fig caption="左边直接要答案：对错未知，无从查起；右边一步步想：每一步都可核对，错了能定位到哪步。">

<img src="/images/043/043-f3.webp" alt="左边机器人直接吐出一个答案球看不清对错，右边机器人用草稿纸写下 1、2、3 步骤最后得到答案" />

</Fig>

还是那个实习生。你让他算一笔账，他「唰」地报出一个数——对不对你不知道，错了也查不出哪里错。另一种带法是给他一张草稿纸：「把每一步先写出来，最后再给答案。」这样即使结果错了，你也能一眼看到是哪步错的。

我们用一道多步干扰题实测（注意里面有两个陷阱：第一轮「报名人数的 1/4」算的是 60 的 1/4，第二轮「剩下人数的 1/3」算的却是 45 的 1/3——基数变了）：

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

注意一个诚实的事实：**这道题直接问也对了**（18 人、900 元都对）。现在的模型在简单题上，不需要草稿纸也能答对。那 CoT 到底图什么？

图两件事：

1. **过程可审计**。直接问给的是「18 人」——这个 18 是算出来的还是蒙的？无从知晓。CoT 把 60→45→30→18 每一步摊开，你 10 秒就能核对完。批量跑几百条数据时，「对但不知道怎么对的」和「对且每步可查」是两种完全不同的信任等级。
2. **复杂任务上的正确率**。步骤更长、数字更多、约束更绕的时候，直接问的出错率会明显上升——那时候草稿纸就从「锦上添花」变成「刚需」。本章实验的题对现代模型还不够绕，所以两版都对；但你在第 4 章末尾会看到，评测的意义正是搞清楚「我的任务到底需不需要」。

<KeyPoint title="CoT 的第一价值是透明，第二价值才是正确率">「答案对不对」只有模型知道，「每一步怎么来的」写出来才可审计。需要向人解释、需要事后核查、需要定位错误的场景（财务计算、数据清洗、合规判断），CoT 是必选项不是可选项。</KeyPoint>

<KeyPoint title="别把「请一步步想」当万能咒语">简单题直接问一样对（本章实验就是证据），步骤少的任务加 CoT 只是白花 token。它是否真的降错率，要用 044 的评测方法量出来，而不是靠感觉。</KeyPoint>

## 🧭 学完这章，你能干什么

- **统一分类/打标口径**：内容审核、工单分派、评论分类——把公司的判断标准藏进 3 个例子，替代写不完的规则。
- **固定输出文风**：想让模型模仿某种语气，给例子比写「要专业、要简洁」管用得多。
- **给计算类任务加审计**：财务对账、折扣计算、数据统计，让模型把中间步骤写出来，每一步人能查。
- **排查「模型为什么这么答」**：答错了别猜，先让它写过程，一眼定位错在哪步。

## 🛠 动手试试（约 20 分钟）

把下面的脚本存成 `fewshot_lab.py`，装好依赖（`pip install requests`），配好环境变量就能跑。它完整复现本章三组实验。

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

# 实验二：错例带偏（第 1 个示例故意把物流问题标成 bug）
bad = shots.copy()
bad[1] = '{"类别":"bug","优先级":"高"}'   # 物流慢 ≠ bug，埋个错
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

逐行解读：

- **A vs B**：优先级从「高」变「中」——示例口径压过了常识直觉；字段名从「分类」变「类别」——模型跟的是示例不是 prompt 文字。
- **C**：埋了错例之后，模型把物流问题判成 bug，还给了高优先级——错例被完整学走。
- **D vs E**：答案一样，但 E 的每一步可核对。D 那个「18 人」是算出来的还是猜的？没人知道。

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
<text x="30" y="332" font-size="16" font-weight="bold" fill="#991B1B">帧 3 · 示例里埋一个错的</text>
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

**试一试**（改完重新跑，观察输出变化）：

1. 把示例 2 的「大促页面打不开→高」改成「→低」，重跑实验一——测试句还会判「中」吗，还是会跟着降？
2. 把错例改得更隐蔽：字段对但优先级错（「物流慢→bug/低」），模型还会跟错吗？
3. 给实验三的 D 问法加上「如果计算复杂可以分步」，看回答会不会自动变成 CoT。

## ⚠️ 常见误区

<KeyPoint title="误区 1：例子越多越好">每个例子都在花 token、占上下文。口径覆盖比数量重要：3 个覆盖了边界的例子，胜过 10 个大同小异的例子。例子有重复时，模型还会把重复的权重放大。</KeyPoint>

<KeyPoint title="误区 2：示例随便写写就行，反正模型会理解">实验三证明恰恰相反：模型不会「理解」你的笔误，它会把错例当成标准执行。示例要像上线代码一样过 review——毕竟它决定着线上输出的口径。</KeyPoint>

<KeyPoint title="误区 3：CoT 是万能药，什么任务都加一步思考">本章实验 D 直接问也是对的——简单任务加 CoT 只是多花 token，还让输出变啰嗦。CoT 的收益要在多步推理、需要审计的任务上才兑现；有没有兑现，用 044 的评测说话。</KeyPoint>

<KeyPoint title="误区 4：「一步步想」写了就等于 CoT 生效">模型可能只回复「答案：900 元」——咒语写了不等于照做。验证方法很简单：看输出里有没有中间步骤。没有的话，把要求写得更具体（「先列出每一轮之后剩下多少人」），或用 few-shot 给一个带过程的示例示范格式。</KeyPoint>

## 🎯 本章小考

<Quiz n="1" q="实验一里，模型为什么把「CEO 闪退一次」判成了中优先级？">

prompt 文字里没有任何优先级规则——模型是从 3 个示例里读出了「什么算中、什么算高」的口径，并按它执行。示例就是模型眼里的公司标准，哪怕这条标准你从没明说过。

</Quiz>

<Quiz n="2" q="prompt 里写字段名「分类」，示例里写「类别」，模型输出用了哪个？说明了什么？">

用了「类别」。示例不只是口径教材，也是格式模板——对模型来说，例子是最具体的指令，格式约束力比文字更强。想让输出长什么样，给例子比写形容词管用。

</Quiz>

<Quiz n="3" q="怎么防止错例带偏？">

像 review 代码一样 review 示例：上线前逐条核对分类、优先级、字段名。模型没有「怀疑示例」的能力（实测它照着错例执行），加提醒、堆数量都不可靠，唯一的办法是保证示例本身是对的。

</Quiz>

<Quiz n="4" q="什么任务最值得上思维链？">

三类：多步计算（每步都可能错）、需要向人解释或事后审计（财务、合规）、错误成本高且要能定位错在哪一步的场景。简单任务直接问就够了——本章实验 D 就是证据，加了反而费 token。

</Quiz>

<Quiz n="5" q="模型收到「请一步步想」却只回了答案，最有效的补救是什么？">

把弱指令换成具体动作（「先列出每一轮之后剩下多少人」），或者干脆给一个带完整过程的 few-shot 示例示范格式。验证方式：看输出里有没有中间步骤——咒语写了不等于照做，永远以实际输出为准。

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

<KeyPoint title="最后一句">给模型看例子之前，先自己检查一遍例子——模型会成为你的示例的样子，而不是你希望它成为的样子。</KeyPoint>

---

例子有了、草稿纸有了，下一章解决「怎么知道这些招到底有没有用」：给 Prompt 建一套评测，让每次改动都有数据背书 → [044 · Prompt 评测：让效果可量化](./044-Prompt评测)
