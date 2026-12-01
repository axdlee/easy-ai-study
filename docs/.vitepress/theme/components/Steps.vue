<script setup lang="ts">
/**
 * 步骤条：把「第一步、第二步…」变成有连接线的视觉流程
 *
 * 用法：
 *   <Steps>
 *   <Step title="装 Python">去 python.org 下载</Step>
 *   <Step title="建虚拟环境">python -m venv .venv</Step>
 *   </Steps>
 *
 * 编号由 CSS counter 自动生成，不用手写。
 */
</script>

<template>
  <ol class="steps">
    <slot />
  </ol>
</template>

<style scoped>
.steps {
  counter-reset: step;
  list-style: none;
  padding: 0;
  margin: 1.6rem 0;
}
</style>
