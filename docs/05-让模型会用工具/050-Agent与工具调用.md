---
title: Agent与工具调用
description: 想象一位坐在玻璃房里的顾问。问他成都今天天气，他出不了门，只能凭记忆给你个大概。给他配一位助理就不一样了。顾问写张纸条："…
---

# 050 · Agent与工具调用：模型开始动手

<div class="chapter-meta">
<span>⏱ 约 25 分钟</span>
<span>🧱 必修</span>
<span>前置：046 上下文工程</span>
<span>💻 含代码</span>
</div>

<BoxCheck>

**30 秒判断**：问「成都今天适合穿什么」，模型光凭记忆可不知道今天有没有雨。给它一件查天气的工具，它可以先发个请求。你的程序去查，把结果递回来，模型再照着结果给穿衣建议。Agent 就是让模型按这个办法做事：手边有工具，需要时可以查一轮，再决定下一步。

</BoxCheck>

## 🧠 生活类比
<Analogy scene="玻璃房里的顾问" limit="真人助理可以临场发挥，程序只会运行你接好的工具；模型也看不到外面发生了什么，得等程序把回执发回来。">

想象一位**坐在玻璃房里的顾问**。问他成都今天天气，他出不了门，只能凭记忆给你个大概。给他**配一位助理**就不一样了。顾问写张纸条：「去查查成都今天的天气。」助理查完递回一张单子，顾问这才好给你建议。真正出门跑腿的是助理，屋里的顾问只负责出主意。

</Analogy>

## 🖼 图解：大脑与机械手

<Fig caption="大脑和机械手：模型负责想（左侧），工具负责做（右侧），中间靠约定格式传纸条。">

<img src="/images/057/057-f1.webp" alt="大脑与机械手分工" />

</Fig>

## 不给工具 vs 给工具：同一句话的两种命运

你要去成都出差，临出门问室友要不要带伞。他没看预报，只能按往常的天气猜；查预报才需要具体城市和日期。

下面先用代码实测两种情况（以下示例使用 `gpt-5.4-mini`，2026 年实测；⏳ 模型名、默认工具触发倾向与接口字段会随版本更新，以当前 API 文档为准）。先不给工具，就问一句「成都今天适合穿什么？」。这时候模型手里没有当天的天气：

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

这次它先说查不到天气，后面只按成都常见的阴雨天给了建议。「如果」两个字别读漏了，那可不是天气预报。

**实验 B：告诉模型有个 `get_weather` 工具，再问同一句**：

```text
finish_reason: tool_calls
content: None
tool_calls: [{"id": "call_1c258014863d4ab08a12611371821ace",
  "type": "function",
  "function": {"name": "get_weather",
    "arguments": "{\"city\":\"成都\",\"date\":\"今天\"}"}}]
```

认一下这张**请求卡**：模型选了 `get_weather`，城市填「成都」，日期填「今天」。这次 `content` 是 `None`，也就是还没有对用户说话；`finish_reason` 是 `tool_calls`，你的程序该去处理请求了。

<Fig caption="请求卡：模型举起一张写着调用的卡片递给你——它只负责「发起」，接不接、怎么执行都在你手里。">

<img src="/images/057/057-f2.webp" alt="模型递出工具调用请求卡" />

</Fig>

工具名、用途和参数说明一起发给模型。`parameters` 里那份说明叫 schema，可把它当成一张空白申请表：`properties` 写着有哪些栏、各栏填什么，`required` 标出哪些栏必填。这张申请表里没有天气栏，也判断不了「今天」该按哪个时区算；日期还得由程序解释并核对。

<KeyPoint title="工具调用不是模型「执行」，而是模型「点菜」">单子上写着要什么，菜还没端上来，对吧？模型负责按约定格式点菜。你的代码收到请求，再决定接不接、怎么查，以及把什么结果端回去。</KeyPoint>

## 完整的一圈：点菜 → 上菜 → 再动脑

同一桌的两碗面有一碗不放辣，服务员要按单号端，不能光凭上菜的先后。工具回执也用编号对单；区别是服务员还可以看一眼桌子，模型只能读到程序交给它的消息。

这次不要拿到请求卡就停。我们用一条模拟天气代替真实查询，把它装成工具消息送回去，再看看模型怎么回答：

