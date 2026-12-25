import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { almanac, dateKey } from '@/domain/calendar'
import { recommend, wrap } from '@/domain/catalog'
import { blankDiary, blendKey, validDiary, type Blend, type Diary } from '@/domain/diary'
import { request, RequestError, type AuthResult, type Backup } from '@/api/backup'
import type { Audience, CreativeDraft, CreativeKind } from '@/domain/creative'

export type Tab = 'home' | 'season' | 'brew' | 'book' | 'user'
export type Panel =
  | 'term'
  | 'tea'
  | 'scent'
  | 'check'
  | 'prefs'
  | 'note'
  | 'notes'
  | 'favorites'
  | 'recipes'
  | 'share'
  | 'creative'
  | 'article'
  | 'cloud'
const personalPanels: Panel[] = ['prefs', 'note', 'notes', 'favorites', 'recipes', 'share', 'creative']
export const notify = (title: string) => uni.showToast({ title, icon: 'none', duration: 1600 })
export const useTea = defineStore('tea', () => {
  const cal = ref(almanac(new Date()))
  const index = ref(cal.value.index)
  const tab = ref<Tab>('home')
  const panel = ref<Panel | null>(null)
  const diary = ref<Diary>(blankDiary())
  const turn = ref(0)
  const article = ref(0)
  const rec = computed<Blend>(() => ({
    ...recommend(index.value, diary.value.prefs, turn.value),
    strength: 1
  }))
  const draft = ref<Blend>({ ...rec.value })
  const selected = ref<Blend>({ ...rec.value })
  const checked = computed(() => diary.value.days.includes(cal.value.today))
  const season = computed(() => Math.floor(index.value / 6))
  const account = ref('')
  const token = ref('')
  const temporary = ref(false)
  const saving = ref(false)
  let revision = ''

  function readDiary(snapshot: Backup) {
    if (typeof snapshot.revision !== 'string' || (snapshot.diary !== null && !validDiary(snapshot.diary))) {
      throw new Error('手记数据无法读取，请稍后重试')
    }
    diary.value = snapshot.diary ?? blankDiary()
    revision = snapshot.revision
  }

  /** 旧版同账号缓存只在服务端尚无手记时导入。游客缓存和已有服务端记录均保留。 */
  async function startSession(result: AuthResult, isOpen: () => boolean) {
    let snapshot = await request<Backup>('diary', 'GET', undefined, result.token)
    if (!isOpen()) return false
    if (!result.temporary && snapshot.diary === null && snapshot.revision === 'empty') {
      const legacy = uni.getStorageSync('shixu.diary.v1.' + result.id)
      if (
        validDiary(legacy) &&
        (legacy.days.length ||
          legacy.recipes.length ||
          legacy.favorites.length ||
          legacy.notes.length ||
          legacy.prefs.body ||
          legacy.prefs.family)
      ) {
        try {
          snapshot = await request<Backup>(
            'diary',
            'PUT',
            { diary: legacy, revision: snapshot.revision },
            result.token
          )
        } catch (e) {
          if (!(e instanceof RequestError) || e.status !== 409) throw e
          snapshot = await request<Backup>('diary', 'GET', undefined, result.token)
        }
      }
    }
    if (!isOpen()) return false
    readDiary(snapshot)
    account.value = result.name
    token.value = result.token
    temporary.value = result.temporary
    turn.value = 0
    panel.value = null
    return true
  }

  function endSession() {
    token.value = ''
    account.value = ''
    temporary.value = false
    diary.value = blankDiary()
    revision = ''
    turn.value = 0
    panel.value = null
  }

  function requireLogin() {
    if (token.value) return true
    open('cloud')
    notify('请先登录')
    return false
  }

  /** 创作请求复用现有登录令牌，丢弃退出登录后的迟到响应。 */
  async function generateDraft(kind: CreativeKind, audience: Audience, blend: Blend) {
    if (!requireLogin()) return null
    const ticket = token.value
    try {
      const draft = await request<CreativeDraft>(
        'creative/generate',
        'POST',
        { blend, kind, audience },
        ticket,
        16000
      )
      return ticket === token.value ? draft : null
    } catch (error) {
      if (ticket !== token.value) return null
      if (error instanceof RequestError && error.status === 401) {
        endSession()
        requireLogin()
        return null
      }
      throw error
    }
  }
  // 只有仍沿用上一份推荐的草稿才跟随首页变化，保留用户手动修改的茶底和浓淡。
  watch(rec, (next, prev) => {
    if (blendKey(draft.value) === blendKey(prev)) draft.value = { ...next }
  })
  /** 等服务端确认后才更新页面。每个会话一次只提交一份手记。 */
  async function save(data: Diary) {
    if (!requireLogin() || saving.value) return false
    const ticket = token.value
    saving.value = true
    try {
      const snapshot = await request<Backup>('diary', 'PUT', { diary: data, revision }, ticket)
      if (ticket !== token.value) return false
      readDiary(snapshot)
      return true
    } catch (error) {
      if (ticket !== token.value) return false
      if (error instanceof RequestError && error.status === 409) {
        try {
          const snapshot = await request<Backup>('diary', 'GET', undefined, ticket)
          if (ticket === token.value) {
            readDiary(snapshot)
            notify('已加载最新手记，请重试')
          }
          return false
        } catch (refreshError) {
          error = refreshError
        }
      }
      if (ticket === token.value) {
        if (error instanceof RequestError && error.status === 401) {
          endSession()
          requireLogin()
        } else {
          notify((error as Error).message)
        }
      }
      return false
    } finally {
      saving.value = false
    }
  }
  function preview(n: number) {
    index.value = wrap(n)
    turn.value = 0
  }
  /** 跨日重算当天节气。正在浏览其他节气时不打断阅读。 */
  function refresh() {
    if (cal.value.today === dateKey(new Date())) return
    const current = index.value === cal.value.index
    cal.value = almanac(new Date())
    if (current) preview(cal.value.index)
  }
  function open(p: Panel, blend: Blend = rec.value) {
    if (personalPanels.includes(p) && !requireLogin()) return
    selected.value = { ...blend }
    panel.value = p
  }
  function go(t: Tab) {
    panel.value = null
    if (t === 'home' && tab.value === 'home') preview(cal.value.index)
    tab.value = t
  }
  function mix(blend: Blend) {
    draft.value = { ...blend }
    go('brew')
  }
  async function checkIn() {
    refresh()
    if (checked.value) return
    if (await save({ ...diary.value, days: [cal.value.today, ...diary.value.days] }))
      notify('已记下今日茶事')
  }
  function has(list: 'recipes' | 'favorites', blend: Blend) {
    return diary.value[list].some((x) => blendKey(x) === blendKey(blend))
  }
  async function toggle(list: 'recipes' | 'favorites', blend: Blend) {
    const present = has(list, blend)
    const items = present
      ? diary.value[list].filter((x) => blendKey(x) !== blendKey(blend))
      : [{ ...blend }, ...diary.value[list]]
    if (await save({ ...diary.value, [list]: items }))
      notify(present ? '已移除' : list === 'recipes' ? '已存入我的配方' : '已收藏茶香组合')
  }
  return {
    cal,
    index,
    tab,
    panel,
    season,
    diary,
    turn,
    article,
    rec,
    draft,
    selected,
    checked,
    account,
    temporary,
    saving,
    save,
    startSession,
    endSession,
    generateDraft,
    preview,
    refresh,
    open,
    go,
    mix,
    checkIn,
    has,
    toggle
  }
})
