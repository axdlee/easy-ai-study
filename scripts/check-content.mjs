#!/usr/bin/env node
/**
 * 章节内容检查
 *
 * 用法：
 *   node scripts/check-content.mjs           检查全部章节
 *   node scripts/check-content.mjs 030       只检查章号含 030 的文件
 *
 * 检查项（每一项都对应一次真实踩坑）：
 *   1. SVG 块内出现空行 —— Markdown 会在空行处截断 HTML block，后面的图形元素全被丢弃
 *   2. SVG 块内出现 4 空格以上缩进 —— 会被当成代码块渲染
 *   3. SVG 被包在 ``` 代码块里 —— 会显示成代码而不是图
 *   4. div / span 标签不平衡 —— VitePress Vue 编译直接报错
*   5. 图片引用了不存在的文件
*   6. 指向未写章节的死链（已知，仅提示不阻断）
*   7. 引用了不存在的章节号——章/页语义或链接锚文本（旧编号残留，页号集合动态扫描）
 *   8. D1 阶段二晋升零误报硬规则（box </div> 独立行、K1 <Analogy> 覆盖与属性、G1 内部代号、G2 强修订腔、G3a 相邻重复图、G3b 站内链接页号错引）
*/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'docs');
const PUBLIC = path.join(DOCS, 'public');

const filter = process.argv[2] || '';

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === '.vitepress' || e.name === 'node_modules' || e.name === 'public') continue;
      walk(p, out);
    } else if (e.name.endsWith('.md')) {
      out.push(p);
    }
  }
  return out;
}

const files = walk(DOCS).filter((f) => !filter || f.includes(filter));

let errors = 0;
let warns = 0;

