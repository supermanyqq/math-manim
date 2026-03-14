/**
 * 粒子系统
 * 鼠标作为引力/斥力中心，粒子受力运动并留下彩色尾迹
 */
export function particlesSketch(p) {
  const NUM = 400
  const particles = []

  class Particle {
    constructor() {
      this.reset()
    }

    reset() {
      this.pos = p.createVector(p.random(p.width), p.random(p.height))
      this.vel = p5.Vector.random2D().mult(p.random(0.5, 2))
      this.acc = p.createVector(0, 0)
      this.size = p.random(2, 5)
      this.hue = p.random(200, 320) // 蓝紫色调
      this.life = p.random(150, 255)
      this.maxLife = this.life
    }

    applyForce(force) {
      this.acc.add(force)
    }

    update() {
      const mouse = p.createVector(p.mouseX, p.mouseY)
      const d = p5.Vector.dist(this.pos, mouse)
      if (d > 0 && d < 180) {
        const force = p5.Vector.sub(mouse, this.pos).normalize()
        // 近时斥力，远时引力
        const strength = d < 60 ? -2 : 0.8
        force.mult((strength * 180) / (d * d + 1))
        this.applyForce(force)
      }

      this.vel.add(this.acc)
      this.vel.limit(4)
      this.pos.add(this.vel)
      this.acc.mult(0)
      this.life -= 1.2

      // 边缘回绕
      if (this.pos.x < 0) this.pos.x = p.width
      if (this.pos.x > p.width) this.pos.x = 0
      if (this.pos.y < 0) this.pos.y = p.height
      if (this.pos.y > p.height) this.pos.y = 0
    }

    draw() {
      const alpha = (this.life / this.maxLife) * 200
      p.colorMode(p.HSB)
      p.fill(this.hue, 80, 100, alpha / 255)
      p.noStroke()
      p.ellipse(this.pos.x, this.pos.y, this.size)
      p.colorMode(p.RGB)
    }

    isDead() {
      return this.life <= 0
    }
  }

  p.setup = () => {
    p.createCanvas(p.windowWidth - 220, p.windowHeight - 57)
    for (let i = 0; i < NUM; i++) particles.push(new Particle())
  }

  p.draw = () => {
    p.background(8, 8, 18, 25)

    for (let i = particles.length - 1; i >= 0; i--) {
      particles[i].update()
      particles[i].draw()
      if (particles[i].isDead()) {
        particles[i].reset()
      }
    }

    // 鼠标指示圆
    p.noFill()
    p.stroke(255, 255, 255, 40)
    p.strokeWeight(1)
    p.ellipse(p.mouseX, p.mouseY, 120, 120)
    p.ellipse(p.mouseX, p.mouseY, 60, 60)

    // 说明文字
    p.noStroke()
    p.fill(148, 163, 184)
    p.textSize(12)
    p.textAlign(p.LEFT)
    p.text('移动鼠标改变粒子引力方向', 12, p.height - 12)
  }

  p.windowResized = () => {
    p.resizeCanvas(p.windowWidth - 220, p.windowHeight - 57)
  }
}
