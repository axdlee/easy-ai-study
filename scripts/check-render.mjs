#!/usr/bin/env node
/**
 * 渲染检查：把构建产物在真实浏览器里跑一遍，抓「肉眼才能发现」的问题。
 *
 * 起因：099 页上线后，读者在手机上看到插图区域是空白的——而内容检查、内链检查、
 * 代码检查全绿，构建也成功。这类事故的共同点是：HTML 里有 <img>，但浏览器里它是
 * 一个 0 高或 0 宽的盒子。原因可能很多（CSS 把它压扁、变成某个容器的边界、
 * 请求根本没发出去），但结果都一样：看不见，且静态检查抓不到。
 *
 * 所以这里不去复现某一次具体原因，而是直接断言结果——「每一张图都真的画出来了」。
 * 以后谁改 CSS 改出空白图，这一步就红。
 *
 * 检查项：
 *   1. 每个 <img> 的 naturalHeight > 0（滚动到底触发懒加载后再判定）
 *   2. 视口没有横向溢出（scrollWidth > innerWidth）
 *   3. 每个 <svg> 有非零尺寸（被压成 0 也是渲染事故）
 *   4. 没有元素被容器裁掉（scrollWidth > clientWidth 且祖上无滚动兜底）
 *      ——只看 2 抓不到这类病：内容可以顶穿容器，而页面整体仍在视口内
 *
 * 依赖：本机装了 Chrome / Chromium，通过 CDP 驱动。CI 的 ubuntu-latest
 * 自带 google-chrome，本地走默认安装路径。
 *
 * 用法：
 *   node scripts/check-render.mjs               # 全量
 *   node scripts/check-render.mjs 099 048       # 只查文件名含这些片段的页
 *   node scripts/check-render.mjs --fallback-fonts
 *       # 追加第二轮：拦掉全部字体请求，只用浏览器兜底字体重测窄屏 390px。
 *       # 站点「装得下」可能只是网页字体恰好够窄——035 页那个 31 字符的
 *       # 令牌，Inter 下 265px 塞进 273px 的 KeyPoint，兜底字体一换就顶到
 *       # 337px 被裁掉半截。CI 固定带这个开关。
 *
 * 设计取舍、负面测试方法、三次翻车记录（complete 陷阱 / 共用浏览器节流 /
 * 探测太早）见 scripts/check-render.md——改这个脚本之前先读它。
 */
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { readFile, readdir, stat } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, extname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { rm } from 'node:fs/promises'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const DIST = join(ROOT, 'docs/.vitepress/dist')
const BASE = '/easy-ai-study' // 与 docs/.vitepress/site.ts 的 BASE 保持一致
let HTTP_PORT = 0 // 运行时挑空闲端口
const PAGE_TIMEOUT = 12000
const CONCURRENCY = 4

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml',
}

/** 挑一个空闲端口，避免和上次残留的 Chrome 抢同一个调试端口。 */
function pickFreePort() {
  return new Promise((resolve, reject) => {
    const srv = createServer()
    srv.on('error', reject)
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address()
      srv.close(() => resolve(port))
    })
  })
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean)
  return candidates.find((p) => existsSync(p))
}

async function listPages() {
  const out = []
  async function walk(dir) {
    for (const name of await readdir(dir)) {
      const full = join(dir, name)
      const st = await stat(full)
      if (st.isDirectory()) await walk(full)
      else if (extname(name) === '.html' && name !== '404.html') out.push(full)
    }
  }
  await walk(DIST)
  return out.sort()
}

function startServer() {
  const server = createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(req.url.split('?')[0])
      if (!p.startsWith(BASE)) {
        res.writeHead(404).end('not found')
        return
      }
      p = p.slice(BASE.length) || '/'
      const full = join(DIST, p)
      if (!full.startsWith(DIST)) {
        res.writeHead(403).end('forbidden')
        return
      }
      const body = await readFile(full)
      res.writeHead(200, { 'Content-Type': MIME[extname(full)] || 'application/octet-stream' })
      res.end(body)
    } catch {
      res.writeHead(404).end('not found')
    }
  })
  return new Promise((resolve) => server.listen(HTTP_PORT, '127.0.0.1', () => resolve(server)))
}

