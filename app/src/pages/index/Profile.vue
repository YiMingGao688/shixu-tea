<template>
  <view>
    <view class="top page-title">我的茶事</view>
    <view class="pad">
      <view class="profile">
        <view class="scene art0" />
        <view class="avatar center"><Icon name="logo" :size="37" :stroke="1.2" /></view>
        <view class="song name">{{ s.account || '品茶客' }}</view>
        <button class="link" @click="s.open('cloud')">
          {{ s.account ? '账号管理' : '登录 / 注册' }}
          <Icon name="right" :size="14" />
        </button>
      </view>
      <view class="stats box">
        <button v-for="item in rows.slice(0, 3)" :key="item.panel" @click="s.open(item.panel)">
          <text class="num">{{ item.count }}</text>
          <text class="muted">{{ item.title }}</text>
        </button>
      </view>
      <view class="heading">
        <view class="title">茶事手记</view>
        <button class="link" @click="s.open('note', s.draft)">
          <Icon name="edit" :size="16" />
          写品鉴
        </button>
      </view>
      <view class="box menu">
        <button v-for="item in rows" :key="item.panel" class="row" @click="s.open(item.panel)">
          <Icon :name="item.icon" :size="21" />
          <text class="grow">{{ item.title }}</text>
          <text class="muted">{{ item.count }}</text>
          <Icon name="right" :size="16" />
        </button>
      </view>
    </view>
  </view>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/Icon.vue'
import { useTea } from '@/stores/tea'
const s = useTea()
const rows = computed(
  () =>
    [
      { panel: 'check', icon: 'calendar', title: '打卡天数', count: s.diary.days.length },
      { panel: 'recipes', icon: 'saved', title: '我的配方', count: s.diary.recipes.length },
      { panel: 'favorites', icon: 'heart', title: '我的收藏', count: s.diary.favorites.length },
      { panel: 'notes', icon: 'book', title: '品鉴笔记', count: s.diary.notes.length },
      {
        panel: 'prefs',
        icon: 'settings',
        title: '茶香偏好',
        count: [s.diary.prefs.body, s.diary.prefs.family].filter(Boolean).join(' · ') || '随节气'
      }
    ] as const
)
</script>
<style scoped lang="scss">
.profile {
  padding: 22px 20px 35px;
  border-radius: 22px;
  overflow: hidden;
  position: relative;
  isolation: isolate;
}
.profile button {
  width: fit-content;
}
.profile .scene {
  position: absolute;
  inset: -39% 0 auto;
  aspect-ratio: 1;
  z-index: -2;
}
.profile::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(94deg, #faf3ddf7, transparent);
  z-index: -1;
}
.avatar {
  width: 62px;
  height: 62px;
  border-radius: 50%;
  background: #315e4b;
  color: #f4e7bb;
}
.name {
  font-size: 22px;
  margin-top: 8px;
}
.stats {
  margin: -21px 12px 0;
  position: relative;
  display: flex;
  padding: 13px 0;
  background: #fffef7ed;
  backdrop-filter: blur(8px);
}
.stats button {
  flex: 1;
  flex-direction: column;
  gap: 5px;
}
.stats button + button {
  border-left: 1px solid var(--line);
}
.num {
  font:
    26px Georgia,
    serif;
  color: var(--jade);
}
.menu {
  padding: 0 16px;
}
.menu button {
  width: 100%;
  font-size: 15px;
  gap: 12px;
  text-align: left;
  height: 58px;
  color: var(--jade);
}
.menu button + button {
  border-top: 1px solid var(--line);
}
</style>
