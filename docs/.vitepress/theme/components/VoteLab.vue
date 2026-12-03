<script setup lang="ts">
/**
 * 投票实验室：亲手看「问法一改，票型就变」
 *
 * 两种模式：
 *   ① 内置数据（默认，任何时候都能用）—— 我在本机 qwen2.5:0.5b 上跑出来的真实票型
 *   ② 连本机 Ollama（只有本地 dev 能连上，线上域名连不到本机）
 *
 * 为什么要两种：ollama 只接受 localhost 来源的跨域请求，
 * 线上页面发起的请求会被它 403 拒掉。与其做个假按钮，不如说清楚。
 */
import { computed, ref } from 'vue'

type Case = {
  label: string
  prompt: string
  truth: string
  note: string
  counts: Record<string, number>
}

const CASES: Record<string, Case> = {
  ori: {
    label: "① 原题（带句号）",
    prompt: "计算 17 × 23，只回答数字。",
    truth: "391",
    note: "048 页面用的就是这一句",
    counts: {"391": 7, "401": 1, "561": 1, "451": 1},
  },
  nop: {
    label: "② 去掉句号",
    prompt: "计算 17 × 23，只回答数字",
    truth: "391",
    note: "只少了末尾一个句号",
    counts: {"391": 8, "571": 1, "561": 1},
  },
  how: {
    label: "③ 改成「等于多少」",
    prompt: "17 × 23 等于多少",
    truth: "391",
    note: "换成日常说法",
    counts: {"391": 7, "401": 2, "23": 1},
  },
  exp: {
    label: "④ 还要求说过程",
    prompt: "请帮我算一下 17 乘以 23，并说明你的计算过程。",
    truth: "391",
    note: "一旦要求写过程，答案就散了",
    counts: {"391": 2, "2": 2, "20": 1, "418": 1, "23": 1, "13": 1, "17": 1, "4": 1},
  },
  str: {
    label: "⑤ strawberry 的 r",
    prompt: "strawberry 里有几个字母 r？只回答数字。",
    truth: "3",
    note: "分词导致系统性错误，投票更危险",
    counts: {"1": 6, "5": 2, "3": 1, "4": 1},
  },
  inv: {
    label: "⑥ 库存四步题",
    prompt: "仓库月初有 1200 件，本月卖出 850 件，退货 60 件，补货量是退货量的 3 倍。月末库存多少件？只回答数字。",
    truth: "590",
    note: "错误完全随机，连众数都不存在",
    counts: {"445.7": 1, "780": 1, "1570": 1, "1140": 1, "1203": 1, "1145": 1, "640": 1, "945": 1, "1495": 1, "790": 1},
  },
}

const keys = Object.keys(CASES)
const cur = ref(keys[0])
const caseData = computed(() => CASES[cur.value])

/** 票型按票数降序，并算出每项占比 */
const bars = computed(() => {
  const c = caseData.value.counts
  const total = Object.values(c).reduce((a, b) => a + b, 0)
  return Object.entries(c)
    .sort((a, b) => b[1] - a[1])
    .map(([num, n]) => ({
      num,
      n,
      pct: Math.round((n / total) * 100),
      isTruth: num === caseData.value.truth,
    }))
})

/** 众数是否是正确答案；同时区分「错误分散」和「根本没有众数」 */
const verdict = computed(() => {
  const c = caseData.value.counts
  const entries = Object.entries(c).sort((a, b) => b[1] - a[1])
  const [topNum, topN] = entries[0]
  const distinct = entries.length
  const isTruth = topNum === caseData.value.truth

  // 没有众数：最高票只有 1 票，且答案互不相同
  if (topN === 1) {
    return {
      ok: false,
      text: `10 次跑了 ${distinct} 个不同答案，最高票只有 1 票 —— 这里根本没有「众数」可投，投票完全无效。`,
    }
  }
  if (isTruth) {
    // 同样是「救回来了」，票数高低也有差别
    const strength = topN >= 8 ? '几乎是压倒性多数' : topN >= 7 ? '优势明显' : '只是险胜'
    return {
      ok: true,
      text: `众数 ${topNum} 拿到 ${topN}/10 票（${strength}），正好是正确答案 —— 这道题投票救回来了。`,
    }
  }
  if (distinct >= 4) {
    return {
      ok: false,
      text: `众数是 ${topNum}（${topN}/10 票），正确答案是 ${caseData.value.truth} —— 投票不但没救回来，还把一个错的答案推成了「多数意见」，比只问一次更危险。`,
    }
  }
  return {
    ok: false,
    text: `众数是 ${topNum}（${topN}/10 票），正确答案是 ${caseData.value.truth} —— 没救回来，而且众数本身是错的。`,
  }
})

