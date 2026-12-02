/**
 * Markdown 渲染增强插件
 *
 * VitePress 默认的 Markdown 输出对教程类内容不够用，这里补上：
 *   1. 表格自动包一层可横向滚动的容器（窄屏才不会撑破页面）
 *   2. 表格第一列/表头语义化，便于 CSS 做粘性表头
 *   3. 外链自动加 target=_blank + rel
 *   4. 中文语境下的 **加粗** 修复（见 fixCjkEmphasis 的注释）
 *
 * 注意：这里只碰 renderer + 一条 core 规则，不改 tokenizer，避免和 VitePress 内置规则打架。
 */

import type MarkdownIt from 'markdown-it'
import { BASE } from '../site'

/**
 * 给手写 HTML 里的站内链接补 base 前缀
 *
 * 为什么需要：Markdown 语法 `[x](/path)` 由 VitePress 自己处理，会自动带 base；
 * 但教程里为了给首页卡片、正文跳转加上 class，大量用了手写 `<a href="/path">`。
 * 这类 HTML 会原样输出，base 不会自动加，线上就是 404——首页 11 个链接全中招。
 *
 * 规则：只改 href，且只改以单个 `/` 开头的站内路径。
 * 不碰 src——图片等静态资源由 VitePress 的模板编译 + Vite 资源管道处理，
 * 在这里提前拼 base 反而会让 Rollup 找不到文件（build 直接失败）。
 * 已经带了 base 的跳过；外链、锚点、相对路径一律不碰。
 */
function baseLinks(md: MarkdownIt) {
  const ATTR = /(\bhref=")(\/[^/"][^"]*)(")/g
  const fix = (html: string) =>
    html.replace(ATTR, (_m, pre: string, url: string, post: string) =>
      url.startsWith(BASE) ? _m : `${pre}${BASE.replace(/\/$/, '')}${url}${post}`
    )

  // html_block / html_inline 覆盖手写标签；link_open 覆盖 [x](/path) 兜底
  for (const rule of ['html_block', 'html_inline']) {
    const orig = md.renderer.rules[rule]
    md.renderer.rules[rule] = (tokens, idx, opts, env, self) => {
      const html = orig
        ? orig(tokens, idx, opts, env, self)
        : self.renderToken(tokens, idx, opts)
      return fix(html)
    }
  }
}

/** 表格外层容器 */
function tableWrapper(md: MarkdownIt) {
  const open = md.renderer.rules.table_open
  const close = md.renderer.rules.table_close

  md.renderer.rules.table_open = (tokens, idx, options, env, self) => {
    const inner = open
      ? open(tokens, idx, options, env, self)
      : self.renderToken(tokens, idx, options)
    return `<div class="table-wrap">${inner}`
  }

  md.renderer.rules.table_close = (tokens, idx, options, env, self) => {
    const inner = close
      ? close(tokens, idx, options, env, self)
      : self.renderToken(tokens, idx, options)
    return `${inner}</div>`
  }
}

/** 外链统一新窗口打开 */
function externalLinks(md: MarkdownIt) {
  const defaultRender =
    md.renderer.rules.link_open ||
    ((tokens, idx, options, env, self) => self.renderToken(tokens, idx, options))

  md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
    const href = tokens[idx].attrGet('href') || ''
    if (/^https?:\/\//.test(href)) {
      tokens[idx].attrSet('target', '_blank')
      tokens[idx].attrSet('rel', 'noopener noreferrer')
    }
    return defaultRender(tokens, idx, options, env, self)
  }
}

/**
 * 中文语境下的 **加粗** 修复
 *
 * 为什么需要它：CommonMark 用「flanking（左右界面）」规则判断 ** 能不能成对。
 * 判定时把 Unicode 的 P*（标点）类别一律当"标点"，于是这三类写法会失效：
 *
 *   **MoE（混合专家）**架构      ← 闭合 ** 前面是「）」，后面却直接跟汉字
 *   **但它解决了一个关键问题：**之前 …  ← 闭合 ** 前面是「：」，后面是汉字
 *   梯度就是**"错误的责任分配表"**  ← 开头 ** 后面是引号，前面是汉字
 *
 * 结果就是页面上原样显示星号。中文排版本来就不在标点两侧留空格，
 * 所以对这个项目来说，CJK 标点应该按"普通字符"看待才符合直觉。
 *
 * 处理方式：只在「** 的左右紧邻字符里出现了 CJK 标点」时才接管，
 * 其余情况一律交给原生 emphasis 规则——把影响面压到最小，
 * 也顺带避开了 ***粗斜体*** 这类原生规则要处理的情形。
 */

/** CJK 及中文排版里常用的标点/符号区间 */
const CJK_PUNCT = /[\u2010-\u2027\u2030-\u205e\u3000-\u303f\uff01-\uff0f\uff1a-\uff20\uff3b-\uff40\uff5b-\uff65]/

function isCjkPunct(ch: string | undefined): boolean {
  return !!ch && CJK_PUNCT.test(ch)
}

