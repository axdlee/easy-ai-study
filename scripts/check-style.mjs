#!/usr/bin/env node
/**
 * 语言风格检查（去 AI 味守门，warning 级不阻断）
 *
 * 依据：docs/agents/rewrite-style-guide.md（阈值与白名单以规范为准）
 * 用法：
 *   node scripts/check-style.mjs            检查全部正文页
 *   node scripts/check-style.mjs 120        只检查章号含 120 的文件
 *   node scripts/check-style.mjs --strict   警告也算失败（供试点验收）
 *
 * 检查项（编号对应规范 P1-P8）：
 *   P1 否定式排比「不是X，是Y/而是Y」> 3 处/页
 *   P2 破折号揭示句「——这就是/——所以/——也就是」> 2 处/页
 *   P3 正文与自测/KeyPoint 区整句三处全同复抄
 *   P4 粗体短断言金句收尾 > 3 处/页（近似：**…。** ≤14 字）
 *   P5 口语起手式口头禅同章 > 2 处
 *   P6 相邻两页收尾小节标题同款
 *   红线 box 闭合标签疑似未独立成行（error，阻断）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'docs');
const filter = process.argv[2] && process.argv[2] !== '--strict' ? process.argv[2] : '';
const strict = process.argv.includes('--strict');

// 规范阈值（改规范时同批改这里）
const LIMITS = { P1: 3, P2: 2, P4: 3, P5_perChapter: 2 };
const CATCHPHRASES = ['你想啊', '别急', '说白了', '所谓', '没错', '还记得'];

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['.vitepress', 'node_modules', 'public', 'agents'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

// 标记需要豁免的行：SVG 块内、Fig caption、代码块
function markExempt(lines) {
  const exempt = new Array(lines.length).fill(false);
  let inSvg = false, inCode = false;
  // frontmatter（首两行 --- 之间）是页面元信息，不计入正文密度
  if (lines[0] && lines[0].trim() === '---') {
    for (let i = 1; i < lines.length; i++) { exempt[i] = true; if (lines[i].trim() === '---') break; }
  }
  lines.forEach((ln, i) => {
    if (/^s*```/.test(ln)) { inCode = !inCode; exempt[i] = true; return; }
    if (inCode) { exempt[i] = true; return; }
    if (!inSvg && ln.includes('<svg')) inSvg = true;
    if (inSvg) { exempt[i] = true; if (ln.includes('</svg>')) inSvg = false; return; }
    if (/<Fig\b|caption=|<Analogy\b/.test(ln)) exempt[i] = true;
  });
  return exempt;
}

const norm = (s) => s.replace(/[*`\s「」『』"'（）：:]/g, '');

function analyzePage(file) {
  const rel = path.relative(ROOT, file);
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const exempt = markExempt(lines);
  const problems = [];
  const add = (level, line, msg) => problems.push({ level, line, msg });

  // P1 / P2 / P4 逐行计数
  let p1 = 0, p2 = 0, p4 = 0;
  const p1Lines = [], p2Lines = [], p4Lines = [];
  lines.forEach((ln, i) => {
    if (exempt[i]) return;
    if (/不是[^。，]{1,20}，(是|而是)/.test(ln)) { p1++; p1Lines.push(i + 1); }
    if (/——(这就是|所以|也就是)/.test(ln)) { p2++; p2Lines.push(i + 1); }
    // 收尾定义：粗体段到行尾（或其后只剩标点），非行中强调
    if (/\*\*[^*\n]{1,14}。\*\*\s*$/.test(ln) && !/^(\s*([-*+]|\d+\.)\s|\||(\*\*)?(判据：|要点：|注意：|第\s*\d+\s*步|[①-⑩]))/.test(ln.trim())) {
      p4++; p4Lines.push(i + 1);
    }
  });
  if (p1 > LIMITS.P1) add('warn', p1Lines[0], `P1 否定式排比 ${p1} 处 > ${LIMITS.P1}（L${p1Lines.join(',L')}）`);
  if (p2 > LIMITS.P2) add('warn', p2Lines[0], `P2 揭示破折号 ${p2} 处 > ${LIMITS.P2}（L${p2Lines.join(',L')}）`);
  if (p4 > LIMITS.P4) add('warn', p4Lines[0], `P4 粗体短断言收尾 ${p4} 处 > ${LIMITS.P4}（L${p4Lines.join(',L')}）`);

  // P3 三处全同：同句同时出现在 正文、自测、KeyPoint（规范禁三处全同；两处同句允许）
  const zoneOf = (i) => {
    for (let j = i; j >= 0; j--) {
      if (/^#{1,4}\s+/.test(lines[j])) {
        if (/自测|Quiz/.test(lines[j])) return 'quiz';
        if (/KeyPoint|带走|记住/.test(lines[j])) return 'kp';
        break;
      }
    }
    return 'body';
  };
  const zones = { body: new Map(), quiz: new Map(), kp: new Map() };
  lines.forEach((ln, i) => {
    if (exempt[i]) return;
    const z = zoneOf(i);
    norm(ln).split(/[。！？]/).forEach(s => {
      if (s.length >= 12) { if (!zones[z].has(s)) zones[z].set(s, i + 1); }
    });
  });
  for (const [st, ln] of zones.quiz) {
    if (zones.kp.has(st) && zones.body.has(st)) {
      add('warn', zones.kp.get(st), `P3 整句在正文/自测/KeyPoint 三处全同（首现 L${zones.body.get(st)}）`);
      break;
    }
  }

  // P6 收尾小节标题句式（本页命中集合，供相邻页比对）
  const p6 = new Set();
  lines.forEach((ln) => {
    const m = ln.match(/^#{2,4}\s+(.*)/);
    if (!m) return;
    for (const pat of ['这一页', '一句话记住', '本页带走', '带走这一章', '三句话']) {
      if (m[1].includes(pat)) p6.add(pat);
    }
  });

  // 红线：box 闭合标签疑似未独立成行
  lines.forEach((ln, i) => {
    if (exempt[i]) return;
    const t = ln.trim();
    if (t === '</div>') return;
    if (t.includes('</div>') && !/^<div\b/.test(t)) {
      add('error', i + 1, 'box 闭合标签写在正文行尾，必须独立成行（仓内 2026-12-04 红线）');
    }
  });

  return { rel, lines, exempt, problems, p6 };
}

// 章号/页号过滤：按路径段前缀锚定（docs/07-* 或 */120-*），避免 107 误命中 07
const files = walk(DOCS).filter(f => !filter || f.split(path.sep).some(seg => seg.startsWith(filter + '-'))).sort();
let errors = 0, warns = 0;
const pageResults = [];

