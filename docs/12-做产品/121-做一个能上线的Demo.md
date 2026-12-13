---
title: 做一个能上线的 Demo
description: 从零到一个能发给别人看的原型。这一页给的是完整的、能跑的代码。
---

# 121 · 做一个能上线的 Demo

<div class="chapter-meta">
<span>⏱ 约 70 分钟（含 60 分钟动手）</span>
<span>🧱 必修</span>
<span>前置：120 什么问题该交给AI</span>
<span>💻 含代码</span>
</div>

<div class="box box-check">
<span class="box-title">⚡ 30 秒判断（会就跳）</span>

你已经有一个跑在本机 `localhost:8000` 上的 AI 小应用，并且有别人用过？

跳去 [122 · 把成本压下来](/12-做产品/122-把成本压下来)。
</div>

## 🧠 生活类比

你会做菜，但你没开过餐馆。

**这两件事的差距不在厨艺，在「让别人能吃到」这一整套东西：**

菜谱写给谁看、食材从哪买、客人怎么点、菜凉了怎么办、有人投诉怎么处理。

<Analogy scene="会做菜 ≠ 能开餐馆" limit="餐馆出了问题是当场可见的：客人不吃、投诉、退单。AI 应用出了问题是静默的——它答错了，用户可能只是默默关掉页面，你永远不知道。">

你前四章学的东西，都是「做菜」。

这一页讲的，是**怎么把它端出去**。

端出去和在小厨房自己吃，差别比你想的大得多。

</Analogy>

<Fig caption="Demo 阶段的唯一标准写在横幅上：**能跑就行**。现成零件（开源库、现成 API）有什么就用什么，漂亮不漂亮以后再说。">

![车库里小人用胶带拼装一辆轮子超大的小破车，上方横幅写着「能跑就行」，旁边工具箱标着「现成零件」](/images/121/121-f1.webp)

</Fig>


## 🖼 图解：一个 Demo 的最小闭环

<Fig caption="最小闭环是五个东西：输入框、后端、模型、日志、流式返回。少任何一个，它都只是个玩具。">

<svg viewBox="0 0 780 380" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AI 应用最小可上线闭环五组件架构图">
<defs>
<marker id="ah12" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
<path d="M0,0 L9,3.5 L0,7 z" fill="var(--vp-c-brand-1)"/>
</marker>
</defs>
<rect x="40" y="40" width="190" height="70" rx="8" fill="var(--ez-brand-soft)" stroke="var(--vp-c-brand-1)" stroke-width="2"/>
<text x="135" y="70" text-anchor="middle" font-size="14" fill="var(--vp-c-text-1)">用户打开网页</text>
<text x="135" y="92" text-anchor="middle" font-size="12" fill="var(--vp-c-text-2)">一个输入框</text>
<rect x="290" y="40" width="190" height="70" rx="8" fill="var(--ez-brand-soft)" stroke="var(--vp-c-brand-1)" stroke-width="2"/>
<text x="385" y="70" text-anchor="middle" font-size="14" fill="var(--vp-c-text-1)">你的后端</text>
<text x="385" y="92" text-anchor="middle" font-size="12" fill="var(--vp-c-text-2)">藏 key、拼 prompt、限流</text>
<rect x="540" y="40" width="190" height="70" rx="8" fill="var(--ez-brand-soft)" stroke="var(--vp-c-brand-1)" stroke-width="2"/>
<text x="635" y="70" text-anchor="middle" font-size="14" fill="var(--vp-c-text-1)">模型 API</text>
<text x="635" y="92" text-anchor="middle" font-size="12" fill="var(--vp-c-text-2)">按 token 收费</text>
<line x1="232" y1="75" x2="286" y2="75" stroke="var(--vp-c-brand-1)" stroke-width="2" marker-end="url(#ah12)"/>
<line x1="482" y1="75" x2="536" y2="75" stroke="var(--vp-c-brand-1)" stroke-width="2" marker-end="url(#ah12)"/>
<rect x="290" y="150" width="190" height="70" rx="8" fill="var(--ez-brand-soft)" stroke="var(--ez-warning)" stroke-width="2"/>
<text x="385" y="180" text-anchor="middle" font-size="13" fill="var(--ez-warning)">日志</text>
<text x="385" y="202" text-anchor="middle" font-size="12" fill="var(--vp-c-text-2)">谁问了什么、花了多少</text>
<line x1="385" y1="112" x2="385" y2="146" stroke="var(--ez-warning)" stroke-width="2" stroke-dasharray="6,4" marker-end="url(#ah12)"/>
<text x="385" y="140" text-anchor="middle" font-size="10" fill="var(--vp-c-text-2)">旁路记录，不挡主路</text>
<rect x="290" y="260" width="190" height="70" rx="8" fill="var(--ez-brand-soft)" stroke="var(--ez-hands-on)" stroke-width="2"/>
<text x="385" y="290" text-anchor="middle" font-size="13" fill="var(--ez-hands-on)">流式返回</text>
<text x="385" y="312" text-anchor="middle" font-size="12" fill="var(--vp-c-text-2)">用户不用干等</text>
<line x1="385" y1="222" x2="385" y2="256" stroke="var(--ez-hands-on)" stroke-width="2" marker-end="url(#ah12)"/>
<line x1="286" y1="295" x2="236" y2="295" stroke="var(--ez-hands-on)" stroke-width="2" marker-end="url(#ah12)"/>
<text x="135" y="300" text-anchor="middle" font-size="12" fill="var(--vp-c-text-2)">字一个个出来</text>
</svg>

