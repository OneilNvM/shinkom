type PointerState = {
    x: number;
    y: number;
    active: boolean;
}

type HSL = {
    hue: number;
    saturation: number;
    lightness: number;
}

type ParticleClusterConfig = {
    offsetX: number;
    offsetY: number;
    spreadRadius: number;
    count: number;
    drawSize: number;
    color: HSL;
}

class Particle {
    homeX: number;
    homeY: number;
    x: number;
    y: number;
    rad: number;
    dist = Infinity;
    vx = 0
    vy = 0
    ax = 0
    ay = 0
    delta = 1 / 60
    color: string;
    ctx: CanvasRenderingContext2D;
    responseScale: number;

    constructor(homeX: number, homeY: number, rad: number, color: string | HSL, ctx: CanvasRenderingContext2D) {
        this.homeX = homeX
        this.homeY = homeY
        this.rad = rad
        this.color = typeof color === 'string' ? color : `hsl(${color.hue}, ${color.saturation}%, ${color.lightness}%)`
        this.ctx = ctx
        this.x = this.homeX
        this.y = this.homeY

        this.responseScale = .85 + Math.random() * .3
    }

    draw(targetCtx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D = this.ctx) {
        targetCtx.beginPath()
        targetCtx.arc(this.x, this.y, this.rad, 0, Math.PI * 2, true)
        targetCtx.closePath()
        targetCtx.fillStyle = this.color
        targetCtx.fill()
    }

    updatePhysics(pointer: PointerState) {
        const stiffness = 2 * this.responseScale
        const dampingCo = 1
        const mass = 1

        const repulsionRadius = 50 * this.responseScale
        const repulsionStrength = 4000 * this.responseScale
        const radiusSq = repulsionRadius * repulsionRadius

        let repulseX = 0
        let repulseY = 0

        if (pointer.active) {
            const dx = this.x - pointer.x
            const dy = this.y - pointer.y
            const distSq = dx * dx + dy * dy

            if (distSq > 0.0001 && distSq < radiusSq) {
                this.dist = Math.sqrt(distSq)
                const nx = dx / this.dist
                const ny = dy / this.dist
                const falloff = 1 - this.dist / repulsionRadius
                const forceMag = falloff * repulsionStrength

                repulseX = nx * forceMag
                repulseY = ny * forceMag
            }
        }

        const springX = -stiffness * (this.x - this.homeX)
        const springY = -stiffness * (this.y - this.homeY)
        const dampX = -dampingCo * this.vx
        const dampY = -dampingCo * this.vy

        const fX = springX + dampX + repulseX
        const fY = springY + dampY + repulseY

        this.ax = fX / mass
        this.ay = fY / mass

        this.vx = this.vx + this.ax * this.delta
        this.vy = this.vy + this.ay * this.delta

        this.x = Math.floor(this.x + this.vx * this.delta)
        this.y = Math.floor(this.y + this.vy * this.delta)

        const dx = this.homeX - this.x
        const dy = this.homeY - this.y
        const distSq = dx * dx + dy * dy
        const velSq = this.vx * this.vx + this.vy * this.vy

        const distThreshold = 10
        const velThreshold = 10

        const isNearPointer = pointer.active && (this.x - pointer.x) ** 2 + (this.y - pointer.y) ** 2 < radiusSq

        if (!isNearPointer && distSq < distThreshold * distThreshold && velSq < velThreshold * velThreshold) {
            this.x = this.homeX
            this.y = this.homeY
            this.vx = 0
            this.vy = 0
            this.ax = 0
            this.ay = 0

            return false
        }
        return true
    }
}

const canvas = document.getElementById('sk-compat-ui-background') as HTMLCanvasElement
const container = document.getElementById('sk-compat-ui')!
const dpr = Math.min(window.devicePixelRatio || 1, 1.5)

let width = container.offsetWidth
let height = container.offsetHeight
let curCenterX = width / 2
let curCenterY = height / 2

canvas.width = width * dpr
canvas.height = height * dpr

const ctx = canvas.getContext('2d')!

ctx.scale(dpr, dpr)

let pointer: PointerState = {
    x: 0,
    y: 0,
    active: false
}
let raf: number | null = null
const offscreen = new OffscreenCanvas(width * dpr, height * dpr)
const osCtx = offscreen.getContext('2d')!
const particleArray = generateClusterParticles(curCenterX, curCenterY, ctx)

