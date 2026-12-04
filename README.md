# Easy AI Study · 把 AI 讲明白

<p align="center">简体中文 ｜ <a href="./README.en.md">English</a></p>

<p align="center">
  <a href="https://axdlee.github.io/easy-ai-study/">
    <img src="https://img.shields.io/badge/%F0%9F%93%96%20%E5%9C%A8%E7%BA%BF%E9%98%85%E8%AF%BB%20%C2%B7%20%E7%82%B9%E8%BF%99%E9%87%8C-axdlee.github.io%2Feasy--ai--study-8A2BE2?style=for-the-badge" alt="在线阅读">
  </a>
</p>
<p align="center">
  <a href="https://github.com/axdlee/easy-ai-study/actions/workflows/ci.yml"><img src="https://github.com/axdlee/easy-ai-study/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/axdlee/easy-ai-study/actions/workflows/deploy.yml"><img src="https://github.com/axdlee/easy-ai-study/actions/workflows/deploy.yml/badge.svg" alt="Deploy Pages"></a>
  <img src="https://img.shields.io/badge/%E5%85%A8%E4%B9%A6-121%20%E9%A1%B5%C2%B714%20%E7%AB%A0%C2%B7%E9%99%84%E5%BD%95-3E8E5A" alt="正文章节">
  <img src="https://img.shields.io/badge/%E6%89%8B%E7%BB%98%E6%8F%92%E7%94%BB-255%20%E5%BC%A0-DE7A2E" alt="插画">
</p>

<p align="center"><b>在线阅读：<a href="https://axdlee.github.io/easy-ai-study/">https://axdlee.github.io/easy-ai-study/</a></b></p>

<p align="center"><b>离线版：</b><a href="https://github.com/axdlee/easy-ai-study/releases/latest">📕 PDF 全书（844 页）</a> · <a href="https://github.com/axdlee/easy-ai-study/releases/latest">📱 EPUB（手机/阅读器）</a></p>

写给普通人的 AI 入门图解教程。不讲玄学，不堆公式，先给生活里的类比，再给图，最后给你能亲手跑通的代码。

你是不是也有过这些疑问：

- ChatGPT 到底是什么？它真的"懂"我说的话吗？
- AI、机器学习、深度学习、大模型，这四个词到底谁包着谁？
- 为什么它有时候一本正经地胡说八道？
- 大家都在说 RAG、Agent、MCP，跟我有什么关系？

这本书就是为回答这些问题写的。**不需要数学基础，不需要算法背景，会用电脑就行。**

---

## 这套教程想做成什么样

我们想做成**图解教程**的样子：一个概念，先用你生活里见过的东西打比方，再画一张图告诉你各部分怎么连起来，最后给你一段能直接跑的小代码，亲眼看见它动起来。

比如讲"token"，我们不会一上来就讲 BPE 算法，而是先告诉你：

> 模型不是按"字"读书的，它是按"字块"读书的。就像一个按块收费的水表——你说了 10 个字，它可能只记了 6 块。

然后再画图，再让你用一段代码数出"你今天这句话花了多少钱"。

全书 450+ 张手绘插画与动图 SVG、640+ 段**真实运行过**的实验代码——正文里的每个数字都来自实际跑出的输出，不是编的。

## 谁适合读

| 你是 | 适合怎么读 |
| --- | --- |
| 完全没接触过 AI | 从 [00 章](./docs/00-开始之前/) 按顺序读，一章别跳 |
| 用过 ChatGPT，但说不清原理 | 跳过 00 章，从 [01 章](./docs/01-第一次对话/) 开始，重点看 02 章 |
| 会写代码，想接 API 做产品 | 01、02 章速读，把 04、05 章读透 |
| 只想搞懂概念，不想写代码 | 每页只看「生活类比」和「图解」两节，`🧪 动手` 可以跳过 |
| 想搞懂数学原理 | 主线读完看 [97 章 · 数学深水区](./docs/97-数学深水区/)（选修，不读不影响主线） |

## 目录

在线版每页顶部都有「30 秒判断」和前置标注，可以从任意一页切入。各章主题与页数：