</Fig>

<KeyPoint title="为什么必须有后端">

**你的 API key 绝对不能出现在前端代码里。**

浏览器里的 JS 是公开的：任何人按 F12 就能看到，包括你的 key。

放到后端，key 待在你自己的服务器上，用户只能看到「我发了一个请求，拿到了一段回答」。

**这是不可妥协的一条。** 见过太多人把 key 写成 `const API_KEY = "sk-..."` 放进前端，然后账单被人刷爆。
</KeyPoint>

## 🧪 动手 60 分钟：把它跑起来

这一页的产物不是一个 Demo 的截图，是**一个你自己能跑起来的仓库**。下面的代码按顺序贴进文件就能跑，每一段都标了「跑完应该看到什么」。

### 技术选型：能少则少

<div class="box box-hands-on">
<span class="box-title">🛠 就用这些</span>

| 部分 | 选什么 | 为什么 |
| --- | --- | --- |
| 后端 | FastAPI | 一个文件就能跑，自带接口文档 |
| 前端 | 单个 HTML 文件 | 不用构建工具，用办法 A 托管 |
| 部署 | 一台 2 核 2G 的云服务器 | 够用，几十块一个月 |

**不要上 React、不要上 Docker、不要上 K8s。**

Demo 阶段的目标是「能被别人打开」，不是「工程规范」。

**你会在第三周想重构的，那时候再重构。**

</div>

### 后端：一个文件

下面这段后端代码只干三件事：启动一个 Web 服务接收用户提问、做最基本的判空和长度限制、把大模型的流式输出一段段转发回前端。重点盯住 `chat` 接口里的参数校验和 `StreamingResponse` 流式返回这两处。

```python
# app.py
import os
import json
import time
from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Easy AI Demo")

# 允许网页直接调（本地开发用，上线后改成你的域名）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url=os.getenv("OPENAI_BASE_URL"),
)

SYSTEM = "你是一个简洁的助手。回答不超过 100 字。"


class AskIn(BaseModel):
    question: str


@app.post("/api/ask")
async def ask(body: AskIn):
    """非流式：一次性返回。适合调试。"""
    q = body.question.strip()
    if not q:
        raise HTTPException(status_code=400, detail="问题不能为空")
    if len(q) > 2000:
        raise HTTPException(status_code=400, detail="问题太长了")

    start = time.time()
    resp = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": SYSTEM},
            {"role": "user", "content": q},
        ],
        temperature=0.3,
    )

    elapsed = time.time() - start
    usage = resp.usage

    # 记日志：这是你后面优化的唯一依据
    print(json.dumps({
        "q": q[:50],
        "in": usage.prompt_tokens,
        "out": usage.completion_tokens,
        "ms": int(elapsed * 1000),
    }, ensure_ascii=False))

    return {
        "answer": resp.choices[0].message.content,
        "tokens": usage.total_tokens,
        "ms": int(elapsed * 1000),
    }


@app.post("/api/stream")
async def stream(body: AskIn):
    """流式：字一个个出来。"""
    q = body.question.strip()
    if not q:
        raise HTTPException(status_code=400, detail="问题不能为空")

    def gen():
        try:
            s = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": SYSTEM},
                    {"role": "user", "content": q},
                ],
                temperature=0.3,
                stream=True,
            )
            for chunk in s:
                delta = chunk.choices[0].delta
                if delta.content:
                    # SSE 格式：data: <内容>\n\n
                    yield f"data: {json.dumps({'t': delta.content}, ensure_ascii=False)}\n\n"
            yield "data: [DONE]\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)}, ensure_ascii=False)}\n\n"

    return StreamingResponse(gen(), media_type="text/event-stream")
```

