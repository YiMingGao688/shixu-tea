<template>
  <view>
    <view class="top between">
      <view class="page-title">雅集</view>
      <text class="muted song">一盏茶的阅读时光</text>
    </view>
    <view class="pad">
      <button class="feature" @click="film = true">
        <view class="scene art1" />
        <view class="play center"><Icon name="play" :size="22" /></view>
        <view class="film-title song">一盏茶的诞生</view>
        <view class="desc">茶事短片 · 00:18</view>
      </button>
      <view class="choices">
        <button
          v-for="t in ['全部', '节气', '茶道', '香道']"
          :key="t"
          class="chip"
          :class="{ active: filter === t }"
          @click="filter = t"
        >
          {{ t }}
        </button>
      </view>
      <view :key="filter" class="rise">
        <button v-for="i in list" :key="i" class="story divide" @click="readArticle(i)">
          <view class="grow">
            <view class="muted">{{ articles[i].tag }} · 约 1 分钟</view>
            <view class="song name">{{ articles[i].title }}</view>
            <view class="muted summary">{{ articles[i].summary }}</view>
          </view>
          <view :class="['thumb', 'scene', 'art' + articles[i].season]" />
        </button>
      </view>
    </view>
    <view v-if="film" class="cinema" @click.self="film = false">
      <button class="round" aria-label="关闭短片" @click="film = false"><Icon name="close" /></button>
      <video
        class="movie"
        src="/static/art/tea.mp4"
        :autoplay="true"
        :controls="true"
        object-fit="contain"
      />
    </view>
  </view>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '@/components/Icon.vue'
import { articles } from '@/domain/library'
import { useTea } from '@/stores/tea'
const s = useTea()
const filter = ref('全部')
const film = ref(false)
function readArticle(index: number) {
  s.article = index
  s.open('article')
}
const list = computed(() =>
  articles.map((a, i) => i).filter((i) => filter.value === '全部' || articles[i].tag === filter.value)
)
</script>
<style scoped lang="scss">
.feature {
  position: relative;
  isolation: isolate;
  height: clamp(182px, 51vw, 239px);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: flex-end;
  padding: 20px;
  border-radius: 20px;
  overflow: hidden;
  color: white;
}
.feature .scene {
  position: absolute;
  top: -65%;
  left: 0;
  width: 100%;
  aspect-ratio: 1;
  z-index: -2;
}
.feature::before {
  position: absolute;
  inset: 0;
  content: '';
  background: linear-gradient(transparent 20%, #122e27c4);
  z-index: -1;
}
.film-title {
  font-size: 22px;
  letter-spacing: 2px;
}
.desc {
  font-size: 12px;
  margin-top: 7px;
  letter-spacing: 1px;
}
.play {
  margin: auto;
  position: absolute;
  inset: 0;
  border-radius: 50%;
  height: 48px;
  width: 48px;
  border: 1px solid #fff9;
  background: #20382b60;
  backdrop-filter: blur(6px);
}
.choices {
  margin: 22px 0 6px;
}
.chip {
  flex: 1;
  padding: 0 8px;
}
.story {
  width: 100%;
  padding: 18px 0;
  text-align: left;
  gap: 12px;
}
.name {
  font-size: 17px;
  line-height: 1.5;
  margin: 7px 0;
}
.story .muted {
  font-size: 12px;
}
.summary {
  line-height: 1.6;
}
.thumb {
  width: 27%;
  aspect-ratio: 1;
  border-radius: 14px;
}
.cinema {
  position: fixed;
  inset: 0;
  z-index: 12;
  background: #10281df5;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  margin: auto;
  max-width: 480px;
}
.cinema button {
  align-self: flex-end;
  margin: 0 5% 12px 0;
}
.movie {
  width: 100%;
  height: 64vh;
}
</style>
