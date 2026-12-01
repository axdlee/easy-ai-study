# 057 · Agent与工具调用：模型开始动手

<box-check>

**30 秒判断**：前面十章模型都只动嘴——你问它答。这一章给它接上**工具**：它能发起「帮我查一下天气」的请求、等你执行完把结果喂回来、再基于真实数据回答。模型（大脑）+ 工具（手脚）+ 循环（看结果再想）= **Agent**。

</box-check>

## 一句话定义

<box-analogy>

普通对话像**问一个坐在玻璃房里的顾问**：他只能凭记忆回答，出不了门查资料。Agent 像**给顾问配了一位助理**：顾问写下「去帮我查下成都天气」的纸条递出去，助理跑腿查完把结果递回来，顾问看完纸条再给你完整建议。顾问（模型）从头到尾没离开玻璃房——动脑的是他，跑腿的是助理（你的代码）。

</box-analogy>

## 不给工具 vs 给工具：同一句话的两种命运

先看实验。问模型「成都今天适合穿什么？」——它没有实时天气，看它怎么办：

```python
import json, os, urllib.request

URL = os.environ['OPENAI_BASE_URL'].rstrip('/')
KEY = os.environ['OPENAI_API_KEY']

def chat(messages, tools=None):
    body = {'model': 'gpt-5.4-mini',
            'temperature': 0, 'messages': messages}
    if tools:
        body['tools'] = tools
    req = urllib.request.Request(
        URL + '/chat/completions',
        data=json.dumps(body).encode(),
        headers={'Authorization': 'Bearer ' + KEY,
                 'Content-Type': 'application/json'})
    return json.loads(
        urllib.request.urlopen(req, timeout=60).read())
```

**实验 A：不给工具，直接问**：

```text
我这边无法查看成都今天的实时天气。你把今天的气温和
是否下雨发我，我可以帮你具体搭配。

如果是成都常见的阴雨天，建议穿透气短袖或薄长袖，外搭
一件轻薄外套，带把折叠伞；早晚再根据气温加减。
finish_reason: stop
```

模型很诚实：承认查不到，只给「泛泛的常识建议」——它**没法动手**，只能动嘴。

**实验 B：声明了 get_weather 工具，同一句问**：

```text
finish_reason: tool_calls
content: None
tool_calls: [{"id": "call_1c258014863d4ab08a12611371821ace",
  "type": "function",
  "function": {"name": "get_weather",
    "arguments": "{\"city\":\"成都\",\"date\":\"今天\"}"}}]
```

同一个模型、同一句话，行为完全变了：它不再猜，而是发回一张**结构化的「请求卡」**——要调 `get_weather`、参数是 `{"city": "成都", "date": "今天"}`。注意 `content` 是 `None`（这次它一个字都没对你说），`finish_reason` 变成 `tool_calls`（意思：我在等你执行工具）。

<Fig caption="请求卡：模型举起一张写着调用的卡片递给你——它只负责「发起」，接不接、怎么执行都在你手里。">

<img src="/images/057/057-f2.webp" alt="模型递出工具调用请求卡" />

</Fig>

<KeyPoint title="工具调用不是模型「执行」，而是模型「点菜」">模型从头到尾只输出一张 JSON 请求卡，真正的执行发生在**你的代码**里。你可以真的查天气，也可以随便返回什么——模型只是看结果说话。所以「给模型接工具」的本质是：**你们约定一套点菜格式，它负责点菜，你负责上菜**。</KeyPoint>

## 完整的一圈：点菜 → 上菜 → 再动脑

实验 C 把循环走完整：模型点菜 → 你「假装」执行工具 → 把结果喂回 → 模型给最终回答：

```python
# （接上文的 chat 函数与 TOOLS 定义）
TOOLS = [{
    'type': 'function',
    'function': {
        'name': 'get_weather',
        'description': '查询某城市某天的天气',
        'parameters': {
            'type': 'object',
            'properties': {
                'city': {'type': 'string',
                         'description': '城市名'},
                'date': {'type': 'string',
                         'description': '日期，如 今天/明天'}
            },
            'required': ['city']
        }
    }
}]

messages = [{'role': 'user',
             'content': '成都今天适合穿什么？'}]
r = chat(messages, tools=TOOLS)
msg = r['choices'][0]['message']
messages.append(msg)                 # 别忘了把请求卡记回账本
for tc in msg['tool_calls']:
    args = json.loads(tc['function']['arguments'])
    fake = {'city': args['city'], 'temp': '12°C',
            'cond': '阴，傍晚有小雨'}   # 这里换成真查询
    messages.append({'role': 'tool',
                     'tool_call_id': tc['id'],
                     'content': json.dumps(fake,
                                ensure_ascii=False)})
r = chat(messages, tools=TOOLS)
print(r['choices'][0]['message']['content'])
```

