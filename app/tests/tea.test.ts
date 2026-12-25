import { test } from 'node:test'
import assert from 'node:assert/strict'
import { almanac, dateKey } from '../src/domain/calendar'
import { recommend, scents, teas, terms, wrap } from '../src/domain/catalog'
import { blankDiary, validDiary, validBlend } from '../src/domain/diary'

test('24 节气的日期顺序、当日切换和跨年归属', () => {
  const cal = almanac(new Date(2026, 11, 24))
  assert.equal(cal.index, 21)
  assert.equal(cal.dates[21], '2026-12-22')
  assert.equal(terms[almanac(new Date(2026, 11, 21)).index].name, '大雪')
  assert.equal(terms[almanac(new Date(2027, 0, 1)).index].name, '冬至')
  assert.equal(cal.dates.length, 24)
  for (const [i, day] of cal.dates.entries()) {
    const [y, m, d] = day.split('-').map(Number)
    assert.equal(almanac(new Date(y, m - 1, d)).index, i, day)
    if (i) assert.ok(day > cal.dates[i - 1])
  }
  assert.equal(dateKey(new Date(2026, 0, 1, 0, 1)), '2026-01-01')
  assert.equal(wrap(-1), 23)
  assert.equal(wrap(24), 0)
})
test('节气默认配方完整，换一组后继续遵循偏好', () => {
  assert.equal(terms.length, 24)
  for (const [i, t] of terms.entries()) {
    const p = recommend(i, { body: '', family: '' })
    assert.equal(p.tea, t.tea)
    assert.equal(p.scent, t.scent)
    assert.ok(validBlend({ ...p, strength: 1 }))
    for (const body of ['轻盈', '醇和', '温润'])
      for (const family of ['花香', '木质', '草木']) {
        const a = recommend(i, { body, family }, 0)
        const b = recommend(i, { body, family }, 1)
        assert.notDeepEqual(a, b)
        assert.equal(teas[b.tea].body, body)
        assert.equal(scents[b.scent].family, family)
      }
  }
})
test('不完整备份或越界配方不会覆盖本机记录', () => {
  assert.equal(validDiary(blankDiary()), true)
  assert.equal(
    validDiary({ ...blankDiary(), recipes: [{ term: 21, tea: 8, scent: 1, strength: 1 }] }),
    false
  )
  assert.equal(validDiary({ ...blankDiary(), days: ['24'] }), false)
})
