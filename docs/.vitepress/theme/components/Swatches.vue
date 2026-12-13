<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

// 四套主题色：默认蓝 / 紫 / 绿 / 橙。只换品牌色系，
// 语义色（提示橙、成功绿、警告红）保持不变，不影响组件含义。
const THEMES = [
  { id: 'blue', label: '晴空', dot: '#3b6fe0' },
  { id: 'purple', label: '暮紫', dot: '#8b5cf6' },
  { id: 'green', label: '青竹', dot: '#10b981' },
  { id: 'orange', label: '暖阳', dot: '#ea8a1f' },
]

const open = ref(false)
const current = ref('blue')
const root = ref(null)

function apply(id) {
  current.value = id
  const el = document.documentElement
  if (id === 'blue') delete el.dataset.ezTheme
  else el.dataset.ezTheme = id
  try { localStorage.setItem('ez-theme', id) } catch {}
}

function toggle() { open.value = !open.value }

function onDocClick(e) {
  if (root.value && !root.value.contains(e.target)) open.value = false
}

onMounted(() => {
  let saved = 'blue'
  try { saved = localStorage.getItem('ez-theme') || 'blue' } catch {}
  apply(saved)
  document.addEventListener('click', onDocClick)
})

onUnmounted(() => document.removeEventListener('click', onDocClick))
</script>

<template>
  <div ref="root" class="ez-swatches">
    <button
      class="ez-swatches-btn"
      :aria-label="`主题色：${THEMES.find(t => t.id === current)?.label ?? current}，点击更换`"
      title="换个主题色"
      @click="toggle"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M8 1.5a6.5 6.5 0 1 0 0 13c.83 0 1.5-.67 1.5-1.5 0-.4-.15-.74-.38-1.01-.22-.26-.37-.6-.37-.99 0-.83.67-1.5 1.5-1.5H12a3.5 3.5 0 0 0 3.5-3.5C15.5 4.7 12.14 1.5 8 1.5Z"
          stroke="currentColor" stroke-width="1.3"
        />
        <circle cx="5.2" cy="6.2" r="1.05" fill="currentColor" />
        <circle cx="8.6" cy="4.3" r="1.05" fill="currentColor" />
        <circle cx="11.6" cy="6.6" r="1.05" fill="currentColor" />
      </svg>
    </button>
    <Transition name="ez-pop">
      <div v-if="open" class="ez-swatches-pop">
        <div class="ez-swatches-title">主题色</div>
        <button
          v-for="t in THEMES"
          :key="t.id"
          class="ez-swatch"
          :class="{ active: current === t.id }"
          @click="apply(t.id); open = false"
        >
          <span class="ez-swatch-dot" :style="{ background: t.dot }" />
          <span class="ez-swatch-label">{{ t.label }}</span>
          <svg v-if="current === t.id" class="ez-swatch-check" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2.5 6.5 5 9l4.5-5.5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.ez-swatches {
  position: relative;
  display: inline-flex;
  /* 和左边的专注按钮留出一点空隙：两个 32~36px 图标贴在一起会误按，
     手指在窄屏上尤其容易点错。 */
  margin-left: 6px;
}
.ez-swatches-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: color 0.2s, background 0.2s;
}
.ez-swatches-btn:hover {
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
}
.ez-swatches-pop {
  position: absolute;
  top: 44px;
  right: 0;
  z-index: 100;
  min-width: 150px;
  padding: 8px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}
.ez-swatches-title {
  font-size: 12px;
  color: var(--vp-c-text-3);
  padding: 2px 8px 6px;
}
.ez-swatch {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 7px 8px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--vp-c-text-1);
  font-size: 13px;
  cursor: pointer;
  transition: background 0.15s;
}
.ez-swatch:hover { background: var(--vp-c-bg-soft); }
.ez-swatch.active { background: var(--vp-c-bg-soft); }
.ez-swatch-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  flex-shrink: 0;
}
.ez-swatch-label { flex: 1; text-align: left; }
.ez-swatch-check { color: var(--vp-c-brand-1); }
.ez-pop-enter-active,
.ez-pop-leave-active { transition: opacity 0.15s, transform 0.15s; }
.ez-pop-enter-from,
.ez-pop-leave-to { opacity: 0; transform: translateY(-4px); }
</style>