```python
# （先定义 TOOLS，再复用上文的 chat 函数）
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
    print('工具参数:', args)
    fake = {'city': args['city'], 'temp': '12°C',
            'cond': '阴，傍晚有小雨'}   # 这里换成真查询
    print('  -> 返回:', fake)
    messages.append({'role': 'tool',
                     'tool_call_id': tc['id'],
                     'content': json.dumps(fake,
                                ensure_ascii=False)})
r = chat(messages, tools=TOOLS)
print('最终回答:', r['choices'][0]['message']['content'])
print('finish_reason:', r['choices'][0]['finish_reason'])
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

按顺序读这段程序：

1. 模型点菜，发回的那叠请求就放在 `tool_calls` 里，和实验 B 一样。
2. 你的代码读单子。`arguments` 是一段 JSON 字符串，要先 `json.loads` 才能拿到参数。这个脚本用模拟天气，接入时可以换成真的天气 API。
3. 回结果时发一条 `role: tool` 消息。还得填对 `tool_call_id`，不然哪份结果对哪张单就说不清了。
4. 模型看到给定的 12°C、阴天和小雨，才建议穿薄羽绒服、带伞。跟实验 A 比，建议变具体了；不过这份天气是脚本填的，不是成都的实况。

`print` 只是让你在终端看到天气，模型看不到。要让它看见，先把请求卡存进 `messages`，再把工具回执接在后面，第二次调用时一并发出。漏了请求卡，回执就对不上单；只存请求卡，模型也拿不到温度。查失败时，照样按单号回一条「没查到」，别拿空白假装有结果。

## 一圈不够就再来一圈：Agent 的循环本质

查到五号会议室空着，还得看能坐几个人。如果坐不下，就查下一间；如果够了，不用把其他房间也查一遍。这跟写死先查哪间、再查哪间不同，下一步要看上一轮的结果。

天气例子只查了一轮。要是模型还想查，程序就用 `while` 循环再走一遍：收到 `tool_calls`，处理并回传；收到 `stop`，取出答复。`stop` 只说模型停下了，不等于任务办成；有没有订到会议室，要看预订工具是否真的返回成功。

<Anim caption="三帧看懂 Agent 循环：动嘴的顾问只能泛泛而谈；递纸条点菜；上菜后再动脑给最终答案。">

<svg viewBox="0 0 740 150" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, Microsoft YaHei, sans-serif" role="img" aria-label="工具调用三帧动画：对比无工具泛泛作答，以及模型申请查天气、程序执行并回传实况后生成穿衣带伞建议的循环">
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
<text x="366" y="46" text-anchor="middle" font-size="13.5" fill="#8A6D1F" font-weight="bold">模型拿到工具返回的数据，给出具体答案</text>
<text x="366" y="78" text-anchor="middle" font-size="12.5" fill="#6B5A1E">12°C 阴小雨 → 长袖打底 + 薄羽绒服 + 带伞</text>
<text x="366" y="108" text-anchor="middle" font-size="12" fill="#6B5A1E">finish_reason: stop —— 模型不再申请调用工具，循环结束</text>
</g>
<animate href="#f1" attributeName="opacity" values="1;1;0;0;0;0" keyTimes="0;0.30;0.34;0.63;0.67;1" dur="9s" repeatCount="indefinite"/>
<animate href="#f2" attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.30;0.34;0.63;0.67;1" dur="9s" repeatCount="indefinite"/>
<animate href="#f3" attributeName="opacity" values="0;0;0;0;1;1" keyTimes="0;0.30;0.34;0.63;0.67;1" dur="9s" repeatCount="indefinite"/>
</svg>
</Anim>

<Fig caption="转一圈才给答案：问题 → 模型点菜 → 工具执行 → 结果喂回，转完一圈模型才开口。">

<img src="/images/057/057-f3.webp" alt="Agent 工具循环四步" />

</Fig>

查到房间空着也不等于有权替你预订。程序可以让查空闲直接通过，真要改日历时再请用户确认。查失败也得有出口：每次操作设超时，整个任务限轮数，到头还没找到，就告诉你停在哪一步，不要悄悄多试很多次。要不要继续由模型提出，什么动作能做、该在哪里停，由程序把关。

<KeyPoint title="Agent = 大脑 + 手脚 + while 循环">挑框架时，先认出这几样东西：模型从工具清单里挑下一步，程序运行工具，把结果交回去。模型有时还要再查，这才用上循环。框架帮你省下的是接线的活。</KeyPoint>

## 循环上线前：停得住、算得清、用不错

让程序负责停机。以找会议室为例，十轮都在换房间，轮数能截住它；一次工具就返回整周日程，照样可能用完 token；日历接口迟迟不答，墙钟超时按人等了多久算；连续查同一间房的同一时段，重复检测可以提前叫停。下面的数字只是例子：

```text
① 最大轮数        比如最多 10 圈，到点强制收尾
② token 预算      累计消耗超过阈值就停
③ 墙钟超时        超过 60 秒无论如何返回
④ 重复检测        连续两圈调用同一个工具、同样的参数 → 判定打转
```

查得越久，也要留意账单。每轮都发全量历史，假设首轮输入两千 token，之后每轮新添一千，五轮输入依次是两千到六千，加起来是两万。这是估算，不是实测；实际输入取决于 `TOOLS` 清单有多长、保留多少历史，费用还要看缓存怎么计价。

工具只查当前实况，说明却只写「查天气」，模型就可能拿它查明天。把「不查未来」写进去，用「此刻几度」和「明天会下雨吗」各测一次：前者该调它，后者该找预报工具；没接预报工具，就说明查不到。描述帮模型选，程序仍要拒绝不支持的日期，并在日志里记下原因。

触发限制后，不妨把最后一次成功的结果留下。比如只确认了五号会议室有空，但还没查到容量，停机时就如实说这一句，而不是宣称找到适合的房间。评测时可以故意让容量接口不响应，验证它确实能停。

## 学完这章，你能干什么

- 顺着天气例子，自己把问题、`tool_calls`、工具执行和最终回答串起来。
- 读一张请求卡，找到 `name`、要先解析的 `arguments`，以及回结果时要对上的 `tool_call_id`。
- 真查或真发之前，先由程序校验参数、查权限，只放行清单里允许的工具。
- 要查实时天气或股价，或者真的发封邮件、查个数据库，就得接工具。光改提示词或递一份已有资料，不会替你执行这些动作。

从只查不改的工具开始试。比如做个会议室助手，先问「明天下午哪间空」，核对它查的是不是明天，而不是今天。再问「替我订下来」，这时如果还没接预订工具，答复应说没法代订，不能只凭查到空位就说已订好。等接上预订工具，先让程序展示待确认的房间和时段，用户确认后再执行；最终答复以工具回执为准。

你还可以故意让查询失败一次。检查助手是否能讲明白「日历没查到」，而不是武断地说「没有空房」。前者是暂时没拿到信息，后者是查清了每一间都有人用，两种情况的下一步不同。

<Fig caption="Agent 站在工具箱前挑选：给它的工具清单决定它能干哪些活——工具越准，Agent 越靠谱。">

<img src="/images/057/057-f4.webp" alt="机器人在工具箱前挑工具" />

</Fig>

## 🧪 动手 20 分钟
换个小例子，给模型一台「计算器」，先不强制它必须用，看看它会怎么做。

下面这段约 60 行的脚本分四步：先写一个发请求的 `chat` 和只放行四则运算的 `safe_eval`；再把计算器注册进 `TOOLS`；接着用最多 5 圈的 `for` 循环反复问模型、执行工具、回传 `role: tool`；最后打印回答。读代码时重点盯两处：一是 `safe_eval` 对字符和乘方的白名单拦法，二是循环里收到非 `tool_calls` 就停机的出口。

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

def safe_eval(expr):
    """只允许数字和 + - * / ( ) 空格，其余直接拒绝。
    不用裸 eval：模型吐什么就执行什么，等于把 shell 交给它。"""
    if not set(expr) <= set('0123456789.+-*/() '):
        raise ValueError('表达式里有不允许的字符: ' + expr)
    if '**' in expr:                    # ** 是乘方不是乘法，超出四则运算
        raise ValueError('不支持乘方: ' + expr)
    return eval(expr, {'__builtins__': {}}, {})   # 字符已过滤，进不来东西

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
        result = safe_eval(args['expr'])   # 只认数字和 + - * /，其余一律拒绝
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

回头看输出：有没有哪一行写着「工具被调用」？一次也没有。计算器明明在清单里，这次模型还是直接答了。

<KeyPoint title="给了工具 ≠ 模型必用">菜单上有这道菜，顾客也可以不点。这里没有计算器记录，不能把模型写的算式当成工具回执。提问时可以先明确要用工具；如果接口支持 `tool_choice`，也能通过它规定本轮由模型自己选，还是必须发出工具请求。这个开关不能保证模型填对算式，也不会替代码执行。</KeyPoint>

只改一个地方：在问法开头加一句「**请务必使用 calculator 工具逐步计算，不要心算**」。这一回的输出是：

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

第二次多了三条记录。计算器照算，程序也把结果交了回去，但 `15 ÷ 2` 得到的 7.5 人不能拿来分队。如果约定每队只能收整数队员，就是每组两队各七人，各余一人，共四人。可以核对每笔计算是否执行，也要核对算式表达的是不是你原来的意思。

<BoxHandsOn>

**试一试**：演示里的 `safe_eval` 只放行数字和 `+ - * / ( )` 空白，其他字符一律拒绝。问它「47 × 83 + 1206 ÷ 18 等于多少」，普通问法跑一遍，要求用工具再跑一遍：看模型会不会自己把 × ÷ 翻译成 `*` 和 `/`；要是它照抄了 ×，`safe_eval` 会直接抛错拒绝（演示故意让它报错停下方便观察；正式项目里要用 `ast` 解析表达式替代 `eval`，并用 `try/except` 接住错误转成 `role: tool` 回给模型，别让循环崩掉）。别换成裸 `eval` 处理外部输入。

</BoxHandsOn>

## ⚠️ 常见误区
<KeyPoint title="误区一：以为模型「会」执行工具">收到点菜单只算走了一半。接下来是你的程序判断能不能执行，出了错也由它处理。少了 `role: tool` 的回执，模型下一轮就看不到结果。</KeyPoint>

<KeyPoint title="误区二：arguments 是现成的对象">先用 `json.loads` 把字符串读成对象，再看字段和类型对不对。要是模型漏填了城市，把错误说清楚再回给它，别让程序崩掉。别偷偷填一个默认城市；否则用户明明问成都，最后却可能收到另一座城的穿衣建议。</KeyPoint>

<KeyPoint title="误区三：工具越多越强">每一轮都要带着清单，工具多了就占 token。名字和说明再长得像，模型也容易拿错。比如把「查空房」和「预订空房」都叫「处理会议室」，它就很难区分哪一个会改日历。工具名称要分开，程序也要单独拦住用户还没确认的预订。</KeyPoint>

<KeyPoint title="误区四：Agent 不需要评测和兜底">碰上工具超时，整次任务要有轮数上限，也要看这一步能不能重试。查天气没回音，可以再查；预订没回音，房间可能已经订了，先查订单再决定要不要重来。评测除了看参数有没有拿对，还应记录它实际做了什么、是不是多做了一次。</KeyPoint>

## 🎯 自测

<Quiz n="1" q="模型发起工具调用时，真正执行工具的是谁？为什么这样设计是安全的？">真正执行的是你的代码，模型只发一张写着工具名和参数的单子。这样你能在动作发生前核对权限和参数，也能拦下不该执行的请求。</Quiz>

<Quiz n="2" q="finish_reason 出现哪两个值时分别代表什么？">在这个例子里，`tool_calls` 表示要处理工具请求；`stop` 表示模型这一轮说完了，可以读 `content`。如果它说「已经订好」，仍要到回执里核对。</Quiz>

<Quiz n="3" q="拿到 tool_calls 之后，把结果喂回模型要用哪种消息？">用 `role: tool` 消息。执行结果按字符串传，别忘了带上对应的 `tool_call_id`：那是端菜时要对的单号。</Quiz>

<Quiz n="4" q="工具调用的 arguments 是什么类型？使用前要做什么？">它是 JSON 字符串，先用 `json.loads` 解析。能读出来也不代表能用：比如天气工具只接城市名，却收到了数字，就应该退回说明错误。</Quiz>

<Quiz n="5" q="什么需求该上工具（Agent），什么时候提示词或 RAG 就够？">查此刻的库存，或者真发一封邮件，需要工具提供数据或执行动作。手上有现成材料，只想据此作答，可以先用 RAG；想换个口吻，先试提示词。就算需要工具，如果每次只需固定查一次库存，也可以让程序直接查，不必让模型自己来回挑。</Quiz>

## 📌 本章小结

<Fig caption="三个关键词带走本章：模型只点菜不执行、四步循环转圈到 stop、大脑+工具箱=Agent。">

<svg viewBox="0 0 740 260" xmlns="http://www.w3.org/2000/svg" font-family="PingFang SC, Microsoft YaHei, sans-serif" role="img" aria-label="本章三卡小结：模型只发调用请求由代码负责执行鉴权、经四步回传循环直至停止、大脑加工具与限圈循环组成 Agent">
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

<KeyPoint title="点了菜也得查单">工具调用请求只是张单子。工具名对不对、参数能不能用、这一步该不该执行，都要在你的代码里检查。</KeyPoint>

---

**下一页** → 纸上谈兵不如拆一台真机：[051 · 一次真实的Agent拆解](/05-让模型会用工具/051-一次真实的Agent拆解)：把一个真 Agent 的每一轮循环摊开看。
