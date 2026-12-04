# 渲染检查（check-render.mjs）的设计笔记

写给以后要改这个脚本、或者想知道「为什么构建流程里多了一步真浏览器渲染」的人。

## 它解决什么问题

2026-12-03，099 页上线后读者在手机上看到**插图区域是空白的**。而当时：

- 内容检查（check-content）：0 错 0 警
- 内链检查（check-links）：通过
- 代码检查（check-code）：253 块语法全对
- `vitepress build`：成功
- HTML 里也有 `<img src="/images/099/099-f2.webp">`，路径没写错

问题出在 CSS 和懒加载的相互作用上（详见下文「翻车记录」），但重点是：**这类事故在源码里完全正常**。HTML 有图、路径对、构建绿，只有真浏览器渲染出来才知道图没画出来。

## 设计立场：只看结果，不看源码

空白的病因会换形态——这次是 `overflow-x` 改变了 intersection root，下次可能是别的。如果脚本去检查「某个具体 CSS 属性有没有写对」，每次病因换了它就失效。

所以脚本不诊断原因，只断言**结果**，且结果只有一条：

> 每一个 `<img>` 都真的画出来了（`naturalHeight > 0`），页面没有横向溢出，SVG 不被压成 0。

谁改出空白图，这一步就红，红的时候不告诉你原因——原因你自己查，反正你肯定要在真浏览器里查。这是刻意的：诊断逻辑写进脚本只会变成第二套会过时的知识。

## 它怎么工作（60 秒版）

1. `vitepress build` 之后跑：读 `docs/.vitepress/dist` 下所有 html；
2. 起一个本地静态服务器（端口随机挑）+ 4 个 Chrome 实例（CDP 驱动，无第三方依赖）；
3. 每页在 1280px 和 390px 两个宽度下各渲染一次，滚到底触发懒加载；
4. 轮询等所有图 `naturalHeight > 0`（最多 4 秒），没齐就再滚一遍重试 3 秒，还不齐就记失败；
5. 顺带检查：页面横向溢出（`scrollWidth > innerWidth`）、SVG 尺寸 < 4px。

## 负面测试：怎么证明它能抓到问题

只跑全绿不算验证——要**故意弄坏一次**，看它红不红。两次上线前的自证：

```bash
# 负面测试 1：坏图（注意不能改 md 里的路径——指向不存在的文件会让 build 直接失败，
# dist 不更新，脚本量的是旧产物，等于什么都没测。要放一个真实存在但损坏的文件）
printf 'not a real webp' > docs/public/images/099/broken-probe.webp
# 然后把某页的图引用指到它，yarn build，再跑：
node scripts/check-render.mjs 099
# 预期：报 `img 624x120  /easy-ai-study/images/099/broken-probe.webp`

# 负面测试 2：横向溢出（在任意页面正文插一个超宽元素）
# <div style="width:2400px;height:8px"></div>
node scripts/check-render.mjs 099
# 预期：报 `横向溢出 1456px`

# 测完务必恢复原文件并重新 build
```

## 三次翻车记录（都真实发生过）

### 1. 假通过：用 `img.complete` 判断「图就绪了」

懒加载的图**还没发请求时 `complete` 也是 `true`**。于是「等图就绪」的循环第一圈就退出了，没加载的图全被当成「已就绪」，一个失败都不报——脚本看起来通过，实际什么都没验证。

**规避**：判定只用 `naturalWidth / naturalHeight`。没加载 = 0，加载了 = 真实尺寸，这个信号不会撒谎。等待逻辑是轮询 4 秒，没齐就把整页**再滚一遍**（有些图要「再次进入视口」才肯发请求），再等 3 秒。

### 2. 假失败：4 个标签页共用一个浏览器

最初为省内存，4 个 worker 在同一个 Chrome 里各开一个标签页。结果并行跑报「图空白」，串行（`CONCURRENCY=1`）跑又全绿。

