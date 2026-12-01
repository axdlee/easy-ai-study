<script setup lang="ts">
/**
 * 自测题：题干 + 折叠的参考答案
 *
 * 用法：
 *   <Quiz n="1" q="为什么模型数不清 strawberry 里有几个 r？">
 *   因为它看到的是块，不是字母。
 *   </Quiz>
 */
import { computed } from 'vue'
import { miniMarkdown } from '../mini-md'

const props = withDefaults(defineProps<{ n?: string; q: string }>(), { n: '' })

/**
 * 题干写在属性 q 里，markdown-it 看不到，必须在这里单独渲染一次。
 * 否则 `x.T` 会显示成带反引号的原文。
 */
const qHtml = computed(() => miniMarkdown(props.q))
</script>

<template>
  <div class="quiz">
    <div class="quiz-q">
      <span v-if="n" class="quiz-n">{{ n }}</span>
      <span class="quiz-text" v-html="qHtml" />
    </div>
    <details class="quiz-a">
      <summary>看答案</summary>
      <div class="quiz-a-body"><slot /></div>
    </details>
  </div>
</template>

<style scoped>
.quiz {
  margin: 1rem 0;
  padding: 0.9rem 1.1rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
}

.quiz-q {
  display: flex;
  gap: 0.6rem;
  font-size: 0.95rem;
  font-weight: 500;
  line-height: 1.75;
  color: var(--vp-c-text-1);
}

.quiz-n {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  margin-top: 3px;
  font-size: 0.78rem;
  font-weight: 700;
  color: #fff;
  background: var(--vp-c-brand-1);
  border-radius: 50%;
}

.quiz-a {
  margin-top: 0.6rem;
  padding-left: 1.75rem;
}

.quiz-a summary {
  font-size: 0.85rem;
  color: var(--vp-c-brand-1);
  cursor: pointer;
  user-select: none;
  list-style: none;
}

.quiz-a summary::-webkit-details-marker {
  display: none;
}

.quiz-a summary::before {
  content: "▸ ";
  display: inline-block;
  transition: transform 0.18s;
}

.quiz-a[open] summary::before {
  transform: rotate(90deg);
}

.quiz-a-body {
  margin-top: 0.6rem;
  padding: 0.7rem 0.9rem;
  font-size: 0.9rem;
  line-height: 1.78;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg);
  border-left: 2px solid var(--vp-c-brand-1);
  border-radius: 0 6px 6px 0;
}

.quiz-a-body :deep(p:first-child) {
  margin-top: 0;
}

.quiz-a-body :deep(p:last-child) {
  margin-bottom: 0;
}
</style>
