/**@typedef {import("../../types/types").HSL} HSL */
/**@typedef {import("../../types/types").PointerState} PointerState */

import { createHTMLElement } from "../helpers"
import { UIComponent } from "../ui-component"
import { compat_ui_styles_css } from "./templates/ui-templates/compat-ui-styles.templates"
import { compat_ui_foot_html } from "./templates/ui-templates/compat-ui/compat-ui-foot.templates"
import { compat_ui_main_html } from "./templates/ui-templates/compat-ui/compat-ui-main.templates"
import { control_panel_icon_html } from "./templates/ui-templates/compat-ui/control-panel/control-panel-icon.templates"
import { menu_icon_html } from "./templates/ui-templates/menu/menu-icon.templates"
import { ui_container_html } from "./templates/ui-templates/ui-container.templates"
import { ui_foot_html } from "./templates/ui-templates/ui-foot.templates"
import { ui_main_html } from "./templates/ui-templates/ui-main.templates"
import { ui_nav_html } from "./templates/ui-templates/ui-nav.templates"

/**
 * @type {typeof HTMLElement}
 */
// @ts-ignore
const BaseElement = typeof window !== "undefined" ? HTMLElement : class { }

/**
 * @extends {BaseElement}
 */
export class CompatUIElement extends BaseElement {
    constructor() {
        super()

        /**@type {UIComponent[]} */
        this.components = []

        this.shadowRootRef = this.attachShadow({ mode: 'open' })
        this.shadowHost = document.createElement('div')
        this.shadowHost.id = 'sk-shadow-host'
        this.shadowHost.classList.add('sk-shadow-host')
        this.shadowHost.innerHTML = ui_container_html

        this.grabbingPuller = false
        /**@type {(() => void)[]} */
        this.unsubEvents = []
        /**@type {CanvasBackground | null} */
        this.background = null

        const styles = document.createElement('style')
        styles.textContent = compat_ui_styles_css
        this.shadowRootRef.appendChild(styles)
        this.shadowRootRef.appendChild(this.shadowHost)

        this.uiContainer = /**@type {HTMLDivElement} */(this.shadowRootRef.getElementById('sk-compat-ui'))
    }

    injectFontLink() {
        const link = document.createElement('link')
        link.id = "sk-font-link"
        link.href = "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap"
        link.rel = "stylesheet"
        document.head.appendChild(link)
    }

    connectedCallback() {
        console.log("connected compat-ui")
        this.injectFontLink()
        this.render()
    }

    disconnectedCallback() {
        if (this.background) {
            this.background.removeEvents()
        }

        this.removeHomeEvents()
        const fontLink = document.getElementById('sk-font-link')
        if (fontLink) document.head.removeChild(fontLink)
    }

    /**@param {string | undefined} page */
    render(page = undefined) {
        if (this.unsubEvents.length > 0) this.unsubEvents.forEach(cleanup => cleanup())

        try {
            page ? this.renderUIContent(page) : this.renderUIContent("home")
        } catch (error) {
            console.error(`[shinkom-render-error] ${error}`)
        }
    }

    /**@param {string} page */
    renderUIContent(page) {
        switch (page) {
            case "home": {
                this.setupHomeEvents()
                this.uiContainer.replaceChildren(this.renderHome())
            }
        }
    }

    renderHome() {
        try {
            const nav = createHTMLElement(ui_nav_html)
            const main = createHTMLElement(ui_main_html)
            const foot = createHTMLElement(ui_foot_html)
            const menu = createHTMLElement(menu_icon_html)

            nav.appendChild(menu)
            for (const comp of this.components) {
                if (comp.name === "control-panel") {
                    nav.appendChild(createHTMLElement(control_panel_icon_html))
                    break
                }
            }

            main.innerHTML = compat_ui_main_html
            foot.innerHTML = compat_ui_foot_html

            const fragment = document.createDocumentFragment()
            fragment.appendChild(nav)
            fragment.appendChild(main)
            fragment.appendChild(foot)

            this.background = new CanvasBackground(/**@type {HTMLCanvasElement} */(fragment.getElementById('sk-compat-ui-background')), this.uiContainer)

            return fragment
        } catch (error) {
            throw error
        }
    }