**真实输出**：

```text
工具参数: {'city': '成都', 'date': '今天'}
  -> 返回: {'city': '成都', 'temp': '12°C',
            'cond': '阴，傍晚有小雨'}
最终回答: 成都今天约 **12°C，阴天，傍晚有小雨**。建议
穿长袖打底，外搭薄羽绒服或厚外套，配长裤；出门带把伞，
怕冷的话可以加围巾。
finish_reason: stop
```

逐段看这次循环：

1. **模型点菜**：发回 `tool_calls` 请求卡（实验 B 那步）；
2. **你执行**：解析 `arguments`（注意它是 JSON **字符串**，要 `json.loads`），真实现场这里换成真的天气 API；
3. **喂回结果**：以 `role: tool` 的消息把结果记回对话，`tool_call_id` 对上它点的那张单；
4. **再动脑**：模型拿到 12°C 阴小雨，给出**具体的**建议——薄羽绒服、带伞、围巾。和实验 A 的「泛泛而谈」对比：这次每条建议都踩在真实数据上。

<Fig caption="大脑和机械手：模型负责想（左侧），工具负责做（右侧），中间靠约定格式传纸条。">

<img src="/images/057/057-f1.webp" alt="大脑与机械手分工" />

</Fig>

## 一圈不够就再来一圈：Agent 的循环本质

上面只点了一次菜。真正的 Agent 是把这个循环**包在 while 里**：模型每发一次 `tool_calls` 你就执行一次、喂回一次，直到 `finish_reason` 变回 `stop`——它觉得信息够了、可以回答了为止。可能一圈，也可能查了数据库又查日历再发邮件，转了五六圈。

<Anim caption="三帧看懂 Agent 循环：动嘴的顾问只能泛泛而谈；递纸条点菜；上菜后再动脑给最终答案。">

<svg viewBox="0 0 740 150" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, Microsoft YaHei, sans-serif">
<rect x="0" y="0" width="740" height="150" fill="#FDFBF7"/>
<g id="f1">
<rect x="16" y="16" width="330" height="118" rx="10" fill="#FCE8E6"/>
<text x="181" y="46" text-anchor="middle" font-size="13.5" fill="#8A1F1F" font-weight="bold">没工具：只能动嘴</text>
<text x="181" y="76" text-anchor="middle" font-size="12" fill="#B04A4A">「无法查看实时天气…」</text>
<text x="181" y="100" text-anchor="middle" font-size="12" fill="#B04A4A">泛泛的常识建议</text>
<text x="181" y="124" text-anchor="middle" font-size="11.5" fill="#B04A4A">finish_reason: stop（题只能这么答）</text>
<line x1="350" y1="75" x2="392" y2="75" stroke="#8A1F1F" stroke-width="2"/>
<polygon points="392,70 404,75 392,80" fill="#8A1F1F"/>
<rect x="408" y="16" width="316" height="118" rx="10" fill="#E6F4EA"/>
<text x="566" y="46" text-anchor="middle" font-size="13.5" fill="#137333" font-weight="bold">有工具：先点菜</text>
<text x="566" y="76" text-anchor="middle" font-size="12" fill="#137333">「请帮我执行 get_weather」</text>
<text x="566" y="100" text-anchor="middle" font-size="12" fill="#137333">参数：成都 / 今天</text>
<text x="566" y="124" text-anchor="middle" font-size="11.5" fill="#137333">finish_reason: tool_calls（等你上菜）</text>
</g>
<g id="f2" opacity="0">
<rect x="16" y="16" width="700" height="118" rx="10" fill="#E8F4FD"/>
<text x="366" y="46" text-anchor="middle" font-size="13.5" fill="#1D5F8A" font-weight="bold">你的代码执行工具，把结果喂回对话</text>
<text x="366" y="78" text-anchor="middle" font-size="12.5" fill="#2A6B94">{"city":"成都", "temp":"12°C", "cond":"阴，傍晚有小雨"}</text>
<text x="366" y="108" text-anchor="middle" font-size="12" fill="#2A6B94">role: tool —— 记回账本，等着模型下一轮看</text>
</g>
<g id="f3" opacity="0">
<rect x="16" y="16" width="700" height="118" rx="10" fill="#FFF7E8"/>
<text x="366" y="46" text-anchor="middle" font-size="13.5" fill="#8A6D1F" font-weight="bold">模型拿到真实数据，给出具体答案</text>
<text x="366" y="78" text-anchor="middle" font-size="12.5" fill="#6B5A1E">12°C 阴小雨 → 长袖打底 + 薄羽绒服 + 带伞</text>
<text x="366" y="108" text-anchor="middle" font-size="12" fill="#6B5A1E">finish_reason: stop —— 信息够了，循环结束</text>
</g>
<animate href="#f1" attributeName="opacity" values="1;1;0;0;0;0" keyTimes="0;0.30;0.34;0.63;0.67;1" dur="6s" repeatCount="indefinite"/>
<animate href="#f2" attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.30;0.34;0.63;0.67;1" dur="6s" repeatCount="indefinite"/>
<animate href="#f3" attributeName="opacity" values="0;0;0;0;1;1" keyTimes="0;0.30;0.34;0.63;0.67;1" dur="6s" repeatCount="indefinite"/>
</svg>
</Anim>

