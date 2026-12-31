import { ShinkomBus } from "../event-bus"
import { createHTMLElement, isValidHEX } from "../helpers"
import { ShinkomState } from "../state-service"
import { control_panel_item_html } from "./templates/ui-components/compat-ui/control-panel/control-panel-item.templates"
import { depth_level_input_html } from "./templates/ui-templates/compat-ui/control-panel/depth-level-input.templates"
import { max_history_input_html } from "./templates/ui-templates/compat-ui/control-panel/max-history-input.templates"

/**
 * @type {typeof HTMLElement}
 */
// @ts-ignore
const BaseElement = typeof window !== "undefined" ? HTMLElement : class { }

export class ControlPanelItem extends BaseElement {
    constructor() {
        super()

        /**@type {ShinkomBus | null} */
        this._bus = null
        /**@type {ShinkomState | null} */
        this._state = null
        this.name = ""
        this.itemId = ""
        this.color1 = ""
        this.color2 = ""

        /**@type {(() => void) | null} */
        this._unsubState = null
    }

    connectedCallback() {
        this.id = this.itemId
        this.classList.add('sk-ctrl-pnl-item')
        this.style.setProperty('--blur-color-1', isValidHEX(this.color1) ? this.color1 : null)
        this.style.setProperty('--blur-color-2', isValidHEX(this.color2) ? this.color2 : null)
        this.innerHTML = control_panel_item_html

        if (this._state) {
            if (this.name === "multiCheck") {
                this._renderDliElement = this._state.getState().controlPanel.multiElements
                this._unsubState = this._state.subscribe((prop, val) => {
                    if (prop === "controlPanel.multiElements") {
                        this._renderDliElement = val
                        this.render()
                    }
                })
            } else if (this.name === "maxHistory") {
                this._renderMhiElement = this._state.getState().controlPanel.changeMaxResults
                this._unsubState = this._state.subscribe((prop, val) => {
                    if (prop === "controlPanel.changeMaxResults") {
                        this._renderMhiElement = val
                        this.render()
                    }
                })
            }
        }

        this.render()
    }

    disconnectedCallback() {
        if (this._unsubState) this._unsubState()
    }

    render() {
        const button = this.querySelector('.sk-ctrl-pnl-item-btn')
        if (button) button.id = `${this.itemId}-btn`

        switch (this.name) {
            case "multiCheck": {
                this.setTitle("Multi-Element Check")

                this.classList.toggle("enabled", this._renderDliElement)
                if (this._renderDliElement) {
                    if (!this._dliElement) {
                        const depthLevelInputHTML = depth_level_input_html
                        const depthLevelInputEl = createHTMLElement(depthLevelInputHTML)
                        this._dliElement = depthLevelInputEl
                    }

                    if (this._descriptionElement && this._descriptionElement.isConnected) {
                        this.replaceChild(this._dliElement, this._descriptionElement)
                    } else {
                        this.appendChild(this._dliElement)
                    }
                } else {
                    if (!this._descriptionElement) {
                        const description = document.createElement('p')
                        description.innerText = "Perform checks on multiple elements"
                        this._descriptionElement = description
                    }
                    if (this._dliElement && this._dliElement.isConnected) {
                        this.replaceChild(this._descriptionElement, this._dliElement)
                    } else {
                        this.appendChild(this._descriptionElement)
                    }
                }

                break
            }
            case "switching": {
                this.setTitle("Toggle Switching")
                const description = document.createElement('p')
                description.innerText = "Switch the inspector to a different element and perform a check"
                this.appendChild(description)
                break
            }
            case "inspToggle": {
                this.setTitle("Toggle Inspector")
                const description = document.createElement('p')
                description.innerText = "Enable or disable the inspector pointer events"
                this.appendChild(description)
                break
            }
            case "inspCreate": {
                this.setTitle("Create Inspector")
                const description = document.createElement('p')
                description.innerText = "Mount a new inspector to the DOM"
                this.appendChild(description)
                break
            }
            case "inspReset": {
                this.setTitle("Reset Inspector")
                const description = document.createElement('p')
                description.innerText = "Resets the inspector"
                this.appendChild(description)
                break
            }
            case "inspDestroy": {
                this.setTitle("Destroy Inspector")
                const description = document.createElement('p')
                description.innerText = "Unmount the inspector from the DOM"
                this.appendChild(description)
                break
            }
            case "clearHistory": {
                this.setTitle("Clear Results History")
                const description = document.createElement('p')
                description.innerText = "Clear all results stored in history"
                this.appendChild(description)
                break
            }
            case "maxHistory": {
                this.setTitle("Change Max Results")

                this.classList.toggle("enabled", this._renderMhiElement)
                if (this._renderMhiElement) {
                    if (!this._mhiElement) {
                        const maxHistoryInputHTML = max_history_input_html
                        const maxHistoryInputEl = createHTMLElement(maxHistoryInputHTML)
                        this._mhiElement = maxHistoryInputEl
                    }
                    if (this._descriptionElement && this._descriptionElement.isConnected) {
                        this.replaceChild(this._mhiElement, this._descriptionElement)
                    } else {
                        this.appendChild(this._mhiElement)
                    }
                } else {
                    if (!this._descriptionElement) {
                        const description = document.createElement('p')
                        description.innerText = "Change the maximum number of results stored in history"
                        this._descriptionElement = description
                    }
                    if (this._mhiElement && this._mhiElement.isConnected) {
                        this.replaceChild(this._descriptionElement, this._mhiElement)
                    } else {
                        this.appendChild(this._descriptionElement)
                    }
                }

                break
            }
        }
    }

    /**@param {string} titleStr */
    setTitle(titleStr) {
        const title = this.querySelector('#sk-ctrl-pnl-item-title')
        if (title) {
            title.innerHTML = titleStr
        }
    }
}