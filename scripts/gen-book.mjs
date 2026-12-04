#!/usr/bin/env node
// 生成整本书的中间产物（PDF/EPUB 导出的第一步）：
//   book-dist/pdf/NNNN.pdf      每页一张 PDF（A4，已等懒加载图片就绪）
//   book-dist/content/NNN.html  每页 .vp-doc 内部 HTML（epub 打包脚本消费）
//   book-dist/meta.json         顺序 + 标题 + 章信息（python 合并/epub 脚本消费）
// 用法：node scripts/gen-book.mjs [页码片段...]   例：node scripts/gen-book.mjs 099 035
// 依赖：本机 Chrome（findChrome 同 check-render.mjs），dist 需先 yarn build
import { createServer } from 'node:http';
import { readdirSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = join(new URL('.', import.meta.url).pathname, '..');
const DIST = join(ROOT, 'docs/.vitepress/dist');
const BASE = '/easy-ai-study';
const OUT = join(ROOT, 'book-dist');  // 放仓库根，不放 /tmp（会被系统清空）
const ONLY = process.argv.slice(2);

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('✗ dist 不存在，先 yarn build'); process.exit(1);
}

// ---------- 1. 页面清单：按目录号 + 页号排序，天然等于侧边栏顺序 ----------
const DIR_ORDER = ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '97', '99'];
const pages = [];
for (const dir of readdirSync(join(ROOT, 'docs'), { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  const m = dir.name.match(/^(\d{2})-/);
  if (!m || !DIR_ORDER.includes(m[1])) continue;
  const files = readdirSync(join(ROOT, 'docs', dir.name)).filter(f => /^\d{3}-.*\.md$/.test(f)).sort();
  for (const f of files) pages.push({ dir: dir.name, file: f, url: `${BASE}/${dir.name}/${f.replace(/\.md$/, '.html')}` });
}
pages.sort((a, b) => DIR_ORDER.indexOf(a.dir.slice(0, 2)) - DIR_ORDER.indexOf(b.dir.slice(0, 2)) || a.file.localeCompare(b.file));
const list = ONLY.length ? pages.filter(p => ONLY.some(x => p.file.startsWith(x))) : pages;
console.log(`共 ${pages.length} 页，本次导出 ${list.length} 页`);

// ---------- 2. 静态服务器（同 check-render 的思路） ----------
const httpPort = await new Promise(res => {
  const srv = createServer((req, resp) => {
    try {
    const rel = decodeURIComponent(req.url.split('?')[0]).replace(BASE, '');
    let fp = join(DIST, rel === '/' ? 'index.html' : rel);
    if (!existsSync(fp) && existsSync(fp + '.html')) fp += '.html';
    if (!existsSync(fp)) { resp.writeHead(404); resp.end('nf'); return; }
    const ext = fp.endsWith('.html') ? 'text/html; charset=utf-8'
      : fp.endsWith('.webp') ? 'image/webp' : fp.endsWith('.css') ? 'text/css'
      : fp.endsWith('.js') ? 'text/javascript' : fp.endsWith('.png') ? 'image/png'
      : fp.endsWith('.svg') ? 'image/svg+xml' : 'application/octet-stream';
    resp.writeHead(200, { 'content-type': ext }); resp.end(readFileSync(fp));
    } catch { try { resp.writeHead(404); resp.end() } catch {} }
  });
  srv.listen(0, '127.0.0.1', () => res(srv.address().port));
});
console.log(`静态服务 http://127.0.0.1:${httpPort}${BASE}/`);

// ---------- 3. Chrome（每实例独立 profile，避开单例坑） ----------
function findChrome() {
  const cands = [process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium-browser']
    .filter(Boolean);
  for (const c of cands) if (existsSync(c)) return c;
  throw new Error('找不到 Chrome');
}
function startChrome(bin, port, dir) {
  rmSync(dir, { recursive: true, force: true });
  const proc = spawn(bin, ['--headless=new', '--disable-gpu', '--no-sandbox',
    `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`,
    '--disable-background-networking', '--disable-component-update', 'about:blank'],
    { stdio: ['ignore', 'ignore', 'pipe'] });
  proc.stderr.on('data', d => { const s = String(d); if (/failed|error/i.test(s) && !/DBus|dbus/.test(s)) proc._err = s.slice(0, 200); });
  return proc;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function cdpPort(port) {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (r.ok) return true;
    } catch {}
    await sleep(500);
  }
  throw new Error('Chrome 30 秒内没起来（CDP 端口无响应）');
}
const chromeBin = findChrome();
const cdpPortNo = 9500 + Math.floor(Math.random() * 400);
const chromeProc = startChrome(chromeBin, cdpPortNo, join(OUT, '.chrome-profile'));
await cdpPort(cdpPortNo);

// ---------- 4. CDP 小封装（原生 WebSocket） ----------
const pending = new Map(); let msgId = 0;
function connect(wsUrl) {
  return new Promise((ok, bad) => {
    const ws = new WebSocket(wsUrl);
    ws.onopen = () => ok(ws);
    ws.onerror = e => bad(new Error('WS 连不上 ' + wsUrl));
    ws.onmessage = ev => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) { const { ok: rj, bad: bj } = pending.get(m.id); pending.delete(m.id); m.error ? bj(new Error(JSON.stringify(m.error))) : rj(m.result); }
    };
    globalThis.__ws = ws;
  });
}
function send(method, params = {}, sessionId) {
  const id = ++msgId;
  return new Promise((ok, bad) => {
    pending.set(id, { ok, bad });
    globalThis.__ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
}
const ver = await (await fetch(`http://127.0.0.1:${cdpPortNo}/json/version`)).json();
await connect(ver.webSocketDebuggerUrl);

async function newPage() {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Page.enable', {}, sessionId);
  await send('Emulation.setFocusEmulationEnabled', { enabled: true }, sessionId);
  return { sessionId, targetId };
}

// 每页硬性墙钟兜底：CDP 卡死（导航/求值永不返回）就放弃该页，继续下一页
function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, rej) => setTimeout(() => rej(new Error(`硬超时(${ms}ms): ${label}`)), ms)),
  ]);
}
async function closePage(targetId) {
  try { await send('Target.closeTarget', { targetId }); } catch {}
}

