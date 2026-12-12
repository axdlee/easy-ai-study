---
title: AI slop 与技术债
description: 「AI 写的代码有股 AI 味」是玄学吐槽还是真实风险？真实实验：给模型一本 5/8 模块带吞异常的示例库，照着风格写的 10 个新模块 3 个染上坏模式；加一张 200 字的风格红线，10 个全干净。坏风格会传染，而红线便宜得惊人。
---

# 158 · AI slop 与技术债

<div class="chapter-meta">
<span>⏱ 约 35 分钟</span>
<span>🧭 拓展 · Agent 工程实践</span>
<span>前置：[156 · Agent 失败了怎么办](/16-跑得更稳/156-Agent失败了怎么办) · [014 · 第一周练什么](/01-第一次对话/014-第一周练什么)</span>
<span>🔧 真实实验 · 10 个新模块 × 两种喂法（检测器脚本在本页，可直接跑）</span>
</div>

<div class="box box-check">
<span class="box-title">⚡ 30 秒判断（会就跳）</span>

**AI slop** 指 AI 批量产出的低质内容：代码里的裸 `except:`、吞异常写法、随处 `print` 不用日志，或是文章里的空话套话。这远不只是审美问题，一个吞异常就能让配置错误静默潜伏几个月。

真实实验里，给模型一本 8 模块示例库（其中 5 个带吞异常坏毛病），让它照风格写 10 个新模块，有 **3 个把坏毛病学了去**；同样任务加一张约 200 字的风格红线，10 个全部干净。这一页讲清两点：坏风格怎么传染，以及拦住它要花多少钱。

</div>

## 🧠 生活类比

<Analogy scene="临帖练字：字帖里的连笔你也会不自觉学去" limit="临帖学坏了连笔最多只是字写得丑，但程序里学去了「出错不吭声」的偷懒写法会直接埋下线上隐患；另外，一张规则字条也拦不住写得太长后被遗忘、或字条里没提前列出的坏习惯，出厂前仍需要自动检查兜底。">让助手参考旧项目来写新内容，本质就像临帖练字：它会把整本字帖的习惯一起学进手，既有工整结构，也有作者偷懒留下的潦草连笔。它自己分不清哪些是该守的惯例、哪些是坏毛病，往往照单全收。想在动手前先拦住它，往往不需要推翻整本字帖，只需要在桌边贴上**一张红线字条**。</Analogy>

## 🖼 图解：传染与拦截

<Fig caption="左边：照着乱的字帖练，乱笔画也学了；右边：一张字条拦住。实验里这张字条约 200 字，10 次生成全干净——成本几乎可以忽略。">

![左：角色照着一本笔画凌乱的字帖练字，练出的字也带乱线；右：同样角色手边立着一张「风格红线」字条，写出的字干净工整](/images/158/158-f1.webp)

</Fig>

## 📖 正式解释：实验怎么做的

**材料**：一本 8 模块的示例「库」（缓存、重试、HTTP 封装、CSV 读写、配置加载等），其中 5 个模块带有真实项目常见坏毛病：裸 `except:` 或 `except: pass` 吞异常。

**任务**：10 个新模块任务（带过期时间的缓存、令牌桶限流、日志轮转、双 URL 择快……），每个都暗藏一个「容易用吞异常糊弄过去」的场景。

**两种喂法**（同一款前沿对话模型真跑各 10 次，2026-12 实测环境记录；⏳ 模型默认代码风格随版本演进，请以当前实测为准）：

- **A 组**：只给示例模块，「参照库里的风格实现」；
- **B 组**：同样的模块 + 一张约 200 字的风格红线（禁止裸 `except:`、禁止 `except: pass` 吞异常、禁 `print` 用 `logging`）。

### 真实结果

| 组别 | 坏模式 | 说明 |
| --- | --- | --- |
| A 组（照库风格） | **3 / 10** | 缓存模块吞了 `KeyError`、配置加载裸 `except:`、目录统计裸 `except:` |
| B 组（+ 风格红线） | **0 / 10** | 十个模块异常处理全部规范 |

三个中招样本里，最典型的是配置加载模块，它精确复现了任务里警告过的坑：

```python
def load_config(path):
    try:
        config = configparser.ConfigParser()
        with open(path, encoding="utf-8") as f:
            config.read_file(f)
        return config
    except:
        pass
```

配置文件不存在、格式写错、权限不对，**全部被静默吞掉，函数悄悄返回 `None`**（跟「空配置」不是一回事，它什么都没拿到）。下游可能拿着默认值继续跑，直到很久以后才在别处爆出难定位的错。这是一颗真实的线上哑弹，与审美无关。

顺带说清一个容易搞混的细节：这段代码**没有**返回「空配置」（`ConfigParser()` 那个对象），它连 `config` 变量都没走到 return 就被 `pass` 吞掉了。真跑一下：

```python
>>> load_config("不存在的文件.ini")
>>> print(repr(load_config("不存在的文件.ini")))
None
```

所以「静默」的意思是：**调用方拿到 `None` 却不知道发生了什么**，错误信息在 `except: pass` 那一行就彻底丢了。

