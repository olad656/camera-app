import {
    startCamera,
    switchCamera,
    getCapabilities,
    getSettings as getCameraSettings,
    setZoom,
    toggleTorch
} from "./camera.js";

import {
    getSettings,
    setSetting
} from "./settings.js";

import {
    applyEffect
} from "./effects.js";

import {
    startRecording,
    stopRecording,
    isRecording
} from "./recorder.js";

import {
    elements,
    showSettings,
    hideSettings,
    showCapture,
    hideCapture,
    showTimer,
    setGrid,
    setMirror
} from "./ui.js";

import {
    enableMotion
} from "./sensors.js";


/* =========================================================
   APPLICATION STATE
========================================================= */

let currentMode = "photo";

let torchEnabled = false;

let timerRunning = false;

let currentEffect = "normal";

let cameraReady = false;


/* =========================================================
   INITIALIZE CAMERA
========================================================= */

async function initializeCamera() {

    try {

        const stream = await startCamera();

        elements.preview.srcObject = stream;

        cameraReady = true;

        updateCapabilities();

        updateCameraInformation();

        applyEffect(
            elements.preview,
            currentEffect
        );

    } catch (error) {

        cameraReady = false;

        console.error(
            "Camera initialization failed:",
            error
        );

        showCameraError(error);
    }
}


/* =========================================================
   CAMERA ERROR
========================================================= */

function showCameraError(error) {

    let message =
        "Unable to access the camera.";

    if (error?.name === "NotAllowedError") {

        message =
            "Camera permission was denied. Please allow camera access in your browser.";

    } else if (
        error?.name === "NotFoundError"
    ) {

        message =
            "No compatible camera was found.";

    } else if (
        error?.name === "NotReadableError"
    ) {

        message =
            "The camera is currently being used by another application.";

    } else if (
        error?.name === "OverconstrainedError"
    ) {

        message =
            "The selected camera quality is not supported by this device.";

    }

    console.error(message);

    alert(message);
}


/* =========================================================
   CAMERA CAPABILITIES
========================================================= */

function updateCapabilities() {

    const capabilities =
        getCapabilities();


    console.log(
        "Detected camera capabilities:",
        capabilities
    );


    /* -------------------------
       ZOOM
    ------------------------- */

    if (capabilities.zoom) {

        elements.zoom.disabled = false;

        elements.zoom.min =
            capabilities.zoom.min;

        elements.zoom.max =
            capabilities.zoom.max;

        elements.zoom.step =
            capabilities.zoom.step || 0.1;

        const defaultZoom =
            capabilities.zoom.min;

        elements.zoom.value =
            defaultZoom;

        elements.zoomValue.textContent =
            `${Number(defaultZoom).toFixed(1)}×`;

    } else {

        elements.zoom.disabled = true;

        elements.zoomValue.textContent =
            "Unavailable";
    }


    /* -------------------------
       TORCH
    ------------------------- */

    if (capabilities.torch) {

        elements.torch.style.display =
            "flex";

    } else {

        elements.torch.style.display =
            "none";
    }
}


/* =========================================================
   CAMERA INFORMATION
========================================================= */

function updateCameraInformation() {

    const settings =
        getCameraSettings();


    if (!settings) {
        return;
    }


    const width =
        settings.width || 0;

    const height =
        settings.height || 0;

    const fps =
        settings.frameRate || 0;


    console.log(
        `Active camera: ${width} × ${height} @ ${fps} FPS`
    );


    /*
       Don't permanently display the resolution
       in the top bar because the interface should
       remain clean.

       The quality selector remains the source of
       truth for the user's selected mode.
    */
}


/* =========================================================
   SWITCH CAMERA
========================================================= */

elements.switchCamera.addEventListener(
    "click",
    async () => {

        if (!cameraReady) {
            return;
        }


        try {

            elements.switchCamera.disabled =
                true;


            const stream =
                await switchCamera();


            elements.preview.srcObject =
                stream;


            updateCapabilities();

            updateCameraInformation();


        } catch (error) {

            console.error(
                "Camera switching failed:",
                error
            );

        } finally {

            elements.switchCamera.disabled =
                false;
        }
    }
);


/* =========================================================
   SETTINGS PANEL
========================================================= */

elements.settings.addEventListener(
    "click",
    () => {

        showSettings();

    }
);


elements.closeSettings.addEventListener(
    "click",
    () => {

        hideSettings();

    }
);


/* =========================================================
   GRID
========================================================= */

const gridToggle =
    document.getElementById(
        "gridToggle"
    );


gridToggle.addEventListener(
    "change",
    event => {

        const enabled =
            event.target.checked;


        setSetting(
            "grid",
            enabled
        );


        setGrid(enabled);

    }
);


/* =========================================================
   MIRROR
========================================================= */

const mirrorToggle =
    document.getElementById(
        "mirrorToggle"
    );