<div class="box box-hands-on">
<span class="box-title">🛠 这段代码里藏着的四个决定</span>

**① 为什么有两个接口？**
`/api/ask` 用来调试（好排查），`/api/stream` 给用户用（体验好）。两个都留着。

**② 为什么在服务端拼 system prompt？**
因为如果你让前端传 system，用户可以自己改，**等于把你的提示词工程送人了**。

**③ 为什么要打日志？**
没有日志，你不知道用户问了什么、花了多少 token、哪里慢，优化根本无从下手。

**④ 为什么要限制长度和判空？**
不判空 → 模型收到空串，行为怪异。
不限长 → 有人贴一篇 10 万字的文章，你付钱。

</div>

### 前端：一个 HTML

下面这个单文件网页负责把输入框和「发送」按钮摆出来，点击后把问题发给上面的 `/chat` 接口，并把流式返回的内容逐字拼到页面上。重点看 `fetch` 发请求和 `reader.read()` 逐块读取文本这两段。

```html
<!DOCTYPE html>
<html lang="zh">
<head>
<meta charset="utf-8">
<title>Easy AI Demo</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 720px; margin: 60px auto; padding: 0 20px; }
  textarea { width: 100%; height: 80px; padding: 12px; font-size: 15px; border: 1px solid #ddd; border-radius: 8px; }
  button { margin-top: 12px; padding: 10px 24px; font-size: 15px; cursor: pointer;
           background: #3b6fe0; color: #fff; border: none; border-radius: 8px; }
  button:disabled { background: #9db3e0; cursor: not-allowed; }
  #out { margin-top: 24px; padding: 16px; background: #f6f7f9; border-radius: 8px;
         min-height: 60px; white-space: pre-wrap; line-height: 1.7; }
  .meta { margin-top: 8px; font-size: 12px; color: #888; }
</style>
</head>
<body>
<h2>问点什么</h2>
<textarea id="q" placeholder="例如：用一句话解释什么是 RAG"></textarea>
<button id="go">发送</button>
<div id="out"></div>
<div class="meta" id="meta"></div>

<script>
const btn = document.getElementById('go');
const out = document.getElementById('out');
const meta = document.getElementById('meta');

btn.onclick = async () => {
  const q = document.getElementById('q').value.trim();
  if (!q) return;

  btn.disabled = true;
  out.textContent = '';
  meta.textContent = '思考中…';
  const t0 = Date.now();

  try {
    const resp = await fetch('/api/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: q }),
    });

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buf = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buf += decoder.decode(value, { stream: true });
      const parts = buf.split('\n\n');
      buf = parts.pop();               // 最后一段可能不完整，留在 buffer 里

      for (const part of parts) {
        const line = part.replace(/^data: /, '').trim();
        if (!line || line === '[DONE]') continue;
        const obj = JSON.parse(line);
        if (obj.error) {
          out.textContent = '出错了：' + obj.error;
        } else if (obj.t) {
          out.textContent += obj.t;
        }
      }
    }
  } catch (e) {
    out.textContent = '网络错误：' + e.message;
  } finally {
    btn.disabled = false;
    meta.textContent = `总耗时 ${Date.now() - t0} ms`;
  }
};
</script>
</body>
</html>
```

<div class="box box-warning">
<span class="box-title">⚠️ 流式解析最容易错的一行</span>

```javascript
buf = parts.pop();
```

**这一行不能省。**

网络分片不是按 `\n\n` 切的，一个 SSE 事件可能被劈成两半传过来。`pop()` 把最后那段不完整的留在 buffer 里，等下次拼上。

**省了它，你会看到回答偶尔缺字或者报 `JSON.parse` 错误**，而且很难复现。

这和 [045 · API 工程：把 demo 变成服务](/04-把模型用明白/045-API工程) 里服务端的流式处理是同一个坑的两端。

</div>

### 跑起来

```bash
# 装依赖
pip install fastapi uvicorn openai python-dotenv

# 启动（--reload 改了代码自动重启）
uvicorn app:app --reload --port 8000
```

然后浏览器打开 `http://localhost:8000`。

<div class="box box-hands-on">
<span class="box-title">🛠 但 HTML 文件怎么被访问到</span>

两个办法：

**办法 A（简单）**：把 `index.html` 放到 `static/` 目录，让 FastAPI 托管：

```python
from fastapi.staticfiles import StaticFiles
app.mount("/", StaticFiles(directory="static", html=True), name="static")
```