<Fig caption="转一圈才给答案：问题 → 模型点菜 → 工具执行 → 结果喂回，转完一圈模型才开口。">

<img src="/images/057/057-f3.webp" alt="Agent 工具循环四步" />

</Fig>

<KeyPoint title="Agent = 大脑 + 手脚 + while 循环">拆开所有花哨的 Agent 框架，内核就三样：模型（决定下一步）、工具清单（能做什么）、循环（点菜→上菜→再看，直到 finish_reason 变 stop）。市面上框架的差别只是把这三样包装得多省事，本质没变。</KeyPoint>

## 学完这章，你能干什么

- 说清「工具调用」的四步循环：问 → tool_calls → 执行并喂回 → 最终回答；
- 看懂请求卡：`name` 是工具名、`arguments` 是 JSON 字符串要 `json.loads`、`tool_call_id` 用于对账；
- 知道模型只点菜不执行——安全边界在你手里：参数校验、权限控制、限制可调用的工具；
- 判断什么时候该上工具：需要**实时信息**（天气、股价）或**真实动作**（发邮件、查数据库）时，提示词和 RAG 都替代不了。

<Fig caption="Agent 站在工具箱前挑选：给它的工具清单决定它能干哪些活——工具越准，Agent 越靠谱。">

<img src="/images/057/057-f4.webp" alt="机器人在工具箱前挑工具" />

</Fig>

## 动手试试（约 20 分钟）

给模型配一个「计算器」工具，完整走一遍循环：

```python
import json, os, urllib.request

URL = os.environ['OPENAI_BASE_URL'].rstrip('/')
KEY = os.environ['OPENAI_API_KEY']

def chat(messages, tools=None):
    body = {'model': 'gpt-5.4-mini',
            'temperature': 0, 'messages': messages}
    if tools:
        body['tools'] = tools
    req = urllib.request.Request(
        URL + '/chat/completions',
        data=json.dumps(body).encode(),
        headers={'Authorization': 'Bearer ' + KEY,
                 'Content-Type': 'application/json'})
    return json.loads(
        urllib.request.urlopen(req, timeout=60).read())

TOOLS = [{
    'type': 'function',
    'function': {
        'name': 'calculator',
        'description': '精确计算一个四则运算式',
        'parameters': {
            'type': 'object',
            'properties': {
                'expr': {'type': 'string',
                         'description': '如 (12+8)*3'}
            },
            'required': ['expr']
        }
    }
}]

q = '一个班 60 人，春游分 4 组坐车，每组再对半分队，'
q += '剩下的人组乐队。乐队多少人？最终人数算给我看。'
messages = [{'role': 'user', 'content': q}]
for _ in range(5):                 # 最多转 5 圈，防失控
    r = chat(messages, tools=TOOLS)
    msg = r['choices'][0]['message']
    messages.append(msg)
    if r['choices'][0]['finish_reason'] != 'tool_calls':
        print('最终回答:', msg['content'])
        break
    for tc in msg['tool_calls']:
        args = json.loads(tc['function']['arguments'])
        result = eval(args['expr'])   # 演示用；生产禁 eval
        print('工具被调用:', args['expr'], '=', result)
        messages.append({'role': 'tool',
                         'tool_call_id': tc['id'],
                         'content': str(result)})
```

