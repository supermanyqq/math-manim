/**
 * Fractal Tree - Growing Animation
 * Parameters: branches = 2, length ratio = 0.8, sibling angle = 30 degrees (+/-15 each side)
 *
 * Animation:
 *   - Starts from depth 1 (trunk only), expands one level every GROW_FRAMES frames
 *   - Newest frontier branches glow gold for FLASH_FRAMES frames
 *   - Wind applied as overall sway only (not accumulated through recursion)
 *   - Click to reset
 */
export function fractalSketch(p) {
  const LEN_RATIO  = 0.8
  const HALF_ANGLE = Math.PI / 12  // 15 degrees = 30/2
  const MIN_LEN    = 10

  const FPS         = 20
  const TOTAL_FRAMES = FPS * 5   // 5-second total animation
  let GROW_FRAMES  = 7           // frames per depth level, computed in setup
  let FLASH_FRAMES = 5           // new-branch highlight duration, computed in setup

  let startLen   = 100
  let fullDepth  = 14
  let maxDepth   = 1
  let growTimer  = 0
  let flashTimer = 0
  let windTime   = 0

  const leaves = []

  class Leaf {
    constructor(x, y) {
      this.x = x;  this.y = y
      this.vx = p.random(-0.6, 0.6)
      this.vy = p.random(-1.0, -0.2)
      this.ay = 0.025
      this.angle = p.random(p.TWO_PI)
      this.spin  = p.random(-0.04, 0.04)
      this.w = p.random(5, 9)
      this.r = Math.floor(p.random(90, 200))
      this.g = Math.floor(p.random(120, 190))
      this.life = 255
    }
    update() {
      this.vx += Math.sin(windTime * 1.3) * 0.025
      this.vy += this.ay
      this.x  += this.vx;  this.y += this.vy
      this.angle += this.spin
      this.life  -= 1.4
    }
    draw() {
      p.push()
      p.translate(this.x, this.y)
      p.rotate(this.angle)
      p.noStroke()
      p.fill(this.r, this.g, 28, this.life)
      p.ellipse(0, 0, this.w, this.w * 1.6)
      p.pop()
    }
    isDead() { return this.life <= 0 || this.y > p.height + 20 }
  }

  // (x, y): branch base in canvas coords
  // len   : branch length
  // angle : direction in radians (0 = straight up, clockwise positive)
  // depth : remaining levels to expand
  function branch(x, y, len, angle, depth) {
    const tipX = x + Math.sin(angle) * len
    const tipY = y - Math.cos(angle) * len

    // Leaf tip
    if (depth <= 0 || len < MIN_LEN) {
      p.noStroke()
      if (flashTimer > 0) {
        const t = flashTimer / FLASH_FRAMES
        p.fill(p.lerp(120, 255, t), p.lerp(150, 230, t), 30, 220)
      } else {
        p.fill(110, 150, 30, 190)
      }
      p.push()
      p.translate(tipX, tipY)
      p.rotate(angle)
      p.ellipse(0, 0, 7, 9)
      p.pop()
      if (maxDepth >= fullDepth && leaves.length < 500 && p.random(1) < 0.008) {
        leaves.push(new Leaf(tipX, tipY))
      }
      return
    }

    // Branch styling
    const ratio = len / startLen
    const sw    = Math.max(0.5, ratio * 13)
    const br    = 80 + ratio * 90
    const al    = 120 + ratio * 135

    if (depth === 1 && flashTimer > 0) {
      const t = flashTimer / FLASH_FRAMES
      p.stroke(
        p.lerp(br + 40, 255, t),
        p.lerp(br,      220, t),
        p.lerp(br * 0.35, 80, t),
        255
      )
      p.strokeWeight(sw * (1 + t * 0.6))
    } else {
      p.stroke(br + 40, br, br * 0.35, al)
      p.strokeWeight(sw)
    }
    p.line(x, y, tipX, tipY)

    const childLen = len * LEN_RATIO
    branch(tipX, tipY, childLen, angle + HALF_ANGLE, depth - 1)
    branch(tipX, tipY, childLen, angle - HALF_ANGLE, depth - 1)
  }

  function canvasSize() {
    // 9:16 portrait, 40px top/bottom padding, 20px left/right padding
    const availH = (p.windowHeight - 57) - 80
    const availW = (p.windowWidth  - 220) - 40
    const ch = Math.min(availH, availW * 16 / 9)
    return { w: Math.round(ch * 9 / 16), h: Math.round(ch) }
  }

  // Max half-width of tree  ≈ L0 × 2.74  (geometric series, angle=15°, ratio=0.8)
  // Max height of tree      ≈ L0 × 5.0   (geometric series, straight-up path)
  function calcStartLen() {
    const byWidth  = p.width  * 0.44 / 2.74   // 88% of canvas width total
    const byHeight = p.height * 0.80 / 5.0    // 80% of canvas height
    return Math.min(byWidth, byHeight)
  }

  p.setup = () => {
    const { w, h } = canvasSize()
    p.createCanvas(w, h)
    p.frameRate(FPS)
    startLen     = calcStartLen()
    fullDepth    = Math.ceil(Math.log(startLen / MIN_LEN) / Math.log(1 / LEN_RATIO))
    GROW_FRAMES  = Math.max(2, Math.floor(TOTAL_FRAMES / fullDepth))
    FLASH_FRAMES = Math.max(2, GROW_FRAMES - 2)
    maxDepth     = 1
  }

  p.draw = () => {
    p.background(8, 8, 18)
    windTime += 0.012
    startLen = calcStartLen()

    if (maxDepth < fullDepth) {
      if (++growTimer >= GROW_FRAMES) {
        growTimer  = 0
        maxDepth++
        flashTimer = FLASH_FRAMES
      }
    }
    if (flashTimer > 0) flashTimer--

    const sway = Math.sin(windTime * 0.7) * 0.04

    // root Y = canvas center + half of total tree height (~5×L0) → tree centered vertically
    const rootY = p.height * 0.5 + startLen * 2.5
    branch(p.width / 2, rootY, startLen, sway, maxDepth)

    for (let i = leaves.length - 1; i >= 0; i--) {
      leaves[i].update()
      leaves[i].draw()
      if (leaves[i].isDead()) leaves.splice(i, 1)
    }
  }

  p.mousePressed = () => {
    maxDepth   = 1
    growTimer  = 0
    flashTimer = 0
    leaves.length = 0
  }

  p.windowResized = () => {
    const { w, h } = canvasSize()
    p.resizeCanvas(w, h)
    startLen     = calcStartLen()
    fullDepth    = Math.ceil(Math.log(startLen / MIN_LEN) / Math.log(1 / LEN_RATIO))
    GROW_FRAMES  = Math.max(2, Math.floor(TOTAL_FRAMES / fullDepth))
    FLASH_FRAMES = Math.max(2, GROW_FRAMES - 2)
  }
}