    setupHomeEvents() {
        /**
         * @param {Window & typeof globalThis | HTMLElement} context
         * @param {keyof HTMLElementEventMap} type 
         * @param {(this: HTMLElement, ev: HTMLElementEventMap[type]) => any} cb 
         */
        const cleanup = (context, type, cb) => () => context.removeEventListener(type, cb)
        const container = this.shadowRootRef.getElementById('sk-compat-ui-container')
        const puller = this.shadowRootRef.getElementById('sk-compat-ui-puller')
        const lowerThreshold = innerHeight * .3

        /**@type {number | null} */
        let pendingPos = null
        /**@type {number | null} */
        let dragRaf = null

        const applyOffset = () => {
            dragRaf = null
            if (pendingPos !== null && this.grabbingPuller && container) {
                container.style.setProperty('--sk-ty-offset', `${pendingPos}px`)
            }
        }

        if (container && puller) {
            /**@param {any} e */
            const handlePointerRelease = e => {
                container.style.transition = "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)"
                const val = Number(container.style.getPropertyValue('--sk-ty-offset').split("px").join(""))
                if (val < lowerThreshold && val > 16) {
                    container.style.setProperty('--sk-ty-offset', `16px`)
                } else if (val > lowerThreshold) {
                    container.style.setProperty('--sk-ty-offset', `${Math.floor(innerHeight * .65)}px`)
                }
                this.grabbingPuller = false
                puller.releasePointerCapture(e.pointerId)
            }
            /**@param {any} e */
            const handlePointerDown = e => {
                container.style.removeProperty("transition")
                this.grabbingPuller = true
                puller.setPointerCapture(e.pointerId)
            }
            /**@param {any} e */
            const handlePointerMove = e => {
                if (this.grabbingPuller) {
                    const hLimit = innerHeight * .65
                    const pos = (innerHeight - e.clientY) + (puller.offsetHeight / 2)
                    const clampedPos = Math.max(16, Math.min(hLimit, pos))

                    pendingPos = clampedPos
                    if (dragRaf === null) {
                        dragRaf = requestAnimationFrame(applyOffset)
                    }
                }
            }

            puller.addEventListener('pointerdown', handlePointerDown)
            puller.addEventListener('pointermove', handlePointerMove)
            puller.addEventListener('pointerup', handlePointerRelease)
            puller.addEventListener('pointercancel', handlePointerRelease)

            this.unsubEvents.push(
                cleanup(puller, 'pointerdown', handlePointerDown),
                cleanup(puller, 'pointermove', handlePointerMove),
                cleanup(puller, 'pointerup', handlePointerRelease),
                cleanup(puller, 'pointercancel', handlePointerRelease),
            )
        }
    }

    removeHomeEvents() {
        this.unsubEvents.forEach(cleanup => cleanup())
        this.unsubEvents = []
    }
}

class CanvasBackground {
    /**
     * 
     * @param {HTMLCanvasElement} canvas 
     * @param {HTMLDivElement} container 
     */
    constructor(canvas, container) {
        /**@type {HTMLCanvasElement | null} */
        this.canvas = canvas
        this.container = container

        this.dpr = Math.min(window.devicePixelRatio || 1, 1.5)

        /**@type {number} */
        this.width = this.container.offsetWidth * this.dpr
        /**@type {number} */
        this.height = this.container.offsetHeight * this.dpr
        /**@type {number} */
        this.curCenterX = this.width / 2 + 20
        /**@type {number} */
        this.curCenterY = this.height / 2 + 20

        this.canvas.width = this.width
        this.canvas.height = this.height

        /**@type {CanvasRenderingContext2D | null} */
        this.ctx = canvas.getContext('2d')
        if (this.ctx) this.ctx.scale(this.dpr, this.dpr)

        this.pointer = {
            x: 0,
            y: 0,
            active: false
        }

        this.raf = null

        this.offscreen = new OffscreenCanvas(this.width, this.height)
        this.osCtx = this.offscreen.getContext('2d')
        this.particleArray = this.generateClusterParticles()
        /**@type {(() => void)[]} */
        this.unsubEvents = []

        this.draw = this.draw.bind(this)
        this.draw()
        this.setupEvents()
    }