原因：headless Chrome 里**只有一个标签页是「活动页」**，后台标签页的懒加载请求会被节流甚至不发出。量到的是浏览器的调度策略，不是页面的真实行为。

**规避**：每个 worker 独占一个浏览器实例（各自 `--remote-debugging-port` + 各自 profile 目录）。每页再新开一个 target，避免上一页的滚动位置和缓存串味。

### 3. 假失败：页面还没渲染完就开始量

导航后马上执行探测，`scrollHeight` 还很小（文档只有骨架），一路「滚到底」其实没滚多远，后面的图根本没进过视口。同一页时而红时而绿，取决于机器快慢。

**规避**：导航后先轮询 `document.readyState === 'complete' && .vp-doc img 数量 > 0`，再固定等 350ms 给水合（Vue 挂载、IntersectionObserver 安装）。宁可慢 350ms，不要飘。

### 4. 假定位：querySelector 只取第一个元素

排查 035 那次挤压时，手工探针 `document.querySelector('.keypoint-text')` 量到 273/273「装得下」，而脚本报 337/273「被裁」——对着同一份产物。折腾了半天字体 swap、缓存、profile，最后发现页面有**两个** `.keypoint-text`：第一个装的是短令牌（装得下），长令牌在第二个里。手工排查要 `querySelectorAll` 看全部，别被第一个元素带偏。

### 5. 假归因：把等宽字体的锅扣给网页字体

035 的令牌走等宽字体栈（`ui-monospace, Menlo, …`），它的宽度跟 Inter 加不加载**毫无关系**。最初「网页字体 265px / 兜底字体 337px」的归因是错的——两个数字来自不同元素。教训：下结论前先看元素的 `getComputedStyle().fontFamily`，别假设它用的是页面主字体。

### 复盘：一次字体归因的完整弯路（035 页，约 40 分钟）

这条记录把上面两次踩坑串成完整故事，因为**弯路的形成机制**比任何单点错误都值得记。

**现象**：`--fallback-fonts` 第二轮在 035 页报「内容被裁 `.keypoint-text` 337/273」，而第一轮（不拦字体）同页全绿。自然得出假设：**拦掉 Inter 后文字变宽，把容器顶爆了**——归因到此为止，看起来自洽。

**接着的每个验证都「证实」了这个假设**：手工探针 3.5 秒量到 `.keypoint-text` 273/273（不裁）；按时间轴 500ms/1500ms/4000ms 量，恒 273/273——「竞态排除，是静态的」；加 `document.fonts.ready` 等待，还是 337。「字体相关」这个故事越讲越圆。

**两次翻车发生在同一处**：
1. `querySelector` 只取到第一个 `.keypoint-text`（短令牌，装得下）；长令牌在**第二个**里，337/273 是真的。同页两个元素给了两组数字，「Inter 265 → 兜底 337」其实是把它们拼成了一个因果故事——归因的每个数字都是真的，故事是假的。
2. 真相与字体无关：035 的令牌走等宽栈（`ui-monospace, Menlo…`），宽度压根不随 Inter 变。第二轮能抓到它，靠的不是「字变宽了」，而是**第二轮的元素级裁剪探测**（第一轮根本没有这项检查）。也就是说：就算不拦任何字体，加了对的探针照样红。

**沉淀成四条纪律**：
- 测量对象不唯一时（`querySelector` 撞上重复类名），任何「A 时 X / B 时 Y」都可能是两个元素的故事。排查挤压先 `querySelectorAll` 数清楚有几个。
- 静态问题不做时间轴测量会被误诊成竞态——反过来也成立：时间轴恒定（4 秒纹丝不动）就是最硬的「不是竞态」证据，此时该换的是**测量对象**而不是继续等。
- 给字体定罪之前先 `getComputedStyle().fontFamily`：令牌走的是等宽栈，主字体加载与否与它无关。
- 顺带：探针打错过一次端口（4319 是旧 preview 进程，服务的是旧产物），结果作废重来。量测前先确认「端口 → 产物版本」的对应关系。