function cjkBold(md: MarkdownIt) {
  md.inline.ruler.before('emphasis', 'cjk_bold', (state, silent) => {
    const src = state.src
    const start = state.pos
    if (src.charCodeAt(start) !== 0x2a || src.charCodeAt(start + 1) !== 0x2a) return false
    // 排除 *** 三连星，交给原生规则
    if (src.charCodeAt(start + 2) === 0x2a) return false
    if (start > 0 && src.charCodeAt(start - 1) === 0x2a) return false

    // 找闭合 **（跳过转义过的、跳过 *** 里的）
    let end = start + 2
    for (;;) {
      end = src.indexOf('**', end)
      if (end === -1) return false
      if (src.charCodeAt(end + 2) === 0x2a) { end += 3; continue }
      let bs = 0
      for (let k = end - 1; k >= 0 && src.charCodeAt(k) === 0x5c; k--) bs++
      if (bs % 2 === 1) { end += 2; continue }
      break
    }

    const inner = src.slice(start + 2, end)
    if (!inner || inner.includes('\n')) return false

    // 仅当四邻出现 CJK 标点时才接管
    const near = [
      src[start - 1],
      src[start + 2],
      src[end - 1],
      src[end + 2],
    ]
    if (!near.some(isCjkPunct)) return false

    if (silent) return true

    const oldMax = state.posMax
    const oldParentType = state.parentType

    state.push('strong_open', 'strong', 1)
    state.pos = start + 2
    state.posMax = end
    state.parentType = 'strong'
    state.md.inline.tokenize(state)
    state.push('strong_close', 'strong', -1)

    state.parentType = oldParentType
    state.pos = end + 2
    state.posMax = oldMax
    return true
  })
}

/**
 * 单行内联组件里的 Markdown
 *
 * 问题：像下面这样把组件和内容写在同一行时，`**加粗**` 和 `` `代码` `` 会原样显示，
 * 因为自定义标签不是 markdown-it 认知的块级标签，整行退化成 html_inline + text，
 * 而 text 部分不会再跑一次行内规则：
 *
 *     <KeyPoint>桌上五样东西。**最容易失控的是历史对话。**</KeyPoint>
 *
 * 处理：扫 inline token 的 children，遇到 `<Component …>` 开标签就向后找它的闭标签，
 * 把中间纯文本合起来用 renderInline 重跑一遍，结果作为 html_inline 塞回去。
 * 多行写法（开标签独占一行）本来就会被 Vue 正常编译，不受影响。
 */
const OPEN_TAG = /^<([A-Z][\w]*)((?:\s[^>]*)?)>$/
const CLOSE_TAG = /^<\/([A-Z][\w]*)>$/
/** 整行就是一个完整组件：<Comp ...>正文</Comp> */
const WHOLE_LINE_COMPONENT = /^<([A-Z][\w]*)((?:\s[^>]*)?)>([\s\S]*?)<\/\1>$/

function inlineComponentMarkdown(md: MarkdownIt) {
  md.core.ruler.push('inline_component_markdown', (state) => {
    const tokens = state.tokens

    // —— 情形一：整行被当成一个 html_inline token（最常见）——
    for (const token of tokens) {
      if (token.type !== 'html_inline') continue
      const m = WHOLE_LINE_COMPONENT.exec(token.content.trim())
      if (!m) continue
      const [, name, attrs, inner] = m
      if (!/[`*_[]/.test(inner) || !inner.trim()) continue
      token.content = `<${name}${attrs}>${md.renderInline(inner.trim(), state.env)}</${name}>`
    }

    // —— 情形二：组件和上下文混在一段 inline 里 ——
    for (const token of tokens) {
      if (token.type !== 'inline' || !token.children) continue
      const kids = token.children
      const out: typeof kids = []

      for (let i = 0; i < kids.length; i++) {
        const child = kids[i]
        const open = child.type === 'html_inline' && OPEN_TAG.exec(child.content)

        if (!open) {
          out.push(child)
          continue
        }

        const name = open[1]
        let j = i + 1
        let plain = ''
        let ok = false
        for (; j < kids.length; j++) {
          const k = kids[j]
          if (k.type === 'text') { plain += k.content; continue }
          if (k.type === 'softbreak') { plain += '\n'; continue }
          if (k.type === 'html_inline') {
            const close = CLOSE_TAG.exec(k.content)
            if (close && close[1] === name) { ok = true; break }
          }
          break
        }

        if (!ok || !/[`*_[]/.test(plain)) {
          out.push(child)
          continue
        }

        out.push(child)
        const rendered = new state.Token('html_inline', '', 0)
        rendered.content = md.renderInline(plain, state.env)
        out.push(rendered)
        out.push(kids[j])
        i = j
      }

      token.children = out
    }
  })
}

/**
 * 纯文本代码块关掉行号
 *
 * VitePress 的 lineNumbers 只接受布尔值，但它认 fence 的 info 语法：
 * 只要 info 里带 :no-line-numbers 就跳过行号。```text 装的是提示词范例、
 * 结构示意这类内容，配上 1-30 的行号会让人误以为那是可执行文件。
 * 在渲染前统一补上这个标记，省得每个 md 文件手写一遍。
 */
function plainTextNoLineNumbers(md: MarkdownIt) {
  const fence = md.renderer.rules.fence!
  md.renderer.rules.fence = (tokens, idx, opts, env, self) => {
    const token = tokens[idx]
    const lang = (token.info || '').trim().split(/\s+/)[0]
    if (PLAIN_LANGS.has(lang) && !/:no-line-numbers/.test(token.info)) {
      token.info = `${token.info.trim()} :no-line-numbers`
    }
    return fence(tokens, idx, opts, env, self)
  }
}

/** 不当作「代码」看的语言标记 */
const PLAIN_LANGS = new Set(['text', 'plain', 'plaintext', 'markdown', 'md'])

export function markdownEnhance(md: MarkdownIt) {
  baseLinks(md)
  plainTextNoLineNumbers(md)
  tableWrapper(md)
  externalLinks(md)
  cjkBold(md)
  inlineComponentMarkdown(md)
}
