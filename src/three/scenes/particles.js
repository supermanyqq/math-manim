/**
 * 粒子星空场景
 * 10,000 颗星粒子在宇宙中漂浮，鼠标移动时视角微偏移
 */
import * as THREE from 'three'

export function particlesScene(container) {
  const W = container.clientWidth
  const H = container.clientHeight

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(W, H)
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(75, W / H, 0.1, 500)
  camera.position.z = 5

  // ── 星场 ──────────────────────────────────────────
  const COUNT = 12000
  const positions = new Float32Array(COUNT * 3)
  const colors = new Float32Array(COUNT * 3)
  const sizes = new Float32Array(COUNT)

  const colorPalette = [
    new THREE.Color(0x4f8ef7),
    new THREE.Color(0xa855f7),
    new THREE.Color(0x22d3ee),
    new THREE.Color(0xffffff),
    new THREE.Color(0xffd700),
  ]

  for (let i = 0; i < COUNT; i++) {
    const r = THREE.MathUtils.randFloat(2, 200)
    const theta = THREE.MathUtils.randFloat(0, Math.PI * 2)
    const phi = Math.acos(THREE.MathUtils.randFloat(-1, 1))

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
    positions[i * 3 + 2] = r * Math.cos(phi)

    const c = colorPalette[Math.floor(Math.random() * colorPalette.length)]
    colors[i * 3] = c.r
    colors[i * 3 + 1] = c.g
    colors[i * 3 + 2] = c.b

    sizes[i] = THREE.MathUtils.randFloat(0.5, 3)
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1))

  const mat = new THREE.PointsMaterial({
    size: 0.15,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true,
  })

  const stars = new THREE.Points(geo, mat)
  scene.add(stars)

  // ── 星云（大点云）─────────────────────────────────
  const nebulaCount = 3000
  const nebulaPos = new Float32Array(nebulaCount * 3)
  const nebulaCol = new Float32Array(nebulaCount * 3)
  const nebulaColors = [new THREE.Color(0x300060), new THREE.Color(0x003060), new THREE.Color(0x006030)]

  for (let i = 0; i < nebulaCount; i++) {
    nebulaPos[i * 3] = THREE.MathUtils.randFloatSpread(30)
    nebulaPos[i * 3 + 1] = THREE.MathUtils.randFloatSpread(20)
    nebulaPos[i * 3 + 2] = THREE.MathUtils.randFloatSpread(10) - 5

    const c = nebulaColors[Math.floor(Math.random() * nebulaColors.length)]
    nebulaCol[i * 3] = c.r + Math.random() * 0.3
    nebulaCol[i * 3 + 1] = c.g + Math.random() * 0.2
    nebulaCol[i * 3 + 2] = c.b + Math.random() * 0.4
  }

  const nebulaGeo = new THREE.BufferGeometry()
  nebulaGeo.setAttribute('position', new THREE.BufferAttribute(nebulaPos, 3))
  nebulaGeo.setAttribute('color', new THREE.BufferAttribute(nebulaCol, 3))

  const nebulaMat = new THREE.PointsMaterial({
    size: 0.5,
    vertexColors: true,
    transparent: true,
    opacity: 0.25,
  })
  scene.add(new THREE.Points(nebulaGeo, nebulaMat))

  // ── 鼠标视差 ──────────────────────────────────────
  let mouseX = 0, mouseY = 0
  const onMove = (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2
  }
  window.addEventListener('mousemove', onMove)

  // ── 动画 ──────────────────────────────────────────
  let rafId
  const clock = new THREE.Clock()

  function animate() {
    rafId = requestAnimationFrame(animate)
    const t = clock.getElapsedTime()

    stars.rotation.y = t * 0.02
    stars.rotation.x = t * 0.005

    camera.position.x += (mouseX * 1.5 - camera.position.x) * 0.04
    camera.position.y += (-mouseY * 1.5 - camera.position.y) * 0.04
    camera.lookAt(scene.position)

    renderer.render(scene, camera)
  }

  animate()

  const onResize = () => {
    const w = container.clientWidth; const h = container.clientHeight
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix()
  }
  window.addEventListener('resize', onResize)

  return () => {
    cancelAnimationFrame(rafId)
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('resize', onResize)
    renderer.dispose()
  }
}
