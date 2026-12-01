<script setup lang="ts">
/**
 * 术语提示：正文里第一次出现的行内术语，带个虚下划线，悬停/点击出解释
 *
 * 用法：
 *   <Term t="把文字切成小块的办法">分词</Term>
 *
 * 或配合术语表（自动从 /glossary 取）：
 *   <Term id="token" />
 */
import { ref } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 直接给解释 */
    t?: string
    /** 预留：从术语表按 id 取 */
    id?: string
  }>(),
  { t: '' },
)

const open = ref(false)
</script>

<template>
  <span
    class="term"
    tabindex="0"
    @mouseenter="open = true"
    @mouseleave="open = false"
    @focus="open = true"
    @blur="open = false"
  >
    <slot />
    <span v-if="open && t" class="term-tip">{{ t }}</span>
  </span>
</template>

<style scoped>
.term {
  position: relative;
  border-bottom: 1px dashed var(--vp-c-brand-1);
  cursor: help;
  outline: none;
}

.term-tip {
  position: absolute;
  left: 50%;
  bottom: calc(100% + 8px);
  z-index: 50;
  width: max-content;
  max-width: 260px;
  padding: 0.5rem 0.7rem;
  font-size: 0.82rem;
  font-weight: 400;
  line-height: 1.6;
  color: var(--vp-c-text-1);
  text-align: left;
  white-space: normal;
  background: var(--vp-c-bg-elv);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
  transform: translateX(-50%);
}

.term-tip::after {
  content: "";
  position: absolute;
  top: 100%;
  left: 50%;
  border: 5px solid transparent;
  border-top-color: var(--vp-c-bg-elv);
  transform: translateX(-50%);
}
</style>