两条诚实的备注：

- **`print` 红线两组均 0/10**：模块代码本来就不太会用 `print`，这条红线此次没派上用场。红线不必贪多，但便宜且明确的规则值得先立。
- **10 个样本只够说方向**：3/10 是「会传染」的证据，不是精确的传染率；换模型、换任务密度会变。但 B 组的 0/10 至少证明：**红线有效这件事，比传染率具体是多少更重要**。

### 成本账：红线便宜得惊人

A、B 两组的输入差异只有那张约 200 字的红线，10 次生成总共多花约 2000 token，成本极低。而 A 组那 3 个中招模块只要有一个流进代码库，排查和回归的代价都远高于此。**规则管生成，检测管验收**：把红线放进 system 或规则文件是一次性的，之后每次生成都能受益。

### 更深一层：你的代码库就是 AI 的隐式规范

实验测了「坏库加红线」，反过来读更有启发：**如果示例库本身干净，A 组大概率也干净**，因为库里已有的毛病才是传染源。防 slop 有两道工序，顺序别反：

1. **先清库**：把存量代码里的裸 `except:`、吞异常和 `print` 调试清掉，否则 AI 会一边写新代码一边把老毛病扩散开；
2. **再立红线**：写进规则文件（system、`AGENTS.md` 或贡献指南），把禁忌变成每次生成的前提。

在 agent 循环里，好的工程实践回报极高：代码库整洁是复利资产，slop 是复利负债，两者都会随迭代放大。

## 🔧 动手 15 分钟：给你的 AI 编码循环加检测器

红线管生成，检测器管验收，因为单靠提示词总有漏网的时候。三步落地：

1. **立红线**：把四条写进规则文件：禁裸 `except:`；禁 `except: pass` / `except: ...` / `except: continue` 静默吞异常（确需忽略必须写明理由并记录日志）；调试用 `logging` 不用 `print`；**不确定的 API 先查文档再用**。
2. **装检测器**：`grep` 抓不全跨行模式，且 `grep -P` 在 macOS 自带 grep 上会报错，用 AST 语法树检查才稳。注意一个常见实现坑：Python 3.8+ 里占位符 `...`（`Ellipsis`）和字符串注释一样都是 `ast.Constant`，如果把所有 `ast.Constant` 统统过滤掉，`except Exception: ...` 会 100% 逃逸。下面脚本只过滤字符串常量，并把 `pass`、`continue`、`...` 以及「只写一句注释字符串」全部识别为空吞异常：

   ```python
   # 158_slop_check.py —— 吞异常检测器（纯标准库，无需安装）
   import ast, sys

   def _is_docstring(stmt: ast.stmt) -> bool:
       return (
           isinstance(stmt, ast.Expr)
           and isinstance(stmt.value, ast.Constant)
           and isinstance(stmt.value.value, str)
       )

   def _is_noop(stmt: ast.stmt) -> bool:
       if isinstance(stmt, (ast.Pass, ast.Continue)):
           return True
       return (
           isinstance(stmt, ast.Expr)
           and isinstance(stmt.value, ast.Constant)
           and stmt.value.value is Ellipsis
       )

   def find_slop(src: str):
       """返回 (裸 except 的行号列表, 吞异常的 [(行号, 被吞的异常名)] 列表)。"""
       tree = ast.parse(src)
       bare, swallowed = [], []
       for node in ast.walk(tree):
           if not isinstance(node, ast.ExceptHandler):
               continue
           if node.type is None:                      # except:  ← 裸的
               bare.append(node.lineno)
           body = [n for n in node.body if not _is_docstring(n)]
           if not body or all(_is_noop(n) for n in body):
               name = ast.unparse(node.type) if node.type else "所有异常"
               swallowed.append((node.lineno, name))
       return bare, swallowed

   if __name__ == "__main__":
       bad = 0
       for path in sys.argv[1:]:
           bare, sw = find_slop(open(path, encoding="utf-8").read())
           for ln in bare:
               print(f"{path}:{ln}: 裸 except（抓所有异常）"); bad += 1
           for ln, name in sw:
               print(f"{path}:{ln}: 吞掉了 {name}，只写 pass/continue/..."); bad += 1
       print(f"\n共 {bad} 处坏模式" if bad else "\n干净 ✓")
       sys.exit(1 if bad else 0)
   ```

   本地实跑 6 个样本（含 `except Exception: ...`、`except ZeroDivisionError: continue`、只写字符串占位三条对抗负例）：

   ```text
   A 裸 except + pass                         : 命中  裸except=[4]  吞异常=[(4, '所有异常')]
   B 只吞 FileNotFoundError                    : 命中  裸except=[]  吞异常=[(4, 'FileNotFoundError')]
   C 规范处理（带日志）                               : 干净  裸except=[]  吞异常=[]
   D 负例 except Exception: ...                : 命中  裸except=[]  吞异常=[(4, 'Exception')]
   E 负例 except ZeroDivisionError: continue   : 命中  裸except=[]  吞异常=[(4, 'ZeroDivisionError')]
   F 负例 只写注释字符串                              : 命中  裸except=[]  吞异常=[(4, 'ValueError')]
   ```

   B 行说明了区分精度：`except FileNotFoundError: pass` 会命中吞异常，但不算裸 `except`；D/E/F 三条负例验证了 `...`、`continue` 和纯字符串注释都不会漏网。

   不想手写脚本的话，可以直接用 `pip install ruff` 后运行 `ruff check --select E722,S110,S112 .`（`E722` 查裸 except，`S110` 查 try-except-pass，`S112` 查 try-except-continue）。注意静态语法检查只管明显空吞，遇到 `except Exception: return None` 这类伪装吞错，仍要靠代码评审与测试覆盖把关。

