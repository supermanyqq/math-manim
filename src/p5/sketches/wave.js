/**
 * 正弦波叠加动画
 * 多条正弦波以不同频率、振幅、相位叠加，形成动态干涉图案
 */
export function waveSketch(p) {
  const waves = [
    { freq: 1.0, amp: 80, phase: 0, speed: 0.02, color: [79, 142, 247] },
    { freq: 2.0, amp: 40, phase: Math.PI / 3, speed: 0.035, color: [168, 85, 247] },
    { freq: 3.0, amp: 25, phase: Math.PI / 6, speed: 0.015, color: [34, 211, 238] },
  ]

  let t = 0

  p.setup = () => {
    const cnv = p.createCanvas(p.windowWidth - 220, p.windowHeight - 57)
    cnv.parent(document.getElementById('canvas-container'))
    p.strokeWeight(2)
    p.textFont('monospace')
  }

  p.draw = () => {
    p.background(8, 8, 18)
    t += 1

    const cx = p.width / 2
    const cy = p.height / 2

    // 网格参考线
    p.stroke(30, 35, 60)
    p.strokeWeight(1)
    p.line(0, cy, p.width, cy)
    p.line(cx, 0, cx, p.height)

    // 绘制各分量波
    waves.forEach((w) => {
      p.stroke(w.color[0], w.color[1], w.color[2], 120)
      p.strokeWeight(1.5)
      p.noFill()
      p.beginShape()
      for (let x = 0; x <= p.width; x += 2) {
        const angle = (x / p.width) * p.TWO_PI * w.freq * 3 + t * w.speed + w.phase
        const y = cy + Math.sin(angle) * w.amp
        p.vertex(x, y)
      }
      p.endShape()
    })

    // 绘制叠加合成波
    p.stroke(255, 255, 255, 220)
    p.strokeWeight(2.5)
    p.noFill()
    p.beginShape()
    for (let x = 0; x <= p.width; x += 2) {
      let y = cy
      waves.forEach((w) => {
        const angle = (x / p.width) * p.TWO_PI * w.freq * 3 + t * w.speed + w.phase
        y += Math.sin(angle) * w.amp
      })
      p.vertex(x, y)
    }
    p.endShape()

    // 标签
    p.noStroke()
    p.textSize(12)
    waves.forEach((w, i) => {
      p.fill(w.color[0], w.color[1], w.color[2])
      p.text(`Wave ${i + 1}  freq=${w.freq}  amp=${w.amp}`, 16, 20 + i * 18)
    })
    p.fill(255)
    p.text('Composite ——', 16, 20 + waves.length * 18)
  }

  p.windowResized = () => {
    p.resizeCanvas(p.windowWidth - 220, p.windowHeight - 57)
  }
}