| 章 | 主题 | 页数 |
| --- | --- | --- |
| [00 开始之前](./docs/00-开始之前/) | 这本书怎么读、学习地图、装好工具箱 | 3 |
| [01 第一次对话](./docs/01-第一次对话/) | 和 AI 真刀真枪聊三回合，摸清它的脾气 | 3 |
| [02 看懂 AI 是什么](./docs/02-看懂AI是什么/) | AI 是什么、四个词的关系、模型、训练与推理 | 8 |
| [03 第一次动手](./docs/03-第一次动手/) | token、预测下一个词、采样参数、流式输出、多轮对话、模型为什么会忘 | 7 |
| [04 把模型用明白](./docs/04-把模型用明白/) | Prompt 四要素、结构化输出、few-shot、评测驱动、API 工程、上下文工程、自洽性投票、结构化数据问答 | 10 |
| [05 让模型会用工具](./docs/05-让模型会用工具/) | Agent、工具调用、MCP、自己写 MCP Server、长期记忆、确定性工作流、推理模型、AI 编程、多智能体 | 10 |
| [06 给模型知识](./docs/06-给模型知识/) | RAG 全家桶：向量库、混合检索、GraphRAG、自建还是买现成、该不该微调 | 10 |
| [07 微调训练自己的模型](./docs/07-微调训练自己的模型/) | 微调决策、准备数据、亲手 SFT、训完怎么用、标注质量、模型合并、多轮对话喂法、RLHF | 10 |
| [08 模型到底怎么想的](./docs/08-模型到底怎么想的/) | 张量、梯度、损失、过拟合、全流程、词向量、神经网络、Transformer | 10 |
| [09 深度学习全景](./docs/09-深度学习全景/) | 深度学习之前（含无监督）、CNN、RNN、优化器、训练实战、Transformer 家族、预训练三部曲、算力从哪来 | 10 |
| [10 多模态](./docs/10-多模态/) | 文生图、生图提示词、看图说话、语音、PDF 解析、GUI Agent、实时语音、音乐生成 | 10 |
| [11 工程化与前沿](./docs/11-工程化与前沿/) | 量化、推理加速、本地部署、成本、评测、安全、红队、前沿地图 | 10 |
| [12 做产品](./docs/12-做产品/) | 选场景、能上线的 Demo、压成本、上线之后、可观测性、数据飞轮、毕业实战、从零搭客服机器人 | 8 |
| [97 数学深水区（扩展）](./docs/97-数学深水区/) | 导数与链式法则、概率与交叉熵、矩阵与特征值——选修 | 3 |
| [99 附录](./docs/99-附录/) | 名词对照表、卡点急救包、配图规范、参考资料、实验运行指南 | 6 |

## 三条学习路径

**① 一周速通（约 8 小时）**——只求不再被忽悠
`010 → 011 → 012 → 030 → 031 → 040 → 050 → 060 → 088`

**② 完整走一遍（约 40 小时）**——从零到能自己搭一个 AI 应用
从 `000` 按顺序读到 `127`，每页的 `🧪 动手` 都做一遍；想补数学再进 `97` 章。

**③ 只补概念（约 3 小时）**——不写代码
只看每页的「生活类比」「图解」「常见误区」三个小节，配合 [名词对照表](./docs/99-附录/990-名词对照表.md)。

想更细的周计划，看 [学习路线](./docs/学习路线.md)。

## 本地运行

```bash
npm install
npm run dev      # 开发预览，默认 http://localhost:5173
npm run check    # 内容质量校验（组件格式 / 内链 / 代码语法）
npm run build    # 构建静态站点到 docs/.vitepress/dist
npm run preview  # 本地预览构建产物（记得带 /easy-ai-study/ 路径前缀）
npm run check:render  # 渲染检查：先 build，再逐页断言插图与溢出
```

## 关于配图

概念插画由 `gpt-image` 系列模型生成：提示词清单在 `scripts/images.manifest.json`（唯一事实源），生成脚本是 `scripts/gen-images.mjs`，成品输出到 `docs/public/images/<章节>/`。改图流程：先改清单里的 prompt，再 `--only <id> --force` 重生成单张。

**配图只用于辅助理解，所有需要精确表达的图（流程图、结构图、对比图、数据图）都是手写 SVG，不交给 AI 画**——AI 画图会把文字画错、把箭头画歪，用来解释原理是灾难。每张插画发布前都经过逐字错字核对。

## 质量把关

内容质量由 `scripts/check-content.mjs` 把关（组件格式、链接锚点、代码块溢出等 40+ 条规则），配 `check-links.mjs`（全站内链）与 `check-code.mjs`（全部 Python 代码块语法检查），CI 与本地 `npm run check` 均可运行；GitHub Actions 在每次 push 后自动构建并部署到 GitHub Pages。

渲染层另有 `scripts/check-render.mjs`（`npm run check:render`）：把构建产物在真 Chrome 里按 1280/390 两档逐页渲染，断言每张插图真的画出来（`naturalHeight > 0`）、页面无横向溢出——CSS 改动导致的「源码正常、渲染空白」只有它能抓。设计取舍与踩坑记录见 [scripts/check-render.md](./scripts/check-render.md)。CI 在 build 之后自动运行，并固定带 `--fallback-fonts`（拦掉字体请求、只用兜底字体重测窄屏的第二轮）。

实验代码的原则：**正文里的输出块都是真实跑出来的结果**——换环境跑出不同结果，欢迎开 Issue 附上对照数据。

## 贡献

欢迎纠错、补充实验数据、改进图解——动手前请先读 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 版权

文字与图解采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh) 协议，代码采用 MIT 协议。转载、改写、做成课件都欢迎，注明来源即可。

## ⭐ 支持一下

如果这套教程对你有帮助，欢迎点个 Star，或把它转发给还在被 AI 名词轰炸的朋友。
