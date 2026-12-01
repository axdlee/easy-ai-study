#!/usr/bin/env node
/**
 * 插画生成流水线
 *
 * 用法：
 *   node scripts/gen-images.mjs --list               列出所有图的任务与状态
 *   node scripts/gen-images.mjs --only 030-f1        只生成指定图
 *   node scripts/gen-images.mjs --only 030-f1,030-f2 生成多张
 *   node scripts/gen-images.mjs --chapter 030        生成某章全部未完成的图
 *   node scripts/gen-images.mjs --all --dry          干跑，看会做什么
 *   node scripts/gen-images.mjs --only 030-f1 --force 强制重生成
 *
 * 设计要点：
 * 1. 图清单写在 scripts/images.manifest.json，一图一条，含 prompt 与画布比例
 * 2. 生成后自动转 webp（q=88）落到 docs/public/images/<chapter>/<id>.webp
 * 3. 单图成本最高约 0.15 元，流水线必须先 --dry 看清再批量跑
 * 4. 已存在的图默认跳过，避免重复花钱；--force 才覆盖
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = path.join(ROOT, 'scripts/images.manifest.json');
const OUT_DIR = path.join(ROOT, 'docs/public/images');

// ---------- 读配置 ----------
function readEnvFromZshrc() {
  const zshrc = path.join(os.homedir(), '.zshrc');
  const txt = fs.readFileSync(zshrc, 'utf8');
  const grab = (k) => {
    const m = txt.match(new RegExp(`export ${k}="?([^"\\n]+)"?`));
    return m ? m[1] : null;
  };
  return {
    base: (process.env.OPENAI_BASE_URL || grab('OPENAI_BASE_URL') || '').replace(/\/$/, ''),
    key: process.env.OPENAI_API_KEY || grab('OPENAI_API_KEY'),
  };
}

// ---------- 提示词包装 ----------
// 两套视觉规范。选哪套看这张图要表达什么，不看个人喜好：
//   handdrawn —— 有小人、有手势、有情绪、讲"发生了什么"。场景图、流程图、类比图用这套
//   flat      —— 只有方块和箭头、一个字符都不能错。精确对照图用这套（多数情况不如手写 SVG）
const STYLES = {
  handdrawn: {
    style: `Hand-drawn flat illustration style for a friendly Chinese programming tutorial book. Soft warm pastel colors, rounded organic shapes, thick warm gray outlines, subtle paper grain texture. A cute simple cartoon character drawn with two dot eyes and thin stick limbs, expressive and a little funny. Warm cream background (#fdf8f0). The look of a hand-drawn explainer diagram in a well-made textbook.`,
    rules: `Typography rules: Chinese text must be written correctly, character by character, no invented, wrong or garbled characters. Bold rounded sans-serif, large enough to read easily. Do not add any text that is not explicitly listed in the layout description below. Do not add watermarks, logos, signatures, page numbers or decorative English words.`,
  },
  flat: {
    style: `Flat vector illustration style for a technical tutorial book. Clean geometric shapes, no gradients, no drop shadows, generous white space. Color palette strictly limited to: soft blue #dbeafe, orange #fed7aa, green #bbf7d0, gray #e5e7eb, with dark gray #1f2937 for lines and text.`,
    rules: `Typography rules: All Chinese text must be written correctly, character by character, with no invented or wrong characters. Use a bold clean sans-serif font. Keep text large enough to read, minimum 28px equivalent. Do not add any text that is not explicitly listed in the layout description below. Do not add watermarks, logos, signatures, or decorative English words.`,
  },
};

function buildPrompt(spec) {
  const preset = STYLES[spec.style || 'handdrawn'];
  return `${preset.style}

Canvas orientation: ${spec.canvas}

${rulesFor(spec)}

${preset.rules}`;
}

function rulesFor(spec) {
  const lang = spec.text === 'zh'
    ? 'All labels must be in Simplified Chinese.'
    : spec.text === 'en'
      ? 'All labels must be in English.'
      : 'Labels use the language specified for each item.';
  return `${lang}\n\n${spec.prompt}`;
}

// ---------- API ----------
async function generate(spec, cfg) {
  const body = {
    model: spec.model || 'gpt-image-2.6-flare',
    prompt: buildPrompt(spec),
    n: 1,
    size: '1536x1024', // 中转忽略此参数，画布由 prompt 中的 canvas 描述决定
  };
  const res = await fetch(`${cfg.base}/images/generations`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const json = await res.json();
  const item = json.data?.[0];
  if (item?.b64_json) return Buffer.from(item.b64_json, 'base64');
  if (item?.url) {
    const r = await fetch(item.url);
    return Buffer.from(await r.arrayBuffer());
  }
  throw new Error('响应里既没有 b64_json 也没有 url');
}

// ---------- 落盘 ----------
function save(buf, outPath) {
  const tmpPng = `${outPath}.tmp.png`;
  const smallPng = `${outPath}.small.png`;
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(tmpPng, buf);

  // 限制最长边 1600（等比缩放），控制仓库体积。sips 是 macOS 自带。
  let input = tmpPng;
  try {
    execFileSync('sips', ['-Z', '1600', tmpPng, '--out', smallPng], { stdio: 'pipe' });
    input = smallPng;
  } catch {
    /* 没有 sips 就用原图 */
  }

  try {
    execFileSync('cwebp', ['-q', '88', input, '-o', outPath], { stdio: 'pipe' });
    fs.rmSync(tmpPng, { force: true });
    fs.rmSync(smallPng, { force: true });
  } catch {
    // cwebp 不可用时退化为保留 png
    const pngOut = outPath.replace(/\.webp$/, '.png');
    fs.renameSync(input, pngOut);
    return pngOut;
  }
  return outPath;
}

