<script setup>
/**
 * 专注阅读模式
 *
 * 正文两侧分别挂着左侧章节目录和右侧本页大纲。读长文时它们一直占着宽度，
 * 正文被挤成一条窄带——尤其 13 寸笔记本和 iPad 横屏，一行只有十几个字。
 *
 * 这个开关把两侧都收起来，正文铺开到 76ch 左右（这个宽度一行 30~40 个汉字，
 * 是中文长文比较舒服的区间），再点一次恢复。
 *
 * 状态记在 localStorage，并同步到 <html data-ez-focus>，样式全在 custom.css 里。
 */
import { onMounted, onUnmounted, ref } from 'vue'

const on = ref(false)

function apply(v) {
  on.value = v
  document.documentElement.dataset.ezFocus = v ? 'on' : ''
  try { localStorage.setItem('ez-focus', v ? '1' : '') } catch {}
}

function toggle() { apply(!on.value) }

// 快捷键 F（不在输入框里时）
function onKey(e) {
  if (e.key !== 'f' && e.key !== 'F') return
  const t = e.target
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
  if (e.metaKey || e.ctrlKey || e.altKey) return
  e.preventDefault()
  toggle()
}

onMounted(() => {
  let saved = ''
  try { saved = localStorage.getItem('ez-focus') || '' } catch {}
  apply(saved === '1')
  document.addEventListener('keydown', onKey)
})

onUnmounted(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <button
    class="ez-focus-btn"
    :class="{ 'is-on': on }"
    :aria-pressed="on"
    :title="on ? '退出专注阅读（F）' : '专注阅读：收起两侧目录（F）'"
    :aria-label="on ? '退出专注阅读' : '进入专注阅读'"
    @click="toggle"
  >
    <svg v-if="!on" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.2" y="2.6" width="3.1" height="10.8" rx="1" stroke="currentColor" stroke-width="1.3" />
      <rect x="11.7" y="2.6" width="3.1" height="10.8" rx="1" stroke="currentColor" stroke-width="1.3" />
      <path d="M6.2 4.6v6.8M9.8 4.6v6.8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
    </svg>
    <svg v-else width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.4 4V2.4H4M13.6 4V2.4H12M2.4 12v1.6H4M13.6 12v1.6H12" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
      <path d="M5 5.4h6M5 8h6M5 10.6h4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
    </svg>
  </button>
</template>

<style scoped>
.ez-focus-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  margin-left: 4px;
  /* 触摸目标 ≥32px，两个图标之间靠各自 margin 撑开，不做紧凑排列 */
  border-radius: 8px;
  color: var(--vp-c-text-2);
  transition: color 0.2s, background-color 0.2s;
}
.ez-focus-btn:hover { color: var(--vp-c-text-1); background: var(--vp-c-default-soft); }
.ez-focus-btn.is-on { color: var(--vp-c-brand-1); background: color-mix(in srgb, var(--vp-c-brand-1) 12%, transparent); }
</style>
