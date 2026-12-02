<script setup lang="ts">
/**
 * 学习路线全景图
 *
 * 为什么不用 mermaid：mermaid 的 flowchart 布局是自动的，九张卡片会被拉成
 * 高矮不一的方框、连线绕来绕去，反而看不清「先学什么、在哪分岔」。
 * 这张图的分支结构是固定的（01 之后分两条路、05 之后分三条），
 * 与其让布局引擎猜，不如把坐标写死——每次都长一样，也更像一张真正的路线图。
 *
 * 颜色全部走 CSS 变量，四套主题色和深浅色模式都能跟着变。
 */
</script>

<template>
  <div class="roadmap-wrap">
    <p class="roadmap-hint">← 左右滑动看完整路线 →</p>
    <div class="roadmap">
    <svg viewBox="0 0 1000 848" role="img" aria-label="九章学习路线全景图">
      <defs>
        <marker
          id="rm-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M0,0 L10,5 L0,10 z" class="rm-arrowhead" />
        </marker>
      </defs>

      <!-- ---------- 连线（先画，压在卡片下面） ---------- -->
      <g class="rm-lines">
        <!-- 00 → 01 -->
        <path d="M500,100 L500,134" marker-end="url(#rm-arrow)" />

        <!-- 01 → 02 / 03 分岔 -->
        <path d="M500,236 L500,254 M260,254 L740,254" />
        <path d="M260,254 L260,270" marker-end="url(#rm-arrow)" />
        <path d="M740,254 L740,270" marker-end="url(#rm-arrow)" />

        <!-- 02 / 03 → 04 汇合 -->
        <path d="M260,380 L260,400 M740,380 L740,400" />
        <path d="M260,400 L740,400" />
        <path d="M500,400 L500,414" marker-end="url(#rm-arrow)" />

        <!-- 04 → 05 -->
        <path d="M500,516 L500,550" marker-end="url(#rm-arrow)" />

        <!-- 05 → 06 / 07 / 08 三岔 -->
        <path d="M500,660 L500,680 M185,680 L815,680" />
        <path d="M185,680 L185,694" marker-end="url(#rm-arrow)" />
        <path d="M500,680 L500,694" marker-end="url(#rm-arrow)" />
        <path d="M815,680 L815,694" marker-end="url(#rm-arrow)" />
      </g>

      <!-- ---------- 分岔说明 ---------- -->
      <text class="rm-hint" x="252" y="248" text-anchor="end">想搞懂原理 →</text>
      <text class="rm-hint" x="748" y="248" text-anchor="start">← 想先跑起来</text>

      <!-- ---------- 00 ---------- -->
      <g class="rm-card rm-card--entry">
        <rect x="340" y="28" width="320" height="72" rx="14" />
        <text class="rm-title" x="500" y="60" text-anchor="middle">00 · 开始之前</text>
        <text class="rm-sub" x="500" y="84" text-anchor="middle">怎么读这本书 · 把工具装好</text>
      </g>

      <!-- ---------- 01 ---------- -->
      <g class="rm-card rm-card--core">
        <rect x="300" y="140" width="400" height="96" rx="14" />
        <text class="rm-title" x="500" y="174" text-anchor="middle">01 · 看懂 AI 是什么</text>
        <text class="rm-sub" x="500" y="202" text-anchor="middle">AI / ML / DL / LLM 到底什么关系</text>
        <text class="rm-sub" x="500" y="222" text-anchor="middle">模型是什么 · 训练和推理的区别</text>
      </g>

      <!-- ---------- 02 ---------- -->
      <g class="rm-card rm-card--theory">
        <rect x="60" y="276" width="400" height="104" rx="14" />
        <text class="rm-title" x="260" y="310" text-anchor="middle">02 · 模型是怎么想的</text>
        <text class="rm-sub" x="260" y="338" text-anchor="middle">张量 · 梯度 · 损失函数</text>
        <text class="rm-sub" x="260" y="358" text-anchor="middle">亲手写下第一个能学习的模型</text>
      </g>

      <!-- ---------- 03 ---------- -->
      <g class="rm-card rm-card--practice">
        <rect x="540" y="276" width="400" height="104" rx="14" />
        <text class="rm-title" x="740" y="310" text-anchor="middle">03 · 第一次动手</text>
        <text class="rm-sub" x="740" y="338" text-anchor="middle">token · 采样参数 · 上下文窗口</text>
        <text class="rm-sub" x="740" y="358" text-anchor="middle">打通第一次 API 调用</text>
      </g>

      <!-- ---------- 04 ---------- -->
      <g class="rm-card rm-card--practice">
        <rect x="300" y="420" width="400" height="96" rx="14" />
        <text class="rm-title" x="500" y="454" text-anchor="middle">04 · 把模型用明白</text>
        <text class="rm-sub" x="500" y="482" text-anchor="middle">提示词四要素 · 结构化输出</text>
        <text class="rm-sub" x="500" y="502" text-anchor="middle">few-shot · 思维链 · 怎么评测</text>
      </g>

      <!-- ---------- 05 ---------- -->
      <g class="rm-card rm-card--core">
        <rect x="280" y="556" width="440" height="104" rx="14" />
        <text class="rm-title" x="500" y="590" text-anchor="middle">05 · 给模型知识和工具</text>
        <text class="rm-sub" x="500" y="620" text-anchor="middle">RAG 检索增强 · 微调 · Agent · MCP</text>
      </g>

      <!-- ---------- 06 / 07 / 08 ---------- -->
      <g class="rm-card rm-card--theory">
        <rect x="40" y="700" width="290" height="104" rx="14" />
        <text class="rm-title" x="185" y="734" text-anchor="middle">06 · 多模态世界</text>
        <text class="rm-sub" x="185" y="762" text-anchor="middle">文生图 · 看图说话</text>
        <text class="rm-sub" x="185" y="782" text-anchor="middle">语音识别与合成</text>
      </g>

      <g class="rm-card rm-card--practice">
        <rect x="355" y="700" width="290" height="104" rx="14" />
        <text class="rm-title" x="500" y="734" text-anchor="middle">07 · 工程化与前沿</text>
        <text class="rm-sub" x="500" y="762" text-anchor="middle">量化 · 部署 · 成本</text>
        <text class="rm-sub" x="500" y="782" text-anchor="middle">评测 · 幻觉 · 安全合规</text>
      </g>

      <g class="rm-card rm-card--ref">
        <rect x="670" y="700" width="290" height="104" rx="14" />
        <text class="rm-title" x="815" y="734" text-anchor="middle">08 · 附录</text>
        <text class="rm-sub" x="815" y="762" text-anchor="middle">名词对照表</text>
        <text class="rm-sub" x="815" y="782" text-anchor="middle">卡住了去哪查</text>
      </g>

      <!-- 08 的「随时查」标注 -->
      <text class="rm-hint" x="815" y="830" text-anchor="middle">不按顺序读也行，随时回来翻</text>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.roadmap-wrap {
  margin: 1.8rem 0 2.2rem;
}

