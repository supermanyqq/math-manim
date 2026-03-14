import p5 from 'p5'
import { waveSketch } from './wave.js'
import { lissajousSketch } from './lissajous.js'
import { particlesSketch } from './particles.js'
import { fractalSketch } from './fractal.js'

const sketches = {
  wave: waveSketch,
  lissajous: lissajousSketch,
  particles: particlesSketch,
  fractal: fractalSketch,
}

const container = document.getElementById('canvas-container')
let currentP5 = null

function loadSketch(name) {
  if (currentP5) {
    currentP5.remove()
    currentP5 = null
  }
  currentP5 = new p5(sketches[name], container)
}

// 初始加载
loadSketch('wave')

// 切换按钮
document.querySelectorAll('.sketch-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sketch-btn').forEach((b) => b.classList.remove('active'))
    btn.classList.add('active')
    loadSketch(btn.dataset.sketch)
  })
})