**真实输出**：

```text
最终回答: 60 人分成 4 组，每组 **60 ÷ 4 = 15 人**。
每组再对半分队：15 ÷ 2 = 7 人一队，**每组余 1 人**。

4 组一共剩下 **1 × 4 = 4 人**组乐队。
```

意外吧——**一次「工具被调用」都没打印**：虽然计算器就摆在工具箱里，模型看了一眼题目，觉得自己心算得来，直接开答了。这暴露一个关键事实：

<KeyPoint title="给了工具 ≠ 模型必用">工具清单是「可以用的菜单」，不是「必须执行的指令」。简单算术模型自信心算就跳过了 calculator——15÷2=7 余 1 它算得对，但过程**不可审计**：它哪步心算错了你查不到。想让模型老实点菜？在提问里明说。</KeyPoint>

把问法开头加一句「**请务必使用 calculator 工具逐步计算，不要心算**」再跑（其余不变），**真实输出**变成：

```text
工具被调用: 60/4 = 15.0
工具被调用: 15/2 = 7.5
工具被调用: 60-(4*2*7.5) = 0.0
最终回答: 按题意逐步计算：

1. 每组人数：\(60 \div 4 = 15\) 人。
2. 每组再对半分队：\(15 \div 2 = 7.5\) 人。

这会得到半个人，说明人数无法按题意整齐对半分。若把
“剩下的人”按计算结果理解，最终是 \(60 - 4 \times 2
\times 7.5 = 0\) 人；但现实中不能分出半个人，所以题目
条件不合理，无法得到实际的乐队人数。
```

逐段对比这两次运行：

1. **循环是真的在转**：强制版连转 3 圈工具调用（每圈「点菜 → eval 执行 → role:tool 喂回」），最后 `finish_reason` 变 `stop` 才收工；
2. **工具给了模型「较真」的底气**：心算版它顺着题目编了个「余 4 人组乐队」的答案；用工具版算出 15÷2=7.5，当场指出「分出半个人，题目条件不合理」——**每一步都可审计**，结论站在精确计算上；
3. **模型嘴上算术不可靠，交给工具就精确**：60/4 这种它也能心算对，但复杂式子（`60-(4*2*7.5)`）交给工具零差错——生产环境绝不信任模型心算。

<box-hands-on>

**试一试**：把 calculator 的 `eval` 换成只允许数字和四则符号的白名单校验再跑一次；再把问题换成「47 × 83 + 1206 ÷ 18 等于多少」，分别用默认问法和「务必用工具」问法各跑一遍——你会亲眼看到默认版它心算跳过工具、强制版老实点菜，这正是上面的教学点。

</box-hands-on>

## 常见误区

<KeyPoint title="误区一：以为模型「会」执行工具">模型只会**输出请求**。执行、鉴权、出错处理全在你的循环里——模型点的菜你不上（不喂回 role:tool 消息），它就永远停在 tool_calls 等待。</KeyPoint>

<KeyPoint title="误区二：arguments 是现成的对象">请求卡里的 `arguments` 是 JSON **字符串**，必须 `json.loads` 才能取参数；模型也可能传错参数（缺字段、类型不对），你的工具代码要兜住异常并喂回友好错误，而不是让循环崩掉。</KeyPoint>

<KeyPoint title="误区三：工具越多越强">工具清单全部会塞进每轮请求（吃 token），太多太像的工具还会让模型选错。给最常用的三五个、写清 description，比堆二十个强。</KeyPoint>

<KeyPoint title="误区四：Agent 不需要评测和兜底">工具会失败、模型会点错菜。生产 Agent 必须：限制最大循环圈数（防失控烧钱）、给每个工具做超时与重试、用 044 章的评测集专门测「该调工具时调了吗、参数对吗」。</KeyPoint>

## 本章小考

