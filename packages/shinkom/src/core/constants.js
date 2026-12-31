/**@typedef {import('../types/public').UISharedState} UISharedState */

/**@type {UISharedState} */
export const DEFAULT_STATE = {
    inspector: {
        exists: false,
        active: false,
        switching: false
    },
    controlPanel: {
        multiElements: false,
        depthLevel: 0,
        changeMaxResults: false,
        maxResultsHistory: 10
    },
    compatView: {
        currentTab: "overview"
    },
    ignore: {
        controlPanelEl: null,
        compatViewEl: null,
        compatUIEl: null
    }
}