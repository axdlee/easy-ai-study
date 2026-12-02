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
      <a class="ez-btn ez-btn-primary" href="/00-开始之前/000-这本书怎么读">从零开始读 →</a>
      <a class="ez-btn ez-btn-ghost" href="/学习路线">先看学习路线</a>
    </div>
    <div class="ez-hero-badges">
      <span><b>52</b> 页正文</span>
      <span><b>186</b> 张插画</span>
      <span><b>34</b> 个动图</span>
      <span><b>50+</b> 真实实验</span>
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
    <p>张力是套娃收纳盒，注意力是开会时「他」指谁。比方打对了，概念就懂了一半。</p>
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
  <h2 class="ez-section-title">九章，从「什么是 AI」到「自己搭一个」</h2>
  <p class="ez-section-desc">
    前三章打地基，中间三章动手做，最后两章往外走。跳着读也行，但别跳过 01。
  </p>
</div>

<div class="ez-chapters">
  <a class="ez-chapter" href="/00-开始之前/000-这本书怎么读">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">00</span>
      <span class="ez-chapter-icon">🗺️</span>
    </span>
    <span class="ez-chapter-name">开始之前</span>
    <span class="ez-chapter-desc">怎么读这本书，怎么把工具装好</span>
    <span class="ez-chapter-meta">3 页</span>
  </a>
  <a class="ez-chapter" href="/01-看懂AI是什么/010-AI到底是什么">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">01</span>
      <span class="ez-chapter-icon">🧠</span>
    </span>
    <span class="ez-chapter-name">看懂 AI 是什么</span>
    <span class="ez-chapter-desc">从聊天机器人到智能体，一圈逛完</span>
    <span class="ez-chapter-meta">6 页</span>
  </a>
  <a class="ez-chapter" href="/02-模型是怎么想的/020-张量">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">02</span>
      <span class="ez-chapter-icon">⚙️</span>
    </span>
    <span class="ez-chapter-name">模型是怎么想的</span>
    <span class="ez-chapter-desc">张量、梯度、训练——模型的内心戏</span>
    <span class="ez-chapter-meta">8 页</span>
  </a>
  <a class="ez-chapter" href="/03-第一次动手/030-token与分词">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">03</span>
      <span class="ez-chapter-icon">🔑</span>
    </span>
    <span class="ez-chapter-name">第一次动手</span>
    <span class="ez-chapter-desc">token、采样参数，第一次调 API</span>
    <span class="ez-chapter-meta">4 页</span>
  </a>
  <a class="ez-chapter" href="/04-把模型用明白/040-Prompt四要素">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">04</span>
      <span class="ez-chapter-icon">✍️</span>
    </span>
    <span class="ez-chapter-name">把模型用明白</span>
    <span class="ez-chapter-desc">提示词四要素、结构化输出与评测</span>
    <span class="ez-chapter-meta">6 页</span>
  </a>
  <a class="ez-chapter" href="/05-给模型知识和工具/050-RAG全景">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">05</span>
      <span class="ez-chapter-icon">📚</span>
    </span>
    <span class="ez-chapter-name">给模型知识和工具</span>
    <span class="ez-chapter-desc">RAG、微调、Agent 与 MCP</span>
    <span class="ez-chapter-meta">9 页</span>
  </a>
  <a class="ez-chapter" href="/06-多模态世界/060-文生图原理">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">06</span>
      <span class="ez-chapter-icon">🎨</span>
    </span>
    <span class="ez-chapter-name">多模态世界</span>
    <span class="ez-chapter-desc">文生图、看图说话、语音技术</span>
    <span class="ez-chapter-meta">4 页</span>
  </a>
  <a class="ez-chapter" href="/07-工程化与前沿/070-量化与显存">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">07</span>
      <span class="ez-chapter-icon">🚀</span>
    </span>
    <span class="ez-chapter-name">工程化与前沿</span>
    <span class="ez-chapter-desc">量化、本地部署、成本与安全</span>
    <span class="ez-chapter-meta">7 页</span>
  </a>
  <a class="ez-chapter" href="/08-附录/080-名词对照表">
    <span class="ez-chapter-head">
      <span class="ez-chapter-no">08</span>
      <span class="ez-chapter-icon">📎</span>
    </span>
    <span class="ez-chapter-name">附录</span>
    <span class="ez-chapter-desc">名词对照表、卡点急救包</span>
    <span class="ez-chapter-meta">5 页</span>
  </a>
</div>

<!-- ---------- 结尾 ---------- -->

<div class="ez-endcap">
  <h2>准备好了？从第一页开始。</h2>
  <p>全部内容开源免费。遇到讲得含糊的地方，欢迎来 GitHub 提 Issue——这本书就是被读者问出来的。</p>
  <div class="ez-hero-actions">
    <a class="ez-btn ez-btn-primary" href="/00-开始之前/000-这本书怎么读">开始读 →</a>
    <a class="ez-btn ez-btn-ghost" href="https://github.com/axdlee/easy-ai-study" target="_blank" rel="noopener">看源码</a>
  </div>
</div>
