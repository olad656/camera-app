export const elements = {

    preview:
        document.getElementById(
            "cameraPreview"
        ),

    shutter:
        document.getElementById(
            "shutterButton"
        ),

    switchCamera:
        document.getElementById(
            "switchCameraButton"
        ),

    settings:
        document.getElementById(
            "settingsButton"
        ),

    settingsPanel:
        document.getElementById(
            "settingsPanel"
        ),

    closeSettings:
        document.getElementById(
            "closeSettings"
        ),

    torch:
        document.getElementById(
            "torchButton"
        ),

    grid:
        document.getElementById(
            "gridOverlay"
        ),

    timer:
        document.getElementById(
            "timerDisplay"
        ),

    quality:
        document.getElementById(
            "qualityIndicator"
        ),

    canvas:
        document.getElementById(
            "captureCanvas"
        ),

    capturedImage:
        document.getElementById(
            "capturedImage"
        ),

    capturedVideo:
        document.getElementById(
            "capturedVideo"
        ),

    capturePreview:
        document.getElementById(
            "capturePreview"
        ),

    closePreview:
        document.getElementById(
            "closePreview"
        ),

    download:
        document.getElementById(
            "downloadMedia"
        ),

    zoom:
        document.getElementById(
            "zoomRange"
        ),

    zoomValue:
        document.getElementById(
            "zoomValue"
        )
};


export function showSettings() {

    elements.settingsPanel
        .classList.add("open");
}


export function hideSettings() {

    elements.settingsPanel
        .classList.remove("open");
}


export function showCapture() {

    elements.capturePreview
        .classList.add("open");
}


export function hideCapture() {

    elements.capturePreview
        .classList.remove("open");
}


export function showTimer(seconds) {

    elements.timer.textContent =
        seconds > 0
            ? seconds
            : "";

}


export function setGrid(enabled) {

    elements.grid
        .classList.toggle(
            "visible",
            enabled
        );
}


export function setMirror(enabled) {

    elements.preview
        .classList.toggle(
            "mirror",
            enabled
        );
}