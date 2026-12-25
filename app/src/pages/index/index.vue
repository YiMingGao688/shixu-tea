<template>
  <view class="frame">
    <view :key="s.tab" class="screen" :class="{ rise: s.tab !== 'home' && s.tab !== 'brew' }">
      <Home v-if="s.tab === 'home'" />
      <Seasons v-else-if="s.tab === 'season'" />
      <Brew v-else-if="s.tab === 'brew'" />
      <Library v-else-if="s.tab === 'book'" />
      <Profile v-else />
    </view>
    <view class="nav">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        :class="{ main: tab.id === 'brew', active: s.tab === tab.id }"
        @click="s.go(tab.id)"
      >
        <view class="symbol center">
          <Icon :name="tab.id" :size="tab.id === 'brew' ? 29 : 24" :stroke="1.42" />
        </view>
        <text>{{ tab.label }}</text>
      </button>
    </view>
    <Sheets v-if="s.panel" :key="s.panel" />
  </view>
</template>
<script setup lang="ts">
import { onShow, onBackPress } from '@dcloudio/uni-app'
import { onUnmounted } from 'vue'
import { useTea, type Tab } from '@/stores/tea'
import Icon from '@/components/Icon.vue'
import Home from './Home.vue'
import Seasons from './Seasons.vue'
import Brew from './Brew.vue'
import Library from './Library.vue'
import Profile from './Profile.vue'
import Sheets from './Sheets.vue'

const s = useTea()
const tabs: { id: Tab; label: string }[] = [
  { id: 'home', label: '首页' },
  { id: 'season', label: '节气' },
  { id: 'brew', label: '调配' },
  { id: 'book', label: '雅集' },
  { id: 'user', label: '我的' }
]
onShow(s.refresh)
const rollover = setInterval(s.refresh, 60000)
onUnmounted(() => clearInterval(rollover))
onBackPress(() => {
  if (s.panel) {
    s.panel = null
    return true
  }
  if (s.tab !== 'home') {
    s.go('home')
    return true
  }
  return false
})
</script>
<style scoped lang="scss">
.nav {
  position: absolute;
  inset: auto 0 0;
  z-index: 3;
  height: var(--tab);
  padding: 0 2% var(--safe);
  background: #fdfcf7f7;
  display: flex;
  border-top: 1px solid #d7d9cb88;
  box-shadow: 0 -6px 26px #40553a08;
  backdrop-filter: blur(14px);
}
.nav button {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  letter-spacing: 1.5px;
  color: #767d72;
  overflow: visible;
  padding-top: 2px;
}
.symbol {
  width: 30px;
  height: 27px;
  transition: transform 0.3s;
}
.nav .active,
.nav .main {
  color: var(--jade);
  font-weight: 600;
}
.active .symbol {
  transform: translateY(-2px) scale(1.05);
}
.nav .main .symbol {
  border-radius: 50%;
  width: 51px;
  height: 51px;
  background: linear-gradient(135deg, #497460, #1e483c);
  color: #ffedc2;
  margin-top: -24px;
  border: 1px solid #406752;
  box-shadow:
    0 0 0 5px #fdfcf7,
    0 4px 15px #183b3230,
    inset 0 0 0 3px #396051,
    inset 0 0 0 4px #e1ce9052;
}
.nav .main.active .symbol {
  transform: translateY(-2px) rotate(-7deg);
}
</style>