async function startChrome(bin, port, dir) {
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--hide-scrollbars',
    '--mute-audio',
    `--remote-debugging-port=${port}`,
    '--remote-allow-origins=*',
    // 每次用独立 profile：Chrome 有单例机制，若上一个实例还活着，
    // 新进程会把自己的参数丢给它然后立刻退出——于是 CDP 端口上跑的
    // 还是旧实例，测出来的东西不受控（真踩过：新图一直 0×120）。
    `--user-data-dir=${dir}`,
    'about:blank',
  ]
  const proc = spawn(bin, args, { stdio: 'ignore', detached: false })
  // spawn 失败（比如镜像上根本没装这个二进制）只会触发 error 事件，
  // 不监听的话错误被吞掉，30 秒超时的文案会把真实原因藏起来。
  const spawnError = new Promise((_, reject) => {
    proc.on('error', (err) => reject(new Error(`浏览器启动失败 ${bin}: ${err.message}`)))
  })
  const deadline = Date.now() + 30000
  const poll = (async () => {
    while (Date.now() < deadline) {
      try {
        const r = await fetch(`http://127.0.0.1:${port}/json/version`)
        if (r.ok) return proc
      } catch {
        /* 还没起来 */
      }
      await new Promise((r) => setTimeout(r, 300))
    }
    throw new Error('浏览器 30 秒内没起来（CDP 端口无响应）')
  })()
  return Promise.race([poll, spawnError])
}

/**
 * 一个最小的 CDP 会话；Node 22 自带全局 WebSocket，不用装 puppeteer。
 *
 * 用 flatten 模式挂在同一个 websocket 上，但每个 worker 各自
 * Target.createTarget 一个新标签页、拿独立 sessionId。早先所有 worker
 * 共用一个 page target，它们会互相导航把对方顶走，量到的 DOM 是别的
 * 页面——检查会假通过，宁可多这几行也不能留这种漏。
 */
async function connect(port) {
  const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json()
  const target = list.find((t) => t.type === 'page')
  if (!target) throw new Error('没有可用的 page target')
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  let seq = 0
  const pending = new Map()
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data)
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg)
      pending.delete(msg.id)
    }
  }
  await new Promise((resolve, reject) => {
    ws.onopen = resolve
    ws.onerror = reject
  })
  const raw = (method, params = {}, sessionId) =>
    new Promise((resolve) => {
      const id = ++seq
      pending.set(id, resolve)
      const payload = { id, method, params }
      if (sessionId) payload.sessionId = sessionId
      ws.send(JSON.stringify(payload))
    })

  /** 开一个隔离标签页，返回只作用在它身上的 send。 */
  async function newPage() {
    const created = await raw('Target.createTarget', { url: 'about:blank' })
    if (created.error) throw new Error('Target.createTarget 失败：' + created.error.message)
    const tid = created.result.targetId
    const attached = await raw('Target.attachToTarget', { targetId: tid, flatten: true })
    if (attached.error) throw new Error('attachToTarget 失败：' + attached.error.message)
    const sid = attached.result.sessionId
    const send = (method, params = {}) => raw(method, params, sid)
    await send('Page.enable')
    await send('Network.enable')
    // 每个 worker 一个标签页，但 headless 里只有一个是「当前活动页」，
    // 后台页的懒加载与滚动节流会让 loading="lazy" 的图不发起请求。
    // 导航前把它提到前面，量到的才是读者看到的样子。
    await send('Page.bringToFront')
    const close = () => raw('Target.closeTarget', { targetId: tid })
    return { send, close, targetId: tid }
  }

  return { raw, newPage, close: () => ws.close() }
}

/**
 * 页面内执行的体检。
 *
 * 为什么要真滚动：`loading="lazy"` 与 IntersectionObserver 都只在滚动时更新判定，
 * 不滚动就数不出「本该加载却没加载」的图。滚动要够快（否则全量 240 次渲染要跑八分钟），
 * 但步长必须小于一屏，否则可能整屏跳过某个观察区。
 *
 * 判定分两类，避免把「还在路上」误判成「坏了」：
 *   - complete 且 naturalHeight 为 0 → 确实坏了（404、解码失败）
 *   - complete 为 false → 再等一会儿；等到超时还是 0 才算空白
 */
