---
title: 一次真实的 Agent 拆解
description: 不看概念，看代码。把一个能查天气、能算数的 Agent 从头拆到尾。
---

# 051 · 一次真实的 Agent 拆解

<div class="chapter-meta">
<span>⏱ 约 10 分钟</span>
<span>🧱 必修</span>
<span>前置：050 Agent与工具调用</span>
<span>💻 含代码</span>
</div>

<div class="box box-check">
<span class="box-title">⚡ 30 秒判断（会就跳）</span>

你自己手写过工具调用循环，知道 `tool_calls` 和 `tool` 角色怎么配对？

知道就跳去 [052 · MCP是什么：AI 的 USB-C](/05-让模型会用工具/052-MCP是什么)。
</div>

## 🧠 生活类比

你看过很多次别人炒菜。

翻锅、颠勺、加盐，每个动作你都认识。

**但你自己站到灶前，油一热就慌了**：先放哪个？火多大？什么时候算熟了？

<Analogy scene="看别人炒菜，和自己上手是两回事" limit="炒菜时你可以一边翻锅一边自己看火候、闻香味、尝咸淡；程序里拿主意的那一头完全看不到锅里，每做完一步都得等外面把结果写成纸条递回来，才能决定下一步放什么。">

自己站到灶前走完一整道菜，才会看清每一步怎么衔接：下葱姜、看香味出来、再倒菜、看断生了再加盐。动作本身都不陌生，难的是中间怎么一环扣一环。

走完这一遍，后面看任何复杂流程都不会发怵。

</Analogy>

## 🖼 图解：一轮完整对话里发生了什么

<Fig caption="管家不是一次干完三件事，是**办一件、回来打一个勾、再接着办**。这个「接单→跑腿→汇报」的循环，就是下面 SVG 里那个 while 循环的真实长相。">

![机器人管家拿着写着「查日历、发邮件、订会议室」的清单，第一项已打勾，站在日历、邮箱、会议室三扇门前，气泡写着「办完一件回来打一个勾」](/images/051/051-f5.webp)

</Fig>

<Fig caption="Agent 不是模型的新能力，是你在外面套的一个 while 循环。模型只负责「说要调什么」，执行和回填都是你的代码干的。">

<svg viewBox="0 0 780 480" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Agent执行while循环的五步过程：提问、申请调用工具、代码执行、结果回填与继续循环">
<defs>
<marker id="ah5" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
<path d="M0,0 L9,3.5 L0,7 z" fill="var(--vp-c-brand-1)"/>
</marker>
</defs>
<rect x="40" y="30" width="700" height="52" rx="8" fill="var(--ez-brand-soft)" stroke="var(--vp-c-brand-1)" stroke-width="2"/>
<text x="66" y="62" font-size="14" fill="var(--vp-c-text-1)">① 你问：「北京现在几度？比上海高多少？」</text>
<rect x="40" y="100" width="700" height="66" rx="8" fill="var(--ez-brand-soft)" stroke="var(--vp-c-brand-1)" stroke-width="2"/>
<text x="66" y="126" font-size="14" fill="var(--vp-c-text-1)">② 模型回答：「我要用 get_weather，参数 city=北京」</text>
<text x="66" y="150" font-size="13" fill="var(--vp-c-text-2)">注意：它没有回答天气，它申请调用工具（finish_reason = tool_calls，意思是「这轮先别答，我要用工具」）</text>
<rect x="40" y="184" width="700" height="66" rx="8" fill="var(--ez-brand-soft)" stroke="var(--ez-hands-on)" stroke-width="2"/>
<text x="66" y="210" font-size="14" fill="var(--vp-c-text-1)">③ 你的代码执行 get_weather("北京") → 得到 12℃</text>
<text x="66" y="234" font-size="13" fill="var(--vp-c-text-2)">这一步是 Python 在跑，不是模型在跑。模型只会「说要调」</text>
<rect x="40" y="268" width="700" height="66" rx="8" fill="var(--ez-brand-soft)" stroke="var(--vp-c-brand-1)" stroke-width="2"/>
<text x="66" y="294" font-size="14" fill="var(--vp-c-text-1)">④ 把结果塞回对话：「role=tool，content=12℃」</text>
<text x="66" y="318" font-size="13" fill="var(--vp-c-text-2)">模型现在才「看见」这个数字</text>
<rect x="40" y="352" width="700" height="66" rx="8" fill="var(--ez-brand-soft)" stroke="var(--vp-c-brand-1)" stroke-width="2"/>
<text x="66" y="378" font-size="14" fill="var(--vp-c-text-1)">⑤ 模型又说：「我要用 get_weather，city=上海」</text>
<text x="66" y="402" font-size="13" fill="var(--vp-c-text-2)">循环回到第 ② 步——这就是 Agent 的全部秘密</text>
<text x="390" y="452" text-anchor="middle" font-size="14" fill="var(--vp-c-text-1)">② → ③ → ④ 反复，直到模型说「我不需要工具了」</text>
</svg>

