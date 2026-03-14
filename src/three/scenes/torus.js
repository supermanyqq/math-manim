/**
 * 超曲面流（Torus Knot + 流动着色器模拟）
 * 使用顶点扰动 + 时间动画模拟熔岩流动效果
 */
import * as THREE from 'three'

export function torusScene(container) {
  const W = container.clientWidth
  const H = container.clientHeight

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(W, H)
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x06060f)

  const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 100)
  camera.position.set(0, 0, 7)

  // ── 光源 ──────────────────────────────────────────
  scene.add(new THREE.AmbientLight(0x111133, 2))

  const lights = [
    { color: 0xff3366, pos: [4, 2, 3] },
    { color: 0x3366ff, pos: [-4, -2, 3] },
    { color: 0x00ffaa, pos: [0, 4, -3] },
  ]
  lights.forEach(({ color, pos }) => {
    const l = new THREE.PointLight(color, 8, 18)
    l.position.set(...pos)
    scene.add(l)
  })

  // ── Torus Knot 主体 ───────────────────────────────
  const knotGeo = new THREE.TorusKnotGeometry(2, 0.55, 200, 24, 3, 5)
  // 保存初始顶点位置用于动画扰动
  const origPositions = knotGeo.attributes.position.array.slice()

  const knotMat = new THREE.MeshPhongMaterial({
    color: 0x1a0a3a,
    emissive: 0x220066,
    specular: 0xffffff,
    shininess: 80,
    wireframe: false,
  })
  const knot = new THREE.Mesh(knotGeo, knotMat)
  scene.add(knot)

  // 线框叠层
  const wfMat = new THREE.MeshBasicMaterial({ color: 0x6633ff, wireframe: true, transparent: true, opacity: 0.12 })
  const wfKnot = new THREE.Mesh(knotGeo, wfMat)
  scene.add(wfKnot)

  // ── 环绕光晕球 ────────────────────────────────────
  const haloGeo = new THREE.SphereGeometry(3.2, 32, 32)
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0x2200aa,
    transparent: true,
    opacity: 0.08,
    side: THREE.BackSide,
  })
  scene.add(new THREE.Mesh(haloGeo, haloMat))

  // ── 粒子光环 ──────────────────────────────────────
  const ringCount = 2000
  const ringPos = new Float32Array(ringCount * 3)
  for (let i = 0; i < ringCount; i++) {
    const a = (i / ringCount) * Math.PI * 2
    const r = 3.6 + Math.random() * 0.8
    ringPos[i * 3] = Math.cos(a) * r
    ringPos[i * 3 + 1] = (Math.random() - 0.5) * 0.4
    ringPos[i * 3 + 2] = Math.sin(a) * r
  }
  const ringGeo = new THREE.BufferGeometry()
  ringGeo.setAttribute('position', new THREE.BufferAttribute(ringPos, 3))
  const ringMat = new THREE.PointsMaterial({ color: 0x8866ff, size: 0.04, transparent: true, opacity: 0.7 })
  const ring = new THREE.Points(ringGeo, ringMat)
  scene.add(ring)

  // ── 鼠标拖拽 ─────────────────────────────────────
  let isDragging = false, prevX = 0, prevY = 0
  let rotY = 0, rotX = 0
  const onDown = (e) => { isDragging = true; prevX = e.clientX; prevY = e.clientY }
  const onUp = () => { isDragging = false }
  const onMove = (e) => {
    if (!isDragging) return
    rotY += (e.clientX - prevX) * 0.008
    rotX += (e.clientY - prevY) * 0.008
    rotX = Math.max(-1.0, Math.min(1.0, rotX))
    prevX = e.clientX; prevY = e.clientY
  }
  renderer.domElement.addEventListener('mousedown', onDown)
  window.addEventListener('mouseup', onUp)
  window.addEventListener('mousemove', onMove)

  // ── 动画 ──────────────────────────────────────────
  let rafId
  const clock = new THREE.Clock()
  const pos = knotGeo.attributes.position

  function animate() {
    rafId = requestAnimationFrame(animate)
    const t = clock.getElapsedTime()

    // 顶点扰动（流动效果）
    for (let i = 0; i < pos.count; i++) {
      const ox = origPositions[i * 3]
      const oy = origPositions[i * 3 + 1]
      const oz = origPositions[i * 3 + 2]
      const noise = Math.sin(ox * 3 + t * 1.5) * Math.cos(oy * 3 + t) * 0.06
      pos.setXYZ(i, ox + noise, oy + noise * 0.5, oz + noise * 0.8)
    }
    pos.needsUpdate = true
    knotGeo.computeVertexNormals()

    knot.rotation.x = t * 0.25 + rotX
    knot.rotation.y = t * 0.35 + rotY
    wfKnot.rotation.copy(knot.rotation)

    ring.rotation.y = t * 0.1
    ring.rotation.x = Math.sin(t * 0.2) * 0.3

    // 光源颜色动画
    let li = 0
    scene.traverse((obj) => {
      if (obj.isPointLight) {
        obj.intensity = 6 + Math.sin(t * 0.8 + li * 2) * 3
        li++
      }
    })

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
    renderer.domElement.removeEventListener('mousedown', onDown)
    window.removeEventListener('mouseup', onUp)
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('resize', onResize)
    renderer.dispose()
  }
}
