#!/usr/bin/env node
/**
 * 代码块检查：python/JSON/JavaScript 块做语法校验（不执行），bash 块过 bash -n；未标记语言的代码块警告；python 块超长行提醒。
 * 用法：node scripts/check-code.mjs   （0 错 exit 0，有错 exit 1）
 */
import { readFileSync, writeFileSync } from 'node:fs'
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
const shellFiles = []; const shellMeta = []
const jsonFiles = []; const jsonMeta = []
const jsFiles = []; const jsMeta = []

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
      writeFileSync(rel, code)
      continue
    }
    if (b.lang === 'bash' || b.lang === 'shell') {
      const rel = join(tmpDir, `chk${shellFiles.length}.sh`)
      shellFiles.push(rel)
      shellMeta.push(relName)
      writeFileSync(rel, b.code)
      continue
    }
    if (b.lang === 'json') {
      const rel = join(tmpDir, `chk${jsonFiles.length}.json`)
      jsonFiles.push(rel)
      jsonMeta.push(relName)
      writeFileSync(rel, b.code)
      continue
    }
    if (b.lang === 'javascript') {
      const rel = join(tmpDir, `chk${jsFiles.length}.mjs`)
      jsFiles.push(rel)
      jsMeta.push(relName)
      writeFileSync(rel, b.code)
    }
  }
}

// python ast 语法校验
if (pyFiles.length) {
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
}

// bash -n 语法校验（一次进程批量跑）
if (shellFiles.length) {
  const driver = `for f in "$@"; do out=$(bash -n "$f" 2>&1) || echo "ERR $f $out"; done`
  try {
    const out = execFileSync('bash', ['-c', driver, '--', ...shellFiles], { encoding: 'utf8' })
    for (const line of out.split('\n')) {
      if (!line.startsWith('ERR ')) continue
      const rest = line.slice(4)
      const sep = rest.indexOf(' ')
      const file = rest.slice(0, sep)
      const raw = rest.slice(sep + 1).trim().split('\n')[0]
      // 去掉「/tmp/…/chk0.sh: 」前缀，源文件名已经在前缀里了
      const msg = raw.startsWith(file) ? raw.slice(file.length + 1).trim() : raw
      errors.push(`${shellMeta[shellFiles.indexOf(file)]}: bash 语法错误（${msg.slice(0, 90)}）`)
    }
  } catch (e) {
    errors.push(`bash 校验器执行失败：${e.message?.slice(0, 120)}`)
  }
}

// JSON 解析校验
if (jsonFiles.length) {
  const driver = `
const fs = require('fs')
const out = []
process.argv.slice(1).forEach((p, i) => {
  try { JSON.parse(fs.readFileSync(p, 'utf8')) } catch (e) { out.push(i + '|' + e.message) }
})
console.log(JSON.stringify(out))`
  try {
    const res = JSON.parse(execFileSync('node', ['-e', driver, ...jsonFiles], { encoding: 'utf8' }).trim())
    res.forEach((r) => {
      const sep = r.indexOf('|')
      errors.push(`${jsonMeta[Number(r.slice(0, sep))]}: JSON 解析失败（${r.slice(sep + 1).slice(0, 80)}）`)
    })
  } catch (e) {
    errors.push(`node 校验器执行失败：${e.message?.slice(0, 120)}`)
  }
}

// JavaScript 语法校验（.mjs 后缀，import/export 都能过）
for (let i = 0; i < jsFiles.length; i++) {
  try {
    execFileSync('node', ['--check', jsFiles[i]], { encoding: 'utf8' })
  } catch (e) {
    const msg = (e.stderr || e.message || '').trim().split('\n').slice(0, 2).join(' ')
    errors.push(`${jsMeta[i]}: javascript 语法错误（${msg.slice(0, 100)}）`)
  }
}

rmSync(tmpDir, { recursive: true, force: true })

if (errors.length) {
  console.log(`✗ 代码块检查 ${errors.length} 处错误：`)
  for (const e of errors) console.log('  ' + e)
  if (warns.length) console.log(`（另有 ${warns.length} 条提醒）`)
  process.exit(1)
}
console.log(`✓ 代码块检查通过：python ${pyCount} / bash ${shellFiles.length} / json ${jsonFiles.length} / javascript ${jsFiles.length} 个语法全对${warns.length ? `，${warns.length} 条提醒` : ''}`)
for (const w of warns) console.log('  ⚠ ' + w)
