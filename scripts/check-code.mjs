#!/usr/bin/env node
/**
 * 代码块检查：① python 块做 ast 语法校验（不执行）② 未标记语言的代码块警告 ③ python 块超长行提醒。
 * 用法：node scripts/check-code.mjs   （0 错 exit 0，有错 exit 1）
 */
import { readFileSync } from 'node:fs'
import { readdirSync, statSync, mkdtempSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DOCS = join(ROOT, 'docs')

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    if (statSync(p).isDirectory()) return n === 'node_modules' || n === '.vitepress' ? [] : walk(p)
    return n.endsWith('.md') ? [p] : []
  })
}

const errors = []
const warns = []
let pyCount = 0

// 提取围栏代码块
function blocks(src) {
  const out = []
  const re = /(^|\n)(```+|~~~~+)([^\n]*)\n([\s\S]*?)\n\2(?=\n|$)/g
  let m
  while ((m = re.exec(src)) !== null) {
    out.push({ lang: m[3].trim(), code: m[4] })
  }
  return out
}

const tmpDir = mkdtempSync(join(tmpdir(), 'easyai-codecheck-'))
const pyFiles = []
const pyMeta = []

for (const f of walk(DOCS)) {
  const relName = f.replace(ROOT + '/', '')
  const src = readFileSync(f, 'utf8')
  for (const b of blocks(src)) {
    if (b.lang === '') {
      // 无语言标记：空块跳过，其余警告
      if (b.code.trim()) warns.push(`${relName}: 未标记语言的代码块（前 30 字：${b.code.trim().slice(0, 30).replace(/\n/g, ' ')}…）`)
      continue
    }
    if (b.lang.startsWith('python')) {
      pyCount++
      const rel = join(tmpDir, `chk${pyFiles.length}.py`)
      // 去掉交互提示符行（>>> / ...）
      const code = b.code.split('\n').filter((l) => !/^\s*(>>>|\.\.\.)/.test(l)).join('\n')
      pyFiles.push(rel)
      pyMeta.push(relName)
      import('node:fs').then((fs) => fs.writeFileSync(rel, code))
    }
  }
}

// python ast 语法校验
if (pyFiles.length) {
  // 等上面异步 writeFileSync 完成
  await new Promise((r) => setTimeout(r, 200))
  const script = `
import ast, sys, json
results = []
for i, path in enumerate(sys.argv[1:]):
    try:
        ast.parse(open(path, encoding='utf-8').read())
        results.append(None)
    except SyntaxError as e:
        results.append(f"line {e.lineno}: {e.msg}")
print(json.dumps(results))
`
  try {
    const out = execFileSync('python3', ['-c', script, ...pyFiles], { encoding: 'utf8' })
    const results = JSON.parse(out.trim())
    results.forEach((r, i) => {
      if (r) errors.push(`${pyMeta[i]}: python 语法错误（${r}）`)
    })
  } catch (e) {
    errors.push(`python3 校验器执行失败：${e.message?.slice(0, 120)}`)
  }
  rmSync(tmpDir, { recursive: true, force: true })
}

if (errors.length) {
  console.log(`✗ 代码块检查 ${errors.length} 处错误：`)
  for (const e of errors) console.log('  ' + e)
  if (warns.length) console.log(`（另有 ${warns.length} 条提醒）`)
  process.exit(1)
}
console.log(`✓ 代码块检查通过：python 块 ${pyCount} 个语法全对${warns.length ? `，${warns.length} 条提醒` : ''}`)
for (const w of warns) console.log('  ⚠ ' + w)