/**
 * 页面内执行的体检。
 *
 * 为什么要真滚动：`loading="lazy"` 与 IntersectionObserver 都只在滚动时更新判定，
 * 不滚动就数不出「本该加载却没加载」的图。滚动要够快（否则全量渲染要跑十几分钟），
 * 但步长必须小于一屏，否则可能整屏跳过某个观察区。
 *
 * 判定分两类，避免把「还在路上」误判成「坏了」：
 *   - complete 且 naturalHeight 为 0 → 确实坏了（404、解码失败）
 *   - complete 为 false → 再等一会儿；等到超时还是 0 才算空白
 *
 * fb=true（兜底字体第二轮）：字体不影响图片，跳过滚动与图片判定，
 * 只做布局类检查（元素裁剪 + 文档溢出），把每页的增量成本压到最低。
 */
const PROBE = (fb) => `
(async () => {
  const FB = ${fb};
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const imgs = () => [...document.querySelectorAll('img')];
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return Math.round(r.width) + 'x' + Math.round(r.height);
  };

  window.scrollTo(0, 0);
  await sleep(60);

  const broken = [];
  if (!FB) {
    // 单遍滚到底：步长 0.9 屏，每步 45ms，9 屏高的页面约 0.4 秒。
    const step = Math.max(200, Math.floor(window.innerHeight * 0.9));
    const max = document.documentElement.scrollHeight;
    for (let y = 0; y < max; y += step) {
      window.scrollTo(0, y);
      await sleep(45);
    }
    window.scrollTo(0, max);

    // 等图真的画出来。
    // 注意不能用 img.complete 判：lazy 图「还没发请求」时 complete 也是 true，
    // 会瞬间当成立刻全部就绪，把还在路上的图误判成空白。改成轮询 naturalWidth。
    const deadline = Date.now() + 4000;
    let settled = false;
    while (Date.now() < deadline) {
      if (imgs().every((i) => i.naturalHeight > 0)) {
        settled = true;
        break;
      }
      await sleep(100);
    }
    if (!settled) {
      // 还没齐：再滚一遍，有些图要「再次进入视口」才肯发请求。
      for (let y = 0; y < max; y += step) {
        window.scrollTo(0, y);
        await sleep(60);
      }
      window.scrollTo(0, max);
      const retryBy = Date.now() + 3000;
      while (Date.now() < retryBy) {
        if (imgs().every((i) => i.naturalHeight > 0)) break;
        await sleep(100);
      }
    }
    await sleep(150);

    imgs().forEach((img) => {
      if (img.naturalHeight > 0) return;
      broken.push({
        kind: 'img',
        src: img.getAttribute('src') || '(no src)',
        box: box(img),
        lazy: img.getAttribute('loading') || '-',
        complete: img.complete,
      });
    });
    document.querySelectorAll('svg').forEach((svg) => {
      const r = svg.getBoundingClientRect();
      if (r.height < 4 || r.width < 4) {
        broken.push({
          kind: 'svg',
          src: (svg.querySelector('title') || {}).textContent || '(svg)',
          box: box(svg),
          lazy: '-',
          complete: true,
        });
      }
    });
  }

  // 元素级裁剪：容器装不下内容、又没有滚动兜底。
  // 先等字体 settle（网页字体带 font-display:swap，先按兜底字体排版再换；
  // 兜底字体轮里被拦的请求以失败收场，fonts.ready 照样兑现），量到的才是定稿宽度。
  // 注意行内元素（code/span）没有 client 盒，scrollWidth 恒为 0，
  // 报警的是它们的祖先块——这正是我们要的：谁裁掉了内容谁挨报。
  // 已知有滚动兜底的容器（pre、svg-scroll、table-wrap、fig-body、anim-stage）
  // 整棵子树跳过；其余元素 scrollWidth 超出 clientWidth 就是被裁。
  try {
    await Promise.race([document.fonts.ready, sleep(1500)]);
  } catch {
    /* 字体接口不可用就按现状量 */
  }
  await sleep(80);
  const hasScrollFallback = (el) =>
    el.closest('pre') ||
    el.closest('.svg-scroll') ||
    el.closest('.table-wrap') ||
    el.closest('.fig-body') ||
    el.closest('.anim-stage') ||
    el.closest('.roadmap');
  const clipped = [];
  document.querySelectorAll('.vp-doc *').forEach((el) => {
    if (hasScrollFallback(el)) return;
    const cw = el.clientWidth;
    const sw = el.scrollWidth;
    if (cw > 0 && sw > cw + 1) {
      clipped.push({
        tag: el.tagName,
        cls: String(el.className || '').slice(0, 40),
        sw,
        cw,
        text: (el.textContent || '').trim().slice(0, 50),
      });
    }
  });

  window.scrollTo(0, 0);
  await sleep(40);

  return {
    broken,
    clipped,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    imgs: imgs().length,
    svgs: document.querySelectorAll('svg').length,
    h: document.documentElement.scrollHeight,
  };
})()
`

