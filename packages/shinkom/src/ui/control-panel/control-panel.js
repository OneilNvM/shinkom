/**@typedef {import('../../types/public').UISharedState} UISharedState */
/**@typedef {import('../../types/public').UISharedStateProps} UISharedStateProps */
import { ShinkomBus, ShinkomState, UIComponent } from '../../core';
import { CompatControlPanelElement, ControlPanelItem } from '../../core/elements';

/**
 * CompatControlPanel manages the visibility, tabs, and input controls of
 * the compatibility control panel overlay.
 *
 * It mounts the `<sk-control-panel>` custom element, binds control values
 * to shared UI state, and dispatches user-driven commands over the Shinkom
 * event bus.
 *
 * The panel supports inspector controls, compatibility view settings,
 * tab switching, and display transitions with or without view transition
 * support.
 *
 * @extends {UIComponent}
 */
export class CompatControlPanel extends UIComponent {
    /**@type {UISharedState | null} */
    #stateBind = null
    /**@type {AbortController | null} */
    #panelController = null;

    /**
     * Initializes the compatibility control panel.
     * 
     * It requires an instance of the `ShinkomBus` and `ShinkomState` to listen
     * for event bus emits and state service notifications.
     * 
     * It also registers the `<sk-control-panel>` custom element.
     * 
     * @param {ShinkomBus} bus 
     * @param {ShinkomState} stateService 
     */
    constructor(bus, stateService) {
        super("control-panel", bus, stateService)

        CompatControlPanel.register()

        /**@type {CompatControlPanelElement | null} */
        this.controlPanelEl = null;

        /**@type {number} */
        this.maxResultsHistory = 10

        /**@type {number} */
        this.depthLevel = 0;

        /**@type {boolean} */
        this.multiElements = false;

        /**@type {"inspector" | "compatView"} */
        this.currentTab = "inspector"

        this.tabs = ["inspector", "compatView"]
    }

    /**
     * Register custom elements to the CustomElementRegistry.
     */
    static register() {
        if (typeof window !== 'undefined' && 'customElements' in globalThis) {
            if (!globalThis.customElements.get('sk-control-panel')) {
                globalThis.customElements.define('sk-control-panel', CompatControlPanelElement)
            }
            if (!globalThis.customElements.get('sk-control-panel-item')) {
                globalThis.customElements.define('sk-control-panel-item', ControlPanelItem)
            }
        }
    }

