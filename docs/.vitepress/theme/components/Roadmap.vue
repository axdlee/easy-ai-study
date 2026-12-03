<script setup lang="ts">
/**
 * 学习路线全景图
 *
 * 为什么不用 mermaid：mermaid 的 flowchart 布局是自动的，十三章会被拉成
 * 高矮不一的方框、连线绕来绕去，反而看不清「先学什么、在哪转向」。
 * 这张图的结构是固定的（四段递进 + 数学扩展 + 附录），
 * 与其让布局引擎猜，不如把坐标写死——每次都长一样，也更像一张真正的路线图。
 *
 * 颜色全部走 CSS 变量，四套主题色和深浅色模式都能跟着变。
 */
</script>

<template>
  <div class="roadmap-wrap">
    <p class="roadmap-hint">← 左右滑动看完整路线 →</p>
    <div class="roadmap">
      <svg viewBox="0 0 1000 1872" role="img" aria-label="全书学习路线全景图：十三章主线加数学扩展">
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

        <!-- ================= 四段的底色 ================= -->
        <g class="rm-band">
          <rect x="268" y="14" width="464" height="568" rx="18" />
          <rect x="268" y="606" width="464" height="344" rx="18" />
          <rect x="268" y="974" width="464" height="344" rx="18" />
          <rect x="268" y="1342" width="464" height="232" rx="18" />
          <rect x="268" y="1598" width="464" height="124" rx="18" />
        </g>

        <!-- ================= 段名 ================= -->
        <text class="rm-phase" x="248" y="243" text-anchor="end">先用起来</text>
        <text class="rm-phase-sub" x="248" y="272" text-anchor="end">00 – 04 章</text>

        <text class="rm-phase" x="248" y="723" text-anchor="end">让它更能干</text>
        <text class="rm-phase-sub" x="248" y="752" text-anchor="end">05 – 07 章</text>

        <text class="rm-phase" x="248" y="1091" text-anchor="end">回头看原理</text>
        <text class="rm-phase-sub" x="248" y="1120" text-anchor="end">08 – 10 章</text>

        <text class="rm-phase" x="248" y="1459" text-anchor="end">做成产品</text>
        <text class="rm-phase-sub" x="248" y="1488" text-anchor="end">11 – 12 章</text>

        <!-- ================= 连线（先画，压在卡片下面） ================= -->
        <g class="rm-lines">
          <path d="M500,118 L500,142" marker-end="url(#rm-arrow)" />
          <path d="M500,230 L500,254" marker-end="url(#rm-arrow)" />
          <path d="M500,342 L500,366" marker-end="url(#rm-arrow)" />
          <path d="M500,454 L500,478" marker-end="url(#rm-arrow)" />
          <path d="M500,566 L500,622" marker-end="url(#rm-arrow)" />
          <path d="M500,710 L500,734" marker-end="url(#rm-arrow)" />
          <path d="M500,822 L500,846" marker-end="url(#rm-arrow)" />
          <path d="M500,934 L500,990" marker-end="url(#rm-arrow)" />
          <path d="M500,1078 L500,1102" marker-end="url(#rm-arrow)" />
          <path d="M500,1190 L500,1214" marker-end="url(#rm-arrow)" />
          <path d="M500,1302 L500,1358" marker-end="url(#rm-arrow)" />
          <path d="M500,1446 L500,1470" marker-end="url(#rm-arrow)" />
          <path d="M500,1558 L500,1614" marker-end="url(#rm-arrow)" />
          <path d="M500,1702 L500,1726" marker-end="url(#rm-arrow)" />
        </g>

        <!-- ================= 00 ================= -->
        <g class="rm-card rm-card--entry">
          <rect x="300" y="30" width="400" height="88" rx="14" />
          <text class="rm-title" x="500" y="66" text-anchor="middle">00 · 开始之前</text>
          <text class="rm-sub" x="500" y="94" text-anchor="middle">怎么读这本书 · 把工具装好</text>
        </g>

        <!-- ================= 01 ================= -->
        <g class="rm-card rm-card--practice">
          <rect x="300" y="142" width="400" height="88" rx="14" />
          <text class="rm-title" x="500" y="178" text-anchor="middle">01 · 第一次对话</text>
          <text class="rm-sub" x="500" y="206" text-anchor="middle">二十分钟说上第一句话 · 它的死穴</text>
        </g>

        <!-- ================= 02 ================= -->
        <g class="rm-card rm-card--basic">
          <rect x="300" y="254" width="400" height="88" rx="14" />
          <text class="rm-title" x="500" y="290" text-anchor="middle">02 · 看懂 AI 是什么</text>
          <text class="rm-sub" x="500" y="318" text-anchor="middle">四个词什么关系 · 模型里装的是什么</text>
        </g>

        <!-- ================= 03 ================= -->
        <g class="rm-card rm-card--practice">
          <rect x="300" y="366" width="400" height="88" rx="14" />
          <text class="rm-title" x="500" y="402" text-anchor="middle">03 · 第一次动手</text>
          <text class="rm-sub" x="500" y="430" text-anchor="middle">token · 采样参数 · 上下文窗口</text>
        </g>

        <!-- ================= 04 ================= -->
        <g class="rm-card rm-card--practice">
          <rect x="300" y="478" width="400" height="88" rx="14" />
          <text class="rm-title" x="500" y="514" text-anchor="middle">04 · 把模型用明白</text>
          <text class="rm-sub" x="500" y="542" text-anchor="middle">提示词 · 结构化输出 · 评测与 API 工程</text>
        </g>

        <!-- ================= 05 ================= -->
        <g class="rm-card rm-card--practice">
          <rect x="300" y="622" width="400" height="88" rx="14" />
          <text class="rm-title" x="500" y="658" text-anchor="middle">05 · 让模型会用工具</text>
          <text class="rm-sub" x="500" y="686" text-anchor="middle">亲手拆一个 Agent · MCP · 推理 · AI 编程</text>
        </g>

        <!-- ================= 06 ================= -->
        <g class="rm-card rm-card--practice">
          <rect x="300" y="734" width="400" height="88" rx="14" />
          <text class="rm-title" x="500" y="770" text-anchor="middle">06 · 给模型知识</text>
          <text class="rm-sub" x="500" y="798" text-anchor="middle">RAG 五步 · 检索质量 · 长上下文还是 RAG</text>
        </g>

        <!-- ================= 07 ================= -->
        <g class="rm-card rm-card--practice">
          <rect x="300" y="846" width="400" height="88" rx="14" />
          <text class="rm-title" x="500" y="882" text-anchor="middle">07 · 微调自己的模型</text>
          <text class="rm-sub" x="500" y="910" text-anchor="middle">该不该调 · 备数据 · 跑 SFT · 崩了怎么救</text>
        </g>

        <!-- ================= 08 ================= -->
        <g class="rm-card rm-card--theory">
          <rect x="300" y="990" width="400" height="88" rx="14" />
          <text class="rm-title" x="500" y="1026" text-anchor="middle">08 · 模型到底怎么想的</text>
          <text class="rm-sub" x="500" y="1054" text-anchor="middle">张量 · 梯度 · 拆开 Transformer · 多头注意力</text>
        </g>

        <!-- ================= 09 ================= -->
        <g class="rm-card rm-card--theory">
          <rect x="300" y="1102" width="400" height="88" rx="14" />
          <text class="rm-title" x="500" y="1138" text-anchor="middle">09 · 深度学习全景</text>
          <text class="rm-sub" x="500" y="1166" text-anchor="middle">决策树与 SVM · CNN · RNN · 优化器</text>
        </g>

        <!-- ================= 10 ================= -->
        <g class="rm-card rm-card--advanced">
          <rect x="300" y="1214" width="400" height="88" rx="14" />
          <text class="rm-title" x="500" y="1250" text-anchor="middle">10 · 多模态</text>
          <text class="rm-sub" x="500" y="1278" text-anchor="middle">文生图 · 看图说话 · 语音 · 视频 · 图像编辑</text>
        </g>

        <!-- ================= 11 ================= -->
        <g class="rm-card rm-card--advanced">
          <rect x="300" y="1358" width="400" height="88" rx="14" />
          <text class="rm-title" x="500" y="1394" text-anchor="middle">11 · 工程化与前沿</text>
          <text class="rm-sub" x="500" y="1422" text-anchor="middle">量化 · 部署 · 成本 · 评测 · 前沿地图</text>
        </g>

        <!-- ================= 12 ================= -->
        <g class="rm-card rm-card--core">
          <rect x="300" y="1470" width="400" height="88" rx="14" />
          <text class="rm-title" x="500" y="1506" text-anchor="middle">12 · 做产品</text>
          <text class="rm-sub" x="500" y="1534" text-anchor="middle">什么问题该交给 AI · 做 Demo · 上线之后</text>
        </g>

        <!-- ================= 97 ================= -->
        <g class="rm-card rm-card--extend">
          <rect x="300" y="1614" width="400" height="88" rx="14" />
          <text class="rm-title" x="500" y="1650" text-anchor="middle">97 · 数学深水区（扩展）</text>
          <text class="rm-sub" x="500" y="1678" text-anchor="middle">导数 · 交叉熵 · 特征值——选修，随时进随时出</text>
        </g>

        <!-- ================= 附录 ================= -->
        <g class="rm-card rm-card--ref">
          <rect x="300" y="1726" width="400" height="88" rx="14" />
          <text class="rm-title" x="500" y="1762" text-anchor="middle">99 · 附录</text>
          <text class="rm-sub" x="500" y="1790" text-anchor="middle">名词对照表 · 卡点急救包 · 参考资料</text>
        </g>

        <text class="rm-hint" x="500" y="1854" text-anchor="middle">97 章选修，不读不影响主线；附录不按顺序读也行，随时回来翻</text>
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
  .roadmap-hint {
    display: block;
  }
  .roadmap {
    margin: 0;
  }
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