async function checkPage(session, file, width, fb) {
  const rel = relative(DIST, file).split('\\').join('/')
  const url = `http://127.0.0.1:${HTTP_PORT}${BASE}/${encodeURI(rel)}`
  await session.send('Emulation.setDeviceMetricsOverride', {
    width,
    height: width === 390 ? 844 : 800,
    deviceScaleFactor: 1,
    mobile: width === 390,
  })
  // headless 下页面可能是 hidden，懒加载与 IntersectionObserver 都不会触发，会假阴性。
  await session.send('Emulation.setFocusEmulationEnabled', { enabled: true })
  await session.send('Network.setCacheDisabled', { cacheDisabled: true })
  if (fb) {
    // 兜底字体第二轮：把字体请求全部拦掉，浏览器只能用系统兜底字体排版。
    // 站点「装得下」可能只是网页字体恰好够窄，这一轮量的是最坏情况。
    await session.send('Network.setBlockedURLs', { urls: ['*.woff2', '*.woff', '*fonts*'] })
  }
  await session.send('Page.navigate', { url })

  // 先等页面渲染完再体检。
  // 不等的话，PROBE 可能在文档还只有骨架时就跑：那时 scrollHeight 很小，
  // 一路滚下去根本没把后面的图带进视口，量到的「未加载」是假象
  // （真踩过：同一页串行跑全绿、并发跑偶发报空白）。
  const readyBy = Date.now() + PAGE_TIMEOUT
  while (Date.now() < readyBy) {
    const r = await session.send('Runtime.evaluate', {
      expression: "document.readyState === 'complete' && document.querySelectorAll('.vp-doc img').length > 0",
      returnByValue: true,
    })
    if (r.result?.result?.value === true) break
    await new Promise((res) => setTimeout(res, 120))
  }
  // 再给水合（Vue 挂载、IntersectionObserver 安装）一点时间。
  await new Promise((res) => setTimeout(res, 350))

  const started = Date.now()
  let result
  while (Date.now() - started < PAGE_TIMEOUT) {
    await new Promise((r) => setTimeout(r, 400))
    const probe = await session.send('Runtime.evaluate', {
      expression: PROBE(fb),
      awaitPromise: true,
      returnByValue: true,
    })
    if (probe.result?.result?.value) {
      result = probe.result.result.value
      break
    }
  }
  if (!result) return { rel, width, fb, timeout: true, broken: [{ kind: 'timeout', src: '页面 12 秒内没有完成渲染', box: '-' }], clipped: [], overflow: 0 }
  return { rel, width, fb, ...result }
}