const WAIT_READY = `new Promise(res => {
  const t0 = Date.now();
  const tick = () => {
    const doc = document.querySelector('.vp-doc');
    if (document.readyState === 'complete' && doc && doc.querySelectorAll('img').length >= 0 && Date.now() - t0 > 350) return res('ok');
    if (Date.now() - t0 > 20000) return res('timeout');
    setTimeout(tick, 120);
  };
  tick();
})`;
const SCROLL_AND_WAIT_IMGS = `new Promise(res => {
  const step = Math.max(300, innerHeight * 0.9); let y = 0;
  const scroll = () => {
    y += step; scrollTo(0, y);
    if (y < document.body.scrollHeight + innerHeight) setTimeout(scroll, 40);
    else {
      const t0 = Date.now();
      const poll = () => {
        const imgs = [...document.querySelectorAll('.vp-doc img')];
        const bad = imgs.filter(i => !i.complete || i.naturalWidth === 0);
        if (!bad.length || Date.now() - t0 > 8000) return res(bad.length);
        setTimeout(poll, 200);
      };
      poll();
    }
  };
  scrollTo(0, 0); setTimeout(scroll, 60);
})`;
const EXTRACT = `(() => {
  const doc = document.querySelector('.vp-doc');
  if (!doc) return JSON.stringify({ error: 'no .vp-doc' });
  doc.querySelectorAll('.VPDocFooter, .pager, .header-anchor, .edit-link').forEach(el => el.remove());
  const h1 = doc.querySelector('h1');
  return JSON.stringify({ title: h1 ? h1.textContent.trim() : document.title, html: doc.innerHTML });
})()`;

