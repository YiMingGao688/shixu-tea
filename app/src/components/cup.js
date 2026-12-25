import {
  AmbientLight,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshPhongMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  WebGLRenderer
} from 'three'

/** 在渲染层离屏描绘青瓷釉色与环绕山纹。UV 的纵向与杯壁的旋转轮廓一致。 */
function glaze() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  const gradient = ctx.createLinearGradient(0, 0, 0, 512)
  ;[
    [0, '#dae6d3'],
    [0.32, '#feffe8'],
    [0.46, '#b5d1bb'],
    [0.5, '#f3efc9'],
    [0.54, '#88b5a3'],
    [0.75, '#2e725f'],
    [0.9, '#234c45'],
    [1, '#477365']
  ].forEach(([t, c]) => gradient.addColorStop(t, c))
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 1024, 512)
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.moveTo(0, 430)
    for (let x = 0; x <= 1024; x++) {
      const t = (x * Math.PI) / 512 + i * 3
      const y =
        326 +
        i * 31 +
        Math.sin(t * 4) * 13 +
        Math.cos(t * 7) * 12 +
        Math.sin(t * 13) * 8 +
        Math.sin(t * 37) * 3 +
        Math.sin(t * 82)
      ctx.lineTo(x, y)
    }
    ctx.lineTo(1024, 440)
    ctx.fillStyle = ['#cbd6ae60', '#d8bd8588', '#183e35cc'][i]
    ctx.strokeStyle = i === 1 ? '#f6dfab' : '#dde2bb66'
    ctx.lineWidth = 1.5
    ctx.fill()
    ctx.stroke()
  }
  ctx.fillStyle = '#fbe0a0'
  for (let x = 50; x < 1024; x += 256) {
    ctx.beginPath()
    ctx.arc(x, 302, 12, 0, Math.PI * 2)
    ctx.fill()
  }
  for (let i = 0; i < 7000; i++) {
    ctx.fillStyle = i % 2 ? '#1a483410' : '#fef6cf25'
    ctx.fillRect(Math.random() * 1024, Math.random() * 512, 1.2, 1.2)
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/** 将窗格和天光的软反射画在液面，杯壁靠近茶汤的部分加深。托碟中心保留杯足的投影。 */
function reflection(plate = false) {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const ctx = c.getContext('2d')
  const paint = ctx.createRadialGradient(256, 256, 0, 256, 256, 256)
  const stops = plate
    ? [
        [0, '#102b28'],
        [0.31, '#0a2827'],
        [0.45, '#275047'],
        [0.73, '#4b7967'],
        [0.91, '#799985'],
        [1, '#234b42']
      ]
    : [
        [0, '#a2846f'],
        [0.47, '#c8a57d'],
        [0.84, '#ffe8af'],
        [0.97, '#fce1b5'],
        [1, '#977451']
      ]
  stops.forEach(([offset, color]) => paint.addColorStop(offset, color))
  ctx.fillStyle = paint
  ctx.fillRect(0, 0, 512, 512)
  ctx.save()
  ctx.translate(186, 127)
  ctx.rotate(-0.41)
  ctx.filter = 'blur(7px)'
  ctx.fillStyle = plate ? '#fffbe524' : '#ffffffe0'
  for (let n = 0; n < 3; n++) ctx.fillRect(n * 39 - 68, -13, 30, 88)
  ctx.restore()
  ctx.beginPath()
  ctx.arc(256, 256, 239, 0.15, 1.38)
  ctx.lineWidth = 3
  ctx.strokeStyle = '#fff7e4b0'
  ctx.stroke()
  const map = new CanvasTexture(c)
  map.colorSpace = SRGBColorSpace
  return map
}

/** 杯口朝上，茶汤和茶叶独立于香材。断开视图时释放 WebGL 资源和手势监听。 */
export function mountCup(el, initial) {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!gl) return null
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
  Object.assign(canvas.style, { display: 'block', width: '100%', height: '100%', touchAction: 'pan-y' })
  const scene = new Scene()
  const camera = new PerspectiveCamera(27, 1, 0.1, 30)
  const cup = new Group()
  scene.add(cup)
  const materials = new Set()
  function material(opts) {
    const m = new MeshPhongMaterial({ ...opts, side: DoubleSide })
    materials.add(m)
    return m
  }
  function add(geo, mat, y, parent = cup) {
    const mesh = new Mesh(geo, mat)
    mesh.position.y = y
    parent.add(mesh)
    return mesh
  }
  function lathe(shape, mat) {
    add(
      new LatheGeometry(
        shape.map((p) => new Vector2(...p)),
        96
      ),
      mat,
      0
    )
  }
  const plateMap = reflection(true)
  const teaMap = reflection()
  const jade = material({ map: plateMap, shininess: 60, specular: 0x484941 })
  const texture = glaze()
  const porcelain = material({ map: texture, shininess: 65, specular: 0x726447 })
  const gold = material({ color: '#cf9e51', shininess: 52, specular: 0xffecc0 })
  const ring = (r, y, w, mat) => {
    add(new TorusGeometry(r, w, 10, 96), mat, y).rotation.x = Math.PI / 2
  }
  lathe(
    [
      [0, -0.54],
      [0.39, -0.54],
      [0.43, -0.52],
      [0.43, -0.44],
      [0.57, -0.405],
      [0.75, -0.31],
      [0.91, -0.15],
      [1.04, 0.04],
      [1.135, 0.29],
      [1.19, 0.53],
      [1.2, 0.59],
      [1.16, 0.59],
      [1.1, 0.34],
      [1, 0.09],
      [0.87, -0.09],
      [0.7, -0.235],
      [0.53, -0.31],
      [0.33, -0.36],
      [0.2, -0.365],
      [0.11, -0.367],
      [0, -0.368]
    ],
    porcelain
  )
  ring(1.188, 0.592, 0.018, gold)
  ring(0.422, -0.51, 0.012, gold)
  const saucer = new LatheGeometry(
    [
      [0, -0.66],
      [0.75, -0.66],
      [1.23, -0.565],
      [1.46, -0.44],
      [1.49, -0.405],
      [1.48, -0.37],
      [1.38, -0.41],
      [1.03, -0.49],
      [0.68, -0.54],
      [0, -0.54]
    ].map((p) => new Vector2(...p)),
    96
  )
  const positions = saucer.getAttribute('position')
  for (let i = 0; i < positions.count; i++)
    saucer.getAttribute('uv').setXY(i, 0.5 + positions.getX(i) / 3, 0.5 - positions.getZ(i) / 3)
  add(saucer, jade, 0)
  ring(1.485, -0.39, 0.013, gold)
  ring(0.69, -0.534, 0.008, gold)
  const tea = material({ color: initial.color, map: teaMap, shininess: 84, specular: 0xb09664 })
  const liquid = new Group()
  cup.add(liquid)
  const surface = add(new CircleGeometry(1.11, 96), tea, 0, liquid)
  surface.rotation.x = -Math.PI / 2
  const meniscus = material({ color: '#f6c562', shininess: 60 })
  add(new TorusGeometry(1.097, 0.012, 8, 96), meniscus, 0.005, liquid).rotation.x = Math.PI / 2
  // 细流固定在盏心上方，旋转茶盏时不会跟随杯身。液面升高时同步缩短水柱。
  const jet = material({ color: initial.color, transparent: true, opacity: 0.7, shininess: 95 })
  const stream = add(new CylinderGeometry(0.052, 0.033, 1, 16), jet, 0, scene)
  const shine = material({ color: '#fff3b3', transparent: true, opacity: 0.65 })
  const thread = add(new CylinderGeometry(0.008, 0.005, 1, 8), shine, 0, scene)
  thread.position.x = -0.025
  thread.position.z = 0.033
  const waves = Array.from({ length: 3 }, () => {
    const film = material({ color: '#fff5ba', transparent: true, opacity: 0.5 })
    const ring = add(new TorusGeometry(1, 0.011, 6, 72), film, 0.012, liquid)
    ring.rotation.x = Math.PI / 2
    return ring
  })
  const leafMat = material({ color: '#576327', shininess: 16 })
  const flower = material({ color: '#ffda70' })
  const petals = []
  for (let i = 0; i < 12; i++) {
    const mesh = add(new SphereGeometry(1, 10, 6), i < 3 ? leafMat : flower, 0.011, liquid)
    if (i < 3) mesh.scale.set(0.042, 0.013, 0.17)
    else mesh.scale.set(0.026, 0.012, 0.042)
    mesh.position.x = Math.cos(i * 2.1) * (0.28 + (i % 5) * 0.115)
    mesh.position.z = Math.sin(i * 2.1) * (0.36 + (i % 4) * 0.13)
    mesh.rotation.y = i * 0.93
    petals.push(mesh)
  }
  const light = new DirectionalLight(0xfff2dd, 2.05)
  light.position.set(-3, 7, 4)
  const fill = new DirectionalLight(0xd3f2fa, 1.7)
  fill.position.set(5, 2, -4)
  scene.add(light, fill, new AmbientLight(0xfff8ed, 1.55))
  function resize() {
    const w = el.clientWidth || 320,
      h = el.clientHeight || 240
    camera.aspect = w / h
    camera.position.set(0, 3.55, 5.1)
    camera.lookAt(0, -0.07, 0)
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
  }
  const target = new Color()
  let birth = 0,
    floral = false
  function update(opt) {
    if (!opt) return
    target.set(opt.color).multiplyScalar([1.38, 0.93, 0.59][opt.strength])
    jet.color.copy(target)
    floral = opt.tea === 4 || opt.tea === 0
    flower.color.set(opt.tea === 4 ? '#ffbb21' : '#fff4c9')
    birth = performance.now()
  }
  update(initial)
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let startX = null,
    velocity = 0,
    raf = 0,
    prev = 0,
    ended = false
  let painted = false
  function down(e) {
    startX = e.clientX
    velocity = 0
    canvas.setPointerCapture?.(e.pointerId)
  }
  function move(e) {
    if (startX === null) return
    velocity = (e.clientX - startX) * 0.013
    cup.rotation.y += velocity
    startX = e.clientX
  }
  function up() {
    startX = null
  }
  const handlers = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up }
  for (const [evt, fn] of Object.entries(handlers)) canvas.addEventListener(evt, fn)
  function frame(time) {
    if (ended) return
    if (!el.isConnected) {
      destroy()
      return
    }
    raf = requestAnimationFrame(frame)
    if (document.hidden || time - prev < 31) return
    prev = time
    if (startX === null) {
      cup.rotation.y += velocity + (still ? 0 : 0.0023)
      velocity *= 0.9
    }
    const progress = still ? 1 : Math.min(1, Math.max(0, (time - birth) / 1750))
    const amount = 1 - Math.pow(1 - Math.min(1, progress / 0.87), 1.45)
    // 旋转体靠近杯底时截面更窄，按杯壁轮廓插值，避免茶汤穿出杯身。
    liquid.position.y = -0.29 + 0.65 * amount
    liquid.scale.setScalar(0.52 + 0.48 * Math.pow(amount, 0.6))
    const width = Math.min(1, progress * 16, Math.max(0, (0.86 - progress) * 10))
    for (const part of [stream, thread]) {
      part.visible = width > 0
      part.scale.set(width, 2.5 - liquid.position.y, width)
      part.position.y = liquid.position.y + part.scale.y * 0.5
    }
    waves.forEach((mesh, i) => {
      const age = (progress * 3 + i / 3) % 1
      mesh.visible = progress < 1
      mesh.scale.setScalar(0.08 + age * 0.87)
      mesh.material.opacity = (1 - age) * Math.min(0.65, (1 - progress) * 4)
    })
    liquid.rotation.y = still ? 0 : amount * 0.9 + time * 0.00012
    surface.rotation.order = 'YXZ'
    surface.rotation.y = -cup.rotation.y - liquid.rotation.y
    petals.forEach((mesh, i) => {
      mesh.visible = i < 3 || floral
    })
    tea.color.lerp(target, still ? 1 : 0.14)
    renderer.render(scene, camera)
    if (!painted) {
      el.parentElement.classList.add('has-gl')
      painted = true
    }
  }
  function destroy() {
    if (ended) return
    ended = true
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', resize)
    for (const [evt, fn] of Object.entries(handlers)) canvas.removeEventListener(evt, fn)
    cup.traverse((o) => o.geometry?.dispose())
    materials.forEach((m) => m.dispose())
    texture.dispose()
    teaMap.dispose()
    plateMap.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    el.parentElement?.classList.remove('has-gl')
    canvas.remove()
  }
  el.appendChild(canvas)
  resize()
  window.addEventListener('resize', resize)
  raf = requestAnimationFrame(frame)
  return { update, destroy }
}
