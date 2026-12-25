import { mountCup } from './cup.js'
// renderjs 在 App 视图层直接操作 WebGL。逻辑层仅传递茶底和浓度。
let activeCup
function release() {
  if (!activeCup) return
  clearTimeout(activeCup.pending)
  activeCup.cup?.destroy()
  activeCup = null
}
export default {
  methods: {
    onChange(value, old, owner, instance) {
      if (!value) return
      const el = instance?.$el || this.$el.querySelector('.vessel')
      if (!el) return
      if (activeCup?.el === el) {
        activeCup.value = value
        activeCup.cup?.update(value)
        return
      }
      release()
      // 先让浏览器绘制可交互的轻量茶盏，再初始化 WebGL。等待期间以最后一次选择为准。
      activeCup = { el, value }
      activeCup.pending = setTimeout(() => {
        if (activeCup?.el !== el || !el.isConnected) return
        try {
          activeCup.cup = mountCup(el, activeCup.value)
        } catch (e) {
          console.warn('无法初始化茶盏', e)
        }
      }, 100)
    }
  },
  beforeUnmount() {
    release()
  }
}
