/**
 * 组件属性值的「迷你 Markdown」
 *
 * 为什么需要：组件的文字如果写在属性里（`q="…"`、`caption="…"`），
 * markdown-it 根本看不到它——属性是标签的一部分，原文会被原样输出。
 * 所以 `` `x.T` `` 会显示成带反引号的字符串，`**加粗**` 会显示成星号。
 *
 * 这里只做两件事：**加粗** 和 `行内代码`。
 * 不引完整解析器——这些文字只有一行，引一个 200KB 的库不值当。
 */

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function miniMarkdown(input: string | undefined): string {
  if (!input) return ''
  return escapeHtml(input)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+?)`/g, '<code>$1</code>')
}