**办法 B（开发时更灵活）**：HTML 单独用 `python -m http.server 8080` 起一个（避开 uvicorn 占用的 8000），前端 `fetch` 时写全地址 `http://localhost:8080/api/stream`。

**办法 A 更接近上线后的样子，建议直接用它。**

</div>

### 让它能被别人打开

本机 `localhost` 只有你自己能访问。要给别人看，三件事：

<div class="box box-hands-on">
<span class="box-title">① 买台云服务器（或先用免费的）</span>

- 国内：一台 2 核 2G 的轻量服务器，学生机更便宜
- 国外：各家免费额度够跑 Demo

**配置不敏感**：你的计算都在模型厂商那边，你的服务器只负责转发。

</div>

<div class="box box-hands-on">
<span class="box-title">② 把 key 放到服务器的环境变量里</span>

**不要上传 `.env` 文件到 Git。**

```bash
# 在服务器上
export OPENAI_API_KEY=sk-xxx
export OPENAI_BASE_URL=https://api.xxx.com/v1
```

或者写进 `/etc/environment`，唯独不要写进代码。

</div>

<div class="box box-hands-on">
<span class="box-title">③ 用 systemd 或 tmux 让它一直在跑</span>

`uvicorn` 在你断开 SSH 后就停了。最简单的办法：

```bash
tmux new -s demo
uvicorn app:app --host 0.0.0.0 --port 8000
# 按 Ctrl+B 然后 D，退出但保持运行
```

**`--host 0.0.0.0` 是关键**，不写它，只有本机能访问。

</div>

### 上线前必须加的三道闸

<div class="box box-warning">
<span class="box-title">闸一：限流</span>

你的 API key 是钱的入口。有人在群里发你的链接，一晚上能刷掉几百块。

```python
from collections import defaultdict
import time

hits = defaultdict(list)

def check_rate(ip: str, limit: int = 10, window: int = 60):
    """每个 IP 每分钟最多 limit 次"""
    now = time.time()
    hits[ip] = [t for t in hits[ip] if now - t < window]
    if len(hits[ip]) >= limit:
        raise HTTPException(status_code=429, detail="请求太频繁，休息一下")
    hits[ip].append(now)
```

先把 `ask()` 的签名改成 `async def ask(body: AskIn, request: Request)`（文件顶部 import 里补 `Request`），再在开头调 `check_rate(request.client.host)`。

**这是内存版，重启就清空。Demo 够用；正式产品要用 Redis。**

</div>

<div class="box box-warning">
<span class="box-title">闸二：请求上限</span>

再加一条**总数上限**，防止被某个漏网的机器人刷爆：

```python
DAILY_LIMIT = 500
counter = {"n": 0, "day": time.strftime("%Y-%m-%d")}

def check_daily():
    today = time.strftime("%Y-%m-%d")
    if counter["day"] != today:
        counter["day"] = today
        counter["n"] = 0
    if counter["n"] >= DAILY_LIMIT:
        raise HTTPException(status_code=503, detail="今日额度已用完")
    counter["n"] += 1
```

**数字要按你的预算定。** 500 次 × 平均 1500 token，用便宜模型大概几块钱。

</div>

<div class="box box-warning">
<span class="box-title">闸三：错误兜底</span>

模型 API 会超时，会返回「请求太多」（429）或「服务器出错」（500）这类错误码。

```python
for attempt in range(3):
    try:
        resp = client.chat.completions.create(..., timeout=30)
        break
    except Exception as e:
        if attempt == 2:
            raise HTTPException(status_code=503, detail="服务暂时不可用，请稍后再试")
        time.sleep(2 ** attempt)      # 1s, 2s
```

关键是给用户的错误信息。

❌ `Internal Server Error`
✅ `服务暂时不可用，请稍后再试`

**用户不关心技术细节，他关心「是不是我操作错了」。**

</div>

### 怎么知道它好不好用

<div class="box box-hands-on">
<span class="box-title">🛠 三个最便宜的信号</span>

**① 日志里看问题分布。**

用户问的都是什么？有没有你没想到的用法？

**这比任何用户调研都有用**：这是真实行为，不是回答问卷。

**② 看 token 消耗。**

哪类问题最贵？有没有人在用超长的输入？

**③ 直接问用的人。**

「你觉得它哪里不好用」，比任何指标都直接。

**Demo 阶段不需要复杂的埋点（埋点：在代码里埋统计代码，记录用户点了什么、哪条功能被用了）。** 一个 `print` 日志加三个人问一圈，信息量就够了。

