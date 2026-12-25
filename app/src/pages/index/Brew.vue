<template>
  <view class="brew">
    <view class="scene" :class="'art' + Math.floor(s.draft.term / 6)" />
    <view class="top between">
      <view class="page-title">调配茶香</view>
      <view class="row">
        <button class="creative-link" @click="s.open('creative', s.draft)">AI 创作</button>
        <button class="round" aria-label="分享配方" @click="s.open('share', s.draft)">
          <Icon name="share" />
        </button>
      </view>
    </view>
    <view class="center song subtitle">
      {{ terms[s.draft.term].name }} · {{ tea.name }} × {{ scent.name }}
    </view>
    <view class="stage">
      <TeaCup :options="options" />
      <button class="rebrew" aria-label="重新注茶" @click="round++">
        <Icon name="drop" :size="17" />
        注茶
      </button>
    </view>
    <view class="pad">
      <view class="heading">
        <view class="title">选茶底</view>
        <button class="link" @click="s.open('tea', s.draft)">
          {{ tea.note }}
          <Icon name="right" :size="13" />
        </button>
      </view>
      <view class="grid">
        <button
          v-for="(item, i) in teas"
          :key="item.base"
          class="pick"
          :class="{ chosen: i === s.draft.tea }"
          :aria-pressed="i === s.draft.tea"
          @click="s.draft.tea = i"
        >
          <view
            class="ingredient"
            aria-hidden="true"
            :style="{ backgroundPosition: artPosition(i, 4) }"
          />
          {{ item.base }}
        </button>
      </view>
      <view class="heading">
        <view class="title">配空间香氛</view>
        <button class="link" @click="s.open('scent', s.draft)">
          {{ scent.note }}
          <Icon name="right" :size="13" />
        </button>
      </view>
      <view class="grid scents">
        <button
          v-for="(item, i) in scents"
          :key="item.base"
          class="pick"
          :class="{ chosen: i === s.draft.scent }"
          :aria-pressed="i === s.draft.scent"
          @click="s.draft.scent = i"
        >
          <view
            class="ingredient"
            aria-hidden="true"
            :style="{ backgroundPosition: artPosition(i, 3) }"
          />
          {{ item.base }}
        </button>
      </view>
      <view class="between strength">
        <view class="title">茶汤浓度</view>
        <view class="switch">
          <button
            v-for="(label, i) in levels"
            :key="label"
            :class="{ on: s.draft.strength === i }"
            @click="s.draft.strength = i"
          >
            {{ label }}
          </button>
        </view>
      </view>
      <view class="box">
        <view class="row song">
          <Icon name="cup" :size="19" />
          {{ tea.name }}
        </view>
        <view class="desc">{{ tea.recipe }}{{ strengthTip[s.draft.strength] }}{{ tea.step }}</view>
        <view class="row song">
          <Icon name="incense" :size="19" />
          {{ scent.name }}
        </view>
        <view class="desc">{{ scent.detail }} 香氛单独置于茶席一侧，不加入茶汤。</view>
      </view>
      <view class="actions">
        <button class="ghost" @click="s.open('note', s.draft)">写品鉴</button>
        <button class="btn" :disabled="s.saving" @click="s.toggle('recipes', s.draft)">
          <Icon :name="saved ? 'check' : 'saved'" :size="17" />
          {{ saved ? '已保存' : '保存配方' }}
        </button>
      </view>
    </view>
  </view>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import TeaCup from '@/components/TeaCup.vue'
import Icon from '@/components/Icon.vue'
import { useTea } from '@/stores/tea'
import { teas, scents, terms } from '@/domain/catalog'
import { levels, strengthTip } from '@/domain/diary'
const s = useTea()
const tea = computed(() => teas[s.draft.tea])
const scent = computed(() => scents[s.draft.scent])
const round = ref(0)
const options = computed(() => ({
  tea: s.draft.tea,
  strength: s.draft.strength,
  color: tea.value.color,
  round: round.value
}))
const saved = computed(() => s.has('recipes', s.draft))

/** 两张图集均按各自的目录顺序排成两行，茶汤颜色仍由茶底配方决定。 */
function artPosition(index: number, columns: number) {
  return `${((index % columns) / (columns - 1)) * 100}% ${index < columns ? 0 : 100}%`
}
</script>
<style scoped lang="scss">
.brew {
  position: relative;
  isolation: isolate;
}
.brew .scene {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  aspect-ratio: 1;
  opacity: 0.38;
  z-index: -1;
  mask-image: linear-gradient(#0009, #0007 47%, #0009 72%, transparent);
  -webkit-mask-image: linear-gradient(#0009, #0007 47%, #0009 72%, transparent);
}
.top {
  padding-bottom: 6px;
}
.creative-link {
  min-height: 36px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: #fffdf4e6;
  color: var(--jade);
  font-size: 13px;
  white-space: nowrap;
}
.subtitle {
  font-size: 15px;
  letter-spacing: 1px;
  margin: 8px 0 0;
}
.stage {
  position: relative;
}
.rebrew {
  position: absolute;
  bottom: 7%;
  right: var(--pad);
  padding: 8px 11px;
  gap: 3px;
  border-radius: 22px;
  border: 1px solid #cbd7c9;
  background: #fffdf5e6;
  color: var(--jade);
  font-size: 12px;
}
.heading {
  margin: 13px 0 9px;
}
.title {
  font-size: 17px;
}
.link {
  color: #7d704f;
  font-size: 12px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 9px;
}
.scents {
  grid-template-columns: repeat(3, 1fr);
}
@media (max-width: 359px) {
  .grid {
    column-gap: 5px;
  }
}
.pick {
  height: 46px;
  gap: 4px;
  font-size: 13px;
  white-space: nowrap;
  border-radius: 12px;
  border: 1px solid #d9decf;
  background: #fff9;
}
.ingredient {
  --size: clamp(25px, 8.2vw, 35px);
  width: var(--size);
  height: var(--size);
  flex: none;
  pointer-events: none;
  background: url('/static/art/tea-bases.webp') no-repeat;
  background-size: 400% 200%;
}
.scents .pick {
  gap: 8px;
}
.scents .ingredient {
  --size: 34px;
  background-image: url('/static/art/scents.webp');
  background-size: 300% 200%;
}
.pick.chosen {
  border-color: #356754;
  background: #e0ecdf;
  color: #1a4835;
  font-weight: 600;
}
.chosen .ingredient {
  animation: lift 0.4s ease-out;
}
@keyframes lift {
  40% {
    transform: translateY(-2px) rotate(-6deg) scale(1.1);
  }
}
.strength {
  margin: 20px 0;
}
.switch {
  border-radius: 22px;
  background: #eeeadd;
  display: flex;
  padding: 3px;
}
.switch button {
  height: 31px;
  width: clamp(48px, 14vw, 65px);
  border-radius: 22px;
  font-size: 13px;
}
.switch .on {
  background: var(--jade);
  color: white;
}
.desc {
  line-height: 1.85;
  font-size: 13px;
  color: #596759;
  margin-top: 8px;
}
.desc + .row {
  margin-top: 14px;
}
</style>