for (const file of files) {
  const r = analyzePage(file);
  pageResults.push(r);
  if (r.problems.length) {
    console.log(`\n${r.rel}`);
    for (const p of r.problems.sort((a, b) => a.line - b.line)) {
      console.log(`  ${p.level === 'error' ? '✗' : '⚠'} L${p.line}: ${p.msg}`);
      if (p.level === 'error') errors++; else warns++;
    }
  }
}

// P5 章级聚合 + P6 相邻页比对
const byChapter = new Map();
pageResults.forEach(r => {
  const ch = r.rel.match(/^(docs\/[^/]+)\//);
  if (!ch) return;
  if (!byChapter.has(ch[1])) byChapter.set(ch[1], []);
  byChapter.get(ch[1]).push(r);
});
for (const [ch, pages] of byChapter) {
  for (const phrase of CATCHPHRASES) {
    const hits = [];
    pages.forEach(p => p.lines.forEach((ln, i) => {
      if (!p.exempt[i] && ln.includes(phrase)) hits.push(`${p.rel}:L${i + 1}`);
    }));
    if (hits.length > LIMITS.P5_perChapter) {
      console.log(`\n${ch}`);
      console.log(`  ⚠ P5 口头禅「${phrase}」${hits.length} 处 > ${LIMITS.P5_perChapter}/章（${hits.slice(0, 4).join(' ')}…）`);
      warns++;
    }
  }
  for (let i = 1; i < pages.length; i++) {
    const shared = [...pages[i - 1].p6].filter(x => pages[i].p6.has(x));
    if (shared.length) {
      console.log(`\n${ch}`);
      console.log(`  ⚠ P6 相邻两页收尾标题同款：「${shared.join('、')}」（${pages[i - 1].rel} / ${pages[i].rel}）`);
      warns++;
    }
  }
}

console.log(
  `\n风格检查 ${pageResults.length} 个文件：${errors} 个错误，${warns} 个警告` +
    (errors === 0 && (!strict || warns === 0) ? ' ✓ 通过' : '') +
    (errors === 0 && warns > 0 ? (strict ? '（--strict：警告视为失败）' : '（警告级，不阻断；改写目标为清零）') : '')
);
process.exit(errors || (strict && warns) ? 1 : 0);