</div>

<Fold title="要不要做登录">

Demo 阶段不用做。

登录会引入一堆麻烦：密码存储、session、找回密码、注册流程。

**你的目标是验证「这个东西有没有用」，不是「做一个完整产品」。**

如果怕被滥用，用「一个统一的口令」代替。注意：下面这段要**替换**原来的 `ask()`（删掉旧函数再贴这段，别两个都留，否则 FastAPI 会先匹配到没有口令的旧版，口令闸等于没装），并且文件顶部 import 里补上 `Header`：

```python
@app.post("/api/ask")
async def ask(body: AskIn, x_pass: str = Header(None)):
    if x_pass != os.getenv("DEMO_PASS"):
        raise HTTPException(status_code=401, detail="口令不对")
```

前端加一个输入框，把这个值放在 header 里，一分钟搞定，Demo 够用。

</Fold>

<Quiz n="1" q="为什么 API key 绝对不能放在前端？">

因为**浏览器里的一切都是公开的**。

用户按 F12 打开开发者工具，Network 面板里能看到每一个请求的完整内容，包括 header 里的 key。

**更糟的是**：现在很多爬虫专门扫 GitHub 上的 `sk-` 开头的字符串，你的代码一旦公开，几分钟内就会被抓走刷爆。

正确做法：key 放在后端的环境变量里，浏览器只和你的后端通信。

</Quiz>

<Quiz n="2" q="为什么 demo 阶段就该有日志，而不是「以后再补」？">

因为**日志回答的是「用户到底在干什么」，而你猜不出来**。

你会看到：
- 有人问了你完全没想到的问题
- 有人贴了 8000 字的文本
- 有一半请求来自同一个 IP（有人在刷）

**这些问题只有日志能告诉你。** 等你「以后补」，已经错过了第一批真实用户的行为数据。

而且加日志的成本极低，一个 `print(json.dumps(...))` 就够了。

</Quiz>

<Quiz n="3" q="`--host 0.0.0.0` 和 `--host 127.0.0.1` 的区别是什么？">

**监听哪个网卡。**

- `127.0.0.1` = 只听本机回环。别人访问你的 IP 连不上。
- `0.0.0.0` = 听所有网卡。外面能连进来。

**这是「我本地能打开，别人打不开」最常见的原因。**

顺带一提，云服务器还要在安全组（云控制台里的防火墙开关）里放行端口，否则 `0.0.0.0` 也没用。

</Quiz>

## ⚠️ 常见误区

<div class="box box-warning">
<span class="box-title">误区一：一开始就追求架构优雅</span>

分层、依赖注入、单元测试、CI/CD（代码提交后自动跑测试、自动部署的流水线）……

**这些都很好，但会让你的 Demo 晚两周出现。**

Demo 的唯一目标：**让五个人用上，并告诉你哪里不好。**

架构是第三周的事。

</div>

<div class="box box-warning">
<span class="box-title">误区二：用最贵的模型求「效果最好」</span>

Demo 阶段用便宜模型。

因为你要看的是**「这个功能有没有人用」**，不是「极限效果有多好」。

**如果便宜模型做出来没人用，贵模型也不会有人用。**

</div>

<div class="box box-warning">
<span class="box-title">误区三：以为上线就是结束</span>

上线是**开始**。

真正的活是：看日志、改 prompt、处理投诉、加新功能。

**很多人做完 Demo 就停了，因为没有「上线后要做什么」的清单。**

这张清单就是后面两页（122 压成本、123 看护上线）的内容。

</div>

## 🎯 自测

<div class="box box-hands-on">
<span class="box-title">🎯 一小时检验</span>

**1. 把上面的代码跑起来，问它十个问题。**

先跑通。

**2. 故意问一个超长的问题（粘贴一篇长文），看会发生什么。**

你会看到限制生效，或者看到 token 消耗暴涨。

**3. 用手机连同一个 WiFi 访问你电脑的 IP:8000。**

这是「别人能不能打开」的最小测试。

**4. 找一个真朋友，把链接发给他，看他自己会不会用。**

**不要给他任何说明。** 他卡在哪一步，哪里就是你要改的地方。

</div>

<KeyPoint title="Demo 的唯一标准">

**有一个真实的人，在没有人教的情况下，用它完成了一件有用的事。**

不是「代码跑通了」，不是「界面好看」，是**有人真的用了**。

达不到这一条，其他都不用谈。
</KeyPoint>

---

**下一章** → [122 · 把成本压下来](/12-做产品/122-把成本压下来)：有人用了，账单就来了。
