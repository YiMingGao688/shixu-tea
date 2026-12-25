<template>
  <view class="home">
    <view class="hero" @touchstart="start" @touchmove="move" @touchend="end" @touchcancel="drag = 0">
      <Landscape :season="s.season" />
      <view class="toolbar between">
        <view class="wordmark row">
          <Icon name="logo" :size="27" :stroke="1.32" />
          <text class="song">时序茶事</text>
        </view>
        <view class="row">
          <button
            class="round"
            :class="{ playing: music }"
            :aria-label="music ? '关闭琴声' : '开启琴声'"
            @click="toggleMusic"
          >
            <Icon :name="music ? 'sound' : 'music'" :size="18" />
          </button>
          <button class="round" aria-label="打卡日历" @click="s.open('check')">
            <Icon name="calendar" :size="19" />
            <view v-if="!s.checked" class="dot" />
          </button>
        </view>
      </view>
      <view :key="s.index" class="copy">
        <view class="dateline song">
          {{
            isToday ? s.cal.yearName + ' · ' + s.cal.lunarDate : s.cal.dates[s.index].split('-').join(' . ')
          }}
        </view>
        <view class="callig">
          <text class="ink">{{ term.name }}</text>
          <text class="seal">{{ isToday ? '当令' : seasons[s.season] + '时' }}</text>
        </view>
        <view class="verse song">{{ term.line }}</view>
        <button class="explore" @click="s.open('term')">
          探节气
          <Icon name="arrow" :size="17" />
        </button>
      </view>
      <button v-if="!isToday" class="today" @click="s.preview(s.cal.index)">回到今日</button>
      <view class="dial">
        <view class="arch" />
        <view
          v-for="n in 51"
          :key="n"
          class="mark"
          :class="{ major: (n - 6) % 10 === 0 }"
          :style="marks[n - 1]"
        />
        <view class="pointer"><view /></view>
        <view
          class="terms"
          :class="{ moving: drag !== 0 }"
          :style="{ transform: 'translate3d(' + drag + 'px,0,0)' }"
        >
          <button
            v-for="pos in [-2, -1, 0, 1, 2]"
            :key="wrap(s.index + pos)"
            class="term song"
            :class="{ active: !pos, dim: Math.abs(pos) === 2 }"
            :style="{ marginTop: pos * pos * 4 + 'px' }"
            @click="pos ? s.preview(s.index + pos) : s.open('term')"
          >
            {{ terms[wrap(s.index + pos)].name }}
          </button>
        </view>
      </view>
    </view>
    <view class="pad">
      <view class="heading">
        <view class="title">
          <view class="motif" />
          {{ isToday ? '今日' : '时令' }}茶香
        </view>
        <button class="small-link" @click="s.turn++">
          <view :key="s.turn" :class="{ turn: s.turn }"><Icon name="swap" :size="15" /></view>
          换一组
        </button>
      </view>
      <view class="cards" :key="s.index + '-' + s.turn">
        <button
          v-for="(item, i) in [teas[s.rec.tea], scents[s.rec.scent]]"
          :key="item.name"
          class="pair-card"
          :class="{ inc: i === 1 }"
          @click="s.open(i ? 'scent' : 'tea')"
        >
          <view class="between tag">
            <view class="row">
              <Icon :name="i ? 'incense' : 'cup'" :size="16" />
              {{ i ? '宜闻' : '宜饮' }}
            </view>
            <Icon name="right" :size="14" />
          </view>
          <view class="pair-name song">{{ item.name }}</view>
          <view class="taste">{{ item.note }}</view>
          <view class="ring" />
          <view class="object" :class="'art' + i" />
          <view v-if="i === 0" class="steam">
            <view />
            <view />
          </view>
        </button>
      </view>
      <button class="checkin between" @click="s.open('check')">
        <view class="row">
          <view class="calendar center"><Icon name="calendar" :size="22" /></view>
          <view>
            <view class="song">{{ s.checked ? '今日已打卡' : '节气打卡' }}</view>
            <view class="muted">已记录 {{ s.diary.days.length }} 天茶事</view>
          </view>
        </view>
        <view class="check-btn row">
          {{ s.checked ? '看日历' : '去打卡' }}
          <Icon name="arrow" :size="16" />
        </view>
      </button>
      <view class="heading">
        <view class="title">
          <view class="motif" />
          节气小笺
        </view>
        <button class="small-link" @click="s.go('book')">
          逛雅集
          <Icon name="right" :size="13" />
        </button>
      </view>
      <button class="ritual" @click="s.open('term')">
        <view class="object art3" />
        <text class="para song grow">{{ term.ritual }}</text>
      </button>
    </view>
  </view>