    generateClusterParticles() {
        if (!this.ctx) return
        const clusters = [
            { offsetX: 0, offsetY: -100, spreadRadius: 100, count: 128, drawSize: 8, color: { hue: 297, saturation: 100, lightness: 20 } },
            { offsetX: -120, offsetY: -25, spreadRadius: 100, count: 128, drawSize: 8, color: { hue: 237, saturation: 100, lightness: 20 } },
            { offsetX: -80, offsetY: 80, spreadRadius: 100, count: 128, drawSize: 8, color: { hue: 120, saturation: 100, lightness: 20 } },
            { offsetX: 80, offsetY: 80, spreadRadius: 100, count: 128, drawSize: 8, color: { hue: 67, saturation: 100, lightness: 20 } },
            { offsetX: 120, offsetY: -25, spreadRadius: 100, count: 128, drawSize: 8, color: { hue: 0, saturation: 100, lightness: 20 } },
        ]

        const particles = []

        for (const cfg of clusters) {
            const anchorX = this.curCenterX + cfg.offsetX
            const anchorY = this.curCenterY + cfg.offsetY

            for (let i = 0; i < cfg.count; i++) {
                const angle = Math.random() * Math.PI * 2;
                const r = cfg.spreadRadius * Math.sqrt(Math.random())
                const homeX = Math.floor(anchorX + Math.cos(angle) * r)
                const homeY = Math.floor(anchorY + Math.sin(angle) * r)
                const sizeJitter = cfg.drawSize * (.85 + Math.random() * .3)

                particles.push(new Particle(homeX, homeY, sizeJitter, cfg.color, this.ctx))
            }
        }

        return particles
    }

