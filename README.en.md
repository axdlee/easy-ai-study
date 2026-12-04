# Easy AI Study · AI, Explained Plainly

<p align="center">简体中文 ｜ <b>English</b></p>

<p align="center">
  <a href="https://axdlee.github.io/easy-ai-study/">
    <img src="https://img.shields.io/badge/%F0%9F%93%96%20Read%20Online%20%C2%B7%20Click%20Here-axdlee.github.io%2Feasy--ai--study-8A2BE2?style=for-the-badge" alt="Read online">
  </a>
</p>
<p align="center">
  <a href="https://github.com/axdlee/easy-ai-study/actions/workflows/ci.yml"><img src="https://github.com/axdlee/easy-ai-study/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/axdlee/easy-ai-study/actions/workflows/deploy.yml"><img src="https://github.com/axdlee/easy-ai-study/actions/workflows/deploy.yml/badge.svg" alt="Deploy Pages"></a>
  <img src="https://img.shields.io/badge/Full%20book-118%20pages%C2%B714%20chapters%C2%B7appendix-3E8E5A" alt="Chapters">
  <img src="https://img.shields.io/badge/Hand--drawn%20art-255%20pieces-DE7A2E" alt="Illustrations">
</p>

<p align="center"><b>Read online: <a href="https://axdlee.github.io/easy-ai-study/">https://axdlee.github.io/easy-ai-study/</a></b></p>

<p align="center"><b>Offline:</b> <a href="https://github.com/axdlee/easy-ai-study/releases/latest">📕 Full PDF (844 pages)</a> · <a href="https://github.com/axdlee/easy-ai-study/releases/latest">📱 EPUB (e-readers)</a></p>

A picture-first AI primer for ordinary people. No mysticism, no formula dumps: first an analogy from everyday life, then a diagram, then code you can actually run and watch work.

Ever had questions like these?

- What is ChatGPT, really? Does it actually "understand" what I say?
- AI, machine learning, deep learning, large language models — which one wraps around which?
- Why does it sometimes hallucinate with total confidence?
- Everyone keeps saying RAG, Agent, MCP — what do they have to do with me?

This book exists to answer exactly those questions. **No math background needed, no algorithms background needed — if you can use a computer, you can read it.**

> The book itself is written in Chinese. This English README describes the project; the tutorial content has not been translated yet.

---

## What this tutorial is trying to be

We aim for the feel of a *visualized tutorial*: for every concept, start with an analogy to something you already know, draw a diagram showing how the pieces connect, and finish with a small piece of code you can run yourself and watch come alive.

Take "token". We don't open with the BPE algorithm. We open with:

> A model doesn't read by "characters" — it reads by "chunks". Like a water meter that bills by the chunk: you said 10 characters, it may only have counted 6.

Then a diagram. Then a snippet that counts what your sentence actually cost.

450+ hand-drawn illustrations and animated SVGs, 640+ experiment snippets with **real output** — every number in the text comes from code that was actually run, not invented.

## Who is this for

| If you are… | Read it like this |
| --- | --- |
| Completely new to AI | Start at [chapter 00](./docs/00-开始之前/) and go in order, skipping nothing |
| Used ChatGPT, can't explain it | Skip 00, start at [01](./docs/01-第一次对话/), focus on 02 |
| A coder who wants to build on the API | Skim 01–02, go deep on 04 and 05 |
| Concepts only, no coding | Read just the "life analogy" and "illustration" sections of each page; skip `🧪 hands-on` |
| Here for the math | Finish the main line, then [chapter 97 · deep water math](./docs/97-数学深水区/) (optional) |

## Table of contents

Every page online opens with a "30-second check" and prerequisites, so you can drop in anywhere. Themes and page counts:

