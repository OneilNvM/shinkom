import { ShinkomBus } from "../event-bus"
import { createHTMLElement, getStyleSheet } from "../helpers"
import { ShinkomState } from "../state-service"
import { ControlPanelItem } from "./control-panel-item"
import { controlPanelStyles, controlPanelTransitions } from "./templates/control-panel.templates"
import { hostStyles } from "./templates/root-styles.template"
import { control_panel_list_html } from "./templates/ui-templates/compat-ui/control-panel/control-panel-list.templates"
import { control_panel_modal_html } from "./templates/ui-templates/compat-ui/control-panel/control-panel-modal.templates"
import { control_panel_nav_html } from "./templates/ui-templates/compat-ui/control-panel/control-panel-nav.templates"
import { control_panel_styles_css } from "./templates/ui-templates/compat-ui/control-panel/control-panel-styles.templates"

/**
 * @type {typeof HTMLElement}
 */
// @ts-ignore
const BaseElement = typeof window !== "undefined" ? HTMLElement : class { }

/**@type {CSSStyleSheet | null} */
let cachedHostStyleSheet = null
/**@type {CSSStyleSheet | null} */
let cachedStyleSheet = null
/**@type {CSSStyleSheet | null} */
let cachedTransitions = null

/**
 * A custom element for the `CompatControlPanel` UI component.
 * 
 * An autonomous custom element created via the [Web Components API](https://developer.mozilla.org/en-US/docs/Web/API/Web_components).
 * This component contains methods for rendering components for the `CompatControlPanel` and providing settings for customization of different
 * UI components.
 * 
 * Since this element is defined via the Web Components API, to use this element outside of the `CompatControlPanel`, it must be registered
 * as a custom element on the `window` object.
 * @extends {BaseElement}
 */
export class CompatControlPanelElement extends BaseElement {
    constructor() {
        super()

        /**@type {ShinkomBus | null} */
        this._bus = null
        /**@type {ShinkomState | null} */
        this._state = null

        /**@type {ShadowRoot} */
        this.shadowRootRef = this.attachShadow({ mode: 'open' })

        this.shadowHost = document.createElement('div')
        this.shadowHost.id = 'sk-shadow-host'
        this.shadowHost.innerHTML = control_panel_modal_html

        const styles = document.createElement('style')
        styles.textContent = control_panel_styles_css
        this.shadowRootRef.appendChild(styles)
        this.shadowRootRef.appendChild(this.shadowHost)
        this.currentTab = ""

        this.container = /**@type {HTMLDivElement} */(this.shadowRootRef.getElementById('sk-ctrl-panel-modal'))

        const nav = createHTMLElement(control_panel_nav_html)
        this.container.appendChild(nav)

        cachedHostStyleSheet = getStyleSheet(cachedHostStyleSheet, hostStyles)
        cachedStyleSheet = getStyleSheet(cachedStyleSheet, controlPanelStyles)
        cachedTransitions = getStyleSheet(cachedTransitions, controlPanelTransitions)
    }

    connectedCallback() {
        try {
            this._inspectorTabContent = this.renderInspectorTab()
            this._compatViewTabContent = this.renderCompatViewTab()
        } catch (error) {
            console.error(`[shinkom-error] ${error}`)
        }
        this.render(this.currentTab)
    }

    disconnectedCallback() {
        document.adoptedStyleSheets = document.adoptedStyleSheets.filter(sheet => sheet !== cachedTransitions)
    }

    /**
     * Renders the `ControlPanelElement` on a specific tab.
     * 
     * Renders the `inspector` tab by default.
     * @param {string | undefined} tab 
     */
    render(tab = undefined) {
        try {
            tab ? this.renderTabContent(tab) : this.renderTabContent("inspector")
        } catch (error) {
            console.error(`[shinkom-render-error] ${error}`)
        }
    }