<Quiz n="1" q="模型发起工具调用时，真正执行工具的是谁？为什么这样设计是安全的？">是你的代码。模型只输出一张 JSON 请求卡（name + arguments）。这样设计安全：执行、鉴权、参数校验、失败处理都在你手里，模型永远碰不到你的真实系统。</Quiz>

<Quiz n="2" q="finish_reason 出现哪两个值时分别代表什么？">tool_calls = 模型点了菜，在等你执行工具并喂回结果；stop = 模型认为信息够了，content 里就是最终回答。你的循环靠这两个值决定「继续转」还是「收工」。</Quiz>

<Quiz n="3" q="拿到 tool_calls 之后，把结果喂回模型要用哪种消息？">role: "tool" 的消息，带上对应的 tool_call_id 和执行结果（字符串）。漏了这一步或 id 对不上，模型不知道这盘菜对应哪张订单。</Quiz>

<Quiz n="4" q="工具调用的 arguments 是什么类型？使用前要做什么？">JSON 字符串（不是对象），要 json.loads 解析；解析和取参数都要兜异常——模型可能传错参数或传了不存在的字段。</Quiz>

<Quiz n="5" q="什么需求该上工具（Agent），什么时候提示词或 RAG 就够？">需要实时信息（天气、股价、库存）或真实动作（发邮件、写数据库、调 API）时必须上工具。答「过去的知识」用 RAG，改风格格式用提示词——都不必动用工具循环。</Quiz>

## 📌 本章小结

<Fig caption="三个关键词带走本章：模型只点菜不执行、四步循环转圈到 stop、大脑+工具箱=Agent。">

<svg viewBox="0 0 740 260" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, Microsoft YaHei, sans-serif">
<rect x="0" y="0" width="740" height="260" fill="#FDFBF7"/>
<rect x="14" y="20" width="216" height="150" rx="12" fill="#FFF7E8"/>
<text x="122" y="52" text-anchor="middle" font-size="15" fill="#8A6D1F" font-weight="bold">只点菜，不执行</text>
<text x="122" y="84" text-anchor="middle" font-size="12.5" fill="#6B5A1E">模型输出 JSON 请求卡；</text>
<text x="122" y="106" text-anchor="middle" font-size="12.5" fill="#6B5A1E">执行、鉴权、兜错</text>
<text x="122" y="128" text-anchor="middle" font-size="12.5" fill="#6B5A1E">全在你的代码里</text>
<rect x="262" y="20" width="216" height="150" rx="12" fill="#E8F4FD"/>
<text x="370" y="52" text-anchor="middle" font-size="15" fill="#1D5F8A" font-weight="bold">四步循环</text>
<text x="370" y="84" text-anchor="middle" font-size="12.5" fill="#2A6B94">问 → tool_calls →</text>
<text x="370" y="106" text-anchor="middle" font-size="12.5" fill="#2A6B94">执行喂回（role:tool）→</text>
<text x="370" y="128" text-anchor="middle" font-size="12.5" fill="#2A6B94">再动脑直到 stop</text>
<rect x="510" y="20" width="216" height="150" rx="12" fill="#E6F4EA"/>
<text x="618" y="52" text-anchor="middle" font-size="15" fill="#137333" font-weight="bold">Agent 三件套</text>
<text x="618" y="84" text-anchor="middle" font-size="12.5" fill="#1E7A46">大脑（模型）+ 手脚（工具）</text>
<text x="618" y="106" text-anchor="middle" font-size="12.5" fill="#1E7A46">+ while 循环；</text>
<text x="618" y="128" text-anchor="middle" font-size="12.5" fill="#1E7A46">限圈数、测「该调就调」</text>
<text x="370" y="222" text-anchor="middle" font-size="13.5" fill="#444746">下一站：各家工具格式不一怎么办？——MCP，AI 的 USB-C 接口</text>
</svg>

</Fig>

<KeyPoint title="最后一句">你的模型现在会自己点菜了——但如果每接一个工具都要手写一套格式，很快就会乱成一团。下一章《MCP是什么》讲业界怎么把「工具插头」标准化：一个接口，插遍所有模型。</KeyPoint>

---

下一章：[058 · MCP是什么](/05-给模型知识和工具/058-MCP是什么) —— 给 AI 世界发明 USB-C：一套协议插遍所有工具。