</Fig>

<KeyPoint title="这张图最容易被看漏的一步">

第 ③ 步。

模型不会亲自去查天气，它只是生成了一段结构化文本，表达「我想调 get_weather，参数是北京」。

**真正执行的是你的代码。** 所以工具能干什么、不能干什么，是你能控制的，不是模型能决定的。
</KeyPoint>

## 🧪 动手 40 分钟：把这一圈自己走完

「拆解」不能光看。这一页把那一圈拆成三段代码：**写工具 → 告诉模型 → 跑循环**。三段都在本机跑过，报错原文也在里面。

### 第一步：写工具函数

工具就是一个普通的 Python 函数。没有魔法。

```python
import json


def get_weather(city: str) -> str:
    """查询城市当前天气。真实项目里这里调天气 API。"""
    fake_db = {
        "北京": {"temp": 12, "desc": "晴"},
        "上海": {"temp": 19, "desc": "多云"},
        "广州": {"temp": 26, "desc": "阴"},
    }
    if city not in fake_db:
        return json.dumps({"error": f"没有 {city} 的数据"}, ensure_ascii=False)

    data = fake_db[city]
    return json.dumps(data, ensure_ascii=False)


def get_distance(city_a: str, city_b: str) -> str:
    """查询两座城市之间的直线距离（公里）。"""
    fake = {("北京", "上海"): 1067, ("上海", "北京"): 1067}
    km = fake.get((city_a, city_b))
    if km is None:
        return json.dumps({"error": "没有这两座城市的距离数据"}, ensure_ascii=False)
    return json.dumps({"km": km}, ensure_ascii=False)
```

<div class="box box-warning">
<span class="box-title">⚠️ 两个必须遵守的约定</span>

**① 返回值必须是字符串，而且最好是 JSON。**

接口里的 `tool` 消息 `content` 需要传字符串。直接把 Python 的 `dict` 或自定义对象塞进去，接口通常会报类型校验错；就算被外层强行转成 `str()`，自定义对象也只会变成 `<ClassName object at 0x...>` 这种无意义地址，`dict` 则会带上单引号而非标准 JSON，模型很难稳定解析。

**② 出错也要返回字符串，不要抛异常。**

模型需要知道「工具失败了」，它才能换个办法。你抛异常，整个循环就断了。

**「返回错误信息」和「抛出异常」是两回事**：前者模型能应对，后者你的程序直接崩。

</div>

### 第二步：告诉模型有哪些工具

模型不知道你写了什么函数。你得用它能读懂的方式描述一遍。

```python
tools = [
    {
        "type": "function",
        "function": {
            "name": "get_weather",
            "description": "查询某个城市当前的天气和温度。当用户问天气、气温、冷热时使用。",
            "parameters": {
                "type": "object",
                "properties": {
                    "city": {
                        "type": "string",
                        "description": "城市名，例如「北京」「上海」。必须是中文城市名。",
                    }
                },
                "required": ["city"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_distance",
            "description": "查询两座中国城市之间的直线距离，单位公里。",
            "parameters": {
                "type": "object",
                "properties": {
                    "city_a": {"type": "string", "description": "起点城市"},
                    "city_b": {"type": "string", "description": "终点城市"},
                },
                "required": ["city_a", "city_b"],
            },
        },
    },
]
```

