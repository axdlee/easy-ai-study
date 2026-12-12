---
layout: home
pageClass: ez-home-page
---

<div class="ez-hero">
  <div class="ez-hero-text">
    <p class="ez-hero-kicker">写给小白的 AI 学习手册</p>
    <h1 class="ez-hero-title">
      把 AI<br />讲明白
    </h1>
    <p class="ez-hero-sub">
      不讲玄学，不堆公式。每个概念先讲一个生活里的比方，再画一张图，
      最后给你一段能亲手跑通的代码。
    </p>
    <div class="ez-hero-actions">
      <a class="ez-btn ez-btn-primary" href="/01-第一次对话/010-二十分钟跟AI说上第一句话.html">先跟 AI 说上话 →</a>
      <a class="ez-btn ez-btn-ghost" href="/学习路线.html">先看学习路线</a>
    </div>
    <div class="ez-hero-badges">
      <span><b>17</b> 章</span>
      <span><b>141</b> 页</span>
      <span><b>450+</b> 张图解</span>
      <span><b>640+</b> 段代码</span>
    </div>
  </div>

  <!-- 右栏：把「这本书怎么讲」直接演示一遍，而不是空着放插图 -->
  <div class="ez-hero-demo" aria-hidden="true">
    <div class="ez-demo-step">
      <span class="ez-demo-tag">第一步 · 先讲人话</span>
      <p>注意力机制？<br />就是开会时那句「<em>他</em>说的方案」——<br />「他」到底指谁，模型得自己算。</p>
    </div>
    <div class="ez-demo-step">
      <span class="ez-demo-tag">第二步 · 画给你看</span>
      <div class="ez-demo-viz">
        <span class="ez-demo-node">我</span>
        <span class="ez-demo-node ez-demo-node--q">他<i>?</i></span>
        <span class="ez-demo-node">说</span>
        <span class="ez-demo-node ez-demo-node--hit">方案</span>
      </div>
    </div>
    <div class="ez-demo-step ez-demo-step--code">
      <span class="ez-demo-tag">第三步 · 亲手跑通</span>
      <code>attn(q, k, v) → 0.82</code>
    </div>
  </div>
</div>

<!-- ---------- 讲法 ---------- -->

<div class="ez-section">
  <p class="ez-section-label">HOW IT WORKS</p>
  <h2 class="ez-section-title">一个概念，翻译三次</h2>
  <p class="ez-section-desc">大多数教程只做第三步，所以你看得懂字，却不知道自己懂了什么。</p>
</div>

<div class="ez-traits">
  <div class="ez-trait">
    <span class="ez-trait-no">01</span>
    <span class="ez-trait-icon">💬</span>
    <strong>先讲人话</strong>
    <p>注意力是开会时「他」指谁，张量是套娃收纳盒。比方打对了，概念就懂了一半。</p>
  </div>
  <div class="ez-trait">
    <span class="ez-trait-no">02</span>
    <span class="ez-trait-icon">🖼️</span>
    <strong>画给你看</strong>
    <p>不止有插画和流程图，重点概念还配会动的图——三帧循环，看一遍就明白。</p>
  </div>
  <div class="ez-trait">
    <span class="ez-trait-no">03</span>
    <span class="ez-trait-icon">🧪</span>
    <strong>亲手跑通</strong>
    <p>书里每个「真实输出」都是真跑出来的结果，不是编的。照着敲，你也能得到。</p>
  </div>
</div>

<!-- ---------- 目录 ---------- -->

<div class="ez-section ez-section--tight">
  <p class="ez-section-label">CONTENTS</p>
  <h2 class="ez-section-title">十七章主线与拓展，外加一间数学深水区</h2>
  <p class="ez-section-desc">
    00–04 章先用起来，05–07 章让它更能干，08–09 章回头看原理，10–12 章覆盖多模态、工程化与做产品，13–16 章补齐安全、记忆、前沿拆解与稳健运行；
    想再往数学深处走，去 97 章扩展包。跳着读也行，但别跳过 01。
  </p>
</div>

