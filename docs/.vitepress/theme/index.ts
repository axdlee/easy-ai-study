/**
 * VitePress 主题入口
 *
 * 统一的渲染器在这里注册，全书所有章节共用同一套组件与样式，
 * 不再依赖作者在 Markdown 里手写 class。
 */
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { Fragment, h } from 'vue'

import './custom.css'

import Swatches from './components/Swatches.vue'
import FocusMode from './components/FocusMode.vue'

import Roadmap from './components/Roadmap.vue'
import Fig from './components/Fig.vue'
import Anim from './components/Anim.vue'
import Steps from './components/Steps.vue'
import Step from './components/Step.vue'
import Compare from './components/Compare.vue'
import Term from './components/Term.vue'
import Fold from './components/Fold.vue'
import KeyPoint from './components/KeyPoint.vue'
import Analogy from './components/Analogy.vue'
import Quiz from './components/Quiz.vue'
import BoxCheck from './components/BoxCheck.vue'
import BoxAnalogy from './components/BoxAnalogy.vue'
import BoxHandsOn from './components/BoxHandsOn.vue'
import VoteLab from './components/VoteLab.vue'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      // 导航栏右侧：主题色 + 专注阅读。两个都要，用 Fragment 并排塞进同一个槽
      'nav-bar-content-after': () => h(Fragment, null, [h(FocusMode), h(Swatches)]),
    })
  },
  enhanceApp({ app }) {
    app.component('Roadmap', Roadmap)
    app.component('Fig', Fig)
    app.component('Anim', Anim)
    app.component('Steps', Steps)
    app.component('Step', Step)
    app.component('Compare', Compare)
    app.component('Term', Term)
    app.component('Fold', Fold)
    app.component('KeyPoint', KeyPoint)
    app.component('Analogy', Analogy)
    app.component('Quiz', Quiz)
    app.component('BoxCheck', BoxCheck)
    app.component('BoxAnalogy', BoxAnalogy)
    app.component('BoxHandsOn', BoxHandsOn)
    app.component('VoteLab', VoteLab)
  },
} satisfies Theme
