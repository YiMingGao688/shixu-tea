<template>
  <view class="overlay" :class="{ 'center-overlay': centered }" @click.self="close">
    <view
      class="sheet"
      :class="{ 'center-dialog': centered }"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheet-title"
    >
      <view class="bar between">
        <view id="sheet-title" class="title">
          {{ s.panel === 'cloud' && !s.account ? '登录 / 注册' : s.panel && titles[s.panel] }}
        </view>
        <button class="round" aria-label="关闭" @click="close"><Icon name="close" :size="17" /></button>
      </view>
      <view class="inner">
        <template v-if="s.panel === 'term'">
          <view class="cover scene" :class="'art' + Math.floor(p.term / 6)">
            <view class="ink">{{ term.name }}</view>
            <view class="song">{{ s.cal.dates[p.term].split('-').join(' . ') }}</view>
          </view>
          <view class="sub">物候 · {{ term.line }}</view>
          <view class="para">{{ term.nature }}</view>
          <view class="sub">岁时风俗</view>
          <view class="para">{{ term.custom }}</view>
          <view class="sub">日常起居</view>
          <view class="para">{{ term.ritual }}</view>
          <button class="box pair between" @click="s.open('tea', p)">
            <view class="row">
              <Icon name="brew" />
              {{ tea.name }} × {{ scent.name }}
            </view>
            <Icon name="right" :size="16" />
          </button>
          <view class="actions">
            <button class="ghost" @click="viewSeason">看此节气</button>
            <button class="btn" @click="s.mix(p)">去调配</button>
          </view>
        </template>
        <template v-if="s.panel === 'tea' || s.panel === 'scent'">
          <view class="hero" :class="{ inc: !isTea }">
            <view class="object" :class="isTea ? 'art0' : 'art1'" />
            <view class="badge">{{ term.name }} · {{ isTea ? '宜饮' : '宜闻' }}</view>
            <view class="name song">{{ isTea ? tea.name : scent.name }}</view>
            <view class="muted">{{ isTea ? tea.note : scent.note }}</view>
          </view>
          <view class="choices">
            <button class="chip" :class="{ active: isTea }" @click="s.open('tea', p)">茶饮配方</button>
            <button class="chip" :class="{ active: !isTea }" @click="s.open('scent', p)">香氛搭配</button>
          </view>
          <template v-if="isTea">
            <view class="sub">一人份 · {{ levels[p.strength] }}</view>
            <view class="para">{{ tea.recipe }}{{ strengthTip[p.strength] }}</view>
            <view class="sub">冲泡方法</view>
            <view class="para">{{ tea.step }}</view>
          </template>
          <template v-else>
            <view class="sub">空间闻香</view>
            <view class="para">
              将{{ scent.name }}香片置于茶席一侧，先品茶，再闻香。香氛与茶具分开，不放入饮品。
            </view>
          </template>
          <view class="sub">{{ tea.name }} × {{ scent.name }}</view>
          <view class="para">{{ scent.detail }}</view>
          <view class="actions">
            <button class="ghost" :disabled="s.saving" @click="s.toggle('favorites', p)">
              <Icon name="heart" :size="17" />
              {{ s.has('favorites', p) ? '已收藏' : '收藏组合' }}
            </button>
            <button class="btn" @click="s.mix(p)">去调配</button>
          </view>
        </template>
        <template v-if="s.panel === 'check'">
          <view class="between">
            <view class="sub">{{ terms[s.cal.index].name }} · 已打卡 {{ s.diary.days.length }} 天</view>
            <text class="muted">{{ s.cal.lunarDate }}</text>
          </view>
          <view class="box">
            <view class="between month">
              <button aria-label="上一月" @click="offset--"><Icon name="left" :size="17" /></button>
              <text>{{ calendar.year }} 年 {{ calendar.month }} 月</text>
              <button aria-label="下一月" :disabled="offset === 0" @click="offset++">
                <Icon name="right" :size="17" />
              </button>
            </view>
            <view class="days">
              <text v-for="d in '日一二三四五六'" :key="d" class="muted">{{ d }}</text>
              <view v-for="i in calendar.first" :key="'blank' + i" />
              <view
                v-for="(date, i) in calendar.dates"
                :key="date"
                class="day"
                :class="{ now: date === s.cal.today, done: s.diary.days.includes(date) }"
              >
                {{ i + 1 }}
              </view>
            </view>
          </view>
          <view class="actions">
            <button class="ghost" @click="s.open('note', s.draft)">写品鉴</button>
            <button class="btn" :disabled="s.checked || s.saving" @click="markToday">
              <Icon v-if="s.checked" name="check" :size="17" />
              {{ s.checked ? '已打卡' : '今日打卡' }}
            </button>
          </view>
        </template>
        <template v-if="s.panel === 'prefs'">
          <view class="muted">按个人感受选择，下一组茶香会优先匹配你的偏好。</view>
          <view class="sub">适合自己的茶感</view>
          <view class="choices">
            <button
              v-for="v in ['', '轻盈', '醇和', '温润']"
              :key="v"
              class="chip"
              :class="{ active: v === prefs.body }"
              @click="prefs.body = v"
            >
              {{ v || '随节气' }}
            </button>
          </view>
          <view class="sub">喜欢的香调</view>
          <view class="choices">
            <button
              v-for="v in ['', '花香', '木质', '草木']"
              :key="v"
              class="chip"
              :class="{ active: v === prefs.family }"
              @click="prefs.family = v"
            >
              {{ v || '随节气' }}
            </button>
          </view>
          <view class="actions">
            <button class="btn" :disabled="s.saving" @click="savePrefs">保存并看推荐</button>
          </view>
        </template>
        <template v-if="s.panel === 'note'">
          <view class="sub">{{ tea.name }} × {{ scent.name }}</view>
          <view class="muted">{{ s.cal.today }} · {{ levels[p.strength] }}茶汤</view>
          <textarea
            v-model="note"
            class="writing"
            maxlength="500"
            placeholder="茶汤入口是什么味道？留下今日的一点感受……"
          />
          <view class="muted count">{{ note.length }} / 500</view>
          <view class="actions">
            <button class="btn" :disabled="!note.trim() || s.saving" @click="saveNote">保存笔记</button>
          </view>
        </template>
        <template v-if="s.panel === 'notes'">
          <view v-if="!s.diary.notes.length" class="empty">还没有笔记，来记下第一口茶。</view>
          <view v-for="item in s.diary.notes" :key="item.id" class="box entry">
            <view class="between">
              <text class="muted">{{ item.date }}</text>
              <button class="small-link" :disabled="s.saving" @click="removeNote(item.id)">删除</button>
            </view>
            <button class="link" @click="s.mix(item.blend)">
              {{ teas[item.blend.tea].name }} × {{ scents[item.blend.scent].name }}
              <Icon name="right" :size="14" />
            </button>
            <view class="para note">{{ item.text }}</view>
          </view>
          <view class="actions"><button class="btn" @click="s.open('note', s.draft)">写品鉴</button></view>
        </template>
        <template v-if="s.panel === 'favorites' || s.panel === 'recipes'">
          <view v-if="!s.diary[list].length" class="empty">
            这里还没有{{ list === 'favorites' ? '收藏的组合' : '保存的配方' }}。
          </view>
          <view class="box entry" v-for="item in s.diary[list]" :key="blendKey(item)">
            <view class="between">
              <text class="muted">{{ terms[item.term].name }} · {{ levels[item.strength] }}</text>
              <button class="small-link" :disabled="s.saving" @click="s.toggle(list, item)">移除</button>
            </view>
            <button class="between recipe" @click="s.mix(item)">
              {{ teas[item.tea].name }} × {{ scents[item.scent].name }}
              <Icon name="right" :size="16" />
            </button>
          </view>
          <view class="actions">
            <button class="btn" @click="s.go(list === 'favorites' ? 'home' : 'brew')">
              {{ list === 'favorites' ? '看看推荐' : '去调配' }}
            </button>
          </view>
        </template>
        <template v-if="s.panel === 'article'">
          <view class="scene cover" :class="'art' + article.season" />
          <view class="sub">{{ article.title }}</view>
          <view class="para paragraph" v-for="para in article.body" :key="para">{{ para }}</view>
        </template>
        <Poster v-if="s.panel === 'share'" />
        <Creative v-if="s.panel === 'creative'" />
        <Account v-if="s.panel === 'cloud'" />
      </view>
    </view>
  </view>
