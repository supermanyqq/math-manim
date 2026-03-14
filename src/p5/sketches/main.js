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
const fractalOptions = document.querySelectorAll('.fractal-options')

document.querySelectorAll('.sketch-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sketch-btn').forEach((b) => b.classList.remove('active'))
    btn.classList.add('active')
    loadSketch(btn.dataset.sketch)
    // show/hide angle panel
    const show = btn.dataset.sketch === 'fractal'
    fractalOptions.forEach(el => el.style.display = show ? '' : 'none')
    if (show) {
      // reset angle highlight to current active
      document.querySelectorAll('.angle-btn').forEach(b => b.classList.remove('active'))
      document.querySelector('.angle-btn[data-angle="30"]').classList.add('active')
    }
  })
})

// 角度切换
document.querySelectorAll('.angle-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.angle-btn').forEach(b => b.classList.remove('active'))
    btn.classList.add('active')
    if (currentP5 && typeof currentP5.setAngle === 'function') {
      currentP5.setAngle(btn.dataset.angle)
    }
  })
})

// ── 录制视频 ──────────────────────────────────────────
const recordBtn = document.getElementById('record-btn')
const RECORD_MS = 5600  // 5s 动画 + 0.6s buffer

recordBtn.addEventListener('click', () => {
  const canvas = container.querySelector('canvas')
  if (!canvas) return

  // 重置当前 sketch 的动画
  if (currentP5 && typeof currentP5.mousePressed === 'function') {
    currentP5.mousePressed()
  }

  recordBtn.textContent = '⏹ 录制中…'
  recordBtn.disabled = true

  const stream = canvas.captureStream(20)
  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm'
  const recorder = new MediaRecorder(stream, { mimeType })
  const chunks = []

  recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data) }
  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: 'video/webm' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `fractal-${Date.now()}.webm`
    a.click()
    URL.revokeObjectURL(url)
    recordBtn.textContent = '⏺ 录制视频'
    recordBtn.disabled = false
  }

  recorder.start(100)
  setTimeout(() => recorder.stop(), RECORD_MS)
})