| Ch | Theme | Pages |
| --- | --- | --- |
| [00 Before you start](./docs/00-开始之前/) | How to read this book, a learning map, set up your toolbox | 3 |
| [01 Your first conversation](./docs/01-第一次对话/) | Three real rounds with an AI to learn its temper | 3 |
| [02 Understanding what AI is](./docs/02-看懂AI是什么/) | What AI is, how the four buzzwords nest, models, training vs inference | 8 |
| [03 Hands-on for the first time](./docs/03-第一次动手/) | Tokens, predicting the next word, sampling params, streaming, multi-turn chat, why models forget | 7 |
| [04 Getting the most out of a model](./docs/04-把模型用明白/) | Prompt essentials, structured output, few-shot, eval-driven development, API craft, context engineering, self-consistency voting, Text2SQL | 10 |
| [05 Teaching models to use tools](./docs/05-让模型会用工具/) | Agents, tool calling, MCP, writing your own MCP server, long-term memory, deterministic workflows, reasoning models, AI coding, multi-agent | 10 |
| [06 Giving models knowledge](./docs/06-给模型知识/) | The full RAG toolbox: vector stores, hybrid retrieval, GraphRAG, build vs buy, fine-tune or not | 10 |
| [07 Fine-tuning your own model](./docs/07-微调训练自己的模型/) | The fine-tune decision, data prep, hands-on SFT, shipping a fine-tuned model, annotation quality, model merging, multi-round masking, RLHF | 10 |
| [08 How models actually think](./docs/08-模型到底怎么想的/) | Tensors, gradients, loss, overfitting, the full pipeline, word vectors, neural networks, Transformer | 10 |
| [09 The deep learning landscape](./docs/09-深度学习全景/) | Before deep learning (incl. unsupervised), CNN, RNN, optimizers, training in practice, the Transformer family, pretraining, where compute comes from | 10 |
| [10 Multimodal](./docs/10-多模态/) | Text-to-image, image prompts, vision, speech, PDF parsing, GUI agents, realtime voice, music generation | 10 |
| [11 Engineering & frontier](./docs/11-工程化与前沿/) | Quantization, inference speedups, local deployment, cost, evals, security, red-teaming, the frontier map | 10 |
| [12 Building products](./docs/12-做产品/) | Picking scenarios, a demo you can ship, cutting cost, after launch, observability, the data flywheel, a capstone, build a support bot from scratch | 8 |
| [97 Math, deep water (extension)](./docs/97-数学深水区/) | Derivatives & the chain rule, probability & cross-entropy, matrices & eigenvalues — optional | 3 |
| [99 Appendix](./docs/99-附录/) | Glossary, stuck-rescue kit, illustration guidelines, references, how to run the labs | 6 |

## Three reading paths

**① One-week sprint (~8 hours)** — just stop being fooled
`010 → 011 → 012 → 030 → 031 → 040 → 050 → 060 → 088`

**② The full walk (~40 hours)** — from zero to building your own AI app
Read `000` through `127` in order and do every `🧪 hands-on`; add chapter `97` for the math.

**③ Concepts only (~3 hours)** — no code
Read only the "life analogy", "illustration" and "common pitfalls" sections of each page, with the [glossary](./docs/99-附录/990-名词对照表.md) at hand.

For a finer week-by-week plan, see the [study roadmap](./docs/学习路线.md) (Chinese).

## Run it locally

```bash
npm install
npm run dev      # dev server, default http://localhost:5173
npm run check    # content quality gates (component format / links / code syntax)
npm run build    # build the static site into docs/.vitepress/dist
npm run preview  # preview the build (keep the /easy-ai-study/ path prefix)
npm run check:render  # render check: build first, then assert images & overflow page by page
```

## About the illustrations

Concept art is generated with `gpt-image`-family models: the prompt list lives in `scripts/images.manifest.json` (single source of truth), the generator is `scripts/gen-images.mjs`, and finished art lands in `docs/public/images/<chapter>/`. To change an image: edit its prompt in the manifest, then regenerate just that one with `--only <id> --force`.

**Illustrations only support understanding. Anything that must be precise — flowcharts, structure diagrams, comparisons, data charts — is hand-written SVG, never AI-drawn.** AI image models misspell text and bend arrows; as an explanation of mechanics that's a disaster. Every illustration is proofread character by character before publishing.

## Quality gates

Content quality is enforced by `scripts/check-content.mjs` (40+ rules covering component format, link anchors, code-block overflow…), plus `check-links.mjs` (site-wide internal links) and `check-code.mjs` (syntax-checks every Python block). Both run in CI and locally via `npm run check`; GitHub Actions builds and deploys to GitHub Pages on every push.

On top of that, `scripts/check-render.mjs` (`npm run check:render`) loads the built site in a real Chrome at 1280/390 widths, page by page, and asserts every illustration actually rendered (`naturalHeight > 0`) and no horizontal overflow — the "source looks fine, page renders blank" failure class only it can catch. Design notes and battle scars: [scripts/check-render.md](./scripts/check-render.md). CI runs it after every build with `--fallback-fonts`, a second pass that blocks font requests and re-tests narrow screens with fallback typefaces.

The rule for experiment code: **every output block in the text is a real captured result** — if your environment produces something different, open an Issue with your numbers.

## Contributing

Corrections, extra experiment data and better diagrams are all welcome — please read [CONTRIBUTING.md](./CONTRIBUTING.md) first.

## License

Text and illustrations: [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.en). Code: MIT. Translation, adaptation and courseware are welcome with attribution.

## ⭐ Show some love

If this tutorial helped, give it a Star — or send it to a friend still drowning in AI buzzwords.