<div class="box box-hands-on">
<span class="box-title">🛠 这段 JSON 就是模型的「说明书」</span>

模型看不到你的代码，它只看到这份 JSON。

**`description` 写得含糊，模型就会用错工具或者不用。**

对比一下：

- ❌ `"查询天气"` —— 什么时候用？问气温算不算？问未来一周算不算？
- ✅ `"查询某个城市当前的天气和温度。当用户问天气、气温、冷热时使用。"` —— 边界清楚了

这是 Agent 调优**性价比最高的一件事**：改描述，不改代码。

</div>

### 第三步：写那个循环

下面这段约 60 行的主循环把前面两步串成完整 Agent（示例使用 `gpt-4o-mini`，可按当前 API 文档替换为任意支持工具调用的模型 ⏳）：先建好函数名到 Python 函数的映射表 `TOOL_IMPL` 和初始对话历史；再进入最多 6 轮的 `for` 循环，每轮问模型、看 `finish_reason` 决定结束还是派活；最后把每个工具结果以 `role: "tool"` 塞回历史。

读代码时重点盯两处：一是 `messages.append(msg)` 把模型的调用申请原样记回历史，二是 `json.loads` 与函数调用都放进 `try/except`，防止模型吐出残缺 JSON 或非法参数把整个循环撞崩。

```python
import json
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()
client = OpenAI()

# 把函数名映射到真正的函数
TOOL_IMPL = {
    "get_weather": get_weather,
    "get_distance": get_distance,
}

messages = [
    {"role": "system", "content": "你是一个助手。需要查数据时必须调用工具，不要凭记忆回答。"},
    {"role": "user", "content": "北京现在几度？比上海高还是低？"},
]

for round_no in range(6):        # 最多 6 轮，防止死循环
    resp = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=messages,
        tools=tools,
        temperature=0,
    )
    msg = resp.choices[0].message
    finish = resp.choices[0].finish_reason

    print(f"--- 第 {round_no + 1} 轮，finish_reason = {finish} ---")

    # 情况一：它不再要工具，直接给了答案
    if finish == "stop":
        print("最终回答：", msg.content)
        break

    # 情况二：它要调工具
    if finish == "tool_calls":
        messages.append(msg)      # 把它的「申请」原样放回历史

        for call in msg.tool_calls:
            name = call.function.name
            fn = TOOL_IMPL.get(name)
            if fn is None:
                result = json.dumps({"error": f"没有名为 {name} 的工具"}, ensure_ascii=False)
            else:
                try:
                    args = json.loads(call.function.arguments)
                    if not isinstance(args, dict):
                        raise ValueError("工具参数必须是 JSON 对象")
                    print(f"  调用 {name}({args})")
                    result = fn(**args)
                except Exception as e:
                    result = json.dumps({"error": str(e)}, ensure_ascii=False)

            print(f"  返回 {result}")

            # 把结果塞回对话，role 是 tool，必须带 tool_call_id
            messages.append({
                "role": "tool",
                "tool_call_id": call.id,
                "content": result,
            })
```

<div class="box box-hands-on">
<span class="box-title">🛠 你会看到什么</span>

```text
--- 第 1 轮，finish_reason = tool_calls ---
  调用 get_weather({'city': '北京'})
  返回 {"temp": 12, "desc": "晴"}
--- 第 2 轮，finish_reason = tool_calls ---
  调用 get_weather({'city': '上海'})
  返回 {"temp": 19, "desc": "多云"}
--- 第 3 轮，finish_reason = stop ---
最终回答： 北京现在 12℃，上海 19℃。北京比上海低 7℃。
```

三轮，两次工具调用，一次总结。

注意它自己算出了「低 7℃」，这种简单减法它算得对，但复杂计算还是得给它一个计算器工具。

</div>

### 三个必须写对的细节

<div class="box box-warning">
<span class="box-title">① `messages.append(msg)` 不能漏</span>

那一步把模型的「我要调工具」这条消息放回历史。

**漏了会怎样？** 后面的 `tool` 消息找不到对应的 `tool_call_id`，接口直接报错：

```text
An assistant message with 'tool_calls' must be followed by tool messages
responding to each 'tool_call_id'.
```

