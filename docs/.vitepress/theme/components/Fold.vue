<script setup lang="ts">
/**
 * 折叠块：把「展开看细节」的内容收起来，让主干保持清爽
 *
 * 用法：
 *   <Fold title="为什么是 202，不是 200">
 *   正文…
 *   </Fold>
 */
import { ref } from 'vue'

withDefaults(
  defineProps<{ title: string; open?: boolean }>(),
  { open: false },
)

const expanded = ref(false)
</script>

<template>
  <details class="fold" :open="open" @toggle="expanded = ($event.target as HTMLDetailsElement).open">
    <summary class="fold-head">
      <span class="fold-chevron" :class="{ 'is-open': expanded }">▸</span>
      <span class="fold-title">{{ title }}</span>
    </summary>
    <div class="fold-body"><slot /></div>
  </details>
</template>

<style scoped>
.fold {
  margin: 1.2rem 0;
  overflow: hidden;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
}

.fold-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.7rem 1rem;
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
  cursor: pointer;
  user-select: none;
  list-style: none;
}

.fold-head::-webkit-details-marker {
  display: none;
}

.fold-head:hover {
  background: var(--vp-c-bg-soft);
}

.fold-chevron {
  display: inline-block;
  font-size: 0.7rem;
  color: var(--vp-c-brand-1);
  transition: transform 0.18s ease;
}

.fold-chevron.is-open {
  transform: rotate(90deg);
}

.fold-body {
  padding: 0 1rem 0.9rem;
  font-size: 0.92rem;
  line-height: 1.78;
  color: var(--vp-c-text-2);
  border-top: 1px solid var(--vp-c-divider);
  padding-top: 0.8rem;
}

.fold-body :deep(p:first-child) {
  margin-top: 0;
}

.fold-body :deep(p:last-child) {
  margin-bottom: 0;
}
</style>