mkdirSync(join(OUT, 'pdf'), { recursive: true });
mkdirSync(join(OUT, 'content'), { recursive: true });

const PRINT_CSS = `
  @page { margin: 0 }
  * { box-sizing: border-box }
  body { margin: 0; font: 12px/1.7 -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif; color: #222 }
  .page { padding: 4mm 2mm; page-break-after: always }
  h1 { font-size: 21px; border-bottom: 2px solid #bbb; padding-bottom: 6px; margin: .2em 0 .8em }
  h2 { font-size: 17px; margin: 1.4em 0 .6em; border-left: 4px solid #888; padding-left: 8px }
  h3 { font-size: 14px; margin: 1.2em 0 .5em }
  img, svg { max-width: 100% !important; height: auto !important; min-width: 0 !important }
  .svg-scroll, .table-wrap, .fig-body, .anim-stage { overflow: visible !important }
  .table-wrap table, [data-cols] table { min-width: 0 !important; width: auto !important }
  table { font-size: 10px; border-collapse: collapse; margin: .6em 0 }
  th, td { border: 1px solid #bbb; padding: 3px 6px; word-break: break-word }
  pre, code { font: 10px/1.55 ui-monospace, Menlo, monospace }
  pre { background: #f6f5f1; padding: 8px 10px; border-radius: 4px; white-space: pre-wrap; word-break: break-word }
  pre, table, .box-analogy, .box-check, .box-hands-on, .box-warning, .box-diagram, .keypoint, .fig, .quiz, .fold, details { page-break-inside: avoid }
  a { color: inherit; text-decoration: none }
  blockquote { border-left: 3px solid #ccc; margin: .6em 0; padding: .2em 0 .2em 10px; color: #555 }
  .cover { height: 275mm; display: flex; flex-direction: column; justify-content: center; text-align: center; page-break-after: always }
  .cover h1 { font-size: 40px; border: none }
  .cover .sub { font-size: 16px; color: #555; margin-top: 18px }
  .cover .stats { font-size: 13px; color: #777; margin-top: 40px }
  .toc h2 { border: none; font-size: 20px }
  .toc li { font-size: 13px; margin: .35em 0 }
`;

async function printHtml(html, outPath) {
  const { sessionId: sid, targetId } = await newPage();
  try {
    const htmlStr = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>${PRINT_CSS}</style></head><body>${html}</body></html>`;
    const tmpHtml = join(OUT, 'pdf', `${outPath.split('/').pop()}.html`);
    writeFileSync(tmpHtml, htmlStr);
    await send('Page.navigate', { url: `file://${tmpHtml}` }, sid);
    await sleep(400);
    // 等本页图片就绪（封面无图直接过）
    await send('Runtime.evaluate', { expression: `new Promise(res => { const t0 = Date.now(); const p = () => { const bad = [...document.images].filter(i => !i.complete || i.naturalWidth === 0); (!bad.length || Date.now() - t0 > 6000) ? res('ok') : setTimeout(p, 200) }; p() })`, awaitPromise: true }, sid).catch(() => {});
    const { data } = await send('Page.printToPDF', {
      printBackground: true, paperWidth: 8.27, paperHeight: 11.69,
      marginTop: 0.45, marginBottom: 0.45, marginLeft: 0.5, marginRight: 0.5,
      preferCSSPageSize: false,
    }, sid);
    writeFileSync(outPath, Buffer.from(data, 'base64'));
  } finally { await closePage(targetId); }
}

const meta = { base: BASE, generatedAt: new Date().toISOString(), pages: [] };

