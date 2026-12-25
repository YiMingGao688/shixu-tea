<template>
  <view class="cup-stage">
    <view class="shadow" />
    <view class="ceramic" :style="{ '--tea': options.color }">
      <view class="dish" />
      <view class="bowl" />
      <view
        :key="options.round + '-' + options.tea"
        class="liquid"
        :style="{ filter: 'brightness(' + [1.25, 1, 0.7][options.strength] + ')' }"
      />
    </view>
    <view class="vessel" :prop="options" :change:prop="renderCup.onChange" />
    <view class="mist">
      <view />
      <view />
      <view />
    </view>
    <view class="hint center">
      <Icon name="rotate" :size="16" />
      左右拖动赏盏
    </view>
  </view>
</template>
<script setup lang="ts">
import Icon from './Icon.vue'
defineProps<{ options: { tea: number; color: string; strength: number; round: number } }>()
</script>
<script module="renderCup" lang="renderjs">
import bridge from './bridge.js'
module.exports = bridge
</script>
<style scoped lang="scss">
.cup-stage {
  position: relative;
  height: clamp(220px, 64vw, 294px);
  overflow: hidden;
}
.vessel {
  position: absolute;
  inset: 0 0 15px;
  cursor: grab;
}
.vessel:active {
  cursor: grabbing;
}
.hint {
  position: absolute;
  bottom: 3px;
  font-size: 12px;
  color: #536456;
  gap: 5px;
  left: 0;
  right: 0;
  pointer-events: none;
}
.shadow {
  position: absolute;
  bottom: 17%;
  left: 24%;
  right: 24%;
  height: 34%;
  border-radius: 50%;
  background: #29443445;
  filter: blur(12px);
}
.mist {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.mist view {
  position: absolute;
  left: 47%;
  top: 30%;
  height: 60px;
  width: 28px;
  border-radius: 50%;
  border-left: 5px solid #fff;
  filter: blur(4px);
  animation: wisp 4s infinite;
}
.mist view:nth-child(2) {
  animation-delay: -1.6s;
  left: 56%;
}
.mist view:nth-child(3) {
  animation-delay: -2.8s;
  left: 41%;
}
@keyframes wisp {
  0% {
    opacity: 0;
  }
  35% {
    opacity: 0.8;
  }
  100% {
    transform: translate(-12px, -103px) scale(2);
    opacity: 0;
  }
}
.ceramic {
  position: absolute;
  inset: 0;
  animation: drift 7s infinite;
}
.cup-stage :deep(.hint) {
  display: none;
}
.ceramic .liquid {
  animation: fill 1.4s both;
}
@keyframes fill {
  from {
    transform: translateY(18px) scale(0.72);
    opacity: 0.2;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}
.cup-stage.has-gl .ceramic {
  display: none;
}
.cup-stage.has-gl .hint {
  display: flex;
}
.dish,
.bowl,
.liquid {
  position: absolute;
  border: 2px solid #c79c60;
  box-shadow:
    inset 2px 3px 8px #fff7,
    0 7px 7px #203f34a6;
  background: linear-gradient(110deg, #407467, #8fbba3, #214a40);
  border-radius: 50%;
}
.dish {
  width: 58%;
  left: 21%;
  height: 43%;
  top: 34%;
}
.bowl {
  width: 47%;
  left: 26.5%;
  height: 52%;
  top: 13%;
  border-radius: 46% 46% 45% 45% / 25% 25% 75% 75%;
}
.liquid {
  top: 14%;
  left: 27%;
  width: 46%;
  height: 27%;
  background: radial-gradient(ellipse at 33% 32%, #fff9, transparent 29%), var(--tea);
  border: 7px solid #ccdac1;
  transition:
    background 0.5s,
    filter 0.5s;
}
</style>
