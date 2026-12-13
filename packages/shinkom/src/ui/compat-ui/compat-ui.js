/**@typedef {import('../../types/public').UISharedState} UISharedState */
import { ShinkomBus, ShinkomState, UIComponent } from '../../core'
import { CompatUIElement } from '../../core/elements'
import { CompatControlPanel } from '../control-panel'

/**@type {WeakMap<WeakKey, UISharedState>} */
const internalState = new WeakMap()

export class CompatUI {
    /**@type {AbortController | null} */
    #compatUIController = null
    /**
     * Initializes the provided UI components.
     * 
     * It requires an instance of the `ShinkomBus` and `ShinkomState` and the UI
     * components to be mounted.
     * 
     * It sets a `WeakMap` with the Proxy state from the state service for binding
     * state to the components after being mounted.
     * 
     * @param {ShinkomBus} _bus
     * @param {ShinkomState} stateService
     * @param {UIComponent[]} components
     */
    constructor(_bus, stateService, components = []) {
        /**@type {UIComponent[]} */
        this.components = components

        CompatUI.register()

        /**@type {CompatUIElement | null} */
        this.compatUIEl = null

        internalState.set(this, stateService.getState())
    }

    static register() {
        if (typeof window !== 'undefined' && 'customElements' in globalThis) {
            if (!globalThis.customElements.get('sk-compat-ui')) {
                globalThis.customElements.define('sk-compat-ui', CompatUIElement)
            }
        }
    }

    /**
     * Bind state proxy to UI components.
     */
    #bindState() {
        const state = internalState.get(this)

        if (state) {
            state.ignore.compatUIEl = this.compatUIEl

            this.components.forEach(comp => comp.bindState(state))
        }
    }

    /**
     * Initializes CompatUI components.
     */
    init() {
        try {
            this.compatUIEl = /**@type {CompatUIElement} */(document.createElement('sk-compat-ui'))

            this.compatUIEl.components = this.components

            document.body.appendChild(this.compatUIEl)

            this.components.forEach(comp => {
                if (comp.name === "control-panel") return
                if (this.compatUIEl) comp.mount(this.compatUIEl.uiContainer)
            })

            this.#bindState()

            this.#setupShadowListeners()
        } catch (error) {
            console.error(`Compat UI initialization error: ${error}`)
        }
    }

    #setupShadowListeners() {
        if (!this.compatUIEl) return

        this.#compatUIController = new AbortController()

        const { signal } = this.#compatUIController

        this.compatUIEl.shadowHost.addEventListener('click', this.#handleClickEvents, { signal })
    }

    #resetInternalState() {
        if (this.#compatUIController) {
            this.#compatUIController.abort()
            this.#compatUIController = null
        }
    }

    /**
     * Destroys CompatUI component instances.
     */
    destroy() {
        this.components.forEach(comp => {
            comp.unmount()
        })
        this.components = []

        this.#resetInternalState()

        if (this.compatUIEl) {
            this.compatUIEl.remove()
            this.compatUIEl = null
        }
    }

    /**@param {PointerEvent} e */
    #handleClickEvents = e => {
        if (!this.compatUIEl) return

        const controlPanelComponent = /**@type {CompatControlPanel} */ (this.components.find(comp => comp.name === "control-panel"))
        switch (/**@type {HTMLElement} */(e.target).id) {
            case "sk-menu-ic": {
                console.log("clicked menu icon")
                break
            }
            case "sk-ctrl-pnl-ic": {
                console.log("clicked control panel icon")
                if (controlPanelComponent.controlPanelEl) {
                    controlPanelComponent.unmountSoft()
                } else {
                    controlPanelComponent.mountSoft(this.compatUIEl.uiContainer)
                }
                break
            }
        }
    }
}