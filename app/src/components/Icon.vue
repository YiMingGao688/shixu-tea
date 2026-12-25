<template>
  <view class="icon" aria-hidden="true" :style="shape" />
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { paths, type IconName } from './paths'
const props = withDefaults(defineProps<{ name: IconName; size?: number; stroke?: number }>(), {
  size: 20,
  stroke: 1.55
})
// 在 App WebView 与 H5 共用一套线稿，蒙版继承按钮的选中、按下和禁用颜色。
const shape = computed(() => {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="' +
    props.stroke +
    '" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    paths[props.name] +
    '"/></svg>'
  const url = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'
  return { width: props.size + 'px', height: props.size + 'px', WebkitMaskImage: url, maskImage: url }
})
</script>
<style scoped>
.icon {
  display: inline-flex;
  flex: none;
  vertical-align: middle;
  background: currentColor;
  mask-size: 100% 100%;
  -webkit-mask-size: 100% 100%;
}
</style>