for (const file of files) {
  const rel = path.relative(ROOT, file);
  const text = fs.readFileSync(file, 'utf8');
  const lines = text.split('\n');
  const problems = [];

  // ---------- 1 & 2：逐个 SVG 块检查 ----------
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trimStart().startsWith('<svg')) continue;
    let end = i;
    while (end < lines.length && !lines[end].includes('</svg>')) end++;

    // 检查这个块内的空行与深缩进
    for (let j = i; j <= end && j < lines.length; j++) {
      const ln = lines[j];
      if (ln.trim() === '') {
        problems.push({
          level: 'error',
          line: j + 1,
          msg: 'SVG 块内有空行，Markdown 会在此截断 HTML block，后面的图形元素会被丢弃',
        });
        break;
      }
      const indent = ln.match(/^ */)[0].length;
      if (indent >= 4) {
        problems.push({
          level: 'error',
          line: j + 1,
          msg: `SVG 块内有 ${indent} 空格缩进，会被渲染成代码块而不是图形`,
        });
        break;
      }
    }
    i = end;
  }

  // ---------- 3：被代码块包住的 svg ----------
  const fenceRe = /```svg[\s\S]*?```/g;
  let m;
  while ((m = fenceRe.exec(text)) !== null) {
    const line = text.slice(0, m.index).split('\n').length;
    problems.push({
      level: 'error',
      line,
      msg: 'SVG 被包在 ```svg 代码块里，会显示成代码而不是图。去掉代码块围栏',
    });
  }

  // ---------- 4：标签平衡（排除代码块与行内代码） ----------
  let stripped = text.replace(/```[\s\S]*?```/g, '');
  stripped = stripped.replace(/`[^`\n]*`/g, '');
  for (const tag of ['div', 'span']) {
    const open = (stripped.match(new RegExp(`<${tag}\\b`, 'g')) || []).length;
    const close = (stripped.match(new RegExp(`</${tag}>`, 'g')) || []).length;
    if (open !== close) {
      // 找第一个不平衡的位置，方便定位
      const stack = [];
      const tagRe = new RegExp(`<(/?)${tag}\\b[^>]*?(/?)>`, 'g');
      let t;
      let badLine = null;
      while ((t = tagRe.exec(stripped)) !== null) {
        const isClose = t[1] === '/';
        const selfClose = t[2] === '/';
        if (selfClose) continue;
        if (isClose) {
          if (stack.length === 0) {
            badLine = stripped.slice(0, t.index).split('\n').length;
            break;
          }
          stack.pop();
        } else {
          stack.push(t.index);
        }
      }
      if (badLine === null && stack.length) {
        badLine = stripped.slice(0, stack[stack.length - 1]).split('\n').length;
      }
      problems.push({
        level: 'error',
        line: badLine || 0,
        msg: `<${tag}> 标签不平衡：开 ${open} 个，闭 ${close} 个。VitePress 编译会因此失败`,
      });
    }
  }

  // ---------- 4.35：<div class="box …"> 必须闭合 ----------
  // 这是 build 报 "Element is missing end tag" 最常见的成因：
  // 一个 box 里塞了代码块，忘了在代码块结束的 ``` 之后补 </div>，
  // 后面的内容就被整段吞进去。扫全文行数差能提前发现。
  {
    let depth = 0
    let openAt = 0
    let inFence = false
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i]
      if (/^\s*```/.test(ln)) { inFence = !inFence; continue }
      if (inFence) continue
      // 统计全部 <div>（不止 box），自闭合的不算
      for (const m of ln.matchAll(/<div\b[^>]*?>/g)) {
        if (/\/>$/.test(m[0])) continue
        if (depth === 0) openAt = i + 1
        depth++
      }
      for (const _ of ln.matchAll(/<\/div\s*>/g)) depth--
    }
    if (depth > 0) {
      problems.push({ level: 'error', line: openAt, msg: `<div class="box …"> 少写了 ${depth} 个 </div>（通常是在代码块结束的 \`\`\` 之后忘了闭合），build 会报 Element is missing end tag` })
    } else if (depth < 0) {
      problems.push({ level: 'error', line: 0, msg: `<div> 闭合标签比开标签多 ${-depth} 个` })
    }
  }

  // ---------- 4.4：组件「同行的内容」被空行截断 ----------
  // 合法写法有两种：
  //   A. 整段在一行：<KeyPoint title="…">一整段话</KeyPoint>
  //   B. 开标签独占一行，内容每行紧贴，闭标签也独占一行（组件内不留空行）
  // 非法的是把两种混起来：开标签后面直接跟内容，然后空一行再写、再闭合。
  // 这时 Markdown 在空行处截断 HTML block，组件不会闭合，build 报 missing end tag。
  {
    const customTags = [
      'Fig', 'Anim', 'KeyPoint', 'Quiz', 'BoxCheck', 'BoxAnalogy',
      'BoxHandsOn', 'Steps', 'Compare', 'Term', 'Fold',
    ]
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i]
      const m = ln.match(new RegExp(`^\\s*<(${customTags.join('|')})(?:\\s[^>]*)?>(.*)$`))
      if (!m) continue
      // 同行就闭合的（<X ...>整段</X>）完全合法，跳过
      if (new RegExp(`</${m[1]}>`).test(ln)) continue
      // 开标签后紧跟空白、内容在下一行，也是合法写法（情形 B），跳过
      if (m[2].trim() === '') continue
      // 开标签同行有内容，且本行没有闭合 → 往后找闭标签，途中遇到空行就是错
      const tag = m[1]
      for (let k = i + 1; k < lines.length && k < i + 30; k++) {
        if (new RegExp(`</${tag}>`).test(lines[k])) break
        if (lines[k].trim() === '') {
          problems.push({
            level: 'error',
            line: i + 1,
            msg: `<${tag}> 开标签后同行有内容，接着出现空行，组件会被截断不闭合（build 报 missing end tag）。要么整段写在同一行，要么内容紧贴不留空行`,
          })
          break
        }
      }
    }
  }

  // ---------- 4.5：未被解析的行内加粗 ----------
  // 只查正文，跳过代码块（代码块里的 ** 是字面量，如模拟模型输出）
  // 同样要跳过行内代码：`2**(bits-1)` 这类算式里的 ** 不是加粗标记
  {
    const body = text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
    const lines2 = body.split('\n');
    for (let i = 0; i < lines2.length; i++) {
      const ln = lines2[i];
      // 成对的 **...** 不报；奇数个星号且含中文引号紧贴，多半是解析失败
      const stars = (ln.match(/\*\*/g) || []).length;
      if (stars % 2 === 1 && /\*\*[^\*]*[""「」]/.test(ln)) {
        problems.push({
          level: 'warn',
          line: i + 1,
          msg: '加粗标记可能没生效：中文引号紧贴 ** 会让 Markdown 解析失败，改用「」或加空格',
        });
      }
    }
  }

  // ---------- 4.6：自研组件标签写法 ----------
  // 这三类写法都会让 vite:vue 编译失败，而且报错行号完全没有参考价值，
  // 所以必须在写的时候就拦住。
  for (const tag of ['Fig', 'Anim', 'Analogy', 'Quiz', 'Fold', 'KeyPoint', 'Compare', 'Term']) {
    // 规则（实测得出，方向与直觉相反）：开标签后**必须**空一行，
    // markdown-it 才会把内部内容当 Markdown 解析；紧贴内容会被整体当作
    // HTML block 原样输出，列表、加粗、表格全部失效且不报任何错。
    const noBlank = new RegExp('<' + tag + '\\b[^>]*>\\n(?=\\S)', 'g')
    let m
    while ((m = noBlank.exec(text)) !== null) {
      problems.push({
        level: 'warn',
        line: text.slice(0, m.index).split('\n').length,
        msg: '<' + tag + '> 开标签后应空一行，否则内部的 Markdown（列表、加粗、表格）不会解析，只显示为纯文本',
      })
    }

    // 坑二：属性值里有未转义的英文双引号 → "Attribute name cannot contain U+0022"
    // 注意：不能靠「引号总数是否为奇数」判断。像 q="为什么"复读机"现象" 这种
    // 有 6 个引号（偶数）却依然炸，因为值被提前截断。正确做法是把所有
    // name="value" 成对剥掉，看剩下的裸内容里还有没有引号。
    const tagRe = new RegExp('<' + tag + '\\b([^>]*)>', 'g')
    while ((m = tagRe.exec(text)) !== null) {
      const rest = m[1].replace(/\s[\w-]+\s*=\s*"[^"]*"/g, '')
      if (rest.includes('"')) {
        problems.push({
          level: 'error',
          line: text.slice(0, m.index).split('\n').length,
          msg: '<' + tag + '> 的属性值里有未转义的英文双引号，请改用「」',
        })
      }
    }
  }

  // ---------- 4.7：SVG 自闭合标签后又写结束标签 ----------
  {
    const selfClose = /<(rect|circle|line|path|text)\b[^>]*?\/>/g
    let m
    while ((m = selfClose.exec(text)) !== null) {
      const name = m[1]
      // 在自闭合标签之后找最近的同名结束标签（中间只有空白或别的开标签）
      const rest = text.slice(m.index + m[0].length)
      const immediate = rest.match(/^(\s*<[^/][^>]*>\s*)*<\/\1?\b/)
      if (immediate && immediate[0].includes('</' + name)) {
        problems.push({
          level: 'error',
          line: text.slice(0, m.index).split('\n').length,
          msg: 'SVG 的 <' + name + '> 已用 /> 自闭合，后面却又写了 </' + name + '>，会导致 "Invalid end tag"',
        })
      }
    }
  }

  // ---------- 5：图片是否存在 ----------
  const imgRe = /<img\s+src="([^"]+)"/g;
  let im;
  while ((im = imgRe.exec(text)) !== null) {
    const src = im[1];
    if (src.startsWith('http')) continue;
    const p = path.join(PUBLIC, src.replace(/^\//, ''));
    if (!fs.existsSync(p)) {
      problems.push({
        level: 'error',
        line: text.slice(0, im.index).split('\n').length,
        msg: `图片不存在：${src}（期望在 docs/public${src}）`,
      });
    }
  }

  // ---------- 6：markdown 图片语法 ----------
  const mdImgRe = /!\[[^\]]*\]\(([^)]+)\)/g;
  let mi;
  while ((mi = mdImgRe.exec(text)) !== null) {
    const src = mi[1];
    if (src.startsWith('http')) continue;
    const p = path.join(PUBLIC, src.replace(/^\//, ''));
    if (!fs.existsSync(p)) {
      problems.push({
        level: 'warn',
        line: text.slice(0, mi.index).split('\n').length,
        msg: `图片不存在：${src}`,
      });
    }
  }


  // ---------- 4.7b：提示框里的 Markdown 需要空行 ----------
  // 实测：`<div class="box box-xxx"><span class="box-title">标题</span>` 之后若不留空行，
  // 框内的 **加粗**、[链接](/x)、- 列表 会原样显示成文字（markdown-it 把整块当 html_block）。
  // 单行写法的示例（084 里演示五种提示框那种）内容很短且不含 Markdown 语法，跳过。
  {
    const BOX_OPEN = /<div class="(box box-[a-z-]+)">/
    const TITLE = /<span class="box-title">.*?<\/span>/
    let inCode = false
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i]
      if (/^\s*(```|~~~)/.test(raw)) { inCode = !inCode; continue }
      if (inCode) continue
      const m = BOX_OPEN.exec(raw)
      if (!m) continue
      if (raw.slice(0, m.index).includes('`') && raw.slice(0, m.index).split('`').length % 2 === 0) continue

      // 向下找 box-title 结束位置（最多 4 行）
      let titleLine = -1
      let titleEnd = -1
      for (let k = i; k < Math.min(i + 5, lines.length); k++) {
        const seg = lines[k]
        const start = k === i ? m.index + m[0].length : 0
        const tm = TITLE.exec(seg.slice(start))
        if (tm) { titleLine = k; titleEnd = start + tm.index + tm[0].length; break }
        if (seg.slice(start).includes('</div>')) break
      }
      if (titleLine < 0) continue

      const tail = lines[titleLine].slice(titleEnd)
      // 单行完整示例且不含 Markdown 语法 → 跳过
      if (tail.includes('</div>')) {
        const body = tail.split('</div>')[0].trim()
        const hasMd = body.includes('**') || body.includes('](/') || /\s-\s/.test(body) || body.includes('`')
        if (!hasMd) continue
        problems.push({
          level: 'error',
          line: titleLine + 1,
          msg: '提示框内容写在了同一行（含 Markdown 语法时不会被解析），请把标题后用空行分隔',
        })
        continue
      }
      if (tail.trim()) {
        problems.push({
          level: 'error',
          line: titleLine + 1,
          msg: 'box-title 后面同一行还有正文，**加粗**/[链接]/- 列表 会原样显示，请换行并留一个空行',
        })
        continue
      }
      const nxt = lines[titleLine + 1] || ''
      if (nxt.trim() && !nxt.trim().startsWith('</div>')) {
        problems.push({
          level: 'warn',
          line: titleLine + 2,
          msg: 'box-title 后缺一个空行，框内的 Markdown 可能不会被解析',
        })
      }
    }
  }

  // ---------- 4.7c 已废弃 ----------
  // 单行内联组件（`<KeyPoint>正文**重点**</KeyPoint>`）曾把星号原样显示，
  // 现在由 .vitepress/markdown/index.ts 的 inlineComponentMarkdown 在解析期修好，
  // 所有组件写法都能正常渲染。留着一条永远触发、永远不必处理的警告，
  // 只会让人养成忽略警告的习惯，所以不再检查。

  // ---------- 4.8：HTML/组件标签配对（整段漏闭合） ----------
  // 抓 <Analogy> 写到一半忘了 </Analogy> 这类问题。
  // VitePress 报错的行号会飘到无关段落（实测 010 章报 L294，真凶在 L317），肉眼对不上。
  {
    const VOID_TAGS = new Set(['img','br','hr','input','meta','link','source','col','area','base','embed','param','track','wbr'])
    const stack = []
    let inCode = false
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i]
      if (/^\s*(```|~~~)/.test(raw)) { inCode = !inCode; continue }
      if (inCode) continue
      const ln = raw.replace(/`[^`]*`/g, '``')
      const re = /<(\/?)([A-Za-z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g
      let m
      while ((m = re.exec(ln))) {
        const close = m[1]
        const name = m[2]
        const self = m[4]
        const n = name.toLowerCase()
        if (VOID_TAGS.has(n) || self === '/') continue
        if (!close) stack.push({ name, line: i + 1 })
        else {
          const top = stack[stack.length - 1]
          if (top && top.name.toLowerCase() === n) stack.pop()
          else problems.push({
            level: 'error',
            line: i + 1,
            msg: `遇到 </${name}>，但栈顶是 ${top ? `<${top.name}> (开于 L${top.line})` : '空'}——标签交错了`,
          })
        }
      }
    }
    for (const s of stack) {
      problems.push({
        level: 'error',
        line: s.line,
        msg: `<${s.name}> 一直没有闭合（整段内容会被吞掉或报 Invalid end tag）`,
      })
    }
  }

  // ---------- 5：未写章节被引用 ----------
  // 硬编码的「空号清单」会漂移：漏号（034/048/049/069/095-099/106-109 都漏过）、
  // 扩写后还得手工摘除。改成动态扫描 docs/*/[0-9]{3}-*.md 得到真实存在的页号，
  // 引用任何不存在的号都算残留——永不漂移，新页落地后自动合法。
  // 只查「不存在的号」，不查「存在但语义错」的号——后者只能靠人工审计。
  {
    const realIds = new Set()
    for (const d of fs.readdirSync(DOCS, { withFileTypes: true })) {
      if (!d.isDirectory()) continue
      for (const f of fs.readdirSync(path.join(DOCS, d.name))) {
        const m = f.match(/^(\d{3})-/)
        if (m) realIds.add(m[1])
      }
    }
    let inCode = false
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i]
      if (/^\s*(```|~~~)/.test(raw)) { inCode = !inCode; continue }
      if (inCode) continue
      const ln = raw.replace(/`[^`]*`/g, '""')

      // 5a. 正文把空号当章/页引用：「015 章」「见 028 页」
      const refRe = /\b(0\d{2})\s*(?=章|页)/g
      let m
      while ((m = refRe.exec(ln))) {
        if (!realIds.has(m[1])) {
          problems.push({
            level: 'error',
            line: i + 1,
            msg: `引用了不存在的章节号 ${m[1]}——这个号还没有对应页面，多半是旧编号残留或笔误`,
          })
        }
      }

      // 5b. 链接锚文本以空号开头：[013 · 标题](…) 或 [013](…)
      const anchorRe = /\[(0\d{2})(?=[ ··\]])[^\]]*\]\(/g
      while ((m = anchorRe.exec(ln))) {
        if (!realIds.has(m[1])) {
          problems.push({
            level: 'error',
            line: i + 1,
            msg: `链接锚文本用了不存在的章节号 ${m[1]}——URL 可能是对的，但读者看到的编号是错的`,
          })
        }
      }
    }
  }

  // ---------- 6：章卡「N 页」与目录实扫对比 ----------
  // 章卡数字靠手维护，128/129 上线后 12 章卡还写着 8 页——漂了没人知道。
  // 规则：章卡块内最近的 href 前缀定章，拿实扫页数对卡片上的「N 页」。
  if (rel === 'docs/index.md') {
    const dirByPrefix = {}
    for (const e of fs.readdirSync(DOCS, { withFileTypes: true })) {
      const pm = e.name.match(/^(\d{2})-/)
      if (e.isDirectory() && pm) dirByPrefix[pm[1]] = e.name
    }
    let curDir = null
    for (let i = 0; i < lines.length; i++) {
      const href = lines[i].match(/href="\/(\d{2})-[^/"]*\//)
      if (href) curDir = href[1]
      const meta = lines[i].match(/ez-chapter-meta">(\d+)\s*页/)
      if (!meta || !curDir || !dirByPrefix[curDir]) continue
      const real = fs
        .readdirSync(path.join(DOCS, dirByPrefix[curDir]))
        .filter((f) => /^\d{3}-/.test(f)).length
      if (real !== Number(meta[1])) {
        problems.push({
          level: 'error',
          line: i + 1,
          msg: `章卡写「${meta[1]} 页」，但 ${dirByPrefix[curDir]}/ 实扫 ${real} 页——卡片数字漂了`,
        })
      }
    }
  }

  // ---------- 7：D1 阶段二晋升零误报硬规则（排除 docs/agents/ 规范自身示例） ----------
  if (!rel.startsWith('docs/agents/')) {
    let inCode = false;
    let inSvg = false;
    const inCodeArr = new Array(lines.length).fill(false);
    const inSvgArr = new Array(lines.length).fill(false);
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      if (/^\s*(```|~~~)/.test(ln)) { inCode = !inCode; inCodeArr[i] = true; continue; }
      if (inCode) { inCodeArr[i] = true; continue; }
      if (/<svg\b/.test(ln)) inSvg = true;
      if (inSvg) inSvgArr[i] = true;
      if (/<\/svg>/.test(ln)) inSvg = false;
    }
    const stripInline = (s) => s.replace(/`[^`]*`/g, '``');
    const isChapterPage = !['docs/index.md', 'docs/学习路线.md'].includes(rel) && !rel.startsWith('docs/99-附录/');

    // 7a. box </div> 闭合标签必须独立成行
    for (let i = 0; i < lines.length; i++) {
      if (inCodeArr[i] || inSvgArr[i]) continue;
      const t = stripInline(lines[i]).trim();
      if (t === '</div>') continue;
      if (t.includes('</div>') && !/^<div\b/.test(t)) {
        problems.push({
          level: 'error',
          line: i + 1,
          msg: 'box 闭合标签 </div> 写在正文行尾，必须独立成行（否则 markdown-it 遇空行截断会报 Invalid end tag）',
        });
      }
    }

    // 7b. K1 <Analogy> 覆盖与属性（禁 title=，必含非空 scene/limit）
    let analogyCount = 0;
    for (let i = 0; i < lines.length; i++) {
      if (inCodeArr[i] || inSvgArr[i]) continue;
      const bare = stripInline(lines[i]);
      if (!/<Analogy\b/.test(bare)) continue;
      analogyCount++;
      const issues = [];
      if (/<Analogy[^>]*\btitle\s*=/.test(bare)) issues.push('含 title=（Analogy.vue 只认 scene/limit，title 会静默丢失）');
      const scene = bare.match(/\bscene\s*=\s*"([^"]*)"/);
      const limit = bare.match(/\blimit\s*=\s*"([^"]*)"/);
      if (!scene || !scene[1].trim()) issues.push('缺非空 scene=');
      if (!limit || !limit[1].trim()) issues.push('缺非空 limit=');
      if (issues.length) {
        problems.push({ level: 'error', line: i + 1, msg: `K1 <Analogy> 属性违规：${issues.join('；')}` });
      }
    }
    if (isChapterPage && analogyCount === 0) {
      problems.push({ level: 'error', line: 1, msg: 'K1 正文页缺 <Analogy scene limit> 生活类比组件' });
    }

    // 7c. G1 裸内部代号 luna/sol 与非公开别名
    for (let i = 0; i < lines.length; i++) {
      if (inCodeArr[i] || inSvgArr[i]) continue;
      const bare = stripInline(lines[i]);
      const bareHit = bare.match(/(?<!-)\b(?:luna|sol)\b/);
      if (bareHit) {
        problems.push({ level: 'error', line: i + 1, msg: `G1 出现裸内部代号「${bareHit[0]}」，须改为公开模型名或通用口径` });
      }
      const aliasHit = bare.match(/gpt-5\.6-(?:sol|luna)|gpt-6-luna/);
      if (aliasHit) {
        problems.push({ level: 'error', line: i + 1, msg: `G1 出现非公开模型别名「${aliasHit[0]}」，须改为通用实测口径并附保质期注` });
      }
    }

    // 7d. G2 强修订腔
    for (let i = 0; i < lines.length; i++) {
      if (inCodeArr[i] || inSvgArr[i]) continue;
      const m = stripInline(lines[i]).match(/上一版正文|本轮修改|这次修订|本轮改稿|这次改稿|改稿说明/);
      if (m) {
        problems.push({ level: 'error', line: i + 1, msg: `G2 出现编辑过程修订自白「${m[0]}」，正文不得留修订腔` });
      }
    }

    // 7e. G3a 相邻 20 行内重复贴同一张图
    {
      const refs = [];
      for (let i = 0; i < lines.length; i++) {
        if (inCodeArr[i] || inSvgArr[i]) continue;
        for (const m of lines[i].matchAll(/<img[^>]*?src="([^"]+)"/g)) refs.push({ src: m[1], line: i + 1 });
        for (const m of lines[i].matchAll(/!\[[^\]]*\]\((\/images\/[^)\s]+)\)/g)) refs.push({ src: m[1], line: i + 1 });
      }
      const bySrc = new Map();
      for (const r of refs) {
        if (!bySrc.has(r.src)) bySrc.set(r.src, []);
        bySrc.get(r.src).push(r.line);
      }
      for (const [src, ls] of bySrc) {
        for (let a = 1; a < ls.length; a++) {
          if (ls[a] - ls[a - 1] <= 20) {
            problems.push({ level: 'error', line: ls[a - 1], msg: `G3a 相邻 20 行内重复贴同一张图 ${src}（L${ls[a - 1]}、L${ls[a]}）` });
            break;
          }
        }
      }
    }

    // 7f. G3b 站内链接锚文 3 位页号与目标页号不一致
    for (let i = 0; i < lines.length; i++) {
      if (inCodeArr[i] || inSvgArr[i]) continue;
      for (const m of stripInline(lines[i]).matchAll(/\[([^\]]+)\]\((\/[^)\s]+)\)/g)) {
        const text = m[1].replace(/\*/g, '');
        const anchor = text.match(/^\s*[【\[(（]*\s*(\d{3})(?=[\s\]】)）·.。:：、]|$)/);
        const tm = m[2].match(/(\d{3})-[^/)]*$/);
        if (anchor && tm && anchor[1] !== tm[1]) {
          problems.push({ level: 'error', line: i + 1, msg: `G3b 链接页号错引：锚文 ${anchor[1]} → 目标 ${tm[1]}（${m[2]}）` });
        }
      }
    }

    // 7g. 禁止空 <Fig>（自闭合 <Fig ... /> 或开闭标签间无内容，会渲染悬空放大角标与纯黑空弹层）
    {
      let openFigLine = null;
      let figHasBody = false;
      for (let i = 0; i < lines.length; i++) {
        if (inCodeArr[i]) continue;
        const bare = stripInline(lines[i]);
        if (openFigLine === null) {
          const openM = bare.match(/<Fig\b(?:[^>"']|"[^"]*"|'[^']*')*>/);
          if (!openM) continue;
          if (openM[0].endsWith('/>')) {
            problems.push({
              level: 'error',
              line: i + 1,
              msg: '空 <Fig /> 组件：请将紧邻的 <svg> 或图片放进 <Fig> 标签内，避免渲染悬空放大角标与纯黑空弹层',
            });
            continue;
          }
          const rest = bare.slice(openM.index + openM[0].length);
          const closeIdx = rest.indexOf('</Fig>');
          if (closeIdx !== -1) {
            if (!rest.slice(0, closeIdx).trim()) {
              problems.push({
                level: 'error',
                line: i + 1,
                msg: '空 <Fig></Fig> 组件：请将紧邻的 <svg> 或图片放进 <Fig> 标签内，避免渲染悬空放大角标与纯黑空弹层',
              });
            }
          } else {
            openFigLine = i + 1;
            figHasBody = Boolean(rest.trim());
          }
        } else {
          const closeIdx = bare.indexOf('</Fig>');
          if (closeIdx !== -1) {
            if (bare.slice(0, closeIdx).trim()) figHasBody = true;
            if (!figHasBody) {
              problems.push({
                level: 'error',
                line: openFigLine,
                msg: '空 <Fig> 组件（开闭标签间无内容）：请将紧邻的 <svg> 或图片放进 <Fig> 标签内，避免渲染悬空放大角标与纯黑空弹层',
              });
            }
            openFigLine = null;
            figHasBody = false;
          } else if (bare.trim()) {
            figHasBody = true;
          }
        }
      }
    }

    // 7h. 内联 <svg> 无障碍门禁：必须具备 role="img" + 非空 aria-label，或显式 aria-hidden="true"
    {
      for (let i = 0; i < lines.length; i++) {
        if (inCodeArr[i]) continue;
        const bare = stripInline(lines[i]);
        const startRe = /<svg\b/g;
        let sm;
        while ((sm = startRe.exec(bare)) !== null) {
          let openTag = bare.slice(sm.index);
          let endIdx = openTag.indexOf('>');
          let j = i;
          while (endIdx === -1 && j + 1 < lines.length && !inCodeArr[j + 1]) {
            j++;
            openTag += ' ' + stripInline(lines[j]);
            endIdx = openTag.indexOf('>');
          }
          if (endIdx !== -1) openTag = openTag.slice(0, endIdx + 1);
          if (/\baria-hidden\s*=\s*["']true["']/.test(openTag)) continue;
          const missing = [];
          if (!/\brole\s*=\s*["']img["']/.test(openTag)) missing.push('role="img"');
          const ariaM = openTag.match(/\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')/);
          const ariaVal = ariaM ? (ariaM[1] ?? ariaM[2] ?? '').trim() : '';
          if (!ariaVal) missing.push('非空 aria-label');
          if (missing.length) {
            problems.push({
              level: 'error',
              line: i + 1,
              msg: `内联 <svg> 缺少无障碍属性（${missing.join('、')}）：请补齐 role="img" 与一句话 aria-label，纯装饰图请标 aria-hidden="true"`,
            });
          }
        }
      }
    }
  }

  if (problems.length) {
    console.log(`\n${rel}`);
    for (const p of problems.sort((a, b) => a.line - b.line)) {
      const mark = p.level === 'error' ? '  ✗' : '  ⚠';
      console.log(`${mark} L${p.line}: ${p.msg}`);
      if (p.level === 'error') errors++;
      else warns++;
    }
  }
}

console.log(
  `\n检查 ${files.length} 个文件：${errors} 个错误，${warns} 个警告` +
    (errors === 0 ? ' ✓ 通过' : '')
);
process.exit(errors ? 1 : 0);
