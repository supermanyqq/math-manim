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
  let LEN_RATIO_R = 0.8   // right branch length ratio
  let LEN_RATIO_L = 0.8   // left branch length ratio
  let ANGLE_R     = Math.PI / 12  // right branch angle (+), default 15°
  let ANGLE_L     = Math.PI / 12  // left branch angle (-), default 15°
  const MIN_LEN   = 10

  const FPS          = 20
  const TOTAL_FRAMES = FPS * 5   // 5-second total animation
  let GROW_FRAMES  = 7           // frames per depth level, computed in setup

  let startLen    = 100
  let fullDepth   = 14
  let maxDepth    = 0    // fully-grown levels; frontier = maxDepth+1
  let growProgress = 0  // 0→1: how far the current frontier level has grown
  let windTime    = 0
  let cachedOffsetY = 2.5   // rootY = h/2 + cachedOffsetY * startLen
  let cachedXHalf   = 2.74  // max half-width of tree / startLen
  let cachedYSpan   = 5.0   // total height span of tree / startLen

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

  // Walk the full tree (unit startLen) to compute spatial bounding box.
  // len < 0.02 cutoff is efficient for all ratio/angle combos (proved convergent).
  function computeBounds() {
    let xMin = 0, xMax = 0, yMin = 0, yMax = 0
    function walk(px, py, angle, len) {
      if (len < 0.02) return
      const tx = px + Math.sin(angle) * len
      const ty = py - Math.cos(angle) * len
      if (tx < xMin) xMin = tx
      if (tx > xMax) xMax = tx
      if (ty < yMin) yMin = ty
      if (ty > yMax) yMax = ty
      walk(tx, ty, angle + ANGLE_R, len * LEN_RATIO_R)
      walk(tx, ty, angle - ANGLE_L, len * LEN_RATIO_L)
    }
    walk(0, 0, 0, 1)
    cachedOffsetY = -(yMin + yMax) / 2
    cachedXHalf   = Math.max(Math.abs(xMin), Math.abs(xMax))
    cachedYSpan   = yMax - yMin
  }

  // ease-out curve: fast start, gently decelerates
  function easeOut(t) { return 1 - Math.pow(1 - t, 2.5) }

  // (x, y) : branch root in canvas space
  // len    : full length of this branch
  // angle  : direction (0 = straight up, clockwise +)
  // depth  : levels remaining (1 = frontier that is currently growing)
  function branch(x, y, len, angle, depth) {
    // Is this the actively-growing frontier level?
    const isFrontier = (depth === 1) && (maxDepth < fullDepth)
    const prog       = isFrontier ? easeOut(growProgress) : 1.0

    // Current tip (may be partial while growing)
    const ex = x + Math.sin(angle) * len * prog
    const ey = y - Math.cos(angle) * len * prog

    // ── Terminal leaf node ──────────────────────────────
    if (depth <= 0 || len < MIN_LEN) {
      p.noStroke()
      // fade in with growProgress so leaves don't pop in abruptly
      const leafAlpha = isFrontier ? easeOut(growProgress) * 190 : 190
      p.fill(110, 150, 30, leafAlpha)
      p.push()
      p.translate(ex, ey)
      p.rotate(angle)
      p.ellipse(0, 0, 7, 9)
      p.pop()
      if (maxDepth >= fullDepth && leaves.length < 500 && p.random(1) < 0.008) {
        leaves.push(new Leaf(ex, ey))
      }
      return
    }

    // ── Draw branch line ────────────────────────────────
    if (prog > 0.004) {
      const ratio = len / startLen
      const sw    = Math.max(0.5, ratio * 13)
      const br    = 80 + ratio * 90
      const al    = (120 + ratio * 135) * (isFrontier ? Math.max(0.25, prog) : 1)
      p.stroke(br + 40, br, br * 0.35, al)
      p.strokeWeight(sw)
      p.line(x, y, ex, ey)
    }

    // ── Frontier: glowing tip, no recursion ─────────────
    if (isFrontier) {
      if (prog > 0.01) {
        const dotR = p.lerp(9, 3, prog)
        p.noStroke()
        p.fill(80, 220, 80, 70 * (1 - prog * 0.5))   // outer halo (green)
        p.ellipse(ex, ey, dotR * 2.8)
        p.fill(160, 255, 100, 220)                    // bright core (green)
        p.ellipse(ex, ey, dotR)
      }
      return   // children appear only after this level is fully grown
    }

    // ── Recurse into children ───────────────────────────
    branch(ex, ey, len * LEN_RATIO_R, angle + ANGLE_R, depth - 1)
    branch(ex, ey, len * LEN_RATIO_L, angle - ANGLE_L, depth - 1)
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
    const byWidth  = p.width  * 0.44 / Math.max(cachedXHalf, 0.01)
    const byHeight = p.height * 0.80 / Math.max(cachedYSpan,  0.01)
    return Math.min(byWidth, byHeight)
  }

  // Public API: called from outside to change the angle preset
  p.setAngle = (preset) => {
    if (preset === '30+15') {
      ANGLE_R     = 15 * Math.PI / 180
      ANGLE_L     = 30 * Math.PI / 180
      LEN_RATIO_R = 0.9
      LEN_RATIO_L = 0.6
    } else {
      const half  = (Number(preset) / 2) * Math.PI / 180
      ANGLE_R     = half
      ANGLE_L     = half
      LEN_RATIO_R = 0.8
      LEN_RATIO_L = 0.8
    }
    maxDepth     = 0
    growProgress = 0
    leaves.length = 0
    computeBounds()
  }

  p.setup = () => {
    const { w, h } = canvasSize()
    p.createCanvas(w, h)
    p.frameRate(FPS)
    computeBounds()
    startLen     = calcStartLen()
    fullDepth    = Math.ceil(Math.log(startLen / MIN_LEN) / Math.log(1 / Math.max(LEN_RATIO_R, LEN_RATIO_L)))
    GROW_FRAMES  = Math.max(2, Math.floor(TOTAL_FRAMES / fullDepth))
    maxDepth     = 0
    growProgress = 0
  }

  p.draw = () => {
    p.background(8, 8, 18)
    windTime += 0.012
    startLen = calcStartLen()

    // Advance frontier growth
    if (maxDepth < fullDepth) {
      growProgress += 1 / GROW_FRAMES
      if (growProgress >= 1) {
        growProgress = 0
        maxDepth++
      }
    }

    // Sway amplitude scales down as angle grows: large angles (e.g. 180°) are
    // visually symmetric and any tilt looks wrong, so reduce towards 0.
    const maxSway = 0.04 * Math.max(0, 1 - Math.max(ANGLE_R, ANGLE_L) / (Math.PI / 2))
    const sway = Math.sin(windTime * 0.7) * maxSway

    // rootY: vertically centers the tree bounding box in the canvas
    const rootY = p.height * 0.5 + cachedOffsetY * startLen
    // maxDepth+1 so depth=1 is always the current growing frontier
    branch(p.width / 2, rootY, startLen, sway, maxDepth + 1)

    for (let i = leaves.length - 1; i >= 0; i--) {
      leaves[i].update()
      leaves[i].draw()
      if (leaves[i].isDead()) leaves.splice(i, 1)
    }
  }

  p.mousePressed = () => {
    maxDepth     = 0
    growProgress = 0
    leaves.length = 0
  }

  p.windowResized = () => {
    const { w, h } = canvasSize()
    p.resizeCanvas(w, h)
    startLen     = calcStartLen()
    fullDepth    = Math.ceil(Math.log(startLen / MIN_LEN) / Math.log(1 / Math.max(LEN_RATIO_R, LEN_RATIO_L)))
    GROW_FRAMES  = Math.max(2, Math.floor(TOTAL_FRAMES / fullDepth))
  }
}