    /**
     * @param {UISharedState} state 
     */
    bindState(state) {
        if (!this.#stateBind)
            this.#stateBind = state

        this.#stateBind.ignore.controlPanelEl = this.controlPanelEl
    }

    /**
     * @param {string} prop 
     * @param {any} val 
     */
    onStateChange(prop, val) {
        switch (prop) {
            case "inspector.switching":
                if (this.controlPanelEl) {
                    const toggleSwitchingButton = this.controlPanelEl.shadowRootRef.getElementById('sk-switching-btn')

                    if (toggleSwitchingButton)
                        toggleSwitchingButton.classList.toggle('active', val)
                }
                break;
            case "inspector.active":
                if (this.controlPanelEl) {
                    const toggleInspectorButton = this.controlPanelEl.shadowRootRef.getElementById('sk-insp-toggle-btn')

                    if (toggleInspectorButton)
                        toggleInspectorButton.classList.toggle('active', val)
                }
                break;
            default:
                break;
        }
    }

    /**@param {HTMLDivElement} container */
    mount(container) {
        if (this.controlPanelEl || document.querySelector('sk-control-panel')) return

        this.controlPanelEl = /**@type {CompatControlPanelElement}*/(document.createElement('sk-control-panel'))
        this.controlPanelEl.currentTab = this.currentTab

        if (this.#stateBind)
            this.#stateBind.ignore.controlPanelEl = this.controlPanelEl

        this.controlPanelEl._state = this.stateService

        container.appendChild(this.controlPanelEl)

        this.#setupShadowListeners()

        this.#handleControlPanelState(this.currentTab)
    }

    /**
     * Sets up event listeners within the `ShadowDOM`.
     */
    #setupShadowListeners() {
        if (!this.controlPanelEl) return

        this.#panelController = new AbortController()

        const { signal } = this.#panelController

        this.controlPanelEl.shadowHost.addEventListener('click', this.#handleToggleClick, { signal })
    }

    unmount() {
        try {
            if (!this.controlPanelEl) return;

            this.controlPanelEl.remove()
            this.controlPanelEl = null;

            this.#resetInternalState()
        } catch (error) {
            console.error(`Control panel destroy error: ${error}`)
        }
    }

    unmountSoft() {
        if (!this.controlPanelEl) return

        try {
            if (this.#panelController)
                this.#panelController.abort()

            this.#panelController = null
            this.controlPanelEl.remove()
            this.controlPanelEl = null

            if (this.#stateBind)
                this.#stateBind.ignore.controlPanelEl = null
        } catch (error) {
            console.error(`[shinkom-error] Control Panel error: ${error}`)
        }
    }

    /**
     * Resets any internal state and event listeners.
     */
    #resetInternalState() {
        if (this.#panelController)
            this.#panelController.abort()

        this.#panelController = null
        this.depthLevel = 0;
        this.maxResultsHistory = 10
        this.multiElements = false;

        if (this.#stateBind) {
            this.#stateBind.controlPanel.depthLevel = 0
            this.#stateBind.controlPanel.maxResultsHistory = 0
            this.#stateBind.controlPanel.multiElements = false
            this.#stateBind.controlPanel.changeMaxResults = false
            this.#stateBind.ignore.controlPanelEl = null
        }
    }

    /**
    * Handles click events within the control panel.
    * @param {PointerEvent} e
    */
    #handleToggleClick = e => {
        switch (/**@type {HTMLElement} */(e.target).id) {
            case 'sk-ctrl-pnl-arrow-left': {
                if (!this.controlPanelEl) return
                const tabIndex = this.tabs.indexOf(this.currentTab)

                try {
                    if (tabIndex - 1 >= 0) {
                        this.controlPanelEl.renderTabContent(this.tabs[tabIndex - 1], this.currentTab)
                        this.currentTab = /**@type {"inspector" | "compatView"} */(this.tabs[tabIndex - 1])
                    } else {
                        this.controlPanelEl.renderTabContent(this.tabs[this.tabs.length - 1], this.currentTab)
                        this.currentTab = /**@type {"inspector" | "compatView"} */(this.tabs[this.tabs.length - 1])
                    }
                    this.#handleControlPanelState(this.currentTab)
                } catch (error) {
                    console.error(`[shinkom-error] ${error}`)
                }
                break;
            }
            case 'sk-ctrl-pnl-arrow-right': {
                if (!this.controlPanelEl) return
                const tabIndex = this.tabs.indexOf(this.currentTab)

                try {
                    if (tabIndex + 1 <= this.tabs.length - 1) {
                        this.controlPanelEl.renderTabContent(this.tabs[tabIndex + 1], this.currentTab)
                        this.currentTab = /**@type {"inspector" | "compatView"} */(this.tabs[tabIndex + 1])
                    } else {
                        this.controlPanelEl.renderTabContent(this.tabs[0], this.currentTab)
                        this.currentTab = /**@type {"inspector" | "compatView"} */(this.tabs[0])
                    }
                    this.#handleControlPanelState(this.currentTab)
                } catch (error) {
                    console.error(`[shinkom-error] ${error}`)
                }
                break;
            }
            case 'sk-insp-toggle-btn':
                this.bus.emit('ci:toggle')
                break;
            case 'sk-multi-check-btn':
                this.multiElements = !this.multiElements;
                /**@type {HTMLDivElement} */(e.target).classList.toggle('active', this.multiElements)

                if (this.#stateBind)
                    this.#stateBind.controlPanel.multiElements = this.multiElements

                this.#handleInspectorTabState("multiElements")
                break;
            case 'sk-switching-btn':
                if (this.#stateBind) this.#stateBind.inspector.switching = !this.#stateBind.inspector.switching
                break;
            case 'sk-insp-create-btn':
                this.bus.emit('ci:create')
                if (this.#stateBind && !this.#stateBind.inspector.active) break;
                this.#handleButtonAnimations(/**@type {HTMLDivElement} */(e.target))
                break;
            case 'sk-insp-reset-btn':
                this.bus.emit('ci:reset')
                if (this.#stateBind && !this.#stateBind.inspector.active) break;
                this.#handleButtonAnimations(/**@type {HTMLDivElement} */(e.target))
                break;
            case 'sk-insp-destroy-btn':
                if (this.#stateBind && !this.#stateBind.inspector.active && !this.#stateBind.inspector.exists) break;
                this.#handleButtonAnimations(/**@type {HTMLDivElement} */(e.target))
                this.bus.emit('ci:destroy')
                break;
            case 'sk-clear-history-btn':
                this.bus.emit('clear:history')
                this.#handleButtonAnimations(/**@type {HTMLDivElement} */(e.target))
                break;
            case 'sk-max-history-btn':
                if (!this.#stateBind) break;
                this.#stateBind.controlPanel.changeMaxResults = !this.#stateBind.controlPanel.changeMaxResults;
                /**@type {HTMLDivElement} */(e.target).classList.toggle('active', this.#stateBind.controlPanel.changeMaxResults)

                this.#handleCompatViewTabState("maxHistory")
                break;
            default:
                break;
        }
    }

    /**@param {HTMLDivElement} target */
    #handleButtonAnimations(target) {
        target.classList.toggle('pulse', true)
        const anims = target.getAnimations()

        Promise.race([
            Promise.allSettled(anims.map(anim => anim.finished)),
            new Promise(r => setTimeout(r, 2000))
        ])
            .catch(e => console.error(e))
            .finally(() => target.classList.toggle('pulse', false))
    }

    /**
     * Handles the transition between tab changes.
     * @param {"inspector" | "compatView"} tab 
     */
    async #handleTabChange(tab) {
        if (!this.controlPanelEl) return

        const mainSection = this.controlPanelEl.shadowRootRef.getElementById('sk-control-panel-main')

        if (mainSection) {
            const transition = document.startViewTransition(() => {
                this.controlPanelEl?.renderTabContent(tab)
            })

            this.currentTab = tab

            await transition.finished

            if (this.currentTab === "inspector") {
                this.#handleInspectorTabState()
            } else if (this.currentTab === "compatView") {
                this.#handleCompatViewTabState()
            }
        }
    }

    /**@param {string} tab  */
    #handleControlPanelState(tab) {
        switch (tab) {
            case "inspector":
                this.#handleInspectorTabState()
                break;
            case "compatView":
                this.#handleCompatViewTabState()
                break;
            default:
                break;
        }
    }

    /**@param {string | undefined} state */
    #handleInspectorTabState(state = undefined) {
        if (!this.controlPanelEl || !this.#stateBind) return

        switch (state) {
            case 'multiElements': {
                if (this.#stateBind.controlPanel.multiElements) {
                    const toggle = /**@type {HTMLDivElement} */ (this.controlPanelEl.shadowRootRef.getElementById('sk-multi-check-btn'))
                    toggle.classList.toggle('active', true)
                }

                const depthLevel = /**@type {HTMLInputElement | null} */ (this.controlPanelEl.shadowRootRef.getElementById('sk-depth-level-input'))
                if (depthLevel) {
                    depthLevel.addEventListener('change', this.#handleDepthLevelValue, { signal: this.#panelController?.signal })
                    if (this.#stateBind.controlPanel.depthLevel > 0) depthLevel.value = `${this.#stateBind.controlPanel.depthLevel}`;
                }
                break;
            }
            case 'inspSwitching': {
                const switchingToggle = /**@type {HTMLButtonElement | null} */ (this.controlPanelEl.shadowRootRef.getElementById('sk-switching-btn'))
                if (switchingToggle) switchingToggle.classList.toggle('active', this.#stateBind.inspector.switching);
                break;
            }
            case 'inspActive': {
                const inspectorToggle = /**@type {HTMLButtonElement | null} */ (this.controlPanelEl.shadowRootRef.getElementById('sk-insp-toggle-btn'))
                if (inspectorToggle) inspectorToggle.classList.toggle('active', this.#stateBind.inspector.active);
                break;
            }
            default: {
                if (this.#stateBind.controlPanel.multiElements) {
                    const toggle = /**@type {HTMLDivElement} */ (this.controlPanelEl.shadowRootRef.getElementById('sk-multi-check-btn'))
                    toggle.classList.toggle('active', true)
                }

                const depthLevel = /**@type {HTMLInputElement | null} */ (this.controlPanelEl.shadowRootRef.getElementById('sk-depth-level-input'))
                if (depthLevel) {
                    depthLevel.addEventListener('change', this.#handleDepthLevelValue, { signal: this.#panelController?.signal })
                    if (this.#stateBind.controlPanel.depthLevel > 0) depthLevel.value = `${this.#stateBind.controlPanel.depthLevel}`;
                }

                const switchingToggle = /**@type {HTMLButtonElement | null} */ (this.controlPanelEl.shadowRootRef.getElementById('sk-switching-btn'))
                if (switchingToggle) switchingToggle.classList.toggle('active', this.#stateBind.inspector.switching);

                const inspectorToggle = /**@type {HTMLButtonElement | null} */ (this.controlPanelEl.shadowRootRef.getElementById('sk-insp-toggle-btn'))
                if (inspectorToggle) inspectorToggle.classList.toggle('active', this.#stateBind.inspector.active);
                break;
            }
        }
    }

    /**@param {string | undefined} state */
    #handleCompatViewTabState(state = undefined) {
        if (!this.controlPanelEl || !this.#stateBind) return

        switch (state) {
            case "maxHistory": {
                if (this.#stateBind.controlPanel.changeMaxResults) {
                    const toggle = /**@type {HTMLDivElement} */(this.controlPanelEl.shadowRootRef.getElementById('sk-max-history-btn'))
                    toggle.classList.toggle('active', this.#stateBind.controlPanel.changeMaxResults)
                }
                const maxHistory = this.controlPanelEl.shadowRootRef.getElementById('sk-max-history-input')

                if (maxHistory && maxHistory instanceof HTMLInputElement) {
                    maxHistory.addEventListener('change', this.#handleMaxHistoryValue, { signal: this.#panelController?.signal })

                    if (this.#stateBind.controlPanel.maxResultsHistory >= 0 && this.#stateBind.controlPanel.maxResultsHistory != 10)
                        maxHistory.value = `${this.#stateBind.controlPanel.maxResultsHistory}`
                }
                break;
            }
            default: {
                if (this.#stateBind.controlPanel.changeMaxResults) {
                    const toggle = /**@type {HTMLDivElement} */(this.controlPanelEl.shadowRootRef.getElementById('sk-max-history-btn'))
                    toggle.classList.toggle('active', this.#stateBind.controlPanel.changeMaxResults)
                }

                const maxHistory = this.controlPanelEl.shadowRootRef.getElementById('sk-max-history-input')

                if (maxHistory && maxHistory instanceof HTMLInputElement) {
                    maxHistory.addEventListener('change', this.#handleMaxHistoryValue, { signal: this.#panelController?.signal })

                    if (this.#stateBind.controlPanel.maxResultsHistory >= 0 && this.#stateBind.controlPanel.maxResultsHistory != 10)
                        maxHistory.value = `${this.#stateBind.controlPanel.maxResultsHistory}`
                }
                break;
            }
        }
    }

    /**
     * Handles the transition when toggling the display.
     * @param {"show" | "hide"} display 
     */
    async #handleDisplayTransition(display) {
        if (!this.controlPanelEl) return

        const controlPanel = this.controlPanelEl.shadowRootRef.getElementById('sk-control-panel')

        if (controlPanel) {
            controlPanel.part.value = "control-panel"

            const transition = document.startViewTransition(() => {
                this.controlPanelEl?.renderDisplayTransition(display)
            })

            try {
                await transition.finished
            } finally {
                controlPanel.removeAttribute("part")
            }
        }
    }

    /**
     * Handles the change event for the `maxResultsHistory` input.
     * @param {Event} e 
     */
    #handleMaxHistoryValue = e => {
        const value = parseInt(/**@type {HTMLInputElement} */(e.target).value, 10)
        this.maxResultsHistory = value

        if (this.#stateBind)
            this.#stateBind.controlPanel.maxResultsHistory = value ? value : 10
    }

    /**
     * Handles the change event for the `depth_level` input.
     * @param {Event} e 
     */
    #handleDepthLevelValue = e => {
        const level = parseInt(/**@type {HTMLInputElement}*/(e.target).value, 10)
        this.depthLevel = level

        if (this.#stateBind)
            this.#stateBind.controlPanel.depthLevel = level ? level : 1
    }
}