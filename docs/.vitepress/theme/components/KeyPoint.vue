<script setup lang="ts">
/**
 * 一句话总结卡：每节结束时把「这一节到底说了什么」压成一句
 *
 * 用法：
 *   <KeyPoint>模型看到的不是字，是编号。</KeyPoint>
 */
withDefaults(defineProps<{ title?: string }>(), { title: '一句话记住' })
</script>

<template>
  <div class="keypoint" :class="{ 'keypoint-misconception': title?.startsWith('误区') }">
    <div class="keypoint-label">{{ title?.startsWith('误区') ? '⚠ ' + title : title }}</div>
    <div class="keypoint-text"><slot /></div>
  </div>
</template>

<style scoped>
.keypoint {
  position: relative;
  margin: 1.8rem 0;
  padding: 1rem 1.1rem 1rem 3rem;
  background: var(--vp-c-bg-soft);
  border-left: 3px solid var(--vp-c-brand-1);
  border-radius: 0 10px 10px 0;
}

.keypoint-label {
  margin-bottom: 0.35rem;
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--vp-c-brand-1);
  /* 不做 uppercase：标题里常带 Server/Agent 等术语，强转大写会改变术语形态 */
}

/* 误区卡：橙色左边框 + 警示色标签，与「一句话记住」视觉区分 */
.keypoint-misconception {
  border-left-color: #e6772e;
  background: color-mix(in srgb, #e6772e 6%, var(--vp-c-bg-soft));
}
.keypoint-misconception .keypoint-label {
  color: #c2570a;
}
html.dark .keypoint-misconception {
  background: color-mix(in srgb, #e6772e 10%, var(--vp-c-bg-soft));
}
html.dark .keypoint-misconception .keypoint-label {
  color: #f59e6d;
}

.keypoint-text {
  font-size: 0.98rem;
  font-weight: 500;
  line-height: 1.75;
  color: var(--vp-c-text-1);
}

.keypoint-text :deep(p) {
  margin: 0;
}

/* 卡片正文本身已是 500 字重，strong 默认的 600 在这里几乎看不出加粗，
   所以提高对比度并加深颜色，让"这句话里最要紧的那半句"能被一眼抓到 */
.keypoint-text :deep(strong) {
  font-weight: 700;
  color: var(--vp-c-brand-1);
}

.keypoint::before {
  content: "💡";
  position: absolute;
  top: 1.05rem;
  left: 1rem;
  font-size: 1.1rem;
  line-height: 1;
}
</style>
