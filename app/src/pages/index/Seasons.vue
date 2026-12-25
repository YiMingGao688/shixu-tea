<template>
  <view>
    <view class="top between">
      <view class="page-title">节气图鉴</view>
      <button class="link" @click="focusToday">
        <Icon name="calendar" :size="16" />
        今日
      </button>
    </view>
    <view class="pad">
      <view class="switch">
        <button
          v-for="(name, i) in seasons"
          :key="name"
          :class="{ active: i === season }"
          @click="season = i"
        >
          {{ name }}
        </button>
      </view>
      <view class="season-art" :key="season" @touchstart="begin" @touchend="swipe">
        <Landscape :season="season" />
        <view class="ink big">{{ seasons[season] }}</view>
        <view class="song caption">{{ captions[season] }}</view>
      </view>
      <view class="heading">
        <view class="title">{{ seasons[season] }}季节气</view>
        <text class="muted">{{ s.cal.year }} 年立春起</text>
      </view>
      <view class="terms" :key="'list' + season">
        <button
          v-for="n in indices"
          :key="n"
          class="entry"
          :class="{ selected: n === s.index }"
          @click="show(n)"
        >
          <view class="between">
            <view class="song label">{{ terms[n].name }}</view>
            <text v-if="s.cal.index === n" class="badge">当令</text>
            <Icon v-else name="right" :size="15" />
          </view>
          <view class="muted date">{{ s.cal.dates[n].slice(5).replace('-', ' / ') }}</view>
          <view class="phrase">{{ terms[n].line }}</view>
        </button>
      </view>
    </view>
  </view>
</template>
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useTea } from '@/stores/tea'
import { terms, seasons } from '@/domain/catalog'
import Landscape from '@/components/Landscape.vue'
import Icon from '@/components/Icon.vue'
const captions = ['风起，花信如约', '荷开，清凉入盏', '叶落，桂香满庭', '雪霁，炉火正温']
const s = useTea()
const season = ref(s.season)
const indices = computed(() => Array.from({ length: 6 }, (_, i) => season.value * 6 + i))
let touch = 0
function begin(e: TouchEvent) {
  touch = e.touches[0].clientX
}
function swipe(e: TouchEvent) {
  const dx = e.changedTouches[0].clientX - touch
  if (Math.abs(dx) > 44) season.value = (season.value + 4 - Math.sign(dx)) % 4
}
function show(n: number) {
  s.preview(n)
  s.open('term')
}
function focusToday() {
  s.preview(s.cal.index)
  season.value = s.season
}
</script>
<style scoped lang="scss">
.switch {
  display: flex;
  gap: 8px;
  margin: 4px 0 16px;
}
.switch button {
  flex: 1;
  border-radius: 23px;
  background: #efeee5;
  height: 40px;
  font: 18px var(--song);
}
.switch .active {
  background: var(--jade);
  color: #fff9e6;
}
.season-art {
  position: relative;
  isolation: isolate;
  border-radius: 20px;
  overflow: hidden;
  height: clamp(166px, 49vw, 225px);
  animation: fade 0.5s;
}
.season-art :deep(.land) {
  height: 170%;
  top: -46%;
  z-index: -1;
}
.season-art::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(95deg, #fffaebcc, transparent 72%);
  z-index: -1;
}
.big {
  font-size: 68px;
  margin: 24px 0 6px 18px;
}
.caption {
  margin-left: 24px;
  font-size: 15px;
  letter-spacing: 1px;
}
.terms {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 11px;
}
.entry {
  display: block;
  text-align: left;
  border-radius: 16px;
  padding: 14px;
  background: #fffcf5;
  border: 1px solid var(--line);
  animation: rise 0.45s both;
}
.entry:nth-child(n + 3) {
  animation-delay: 0.06s;
}
.entry:nth-child(n + 5) {
  animation-delay: 0.12s;
}
.entry.selected {
  background: #e8efe4;
  border-color: #82a28b;
}
.label {
  font-size: 21px;
  letter-spacing: 2px;
}
.date {
  color: #a47b45;
  margin: 5px 0 10px;
  font-family: Georgia, serif;
  letter-spacing: 1px;
}
.phrase {
  color: #647364;
  font-size: 12px;
}
</style>