// ---------- 主流程 ----------
const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const val = (n) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : null;
};

const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
const all = manifest.images || [];

let targets = all;
if (val('only')) {
  const ids = val('only').split(',').map((s) => s.trim());
  targets = all.filter((i) => ids.includes(i.id));
  const missing = ids.filter((id) => !all.some((i) => i.id === id));
  if (missing.length) {
    console.error(`清单里没有这些 id：${missing.join(', ')}`);
    process.exit(1);
  }
} else if (val('chapter')) {
  targets = all.filter((i) => i.id.startsWith(val('chapter')));
}

const dry = flag('dry');
const force = flag('force');

if (flag('list')) {
  console.log(`共 ${all.length} 张图\n`);
  for (const i of all) {
    const p = path.join(OUT_DIR, i.id.split('-')[0], `${i.id}.webp`);
    const exists = fs.existsSync(p) ? '✓ 已有' : '□ 待生成';
    console.log(`${exists}  ${i.id.padEnd(14)} ${i.title || ''}`);
  }
  process.exit(0);
}

if (!targets.length) {
  console.error('没有匹配到任何图。用 --list 查看清单。');
  process.exit(1);
}

console.log(`本次目标 ${targets.length} 张${dry ? '（干跑）' : ''}\n`);

const cfg = readEnvFromZshrc();
if (!dry && (!cfg.base || !cfg.key)) {
  console.error('缺少 OPENAI_BASE_URL / OPENAI_API_KEY');
  process.exit(1);
}

let ok = 0,
  skip = 0,
  fail = 0;
for (const spec of targets) {
  const chapter = spec.id.split('-')[0];
  let outPath = path.join(OUT_DIR, chapter, `${spec.id}.webp`);
  if (fs.existsSync(outPath) && !force) {
    console.log(`跳过  ${spec.id}  （已存在，--force 覆盖）`);
    skip++;
    continue;
  }
  if (dry) {
    console.log(`[干跑] ${spec.id}  canvas=${spec.canvas}`);
    console.log(`       prompt 长度 ${buildPrompt(spec).length} 字符`);
    continue;
  }
  process.stdout.write(`生成  ${spec.id} ... `);
  const t0 = Date.now();
  try {
    const buf = await generate(spec, cfg);
    const saved = save(buf, outPath);
    const kb = Math.round(fs.statSync(saved).size / 1024);
    console.log(`完成 ${((Date.now() - t0) / 1000).toFixed(1)}s ${kb}KB -> ${path.relative(ROOT, saved)}`);
    ok++;
  } catch (e) {
    console.log(`失败：${e.message}`);
    fail++;
  }
}

console.log(`\n成功 ${ok} / 跳过 ${skip} / 失败 ${fail}`);
if (fail) process.exit(1);
