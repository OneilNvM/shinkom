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

        /**@type {ShadowRoot} */
        this.shadowRootRef = this.attachShadow({ mode: 'open' })

        this.shadowHost = document.createElement('div')
        this.shadowHost.id = 'sk-shadow-host'
        this.shadowHost.innerHTML = control_panel_modal_html

        const styles = document.createElement('style')
        styles.textContent = control_panel_styles_css
        this.shadowRootRef.appendChild(styles)
        this.shadowRootRef.appendChild(this.shadowHost)

        this.container = /**@type {HTMLDivElement} */(this.shadowRootRef.getElementById('sk-ctrl-panel-modal'))

        /**@type {ShinkomBus | null} */
        this._bus = null
        /**@type {ShinkomState | null} */
        this._state = null

        cachedHostStyleSheet = getStyleSheet(cachedHostStyleSheet, hostStyles)
        cachedStyleSheet = getStyleSheet(cachedStyleSheet, controlPanelStyles)
        cachedTransitions = getStyleSheet(cachedTransitions, controlPanelTransitions)
    }

    connectedCallback() {
        this.injectFontLink()
        this.render()
    }

    disconnectedCallback() {
        document.adoptedStyleSheets = document.adoptedStyleSheets.filter(sheet => sheet !== cachedTransitions)
        const fontLink = document.getElementById('sk-font-link')
        if (fontLink) document.head.removeChild(fontLink)
    }

    injectFontLink() {
        const link = document.createElement('link')
        link.id = "sk-font-link"
        link.href = "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap"
        link.rel = "stylesheet"
        document.head.appendChild(link)
    }

    /**
     * Renders the `ControlPanelElement` on a specific tab.
     * 
     * Renders the `inspector` tab by default.
     * @param {"inspector" | "compatView" | undefined} tab 
     */
    render(tab = undefined) {
        tab ? this.renderTabContent(tab) : this.renderTabContent("inspector")
    }

    /**
     * Renders content for a specific tab.
     * @param {"inspector" | "compatView"} tab 
     */
    renderTabContent(tab) {
        switch (tab) {
            case "inspector":
                this.container.replaceChildren(this.renderInspectorTab())
                break;
            case "compatView":
                
                break;
            default:
                break;
        }
    }

    renderInspectorTab() {
        try {
            const nav = createHTMLElement(control_panel_nav_html)
            const list = createHTMLElement(control_panel_list_html)

            list.appendChild(this.renderListItems("inspector"))

            const fragment = document.createDocumentFragment()
            fragment.appendChild(nav)
            fragment.appendChild(list)

            const tabText = fragment.getElementById('sk-ctrl-pnl-tab')
            if (tabText) tabText.innerText = "Inspector"

            return fragment
        } catch (error) {
            throw error
        }
    }

    /**@param {string} page */
    renderListItems(page) {
        const frag = document.createDocumentFragment()

        switch (page) {
            case "inspector": {
                const panelDefs = [
                    { key: 'multiCheck', id: 'sk-multi-check' },
                    { key: 'switching', id: 'sk-switching' },
                    { key: 'inspToggle', id: 'sk-insp-toggle' },
                    { key: 'inspCreate', id: 'sk-insp-create' },
                    { key: 'inspReset', id: 'sk-insp-reset' },
                    { key: 'inspDestroy', id: 'sk-insp-destroy' },
                ]
                /**@type {HTMLElement[]} */
                const panelItems = []

                for (const def of panelDefs) {
                    const item = /**@type {ControlPanelItem} */ (document.createElement('sk-control-panel-item'))
                    if (this._bus) item._bus = this._bus
                    if (this._state) item._state = this._state
                    item.name = def.key
                    item.itemId = def.id
                    panelItems.push(item)
                }

                frag.append(...panelItems)
                break
            }
        }

        return frag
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