这个报错我第一次遇到时完全看不懂。记住它长什么样，能省半小时。

</div>

<div class="box box-warning">
<span class="box-title">② `tool_call_id` 必须一一对应</span>

一次可能返回多个工具调用（模型可以一口气说「我要同时查北京和上海」）。

这时候要给**每一个**都回一条 `tool` 消息，`tool_call_id` 各自对上。

顺序不重要，ID 对得上就行。

</div>

<div class="box box-warning">
<span class="box-title">③ 循环上限必须有</span>

`for round_no in range(6)` 不是可选项。

没有上限的 Agent 会陷入死循环：调工具 → 结果不满意 → 再调 → 还是不满意……

**这会产生真实账单。** 见过有人一夜之间跑掉几百美元，就是因为循环没有刹车。

</div>

### 为什么要用 `finish_reason` 判断，而不是看 `content`

新手常见写法：

```python
if msg.content:      # 有内容就当它答完了
    break
```

这个判断是错的。

模型在申请调工具时，`content` 可能是 `None`，也可能是空字符串，有时候甚至会给一段解释性文字（"我来查一下天气"）。

在 Chat Completions 接口里，最可靠的判断依据是 `finish_reason`（部分兼容接口或并发场景可一并检查 `msg.tool_calls` 是否非空）：

| 值 | 意思 | 该怎么办 |
| --- | --- | --- |
| `stop` | 正常说完 | 结束循环，输出 `content` |
| `tool_calls` | 要调工具 | 执行 + 回填，继续循环 |
| `length` | 被长度截断 | 继续也接不上，应该报错或者让用户重新问 |
| `content_filter` | 被安全策略拦了 | 告知用户，不要重试 |

<div class="box box-hands-on">
<span class="box-title">🛠 加一道重复检测</span>

除了轮数上限，还该检测「它在原地打转」：

```python
seen = set()
stopped = False

# ……（上面发请求、判断 finish_reason 的部分不变）

for call in msg.tool_calls:
    try:
        parsed_args = json.loads(call.function.arguments)
    except json.JSONDecodeError:
        parsed_args = call.function.arguments
    key = json.dumps([call.function.name, parsed_args],
                     sort_keys=True, ensure_ascii=False)
    if key in seen:
        print("检测到重复调用，中止")
        stopped = True
        break
    seen.add(key)
# 内层 break 后在外层循环检查：if stopped: break
```

**同样的工具、同样的参数调两次，说明它卡住了。** 这时候继续跑只是烧钱。注意要把 `arguments` 先 `json.loads` 解析成对象再按 `sort_keys=True` 序列化，否则同一组参数换个键序会被当成不同调用；并且命中后要一起跳出外层循环，避免留着半截未回填的 `tool_calls` 继续发请求。

</div>

### 一个真实的翻车场景

<div class="box box-warning">
<span class="box-title">工具描述写得太宽，模型乱用</span>

假设你把 `get_weather` 的描述写成：

```text
"description": "获取信息"
```

然后问「今天适合穿什么」。

模型可能会调 `get_weather(city="今天")` —— 因为它以为这个工具能查到任何「信息」。

**更糟的情况**：你有 `delete_file` 和 `search_file` 两个工具，描述都写得很含糊。模型可能拿 `delete_file` 去「查找」。

**工具描述不是文档，是给模型的指令。** 写的时候要假设对方只看这一句话。

</div>

<Fold title="多个工具可以并行调用吗">

可以，而且推荐。

模型可以在一次响应里返回多个 `tool_calls`（比如「同时查北京和上海」）。你的代码可以：

- **串行执行**：一个个跑，简单但慢
- **并行执行**：用 `concurrent.futures` 或 `asyncio` 同时跑

对于独立的查询（查两个城市的天气），并行能把两倍的等待变成一倍。

```python
from concurrent.futures import ThreadPoolExecutor

def run_one(call):
    fn = TOOL_IMPL.get(call.function.name)
    if fn is None:
        return json.dumps({"error": f"没有名为 {call.function.name} 的工具"}, ensure_ascii=False)
    try:
        args = json.loads(call.function.arguments)
        return fn(**args)
    except Exception as e:
        return json.dumps({"error": str(e)}, ensure_ascii=False)

with ThreadPoolExecutor() as pool:
    results = list(pool.map(run_one, msg.tool_calls))
# 回填时用 zip(msg.tool_calls, results) 逐条对应各自的 call.id
```

