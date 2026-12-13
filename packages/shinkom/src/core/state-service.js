/**@typedef {import('../types/public').UISharedState} UISharedState */
/**@typedef {import('../types/public').UISharedStateProps} UISharedStateProps */
import { DEFAULT_STATE } from "./constants";
import { isPlainObject } from "./helpers";

/**
 * ShinkomState provides shared UI state management for the application.
 *
 * It wraps a proxied state object and notifies subscribed listeners whenever
 * a state property changes. Components can subscribe to update events and
 * access the reactive state through `getState()`.
 */
export class ShinkomState {
    /**@type {UISharedState}*/
    #state;
    /**@type {function[]} */
    #listeners = [];

    /**
     * Initializes the shared state service.
     *
     * The returned state object is proxied so that property assignments
     * automatically notify listeners when values change.
     *
     * @param {UISharedState} initalState
     */
    constructor(initalState = DEFAULT_STATE) {
        /**
         * @param {string} prop 
         * @param {any} val 
         */
        const notify = (prop, val) => {
            this.#listeners.forEach(fn => fn(prop, val))
        }

        /**
         * @param {UISharedState} obj
         * @param {string} prefix
        */
        const createReactiveState = (obj, prefix = '') => {
            return new Proxy(obj, {
                get(obj, prop, receiver) {
                    const val = Reflect.get(obj, prop, receiver)
                    if (typeof prop === 'string' && isPlainObject(val)) {
                        const nextPrefix = prefix ? `${prefix}.${prop}` : prop
                        return createReactiveState(val, nextPrefix)
                    }
                    return val
                },

                set(obj, prop, val, receiver) {
                    if (typeof prop !== 'string') {
                        return Reflect.set(obj, prop, val, receiver)
                    }
                    if ( /**@type {any} */(obj)[prop] === val) return true;
                    
                    const oldVal = /**@type {any} */(obj)[prop]
                    const success = Reflect.set(obj, prop, val, receiver)

                    if (success && oldVal !== val) {
                        const fullPath = prefix ? `${prefix}.${prop}` : prop
                        notify(fullPath, val);
                        console.log(`Setting ${fullPath} -> ${val}`)
                    }

                    return success
                }
            })
        }

        this.#state = createReactiveState(initalState)
    }

    /**
     * @callback Listener
     * @param {string} prop 
     * @param {any} val
     */

    /**
     * Subscribes a listener to state change notifications.
     *
     * When any property on the shared state changes, the callback receives the
     * changed property and its new value.
     *
     * @param {Listener} callback
     * @returns {() => void} cleanup function
     */
    subscribe(callback) {
        this.#listeners.push(callback)

        return () => {
            this.#listeners = this.#listeners.filter(fn => fn !== callback)
        }
    }

    /**
     * Returns the proxied shared state object.
     *
     * Callers can read and write state properties directly, and writes will
     * trigger listener notifications when values change.
     *
     * @returns {UISharedState}
     */
    getState = () => this.#state
}