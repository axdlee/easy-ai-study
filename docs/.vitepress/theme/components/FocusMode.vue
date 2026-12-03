<script setup>
/**
 * 专注阅读模式（沉浸式）
 *
 * 早期版本只把正文从 688px 放宽到 720px——肉眼根本看不出来，
 * 被用户正确地吐槽了。重做后的定位：不是「把字放大」，而是「把世界收走」。
 *
 * 进入专注模式后：
 * 1. 收掉左右侧栏、顶部导航菜单、页脚翻页条、返回顶部——屏幕上只剩正文；
 * 2. 正文字号 16→17px、行高 1.85→1.92、段间距拉开，长文读起来不挤；
 * 3. 顶部出现一条阅读进度线，右下角一枚「F 退出」胶囊；
 * 4. ESC / F / 再点一次按钮，三种方式退出；
 * 5. 状态记在 localStorage，翻页后保持。
 *
 * 样式全在 custom.css 的「专注阅读模式」段，由 <html data-ez-focus> 驱动。
 */
import { onMounted, onUnmounted, ref } from 'vue'
import { useData } from 'vitepress'

const on = ref(false)
const progress = ref(0)
/* 胶囊闲置淡出：3 秒无操作缩到透明，鼠标靠近右下角热区再浮现 */
const idle = ref(false)

let raf = 0
let idleTimer = 0

function bumpIdle() {
  idle.value = false
  clearTimeout(idleTimer)
  idleTimer = setTimeout(() => { idle.value = true }, 3000)
}

function measure() {
  raf = 0
  const doc = document.documentElement
  const total = doc.scrollHeight - window.innerHeight
  progress.value = total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0
}

function apply(v) {
  on.value = v
  document.documentElement.dataset.ezFocus = v ? 'on' : ''
  try { localStorage.setItem('ez-focus', v ? '1' : '') } catch {}
  if (v) {
    measure()
    bumpIdle()
    window.addEventListener('scroll', scheduleMeasure, { passive: true })
    window.addEventListener('resize', scheduleMeasure)
    window.addEventListener('pointermove', bumpIdle, { passive: true })
    window.addEventListener('pointerdown', bumpIdle, { passive: true })
  } else {
    window.removeEventListener('scroll', scheduleMeasure)
    window.removeEventListener('resize', scheduleMeasure)
    window.removeEventListener('pointermove', bumpIdle)
    window.removeEventListener('pointerdown', bumpIdle)
    clearTimeout(idleTimer)
    idle.value = false
  }
}

function scheduleMeasure() {
  if (!raf) raf = requestAnimationFrame(measure)
}

function toggle() { apply(!on.value) }

function onKey(e) {
  if (e.key === 'Escape' && on.value) { e.preventDefault(); apply(false); return }
  if (e.key !== 'f' && e.key !== 'F') return
  const t = e.target
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
  if (e.metaKey || e.ctrlKey || e.altKey) return
  e.preventDefault()
  toggle()
}

onMounted(() => {
  // GitHub Pages 不支持无后缀 URL 的 rewrite：直链/分享的「/01-.../010-xxx」会真 404。
  // 落在 404 页且路径不带 .html 时补上后缀跳回正确页面；真 404 不会二次循环。
  const { page } = useData()
  if (page.value.isNotFound) {
    const path = window.location.pathname
    if (!path.endsWith('.html') && !path.endsWith('/')) {
      window.location.replace(path + '.html')
      return
    }
  }
  // 404 页是错误提示页：专注模式在这里只剩「空白页 + 透明导航」的诡异观感，不启用
  if (page.value.isNotFound) return
  let saved = ''
  try { saved = localStorage.getItem('ez-focus') || '' } catch {}
  apply(saved === '1')
  document.addEventListener('keydown', onKey)
})

onUnmounted(() => {
  document.removeEventListener('keydown', onKey)
  window.removeEventListener('scroll', scheduleMeasure)
  window.removeEventListener('resize', scheduleMeasure)
  window.removeEventListener('pointermove', bumpIdle)
  window.removeEventListener('pointerdown', bumpIdle)
  clearTimeout(idleTimer)
  if (raf) cancelAnimationFrame(raf)
})
</script>

<template>
  <button
    class="ez-focus-btn"
    :class="{ 'is-on': on }"
    :aria-pressed="on"
    :title="on ? '退出专注阅读（F / Esc）' : '专注阅读：收起两侧目录，只留正文（F）'"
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

  <!-- 专注中的两个悬浮件：顶部进度线 + 右下退出胶囊。不在专注时整块不渲染 -->
  <template v-if="on">
    <div class="ez-focus-progress" aria-hidden="true">
      <div class="ez-focus-progress-bar" :style="{ width: progress + '%' }" />
    </div>
    <div class="ez-focus-pill-wrap" :class="{ 'is-idle': idle }">
      <button class="ez-focus-pill" title="退出专注阅读（F / Esc）" @click="apply(false)">
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        </svg>
        <span>专注阅读 · <kbd>F</kbd> 退出</span>
      </button>
    </div>
  </template>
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

/* ---- 顶部阅读进度线：贴着视口最上沿，比导航栏更高一层 ---- */
.ez-focus-progress {
  position: fixed;
  top: env(safe-area-inset-top, 0px);
  left: 0;
  right: 0;
  height: 3px;
  z-index: calc(var(--vp-nav-z-index, 30) + 5);
  /* 0% 时也有一条淡轨道，让人知道进度线在；走到哪一段亮到哪 */
  background: color-mix(in srgb, var(--vp-c-brand-1) 14%, transparent);
  pointer-events: none;
}
.ez-focus-progress-bar {
  height: 100%;
  background: linear-gradient(90deg, var(--vp-c-brand-1), var(--vp-c-brand-2));
  transition: width 0.12s linear;
}

/* ---- 右下退出胶囊：3 秒无操作淡出，鼠标靠近热区再浮现 ----
   热区（wrapper）始终保持可 hover——鼠标挪到右下角附近胶囊就亮起来；
   触屏没有 hover，但胶囊透明时依然可点（点它本身就是退出）。 */
.ez-focus-pill-wrap {
  position: fixed;
  right: 6px;
  bottom: 8px;
  z-index: calc(var(--vp-nav-z-index, 30) + 5);
  padding: 16px;
}
.ez-focus-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  opacity: 0.75;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transition: opacity 0.45s ease, color 0.2s, border-color 0.2s;
}
.ez-focus-pill-wrap.is-idle .ez-focus-pill {
  opacity: 0;
}
.ez-focus-pill-wrap:hover .ez-focus-pill,
.ez-focus-pill-wrap:focus-within .ez-focus-pill {
  opacity: 1;
  color: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
}
.ez-focus-pill kbd {
  font-family: inherit;
  font-size: 11px;
  padding: 1px 5px;
  border-radius: 4px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}
@media (max-width: 640px) {
  .ez-focus-pill-wrap { right: 0; bottom: 0; padding: 10px; }
  .ez-focus-pill { padding: 6px 11px; }
}
</style>