    renderParticles() {
        if (!this.osCtx || !this.ctx || !this.particleArray) return

        this.osCtx.clearRect(0, 0, this.osCtx.canvas.width, this.osCtx.canvas.height)

        this.osCtx.save()
        this.osCtx.globalCompositeOperation = 'lighter'
        for (const p of this.particleArray) {
            p.draw(this.osCtx)
        }
        this.osCtx.restore()

        this.ctx.save()
        this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height)
        this.ctx.filter = 'blur(40px)'
        this.ctx.drawImage(this.offscreen, 0, 0)
        this.ctx.restore()
    }

    draw() {
        if (!this.particleArray) return
        let particleMoving = false

        for (const p of this.particleArray) {
            const hasMotion = p.updatePhysics(this.pointer)
            if (hasMotion) particleMoving = true
        }

        this.renderParticles()

        if (particleMoving) {
            this.raf = requestAnimationFrame(this.draw)
        } else {
            this.raf = null
        }
    }

    startParticleAnimLoop() {
        if (this.raf === null) {
            this.raf = requestAnimationFrame(this.draw)
        }
    }

    handleCanvasResize() {
        if (!this.canvas) return
        const newWidth = this.container.offsetWidth * this.dpr
        const newHeight = this.container.offsetHeight * this.dpr

        this.width = newWidth
        this.height = newHeight

        this.canvas.width = this.width
        this.canvas.height = this.height

        this.offscreen.width = this.width
        this.offscreen.height = this.height

        const newCenterX = this.width / 2
        const newCenterY = this.height / 2

        this.recenterParticles(newCenterX, newCenterY, false)
        this.startParticleAnimLoop()
    }

    /**
     * 
     * @param {PointerEvent} e 
     * @returns {{x: number, y: number} | undefined}
     */
    getCanvasCoords(e) {
        if (!this.canvas) return
        const rect = this.canvas.getBoundingClientRect()
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        }
    }

    /**
     * 
     * @param {number} influenceRadius 
     * @returns {boolean}
     */
    isNearParticleCluster(influenceRadius) {
        const distSq = (this.pointer.x - this.curCenterX) ** 2 + (this.pointer.y - this.curCenterY) ** 2
        return distSq <= influenceRadius ** 2
    }

    /**
     * 
     * @param {number} newCenterX 
     * @param {number} newCenterY 
     * @param {boolean} shiftCurrentPos 
     */
    recenterParticles(newCenterX, newCenterY, shiftCurrentPos = true) {
        if (!this.particleArray) return
        const dx = newCenterX - this.curCenterX
        const dy = newCenterY - this.curCenterY

        if (dx === 0 && dy === 0) return

        for (const p of this.particleArray) {
            p.homeX += dx
            p.homeY += dy

            if (shiftCurrentPos) {
                p.x += dx
                p.y += dy
            }
        }

        this.curCenterX = newCenterX
        this.curCenterY = newCenterY
    }

    setupEvents() {
        if (!this.canvas) return
        /**
         * @param {Window & typeof globalThis | HTMLCanvasElement} context
         * @param {keyof HTMLElementEventMap} type 
         * @param {(this: HTMLCanvasElement, ev: HTMLElementEventMap[type]) => any} cb 
         */
        const cleanup = (context, type, cb) => () => context.removeEventListener(type, cb)

        const handleCanvasResize = this.handleCanvasResize.bind(this)

        /**@param {any} e */
        const handlePointerMove = (e) => {
            const coords = this.getCanvasCoords(e)
            if (coords) {
                const { x, y } = coords

                this.pointer.x = x
                this.pointer.y = y

                if (this.pointer.active && this.isNearParticleCluster(256)) {
                    this.startParticleAnimLoop()
                }
            }
        }

        const handleEnter = () => this.pointer.active = true
        const handleLeave = () => this.pointer.active = false

        window.addEventListener('resize', handleCanvasResize)
        window.addEventListener('pointermove', handlePointerMove)

        this.canvas.addEventListener('pointerleave', handleLeave)
        this.canvas.addEventListener('pointerenter', handleEnter)

        this.unsubEvents.push(
            cleanup(window, 'resize', handleCanvasResize),
            cleanup(window, 'pointermove', handlePointerMove),
            cleanup(this.canvas, 'pointerleave', handleLeave),
            cleanup(this.canvas, 'pointerenter', handleEnter)
        )
    }

    removeEvents() {
        this.unsubEvents.forEach(cleanup => cleanup())
        this.unsubEvents = []
    }
}

class Particle {
    dist = Infinity;
    vx = 0
    vy = 0
    ax = 0
    ay = 0
    static delta = 1 / 60

    /**
     * 
     * @param {number} homeX 
     * @param {number} homeY 
     * @param {number} rad 
     * @param {HSL} color 
     * @param {CanvasRenderingContext2D} ctx 
     */
    constructor(homeX, homeY, rad, color, ctx) {
        this.homeX = homeX
        this.homeY = homeY
        this.rad = rad
        this.color = typeof color === 'string' ? color : `hsl(${color.hue}, ${color.saturation}%, ${color.lightness}%)`
        this.ctx = ctx
        this.x = this.homeX
        this.y = this.homeY

        this.responseScale = .85 + Math.random() * .3
    }

    /**
     * 
     * @param {CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D} targetCtx 
     */
    draw(targetCtx = this.ctx) {
        targetCtx.beginPath()
        targetCtx.arc(this.x, this.y, this.rad, 0, Math.PI * 2, true)
        targetCtx.closePath()
        targetCtx.fillStyle = this.color
        targetCtx.fill()
    }

    /**
     * 
     * @param {PointerState} pointer 
     * @returns 
     */
    updatePhysics(pointer) {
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

        this.vx = this.vx + this.ax * Particle.delta
        this.vy = this.vy + this.ay * Particle.delta

        this.x = Math.floor(this.x + this.vx * Particle.delta)
        this.y = Math.floor(this.y + this.vy * Particle.delta)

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