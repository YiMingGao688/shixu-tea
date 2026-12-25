<template>
  <view>
    <view class="canvas-wrap"><canvas canvas-id="postcard" id="postcard" class="postcard" /></view>
    <image v-if="path" class="preview" :src="path" mode="widthFix" @click="preview" />
    <view v-else class="empty">{{ error || (greeting ? '正在绘制贺卡…' : '正在绘制茶笺…') }}</view>
    <view class="actions">
      <button class="ghost" @click="copy">{{ greeting ? '复制祝福' : '复制配方' }}</button>
      <button class="btn" :disabled="!path" @click="save">
        {{ greeting ? '保存贺卡' : '保存分享图' }}
      </button>
    </view>
  </view>
</template>
<script setup lang="ts">
import { getCurrentInstance, onBeforeUnmount, onMounted, ref } from 'vue'
import { useTea, notify } from '@/stores/tea'
import { teas, scents, terms } from '@/domain/catalog'
import { levels, strengthTip } from '@/domain/diary'
import type { CreativeDraft } from '@/domain/creative'
const props = defineProps<{ greeting?: CreativeDraft }>()
const p = useTea().selected
const tea = teas[p.tea],
  scent = scents[p.scent],
  term = terms[p.term]
const component = getCurrentInstance()!.proxy!
const path = ref(''),
  error = ref('')
let isOpen = true
onBeforeUnmount(() => {
  isOpen = false
})
function preview() {
  uni.previewImage({ urls: [path.value] })
}
function copy() {
  if (props.greeting) {
    uni.setClipboardData({ data: props.greeting.title + '\n\n' + props.greeting.body })
    return
  }
  uni.setClipboardData({
    data: [
      term.name + ' · ' + tea.name + ' × ' + scent.name,
      tea.recipe,
      strengthTip[p.strength],
      tea.step,
      '空间闻香：' + scent.name + '，不入茶汤。'
    ].join('\n')
  })
}
function paper(ctx: UniApp.CanvasContext) {
  ctx.setFillStyle('#f9f5e9')
  ctx.fillRect(0, 0, 320, 438)
  ctx.setStrokeStyle('#bb9a5c')
  ctx.strokeRect(10, 10, 300, 418)
  return (v: string, y: number, size: number, color = '#224837') => {
    ctx.setFillStyle(color)
    ctx.setFontSize(size)
    ctx.setTextAlign('center')
    ctx.fillText(v, 160, y)
  }
}

// 配方分享图继续使用现有茶盏模板和配方信息。
function drawRecipe(ctx: UniApp.CanvasContext) {
  const write = paper(ctx)
  write('时  序  茶  事', 42, 13)
  write(term.name, 98, 40)
  write(term.line, 129, 14, '#85724f')
  ctx.setFillStyle('#e4eada')
  ctx.beginPath()
  ctx.arc(160, 210, 66, 0, 2 * Math.PI)
  ctx.fill()
  ctx.setFillStyle('#386755')
  ctx.beginPath()
  ctx.arc(160, 202, 51, 0, Math.PI)
  ctx.fill()
  ctx.setFillStyle('#fff6dc')
  ctx.fillRect(108, 198, 104, 5)
  ctx.setFillStyle('#a88a52')
  ctx.fillRect(131, 253, 58, 4)
  for (let i = 0; i < 3; i++) {
    const x = 144 + i * 16
    ctx.beginPath()
    ctx.moveTo(x, 191)
    ctx.bezierCurveTo(x - 13, 181, x + 9, 174, x, 162)
    ctx.stroke()
  }
  write(tea.name + ' × ' + scent.name, 310, 21)
  write('茶汤' + levels[p.strength] + '   /   ' + scent.family + '调', 342, 14)
  write('茶饮  ·  ' + tea.note, 375, 13, '#785d40')
  write('空间香氛  ·  ' + scent.note, 398, 13, '#785d40')
}

/** 贺卡从原有四季图集中取当前季节，正文按画布实际字宽换行。 */
function drawGreeting(
  ctx: UniApp.CanvasContext,
  draft: CreativeDraft,
  scene?: UniApp.GetImageInfoSuccessData
) {
  const write = paper(ctx)
  write('时 序 茶 事', 40, 13, '#85724f')
  if (scene) {
    const season = Math.floor(p.term / 6)
    const w = scene.width / 2
    const h = scene.height / 2
    const cropHeight = (w * 163) / 280
    ctx.drawImage(
      scene.path,
      (season % 2) * w,
      Math.floor(season / 2) * h + (h - cropHeight) * 0.55,
      w,
      cropHeight,
      20,
      58,
      280,
      163
    )
  } else {
    ctx.setFillStyle('#e4eada')
    ctx.fillRect(20, 58, 280, 163)
    write(term.name, 152, 38)
  }
  write(term.name + ' · 节气贺卡', 248, 13, '#85724f')
  write(draft.title, 286, 19)
  ctx.setFontSize(15)
  const lines: string[] = []
  let line = ''
  for (const character of draft.body.replace(/\s+/g, ' ')) {
    if (line && ctx.measureText(line + character).width > 257) {
      lines.push(line)
      line = ''
    }
    line += character
  }
  if (line) lines.push(line)
  lines.forEach((text, index) => write(text, 322 + index * 23, 15))
  write(tea.name + ' · ' + scent.name, 407, 12, '#85724f')
}

function render(scene?: UniApp.GetImageInfoSuccessData) {
  if (!isOpen) return
  const ctx = uni.createCanvasContext('postcard', component)
  if (props.greeting) drawGreeting(ctx, props.greeting, scene)
  else drawRecipe(ctx)
  ctx.draw(false, () =>
    uni.canvasToTempFilePath(
      {
        canvasId: 'postcard',
        width: 320,
        height: 438,
        destWidth: 960,
        destHeight: 1314,
        success: (r) => (path.value = r.tempFilePath),
        fail: () => (error.value = '绘制失败，可先复制文字')
      },
      component
    )
  )
}

onMounted(() => {
  if (!props.greeting) {
    render()
    return
  }
  uni.getImageInfo({
    src: '/static/art/scenes.webp',
    success: render,
    fail: () => render()
  })
})
function save() {
  // #ifdef H5
  const link = document.createElement('a')
  link.href = path.value
  link.download = term.name + (props.greeting ? '贺卡.png' : '茶香笺.png')
  link.click()
  // #endif
  // #ifdef APP-PLUS
  uni.saveImageToPhotosAlbum({
    filePath: path.value,
    success: () => notify('已存入相册'),
    fail: () => notify('请允许保存图片到相册')
  })
  // #endif
}
</script>
<style scoped>
.canvas-wrap {
  position: fixed;
  top: -2000px;
  left: 0;
  pointer-events: none;
}
.postcard {
  width: 320px;
  height: 438px;
}
.preview {
  width: 100%;
  max-width: min(320px, 41vh);
  display: block;
  margin: auto;
  border-radius: 6px;
  box-shadow: 0 5px 18px #3b442020;
}
</style>