/* 宽屏能整张放下，就不必提示滑动 */
.roadmap-hint {
  display: none;
  margin: 0 0 8px;
  font-size: 12px;
  color: var(--vp-c-text-3);
  text-align: center;
}

@media (max-width: 760px) {
  .roadmap-hint { display: block; }
  .roadmap { margin: 0; }
}

.roadmap {
  margin: 0;
  /* 窄屏横向滚动，而不是把字压扁 */
  overflow-x: auto;
  overflow-y: hidden;
  padding-bottom: 4px;
  -webkit-overflow-scrolling: touch;
}

.roadmap svg {
  display: block;
  width: 100%;
  min-width: 680px;
  height: auto;
}

/* ---------- 连线 ---------- */
.rm-lines path {
  fill: none;
  stroke: var(--vp-c-divider);
  stroke-width: 2;
  stroke-linecap: round;
}

.rm-arrowhead {
  fill: var(--vp-c-text-3);
}

/* ---------- 卡片 ---------- */
.rm-card rect {
  fill: var(--vp-c-bg-soft);
  stroke: var(--vp-c-divider);
  stroke-width: 1.5;
  transition: stroke 0.2s;
}

.rm-card--entry rect {
  fill: var(--ez-brand-soft);
  stroke: var(--vp-c-brand-2);
}

.rm-card--core rect {
  stroke: var(--vp-c-brand-1);
  stroke-width: 2;
}

.rm-card--theory rect {
  stroke: color-mix(in srgb, var(--vp-c-brand-1) 45%, var(--vp-c-divider));
}

.rm-card--practice rect {
  stroke: color-mix(in srgb, var(--ez-hands-on) 55%, var(--vp-c-divider));
}

.rm-card--ref rect {
  stroke-dasharray: 5 4;
  fill: transparent;
}

/* ---------- 文字 ---------- */
.rm-title {
  font-size: 25px;
  font-weight: 700;
  fill: var(--vp-c-text-1);
  letter-spacing: 0.01em;
}

.rm-sub {
  font-size: 19px;
  fill: var(--vp-c-text-2);
}

.rm-hint {
  font-size: 18px;
  fill: var(--vp-c-text-3);
  font-style: italic;
}
</style>
