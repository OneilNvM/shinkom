export const control_panel_styles_css = `.sk-ctrl-pnl-item {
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
    font-size: .75rem;
    z-index: 2;
    opacity: 0;
    transition: opacity 500ms ease-in-out 150ms;
}

.sk-ctrl-pnl-item:hover {
    height: 5rem;
    &::before {
        top: 0%;
    }
    &.sk-ctrl-pnl-item p {
        opacity: 1;
    }
    &#multi-elem-check.sk-ctrl-pnl-item {
        .sk-depth-level {
            opacity: 1;
        }
    }
}

#multi-elem-check.sk-ctrl-pnl-item:hover {
    height: 7rem;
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
    height: fit-content;
    user-select: none;
}

#multi-elem-check {
    --blur-color-1: #00E9FA80;
    --blur-color-2: #FF009980;
}

#toggle-switching {
    --blur-color-1: #0015FA80;
    --blur-color-2: #FF6A0080;
}
#toggle-inspector {
    --blur-color-1: #0DFA0080;
    --blur-color-2: #AE00FF80;
}

#create-inspector {
    --blur-color-1: #E9FA0080;
    --blur-color-2: #B700FF80;
}
#reset-inspector {
    --blur-color-1: #0004FA80;
    --blur-color-2: #44FF0080;
}

#destroy-inspector {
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
}`