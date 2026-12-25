import { scents, teas, terms, type Preferences, type Pair } from './catalog'

export interface Blend extends Pair {
  /** 同一节气、浓度和茶香组合共享一条配方记录。 */ strength: number
}
export interface Note {
  /** 本地生成的唯一记录号 */ id: string
  /** 写下笔记的公历日期 */ date: string
  /** 品鉴内容 */ text: string
  /** 笔记保留当时的茶与香 */ blend: Blend
}
export interface Diary {
  /** 个人风味偏好 */ prefs: Preferences
  /** 已打卡的设备本地日期 */ days: string[]
  /** 调配页保存的方案 */ recipes: Blend[]
  /** 收藏的节气推荐 */ favorites: Blend[]
  /** 按最近写入排列的笔记 */ notes: Note[]
}
export const blankDiary = (): Diary => ({
  prefs: { body: '', family: '' },
  days: [],
  recipes: [],
  favorites: [],
  notes: []
})
export const blendKey = (p: Blend) => [p.term, p.tea, p.scent, p.strength].join('-')
export const levels = ['清淡', '适中', '浓郁']
export const strengthTip = ['同量茶叶，水量增加约两成。', '按原配方冲泡。', '同量茶叶，水量减少约两成。']

export function validBlend(p: Blend) {
  return (
    !!p &&
    [p.tea, p.scent, p.term, p.strength].every(Number.isInteger) &&
    !!teas[p.tea] &&
    !!scents[p.scent] &&
    !!terms[p.term] &&
    !!levels[p.strength]
  )
}
/** 本地缓存和云端备份均先校验，拒绝用不完整数据覆盖当前手记。 */
export function validDiary(d: Diary) {
  return (
    !!d &&
    !!d.prefs &&
    ['', '轻盈', '温润', '醇和'].includes(d.prefs.body) &&
    ['', '花香', '草木', '木质'].includes(d.prefs.family) &&
    Array.isArray(d.days) &&
    d.days.every((v) => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v)) &&
    Array.isArray(d.recipes) &&
    d.recipes.every(validBlend) &&
    Array.isArray(d.favorites) &&
    d.favorites.every(validBlend) &&
    Array.isArray(d.notes) &&
    d.notes.every(
      (n) => n && typeof n.text === 'string' && typeof n.date === 'string' && validBlend(n.blend)
    )
  )
}
