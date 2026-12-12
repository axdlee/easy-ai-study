#!/usr/bin/env node
/**
 * 语言风格检查（去 AI 味守门，warning 级不阻断）
 *
 * 依据：docs/agents/rewrite-style-guide.md（Rewrite Style Guide v2，阈值与白名单以规范为准）
 * 用法：
 *   node scripts/check-style.mjs              检查全部正文页
 *   node scripts/check-style.mjs 120          只检查章号/页号含 120 的文件
 *   node scripts/check-style.mjs 030 --strict 单页验收：0 错 0 警
 *
 * 检查项（编号对应规范 v2）：
 *   P1 否定式排比及广义变体合计 > 3 处/页（不是X，是/而是Y；不再…而是；并非…而是；与其说…不如说；长跨度不是…，是/而是）
 *   P2 破折号揭示句「——这就是/——所以/——也就是」> 2 处/页
 *   P3 正文与自测/KeyPoint 区整句三处全同复抄
 *   P4 粗体短断言金句收尾 > 3 处/页
 *   P5 口语起手式口头禅同章 > 2 处
 *   P6 相邻两页收尾小节标题同款
 *   R9 非豁免区破折号 —— 总量 > 15 处/页（在基础豁免上追加 H1 标题行豁免）
 *   R10 单行加粗轰炸：非表格行 **…** ≥ 3 处
 *   R11 全页加粗密度：(> 8 处/千有效字 且 > 55 处) 或 总数 > 80（豁免表格首列、列表起始加粗）
 *   R12 单段信息墙：纯正文行去 Markdown 符号后 ≥ 220 字（豁免表格/HTML 标签/引用/列表/标题/纯英文引文）
 *   R13 连续高密块：连续 ≥ 4 个自然段每段 ≥ 150 字（标题/列表/代码/图/SVG/div/表格打断）
 *   R15 「一句话：」总结腔 > 2 处/页 或 > 8 处/章（白名单：紧跟「原理/解释」的表格列名/标题不误伤）
 *   K1 正文页缺 <Analogy>；<Analogy> 含 title= / 缺非空 scene= / 缺非空 limit=（994 代码示例内除外）
 *   K2 类比段（## …生活类比 至下一个 ##）出现映射表或硬核术语/公式
 *   K3 > 40 行代码块块前白话导读 < 25 字
 *   G1 裸 luna/sol（前面不是 -）与非公开别名 gpt-5.6-sol、gpt-5.6-luna、gpt-6-luna
 *   G2 强修订腔（上一版正文/本轮修改/这次修订/改稿）
 *   G3a 同页 20 行内相邻重复贴同一张图；G3b 站内链接锚文页号与目标页号不一致
 *   红线 box 闭合标签疑似未独立成行（error，阻断）
 *
 * 注：本文件源码用 \u0060 表示反引号字面量，避免检查器自身被 fenced-code 规则误伤。
 * 阶段二：K1/G1/G2/G3a/G3b 待全书 --strict 清零后晋升 check-content.mjs（规范「机检守门」节）。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = path.join(ROOT, "docs");
const filter = process.argv[2] && process.argv[2] !== "--strict" ? process.argv[2] : "";
const strict = process.argv.includes("--strict");

// 规范阈值（改规范时同批改这里）
const LIMITS = {
  P1: 3, P2: 2, P4: 3, P5_perChapter: 2,
  R9_dash: 15, R10_boldPerLine: 3,
  R11_density: 8, R11_total: 55, R11_totalHard: 80,
  R12_chars: 220,
  R13_paras: 4, R13_chars: 150,
  R15_page: 2, R15_chapter: 8,
  K3_lines: 40, K3_intro: 25,
};
const CATCHPHRASES = ["你想啊", "别急", "说白了", "所谓", "没错", "还记得"];

// P1 广义否定变体（长跨度变体是原「不是X，是/而是Y」的严格超集，同一处只计一次）
const P1_RE = /不是[^。]{1,40}[，,]\s*(?:是|而是)|不再[^。]{1,20}而是|并非[^。]{1,25}而是|与其说[^。]{1,25}不如说/g;
// K2 高置信硬核术语/公式（只抓技术词，不误伤 AI 等普通英文）
const K2_TERMS = /\b(?:BPE|vocabulary|softmax|gradient|AdamW|Adam|SGD|MSE|Cross-Entropy|RLHF|LoRA|RAG|MCP|API|docstring|Transformer|BERT|GPT|ViT|token|if-else)\b|[xyw][₁₂₃]|σ\(|\bnp\./g;
// 代码围栏（\u0060 即反引号）
const FENCE_RE = /^\s*\u0060{3}/;

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".vitepress", "node_modules", "public", "agents"].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith(".md")) out.push(p);
  }
  return out;
}

// 去掉行内反引号代码段（\`...\`），用于 K1 只检真实组件标签、不误伤正文里的组件名引用
function stripInlineCode(s) {
  let out = "", k = 0;
  while (k < s.length) {
    if (s[k] === "\u0060") {
      const end = s.indexOf("\u0060", k + 1);
      if (end === -1) { out += s.slice(k); break; }
      k = end + 1;
    } else { out += s[k]; k++; }
  }
  return out;
}

// 行级分类：一次扫描产出所有规则需要的豁免与结构标记
// 基础豁免 exempt 与 v1 语义一致：frontmatter、代码块、SVG、<Fig/caption=/Analogy 属性行
function scanLines(lines) {
  const n = lines.length;
  const exempt = new Array(n).fill(false);
  const inCode = new Array(n).fill(false);
  const inSvg = new Array(n).fill(false);
  const isHeading = new Array(n).fill(false);
  const isH1 = new Array(n).fill(false);
  const isTable = new Array(n).fill(false);
  const isList = new Array(n).fill(false);
  const isQuote = new Array(n).fill(false);
  const isTagLine = new Array(n).fill(false);
  const isBlank = new Array(n).fill(false);
  let code = false, svg = false;
  if (lines[0] && lines[0].trim() === "---") {
    for (let i = 1; i < lines.length; i++) { exempt[i] = true; if (lines[i].trim() === "---") break; }
  }
  lines.forEach((ln, i) => {
    const t = ln.trim();
    if (t === "") isBlank[i] = true;
    if (FENCE_RE.test(ln)) { code = !code; exempt[i] = true; inCode[i] = true; return; }
    if (code) { exempt[i] = true; inCode[i] = true; return; }
    if (!svg && ln.includes("<svg")) svg = true;
    if (svg) { exempt[i] = true; inSvg[i] = true; if (ln.includes("</svg>")) svg = false; return; }
    if (/^#{1,6}\s/.test(t)) isHeading[i] = true;
    if (/^#\s/.test(t)) isH1[i] = true;
    if (/^\s*\|/.test(ln)) isTable[i] = true;
    if (/^\s*(?:[-*+]|\d+\.)\s/.test(ln)) isList[i] = true;
    if (/^\s*>/.test(ln)) isQuote[i] = true;
    if (/^\s*</.test(ln)) isTagLine[i] = true;
    if (/<Fig\b|caption=|<Analogy\b/.test(ln)) exempt[i] = true;
  });
  return { exempt, inCode, inSvg, isHeading, isH1, isTable, isList, isQuote, isTagLine, isBlank };
}

const norm = (s) => s.replace(/[*\u0060\s「」『』"'（）：:]/g, "");

function analyzePage(file) {
  const rel = path.relative(ROOT, file);
  const lines = fs.readFileSync(file, "utf8").split("\n");
  const F = scanLines(lines);
  const { exempt, inCode, inSvg, isHeading, isH1, isTable, isList, isQuote, isTagLine, isBlank } = F;
  const problems = [];
  const add = (level, line, msg) => problems.push({ level, line, msg });

  // ---- P1（含广义变体）/ P2 / P4 逐行计数 ----
  let p1 = 0, p2 = 0, p4 = 0;
  const p1Lines = [], p2Lines = [], p4Lines = [];
  lines.forEach((ln, i) => {
    if (exempt[i]) return;
    const hits = [...ln.matchAll(P1_RE)];
    if (hits.length) { p1 += hits.length; p1Lines.push(i + 1); }
    if (/——(这就是|所以|也就是)/.test(ln)) { p2++; p2Lines.push(i + 1); }
    // 收尾定义：粗体段到行尾（或其后只剩标点），非行中强调
    if (/\*\*[^*\n]{1,14}。\*\*\s*$/.test(ln) && !/^(\s*([-*+]|\d+\.)\s|\||(\*\*)?(判据：|要点：|注意：|第\s*\d+\s*步|[①-⑩]))/.test(ln.trim())) {
      p4++; p4Lines.push(i + 1);
    }
  });
  if (p1 > LIMITS.P1) add("warn", p1Lines[0], "P1 否定式排比及广义变体 " + p1 + " 处 > " + LIMITS.P1 + "（L" + p1Lines.join(",L") + "）");
  if (p2 > LIMITS.P2) add("warn", p2Lines[0], "P2 揭示破折号 " + p2 + " 处 > " + LIMITS.P2 + "（L" + p2Lines.join(",L") + "）");
  if (p4 > LIMITS.P4) add("warn", p4Lines[0], "P4 粗体短断言收尾 " + p4 + " 处 > " + LIMITS.P4 + "（L" + p4Lines.join(",L") + "）");

  // ---- P3 三处全同：同句同时出现在 正文、自测、KeyPoint（规范禁三处全同；两处同句允许） ----
  const zoneOf = (i) => {
    for (let j = i; j >= 0; j--) {
      if (/^#{1,4}\s+/.test(lines[j])) {
        if (/自测|Quiz/.test(lines[j])) return "quiz";
        if (/KeyPoint|带走|记住/.test(lines[j])) return "kp";
        break;
      }
    }
    return "body";
  };
  const zones = { body: new Map(), quiz: new Map(), kp: new Map() };
  lines.forEach((ln, i) => {
    if (exempt[i]) return;
    const z = zoneOf(i);
    norm(ln).split(/[。！？]/).forEach(s => {
      if (s.length >= 12) { if (!zones[z].has(s)) zones[z].set(s, i + 1); }
    });
  });
  for (const [st, ln0] of zones.quiz) {
    if (zones.kp.has(st) && zones.body.has(st)) {
      add("warn", zones.kp.get(st), "P3 整句在正文/自测/KeyPoint 三处全同（首现 L" + zones.body.get(st) + "）");
      break;
    }
  }

  // ---- R9 非豁免区破折号总量（追加豁免 H1 标题行） ----
  let r9 = 0;
  const r9Lines = [];
  lines.forEach((ln, i) => {
    if (exempt[i] || isH1[i]) return;
    const c = (ln.match(/——/g) || []).length;
    if (c) { r9 += c; r9Lines.push(i + 1); }
  });
  if (r9 > LIMITS.R9_dash) add("warn", r9Lines[0], "R9 非豁免破折号 " + r9 + " 处 > " + LIMITS.R9_dash + "/页（L" + r9Lines.join(",L") + "）");

  // ---- R10 单行加粗轰炸（额外豁免表格行） ----
  const r10Lines = [];
  lines.forEach((ln, i) => {
    if (exempt[i] || isTable[i]) return;
    const c = [...ln.matchAll(/\*\*[^*\n]+\*\*/g)].length;
    if (c >= LIMITS.R10_boldPerLine) r10Lines.push(i + 1);
  });
  if (r10Lines.length) add("warn", r10Lines[0], "R10 单行加粗轰炸 " + r10Lines.length + " 行各 ≥ " + LIMITS.R10_boldPerLine + " 处加粗（L" + r10Lines.join(",L") + "）");

  // ---- R11 全页加粗密度（豁免表格首列、列表起始加粗；密度分母 = 非豁免行去空白/加粗号的字符数） ----
  let r11 = 0, effChars = 0;
  lines.forEach((ln, i) => {
    if (exempt[i]) return;
    effChars += ln.replace(/[*\u0060\s]/g, "").length;
    const bolds = [...ln.matchAll(/\*\*[^*\n]+\*\*/g)];
    if (!bolds.length) return;
    const pipes = [];
    for (let k = 0; k < ln.length; k++) if (ln[k] === "|") pipes.push(k);
    let skipFirstBold = /^\s*(?:[-*+]|\d+\.)\s+\*\*/.test(ln);
    for (const m of bolds) {
      if (skipFirstBold) { skipFirstBold = false; continue; }
      if (isTable[i] && pipes.length >= 2 && m.index < pipes[1]) continue;
      r11++;
    }
  });
  const r11Density = effChars > 0 ? (r11 * 1000) / effChars : 0;
  if ((r11Density > LIMITS.R11_density && r11 > LIMITS.R11_total) || r11 > LIMITS.R11_totalHard) {
    add("warn", 1, "R11 全页加粗 " + r11 + " 处 / " + (effChars / 1000).toFixed(1) + " 千有效字 ≈ " + r11Density.toFixed(1) + " 处/千字（阈值：>8/千字且>55 处，或总数>80）");
  }

  // ---- R12 单段信息墙（豁免表格/HTML 标签/引用/列表/标题/纯英文占比>55% 的外文引文） ----
  lines.forEach((ln, i) => {
    if (exempt[i] || isBlank[i] || isTable[i] || isTagLine[i] || isQuote[i] || isList[i] || isHeading[i]) return;
    const nonspace = ln.replace(/\s/g, "");
    const letters = (nonspace.match(/[A-Za-z]/g) || []).length;
    if (nonspace.length > 0 && letters / nonspace.length > 0.55) return;
    const net = nonspace.replace(/[*_>#\u0060]/g, "").length;
    if (net >= LIMITS.R12_chars) add("warn", i + 1, "R12 单段信息墙 " + net + " 字 ≥ " + LIMITS.R12_chars + "，按单一意群拆成 2–3 短段或转要点列表");
  });

  // ---- R13 连续高密块：连续 ≥4 个自然段每段 ≥150 字（空行分段不打断，结构行打断） ----
  {
    let para = [];
    let run = 0, runStart = 0, runEnd = 0;
    const endPara = () => {
      if (!para.length) return;
      const net = para.map(p => p.text).join("").replace(/[*_\u0060>#\s|]/g, "").length;
      if (net >= LIMITS.R13_chars) {
        if (run === 0) runStart = para[0].line;
        run++; runEnd = para[para.length - 1].line;
        if (run === LIMITS.R13_paras) add("warn", runStart, "R13 连续高密块 L" + runStart + "-L" + runEnd + "（连续 " + run + " 段每段 ≥ " + LIMITS.R13_chars + " 字），插入小标题/列表/例子作呼吸点");
      } else {
        run = 0;
      }
      para = [];
    };
    const isBreak = (i) => isHeading[i] || isList[i] || isTable[i] || isQuote[i] || isTagLine[i] || exempt[i] || /^\s*!\[/.test(lines[i]);
    for (let i = 0; i < lines.length; i++) {
      if (isBlank[i]) { endPara(); continue; }
      if (isBreak(i)) { endPara(); run = 0; continue; }
      para.push({ line: i + 1, text: lines[i] });
    }
    endPara();
  }

  // ---- R15 「一句话：」总结腔（白名单：紧跟「原理/解释」不误伤） ----
  const r15Lines = [];
  lines.forEach((ln, i) => {
    if (exempt[i]) return;
    const t = ln.replace(/\*/g, "");
    for (const m of t.matchAll(/一句话[：:]/g)) {
      const before = m.index > 0 ? t[m.index - 1] : "";
      if (/[读说写收给看听学问记留送拿提讲]/.test(before)) continue;
      const after = t.slice(m.index + m[0].length, m.index + m[0].length + 2);
      if (after.startsWith("原理") || after.startsWith("解释")) continue;
      r15Lines.push(i + 1);
    }
  });
  if (r15Lines.length > LIMITS.R15_page) add("warn", r15Lines[0], "R15 「一句话：」总结腔本页 " + r15Lines.length + " 处 > " + LIMITS.R15_page + "（L" + r15Lines.join(",L") + "）");

  // ---- K1 <Analogy> 覆盖与属性硬检（跳过行内代码引用与代码块示例） ----
  let analogyCount = 0;
  lines.forEach((ln, i) => {
    if (inCode[i]) return;
    const bare = stripInlineCode(ln);
    if (!/<Analogy\b/.test(bare)) return;
    analogyCount++;
    const issues = [];
    if (/<Analogy[^>]*\btitle\s*=/.test(bare)) issues.push("含 title=（Analogy.vue 只认 scene/limit，title 会静默丢失）");
    const scene = bare.match(/\bscene\s*=\s*"([^"]*)"/);
    const limit = bare.match(/\blimit\s*=\s*"([^"]*)"/);
    if (!scene || !scene[1].trim()) issues.push("缺非空 scene=");
    if (!limit || !limit[1].trim()) issues.push("缺非空 limit=");
    if (issues.length) add("warn", i + 1, "K1 <Analogy> 属性问题：" + issues.join("；"));
  });
  const noCoverageNeeded = rel === "docs/index.md" || rel === "docs/学习路线.md" || rel.startsWith("docs/99-附录/");
  if (!noCoverageNeeded && analogyCount === 0) {
    add("warn", 1, "K1 正文页缺 <Analogy> 生活类比组件（规范：每篇正文必须恰有 1 个规范 <Analogy scene limit>）");
  }

  // ---- K2 类比段术语/公式/映射表预警（## …生活类比 至下一个 ##；排除 Fig/svg/caption/Analogy 属性行与代码） ----
  {
    const start = lines.findIndex(ln => /^##\s+.*生活类比/.test(ln));
    if (start >= 0) {
      let end = lines.length;
      for (let j = start + 1; j < lines.length; j++) { if (/^##\s/.test(lines[j])) { end = j; break; } }
      const tblBlocks = [], terms = [];
      let curTbl = null;
      const flushTbl = () => { if (curTbl) { tblBlocks.push(curTbl); curTbl = null; } };
      for (let j = start + 1; j < end; j++) {
        if (exempt[j] || inCode[j] || inSvg[j]) { flushTbl(); continue; }
        const ln = lines[j];
        if (/^\s*\|/.test(ln)) {
          if (!curTbl) curTbl = { lines: [], header: ln, hasTerm: false };
          curTbl.lines.push(j + 1);
          if ([...ln.matchAll(K2_TERMS)].length) curTbl.hasTerm = true;
          continue;
        }
        flushTbl();
        const hit = [...ln.matchAll(K2_TERMS)].map(m => m[0]);
        if (hit.length) terms.push({ line: j + 1, hit: [...new Set(hit)] });
      }
      flushTbl();
      for (const tb of tblBlocks) {
        if (/术语|符号|公式|英文|代码|专业|概念|对应|名称|含义|简称/.test(tb.header) || tb.hasTerm) {
          add("warn", tb.lines[0], "K2 类比段出现术语映射表（L" + tb.lines.join(",L") + "），迁移到「正式解释」开头");
        }
      }
      if (terms.length) {
        const vocab = [...new Set(terms.flatMap(t => t.hit))].slice(0, 8).join("/");
        add("warn", terms[0].line, "K2 类比段含硬核术语/公式 " + terms.length + " 行（L" + terms.map(t => t.line).join(",L") + "；词：" + vocab + "）");
      }
    }
  }

  // ---- K3 长代码块导读预警（>40 行代码块，回看前 6 个非空非 HTML 结束标签行，白话导读 <25 字即警） ----
  {
    const fences = [];
    lines.forEach((ln, i) => { if (FENCE_RE.test(ln)) fences.push(i); });
    for (let k = 0; k + 1 < fences.length; k += 2) {
      const open = fences[k], close = fences[k + 1];
      const codeLines = close - open - 1;
      if (codeLines <= LIMITS.K3_lines) continue;
      let prose = 0;
      let seen = 0;
      for (let j = open - 1; j >= 0 && seen < 6; j--) {
        const t = lines[j].trim();
        if (t === "") continue;
        if (/^#{1,6}\s/.test(t) || /^<\//.test(t) || FENCE_RE.test(lines[j])) break;
        if (/^</.test(t) || exempt[j]) continue;
        seen++;
        prose += t.replace(/[*_>#|\s\u0060]/g, "").length;
      }
      if (prose < LIMITS.K3_intro) add("warn", open + 1, "K3 长代码块 " + codeLines + " 行，块前白话导读仅 " + prose + " 字 < " + LIMITS.K3_intro + "（需 2–4 行：干哪几步/重点盯哪两行）");
    }
  }

  // ---- G1 内部代号：裸 luna/sol（前面不是 -）+ 非公开别名 ----
  const g1Bare = [], g1AliasLines = [];
  lines.forEach((ln, i) => {
    if (exempt[i]) return;
    for (const m of ln.matchAll(/(?<!-)\b(?:luna|sol)\b/g)) g1Bare.push({ line: i + 1, term: m[0] });
    if (/gpt-5\.6-(?:sol|luna)|gpt-6-luna/.test(ln)) g1AliasLines.push(i + 1);
  });
  if (g1Bare.length) add("warn", g1Bare[0].line, "G1 裸内部代号 luna/sol " + g1Bare.length + " 处（" + g1Bare.map(x => "L" + x.line + "(" + x.term + ")").join(" ") + "），清零或改公开名");
  if (g1AliasLines.length) add("warn", g1AliasLines[0], "G1 非公开别名 gpt-5.6-sol/luna、gpt-6-luna " + g1AliasLines.length + " 行（L" + g1AliasLines.join(",L") + "），须统一口径并加保质期注");

  // ---- G2 强修订腔 ----
  const g2 = [];
  lines.forEach((ln, i) => {
    if (exempt[i]) return;
    const m = ln.match(/上一版正文|本轮修改|这次修订|改稿/);
    if (m) g2.push({ line: i + 1, term: m[0] });
  });
  if (g2.length) add("warn", g2[0].line, "G2 强修订腔 " + g2.length + " 处（" + g2.map(x => "L" + x.line + "「" + x.term + "」").join(" ") + "），删编辑过程自白");

  // ---- G3a 同页 20 行内相邻重复贴同一张图（含 <Fig> 内 <img>，排除代码块/SVG） ----
  {
    const refs = [];
    lines.forEach((ln, i) => {
      if (inCode[i] || inSvg[i]) return;
      for (const m of ln.matchAll(/<img[^>]*?src="([^"]+)"/g)) refs.push({ src: m[1], line: i + 1 });
      for (const m of ln.matchAll(/!\[[^\]]*\]\((\/images\/[^)\s]+)\)/g)) refs.push({ src: m[1], line: i + 1 });
    });
    const bySrc = new Map();
    for (const r of refs) { if (!bySrc.has(r.src)) bySrc.set(r.src, []); bySrc.get(r.src).push(r.line); }
    for (const [src, ls] of bySrc) {
      for (let a = 1; a < ls.length; a++) {
        if (ls[a] - ls[a - 1] <= 20) { add("warn", ls[a - 1], "G3a 相邻 20 行内重复贴同图 " + src + "（L" + ls[a - 1] + "、L" + ls[a] + "），删重复项"); break; }
      }
    }
  }

  // ---- G3b 站内链接锚文页号与目标页号不一致（锚文以 3 位页号开头） ----
  lines.forEach((ln, i) => {
    if (exempt[i] || inCode[i]) return;
    for (const m of ln.matchAll(/\[([^\]]+)\]\((\/[^)\s]+)\)/g)) {
      const text = m[1].replace(/\*/g, "");
      const anchor = text.match(/^\s*[【\[(（]*\s*(\d{3})(?=[\s\]】)）·.。:：、]|$)/);
      const tm = m[2].match(/(\d{3})-[^/)]*$/);
      if (anchor && tm && anchor[1] !== tm[1]) add("warn", i + 1, "G3b 链接页号错引：锚文 " + anchor[1] + " → 目标 " + tm[1] + "（" + m[2] + "），核实后修正页号文本");
    }
  });

  // ---- 红线：box 闭合标签疑似未独立成行 ----
  lines.forEach((ln, i) => {
    if (exempt[i]) return;
    const t = ln.trim();
    if (t === "</div>") return;
    if (t.includes("</div>") && !/^<div\b/.test(t)) {
      add("error", i + 1, "box 闭合标签写在正文行尾，必须独立成行（仓内 2026-12-04 红线）");
    }
  });

  // ---- P6 收尾小节标题句式（本页命中集合，供相邻页比对） ----
  const p6 = new Set();
  lines.forEach((ln) => {
    const m = ln.match(/^#{2,4}\s+(.*)/);
    if (!m) return;
    for (const pat of ["这一页", "一句话记住", "本页带走", "带走这一章", "三句话"]) {
      if (m[1].includes(pat)) p6.add(pat);
    }
  });

  return { rel, lines, exempt, problems, p6, r15Count: r15Lines.length };
}

// 章号/页号过滤：按路径段前缀锚定（docs/07-* 或 */120-*），避免 107 误命中 07
const files = walk(DOCS).filter(f => !filter || f.split(path.sep).some(seg => seg.startsWith(filter + "-"))).sort();
let errors = 0, warns = 0;
const pageResults = [];
const RULE_ORDER = ["P1", "P2", "P3", "P4", "P5", "P6", "R9", "R10", "R11", "R12", "R13", "R15", "K1", "K2", "K3", "G1", "G2", "G3a", "G3b", "box"];
const tally = new Map();
function tallyRule(rule, key) {
  if (!tally.has(rule)) tally.set(rule, { n: 0, where: new Set() });
  const t = tally.get(rule);
  t.n++; if (key) t.where.add(key);
}

for (const file of files) {
  const r = analyzePage(file);
  pageResults.push(r);
  if (r.problems.length) {
    console.log("\n" + r.rel);
    for (const p of r.problems.sort((a, b) => a.line - b.line)) {
      console.log("  " + (p.level === "error" ? "✗" : "⚠") + " L" + p.line + ": " + p.msg);
      const m = p.msg.match(/^(?:P\d+|R\d+[ab]?|K\d+|G\d+[ab]?|box)/);
      tallyRule(m ? m[0] : "?", r.rel);
      if (p.level === "error") errors++; else warns++;
    }
  }
}

// P5 章级聚合 + P6 相邻页比对 + R15 章级聚合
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
      if (!p.exempt[i] && ln.includes(phrase)) hits.push(p.rel + ":L" + (i + 1));
    }));
    if (hits.length > LIMITS.P5_perChapter) {
      console.log("\n" + ch);
      console.log("  ⚠ P5 口头禅「" + phrase + "」" + hits.length + " 处 > " + LIMITS.P5_perChapter + "/章（" + hits.slice(0, 4).join(" ") + "…）");
      warns++; tallyRule("P5", ch);
    }
  }
  for (let i = 1; i < pages.length; i++) {
    const shared = [...pages[i - 1].p6].filter(x => pages[i].p6.has(x));
    if (shared.length) {
      console.log("\n" + ch);
      console.log("  ⚠ P6 相邻两页收尾标题同款：「" + shared.join("、") + "」（" + pages[i - 1].rel + " / " + pages[i].rel + "）");
      warns++; tallyRule("P6", ch);
    }
  }
  const r15sum = pages.reduce((s, p) => s + p.r15Count, 0);
  if (r15sum > LIMITS.R15_chapter) {
    const detail = pages.filter(p => p.r15Count > 0).map(p => p.rel + "(" + p.r15Count + ")").join(" ");
    console.log("\n" + ch);
    console.log("  ⚠ R15 「一句话：」本章 " + r15sum + " 处 > " + LIMITS.R15_chapter + "（" + detail + "）");
    warns++; tallyRule("R15", ch);
  }
}

if (tally.size) {
  console.log("\n规则命中基线：");
  const keys = [...tally.keys()].sort((a, b) => {
    const ia = RULE_ORDER.indexOf(a), ib = RULE_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
  for (const k of keys) {
    const t = tally.get(k);
    console.log("  " + k + ": " + t.n + " 条（涉及 " + t.where.size + " 个文件/章）");
  }
}

console.log(
  "\n风格检查 " + pageResults.length + " 个文件：" + errors + " 个错误，" + warns + " 个警告" +
    (errors === 0 && (!strict || warns === 0) ? " ✓ 通过" : "") +
    (errors === 0 && warns > 0 ? (strict ? "（--strict：警告视为失败）" : "（警告级，不阻断；改写目标为清零）") : "")
);
process.exit(errors || (strict && warns) ? 1 : 0);