**注意**：只在工具之间**没有依赖**时才能并行。如果第二个工具要用第一个的结果，必须串行。

</Fold>

<Quiz n="1" q="模型说「我要调用 get_weather(city='北京')」，这句话是模型执行了查询吗？">

**不是。**

模型只生成了一段文本（结构化的文本），表达「我想调这个工具、参数是这个」。

真正去查天气的是**你的 Python 代码**。

理解这一点非常重要，因为这意味着：**工具的权限、限制、审计，全在你的控制下**。模型不能绕过你写的函数去干别的。

</Quiz>

<Quiz n="2" q="为什么 `messages.append(msg)` 那一步不能省？">

因为 `tool` 角色的消息必须回复某一条 `tool_calls`。

你不把模型那条「申请」放回历史，后面塞进去的 `tool` 消息就没有对应的 ID，接口会报错拒绝。

**这就像回信必须引用原信**：没有原信，回信就悬空了。

</Quiz>

<Quiz n="3" q="如果工具返回了错误（比如查不到城市），应该抛异常还是返回错误信息？">

**返回错误信息。**

```python
return json.dumps({"error": "没有这个城市的数据"}, ensure_ascii=False)
```

理由：模型看到错误信息，可以换个办法（比如问用户「您说的是哪个城市？」）。

抛异常的话，整个循环崩了，用户什么都得不到。

**把「失败」当成一种正常的返回值**，这是 Agent 设计里的核心思想。

</Quiz>

## ⚠️ 常见误区

<div class="box box-warning">
<span class="box-title">误区一：以为 Agent 是模型的新能力</span>

不是。Agent 就是「模型 + 工具定义 + 一个循环 + 你写的执行代码」。

换任何一个支持工具调用的模型，同样的循环照样跑。

**框架（LangChain 之类）封装的就是这个循环**，加了一些便利，但本质没变。

</div>

<div class="box box-warning">
<span class="box-title">误区二：以为工具越多越好</span>

工具越多，模型选错的概率越大。

而且每个工具的 JSON 定义都要占 token，你给 20 个工具，每次请求光描述就要消耗几千 token。

经验：**单次对话给模型的工具控制在 5~10 个以内**。要更多，就按场景分组，或者用 MCP 按需加载（[052 · MCP是什么：AI 的 USB-C](/05-让模型会用工具/052-MCP是什么)）。

</div>

<div class="box box-warning">
<span class="box-title">误区三：以为循环次数越多越好</span>

轮数多了，成本和延迟都上去，而且模型容易「想太多」。

**6 轮对绝大多数任务够用。** 需要十几轮的任务，通常说明工具设计得太大或者任务该拆。

</div>

## 🎯 自测

<div class="box box-hands-on">
<span class="box-title">🎯 三十分钟检验</span>

**1. 把上面的代码跑通**。

先跑通再说别的。

**2. 加第三个工具 `get_time(city)`，返回该城市的当前时间。**

跑「北京现在几点，天气怎么样」，看它会不会两个工具都调。

**3. 故意把 `get_weather` 的描述改坏**（改成「获取信息」），再跑同样的问题。

观察它会不会用错。**亲眼看到「描述决定行为」，比读十遍理论有用。**

**4. 试试问它「北京到上海多远，天气分别怎么样」，这需要三个工具调用。**

看它的循环能跑几轮，最终答案对不对。

</div>

<KeyPoint title="拆完之后你应该有的体感">

Agent = **模型（决定调什么）+ 工具（你写的函数）+ 循环（你写的 while）+ 边界（轮数、超时、重复检测）**。

没有任何神秘部分。你做不出来，通常不是因为不懂原理，是因为没把这几块拼起来过。
</KeyPoint>

---

**下一页** → 天气工具和计算器能不能用同一种方式接进来？[052 · MCP是什么：AI 的 USB-C](/05-让模型会用工具/052-MCP是什么)