3. **接进循环**：把检测器挂到 [154](/15-前沿新词拆解/154-搭一个最小的Loop) 循环的验收点，每次 AI 产出代码后自动跑一遍，命中就打回重写。

## ⚠️ 常见误区

<div class="box box-warning"><span class="box-title">⚠️ AI slop 是审美问题，忍忍就算了</span>

文章里的空话套话或许只浪费读者时间，但代码里的 slop 是真炸弹：`except: pass` 静默吞错误、幻觉 API 名上线即崩、`print` 调试混进热路径。**判断标准只看后果：会不会在夜里三点炸**。这三类都会，所以审 slop 不是洁癖，是排雷。

</div>

<div class="box box-warning"><span class="box-title">⚠️ 红线写了就一劳永逸</span>

两件事会松动红线：一是规则本身会漂移，system 越堆越长时早先的红线容易掉进注意力洼地（155 的稀释课），必须留着检测器做双保险；二是红线覆盖不了没写过的情况，比如团队独有的命名和目录习惯。红线条目按踩过的坑持续增删，别指望一次写全。

</div>

## 🎯 自测

<Quiz n="1" q="为什么示例库里的坏毛病会被 AI「当成风格」学去？它和临帖的类比哪里像、哪里不像？">

像在机制：AI 学的是**统计规律**，库里 `except: pass` 出现了 5 次，它就会把这当成库的常见模式复现出来，分不清作者是规范还是偷懒。不像在后果：临帖学了连笔只是字丑，AI 学了吞异常会直接埋雷。推论很实用：给 AI 看的示例要挑选，要么先清库，要么明文写红线声明哪些历史写法不能学。

</Quiz>

<Quiz n="2" q="A 组 3/10、B 组 0/10，为什么说这组数字「只够说方向」？重跑一次 A 组变成 1/10 会推翻结论吗？">

10 个样本、单模型、单库，3/10 的置信区间很宽，它证明的是「会传染」这个方向，而不是精确概率。重跑得 1/10 也不推翻结论：只要高于 0，照坏库学坏样就成立，200 字红线就值得立。**判断实验结论要看它支撑的决策**，这里决定要不要花 200 字立红线，方向性证据已经足够。

</Quiz>

<Quiz n="3" q="`print` 红线两组都零使用，这条红线白立了吗？红线该如何取舍？">

这次没派上用场，但不算白立。模块代码本来较少用 `print`，但在真实项目里它混进生产日志是高频事故。取舍原则是：**红线成本极低（每条几十 token），可以宽立，但按踩过的坑排优先级**，避免立「禁止递归」这类误伤合理实现的重限制。

</Quiz>

<Quiz n="4" q="「先清库、再立红线」，如果只立红线不清库，或只清库不立红线，各会发生什么？">

只立红线不清库，新代码干净了，但**存量炸弹还在**，且 AI 在参考旧模块改造时仍容易继承坏习惯。只清库不立红线，短期干净，但下一个贡献者（人或 AI）又会放进坏样本，隐式规范很快再次污染。清库治存量，红线治增量，**缺一个都会复发**。

</Quiz>

<Quiz n="5" q="为什么说「slop 是复利负债」？它在 agent 循环里和人工写代码有什么不同？">

复利来自**样本效应**：库里每多一处坏模式，AI 下次模仿它的概率就多一分，产出的坏代码又变成新样本，坏风格自我加速。agent 循环里产消一体，没有人在意图层兜底，传播速度远快于人工时代。因此入库前必须过一遍 slop 检测器（本页 AST 脚本或 `ruff` 配合查账员），防止第一次侥幸演变成第一百次惯例。

</Quiz>

<KeyPoint title="坏风格会传染，红线便宜得惊人">

坏示例库（5/8 带吞异常）让 AI 照风格写出的新模块 3/10 染病，加 200 字红线后降到 0/10。记住三点：slop 不是审美而是线上哑弹；代码库本身就是 AI 的隐式规范，须先清库再立红线；**规则管生成、检测管验收**，用红线配合 AST 检测器（或 `ruff --select E722,S110,S112`）接进 154 循环，别让 `except: pass`、`except: ...` 或 `except: continue` 漏网。

</KeyPoint>

---

**下一页** → [159 · Harness 全景](/16-跑得更稳/159-Harness全景)：六层工装一张图，全书 141 页的最后一张地图。
