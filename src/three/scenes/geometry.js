/**
 * 几何体变换场景
 * 多个 3D 几何体在灯光下旋转，支持鼠标拖动旋转视角
 */
import * as THREE from 'three'

export function geometryScene(container) {
  // ── 基础设置 ──────────────────────────────────────
  const W = container.clientWidth
  const H = container.clientHeight

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(W, H)
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x08080f)
  scene.fog = new THREE.FogExp2(0x08080f, 0.035)

  const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 200)
  camera.position.set(0, 2, 10)

  // ── 灯光 ──────────────────────────────────────────
  const ambient = new THREE.AmbientLight(0x334466, 1.2)
  scene.add(ambient)

  const dirLight = new THREE.DirectionalLight(0x4f8ef7, 3)
  dirLight.position.set(5, 10, 5)
  dirLight.castShadow = true
  scene.add(dirLight)

  const pointLight1 = new THREE.PointLight(0xa855f7, 6, 20)
  pointLight1.position.set(-4, 3, 3)
  scene.add(pointLight1)

  const pointLight2 = new THREE.PointLight(0x22d3ee, 6, 20)
  pointLight2.position.set(4, -2, 3)
  scene.add(pointLight2)

  // ── 几何体 ────────────────────────────────────────
  const material = (color) =>
    new THREE.MeshStandardMaterial({
      color,
      metalness: 0.6,
      roughness: 0.3,
      envMapIntensity: 1,
    })

  const objects = [
    { geo: new THREE.IcosahedronGeometry(1, 1), mat: material(0x4f8ef7), pos: [-4, 0, 0] },
    { geo: new THREE.TorusKnotGeometry(0.8, 0.28, 100, 16), mat: material(0xa855f7), pos: [0, 0, 0] },
    { geo: new THREE.OctahedronGeometry(1.1), mat: material(0x22d3ee), pos: [4, 0, 0] },
  ]

  const meshes = objects.map(({ geo, mat, pos }) => {
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(...pos)
    mesh.castShadow = true
    scene.add(mesh)
    return mesh
  })

  // 线框叠层
  meshes.forEach((m) => {
    const wf = new THREE.Mesh(
      m.geometry,
      new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.06 })
    )
    m.add(wf)
  })

  // 地面网格
  const grid = new THREE.GridHelper(30, 30, 0x1a1a2e, 0x1a1a2e)
  grid.position.y = -2
  scene.add(grid)

  // ── 鼠标拖拽旋转 ──────────────────────────────────
  let isDragging = false
  let prevX = 0, prevY = 0
  let rotY = 0, rotX = 0

  const onDown = (e) => { isDragging = true; prevX = e.clientX; prevY = e.clientY }
  const onUp = () => { isDragging = false }
  const onMove = (e) => {
    if (!isDragging) return
    rotY += (e.clientX - prevX) * 0.005
    rotX += (e.clientY - prevY) * 0.005
    rotX = Math.max(-1.2, Math.min(1.2, rotX))
    prevX = e.clientX; prevY = e.clientY
  }
  renderer.domElement.addEventListener('mousedown', onDown)
  window.addEventListener('mouseup', onUp)
  window.addEventListener('mousemove', onMove)

  // ── 动画循环 ──────────────────────────────────────
  let rafId
  const clock = new THREE.Clock()

  function animate() {
    rafId = requestAnimationFrame(animate)
    const t = clock.getElapsedTime()

    meshes.forEach((m, i) => {
      m.rotation.x = t * (0.4 + i * 0.1)
      m.rotation.y = t * (0.3 + i * 0.15)
      m.position.y = Math.sin(t * 0.8 + i * 1.2) * 0.6
    })

    pointLight1.position.set(Math.sin(t * 0.7) * 6, Math.cos(t * 0.5) * 3, 3)
    pointLight2.position.set(Math.cos(t * 0.6) * 6, Math.sin(t * 0.4) * 3, 3)

    // 应用鼠标旋转到相机
    camera.position.x = Math.sin(rotY) * 10
    camera.position.z = Math.cos(rotY) * 10
    camera.position.y = 2 + rotX * 5
    camera.lookAt(0, 0, 0)

    renderer.render(scene, camera)
  }

  animate()

  // ── 窗口自适应 ────────────────────────────────────
  const onResize = () => {
    const w = container.clientWidth
    const h = container.clientHeight
    renderer.setSize(w, h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  window.addEventListener('resize', onResize)

  // ── 销毁函数 ──────────────────────────────────────
  return () => {
    cancelAnimationFrame(rafId)
    renderer.domElement.removeEventListener('mousedown', onDown)
    window.removeEventListener('mouseup', onUp)
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('resize', onResize)
    renderer.dispose()
  }
}
