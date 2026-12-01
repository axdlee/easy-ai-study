<script setup lang="ts">
/**
 * 类比卡：全书最重要的视觉组件
 *
 * 这本书的核心方法论就是「用一个生活场景解释一个技术概念」，
 * 但它必须成对出现——类比 + 它在哪里失效，否则会教出错误直觉。
 *
 * 用法：
 *   <Analogy scene="乐高积木" limit="乐高有说明书，模型没有">
 *   模型拿到的是积木编号，从来没逐笔看过这个字。
 *   </Analogy>
 *
 * 注意 limit 是必填的。一个不说明边界的类比，比没有类比更危险。
 */
defineProps<{
  /** 生活场景名，如「乐高积木」「开卷考试」 */
  scene: string
  /** 这个类比在哪里不成立 */
  limit: string
}>()
</script>

<template>
  <div class="analogy">
    <div class="analogy-scene">
      <span class="analogy-badge">🧠 打个比方</span>
      <span class="analogy-scene-name">{{ scene }}</span>
    </div>
    <div class="analogy-body"><slot /></div>
    <div class="analogy-limit">
      <span class="analogy-limit-label">这个比方到这里就不准了</span>
      <span class="analogy-limit-text">{{ limit }}</span>
    </div>
  </div>
</template>

<style scoped>
.analogy {
  margin: 1.8rem 0;
  overflow: hidden;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, #f0a020 7%, var(--vp-c-bg)) 0%,
    var(--vp-c-bg) 100%
  );
  border: 1px solid color-mix(in srgb, #f0a020 32%, var(--vp-c-divider));
  border-radius: 12px;
}

.analogy-scene {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.75rem 1.1rem;
  border-bottom: 1px solid color-mix(in srgb, #f0a020 22%, transparent);
}

.analogy-badge {
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #b87400;
}

.dark .analogy-badge {
  color: #f0b445;
}

.analogy-scene-name {
  padding: 2px 9px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #b87400;
  background: color-mix(in srgb, #f0a020 15%, transparent);
  border-radius: 999px;
}

.dark .analogy-scene-name {
  color: #f0b445;
}

.analogy-body {
  padding: 0.9rem 1.1rem;
  font-size: 0.95rem;
  line-height: 1.85;
  color: var(--vp-c-text-1);
}

.analogy-body :deep(p:first-child) {
  margin-top: 0;
}

.analogy-body :deep(p:last-child) {
  margin-bottom: 0;
}

.analogy-limit {
  display: flex;
  gap: 0.6rem;
  align-items: baseline;
  padding: 0.6rem 1.1rem 0.8rem;
  font-size: 0.84rem;
  line-height: 1.7;
  color: var(--vp-c-text-2);
  border-top: 1px dashed color-mix(in srgb, #f0a020 26%, transparent);
}

.analogy-limit-label {
  flex-shrink: 0;
  font-weight: 600;
  color: #c0392b;
}

.dark .analogy-limit-label {
  color: #ff8070;
}
</style>
