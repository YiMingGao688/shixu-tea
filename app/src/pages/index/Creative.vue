<template>
  <view v-if="previewing">
    <button class="link edit-card" @click="previewing = false">
      <Icon name="left" :size="15" />
      返回编辑
    </button>
    <Poster :greeting="card" />
  </view>
  <view v-else>
    <view class="creative-tabs">
      <button
        v-for="item in modes"
        :key="item.value"
        class="creative-tab"
        :class="{ active: kind === item.value }"
        :aria-pressed="kind === item.value"
        :disabled="busy"
        @click="selectKind(item.value)"
      >
        {{ item.label }}
      </button>
    </view>
    <view class="creative-context">
      <view class="scene creative-scene" :class="'art' + Math.floor(blend.term / 6)" />
      <view class="context-copy">
        <view class="ink context-term">{{ term.name }}</view>
        <view class="context-pair">{{ tea.name }} · {{ scent.name }}</view>
      </view>
    </view>
    <view v-if="isGreeting" class="choices audience-choices">
      <button
        v-for="item in audiences"
        :key="item.value"
        class="chip"
        :class="{ active: audience === item.value }"
        :aria-pressed="audience === item.value"
        :disabled="busy"
        @click="audience = item.value"
      >
        {{ item.label }}
      </button>
    </view>
    <view class="creative-editor" :class="{ writing: busy }">
      <input
        v-model="draft.title"
        aria-label="作品标题"
        placeholder="标题"
        maxlength="14"
        :disabled="busy"
      />
      <textarea
        v-model="draft.body"
        class="creative-body"
        :class="{ short: isGreeting }"
        aria-label="作品正文"
        placeholder="正文"
        :maxlength="isGreeting ? 48 : 84"
        :disabled="busy"
      />
    </view>
    <view v-if="error" class="creative-error" role="status">{{ error }}</view>
    <view class="actions">
      <button class="ghost" :disabled="busy" @click="generate">
        <view v-if="busy" class="creative-loader" />
        {{ busy ? '生成中…' : generated[kind] ? '再生成一次' : 'AI 生成' }}
      </button>
      <button class="btn" :disabled="busy || !canUse" @click="useDraft">
        {{ isGreeting ? '预览贺卡' : '复制文案' }}
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import Icon from '@/components/Icon.vue'
import Poster from './Poster.vue'
import { terms, teas, scents } from '@/domain/catalog'
import type { Audience, CreativeDraft, CreativeKind } from '@/domain/creative'
import { useTea } from '@/stores/tea'

const store = useTea()
const blend = { ...store.selected }
const term = terms[blend.term]
const tea = teas[blend.tea]
const scent = scents[blend.scent]
const modes: { value: CreativeKind; label: string }[] = [
  { value: 'TEA_COPY', label: '茶饮文案' },
  { value: 'GREETING', label: '节气贺卡' }
]
const audiences: { value: Audience; label: string }[] = [
  { value: 'GENERAL', label: '日常分享' },
  { value: 'FRIEND', label: '送朋友' },
  { value: 'FAMILY', label: '送家人' }
]
const kind = ref<CreativeKind>('TEA_COPY')
const audience = ref<Audience>('GENERAL')
const drafts = reactive<Record<CreativeKind, CreativeDraft>>({
  TEA_COPY: {
    title: term.name + '茶香',
    body: term.line + '。沏一盏' + tea.name + '，茶席旁添一缕' + scent.name + '。'
  },
  GREETING: { title: term.name + '安好', body: '把一盏茶的暖意送给你，愿今日有闲，也有好心情。' }
})
const generated = reactive({ TEA_COPY: false, GREETING: false })
const busy = ref(false)
const error = ref('')
const previewing = ref(false)
const card = ref<CreativeDraft>({ title: '', body: '' })
const draft = computed(() => drafts[kind.value])
const isGreeting = computed(() => kind.value === 'GREETING')
const canUse = computed(() => !!(draft.value.title.trim() && draft.value.body.trim()))
let isOpen = true
onBeforeUnmount(() => {
  isOpen = false
})

function selectKind(value: CreativeKind) {
  kind.value = value
  error.value = ''
}

// 默认草稿和用户已有的编辑可继续使用，只有生成成功才替换正文。
async function generate() {
  if (busy.value) return
  const requested = kind.value
  busy.value = true
  error.value = ''
  try {
    const result = await store.generateDraft(requested, audience.value, blend)
    if (result && isOpen) {
      drafts[requested] = result
      generated[requested] = true
    }
  } catch (e) {
    if (isOpen) error.value = (e as Error).message
  } finally {
    if (isOpen) busy.value = false
  }
}

function useDraft() {
  if (!canUse.value || busy.value) return
  const title = draft.value.title.trim()
  const body = draft.value.body.trim()
  if (isGreeting.value) {
    card.value = { title, body }
    previewing.value = true
  } else {
    uni.setClipboardData({ data: title + '\n\n' + body })
  }
}
</script>

<style scoped lang="scss">
.creative-tabs {
  display: flex;
  gap: 4px;
  padding: 4px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: #eeeade;
}
.creative-tab {
  flex: 1;
  min-height: 36px;
  border-radius: 10px;
  color: var(--muted);
}
.creative-tab.active {
  background: var(--jade);
  color: var(--paper);
}
.creative-context {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  margin: 14px 0;
  border: 1px solid var(--line);
  border-radius: 16px;
}
.creative-scene {
  position: absolute;
  inset: 0;
  z-index: -2;
  background-size: 200% auto;
}
.context-copy {
  padding: 13px 14px;
  background: linear-gradient(90deg, #f9f3e2f5, #f9f3e2d9 54%, #f9f3e200);
}
.context-term {
  margin-bottom: 3px;
  color: var(--jade);
  font-size: 26px;
  line-height: 1.15;
}
.context-pair {
  font-size: 12px;
  color: #415d50;
}
.audience-choices {
  gap: 6px;
  margin-bottom: 12px;
}
.audience-choices .chip {
  min-height: 32px;
  padding: 0 9px;
  font-size: 12px;
}
.creative-editor {
  padding: 12px 13px 10px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: #fffdf8;
  transition: opacity 0.2s;
}
.creative-editor.writing {
  opacity: 0.65;
}
.creative-editor input {
  height: 28px;
  color: var(--jade);
  font-family: var(--song);
  font-size: 17px;
}
.creative-body {
  display: block;
  width: 100%;
  height: 112px;
  margin-top: 7px;
  font-size: 14px;
  line-height: 1.55;
}
.creative-body.short {
  height: 76px;
}
.creative-error {
  margin-top: 10px;
  color: #a73627;
  font-size: 13px;
}
.creative-loader {
  width: 12px;
  height: 12px;
  border: 1px solid var(--line);
  border-top-color: var(--jade);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
.edit-card {
  margin-bottom: 8px;
}
</style>
