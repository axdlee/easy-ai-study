#!/usr/bin/env node
/**
 * 全站内链检查：扫描 docs 下所有 md 的站内链接，对照 config.mts 注册的路由验证目标存在，锚点对照目标页标题。
 * 用法：node scripts/check-links.mjs   （0 错输出 ✓，否则列出全部坏链 exit 1）
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DOCS = join(ROOT, 'docs')

// ---------- 收集 md 文件，建立 路由 -> 文件 映射 ----------
function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    if (statSync(p).isDirectory()) return n === 'node_modules' || n === '.vitepress' ? [] : walk(p)
    return n.endsWith('.md') ? [p] : []
  })
}
const files = walk(DOCS)
const routeToFile = new Map()
for (const f of files) {
  const rel = f.slice(DOCS.length) // /08-附录/080-名词对照表.md
  routeToFile.set(rel.replace(/\.md$/, ''), f)
}
// config.mts 里注册的 link 路由（有 link 的页面即使无 md 文件也视为合法目标，缺文件单独报）
const configSrc = readFileSync(join(DOCS, '.vitepress/config.mts'), 'utf8')
const configLinks = [...configSrc.matchAll(/link:\s*'([^']+)'/g)].map((m) => m[1]).filter((l) => l.startsWith('/'))

// ---------- 标题 slug 集合（VitePress 默认规则：小写、空白转-、去标点） ----------
function headingSlugs(md) {
  return [...md.matchAll(/^(#{2,4})\s+(.+)$/gm)].map((m) => {
    let t = m[2].trim()
    t = t.replace(/^(\p{Emoji_Presentation}\uFE0F?|\p{Emoji}\uFE0F?)\s*/u, '') // 去表情前缀
    return t.toLowerCase().replace(/\s+/g, '-').replace(/[。：、，？！「」（）·]/g, '')
  })
}

// ---------- 1.5 侧边栏完整性：config.mts 里每个 p('目录','编号','标题') 都应有对应 md ----------
const sidebarMissing = []
for (const m of configSrc.matchAll(/p\('([^']+)',\s*'(\d+)',\s*'([^']+)'\)/g)) {
  const [, dir, no, title] = m
  const dirPath = join(DOCS, dir)
  if (!statSync(dirPath, { throwIfNoEntry: false })) {
    sidebarMissing.push(`${dir}/${no}-${title}（整个目录不存在）`)
    continue
  }
  // 必须按「编号-标题.md」全名比对，不能只比编号前缀。
  // p() 的第三个参数同时拼 URL，写成 p('xx','010','别名') 时文件在、
  // 编号也对，但线上路径是 010-别名.html，访问必然 404——前缀匹配查不出来。
  if (!readdirSync(dirPath).includes(`${no}-${title}.md`)) {
    sidebarMissing.push(`${dir}/${no}-${title}.md`)
  }
}

// ---------- 扫描链接 ----------
const errors = []
if (sidebarMissing.length) {
  errors.push(...sidebarMissing.map((s) => `侧边栏声明了但文件不存在：${s}`))
}
const linkRe = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g
for (const f of files) {
  const relName = f.replace(ROOT + '/', '')
  const src = readFileSync(f, 'utf8')
  // 跳过代码块内的 markdown 链接示例
  const noCode = src.replace(/```[\s\S]*?```/g, (m) => m.replace(/\[([^\]]*)\]\(([^)]*)\)/g, '[$1](escaped)'))
  for (const m of noCode.matchAll(linkRe)) {
    const raw = m[1]
    if (/^(https?:|mailto:|#)/.test(raw) && !raw.startsWith('#')) continue
    if (raw.startsWith('http')) continue
    if (raw === 'escaped') continue // 代码块内的示例链接，不是真链接
    let page = raw, anchor = ''
    const hashIdx = raw.indexOf('#')
    if (hashIdx >= 0) {
      anchor = raw.slice(hashIdx + 1)
      page = raw.slice(0, hashIdx)
    }
    if (page === '' ) {
      // 纯锚点，验证本页标题
      if (anchor && !headingSlugs(src).includes(anchor.toLowerCase()))
        errors.push(`${relName}: 本页锚点 #${anchor} 不存在`)
      continue
    }
    // 相对路径转路由
    let route = page.startsWith('/') ? page : join(dirname(f), page).replace(/\.md$/, '').slice(DOCS.length)
    route = route.replace(/\/index$/, '/')
    // 静态资源：对照 docs/public 下文件存在性
    if (route.startsWith('/images/')) {
      const asset = join(DOCS, 'public', route)
      if (!statSync(join(DOCS, 'public', route.slice(0, route.lastIndexOf('/'))), { throwIfNoEntry: false })) {
        errors.push(`${relName}: 资源目录不存在 ${raw}`)
      } else if (!readdirSync(join(DOCS, 'public', route.slice(0, route.lastIndexOf('/')))).includes(route.slice(route.lastIndexOf('/') + 1))) {
        errors.push(`${relName}: 图片文件不存在 ${raw}`)
      }
      continue
    }
    // 根链接（首页）合法
    if (route === '/' || route === '') continue
    const target = routeToFile.get(route)
    if (!target) {
      // config 注册但文件缺失?
      const registered = configLinks.some((l) => l === route || l.replace(/\/index$/, '/') === route)
      errors.push(`${relName}: 坏链 ${raw} → ${route}${registered ? '（config 已注册但 md 文件缺失）' : ''}`)
      continue
    }
    if (anchor) {
      const slugs = headingSlugs(readFileSync(target, 'utf8'))
      if (!slugs.includes(anchor.toLowerCase())) errors.push(`${relName}: ${raw} 目标页无锚点 #${anchor}`)
    }
  }
}

if (errors.length) {
  console.log(`✗ 内链检查 ${errors.length} 处问题：`)
  for (const e of errors) console.log('  ' + e)
  process.exit(1)
}
console.log(`✓ 内链检查通过：${files.length} 个文件，${configLinks.length} 条 config 路由`)