## 兜底字体第二轮（--fallback-fonts）

第一轮断言「装得下」有个隐藏前提：字体按网页声明的样式加载。而读者侧字体可能加载失败、被插件拦截，或系统缺字——排版会落到兜底字体上，宽度就变了。所以 `--fallback-fonts` 会跑第二轮：`Network.setBlockedURLs` 拦掉全部 `woff2/woff` 请求（已实测：拦截态下字体面大量转 error、布局落到兜底字体），只重测窄屏 390px 一档。

**为什么只测 390px**：挤坏是窄屏病。1280px 下正文容器 688px，从未被 30 字符的令牌顶穿；390px 下内容只有 342px，是所有挤压事故的现场。

**这一轮抓什么**：拉丁文本类挤压——正文里的英文词（Self-Consistency、naturalHeight 这类）在网页字体和兜底字体下宽度差得很远。另一类挤压源头是等宽令牌（`resp.choices[0].message.content` 这种无空格长令牌），它们走系统等宽字体栈、跟网页字体无关，两轮的「元素裁剪探测」都直接抓它——035 页那次事故的真相就是它：31 字符令牌 337px，KeyPoint 内框只有 273px，没有空格不可断行，直接顶穿。修法是给 `:not(pre) > code` 加 `overflow-wrap: anywhere`。

**元素裁剪探测怎么判**：遍历 `.vp-doc` 全部元素，`scrollWidth > clientWidth` 且祖上没有滚动兜底（pre / .svg-scroll / .table-wrap / .fig-body / .anim-stage 整棵子树跳过）就报警。注意两个细节：行内元素（code/span）没有 client 盒、scrollWidth 恒为 0，报警的是祖先块；扫描前要 `document.fonts.ready`（带 1.5s 超时），否则量到的是字体换装前的宽度。**只看 document.scrollWidth 抓不到这类病**——035 那次页面整体 388px < 视口 390px，文档级检查全绿，内容确实被裁了。

**成本**：第二轮跳过滚动与图片判定，每页约 1.5–2s，全量 120 页约多花 3–4 分钟。CI 固定带这个开关；本地跑子集时加 `--fallback-fonts` 即可。

**负面自证**：把 custom.css 里 `.vp-doc :not(pre) > code` 的 `overflow-wrap: anywhere` 注释掉 → `yarn build` → `node scripts/check-render.mjs --fallback-fonts 035` → 应当报「内容被裁 <DIV.keypoint-text> 337/273」；恢复后同命令应当全绿。

## 环境类的坑（简短）

- **Chrome 单例**：`--user-data-dir` 固定路径时，上一个实例还活着，新进程会把参数丢给它然后退出——CDP 端口上跑的还是旧实例。profile 目录必须带 pid + 端口。
- **端口冲突**：HTTP 和 CDP 端口都用「先 listen(0) 拿空闲端口」的方式分配。
- **`timeout` 命令 macOS 没有**：脚本自带超时逻辑。
- **headless 页面是「后台页」**：需要 `Emulation.setFocusEmulationEnabled({enabled:true})`，否则 `document.hidden === true`，懒加载和 IntersectionObserver 的行为都不可信。
- **本地 `vitepress preview` 是长命进程**：改了 dist 之后它不会自动重新读文件，新图 404 先重启 preview 再怀疑别的。

## 接入位置

- CI（`.github/workflows/ci.yml`）：在 build 之后、上传产物之前。ubuntu-latest 自带 chrome。
- 本地：`npm run check:render`，或 `node scripts/check-render.mjs 099 048` 只查部分页。
- 全量 120 页 × 2 档约 6–8 分钟，所以没有并进 `npm run check`（那个只查源码，秒级）。

## 维护约定

改这个脚本之后，除了跑全量，**必须补一轮负面测试**（方法见上）。一个从没红过的检查，和没有这个检查，是一回事。
