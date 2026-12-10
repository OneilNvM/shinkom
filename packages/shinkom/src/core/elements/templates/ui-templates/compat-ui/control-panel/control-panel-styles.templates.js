export const control_panel_styles_css = `* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

.sk-ctrl-panel-modal {
    position: absolute;
    top: 50%;
    right: 20px;
    transform: translateY(-50%);
    display: flex;
    flex-direction: column;
    width: 22.5%;
    height: 75%;
    min-width: 15rem;
    padding: 1rem;
    border-radius: .75rem;
    box-shadow: inset 0 0 0 1px #a0a0a080;
    background: linear-gradient(to bottom right, #040404, #04040480);
    backdrop-filter: blur(8px);
    z-index: 2;
    overflow: hidden;
}

.sk-ctrl-pnl-list {
    width: 100%;
    max-height: calc(100% - 2rem);
    margin-top: 2rem;
    overflow: auto;
    scrollbar-width: none;
}

.sk-ctrl-pnl-nav {
    display: flex;
    justify-content: space-evenly;
    align-items: center;
}

.sk-ctrl-panel-arrow {
    cursor: pointer;
    line-height: 0;
}

.sk-depth-level {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: .5rem;
    z-index: 2;
    opacity: 0;
    transition: opacity 500ms ease-in-out 250ms;
}

.sk-depth-level .sk-depth-level-input {
    width: 75%;
    height: 1.5rem;
    background-color: #040404;
    border-radius: .5rem;
    border: 1px solid #1F1F1F;
    color: white;
    text-align: center;
}

.sk-ctrl-pnl-item .sk-depth-level p {
    font-size: .8rem;
    transition: opacity 500ms ease-in-out 150ms !important;
}

@media (min-width: 1700px) {
    .sk-ctrl-pnl-item .sk-depth-level p {
        font-size: 1rem;
    }
}

.sk-ctrl-pnl-item {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    width: 90%;
    height: 2.5rem;
    padding-left: 6px;
    padding-right: 1.5rem;
    border-radius: .75rem;
    margin-inline: auto;
    margin-bottom: 2rem;
    background-color: #040404;
    overflow: hidden;
    box-shadow: inset 0 0 0 1px #a0a0a080;
    transition: height 500ms cubic-bezier(0.2, 0.3, 0.2, 1.4);
}

.sk-ctrl-pnl-item p {
    text-align: start;
    font-size: .6rem;
    z-index: 2;
    opacity: 0;
    transition: opacity 500ms ease-in-out 150ms;
}

@media (min-width: 1700px) {
    .sk-ctrl-pnl-item p {
        font-size: .7rem;
    }
}

.sk-ctrl-pnl-item::before {
    content: '';
    position: absolute;
    top: -50%;
    left: 0;
    width: 20%;
    height: 48px;
    border-radius: 100%;
    background-color: var(--blur-color-1);
    filter: blur(18px);
    transition: top 500ms cubic-bezier(0.2, 0.3, 0.2, 1.4);
}

.sk-ctrl-pnl-item::after {
    content: '';
    position: absolute;
    top: 40%;
    left: 0;
    width: 30%;
    height: 30px;
    border-radius: 100%;
    background-color: var(--blur-color-2);
    filter: blur(18px);
}

.sk-ctrl-pnl-item-title {
    font-size: .8rem;
    height: fit-content;
    user-select: none;
}

@media (min-width: 1700px) {
    .sk-ctrl-pnl-item-title {
        font-size: 1rem;
    }
}

#sk-multi-check {
    --blur-color-1: #00E9FA80;
    --blur-color-2: #FF009980;
}

#sk-switching {
    --blur-color-1: #0015FA80;
    --blur-color-2: #FF6A0080;
}
#sk-insp-toggle {
    --blur-color-1: #0DFA0080;
    --blur-color-2: #AE00FF80;
}

#sk-insp-create {
    --blur-color-1: #E9FA0080;
    --blur-color-2: #B700FF80;
}
#sk-insp-reset {
    --blur-color-1: #0004FA80;
    --blur-color-2: #44FF0080;
}

#sk-insp-destroy {
    --blur-color-1: #FA000480;
    --blur-color-2: #FF008C80;
}

.sk-ctrl-pnl-item-btn {
    width: 1.5rem;
    height: 1.5rem;
    border-radius: 100%;
    background-color: #0F0F0F;
    box-shadow: inset 0 0 0 1px #fff;
    transition: background-color 350ms ease-in-out, box-shadow 350ms ease-in-out
}

.sk-ctrl-pnl-item-btn.active {
    background-color: #FFFFFF;
    box-shadow: inset 0 0 0 1px #000;
}

.sk-ctrl-pnl-item-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    transform: translateY(30%);
    z-index: 2;
}

.sk-ctrl-pnl-item:hover {
    height: 5rem;
    &::before {
        top: 0%;
    }
    &.sk-ctrl-pnl-item p {
        opacity: 1;
    }
    &#sk-multi-check.sk-ctrl-pnl-item {
        .sk-depth-level {
            opacity: 1;
        }
    }
}

#sk-multi-check.sk-ctrl-pnl-item:hover {
    height: 5rem;
}

#sk-multi-check.sk-ctrl-pnl-item.enabled:hover {
    height: 7rem;
}



`