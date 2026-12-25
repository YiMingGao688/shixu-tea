import { Solar } from 'lunar-typescript'
import { terms } from './catalog'

export const pad = (n: number) => String(n).padStart(2, '0')
/** 打卡采用设备本地自然日，避免凌晨被 UTC 归入昨天。 */
export function dateKey(now: Date) {
  return [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-')
}
/** 交节当天零点切换。以立春到次年大寒为一轮，避免一月和十二月跨年错位。 */
export function almanac(now: Date) {
  const lunar = Solar.fromYmd(now.getFullYear(), now.getMonth() + 1, now.getDate()).getLunar()
  const current = lunar.getPrevJieQi(true)
  const index = terms.findIndex((t) => t.name === current.getName())
  const year = current.getSolar().getYear() - (index >= 22 ? 1 : 0)
  const table = Solar.fromYmd(year, 6, 1).getLunar().getJieQiTable()
  const dates = terms.map((item, i) =>
    table[['DONG_ZHI', 'XIAO_HAN', 'DA_HAN'][i - 21] || item.name].toYmd()
  )
  const lunarDate = lunar.getMonthInChinese() + '月' + lunar.getDayInChinese()
  return { index, dates, today: dateKey(now), lunarDate, yearName: lunar.getYearInGanZhi() + '年', year }
}
