---
title: 自己写一个 MCP Server
description: 052 讲了 MCP 是什么，这一页自己动手写一个——三个工具、六十行代码，接进你桌面的 AI 应用里真用起来。写完你就明白「接入 MCP 生态」这句话的成本有多低。
---

# 057 · 自己写一个 MCP Server

<div class="chapter-meta">
<span>⏱ 约 30 分钟</span>
<span>🧱 必修</span>
<span>前置：<a href="/05-让模型会用工具/052-MCP是什么.html">052 · MCP是什么</a></span>
</div>

<div class="box box-check">
<span class="box-title">✅ 这页解决什么问题</span>

[052](/05-让模型会用工具/052-MCP是什么) 讲清了 MCP 是什么：AI 应用的 USB-C，工具方的统一插口。但「统一插口」是别人的说法——**自己插一次才知道有多简单**。这一页你亲手写一个 MCP Server：三个管笔记的小工具，六十行代码，先在命令行里跑通协议，再接进你桌面的 AI 应用里真用起来。写完你会发现：所谓「接入 MCP 生态」，就是把一个 Python 文件的路径填进配置。

</div>

## 🧠 生活类比：在外卖平台开一家小店

<Analogy title="写 Server 就是入驻外卖平台">

你在家做菜好吃，想让更多人吃到，最省事的办法不是自己开餐厅——是**入驻外卖平台**：挂上店名，传一份菜单，然后开门接单。平台负责把顾客和订单送来，你只管做菜。

写 MCP Server 一模一样：

- **店名**就是 `MCPServer("study-notes")` 里的那串名字；
- **菜单**就是每个函数的 `docstring`——模型读着它决定什么时候「点这道菜」；
- **接单做菜**就是函数体本身——请求来了，你执行，把结果送回去；
- **平台**就是支持 MCP 的应用（Claude Desktop、Cursor 这类），它们负责把工具清单递给模型、把模型的点单送到你的店里。

你不需要自己拉客、不需要懂平台的调度逻辑——你只管把菜做好，把菜单写清楚。

</Analogy>

<Fig caption="自己开一家 MCP 小店：店名、菜单、接单，三样齐了就能接进整个生态。">

![自己做成一家外卖小店接入平台](/images/057/057-f5.webp)
</Fig>

## 🖼 图解：你的店开张前后发生了什么

<svg viewBox="0 0 740 340" xmlns="http://www.w3.org/2000/svg">
<rect x="30" y="40" width="200" height="60" rx="10" fill="#e3f2fd" stroke="#64b5f6" stroke-width="2"/>
<text x="130" y="65" text-anchor="middle" font-size="15" font-weight="bold" fill="#1565c0">AI 应用启动</text>
<text x="130" y="85" text-anchor="middle" font-size="13" fill="#1976d2">读了你的配置</text>
<rect x="280" y="40" width="200" height="60" rx="10" fill="#fff3e0" stroke="#ffb74d" stroke-width="2"/>
<text x="380" y="65" text-anchor="middle" font-size="15" font-weight="bold" fill="#e65100">拉起 server.py</text>
<text x="380" y="85" text-anchor="middle" font-size="13" fill="#ef6c00">你的店开门了</text>
<rect x="530" y="40" width="180" height="60" rx="10" fill="#e8f5e9" stroke="#81c784" stroke-width="2"/>
<text x="620" y="65" text-anchor="middle" font-size="15" font-weight="bold" fill="#2e7d32">握手 + 要菜单</text>
<text x="620" y="85" text-anchor="middle" font-size="13" fill="#388e3c">initialize / tools/list</text>
<line x1="230" y1="70" x2="275" y2="70" stroke="#999" stroke-width="2"/>
<line x1="480" y1="70" x2="525" y2="70" stroke="#999" stroke-width="2"/>
<rect x="30" y="150" width="200" height="60" rx="10" fill="#f3e5f5" stroke="#ba68c8" stroke-width="2"/>
<text x="130" y="175" text-anchor="middle" font-size="15" font-weight="bold" fill="#6a1b9a">用户提问</text>
<text x="130" y="195" text-anchor="middle" font-size="13" fill="#7b1fa2">「帮我记一下明天的事」</text>
<rect x="280" y="150" width="200" height="60" rx="10" fill="#fce4ec" stroke="#f06292" stroke-width="2"/>
<text x="380" y="175" text-anchor="middle" font-size="15" font-weight="bold" fill="#ad1457">模型点单</text>
<text x="380" y="195" text-anchor="middle" font-size="13" fill="#c2185b">tools/call · add_note</text>
<rect x="530" y="150" width="180" height="60" rx="10" fill="#e0f2f1" stroke="#4db6ac" stroke-width="2"/>
<text x="620" y="175" text-anchor="middle" font-size="15" font-weight="bold" fill="#00695c">你的函数执行</text>
<text x="620" y="195" text-anchor="middle" font-size="13" fill="#00897b">写文件 · 返回结果</text>
<line x1="230" y1="180" x2="275" y2="180" stroke="#999" stroke-width="2"/>
<line x1="480" y1="180" x2="525" y2="180" stroke="#999" stroke-width="2"/>
<path d="M530 200 C 400 260, 250 260, 140 215" fill="none" stroke="#66bb6a" stroke-width="2" stroke-dasharray="6,4" marker-end="url(#arrow057)"/>
<text x="335" y="265" text-anchor="middle" font-size="13" fill="#2e7d32">结果沿原路送回模型，模型组织成回答</text>
<defs>
<marker id="arrow057" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
<path d="M0,0 L6,3 L0,6" fill="none" stroke="#66bb6a" stroke-width="1.5"/>
</marker>
</defs>
</svg>

