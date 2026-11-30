export const menu_styles_css = `.sk-menu-item {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 15rem;
    height: 3rem;
    border-radius: .75rem;
    box-shadow: inset 0 0 0 1px #a0a0a080;
    background-color: #040404;
    padding-left: .5rem;
    overflow: hidden;
    transition: height 500ms cubic-bezier(0.2, 0.3, 0.2, 1.4);
    z-index: 2;
}

.sk-menu-text {
    width: 95%;
    text-align: start;
    font-size: .85rem;
    user-select: none;
    z-index: 2;
}

.sk-menu-text .sk-menu-title {
    font-size: 1.5rem;
    transform: translateY(25%);
}

.sk-menu-text .sk-menu-description {
    transform: translateY(55%);
}

.sk-menu-item::before {
    content: '';
    position: absolute;
    top: 5%;
    left: 0;
    width: 30%;
    height: 30px;
    border-radius: 100%;
    background-color: var(--blur-color-1);
    filter: blur(18px);
}
.sk-menu-item::after {
    content: '';
    position: absolute;
    top: 40%;
    left: 0;
    width: 50%;
    height: 30px;
    border-radius: 100%;
    background-color: var(--blur-color-2);
    filter: blur(18px);
}

.sk-menu-item:hover {
    cursor: pointer;
    height: 6rem;
}

#compat-view {
    --blur-color-1: #0004FA80;
    --blur-color-2: #EA00FF80;
}

#support {
    --blur-color-1: #FF000080;
    --blur-color-2: #FF00DD80;
}`