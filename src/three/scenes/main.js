import { geometryScene } from './geometry.js'
import { particlesScene } from './particles.js'
import { torusScene } from './torus.js'

const scenes = {
  geometry: geometryScene,
  particles: particlesScene,
  torus: torusScene,
}

const container = document.getElementById('canvas-container')
let currentDestroy = null

function loadScene(name) {
  if (currentDestroy) {
    currentDestroy()
    currentDestroy = null
  }
  // 清空容器
  container.innerHTML = ''
  currentDestroy = scenes[name](container)
}

loadScene('geometry')

document.querySelectorAll('.sketch-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sketch-btn').forEach((b) => b.classList.remove('active'))
    btn.classList.add('active')
    loadScene(btn.dataset.scene)
  })
})