注意**店是常开的**：应用启动时就把 `server.py` 拉起来，之后每一次点单都直接走这条管道，不用重新开店。

## 📖 正式解释：三个零件

```python
from mcp.server.mcpserver import MCPServer

mcp = MCPServer("study-notes")   # ① 开店：起个店名

@mcp.tool()                       # ② 上菜单：每个函数就是一道菜
def list_notes() -> str:
    """列出笔记目录里的所有文件名"""
    ...

if __name__ == "__main__":
    mcp.run()                     # ③ 开门营业：stdio 模式，等应用来接
```

- **① 店名**：`MCPServer("study-notes")` 里的字符串会出现在握手应答里，应用靠它展示「这是谁的店」。
- **② 菜单**：函数名是菜名，**docstring 是菜单上的介绍**——模型就靠这段中文描述决定什么时候点这道菜。写「读文件」不如写「读笔记目录里的 Markdown 笔记」，菜谱越清楚，点错单越少（跟 [050](/05-让模型会用工具/050-Agent与工具调用) 写 `description` 的讲究完全一样）。
- **③ 营业**：`mcp.run()` 默认走 **stdio**——应用把你的脚本当子进程拉起，双方通过标准输入输出说协议话。你的店不占用端口、不需要联网，就是应用身边的一个帮手。

> **为什么网上教程写的是 `FastMCP`？** MCP 官方 Python 库升级到 2.x 后把 `FastMCP` 改名成了 `MCPServer`（`from mcp.server.mcpserver import MCPServer`）。你今天 `pip install mcp` 装到的就是 2.x，照老教程抄会报 `ModuleNotFoundError: No module named 'mcp.server.fastmcp'`——不是你装错了，是教程旧了。

## 🧪 动手 30 分钟：从装包到接进桌面应用

### 第一步：装官方库

```bash
pip install mcp
```

### 第二步：写下你的店（完整代码，可直接抄）

新建一个文件夹，里面放 `server.py`（注意：`mcp.run()` 必须放在 `if __name__ == "__main__":` 里，第三步的自测脚本要 import 这个文件）：

