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
const bodyEl = ref<HTMLElement | null>(null)
const rootEl = ref<HTMLElement | null>(null)
let io: IntersectionObserver | null = null

/**
 * 图片加载策略微调。现状：VitePress 的 image.lazyLoading 只覆盖 md 的
 * ![]() 语法，Fig slot 里原生 <img> 写法的图（全书 102 张）从未有过 lazy；
 * 同时已有 lazy 的图里，首屏那张也被 lazy 拖慢 LCP。
 * 这里按挂载时的位置双向修正：
 *   - 视口内 → 摘掉 lazy（若有），首屏大图立即加载；
 *   - 视口外 → 补上 lazy（若没有），走到附近再加载。
 * 挂载时图片未加载、高度为 0，后面图的估算位置会偏高，少数视口外图
 * 可能被误判为首屏而多加载——方向安全：宁可多加载，不可错延迟。
 */
function tuneImageLoading() {
  const imgs = bodyEl.value?.querySelectorAll('img')
  if (!imgs || !imgs.length) return
  const fold = window.innerHeight
  imgs.forEach((img) => {
    // 已经加载完的别再塞回 lazy：兜底观察器可能刚把它救出来。
    if (img.naturalWidth > 0) return
    if (img.getBoundingClientRect().top <= fold) img.removeAttribute('loading')
    else if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy')
    if (!img.hasAttribute('decoding')) img.setAttribute('decoding', 'async')
  })
}

/**
 * 原生懒加载的兜底。上一轮为了 SVG 横滚给 .fig-body 加 overflow 时踩到过
 * 一个坑（image 的 intersection root 变成滚动容器、永远不可见），改掉之后
 * 099 页仍有一张图不加载：那种「竖版插画限高」的写法 `width:auto` +
 * `max-height` 下，图片未加载时自身宽高都是 0，Chrome 不会给一个没有
 * 布局盒子的 lazy 图发请求，于是它既等不到加载、也就永远没有尺寸——
 * 死锁。这里用 observer 看外层 figure（它有图注，始终有高度），一旦
 * 接近视口就把 lazy 摘掉，退回浏览器的 eager 路径。
 */
function watchNearby() {
  io?.disconnect()
  const root = rootEl.value
  if (!root || typeof IntersectionObserver === 'undefined') return
  const pending = root.querySelectorAll('img[loading="lazy"]')
  if (!pending.length) return
  io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        root.querySelectorAll('img[loading="lazy"]').forEach((img) => img.removeAttribute('loading'))
        io?.disconnect()
      })
    },
    { rootMargin: '900px 0px' }
  )
  io.observe(root)
}

function onEsc(e: KeyboardEvent) {
  if (e.key === 'Escape') zoomed.value = false
}
onMounted(() => {
  document.addEventListener('keydown', onEsc)
  // 兜底观察器必须立刻装上，不能等 rAF：页面在后台标签里时 rAF 根本不
  // 触发（document.hidden 为 true），一旦把它塞进 rAF 就等于没有。
  watchNearby()
  // 直链首载时 hydration 刚完成，正文样式可能尚未应用、布局塌缩，
  // 此刻量 top 全部偏小（043 页 4 张图全被判成首屏）。推迟一帧，
  // 等样式生效、文本布局真实后再判断；SPA 切页时同样安全。
  requestAnimationFrame(tuneImageLoading)
})
onUnmounted(() => {
  document.removeEventListener('keydown', onEsc)
  io?.disconnect()
})

function openZoom(e: MouseEvent) {
  const target = e.currentTarget as HTMLElement
  const clone = target.cloneNode(true) as HTMLElement
  // 弹层里的图必须立刻加载：懒加载在 fixed 弹层里仍按主文档位置判断，
  // 克隆前先摘掉 lazy，避免放大后图迟迟不出现。
  clone.querySelectorAll('img[loading="lazy"]').forEach((img) => img.removeAttribute('loading'))
  innerHTML.value = clone.innerHTML
  zoomed.value = true
}</script>

