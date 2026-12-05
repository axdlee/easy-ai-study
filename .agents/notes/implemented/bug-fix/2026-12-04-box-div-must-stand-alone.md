# Agent Note: box 组件的 </div> 必须独立成行

状态：已实现

## Problem
v1.2.0 新增 156 页时构建失败：`vite:vue Element is missing end tag (135:1)`。定位过程绕了很久（逐组件数开闭、栈式扫描编译产物），最终用 `createMarkdownRenderer` 编译单页 + 栈式配对抓到：某 box 盒的正文行把 `</div>` 写在了行尾（`……说人话。</div>`），且该行与 div 开标签之间隔了空行。

根因：markdown-it 的 html_block 遇**空行即终止**。div 开标签行（含 span 标题）在空行处截断后，正文行被当作 Markdown 段落渲染成 `<p>……</div></p>` —— 行内 `</div>` 成了「段落里闭合 div」，Vue 栈错位，报出位置错乱的 missing end tag（报的是 `<p>` 的行号，极难从报错反推源文件）。

## Decision
本仓库页面里 box 类容器（`<div class="box …">`）的 `</div>` **必须独立成行**（前面空行隔开），不允许出现在正文行末尾。156 页已按此修复并构建通过。

写作约定（生成新页时遵守）：
```
<div class="box box-warning"><span class="box-title">⚠️ 标题</span>

正文……说人话。
</div>
```

## Alternatives considered

被放弃的方案：给 check-code/check-content 加「正文行尾 </div>」扫描器（2026-12-04 排查时 grep 过一遍，仅 121 页两处历史存量，且那两处因无空行间隔一直构建正常，属启发式误报）——全书 143 页只有一例真实触发，为它加常驻校验器收益低于误报维护成本；先靠本笔记 + 生成模板约束，若未来再犯再升级为校验器。

## Consequences
- 收益：新页生成模板明确了 box 闭合写法；排查这类构建错误时优先怀疑「空行 + 行内闭合标签」组合，可省掉数标签的弯路。
- 代价：121 页两处行内 `</div>` 仍是潜在地雷（当前无空行间隔、构建正常），改动那两行时须顺手拆行。