// ============ 本机 Ollama 直连 ============
const OLLAMA = 'http://localhost:11434'
const model = ref('qwen2.5:0.5b')
const question = ref('计算 17 × 23，只回答数字')
const running = ref(false)
const connected = ref<boolean | null>(null)
const live = ref<{ num: string; raw: string; seed: number }[]>([])
const liveErr = ref('')

const liveBars = computed(() => {
  const c: Record<string, number> = {}
  for (const a of live.value) c[a.num] = (c[a.num] || 0) + 1
  const total = live.value.length || 1
  return Object.entries(c)
    .sort((a, b) => b[1] - a[1])
    .map(([num, n]) => ({ num, n, pct: Math.round((n / total) * 100) }))
})

/** 抓数字：优先 = 后面那个，否则取最后一个独立数字 */
function extract(text: string): string {
  const eq = text.match(/=\s*(-?\d+(?:\.\d+)?)/g)
  if (eq && eq.length) return eq[eq.length - 1].replace(/[=\s]/g, '')
  const all = text.match(/-?\d+(?:\.\d+)?/g)
  return all && all.length ? all[all.length - 1] : '?'
}

async function ping() {
  try {
    const r = await fetch(`${OLLAMA}/api/tags`, { signal: AbortSignal.timeout(4000) })
    connected.value = r.ok
  } catch {
    connected.value = false
  }
}

