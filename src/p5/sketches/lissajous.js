/**
 * 利萨如曲线（Lissajous Figures）
 * x = A·sin(aθ + δ)，y = B·sin(bθ)
 * 通过改变频率比 a:b 和相位差 δ 可得到不同形状
 */
export function lissajousSketch(p) {
  const figures = [
    { a: 1, b: 2, label: '1:2' },
    { a: 3, b: 4, label: '3:4' },
    { a: 5, b: 4, label: '5:4' },
    { a: 3, b: 2, label: '3:2' },
    { a: 1, b: 3, label: '1:3' },
    { a: 5, b: 6, label: '5:6' },
  ]

  let delta = 0
  const points = 2000

  p.setup = () => {
    p.createCanvas(p.windowWidth - 220, p.windowHeight - 57)
    p.noFill()
  }

  p.draw = () => {
    p.background(8, 8, 18, 30)
    delta += 0.005

    const cols = 3
    const rows = Math.ceil(figures.length / cols)
    const cellW = p.width / cols
    const cellH = p.height / rows
    const r = Math.min(cellW, cellH) * 0.38

    figures.forEach((fig, i) => {
      const col = i % cols
      const row = Math.floor(i / cols)
      const cx = cellW * col + cellW / 2
      const cy = cellH * row + cellH / 2

      // 发光效果：先画宽低透明笔触
      p.stroke(79, 142, 247, 40)
      p.strokeWeight(4)
      drawLissajous(cx, cy, r, fig.a, fig.b, delta)

      p.stroke(79, 142, 247, 200)
      p.strokeWeight(1.5)
      drawLissajous(cx, cy, r, fig.a, fig.b, delta)

      // 标签
      p.noStroke()
      p.fill(148, 163, 184)
      p.textAlign(p.CENTER)
      p.textSize(13)
      p.text(`a:b = ${fig.label}`, cx, cy + r + 20)
      p.stroke(255)
    })
  }

  function drawLissajous(cx, cy, r, a, b, d) {
    p.beginShape()
    for (let i = 0; i <= points; i++) {
      const t = (i / points) * p.TWO_PI
      const x = cx + r * Math.sin(a * t + d)
      const y = cy + r * Math.sin(b * t)
      p.vertex(x, y)
    }
    p.endShape()
  }

  p.windowResized = () => {
    p.resizeCanvas(p.windowWidth - 220, p.windowHeight - 57)
  }
}