<div class="ez-chapters">
  <a class="ez-chapter ez-chapter--wide" href="/00-开始之前/000-这本书怎么读.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">00</span>
      <span class="ez-chapter-icon">🗺️</span>
    </span>
    <span class="ez-chapter-name">开始之前</span>
    <span class="ez-chapter-desc">这本书怎么读、一张学习地图、装好工具箱。三页，读完再往下走。</span>
    <span class="ez-chapter-meta">3 页 · 必修</span>
  </a>
  <a class="ez-chapter" href="/01-第一次对话/010-二十分钟跟AI说上第一句话.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">01</span>
      <span class="ez-chapter-icon">💬</span>
    </span>
    <span class="ez-chapter-name">第一次对话</span>
    <span class="ez-chapter-desc">说上第一句话、报错急救、一周练出手感、把材料丢给它</span>
    <span class="ez-chapter-meta">6 页 · 必修</span>
  </a>
  <a class="ez-chapter" href="/02-看懂AI是什么/020-AI到底是什么.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">02</span>
      <span class="ez-chapter-icon">🧠</span>
    </span>
    <span class="ez-chapter-name">看懂 AI 是什么</span>
    <span class="ez-chapter-desc">四个词的家族关系、历史、参数与数据</span>
    <span class="ez-chapter-meta">8 页 · 必修</span>
  </a>
  <a class="ez-chapter" href="/03-第一次动手/030-token与分词.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">03</span>
      <span class="ez-chapter-icon">🔑</span>
    </span>
    <span class="ez-chapter-name">第一次动手</span>
    <span class="ez-chapter-desc">token、采样、窗口、流式、多轮对话</span>
    <span class="ez-chapter-meta">7 页 · 必修</span>
  </a>
  <a class="ez-chapter" href="/04-把模型用明白/040-Prompt四要素.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">04</span>
      <span class="ez-chapter-icon">✍️</span>
    </span>
    <span class="ez-chapter-name">把模型用明白</span>
    <span class="ez-chapter-desc">提示词、结构化输出、few-shot、评测驱动、上下文工程、多算几遍、结构化数据问答、API 实战</span>
    <span class="ez-chapter-meta">10 页 · 必修</span>
  </a>
  <a class="ez-chapter" href="/05-让模型会用工具/050-Agent与工具调用.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">05</span>
      <span class="ez-chapter-icon">🛠️</span>
    </span>
    <span class="ez-chapter-name">让模型会用工具</span>
    <span class="ez-chapter-desc">Agent 循环、MCP、推理模型、AI 编程、客户端拆解、多智能体、MCP Server 实战、长期记忆、确定性工作流</span>
    <span class="ez-chapter-meta">10 页 · 必修</span>
  </a>
  <a class="ez-chapter" href="/06-给模型知识/060-RAG全景.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">06</span>
      <span class="ez-chapter-icon">📚</span>
    </span>
    <span class="ez-chapter-name">给模型知识</span>
    <span class="ez-chapter-desc">RAG 全链路：切分、向量、检索、失败模式、GraphRAG 与自建取舍</span>
    <span class="ez-chapter-meta">10 页 · 必修</span>
  </a>
  <a class="ez-chapter" href="/07-微调训练自己的模型/070-微调之前先问三个问题.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">07</span>
      <span class="ez-chapter-icon">🎛️</span>
    </span>
    <span class="ez-chapter-name">微调自己的模型</span>
    <span class="ez-chapter-desc">准备数据、跑通 SFT、崩了怎么救、训完验收、RLHF 对齐、合并交付、标注质量、模型合并、多轮数据</span>
    <span class="ez-chapter-meta">10 页 · 选修</span>
  </a>
  <a class="ez-chapter" href="/08-模型到底怎么想的/080-张量.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">08</span>
      <span class="ez-chapter-icon">⚙️</span>
    </span>
    <span class="ez-chapter-name">模型到底怎么想的</span>
    <span class="ez-chapter-desc">张量、梯度、损失、过拟合、词向量、Transformer 与注意力</span>
    <span class="ez-chapter-meta">10 页 · 进阶</span>
  </a>
  <a class="ez-chapter" href="/09-深度学习全景/090-深度学习之前.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">09</span>
      <span class="ez-chapter-icon">🗿</span>
    </span>
    <span class="ez-chapter-name">深度学习全景</span>
    <span class="ez-chapter-desc">传统机器学习、无监督、CNN、RNN、优化器、MoE、开源模型怎么选、算力从哪来</span>
    <span class="ez-chapter-meta">10 页 · 进阶</span>
  </a>
  <a class="ez-chapter" href="/10-多模态/100-文生图原理.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">10</span>
      <span class="ez-chapter-icon">🎨</span>
    </span>
    <span class="ez-chapter-name">多模态</span>
    <span class="ez-chapter-desc">文生图、看图说话、语音对话、视频、局部重绘、PDF 解析、操作电脑与音乐生成</span>
    <span class="ez-chapter-meta">10 页 · 选修</span>
  </a>
  <a class="ez-chapter" href="/11-工程化与前沿/110-量化与显存.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">11</span>
      <span class="ez-chapter-icon">🚀</span>
    </span>
    <span class="ez-chapter-name">工程化与前沿</span>
    <span class="ez-chapter-desc">量化、提速、本地跑、成本、部署、评测、安全、红队、前沿</span>
    <span class="ez-chapter-meta">10 页 · 选修</span>
  </a>
  <a class="ez-chapter" href="/12-做产品/120-什么问题该交给AI.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">12</span>
      <span class="ez-chapter-icon">🏗️</span>
    </span>
    <span class="ez-chapter-name">做产品</span>
    <span class="ez-chapter-desc">选场景、做 Demo、压成本、上线之后、排查、数据飞轮与完整项目</span>
    <span class="ez-chapter-meta">10 页 · 进阶</span>
  </a>
  <a class="ez-chapter" href="/13-安全实战/130-AI安全全景该防什么不该怕什么.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">13</span>
      <span class="ez-chapter-icon">🛡️</span>
    </span>
    <span class="ez-chapter-name">安全实战</span>
    <span class="ez-chapter-desc">风险地图、提示注入攻防实测、数据脱敏、权限护栏与 25 条上线清单</span>
    <span class="ez-chapter-meta">4 页 · 必修</span>
  </a>
  <a class="ez-chapter" href="/14-记忆与个性化/140-给AI装上记忆.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">14</span>
      <span class="ez-chapter-icon">🧠</span>
    </span>
    <span class="ez-chapter-name">记忆与个性化</span>
    <span class="ez-chapter-desc">让 AI 记住你是谁、聊过什么、喜欢什么——检索记忆、用户画像、遗忘边界</span>
    <span class="ez-chapter-meta">4 页 · 必修</span>
  </a>
  <a class="ez-chapter" href="/15-前沿新词拆解/150-Skills给AI配一本工作手册.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">15</span>
      <span class="ez-chapter-icon">🧭</span>
    </span>
    <span class="ez-chapter-name">前沿新词拆解</span>
    <span class="ez-chapter-desc">Skills、A2A、工作模式、从 Prompt 到 Loop——用实验逐个拆穿新词，本章最后一页串起整条线</span>
    <span class="ez-chapter-meta">6 页 · 拓展</span>
  </a>
  <a class="ez-chapter" href="/16-跑得更稳/156-Agent失败了怎么办.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">16</span>
      <span class="ez-chapter-icon">🧰</span>
    </span>
    <span class="ez-chapter-name">跑得更稳</span>
    <span class="ez-chapter-desc">失败分类、状态外化、AI slop、Harness 全景——把循环装进真实世界，穿好六层工装</span>
    <span class="ez-chapter-meta">4 页 · 拓展</span>
  </a>
  <a class="ez-chapter" href="/97-数学深水区/970-导数与链式法则.html">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">97</span>
      <span class="ez-chapter-icon">📐</span>
    </span>
    <span class="ez-chapter-name">数学深水区（扩展）</span>
    <span class="ez-chapter-desc">导数与链式法则、概率与交叉熵、矩阵与特征值——把正文里三个数学黑盒拆开，选修</span>
    <span class="ez-chapter-meta">3 页 · 扩展</span>
  </a>
</div>

<p class="ez-chapter-tail">
  另外还有 <a href="/99-附录/990-名词对照表.html">附录六页</a>：名词对照表、卡点急救包、参考资料、配图规范、组件总览、实验运行指南。卡住的时候先翻<a href="/99-附录/991-卡点急救包.html">急救包</a>。
</p>

<!-- ---------- 结尾 ---------- -->

<div class="ez-endcap">
  <h2>准备好了？从第一页开始。</h2>
  <p>全部内容开源免费。遇到讲得含糊的地方，欢迎来 GitHub 提 Issue——这本书就是被读者问出来的。</p>
  <div class="ez-hero-actions">
    <a class="ez-btn ez-btn-primary" href="/01-第一次对话/010-二十分钟跟AI说上第一句话.html">开始读 →</a>
    <a class="ez-btn ez-btn-ghost" href="https://github.com/axdlee/easy-ai-study" target="_blank" rel="noopener">看源码</a>
  </div>
</div>
