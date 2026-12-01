<script setup lang="ts">
/**
 * 图 + 自动编号 + 题注 + 点击放大
 *
 * 用法：
 *   <Fig caption="同一句话，在两种分词器下的切法">
 *     <img src="/images/030/030-f1.webp" alt="..." />
 *   </Fig>
 *
 * 省略 caption 时只放大、不显示题注。
 * 序号由 CSS counter 自动生成，同一页内递增，作者不用手写「图 1」「图 2」。
 */
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { miniMarkdown } from '../mini-md'

const props = withDefaults(defineProps<{ caption?: string }>(), { caption: '' })

const captionHtml = computed(() => miniMarkdown(props.caption))

const zoomed = ref(false)
const innerHTML = ref('')

function onEsc(e: KeyboardEvent) {
  if (e.key === 'Escape') zoomed.value = false
}
onMounted(() => document.addEventListener('keydown', onEsc))
onUnmounted(() => document.removeEventListener('keydown', onEsc))

function openZoom(e: MouseEvent) {
  const target = e.currentTarget as HTMLElement
  const clone = target.cloneNode(true) as HTMLElement
  innerHTML.value = clone.innerHTML
  zoomed.value = true
}
</script>

<template>
  <figure class="fig">
    <div class="fig-body" @click="openZoom">
      <slot />
      <span class="fig-zoom-hint" aria-hidden="true">点击放大</span>
    </div>
    <figcaption v-if="caption" class="fig-cap">
      <span class="fig-num" />
      <span class="fig-text" v-html="captionHtml" />
    </figcaption>

    <Teleport to="body">
      <div v-if="zoomed" class="fig-overlay" @click="zoomed = false">
        <div class="fig-overlay-inner" v-html="innerHTML" @click.stop />
        <button class="fig-overlay-close" @click="zoomed = false" aria-label="关闭">✕</button>
      </div>
    </Teleport>
  </figure>
</template>

<style scoped>
.fig {
  margin: 2rem 0;
  text-align: center;
}

.fig-body {
  position: relative;
  cursor: zoom-in;
}

.fig-body :deep(svg),
.fig-body :deep(img) {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 0 auto;
  border-radius: 8px;
}

/* 竖版插画（比如那种上山路线图）按宽度铺满会占满两三屏，
   读起来像翻海报。给它一个高度上限，宽度自适应，两侧留白。 */
.fig-body :deep(img) {
  max-height: 620px;
  width: auto;
}

.fig-zoom-hint {
  position: absolute;
  right: 8px;
  bottom: 8px;
  padding: 2px 8px;
  font-size: 12px;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  opacity: 0;
  transition: opacity 0.2s;
  pointer-events: none;
}

.fig-body:hover .fig-zoom-hint {
  opacity: 1;
}

.fig-cap {
  margin-top: 0.7rem;
  font-size: 0.86rem;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.fig-num {
  counter-increment: fig;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}

.fig-num::before {
  content: "图 " counter(fig) " · ";
}

.fig-overlay {
  position: fixed;
  inset: 0;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4vh 4vw;
  background: rgba(0, 0, 0, 0.82);
  cursor: zoom-out;
  animation: fig-fade 0.15s ease-out;
}

.fig-overlay-inner {
  max-width: 92vw;
  max-height: 92vh;
  overflow: auto;
  cursor: default;
}

.fig-overlay-inner :deep(svg),
.fig-overlay-inner :deep(img) {
  max-width: 92vw;
  max-height: 88vh;
  width: auto;
  height: auto;
  background: #fff;
  border-radius: 8px;
}

.fig-overlay-close {
  position: absolute;
  top: 16px;
  right: 20px;
  width: 36px;
  height: 36px;
  font-size: 18px;
  color: #fff;
  background: rgba(255, 255, 255, 0.12);
  border: none;
  border-radius: 50%;
  cursor: pointer;
}

.fig-overlay-close:hover {
  background: rgba(255, 255, 255, 0.22);
}

@keyframes fig-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