function generateClusterParticles(centerX: number, centerY: number, ctx: CanvasRenderingContext2D) {
    const clusters: ParticleClusterConfig[] = [
        { offsetX: 0, offsetY: -100, spreadRadius: 100, count: 128, drawSize: 8, color: { hue: 297, saturation: 100, lightness: 20 } },
        { offsetX: -120, offsetY: -25, spreadRadius: 100, count: 128, drawSize: 8, color: { hue: 237, saturation: 100, lightness: 20 } },
        { offsetX: -80, offsetY: 80, spreadRadius: 100, count: 128, drawSize: 8, color: { hue: 120, saturation: 100, lightness: 20 } },
        { offsetX: 80, offsetY: 80, spreadRadius: 100, count: 128, drawSize: 8, color: { hue: 67, saturation: 100, lightness: 20 } },
        { offsetX: 120, offsetY: -25, spreadRadius: 100, count: 128, drawSize: 8, color: { hue: 0, saturation: 100, lightness: 20 } },
    ]

    const particles: Particle[] = []

    for (const cfg of clusters) {
        const anchorX = centerX + cfg.offsetX
        const anchorY = centerY + cfg.offsetY

        for (let i = 0; i < cfg.count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const r = cfg.spreadRadius * Math.sqrt(Math.random())
            const homeX = Math.floor(anchorX + Math.cos(angle) * r)
            const homeY = Math.floor(anchorY + Math.sin(angle) * r)
            const sizeJitter = cfg.drawSize * (.85 + Math.random() * .3)

            particles.push(new Particle(homeX, homeY, sizeJitter, cfg.color, ctx))
        }
    }

    return particles
}

function renderParticles(particles: Particle[], ctx: CanvasRenderingContext2D, offscreen: OffscreenCanvas, offscreenCtx: OffscreenCanvasRenderingContext2D) {
    offscreenCtx.clearRect(0, 0, offscreenCtx.canvas.width, offscreenCtx.canvas.height)

    offscreenCtx.save()
    offscreenCtx.globalCompositeOperation = 'lighter'
    for (const p of particles) {
        p.draw(offscreenCtx)
    }
    offscreenCtx.restore()

    ctx.save()
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
    ctx.filter = 'blur(40px)'
    ctx.drawImage(offscreen, 0, 0)
    ctx.restore()
}

function startParticleAnimLoop() {
    if (raf === null) {
        raf = requestAnimationFrame(draw)
    }
}

function draw() {
    let particleMoving = false

    for (const p of particleArray) {
        const hasMotion = p.updatePhysics(pointer)
        if (hasMotion) particleMoving = true
    }

    renderParticles(particleArray, ctx, offscreen, osCtx)

    if (particleMoving) {
        raf = requestAnimationFrame(draw)
    } else {
        raf = null
    }
}

function getCanvasCoords(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    }
}

function isNearParticleCluster(px: number, py: number, centerX: number, centerY: number, influenceRadius: number) {
    const distSq = (px - centerX) ** 2 + (py - centerY) ** 2
    return distSq <= influenceRadius
}

function recenterParticles(particles: Particle[], newCenterX: number, newCenterY: number, shiftCurrentPos: boolean = true) {
    const dx = newCenterX - curCenterX
    const dy = newCenterY - curCenterY

    if (dx === 0 && dy === 0) return

    for (const p of particles) {
        p.homeX += dx
        p.homeY += dy

        if (shiftCurrentPos) {
            p.x += dx
            p.y += dy
        }
    }

    curCenterX = newCenterX
    curCenterY = newCenterY
}

function handleCanvasResize() {
    const newWidth = container.offsetWidth * dpr
    const newHeight = container.offsetHeight * dpr

    width = newWidth
    height = newHeight

    canvas.width = width
    canvas.height = height

    offscreen.width = width
    offscreen.height = height

    const newCenterX = width / 2
    const newCenterY = height / 2

    recenterParticles(particleArray, newCenterX, newCenterY, false)
    startParticleAnimLoop()
}

window.addEventListener('resize', handleCanvasResize)

canvas.addEventListener('pointerleave', () => {
    pointer.active = false
})
canvas.addEventListener('pointerenter', () => {
    pointer.active = true
})

window.addEventListener('pointermove', e => {
    const { x, y } = getCanvasCoords(e)

    pointer.x = x
    pointer.y = y

    if (pointer.active && isNearParticleCluster(pointer.x, pointer.y, curCenterX, curCenterY, 256 ** 2)) {
        startParticleAnimLoop()
    }
})

draw()