<script setup lang="ts">
/**
 * 动图容器：把 SVG + <animate> 的动画包进来，并提供暂停能力
 *
 * 为什么需要暂停：
 * GitHub 网页里的 GIF 不能暂停也不能拖回，初学者跟不上。
 * SVG + SMIL 动画可以用 CSS 的 animation-play-state 冻结，
 * 这里给一个按钮，让读者自己决定什么时候看。
 *
 * 用法：
 *   <Anim caption="梯度下降：每次朝最陡的方向挪一小步">
 *     <svg>…<animate …/>…</svg>
 *   </Anim>
 */
import { ref, computed, onMounted } from 'vue'
import { miniMarkdown } from '../mini-md'

const props = withDefaults(
  defineProps<{ caption?: string; autoplay?: boolean }>(),
  { caption: '', autoplay: true },
)

const playing = ref(props.autoplay)
// SMIL 动画的冻结只能调 svg.pauseAnimations()，CSS 的
// animation-play-state 只对 CSS Animation 生效（review-057 发现）
const stage = ref<HTMLElement | null>(null)

/** 图注支持 **加粗** 和 `行内代码`，与 Fig 组件保持一致 */
const captionHtml = computed(() => miniMarkdown(props.caption))

function toggle() {
  playing.value = !playing.value
  syncPlaying()
}

function syncPlaying() {
  if (!stage.value) return
  stage.value.querySelectorAll('svg').forEach((svg) => {
    if (playing.value) svg.unpauseAnimations()
    else svg.pauseAnimations()
  })
}

// 系统开了「减少动态效果」的读者（晕动症、前庭敏感），进场不自动播放，
// 由读者自己点「▶ 播放」。SMIL 部分走 pauseAnimations()，
// CSS keyframes 部分由 custom.css 里的 prefers-reduced-motion 规则兜底。
onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    playing.value = false
    syncPlaying()
  }
})
</script>

<template>
  <figure class="anim" :class="{ paused: !playing }">
    <div class="anim-stage" ref="stage">
      <slot />
      <button class="anim-btn" @click="toggle" :aria-label="playing ? '暂停' : '播放'">
        {{ playing ? '⏸ 暂停' : '▶ 播放' }}
      </button>
    </div>
    <figcaption v-if="caption" class="anim-cap">
      <span class="anim-num" />
      <span v-html="captionHtml" />
    </figcaption>
  </figure>
</template>

<style scoped>
.anim {
  margin: 2rem 0;
  text-align: center;
}

.anim-stage {
  position: relative;
}

.anim-stage :deep(svg) {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 0 auto;
}

/* 780 的 viewBox 塞进手机 327px 会被压到 0.42 倍，12px 的字只剩 5px。
   给 svg 一个下限宽度，装不下就让舞台横向滚动（暂停按钮仍固定在右下角）。 */
.anim-stage {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.anim-stage :deep(svg) {
  min-width: 660px;
}

/* 暂停：冻结所有 SMIL 动画 */
.anim.paused .anim-stage :deep(svg *) {
  animation-play-state: paused !important;
}

.anim.paused .anim-stage :deep(svg) {
  animation-play-state: paused !important;
}

.anim-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 4px 10px;
  font-size: 12px;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.2s;
}

.anim-stage:hover .anim-btn {
  opacity: 1;
}

.anim-cap {
  margin-top: 0.7rem;
  font-size: 0.86rem;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.anim-num {
  counter-increment: fig;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}

.anim-num::before {
  content: "动图 " counter(fig) " · ";
}
</style>