mirrorToggle.addEventListener(
    "change",
    event => {

        const enabled =
            event.target.checked;


        setSetting(
            "mirror",
            enabled
        );


        setMirror(enabled);

    }
);


/* =========================================================
   QUALITY
========================================================= */

const qualitySelect =
    document.getElementById(
        "qualitySelect"
    );


qualitySelect.addEventListener(
    "change",
    async event => {

        const quality =
            event.target.value;


        localStorage.setItem(
            "cameraQuality",
            quality
        );


        setSetting(
            "quality",
            quality
        );


        try {

            const stream =
                await startCamera();


            elements.preview.srcObject =
                stream;


            updateCapabilities();

            updateCameraInformation();


            elements.quality.textContent =
                quality === "auto"
                    ? "AUTO"
                    : quality.toUpperCase();


        } catch (error) {

            console.error(
                "Quality change failed:",
                error
            );


            /*
               If a device cannot satisfy the
               requested constraints, return to
               automatic mode.
            */

            qualitySelect.value =
                "auto";


            localStorage.setItem(
                "cameraQuality",
                "auto"
            );


            setSetting(
                "quality",
                "auto"
            );


            try {

                const stream =
                    await startCamera();


                elements.preview.srcObject =
                    stream;


                updateCapabilities();

            } catch (fallbackError) {

                console.error(
                    fallbackError
                );

            }

        }
    }
);


/* =========================================================
   ASPECT RATIO
========================================================= */

const aspectSelect =
    document.getElementById(
        "aspectSelect"
    );


aspectSelect.addEventListener(
    "change",
    event => {

        const ratio =
            event.target.value;


        setSetting(
            "aspectRatio",
            ratio
        );


        const container =
            document.querySelector(
                ".preview-container"
            );


        if (ratio === "1:1") {

            container.style.aspectRatio =
                "1 / 1";

        } else if (ratio === "4:3") {

            container.style.aspectRatio =
                "4 / 3";

        } else if (ratio === "16:9") {

            container.style.aspectRatio =
                "16 / 9";

        } else {

            container.style.aspectRatio =
                "auto";
        }

    }
);


/* =========================================================
   TIMER
========================================================= */

const timerSelect =
    document.getElementById(
        "timerSelect"
    );


timerSelect.addEventListener(
    "change",
    event => {

        const seconds =
            Number(event.target.value);


        setSetting(
            "timer",
            seconds
        );

    }
);


/* =========================================================
   ZOOM
========================================================= */

elements.zoom.addEventListener(
    "input",
    async event => {

        const value =
            Number(event.target.value);


        setSetting(
            "zoom",
            value
        );


        elements.zoomValue.textContent =
            `${value.toFixed(1)}×`;


        const success =
            await setZoom(value);


        if (!success) {

            console.log(
                "Hardware zoom is unavailable."
            );

        }

    }
);


/* =========================================================
   TORCH
========================================================= */

elements.torch.addEventListener(
    "click",
    async () => {

        const requestedState =
            !torchEnabled;


        const success =
            await toggleTorch(
                requestedState
            );


        if (!success) {

            torchEnabled = false;

            elements.torch.classList.remove(
                "active"
            );

            return;
        }


        torchEnabled =
            requestedState;


        elements.torch.classList.toggle(
            "active",
            torchEnabled
        );

    }
);


/* =========================================================
   EFFECTS
========================================================= */

document
    .querySelectorAll(".effect")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                document
                    .querySelectorAll(".effect")
                    .forEach(
                        effectButton => {

                            effectButton.classList.remove(
                                "active"
                            );

                        }
                    );


                button.classList.add(
                    "active"
                );


                currentEffect =
                    button.dataset.effect;


                applyEffect(
                    elements.preview,
                    currentEffect
                );

            }
        );

    });


/* =========================================================
   CAMERA MODES
========================================================= */

document
    .querySelectorAll(".mode")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                document
                    .querySelectorAll(".mode")
                    .forEach(
                        modeButton => {

                            modeButton.classList.remove(
                                "active"
                            );

                        }
                    );


                button.classList.add(
                    "active"
                );


                currentMode =
                    button.dataset.mode;


                if (
                    currentMode === "video"
                ) {

                    elements.shutter
                        .classList.add(
                            "video-mode"
                        );

                } else {

                    elements.shutter
                        .classList.remove(
                            "video-mode"
                        );

                    elements.shutter
                        .classList.remove(
                            "recording"
                        );

                }

            }
        );

    });


/* =========================================================
   TIMER ENGINE
========================================================= */

async function runTimer() {

    if (timerRunning) {

        return false;
    }


    const seconds =
        getSettings().timer;


    if (!seconds) {

        return true;
    }


    timerRunning = true;


    for (
        let count = seconds;
        count > 0;
        count--
    ) {

        showTimer(count);


        await new Promise(
            resolve => {

                setTimeout(
                    resolve,
                    1000
                );

            }
        );

    }


    showTimer("");


    timerRunning = false;


    return true;
}


