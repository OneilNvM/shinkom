/**
 * Get the resolved module path as a string or URL.
 * @param {string} modulePath 
 * @returns {Promise<string | URL>} module path
 */
export const getModulePath = async (modulePath) => {
    const path = await import("node:url")
    const module = await import("node:module")
    try {
        const require = module.createRequire(import.meta.url)

        const mPath = require.resolve(modulePath)
        return mPath
    } catch (_error) {
        return path.pathToFileURL(require.resolve(modulePath))
    }
}

/**
 * Splits a version string into parts.
 * @param {string} version 
 * @returns {number[]} version number in parts
 */
export function versionToParts(version) {
    return version.replace(/^v/, '').split('.').map(Number)
}

/**
 * Creates a CSSStyleSheet and applies styles to it.
 * @param {CSSStyleSheet | null} cache 
 * @param {string} styles 
 * @returns {CSSStyleSheet | null} A CSS stylesheet
 */
export function getStyleSheet(cache, styles) {
    if (typeof window === 'undefined') return null

    if (!cache) {
        cache = new CSSStyleSheet()
        cache.replaceSync(styles)
    }

    return cache
}

/**
 * @param {string} html 
 * @returns 
 */
export function createHTMLElement(html) {
    const template = document.createElement('template')
    template.innerHTML = html

    const el = template.content.firstElementChild
    if (el === null) throw new Error("Could not create HTML element from HTML string. No first element child.")
    return el
}

/**@param {any} value */
export function isPlainObject(value) {
    if (typeof value !== 'object' || value === null) return false
    if (value instanceof Node || value instanceof EventTarget) return false
    
    const proto = Object.getPrototypeOf(value)
    return proto === Object.prototype || proto === null
}