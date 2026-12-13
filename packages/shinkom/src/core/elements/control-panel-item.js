import { ShinkomBus } from "../event-bus"
import { createHTMLElement } from "../helpers"
import { ShinkomState } from "../state-service"
import { control_panel_item_html } from "./templates/ui-components/compat-ui/control-panel/control-panel-item.templates"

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
    }

    connectedCallback() {
        this.id = this.itemId
        this.classList.add('sk-ctrl-pnl-item')
        this.innerHTML = control_panel_item_html

        if (this.name === "multiCheck" && this._state) {
            this._renderDliElement = false
            this._state.subscribe((prop, val) => {
                if (prop === "controlPanel.multiElements") {
                    this._renderDliElement = val
                    this.render()
                }
            })
        }

        this.render()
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
                        const depthLevelInputHTML = `
                        <div class="sk-depth-level">
                            <p>Enter Depth Level</p>
                            <input type="text" class="sk-depth-level-input" id="sk-depth-level-input" />
                        </div>`
                        const depthLevelInputEl = createHTMLElement(depthLevelInputHTML)
                        this._dliElement = depthLevelInputEl
                    }

                    if (this._descriptionElement) {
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
                    if (this._dliElement) {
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