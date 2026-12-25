import 'vue'
declare module 'vue' {
  interface ComponentCustomProperties {
    /** 由 uni-app 编译器注入的渲染层模块。 */
    renderCup: typeof import('./components/bridge.js').default.methods
  }
}
