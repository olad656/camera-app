let currentStream = null;
let currentFacingMode = "environment";

let currentCapabilities = {};
let currentSettings = {};


const QUALITY_PRESETS = {
    auto: {
        width: 1920,
        height: 1080,
        frameRate: 30
    },

    hd: {
        width: 1280,
        height: 720,
        frameRate: 30
    },

    fhd: {
        width: 1920,
        height: 1080,
        frameRate: 30
    },

    "4k": {
        width: 3840,
        height: 2160,
        frameRate: 30
    }
};


export async function startCamera() {

    stopCamera();

    const selectedQuality =
        localStorage.getItem("cameraQuality") || "auto";

    const preset =
        QUALITY_PRESETS[selectedQuality] ||
        QUALITY_PRESETS.auto;


    const constraints = {
        audio: false,

        video: {
            facingMode: {
                ideal: currentFacingMode
            },

            width: {
                ideal: preset.width
            },

            height: {
                ideal: preset.height
            },

            frameRate: {
                ideal: preset.frameRate,
                max: 60
            },

            resizeMode: "none"
        }
    };


    try {

        currentStream =
            await navigator.mediaDevices.getUserMedia(
                constraints
            );


        const track =
            currentStream.getVideoTracks()[0];


        currentCapabilities =
            track.getCapabilities?.() || {};


        currentSettings =
            track.getSettings?.() || {};


        console.log(
            "Camera settings:",
            currentSettings
        );


        console.log(
            "Camera capabilities:",
            currentCapabilities
        );


        return currentStream;

    } catch (error) {

        console.error(
            "Camera failed:",
            error
        );

        throw error;
    }
}


export function stopCamera() {

    if (!currentStream) {
        return;
    }


    currentStream
        .getTracks()
        .forEach(track => track.stop());


    currentStream = null;

    currentCapabilities = {};
    currentSettings = {};
}


export async function switchCamera() {

    currentFacingMode =
        currentFacingMode === "environment"
            ? "user"
            : "environment";


    return startCamera();
}


export function getStream() {
    return currentStream;
}


export function getVideoTrack() {

    if (!currentStream) {
        return null;
    }

    return currentStream.getVideoTracks()[0];
}


export function getCapabilities() {
    return currentCapabilities;
}


export function getSettings() {
    return currentSettings;
}


export async function setZoom(value) {

    const track =
        getVideoTrack();

    if (!track) {
        return false;
    }


    const capabilities =
        track.getCapabilities?.() || {};


    if (!capabilities.zoom) {
        return false;
    }


    const min =
        capabilities.zoom.min;

    const max =
        capabilities.zoom.max;


    const zoom =
        Math.min(
            Math.max(value, min),
            max
        );


    try {

        await track.applyConstraints({

            advanced: [
                {
                    zoom
                }
            ]

        });


        return true;

    } catch (error) {

        console.error(
            "Zoom failed:",
            error
        );

        return false;
    }
}


export async function toggleTorch(enabled) {

    const track =
        getVideoTrack();

    if (!track) {
        return false;
    }


    const capabilities =
        track.getCapabilities?.() || {};


    if (!capabilities.torch) {
        return false;
    }


    try {

        await track.applyConstraints({

            advanced: [
                {
                    torch: enabled
                }
            ]

        });


        return true;

    } catch (error) {

        console.error(
            "Torch failed:",
            error
        );

        return false;
    }
}