</template>
<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useTea, notify } from '@/stores/tea'
import { terms, seasons, teas, scents, wrap } from '@/domain/catalog'
import Icon from '@/components/Icon.vue'
import Landscape from '@/components/Landscape.vue'
const s = useTea()
const term = computed(() => terms[s.index])
const isToday = computed(() => s.index === s.cal.index)
const marks = Array.from({ length: 51 }, (_, i) => ({
  left: i * 2 + '%',
  top: (i - 25) ** 2 * 0.04 + 'px',
  transform: 'rotate(' + (i - 25) * 0.56 + 'deg)'
}))
let x = 0,
  y = 0
const drag = ref(0)
function start(e: TouchEvent) {
  x = e.touches[0].clientX
  y = e.touches[0].clientY
  drag.value = 0
}
// 跟随横向手势移动刻度，纵向保留页面滚动。松手吸附一个节气，轻触刻度可直接跳转。
function move(e: TouchEvent) {
  const dx = e.touches[0].clientX - x,
    dy = e.touches[0].clientY - y
  if (Math.abs(dx) > Math.abs(dy) * 1.5) drag.value = Math.round(60 * Math.tanh(dx / 85))
}
function end(e: TouchEvent) {
  const dx = e.changedTouches[0].clientX - x,
    dy = e.changedTouches[0].clientY - y
  drag.value = 0
  if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.5) s.preview(s.index - Math.sign(dx))
}
const music = ref(false)
let audio: UniApp.InnerAudioContext | undefined
// 仅在主动点按后播放本地音轨。离开首页即释放播放器。
function toggleMusic() {
  if (!audio) {
    audio = uni.createInnerAudioContext()
    audio.loop = true
    audio.src = '/static/art/strings.wav'
    audio.onPlay(() => (music.value = true))
    audio.onPause(() => (music.value = false))
    audio.onError(() => {
      music.value = false
      notify('暂时无法播放琴声')
    })
  }
  if (music.value) audio.pause()
  else audio.play()
}
onBeforeUnmount(() => {
  audio?.destroy()
})
</script>
<style scoped lang="scss">
.hero {
  position: relative;
  isolation: isolate;
  height: calc(clamp(365px, 105vw, 493px) + var(--inset));
  overflow: hidden;
  touch-action: pan-y;
}
.hero :deep(.land) {
  bottom: 19px;
}
.toolbar {
  position: relative;
  padding: calc(16px + var(--inset)) var(--pad) 0;
}
.wordmark {
  font-size: 19px;
  letter-spacing: 2px;
  gap: 7px;
  color: #213f35;
}
.dot {
  position: absolute;
  top: 4px;
  right: 5px;
  background: #ba4630;
  border: 1px solid white;
  width: 7px;
  height: 7px;
  border-radius: 50%;
}
.playing {
  color: #fff;
  background: var(--jade);
  animation: pulse 1.6s infinite;
}
.copy {
  position: relative;
  width: fit-content;
  margin: clamp(26px, 7.8vw, 42px) 0 0 calc(var(--pad) + 6px);
  animation: reveal 0.7s both;
}
.dateline {
  font-size: 13px;
  letter-spacing: 1.6px;
  color: #4b5848;
}
.callig {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 8px 0 7px -5px;
  color: #193b31;
}
.callig .ink {
  font-size: clamp(62px, 18.8vw, 88px);
  letter-spacing: 3px;
  line-height: 1.08;
}
.callig .seal {
  transform: rotate(3deg);
  margin: 4px 0 0 -3px;
}
.verse {
  letter-spacing: 1.5px;
  font-size: 15px;
  text-shadow:
    0 0 6px #fff,
    0 0 10px #fffcf2;
}
.explore,
.today {
  border-radius: 30px;
  background: #244f40f5;
  color: #fffbeb;
  font-size: 13px;
  height: 35px;
  padding: 0 16px;
  gap: 10px;
  margin-top: 21px;
  font-family: var(--song);
  letter-spacing: 1.4px;
  box-shadow: 0 4px 10px #25402e15;
}
.explore {
  width: fit-content;
}
.today {
  position: absolute;
  right: 5%;
  bottom: 28%;
  background: #fffcf4e8;
  color: var(--jade);
  font-size: 12px;
}
.dial {
  position: absolute;
  bottom: 0;
  height: 81px;
  left: 0;
  right: 0;
  z-index: 1;
}
.arch {
  position: absolute;
  inset: 0 -39% auto;
  height: 267px;
  border-radius: 50%;
  background: var(--paper);
  border-top: 1px solid #b8985d91;
  box-shadow:
    0 -6px 0 #faf8f1aa,
    0 -7px 0 #ffffff88;
}
.mark {
  position: absolute;
  width: 1px;
  height: 5px;
  margin-top: 6px;
  background: #cdbc994e;
}
.mark.major {
  background: #ad874e;
  height: 10px;
}
.pointer {
  position: absolute;
  left: 50%;
  top: 1px;
  width: 12px;
  height: 12px;
  border: 1px solid #ad7939;
  background: #fcf8ea;
  transform: translate(-50%, -50%) rotate(45deg);
  padding: 2px;
}
.pointer view {
  background: #ad7939;
  height: 100%;
}
.terms {
  position: absolute;
  top: 16px;
  display: flex;
  width: 100%;
  padding: 0 1%;
  transition: transform 0.42s cubic-bezier(0.18, 0.85, 0.25, 1.1);
}
.terms.moving {
  transition: none;
}
.term {
  width: 20%;
  height: 45px;
  font-size: 15px;
  color: #667668;
  letter-spacing: 1.6px;
  animation: fade 0.45s;
}
.dim {
  opacity: 0.75;
}
.term.active {
  font-size: 21px;
  letter-spacing: 2px;
  color: var(--jade);
}
.term.active::before {
  content: '';
  position: absolute;
  bottom: -1px;
  width: 18px;
  height: 2px;
  background: #b38950;
  border-radius: 8px;
}
.heading:first-child {
  margin: 9px 0 12px;
}
.motif {
  width: 11px;
  height: 11px;
  background: var(--jade);
  transform: rotate(45deg);
  border-radius: 8px 1px;
  box-shadow:
    inset 0 0 0 2.4px var(--paper),
    0 0 0 1px var(--jade);
  margin: 0 3px;
}
.cards {
  display: flex;
  gap: 13px;
}
.pair-card {
  flex: 1;
  min-width: 0;
  display: block;
  text-align: left;
  height: clamp(187px, 50vw, 235px);
  padding: 15px 15px 0;
  position: relative;
  border-radius: 19px;
  overflow: hidden;
  background: linear-gradient(135deg, #edf2e4, #d7e6d7);
  box-shadow: inset 0 0 0 1px #81997824;
  animation: rise 0.55s both;
}
.pair-card.inc {
  background: linear-gradient(135deg, #f8efde, #efe0c6);
  box-shadow: inset 0 0 0 1px #ac865221;
  animation-delay: 0.07s;
}
.tag {
  font-size: 12px;
  letter-spacing: 2px;
  color: #4e7055;
}
.tag .row {
  gap: 5px;
}
.inc .tag {
  color: #946035;
}
.pair-name {
  font-size: clamp(17px, 4.7vw, 22px);
  letter-spacing: 1.4px;
  margin: 7px 0 4px;
  color: #223d31;
}
.inc .pair-name {
  color: #503d27;
}
.taste {
  font-size: 12px;
  color: #637261;
  letter-spacing: 1px;
}
.inc .taste {
  color: #876c4d;
}
.pair-card .object {
  position: absolute;
  bottom: -3%;
  right: -1%;
  width: 77%;
  animation: drift 6s ease-in-out infinite;
}
.inc .object {
  width: 74%;
  right: 0;
  animation-delay: -2s;
}
.ring {
  position: absolute;
  width: 84%;
  padding-bottom: 84%;
  border: 1px solid #fffc;
  right: -23%;
  bottom: -26%;
  border-radius: 50%;
  box-shadow:
    0 0 0 9px #ffffff33,
    0 0 0 18px #ffffff22;
}
.steam {
  position: absolute;
  left: 43%;
  bottom: 32%;
}
.steam view {
  position: absolute;
  width: 15px;
  height: 25px;
  border-left: 2px solid #fff9;
  border-radius: 50%;
  filter: blur(1.2px);
  animation: steam 3.4s infinite;
}
.steam view + view {
  animation-delay: -2s;
  left: 7px;
}
.checkin {
  margin: 15px 0 0;
  border: 1px solid #dddecf;
  background: linear-gradient(115deg, #fffcf5, #f1f1e7);
  border-radius: 17px;
  width: 100%;
  padding: 15px;
  text-align: left;
  font-size: 16px;
  letter-spacing: 1px;
}
.checkin .muted {
  font-size: 12px;
  margin-top: 4px;
  letter-spacing: 0.5px;
}
.calendar {
  width: 41px;
  height: 41px;
  background: #e6ebdc;
  border-radius: 50%;
  margin-right: 4px;
  color: var(--jade);
}
.check-btn {
  font-size: 13px;
  color: var(--jade);
}
.ritual {
  text-align: left;
  gap: 15px;
  justify-content: flex-start;
  width: 100%;
}
.ritual .object {
  width: 26%;
}
.turn {
  animation: spin 0.45s;
}
@keyframes reveal {
  from {
    opacity: 0;
    transform: translateX(-9px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@keyframes pulse {
  50% {
    box-shadow: 0 0 0 6px #fffcf13a;
  }
}
@keyframes steam {
  0% {
    transform: translate(0, 0);
    opacity: 0;
  }
  30% {
    opacity: 0.95;
  }
  100% {
    transform: translate(-9px, -52px) scale(1.8);
    opacity: 0;
  }
}
@media (max-width: 360px) {
  .copy {
    margin-top: 19px;
  }
  .pair-card {
    padding: 12px;
  }
  .pair-name {
    margin: 4px 0;
  }
  .explore {
    margin-top: 15px;
  }
  .pair-card .object {
    width: 80%;
  }
}
</style>
