<script setup lang="ts">
/**
 * 单个步骤，必须放在 <Steps> 里
 *
 * 用法：
 *   <Steps>
 *   <Step title="装 Python">去 python.org 下载 3.12</Step>
 *   <Step title="建虚拟环境">python -m venv .venv</Step>
 *   </Steps>
 */
defineProps<{ title: string }>()
</script>

<template>
  <li class="step">
    <div class="step-marker" aria-hidden="true" />
    <div class="step-content">
      <p class="step-title">{{ title }}</p>
      <div class="step-body"><slot /></div>
    </div>
  </li>
</template>

<style scoped>
.step {
  position: relative;
  display: flex;
  gap: 1rem;
  padding-bottom: 1.5rem;
}

/* 连接线 */
.step:not(:last-child)::before {
  content: "";
  position: absolute;
  left: 15px;
  top: 34px;
  bottom: 2px;
  width: 2px;
  background: var(--vp-c-divider);
}

.step-marker {
  position: relative;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
  counter-increment: step;
}

.step-marker::after {
  content: counter(step);
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  font-weight: 700;
  color: #fff;
}

.step-content {
  flex: 1;
  min-width: 0;
  padding-top: 3px;
}

.step-title {
  margin: 0 0 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.5;
  color: var(--vp-c-text-1);
}

.step-body {
  font-size: 0.94rem;
  line-height: 1.75;
  color: var(--vp-c-text-2);
}

.step-body :deep(p) {
  margin: 0.4rem 0;
}

/* 步骤内的代码块一律折行，不横向滚动。
   原因：Step 里放的多是一两行的示意片段（一段提示词、一条命令、一行输出）。
   手机上横向滚动条不显示，读者只会看到内容在右边缘被切断，误以为排版坏了。
   真要跑的长代码不该塞进 Step，放在正文里。 */
.step-body :deep(div[class*='language-']) {
  margin: 0.5rem 0;
  max-width: 100%;
  overflow-x: hidden;
  padding-left: 0;
  /* VitePress 默认给 li 内代码块设了 8px 0 0 8px 的不对称圆角（预留左侧行号条），
     这里行号已去掉，四个角要还原成圆的，否则右边像被裁掉一块 */
  border-radius: var(--ez-radius);
}

.step-body :deep(div[class*='language-'] pre) {
  overflow-x: hidden;
}

.step-body :deep(div[class*='language-'] pre),
.step-body :deep(div[class*='language-'] pre code) {
  white-space: pre-wrap;
  word-break: break-word;
}

/* 单行片段用不上行号，而且行号列会挤掉本来就不多的宽度 */
.step-body :deep(.line-numbers-wrapper) {
  display: none;
}

/* 语言标签固定在右上角，窄屏会压住第一行代码（375px 下实测重叠）。
   Step 里的片段本来就只有一两行，语言从上下文一眼能看出，直接不显示。 */
.step-body :deep(div[class*='language-'] > span.lang) {
  display: none;
}

.step-body :deep(div[class*='language-'] pre) {
  padding: 0.85rem 0;
}

.step-body :deep(div[class*='language-'] pre code) {
  padding: 0 1.1rem;
}
</style>
