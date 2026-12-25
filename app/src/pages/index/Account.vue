<template>
  <view>
    <template v-if="!s.account">
      <view class="auth-switch">
        <button
          v-for="label in ['登录', '注册']"
          :key="label"
          class="auth-mode"
          :class="{ active: mode === label }"
          :aria-pressed="mode === label"
          :disabled="busy"
          @click="mode = label"
        >
          {{ label }}
        </button>
      </view>
      <view class="field-label">账号</view>
      <input
        v-model="name"
        aria-label="账号"
        :placeholder="mode === '注册' ? '4 至 24 位字母、数字或下划线' : '请输入账号'"
        maxlength="24"
      />
      <view class="field-label">密码</view>
      <input
        v-model="password"
        aria-label="密码"
        :password="true"
        :placeholder="mode === '注册' ? '8 至 48 个字符' : '请输入密码'"
        maxlength="48"
        @confirm="auth"
      />
      <view class="actions">
        <button class="btn" :disabled="busy" @click="auth">{{ mode }}</button>
      </view>
    </template>
    <template v-else>
      <view class="sub">{{ s.account }}</view>
      <view v-if="s.temporary" class="muted">演示服务重启后会清空数据。</view>
      <button class="logout link" @click="s.endSession()">退出登录</button>
    </template>
    <view v-if="message" class="tip error">{{ message }}</view>
  </view>
</template>
<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useTea, notify } from '@/stores/tea'
import { request, type AuthResult } from '@/api/backup'
const s = useTea()
const name = ref(''),
  password = ref(''),
  mode = ref('登录'),
  busy = ref(false),
  message = ref('')
let isOpen = true
onBeforeUnmount(() => {
  isOpen = false
})
async function auth() {
  if (busy.value) return
  if (!/^[a-zA-Z0-9_]{4,24}$/.test(name.value) || password.value.trim().length < 8) {
    message.value = '请检查账号格式和密码长度'
    return
  }
  const registering = mode.value === '注册'
  busy.value = true
  message.value = ''
  try {
    const result = await request<AuthResult>(registering ? 'register' : 'login', 'POST', {
      name: name.value,
      password: password.value
    })
    if (isOpen && (await s.startSession(result, () => isOpen))) notify('登录成功')
  } catch (e) {
    message.value = (e as Error).message
  } finally {
    busy.value = false
  }
}
</script>
<style scoped>
.auth-switch {
  display: flex;
  gap: 4px;
  padding: 4px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: #eeeade;
}
.auth-mode {
  flex: 1;
  min-height: 36px;
  border-radius: 10px;
  color: var(--muted);
}
.auth-mode.active {
  background: var(--jade);
  color: var(--paper);
}
.field-label {
  margin: 14px 0 6px;
  color: var(--jade);
  font-size: 13px;
}
input {
  background: #fffdf8;
  height: 48px;
  line-height: 48px;
  padding: 0 14px;
  border: 1px solid var(--line);
  border-radius: 12px;
  font-size: 14px;
}
.tip {
  margin-top: 14px;
  line-height: 1.8;
  font-size: 13px;
}
.error {
  color: #a73627;
}
.logout {
  margin: 15px auto 0;
}
</style>