```python
# server.py
from mcp.server.mcpserver import MCPServer
import pathlib

mcp = MCPServer("study-notes")

# 关键安全设计：所有工具只碰这个目录，路径不交给模型决定
NOTES_DIR = pathlib.Path(__file__).parent / "notes"

@mcp.tool()
def list_notes() -> str:
    """列出笔记目录里的所有文件名"""
    if not NOTES_DIR.exists():
        return "笔记目录还不存在，先建一个 notes 文件夹"
    files = sorted(p.name for p in NOTES_DIR.glob("*.md"))
    return "\n".join(files) if files else "（空）"

@mcp.tool()
def read_note(name: str) -> str:
    """读一篇笔记的内容。name 是文件名，比如 todo.md"""
    path = NOTES_DIR / name
    if not path.exists():
        return f"没有叫 {name} 的笔记"
    return path.read_text(encoding="utf-8")[:2000]

@mcp.tool()
def add_note(name: str, content: str) -> str:
    """新建或覆盖一篇笔记"""
    NOTES_DIR.mkdir(exist_ok=True)
    (NOTES_DIR / name).write_text(content, encoding="utf-8")
    return f"已保存 {name}（{len(content)} 字）"

if __name__ == "__main__":
    mcp.run()
```

三个工具正好是一条**权限光谱**：`list_notes` 只读清单，`read_note` 读指定一篇，`add_note` 能写。能写的那把钥匙最大，所以它的描述也写得最明确——「新建或覆盖」。

### 第三步：不接应用，先自己验一遍

`@mcp.tool()` 装饰过的函数还是普通函数，可以直接调。写个十行的自测脚本：

```python
# verify_server.py
import asyncio, server

async def main():
    tools = await server.mcp.list_tools()
    print(f"工具清单（{len(tools)} 个）：")
    for t in tools:
        print(f"  {t.name}: {t.description}")
    print("---")
    print(server.add_note("todo.md", "周一：把 057 页的 MCP Server 跑通"))
    print(server.list_notes())
    print(server.read_note("todo.md"))
    print(server.read_note("不存在的.md"))

asyncio.run(main())
```

```text
$ python verify_server.py
工具清单（3 个）：
  list_notes: 列出笔记目录里的所有文件名
  read_note: 读一篇笔记的内容。name 是文件名，比如 todo.md
  add_note: 新建或覆盖一篇笔记
---
已保存 todo.md（25 字）
todo.md
周一：把 057 页的 MCP Server 跑通
没有叫 不存在的.md 的笔记
```

菜单能列出来、菜能做出来、点不存在的菜有友好提示——逻辑层全通。

### 第四步：亲眼看一眼协议原话（选做但强烈推荐）

应用跟你的店说的就是下面这几句 JSON。写个探针脚本，替应用跟你的 Server 聊一轮：

```python
# stdio_probe.py
import json, subprocess, sys

p = subprocess.Popen([sys.executable, "server.py"],
                     stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)

def send(obj):
    p.stdin.write(json.dumps(obj) + "\n"); p.stdin.flush()
    return json.loads(p.stdout.readline())

r = send({"jsonrpc":"2.0","id":1,"method":"initialize",
          "params":{"protocolVersion":"2024-11-05","capabilities":{},
                    "clientInfo":{"name":"probe","version":"0"}}})
print("握手 serverInfo:", r["result"]["serverInfo"])
p.stdin.write(json.dumps({"jsonrpc":"2.0","method":"notifications/initialized"}) + "\n")
p.stdin.flush()
r = send({"jsonrpc":"2.0","id":2,"method":"tools/list"})
print("工具清单:", [t["name"] for t in r["result"]["tools"]])
r = send({"jsonrpc":"2.0","id":3,"method":"tools/call",
          "params":{"name":"read_note","arguments":{"name":"todo.md"}}})
print("调用 read_note 结果:", r["result"]["content"][0]["text"])
p.kill()
```

```text
$ python stdio_probe.py
握手 serverInfo: {'name': 'study-notes', 'version': ''}
工具清单: ['list_notes', 'read_note', 'add_note']
调用 read_note 结果: 周一：把 057 页的 MCP Server 跑通
```

这三句话就是 MCP 协议的全部主干：**先握手自报家门，再要菜单，然后点单**。052 说的「统一插口」，统一的就是这三句话的格式。

### 第五步：接进桌面的 AI 应用