// 封面 + 目录
// 统计数字实扫，不再手写（450+/640+ 手写会漂）：
//   图解 = docs/public/images 递归文件数；实验代码 = 正文 ```python 围栏块数
function walkAll(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walkAll(p, out); else out.push(p);
  }
  return out;
}
const imgCount = walkAll(join(ROOT, 'docs/public/images')).length;
let expCount = 0;
for (const f of walkAll(join(ROOT, 'docs')).filter((f) => f.endsWith('.md')))
  expCount += (readFileSync(f, 'utf8').match(/^```python/gm) || []).length;

const chSummary = {};
for (const p of pages) {
  const k = p.dir;
  chSummary[k] = chSummary[k] || 0;
  chSummary[k]++;
}
await printHtml(`<div class="cover">
  <img src="/og-image.png" style="width:62%;max-width:132mm;border-radius:14px;margin-bottom:24px" alt="Easy AI Study 站卡">
  <h1>把 AI 讲明白</h1>
  <div class="sub">Easy AI Study · 给普通人的 AI 入门图解教程</div>
  <div class="sub">类比 → 图解 → 能跑通的代码</div>
  <div class="stats">${pages.length} 页正文 · ${imgCount} 张图解 · ${expCount} 段真实实验代码<br>
  https://axdlee.github.io/easy-ai-study/<br>CC BY-NC-SA 4.0（文字与图解） / MIT（代码） · 生成于 ${new Date().toISOString().slice(0, 10)}</div>
</div>`, join(OUT, 'pdf', '0000-cover.pdf'));
console.log('封面 ✓');

const tocItems = list.length === pages.length
  ? DIR_ORDER.map(d => { const ps = pages.filter(p => p.dir.startsWith(d)); return `<li><b>${d}</b> — ${ps.length} 页</li>`; }).join('')
  : list.map(p => `<li>${p.dir} / ${p.file.replace(/\.md$/, '')}</li>`).join('');
await printHtml(`<div class="toc"><h2>目录${list.length === pages.length ? '' : '（节选导出）'}</h2><ul>${tocItems}</ul>
<p style="margin-top:1.5em;color:#777">在线版：<a href="https://axdlee.github.io/easy-ai-study/">https://axdlee.github.io/easy-ai-study/</a></p></div>`, join(OUT, 'pdf', '0001-toc.pdf'));
console.log('目录 ✓');

// 正文逐页
let i = 0;
for (const p of list) {
  i++;
  const seq = String(i).padStart(4, '0');
  const { sessionId: sid, targetId } = await newPage();
  try {
    await withTimeout((async () => {
      await send('Page.navigate', { url: `http://127.0.0.1:${httpPort}${p.url}` }, sid);
      await send('Runtime.evaluate', { expression: WAIT_READY, awaitPromise: true }, sid).catch(() => {});
      await send('Runtime.evaluate', { expression: SCROLL_AND_WAIT_IMGS, awaitPromise: true }, sid).catch(() => {});
      const r = await send('Runtime.evaluate', { expression: EXTRACT, returnByValue: true }, sid);
      const data = JSON.parse(r.result.value);
      if (data.error) throw new Error(data.error);
      writeFileSync(join(OUT, 'content', `${p.file.replace(/\.md$/, '')}.html`), data.html);
      await printHtml(`<div class="page">${data.html}</div>`, join(OUT, 'pdf', `${seq}.pdf`));
      meta.pages.push({ seq, dir: p.dir, file: p.file, title: data.title, url: p.url });
      console.log(`[${i}/${list.length}] ${p.file} 「${data.title.slice(0, 24)}」 ✓`);
    })(), 90000, p.file);
  } catch (e) {
    console.error(`✗ ${p.file}: ${String(e).slice(0, 160)}`); process.exitCode = 1;
  } finally { await closePage(targetId); }
}
writeFileSync(join(OUT, 'meta.json'), JSON.stringify(meta, null, 2));
console.log(`\n完成：${meta.pages.length}/${list.length} 页 → ${OUT}/pdf 与 ${OUT}/content`);
chromeProc.kill('SIGKILL');
process.on('exit', () => { try { chromeProc.kill('SIGKILL') } catch {} })
process.exit(process.exitCode || 0);