<template>
  <figure ref="rootEl" class="fig">
    <div ref="bodyEl" class="fig-body" @click="openZoom">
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
        <span class="fig-overlay-hint" aria-hidden="true">← 左右滑动看全图 →</span>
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

/* 同样不压扁：给下限宽度、装不下就横向滚动。
   想看整幅还是走「放大查看」弹层（那里按 1:1 显示）。

   只对「这一格装的是 SVG」的图开滚动。给所有 .fig-body 都开 overflow
   会出一个隐蔽的坑：overflow 非 visible 的元素会变成里面图片的
   intersection root（懒加载的观察根），而图片未加载时高度是 0、
   永远落不进观察区——于是 loading="lazy" 的插图**永远不加载**，
   整块只剩图注和一片空白。:has() 让它只在真需要横滚时才生效。 */
.fig-body:has(svg) {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.fig-body :deep(svg) {
  min-width: 660px;
}

/* 竖版插画（比如那种上山路线图）按宽度铺满会占满两三屏，
   读起来像翻海报。给它一个高度上限，宽度自适应，两侧留白。 */
.fig-body :deep(img) {
  max-height: 620px;
  width: auto;
}

/* 未加载的图片必须有占位高度，否则会死锁。
   限高写法（height:auto + max-height）下，图片在拿到真实尺寸前高度是 0；
   而浏览器给一张「没有布局盒子的 lazy 图」不发请求——它就永远等不到加载，
   也就永远没有高度。vite 的 image.lazyLoading 只给 md 的 ![]() 语法加
   loading="lazy"，于是同一页里原生 <img> 的图正常、markdown 写的图空白。
   给一个最小高度当占位，进入视口后照常加载、加载完自然撑开。 */
.fig-body :deep(img) {
  min-height: 120px;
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

/* 触摸屏没有 hover，提示永远不出现，读者根本不知道图能点。
   用 hover:none 匹配真实手机；再补一条 max-width，因为
   CDP 的设备模拟不会把 hover 报成 none，靠宽度兜底才测得到。 */
@media (hover: none), (max-width: 768px) {
  .fig-zoom-hint {
    opacity: 1;
    font-size: 0;
  }
  .fig-zoom-hint::after {
    content: "放大查看";
    font-size: 12px;
  }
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

.fig-overlay-inner :deep(img) {
  max-width: 92vw;
  max-height: 88vh;
  width: auto;
  height: auto;
  background: #fff;
  border-radius: 8px;
}

/* SVG 在正文里被压到 0.43 倍（780 的 viewBox 塞进 390 的屏），
   13px 的字只剩 5.7px。放大的意义就是把它还原到 1:1 —— 
   所以这里绝不能再用 max-width: 92vw 把它压回去，
   让它保持原始宽度、在外层横向滚动。 */
/* 克隆的是 .fig-body 的 innerHTML，里面连「放大查看」那个角标一起被复制了。
   弹层里它没有意义，还会压在图上，直接藏掉。 */
.fig-overlay-inner :deep(.fig-zoom-hint) {
  display: none;
}

.fig-overlay-inner :deep(svg) {
  display: block;
  width: auto;
  height: auto;
  min-width: 720px;
  max-width: none;
  max-height: none;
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

.fig-overlay-hint {
  position: absolute;
  bottom: 18px;
  left: 50%;
  padding: 3px 10px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.75);
  background: rgba(0, 0, 0, 0.5);
  border-radius: 10px;
  transform: translateX(-50%);
  pointer-events: none;
  display: none;
}

/* 手机上放大后的图有 720px 宽，屏幕只有 390 —— 不提示的话
   很多人以为图被裁了，不知道可以左右滑。 */
@media (hover: none), (max-width: 768px) {
  .fig-overlay-hint {
    display: block;
  }
}

@keyframes fig-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