async function main() {
  const argv = process.argv.slice(2)
  const FALLBACK = argv.includes('--fallback-fonts')
  const filters = argv.filter((a) => !a.startsWith('--'))
  if (!existsSync(DIST)) {
    console.error(`✗ 找不到构建产物：${DIST}\n  先跑 npm run build`)
    process.exit(1)
  }
  const chrome = findChrome()
  if (!chrome) {
    console.error('✗ 找不到 Chrome / Chromium。设 CHROME_PATH 环境变量指向可执行文件。')
    process.exit(1)
  }
  console.log(`使用浏览器：${chrome}`)

  let pages = await listPages()
  if (filters.length) {
    pages = pages.filter((p) => filters.some((f) => relative(DIST, p).includes(f)))
    if (!pages.length) {
      console.error(`✗ 没有文件名匹配 ${filters.join(' / ')} 的页面`)
      process.exit(1)
    }
  }

  // 静态服务器也挑空闲端口：同时跑两次检查（或上一次没收干净）不该打架。
  HTTP_PORT = await pickFreePort()
  const server = await startServer()
  const failures = []
  const widths = [1280, 390]
  const jobs = []
  for (const file of pages) for (const w of widths) jobs.push({ file, w, fb: false })
  // 兜底字体第二轮：只跑窄屏 390px——挤坏是窄屏病，1280px 的 688px 容器
  // 从来没被 30 字符的令牌顶穿过，多跑一档只是白花时间。
  if (FALLBACK) for (const file of pages) jobs.push({ file, w: 390, fb: true })

  console.log(
    FALLBACK
      ? `检查 ${pages.length} 个页面 × ${widths.length} 档宽度 + 兜底字体 390px 第二轮 = ${jobs.length} 次渲染…`
      : `检查 ${pages.length} 个页面 × ${widths.length} 档宽度 = ${jobs.length} 次渲染…`,
  )

  // 每个 worker 独占一个浏览器实例。
  //
  // 一开始是 4 个标签页共用一个实例，结果假失败不断：headless 里只有一个
  // 标签页是「活动页」，其余页面的懒加载请求会被节流甚至不发出，
  // 于是并行跑的图被判成空白，串行跑又全绿。一个浏览器带若干标签页也
  // 解决了共享滚动与计时器节流的问题；4 个实例的内存代价是可接受的。
  const procs = []
  const profileDirs = []
  const cleanup = async () => {
    for (const pr of procs) {
      try {
        pr.kill('SIGKILL')
      } catch {
        /* 已经退出 */
      }
    }
    for (const dir of profileDirs) await rm(dir, { recursive: true, force: true }).catch(() => {})
  }
  process.on('exit', () => procs.forEach((pr) => pr.kill('SIGKILL')))
  for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(1))

  let done = 0
  let cursor = 0
  const workers = Array.from({ length: CONCURRENCY }, async () => {
    const port = await pickFreePort()
    const dir = join(tmpdir(), `check-render-${process.pid}-${port}`)
    profileDirs.push(dir)
    const proc = await startChrome(chrome, port, dir)
    procs.push(proc)
    const session = await connect(port)
    try {
      while (cursor < jobs.length) {
        const job = jobs[cursor++]
        // 每页新开标签页，避免上一页的滚动位置、图片缓存与观察器影响下一页。
        const page = await session.newPage()
        let res
        try {
          res = await checkPage(page, job.file, job.w, job.fb)
        } catch (err) {
          res = {
            rel: relative(DIST, job.file),
            width: job.w,
            fb: job.fb,
            broken: [{ kind: 'error', src: String(err).slice(0, 120), box: '-' }],
            clipped: [],
            overflow: 0,
          }
        } finally {
          await page.close()
        }
        done++
        if (done % 40 === 0) process.stdout.write(`  ${done}/${jobs.length}\n`)
        if (res.broken.length || res.overflow > 1 || res.clipped.length) failures.push(res)
      }
    } finally {
      session.close()
    }
  })
  await Promise.all(workers)
  await cleanup()

  if (!failures.length) {
    console.log(
      FALLBACK
        ? `✓ 渲染检查通过：${pages.length} 页 × ${widths.length} 档宽度 + 兜底字体第二轮，没有空白图、没有横向溢出、没有内容被裁`
        : `✓ 渲染检查通过：${pages.length} 页 × ${widths.length} 档宽度，没有空白图、没有横向溢出、没有内容被裁`,
    )
    await cleanup()
    process.exit(0)
  }

  console.log(`\n✗ 渲染检查失败：${failures.length} 处\n`)
  for (const f of failures) {
    console.log(`  ${f.rel}  @${f.width}px${f.fb ? '（兜底字体）' : ''}`)
    if (f.overflow > 1) console.log(`    · 横向溢出 ${f.overflow}px`)
    for (const b of f.broken.slice(0, 8)) console.log(`    · ${b.kind} ${b.box}  ${b.src}`)
    if (f.broken.length > 8) console.log(`    · …… 还有 ${f.broken.length - 8} 个`)
    for (const c of f.clipped.slice(0, 8)) {
      console.log(`    · 内容被裁 <${c.tag}${c.cls ? '.' + c.cls.replace(/\s+/g, '.') : ''}> ${c.sw}/${c.cw}  「${c.text}…」`)
    }
    if (f.clipped.length > 8) console.log(`    · …… 还有 ${f.clipped.length - 8} 个被裁元素`)
  }
  console.log('')
  await cleanup()
  process.exit(1)
}

main().catch((err) => {
  console.error('✗ 渲染检查异常：', err.message)
  process.exit(1)
})