    /**
     * Renders content for a specific tab.
     * @param {string} newTab 
     * @param {string | undefined} prevTab 
     */
    renderTabContent(newTab, prevTab = undefined) {
        switch (newTab) {
            case "inspector": {
                if (!this._inspectorTabContent) {
                    this._inspectorTabContent = this.renderInspectorTab()
                }
                const tabText = this.shadowRootRef.getElementById('sk-ctrl-pnl-tab')
                if (tabText) tabText.innerText = "Inspector"

                switch (prevTab) {
                    case "compatView": {
                        if (!this._compatViewTabContent) {
                            this._parentDiv?.appendChild(this._inspectorTabContent)
                        } else {
                            this._parentDiv?.replaceChild(this._inspectorTabContent, this._compatViewTabContent)
                        }
                        break;
                    }
                    default:
                        this.container.appendChild(this._inspectorTabContent)
                        this._parentDiv = this._inspectorTabContent.parentNode
                        break;
                }
                break;
            }
            case "compatView": {
                if (!this._compatViewTabContent) {
                    this._compatViewTabContent = this.renderCompatViewTab()
                }
                const tabText = this.shadowRootRef.getElementById('sk-ctrl-pnl-tab')
                if (tabText) tabText.innerText = "Compat View"

                switch (prevTab) {
                    case "inspector": {
                        if (!this._inspectorTabContent) {
                            this._parentDiv?.appendChild(this._compatViewTabContent)
                        } else {
                            try {
                                this._parentDiv?.replaceChild(this._compatViewTabContent, this._inspectorTabContent)
                            } catch (error) {
                                console.error(error)
                            }
                        }
                        break;
                    }
                    default:
                        this.container.appendChild(this._compatViewTabContent)
                        this._parentDiv = this._compatViewTabContent.parentNode
                        break;
                }

                break;
            }
            default:
                break;
        }
    }

    renderCompatViewTab() {
        try {
            const list = createHTMLElement(control_panel_list_html)

            list.appendChild(this.#renderListItems("compatView"))

            const fragment = document.createDocumentFragment()
            fragment.appendChild(list)

            const firstFragElement = fragment.firstElementChild
            if (firstFragElement === null) throw new Error("Could not render CompatView tab in the Control Panel. No first element child.")

            return firstFragElement
        } catch (error) {
            throw error
        }
    }

    renderInspectorTab() {
        try {
            const list = createHTMLElement(control_panel_list_html)

            list.appendChild(this.#renderListItems("inspector"))

            const fragment = document.createDocumentFragment()
            fragment.appendChild(list)

            const firstFragElement = fragment.firstElementChild
            if (firstFragElement === null) throw new Error("Could not render Inspector tab in the Control Panel. No first element child.")

            return firstFragElement
        } catch (error) {
            throw error
        }
    }

    /**@param {string} page */
    #renderListItems(page) {
        const frag = document.createDocumentFragment()

        switch (page) {
            case "inspector": {
                const panelDefs = [
                    { key: 'multiCheck', id: 'sk-multi-check', color1: '#00E9FA80', color2: '#FF009980' },
                    { key: 'switching', id: 'sk-switching', color1: '#0015FA80', color2: '#FF6A0080' },
                    { key: 'inspToggle', id: 'sk-insp-toggle', color1: '#0DFA0080', color2: '#AE00FF80' },
                    { key: 'inspCreate', id: 'sk-insp-create', color1: '#E9FA0080', color2: '#B700FF80' },
                    { key: 'inspReset', id: 'sk-insp-reset', color1: '#0004FA80', color2: '#44FF0080' },
                    { key: 'inspDestroy', id: 'sk-insp-destroy', color1: '#FA000480', color2: '#FF008C80' },
                ]
                const panelItems = this.#createControlPanelItems(panelDefs)

                frag.append(...panelItems)
                break
            }
            case "compatView": {
                const panelDefs = [
                    { key: 'clearHistory', id: 'sk-clear-history', color1: '#ff8f0080', color2: '#e8ff0080' },
                    { key: 'maxHistory', id: 'sk-max-history', color1: '#8500ff80', color2: '#00fbffb0' },
                ]
                const panelItems = this.#createControlPanelItems(panelDefs)

                frag.append(...panelItems)
                break
            }
        }

        return frag
    }

    /**@param {({key: string, id: string, color1: string, color2: string})[]} panelDefs */
    #createControlPanelItems(panelDefs) {
        /**@type {HTMLElement[]} */
        const items = []

        for (const def of panelDefs) {
            const item = /**@type {ControlPanelItem} */ (document.createElement('sk-control-panel-item'))
            if (this._bus) item._bus = this._bus
            if (this._state) item._state = this._state
            item.name = def.key
            item.itemId = def.id
            item.color1 = def.color1
            item.color2 = def.color2
            items.push(item)
        }

        return items
    }

    /**
     * Renders the display of the `ControlPanelElement`.
     * @param {"show" | "hide"} display
     */
    renderDisplayTransition(display) {
        const panel = this.shadowRootRef.getElementById('sk-control-panel')
        if (panel) {
            if (display === "show") {
                panel.style.display = "flex"
            } else if (display === "hide") {
                panel.style.display = "none"
            }
        }
    }
}