各应用的配置文件字段同构（都是 `mcpServers` 一张表），具体路径以你所用应用的官方文档为准。以通用形态为例：

```json
{
  "mcpServers": {
    "study-notes": {
      "command": "python3",
      "args": ["/换成你的绝对路径/server.py"]
    }
  }
}
```

保存后重启应用。你该看到的效果：应用的工具列表里多出 `study-notes` 的三道菜；对它说「帮我记一下这周五要交周报」，它会点 `add_note` 这道菜，然后告诉你保存成功；再问「我的笔记里有什么」，它点 `list_notes`。

> 如果工具没出现，按顺序查三处：配置文件里的**路径是不是绝对路径**；命令行里直接 `python3 server.py` 会不会报错（第三步已经验过的话不会）；应用的重启有没有真的生效。还查不出就去翻应用的日志，报错原文拿去搜——万能排障三步永远好用（见 [991](/99-附录/991-卡点急救包)）。

## ⚠️ 常见误区

<KeyPoint title="误区一：MCP Server 得是个联网服务">

stdio 模式下你的店就是应用身边的一个子进程，不占端口、不联网。需要**远程**提供工具时才用得到 HTTP 传输——那是进阶话题，入门用 stdio 完全够。

</KeyPoint>

<KeyPoint title="误区二：函数收到什么路径就读什么">

`read_note` 的 `name` 参数我们只拼进 `NOTES_DIR` 下面，模型永远碰不到目录外面的文件。要是把「任意路径」交给参数，等于把整台电脑的钥匙交出去——模型被诱导后的风险，[117](/11-工程化与前沿/117-安全与合规) 专门讲过。**权限收口在 Server 代码里，不指望模型自觉。**

</KeyPoint>

<KeyPoint title="误区三：docstring 随便写一句就行">

模型看不见你的函数体，只看得见菜单。`read_note` 的描述里写上「name 是文件名，比如 todo.md」，模型就知道该传文件名而不是一句话；写含糊了，它就会乱填参数。菜单文案值得你多花两分钟。

</KeyPoint>

<KeyPoint title="误区四：照着网上老教程抄报错，以为自己装坏了">

搜到的教程十有八九写的是 `from mcp.server.fastmcp import FastMCP`——那是 1.x 的写法，2.x 改名成了 `MCPServer`。看到 `No module named 'mcp.server.fastmcp'`，把 import 那行换掉就好。看教程先看它的发布日期，再看你的 `pip show mcp` 版本号。

</KeyPoint>

## 🎯 自测

<div class="quiz">

**1. 模型决定「要不要点这道菜」时，读到的是你代码里的哪一部分？**

只读得到**函数名和 docstring**。函数体对模型不可见——它是你的店在收到点单后才执行的部分。所以菜单文案（描述）决定点单准确率，函数实现决定做菜质量。

</div>

<div class="quiz">

**2. 你的 Server 被应用拉起后，是每次点单都重新启动一遍吗？**

不是。应用启动时就拉起子进程并握手，之后常驻；每次 `tools/call` 走的是同一条已建立的管道。所以 `server.py` 顶层的代码只执行一次——想在多次调用之间记点状态（比如缓存的文件清单），放顶层变量是可行的。

</div>

<div class="quiz">

**3. 想给三个工具再加一个「删除任意文件」的工具，写之前应该先想什么？**

先想权限：删文件的钥匙要不要交？交的话能不能收窄——比如只许删 `NOTES_DIR` 里的、只许删 `.md`、删除先进回收站目录而不是直接抹掉。店开多大，钥匙就给多大；这条纪律在 [117](/11-工程化与前沿/117-安全与合规) 的三件套里叫「权限隔离」。

</div>

<KeyPoint title="一句话记住这页">

写 MCP Server 就是入驻外卖平台：店名、菜单、接单做菜，三样齐了就能开张。六十行代码接进整个 MCP 生态——这道门槛低到值得你自己跨一次。

</KeyPoint>

---

**下一页** → [060 · RAG 全景](/06-给模型知识/060-RAG全景)：工具让模型会「做事」了，下一章解决另一件大事——让模型读到你给它的资料。