/* ---------- 四段底色 ---------- */
.rm-band rect {
  fill: var(--vp-c-bg-soft);
  opacity: 0.45;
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
  fill: var(--vp-c-bg);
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
  stroke-width: 2.5;
  fill: var(--ez-brand-soft);
}

.rm-card--basic rect {
  stroke: color-mix(in srgb, var(--vp-c-text-3) 60%, var(--vp-c-divider));
}

.rm-card--theory rect {
  stroke: color-mix(in srgb, var(--vp-c-brand-1) 45%, var(--vp-c-divider));
}

.rm-card--practice rect {
  stroke: color-mix(in srgb, var(--ez-hands-on) 55%, var(--vp-c-divider));
}

.rm-card--advanced rect {
  stroke: color-mix(in srgb, var(--ez-analogy) 45%, var(--vp-c-divider));
}

.rm-card--extend rect {
  stroke: color-mix(in srgb, var(--vp-c-brand-1) 45%, var(--vp-c-divider));
  stroke-dasharray: 7 5;
  fill: transparent;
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

.rm-phase {
  font-size: 23px;
  font-weight: 700;
  fill: var(--vp-c-brand-1);
}

.rm-phase-sub {
  font-size: 18px;
  fill: var(--vp-c-text-3);
}

.rm-hint {
  font-size: 18px;
  fill: var(--vp-c-text-3);
  font-style: italic;
}
</style>
