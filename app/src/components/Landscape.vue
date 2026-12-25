<template>
  <view class="land">
    <view class="scene scenery" :class="'art' + season" :key="season" />
    <view class="haze" />
    <view class="weather" :class="'weather' + season" :key="'weather' + season">
      <view v-for="n in 21" :key="n" class="flake" :style="particles[n - 1]" />
    </view>
    <view class="shimmer">
      <view
        v-for="n in 6"
        :key="n"
        :style="{ left: ((n * 31) % 94) + '%', top: n * 13 + '%', animationDelay: -n * 1.47 + 's' }"
      />
    </view>
  </view>
</template>
<script setup lang="ts">
defineProps<{ season: number }>()
// 每个粒子的位移由合成层执行，滚动时无需逐帧向 WebView 发送坐标。
const particles = Array.from({ length: 21 }, (_, i) => ({
  left: ((i * 37) % 107) + '%',
  width: 2 + (i % 4) + 'px',
  height: 2 + (i % 4) + 'px',
  animationDuration: 6 + (i % 5) * 1.3 + 's',
  animationDelay: -((i * 3.218) % 12) + 's',
  opacity: 0.46 + (i % 4) * 0.14
}))
</script>
<style scoped lang="scss">
.land,
.scenery,
.haze,
.weather,
.shimmer {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}
.land {
  background: #f8efdb;
}
.scenery {
  animation:
    appear 0.7s both,
    breath 26s ease-in-out infinite alternate;
}
.haze {
  background:
    radial-gradient(ellipse 59% 62% at 16% 30%, #fff8e9ed 16%, #fff8e978 49%, transparent 90%),
    linear-gradient(180deg, #fffaf435, transparent 30%, transparent 79%, #faf8f130 90%, var(--paper));
}
.flake {
  position: absolute;
  top: -6%;
  background: #fff;
  border-radius: 100%;
  animation: fall linear infinite;
  box-shadow: 0 0 3px #fff9;
}
.weather0 .flake,
.weather2 .flake {
  background: #f7adab;
  width: 6px !important;
  height: 9px !important;
  border-radius: 85% 12% 85% 12%;
  box-shadow: none;
}
.weather2 .flake {
  background: #d08237;
}
.weather1 .flake {
  background: #ffeda3;
  box-shadow: 0 0 5px #fff9a4;
  animation-name: firefly;
}
.shimmer {
  top: 77%;
  bottom: 7%;
}
.shimmer view {
  position: absolute;
  width: 9%;
  height: 1px;
  background: linear-gradient(90deg, transparent, #fff, transparent);
  animation: glint 4s ease-in-out infinite;
}
@keyframes appear {
  from {
    opacity: 0.4;
  }
  to {
    opacity: 1;
  }
}
@keyframes breath {
  from {
    transform: scale(1.002);
  }
  to {
    transform: scale(1.055);
  }
}
@keyframes fall {
  0% {
    transform: translate(10px, 0) rotate(0deg);
  }
  40% {
    transform: translate(-24px, 158px) rotate(135deg);
  }
  80% {
    transform: translate(-11px, 354px) rotate(240deg);
  }
  100% {
    transform: translate(-51px, 560px) rotate(420deg);
  }
}
@keyframes firefly {
  0%,
  100% {
    transform: translate(0, 390px);
    opacity: 0;
  }
  50% {
    transform: translate(23px, 290px);
    opacity: 0.9;
  }
  85% {
    transform: translate(-33px, 180px);
    opacity: 0;
  }
}
@keyframes glint {
  0%,
  100% {
    opacity: 0.08;
    transform: translateX(-5px) scaleX(0.3);
  }
  45% {
    opacity: 0.87;
    transform: translateX(10px) scaleX(1.8);
  }
}
</style>
