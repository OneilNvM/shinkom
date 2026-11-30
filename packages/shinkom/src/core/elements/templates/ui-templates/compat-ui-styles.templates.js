export const compat_ui_styles_css = `* {
    box-sizing: border-box;
    padding: 0;
    margin: 0;
}
body {
    width: 100vw;
    height: 100lvh;
    background-color: #1E1E1E;
}

.sk-compat-ui-frame {
    display: flex;
    align-items: center;
    justify-content: center;
    position: fixed;
    top: 35%;
    left: 50%;
    transform: translateX(-50%);
    width: 70vw;
    min-width: 50rem;
    height: 65lvh;
    background-color: blue;
    clip-path: polygon(
        0 100%,
        100% 100%,
        100% calc(0% + 16px),
        calc(50% + 40px) calc(0% + 16px),
        calc(50% + 22px) 0,
        calc(50% - 22px) 0,
        calc(50% - 40px) calc(0% + 16px),
        0 calc(0% + 16px)
    );
}

.sk-compat-ui {
    display: flex;
    flex-direction: column;
    position: absolute;
    width: 99.8%;
    height: 99.8%;
    padding-top: 16px;
    background-color: #040404;
    color: white;
    font-family: 'Inter';
    font-weight: normal;
    clip-path: polygon(
        0 100%,
        100% 100%,
        100% calc(0% + 16px),
        calc(50% + 40px) calc(0% + 16px),
        calc(50% + 22px) 0,
        calc(50% - 22px) 0,
        calc(50% - 40px) calc(0% + 16px),
        0 calc(0% + 16px)
    );
}

.sk-top-nav {
    position: relative;
    display: flex;
    justify-content: space-between;
    padding-inline: 20px;
    padding-top: 16px;
    width: 100%;
    height: 4rem;
}

.sk-compat-ui-main {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
}

.sk-title-container {
    display: flex;
    flex-direction: column;
    justify-content: center;
    flex: 1;
    position: relative;
}

.sk-title {
    background-color: white;
    font: 56px 'Inter';
    color: transparent;
    text-shadow: 0 0 5px rgba(0,0,0,.25), 0 0 5px white;
    z-index: 1;
    pointer-events: none;
    background-clip: text;
    text-align: center;
}

.sk-cb-grp {
    width: 20rem;
    height: 18rem;
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    filter: blur(10px);
}

.sk-cb-pink {
    position: absolute;
    left: 50%;
    transform: translateX(-50%) translateY(-7rem);
    width: 320px;
    height: 320px;
    border-radius: 9999px;
    background: radial-gradient(
        circle, 
        #F200FF40 0%,
        #f200ff25 40%,
        #F200FF00 70%
    );
}
.sk-cb-red {
    position: absolute;
    left: calc(100% - 30px);
    transform: translateX(-50%) translateY(-2rem);
    width: 320px;
    height: 320px;
    border-radius: 9999px;
    background: radial-gradient(
        circle, 
        #FF000040 0%,
        #FF000025 40%,
        #FF000000 70%
    );
}
.sk-cb-blue {
    position: absolute;
    left: calc(0% + 30px);
    transform: translateX(-50%) translateY(-2rem);
    width: 320px;
    height: 320px;
    border-radius: 9999px;
    background: radial-gradient(
        circle, 
        #000DFF40 0%,
        #000DFF25 40%,
        #000DFF00 70%
    );
}
.sk-cb-yellow {
    position: absolute;
    left: calc(75% + 10px);
    transform: translateX(-50%) translateY(4rem);
    width: 320px;
    height: 320px;
    border-radius: 9999px;
    background: radial-gradient(
        circle, 
        #E1FF0040 0%,
        #E1FF0025 40%,
        #E1FF0000 70%
    );
}
.sk-cb-green {
    position: absolute;
    left: calc(25% - 10px);
    transform: translateX(-50%) translateY(4rem);
    width: 320px;
    height: 320px;
    border-radius: 9999px;
    background: radial-gradient(
        circle, 
        #00FF0040 0%,
        #00FF0025 40%,
        #00FF0000 70%
    );
}

.sk-menu-ic {
    position: relative;
    width: 3rem;
    height: 3rem;
    background-image: linear-gradient(-45deg, #1F1F1F, #020202);
    box-shadow: inset 0 0 0 1px #4a4a4a;
    border-radius: 100%;
    z-index: 1;
    transition: transform 1.2s linear(0, 0.0169, 0.0635, 0.1336, 0.2212, 0.3208, 0.427, 0.5354, 0.6422, 0.7439, 0.8382, 0.923, 0.997, 1.0595, 1.1103, 1.1495, 1.1776, 1.1955, 1.2041, 1.2047, 1.1984, 1.1866, 1.1705, 1.1514, 1.1302, 1.1081, 1.0859, 1.0643, 1.044, 1.0255, 1.009, 0.9948, 0.983, 0.9736, 0.9665, 0.9617, 0.9589, 0.9578, 0.9584, 0.9602, 0.963, 0.9666, 0.9707, 0.9752, 0.9798, 0.9843, 0.9886, 0.9926, 0.9963, 0.9995, 1.0022, 1.0044, 1.0061, 1.0074, 1.0082, 1.0086, 1.0086, 1.0084, 1.008, 1.0073, 1.0065, 1.0056, 1.0047, 1.0038, 1.0028, 1.002, 1.0012, 1.0005, 0.9999, 0.9993, 0.9989, 0.9986, 0.9984, 0.9983, 0.9982, 0.9982, 0.9983, 0.9984, 0.9986, 0.9987, 0.9989, 0.9991, 0.9993, 0.9995, 0.9997, 0.9998, 1, 1.0001, 1.0002, 1.0002, 1.0003, 1.0003, 1.0004, 1.0004, 1.0004, 1.0003, 1.0003, 1.0003, 1.0002, 1.0002, 1);
}

.sk-menu-ic:hover {
    transform: scale(1.1);
}

.sk-menu-ic:active {
    transform: scale(1.25);
}

.sk-menu-ic::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 50%;
    height: 40%;
    background-size: 50% 31.6333334%;
    background-image: linear-gradient(to bottom, white 1px, transparent 0);
}

.sk-ctrl-panel-ic {
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    width: 48px;
    height: 64px;
    box-shadow: inset 0 0 0 1px #4a4a4a;
    border-radius: 8px;
    background-image: linear-gradient(-45deg, #1F1F1F, #020202);
    z-index: 1;
    transition: transform 1.2s linear(0, 0.0169, 0.0635, 0.1336, 0.2212, 0.3208, 0.427, 0.5354, 0.6422, 0.7439, 0.8382, 0.923, 0.997, 1.0595, 1.1103, 1.1495, 1.1776, 1.1955, 1.2041, 1.2047, 1.1984, 1.1866, 1.1705, 1.1514, 1.1302, 1.1081, 1.0859, 1.0643, 1.044, 1.0255, 1.009, 0.9948, 0.983, 0.9736, 0.9665, 0.9617, 0.9589, 0.9578, 0.9584, 0.9602, 0.963, 0.9666, 0.9707, 0.9752, 0.9798, 0.9843, 0.9886, 0.9926, 0.9963, 0.9995, 1.0022, 1.0044, 1.0061, 1.0074, 1.0082, 1.0086, 1.0086, 1.0084, 1.008, 1.0073, 1.0065, 1.0056, 1.0047, 1.0038, 1.0028, 1.002, 1.0012, 1.0005, 0.9999, 0.9993, 0.9989, 0.9986, 0.9984, 0.9983, 0.9982, 0.9982, 0.9983, 0.9984, 0.9986, 0.9987, 0.9989, 0.9991, 0.9993, 0.9995, 0.9997, 0.9998, 1, 1.0001, 1.0002, 1.0002, 1.0003, 1.0003, 1.0004, 1.0004, 1.0004, 1.0003, 1.0003, 1.0003, 1.0002, 1.0002, 1);
}

.sk-ctrl-panel-ic:hover {
    transform: scale(1.1);
}

.sk-ctrl-panel-ic:active {
    transform: scale(1.25);
}

.sk-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    width: 100%;
    height: 4rem;
    padding-inline: 20px;
    padding-bottom: 12px;
    z-index: 1;
}

.sk-ver {
    position: relative;
    color: #404040;
}

.sk-ver::before {
    content: '';
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    left: -1.5rem;
    width: 12px;
    height: 12px;
    border-radius: 9999px;
    background-color: #70FF79;
}

.sk-gh {
    line-height: 0;
}

#sk-compat-ui-background {
    position: absolute;
    top: 0;
    left: 0;
    background: transparent;
}

.sk-polygon-svg-container {
    width: 100%;
    height: 50%;
    position: absolute;
    bottom: 0;
    left: 0;
}

.sk-polygon-svg {
    position: absolute;
    bottom: 0;
    left: 0;
}

.sk-menu-list {
    position: absolute;
    top: 6rem;
    left: 20px;
    display: flex;
    flex-direction: column;
    gap: 2rem;
}

.sk-ctrl-panel-modal {
    position: absolute;
    top: 6rem;
    right: 20px;
    display: flex;
    flex-direction: column;
    width: 20rem;
    height: 32rem;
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
    p {
        font-size: 1rem !important;
        transition: opacity 500ms ease-in-out 150ms !important;
    }
    .sk-depth-level-input {
        width: 75%;
        height: 1.5rem;
        background-color: #040404;
        border-radius: .5rem;
        border: 1px solid #1F1F1F;
        color: white;
        text-align: center;
    }
}`