async function runLive(n = 5) {
  if (running.value) return
  running.value = true
  liveErr.value = ''
  live.value = []
  try {
    for (let seed = 0; seed < n; seed++) {
      const r = await fetch(`${OLLAMA}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: model.value,
          messages: [{ role: 'user', content: question.value }],
          stream: false,
          options: { temperature: 1.0, seed, num_predict: 120 },
        }),
        signal: AbortSignal.timeout(60000),
      })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      const j = await r.json()
      const raw = (j.message?.content ?? '').trim()
      live.value = [...live.value, { num: extract(raw), raw: raw.slice(0, 90), seed }]
    }
    connected.value = true
  } catch (e: any) {
    connected.value = false
    liveErr.value = e?.message ?? String(e)
  } finally {
    running.value = false
  }
}

ping()
</script>

<template>
  <div class="vot">
    <div class="vot-head">
      <span class="vot-title">问法一改，票型就变</span>
      <span class="vot-sub">同一个问题问 10 次，看答案怎么散开</span>
    </div>

    <!-- 内置数据 -->
    <div class="vot-tabs">
      <button
        v-for="k in keys"
        :key="k"
        class="vot-tab"
        :class="{ on: cur === k }"
        @click="cur = k"
      >{{ CASES[k].label }}</button>
    </div>

    <div class="vot-prompt">
      <span class="vot-prompt-label">问法</span>
      <code>{{ caseData.prompt }}</code>
    </div>

    <div class="vot-bars">
      <div v-for="b in bars" :key="b.num" class="vot-row" :class="{ truth: b.isTruth }">
        <span class="vot-num">{{ b.num }}</span>
        <span class="vot-bar-wrap">
          <span class="vot-bar" :style="{ width: b.pct + '%' }" />
        </span>
        <span class="vot-n">{{ b.n }} 票</span>
        <span v-if="b.isTruth" class="vot-tag truth-tag">正确</span>
      </div>
    </div>

    <div class="vot-verdict" :class="{ ok: verdict.ok }">
      {{ verdict.text }}
    </div>

    <div class="vot-tip">
      <span class="vot-tip-note">{{ caseData.note }}</span>
      六组数据都是在本机 <code>qwen2.5:0.5b</code> 上跑的，每题 10 次（temperature 1.0，seed 0-9，num_predict 150）。
      ① 和 ② 只差末尾一个句号，票型就不一样了——所以「我测过了」这句话，得先问清是哪种问法。
    </div>

    <!-- 本机 Ollama -->
    <div class="vot-live">
      <div class="vot-live-head">
        <span class="vot-live-title">自己出题跑一遍</span>
        <span v-if="connected === true" class="vot-dot ok">● 已连上本机 Ollama</span>
        <span v-else-if="connected === false" class="vot-dot bad">● 连不上本机 Ollama</span>
        <span v-else class="vot-dot">● 检测中</span>
      </div>

      <div v-if="connected === false" class="vot-offline">
        连不上本机 Ollama。原因大概率是其中之一：
        <ul>
          <li>本地没启动：终端跑 <code>ollama serve</code>，再 <code>ollama pull qwen2.5:0.5b</code></li>
          <li>你现在看的是线上站点：<b>ollama 只接受 localhost 发来的请求</b>，线上域名会被它 403 拒掉</li>
          <li>端口不是默认的 11434</li>
        </ul>
        想看真跑：把仓库拉下来，<code>npm run dev</code> 本地打开本页。
      </div>

      <template v-else>
        <div class="vot-live-form">
          <input v-model="question" class="vot-input" placeholder="出一道题，要求模型只回答数字" />
          <button class="vot-btn" :disabled="running" @click="runLive(5)">
            {{ running ? '跑着呢…' : '跑 5 次' }}
          </button>
        </div>
        <div v-if="liveErr" class="vot-err">{{ liveErr }}</div>

        <div v-if="live.length" class="vot-live-out">
          <div class="vot-bars">
            <div v-for="b in liveBars" :key="b.num" class="vot-row">
              <span class="vot-num">{{ b.num }}</span>
              <span class="vot-bar-wrap"><span class="vot-bar live" :style="{ width: b.pct + '%' }" /></span>
              <span class="vot-n">{{ b.n }} 票</span>
            </div>
          </div>
          <details class="vot-raw">
            <summary>看这 {{ live.length }} 次的原始回答</summary>
            <div v-for="a in live" :key="a.seed" class="vot-raw-row">
              <span class="vot-seed">seed {{ a.seed }}</span>
              <span class="vot-raw-text">{{ a.raw }}</span>
            </div>
          </details>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.vot {
  margin: 1.4rem 0;
  padding: 1rem 1.1rem 1.1rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: var(--ez-radius);
}
.vot-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.6rem; margin-bottom: 0.8rem; }
.vot-title { font-weight: 700; font-size: 0.95rem; }
.vot-sub { font-size: 0.8rem; color: var(--vp-c-text-3); }

.vot-tabs { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.8rem; }
.vot-tab {
  padding: 0.28rem 0.6rem; font-size: 0.8rem; cursor: pointer;
  background: var(--vp-c-bg); color: var(--vp-c-text-2);
  border: 1px solid var(--vp-c-divider); border-radius: 999px;
  transition: all 0.15s;
}
.vot-tab:hover { border-color: var(--vp-c-brand-2); color: var(--vp-c-brand-1); }
.vot-tab.on { background: var(--vp-c-brand-1); color: #fff; border-color: var(--vp-c-brand-1); }

.vot-prompt {
  display: flex; gap: 0.5rem; align-items: baseline; flex-wrap: wrap;
  padding: 0.5rem 0.7rem; margin-bottom: 0.9rem;
  background: var(--vp-c-bg); border-left: 3px solid var(--vp-c-brand-2);
  border-radius: 4px; font-size: 0.84rem;
}
.vot-prompt-label { font-size: 0.75rem; color: var(--vp-c-text-3); flex-shrink: 0; }
.vot-prompt code { background: transparent; padding: 0; font-size: 0.84rem; }

.vot-bars { display: flex; flex-direction: column; gap: 0.32rem; }
.vot-row {
  display: grid;
  grid-template-columns: 3.6rem 1fr 3.2rem 2.6rem;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.82rem;
}
.vot-num {
  text-align: right; font-variant-numeric: tabular-nums;
  font-weight: 600; color: var(--vp-c-text-2);
}
.vot-bar-wrap { height: 16px; background: var(--vp-c-bg); border-radius: 3px; overflow: hidden; }
.vot-bar {
  display: block; height: 100%; background: var(--vp-c-brand-3);
  border-radius: 3px; transition: width 0.35s ease;
}
.vot-row.truth .vot-bar { background: var(--ez-hands-on); }
.vot-row.truth .vot-num { color: var(--ez-hands-on); }
.vot-n { font-size: 0.76rem; color: var(--vp-c-text-3); }
.vot-tag { font-size: 0.68rem; padding: 0.05rem 0.35rem; border-radius: 3px; }
.truth-tag { background: color-mix(in srgb, var(--ez-hands-on) 18%, transparent); color: var(--ez-hands-on); }
.wrong-tag { background: color-mix(in srgb, var(--ez-warning) 15%, transparent); color: var(--ez-warning); }

.vot-verdict {
  margin-top: 0.75rem; padding: 0.55rem 0.75rem; font-size: 0.84rem;
  border-radius: 6px; line-height: 1.6;
  background: color-mix(in srgb, var(--ez-warning) 9%, transparent);
  color: var(--ez-warning);
}
.vot-verdict.ok { background: color-mix(in srgb, var(--ez-hands-on) 10%, transparent); color: var(--ez-hands-on); }

.vot-tip {
  margin-top: 0.6rem; font-size: 0.76rem; line-height: 1.7; color: var(--vp-c-text-3);
}
.vot-tip code { font-size: 0.74rem; }
.vot-tip-note {
  display: block; margin-bottom: 0.25rem;
  font-weight: 600; color: var(--vp-c-text-2);
}

.vot-live {
  margin-top: 1.1rem; padding-top: 0.9rem; border-top: 1px dashed var(--vp-c-divider);
}
.vot-live-head { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; margin-bottom: 0.6rem; }
.vot-live-title { font-weight: 600; font-size: 0.88rem; }
.vot-dot { font-size: 0.74rem; color: var(--vp-c-text-3); }
.vot-dot.ok { color: var(--ez-hands-on); }
.vot-dot.bad { color: var(--ez-warning); }

.vot-offline {
  font-size: 0.8rem; line-height: 1.75; color: var(--vp-c-text-2);
  padding: 0.6rem 0.75rem; background: var(--vp-c-bg); border-radius: 6px;
}
.vot-offline ul { margin: 0.4rem 0; padding-left: 1.2rem; }
.vot-offline li { margin: 0.2rem 0; }

.vot-live-form { display: flex; gap: 0.5rem; }
.vot-input {
  flex: 1; padding: 0.42rem 0.6rem; font-size: 0.84rem;
  background: var(--vp-c-bg); color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider); border-radius: 6px;
}
.vot-btn {
  padding: 0.42rem 0.9rem; font-size: 0.84rem; cursor: pointer; white-space: nowrap;
  background: var(--vp-c-brand-1); color: #fff; border: none; border-radius: 6px;
}
.vot-btn:disabled { opacity: 0.55; cursor: default; }
.vot-err { margin-top: 0.5rem; font-size: 0.8rem; color: var(--ez-warning); }
.vot-live-out { margin-top: 0.8rem; }
.vot-bar.live { background: var(--ez-check); }

.vot-raw { margin-top: 0.7rem; font-size: 0.78rem; }
.vot-raw summary { cursor: pointer; color: var(--vp-c-text-3); }
.vot-raw-row { display: flex; gap: 0.5rem; padding: 0.25rem 0; border-bottom: 1px solid var(--vp-c-divider); }
.vot-seed { flex-shrink: 0; color: var(--vp-c-text-3); font-variant-numeric: tabular-nums; }
.vot-raw-text { color: var(--vp-c-text-2); word-break: break-all; }
</style>