</template>
<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useTea, notify, type Panel } from '@/stores/tea'
import { terms, teas, scents } from '@/domain/catalog'
import { blendKey, levels, strengthTip } from '@/domain/diary'
import { dateKey } from '@/domain/calendar'
import { articles } from '@/domain/library'
import Icon from '@/components/Icon.vue'
import Poster from './Poster.vue'
import Account from './Account.vue'
import Creative from './Creative.vue'

const titles: Record<Panel, string> = {
  term: '节气小笺',
  tea: '时令茶香',
  scent: '时令茶香',
  check: '节气打卡',
  prefs: '茶香偏好',
  note: '写品鉴',
  notes: '品鉴笔记',
  favorites: '我的收藏',
  recipes: '我的配方',
  article: '雅集 · 阅读',
  share: '茶香分享笺',
  creative: 'AI 茶香创作',
  cloud: '账号管理'
}
const s = useTea()
const centered = computed(() => s.panel === 'cloud' || s.panel === 'creative')
let isOpen = true
onBeforeUnmount(() => {
  isOpen = false
})
const p = s.selected
const term = terms[p.term],
  tea = teas[p.tea],
  scent = scents[p.scent],
  article = articles[s.article]
const isTea = s.panel === 'tea'
const list = s.panel === 'favorites' ? 'favorites' : 'recipes'
const prefs = ref({ ...s.diary.prefs })
const note = ref('')
const offset = ref(0)
const calendar = computed(() => {
  const date = new Date()
  const start = new Date(date.getFullYear(), date.getMonth() + offset.value, 1)
  const year = start.getFullYear(),
    month = start.getMonth() + 1
  const dates = Array.from({ length: new Date(year, month, 0).getDate() }, (_, i) =>
    dateKey(new Date(year, month - 1, i + 1))
  )
  return { year, month, dates, first: start.getDay() }
})
function close() {
  s.panel = null
}
function viewSeason() {
  s.go('home')
  s.preview(p.term)
}
function markToday() {
  offset.value = 0
  s.checkIn()
}
async function savePrefs() {
  if ((await s.save({ ...s.diary, prefs: { ...prefs.value } })) && isOpen) {
    s.turn = 0
    s.go('home')
  }
}
async function saveNote() {
  if (!note.value.trim()) return
  const item = {
    id: Date.now().toString(),
    date: dateKey(new Date()),
    blend: { ...p },
    text: note.value.trim()
  }
  if (await s.save({ ...s.diary, notes: [item, ...s.diary.notes] })) {
    if (isOpen) s.open('notes')
    notify('笔记已保存')
  }
}
function removeNote(id: string) {
  uni.showModal({
    title: '删除这篇笔记？',
    content: '删除后无法恢复。',
    success: async (r) => {
      if (r.confirm && isOpen) await s.save({ ...s.diary, notes: s.diary.notes.filter((x) => x.id !== id) })
    }
  })
}
</script>
<style scoped lang="scss">
.overlay {
  position: absolute;
  inset: 0;
  background: #0c271e61;
  display: flex;
  align-items: flex-end;
  z-index: 10;
  animation: fade 0.22s;
  backdrop-filter: blur(4px);
}
.sheet {
  width: 100%;
  max-height: calc(95% - var(--inset));
  display: flex;
  flex-direction: column;
  background: var(--paper);
  border-radius: 27px 27px 0 0;
  animation: slide 0.34s cubic-bezier(0.2, 0.8, 0.25, 1);
}
// 账号和创作对话框共用居中布局，内容区可滚动以适配小屏和软键盘。
.center-overlay {
  align-items: center;
  justify-content: center;
  padding: calc(var(--inset) + 16px) var(--pad) calc(var(--safe) + 16px);
}
.center-dialog {
  max-width: 360px;
  max-height: 100%;
  min-height: 0;
  border: 1px solid var(--line);
  border-radius: 22px;
  box-shadow: 0 16px 48px #142d2440;
  animation: dialog-appear 0.22s ease-out both;
}
.center-dialog .bar {
  padding-top: 20px;
}
.center-dialog .inner {
  min-height: 0;
  padding-bottom: 22px;
}
@keyframes dialog-appear {
  from {
    transform: scale(0.97);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
@keyframes slide {
  from {
    transform: translateY(65px);
    opacity: 0.45;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}
.bar {
  padding: 18px var(--pad) 14px;
  flex: none;
}
.bar .round {
  border: 1px solid var(--line);
  background: #eeeade;
  height: 32px;
  width: 32px;
}
.inner {
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0 var(--pad) calc(var(--safe) + 26px);
}
.cover {
  height: 160px;
  border-radius: 17px;
  background-size: 201% auto;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-left: 20px;
  box-shadow: inset 130px 0 85px -30px #fff8e3e0;
}
.cover.art0,
.cover.art1 {
  background-position-y: 27%;
}
.cover.art2,
.cover.art3 {
  background-position-y: 95%;
}
.cover .ink {
  font-size: 54px;
}
.pair,
.recipe {
  margin-top: 16px;
  width: 100%;
  font: 16px var(--song);
}
.hero {
  position: relative;
  overflow: hidden;
  padding: 22px 16px;
  border-radius: 16px;
  background: #e4ecdd;
  margin-bottom: 17px;
}
.hero.inc {
  background: #f4e9d7;
}
.hero .object {
  position: absolute;
  right: 4px;
  top: 2%;
  height: 96%;
}
.name {
  font-size: 23px;
  letter-spacing: 1px;
  margin: 9px 0 5px;
}
.chip {
  padding: 0 12px;
}
.days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  gap: 8px 0;
}
.now {
  border: 1px solid var(--jade);
}
.day {
  width: 31px;
  height: 31px;
  line-height: 31px;
  border-radius: 50%;
  margin: auto;
}
.done {
  background: var(--jade);
  color: white;
  animation: rise 0.4s;
}
.month {
  font: 17px var(--song);
  margin-bottom: 16px;
}
.month button {
  width: 34px;
  height: 34px;
}
.writing {
  height: 162px;
  padding: 12px 14px;
  width: 100%;
  background: #fffdf5;
  border-radius: 12px;
  border: 1px solid var(--line);
  line-height: 1.8;
  margin: 16px 0 5px;
  font-size: 15px;
}
.count {
  text-align: right;
}
.entry {
  margin-top: 9px;
}
.note {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.paragraph {
  margin-bottom: 15px;
}
</style>
