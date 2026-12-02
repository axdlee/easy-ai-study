/**
 * 站点级常量：单一来源
 *
 * 背景：`base` 以前只在 config.mts 里写死，markdown 插件拿不到它。
 * 结果是手写 HTML 里的 `href="/学习路线"` 不会被加上前缀，线上直接 404。
 * 这里抽成常量，config 和 markdown 插件共用一份，避免两边写岔。
 */
export const BASE = '/easy-ai-study/'
