import { defineConfig } from 'vitepress'
import { markdownEnhance } from './markdown/index'
import { BASE } from './site'

export default defineConfig({
  lang: 'zh-CN',
  title: 'Easy AI Study',
  description: '写给小白的 AI 学习手册：用生活类比 + 图解 + 可跑通实验，把 AI 从零讲明白',
  base: BASE,
  cleanUrls: true,
  // 教程是逐章写的，尚未动笔的章节会先以链接形式出现，构建阶段不阻断
  ignoreDeadLinks: true,
  lastUpdated: true,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${BASE}logo.svg` }],
    ['meta', { name: 'theme-color', content: '#5b8def' }]
  ],
  markdown: {
    lineNumbers: true,
    image: { lazyLoading: true },
    // 主题增强：表格滚动容器、外链新窗口
    config: markdownEnhance,
    // 高亮全部按需加载会导致首屏闪白，这里预载教程里会用到的语言
    languages: ['bash', 'python', 'javascript', 'typescript', 'json', 'text', 'diff', 'yaml', 'shell']
  },
  themeConfig: {
    logo: '/logo.svg',
    outline: { level: [2, 3], label: '本页目录' },
    nav: [
      { text: '开始学习', link: '/00-开始之前/000-这本书怎么读' },
      { text: '学习路线', link: '/学习路线' },
      { text: '名词速查', link: '/08-附录/080-名词对照表' },
      { text: 'GitHub', link: 'https://github.com/' }
    ],
    sidebar: {
      '/00-开始之前/': [{ text: '00 · 开始之前', items: [
        { text: '000 · 这本书怎么读', link: '/00-开始之前/000-这本书怎么读' },
        { text: '001 · 认识你的学习地图', link: '/00-开始之前/001-认识你的学习地图' },
        { text: '002 · 装好你的工具箱', link: '/00-开始之前/002-装好你的工具箱' }
      ]}],
      '/01-看懂AI是什么/': [{ text: '01 · 看懂 AI 是什么', items: [
        { text: '010 · AI 到底是什么', link: '/01-看懂AI是什么/010-AI到底是什么' },
        { text: '011 · AI家族的四个词', link: '/01-看懂AI是什么/011-AI家族的四个词' },
        { text: '012 · AI从哪来', link: '/01-看懂AI是什么/012-AI从哪来' },
        { text: '013 · 模型到底是什么', link: '/01-看懂AI是什么/013-模型到底是什么' },
        { text: '014 · 训练与推理', link: '/01-看懂AI是什么/014-训练与推理' },
        { text: '015 · 数据与特征', link: '/01-看懂AI是什么/015-数据与特征' },
        { text: '016 · 标签与标注', link: '/01-看懂AI是什么/016-标签与标注' },
        { text: '017 · 参数与超参数', link: '/01-看懂AI是什么/017-参数与超参数' }
      ]}],
      '/02-模型是怎么想的/': [{ text: '02 · 模型是怎么想的', items: [
        { text: '020 · 张量', link: '/02-模型是怎么想的/020-张量' },
        { text: '021 · 矩阵乘法', link: '/02-模型是怎么想的/021-矩阵乘法' },
        { text: '022 · 梯度与反向传播', link: '/02-模型是怎么想的/022-梯度与反向传播' },
        { text: '023 · 损失函数', link: '/02-模型是怎么想的/023-损失函数' },
        { text: '024 · 过拟合', link: '/02-模型是怎么想的/024-过拟合' },
        { text: '025 · 模型训练全流程', link: '/02-模型是怎么想的/025-模型训练全流程' },
        { text: '026 · 词向量与语义', link: '/02-模型是怎么想的/026-词向量与语义' },
        { text: '027 · 神经网络', link: '/02-模型是怎么想的/027-神经网络' }
      ]}],
      '/03-第一次动手/': [{ text: '03 · 第一次动手', items: [
        { text: '030 · token与分词', link: '/03-第一次动手/030-token与分词' },
        { text: '031 · 大模型在做什么', link: '/03-第一次动手/031-大模型在做什么' },
        { text: '032 · 采样参数', link: '/03-第一次动手/032-采样参数' },
        { text: '033 · 上下文窗口', link: '/03-第一次动手/033-上下文窗口' }
      ]}],
      '/04-把模型用明白/': [{ text: '04 · 把模型用明白', items: [
        { text: '040 · Prompt四要素', link: '/04-把模型用明白/040-Prompt四要素' },
        { text: '041 · 结构化输出', link: '/04-把模型用明白/041-结构化输出' },
        { text: '042 · 系统提示与角色', link: '/04-把模型用明白/042-系统提示与角色' },
        { text: '043 · few-shot与思维链', link: '/04-把模型用明白/043-few-shot与思维链' },
        { text: '044 · Prompt评测', link: '/04-把模型用明白/044-Prompt评测' },
        { text: '045 · API工程', link: '/04-把模型用明白/045-API工程' }
      ]}],
      '/05-给模型知识和工具/': [{ text: '05 · 给模型知识和工具', items: [
        { text: '050 · RAG全景', link: '/05-给模型知识和工具/050-RAG全景' },
        { text: '051 · 切分与清洗', link: '/05-给模型知识和工具/051-切分与清洗' },
        { text: '052 · 向量数据库', link: '/05-给模型知识和工具/052-向量数据库' },
        { text: '053 · 检索质量', link: '/05-给模型知识和工具/053-检索质量' },
        { text: '054 · RAG失败模式', link: '/05-给模型知识和工具/054-RAG失败模式' },
        { text: '055 · 微调还是RAG', link: '/05-给模型知识和工具/055-微调还是RAG' },
        { text: '056 · LoRA轻量微调', link: '/05-给模型知识和工具/056-LoRA轻量微调' },
        { text: '057 · Agent与工具调用', link: '/05-给模型知识和工具/057-Agent与工具调用' },
        { text: '058 · MCP是什么', link: '/05-给模型知识和工具/058-MCP是什么' }
      ]}],
      '/06-多模态世界/': [{ text: '06 · 多模态世界', items: [
        { text: '060 · 文生图原理', link: '/06-多模态世界/060-文生图原理' },
        { text: '061 · 生图提示词', link: '/06-多模态世界/061-生图提示词' },
        { text: '062 · 看图说话', link: '/06-多模态世界/062-看图说话' },
        { text: '063 · 语音技术', link: '/06-多模态世界/063-语音技术' }
      ]}],
      '/07-工程化与前沿/': [{ text: '07 · 工程化与前沿', items: [
        { text: '070 · 量化与显存', link: '/07-工程化与前沿/070-量化与显存' },
        { text: '071 · 推理加速', link: '/07-工程化与前沿/071-推理加速' },
        { text: '072 · 本地跑模型', link: '/07-工程化与前沿/072-本地跑模型' },
        { text: '073 · 成本模型', link: '/07-工程化与前沿/073-成本模型' },
        { text: '074 · 部署形态', link: '/07-工程化与前沿/074-部署形态' },
        { text: '075 · 评测与幻觉', link: '/07-工程化与前沿/075-评测与幻觉' },
        { text: '076 · 安全与合规', link: '/07-工程化与前沿/076-安全与合规' }
      ]}],
      '/08-附录/': [{ text: '08 · 附录', items: [
        { text: '080 · 名词对照表', link: '/08-附录/080-名词对照表' },
        { text: '081 · 卡点急救包', link: '/08-附录/081-卡点急救包' },
        { text: '082 · 参考资料与致谢', link: '/08-附录/082-参考资料与致谢' },
        { text: '083 · 配图规范', link: '/08-附录/083-配图规范' },
        { text: '084 · 渲染组件总览', link: '/08-附录/084-渲染组件总览' }
      ]}]
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/axdlee/easy-ai-study' }],
    docFooter: { prev: '上一篇', next: '下一篇' },
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '目录',
    darkModeSwitchLabel: '主题',
    lastUpdatedText: '最后更新',
    search: { provider: 'local', options: { translations: {
      button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
      modal: { noResultsText: '没有找到结果', resetButtonTitle: '清空', footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' } }
    } } },
    footer: { message: '以「讲人话 + 画图解」的方式，陪你从零走进 AI', copyright: 'Released under CC BY-NC-SA 4.0' }
  }
})
