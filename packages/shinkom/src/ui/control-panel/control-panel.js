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

        /**@type {HTMLInputElement | null} */
        this.maxResultsHistoryInput = null

        /**@type {number} */
        this.maxResultsHistory = 10

        /**@type {number} */
        this.depthLevel = 0;

        /**@type {boolean} */
        this.multiElements = false;

        /**@type {"inspector" | "compatView"} */
        this.currentTab = "inspector"

        /**@type {() => void} */
        this.unsubState = () => { }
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
     * Subscribes to shared UI state changes from the Shinkom state service.
     *
     * When the state service emits updates, the control panel updates the
     * relevant button labels and input state accordingly.
     */
    #setupStateServiceListener() {
        this.unsubState = this.stateService.subscribe((prop, val) => {
            this.onStateChange(prop, val)
        })
    }

    /**
     * Unsubscribes from the shared UI state service.
     */
    #cleanupStateServiceListener() {
        this.unsubState()
    }

    /**
     * @param {UISharedState} state 
     */
    bindState(state) {
        if (!this.#stateBind)
            this.#stateBind = state

        this.#stateBind.ignore.controlPanelEl = this.controlPanelEl

        this.#handleInspectorTabState()
    }

    /**
     * @param {string} prop 
     * @param {any} val 
     */
    onStateChange(prop, val) {
        switch (prop) {
            case "inspector.switching":
                if (this.controlPanelEl) {
                    const toggleSwitchingButton = this.controlPanelEl.shadowRootRef.getElementById('sk-toggle-switching')

                    if (toggleSwitchingButton)
                        toggleSwitchingButton.textContent = val ? "Enabled" : "Disabled"
                }
                break;
            case "inspector.active":
                if (this.controlPanelEl) {
                    const toggleInspectorButton = this.controlPanelEl.shadowRootRef.getElementById('sk-insp-toggle-btn')

                    if (toggleInspectorButton && this.#stateBind)
                        toggleInspectorButton.classList.toggle('active', this.#stateBind.inspector.active)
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

        this.controlPanelEl._state = this.stateService

        container.appendChild(this.controlPanelEl)

        this.#setupShadowListeners()

        this.#setupStateServiceListener()
    }

    /**@param {HTMLDivElement} container */
    mountSoft(container) {
        if (this.controlPanelEl || document.querySelector('sk-control-panel')) return

        this.controlPanelEl = /**@type {CompatControlPanelElement}*/(document.createElement('sk-control-panel'))

        if (this.#stateBind)
            this.#stateBind.ignore.controlPanelEl = this.controlPanelEl

        this.controlPanelEl._state = this.stateService

        container.appendChild(this.controlPanelEl)

        this.#setupShadowListeners()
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

            this.#cleanupStateServiceListener()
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
        this.multiElements = false;

        if (this.#stateBind) {
            this.#stateBind.controlPanel.depthLevel = 0
            this.#stateBind.controlPanel.multiElements = false
            this.#stateBind.ignore.controlPanelEl = null
        }
    }

    /**
    * Handles click events within the control panel.
    * @param {PointerEvent} e
    */
    #handleToggleClick = e => {
        switch (/**@type {HTMLElement} */(e.target).id) {
            case 'sk-inspector-tab': {
                if (!this.controlPanelEl || this.currentTab === "inspector") return;

                if (!document.startViewTransition) {
                    this.controlPanelEl.renderTabContent("inspector")

                    this.#handleInspectorTabState()

                    this.currentTab = "inspector"
                } else {
                    this.#handleTabChange("inspector")
                }

                break;
            }
            case 'sk-compat-view-tab': {
                if (!this.controlPanelEl || this.currentTab === "compatView") return;

                if (!document.startViewTransition) {
                    this.controlPanelEl.renderTabContent("compatView")

                    this.#handleCompatViewTabState()

                    this.currentTab = "compatView"
                } else {
                    this.#handleTabChange("compatView")
                }
                break;
            }
            case 'sk-insp-toggle-btn':
                this.bus.emit('ci:toggle')

                if (this.#stateBind) /**@type {HTMLDivElement} */(e.target).classList.toggle('active', this.#stateBind.inspector.active)

                break;
            case 'sk-multi-check-btn':
                this.multiElements = !this.multiElements;
                /**@type {HTMLDivElement} */(e.target).classList.toggle('active', this.multiElements)

                if (this.#stateBind)
                    this.#stateBind.controlPanel.multiElements = this.multiElements

                this.#handleInspectorTabState()
                break;
            case 'sk-switching-btn':
                if (this.#stateBind) {
                    this.#stateBind.inspector.switching = !this.#stateBind.inspector.switching;

                    /**@type {HTMLDivElement} */(e.target).classList.toggle('active', this.#stateBind.inspector.switching)
                }
                break;
            case 'sk-insp-create-btn':
                this.bus.emit('ci:create')
                break;
            case 'sk-insp-reset-btn':
                this.bus.emit('ci:reset')
                break;
            case 'sk-insp-destroy-btn':
                this.bus.emit('ci:destroy')
                break;
            case 'sk-clear-history':
                this.bus.emit('clear:history')
                break;
            default:
                break;
        }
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

    #handleInspectorTabState() {
        if (!this.controlPanelEl) return

        if (this.#stateBind) {
            if (this.#stateBind.controlPanel.multiElements) {
                const depthLevel = /**@type {HTMLInputElement} */ (this.controlPanelEl.shadowRootRef.getElementById('sk-depth-level-input'))
                depthLevel.addEventListener('change', this.#handleDepthLevelValue, { signal: this.#panelController?.signal })

                const toggle = /**@type {HTMLDivElement} */ (this.controlPanelEl.shadowRootRef.getElementById('sk-multi-check-btn'))
                toggle.classList.toggle('active', true)

                if (this.#stateBind.controlPanel.depthLevel > 0)
                    depthLevel.value = `${this.#stateBind.controlPanel.depthLevel}`
            }
        }

        if (this.#stateBind) {
            const switchingToggle = /**@type {HTMLButtonElement | null} */ (this.controlPanelEl.shadowRootRef.getElementById('sk-switching-btn'))
            const inspectorToggle = /**@type {HTMLButtonElement | null} */ (this.controlPanelEl.shadowRootRef.getElementById('sk-insp-toggle-btn'))

            if (inspectorToggle) inspectorToggle.classList.toggle('active', this.#stateBind.inspector.active)
            if (switchingToggle) switchingToggle.classList.toggle('active', this.#stateBind.inspector.switching)
        }
    }

    #handleCompatViewTabState() {
        if (!this.controlPanelEl) return

        const maxHistory = this.controlPanelEl.shadowRootRef.getElementById('sk-max-history')

        if (maxHistory && maxHistory instanceof HTMLInputElement) {
            this.maxResultsHistoryInput = maxHistory
            this.maxResultsHistoryInput.addEventListener('change', this.#handleMaxHistoryValue, { signal: this.#panelController?.signal })

            if (this.#stateBind) {
                if (this.#stateBind.controlPanel.maxResultsHistory >= 0 && this.#stateBind.controlPanel.maxResultsHistory != 10)
                    this.maxResultsHistoryInput.value = `${this.#stateBind.controlPanel.maxResultsHistory}`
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
            this.#stateBind.controlPanel.maxResultsHistory = value
    }

    /**
     * Handles the change event for the `depth_level` input.
     * @param {Event} e 
     */
    #handleDepthLevelValue = e => {
        const level = parseInt(/**@type {HTMLInputElement}*/(e.target).value, 10)
        this.depthLevel = level

        if (this.#stateBind)
            this.#stateBind.controlPanel.depthLevel = level
    }
}