/* =========================================================
   PHOTO CAPTURE
========================================================= */

async function capturePhoto() {

    if (!cameraReady) {
        return;
    }


    const allowed =
        await runTimer();


    if (!allowed) {
        return;
    }


    const video =
        elements.preview;


    const canvas =
        elements.canvas;


    const width =
        video.videoWidth;


    const height =
        video.videoHeight;


    if (!width || !height) {

        console.error(
            "Camera frame is not ready."
        );

        return;
    }


    canvas.width =
        width;

    canvas.height =
        height;


    const context =
        canvas.getContext(
            "2d",
            {
                alpha: false
            }
        );


    context.imageSmoothingEnabled =
        true;

    context.imageSmoothingQuality =
        "high";


    /*
       Mirror only the captured selfie.

       The camera itself isn't modified.
    */

    if (
        getSettings().mirror
    ) {

        context.translate(
            width,
            0
        );

        context.scale(
            -1,
            1
        );
    }


    context.drawImage(
        video,
        0,
        0,
        width,
        height
    );


    const image =
        canvas.toDataURL(
            "image/jpeg",
            0.95
        );


    elements.capturedImage.src =
        image;


    elements.capturedImage.style.display =
        "block";


    elements.capturedVideo.style.display =
        "none";


    elements.download.href =
        image;


    elements.download.download =
        `camera-photo-${Date.now()}.jpg`;


    showCapture();
}


/* =========================================================
   VIDEO RECORDING
========================================================= */

async function toggleVideoRecording() {

    if (!cameraReady) {
        return;
    }


    if (!isRecording()) {

        const allowed =
            await runTimer();


        if (!allowed) {
            return;
        }


        try {

            startRecording();


            elements.shutter
                .classList.add(
                    "recording"
                );

        } catch (error) {

            console.error(
                "Recording failed:",
                error
            );

        }


        return;
    }


    try {

        const blob =
            await stopRecording();


        elements.shutter
            .classList.remove(
                "recording"
            );


        if (!blob) {
            return;
        }


        const url =
            URL.createObjectURL(blob);


        elements.capturedVideo.src =
            url;


        elements.capturedVideo.style.display =
            "block";


        elements.capturedImage.style.display =
            "none";


        elements.download.href =
            url;


        elements.download.download =
            `camera-video-${Date.now()}.webm`;


        showCapture();

    } catch (error) {

        console.error(
            "Could not finish recording:",
            error
        );

        elements.shutter
            .classList.remove(
                "recording"
            );

    }
}


/* =========================================================
   SHUTTER
========================================================= */

elements.shutter.addEventListener(
    "click",
    async () => {

        if (
            currentMode === "photo"
        ) {

            await capturePhoto();

        } else {

            await toggleVideoRecording();

        }

    }
);


/* =========================================================
   CLOSE CAPTURE
========================================================= */

elements.closePreview.addEventListener(
    "click",
    () => {

        hideCapture();

    }
);


/* =========================================================
   MOTION / 3D SENSOR
========================================================= */

elements.preview.addEventListener(
    "click",
    async () => {

        const enabled =
            await enableMotion();


        console.log(
            "Motion sensor:",
            enabled
                ? "enabled"
                : "unavailable"
        );

    },
    {
        once: true
    }
);


/* =========================================================
   KEYBOARD CONTROLS
========================================================= */

document.addEventListener(
    "keydown",
    event => {

        /*
           Spacebar = shutter
        */

        if (
            event.code === "Space" &&
            document.activeElement.tagName !==
                "INPUT"
        ) {

            event.preventDefault();

            elements.shutter.click();
        }


        /*
           Escape = close panels
        */

        if (
            event.key === "Escape"
        ) {

            hideSettings();

            hideCapture();
        }

    }
);


/* =========================================================
   PAGE VISIBILITY
========================================================= */

document.addEventListener(
    "visibilitychange",
    () => {

        /*
           We don't automatically stop the camera
           because mobile browsers can handle the
           stream differently.

           We only log the state for debugging.
        */

        console.log(
            document.hidden
                ? "Camera page hidden"
                : "Camera page visible"
        );

    }
);


/* =========================================================
   RESTORE SAVED QUALITY
========================================================= */

const savedQuality =
    localStorage.getItem(
        "cameraQuality"
    );


if (savedQuality) {

    qualitySelect.value =
        savedQuality;

    setSetting(
        "quality",
        savedQuality
    );


    elements.quality.textContent =
        savedQuality === "auto"
            ? "AUTO"
            : savedQuality.toUpperCase();
}


/* =========================================================
   START APPLICATION
========================================================= */

initializeCamera();