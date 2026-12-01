<script setup lang="ts">
/**
 * 左右对比：把「A 是这样，B 是那样」摆在一起看
 *
 * 用法：
 *   <Compare left="cl100k_base" right="o200k_base">
 *     <template #left>…</template>
 *     <template #right>…</template>
 *   </Compare>
 */
withDefaults(
  defineProps<{
    left?: string
    right?: string
    /** 强调一侧：'left' | 'right' | 'none' */
    highlight?: 'left' | 'right' | 'none'
  }>(),
  { left: 'A', right: 'B', highlight: 'none' },
)
</script>

<template>
  <div class="compare" :class="`hl-${highlight}`">
    <div class="compare-side compare-left">
      <div class="compare-head">{{ left }}</div>
      <div class="compare-body"><slot name="left" /></div>
    </div>
    <div class="compare-side compare-right">
      <div class="compare-head">{{ right }}</div>
      <div class="compare-body"><slot name="right" /></div>
    </div>
  </div>
</template>

<style scoped>
.compare {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1px;
  margin: 1.6rem 0;
  overflow: hidden;
  background: var(--vp-c-divider);
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
}

.compare-side {
  display: flex;
  flex-direction: column;
  background: var(--vp-c-bg);
}

.compare-head {
  padding: 0.55rem 0.9rem;
  font-size: 0.82rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
}

.compare-body {
  flex: 1;
  padding: 0.9rem;
  font-size: 0.92rem;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.compare-body :deep(p:first-child) {
  margin-top: 0;
}

.compare-body :deep(p:last-child) {
  margin-bottom: 0;
}

.hl-left .compare-left .compare-head {
  color: var(--vp-c-brand-1);
}

.hl-right .compare-right .compare-head {
  color: var(--vp-c-brand-1);
}

@media (max-width: 640px) {
  .compare {
    grid-template-columns: 1fr;
  }

  .compare-left {
    border-bottom: 1px solid var(--vp-c-divider);
  }
}
</style>
