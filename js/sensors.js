let enabled = false;

let targetX = 0;
let targetY = 0;

let currentX = 0;
let currentY = 0;


function handleOrientation(event) {

    if (!enabled) {
        return;
    }


    const gamma =
        event.gamma || 0;

    const beta =
        event.beta || 0;


    targetX =
        Math.max(
            -1,
            Math.min(1, gamma / 30)
        );


    targetY =
        Math.max(
            -1,
            Math.min(1, beta / 30)
        );
}


function animate() {

    currentX +=
        (targetX - currentX) * 0.08;


    currentY +=
        (targetY - currentY) * 0.08;


    document.documentElement
        .style.setProperty(
            "--tilt-x",
            `${currentX}`
        );


    document.documentElement
        .style.setProperty(
            "--tilt-y",
            `${currentY}`
        );


    requestAnimationFrame(animate);
}


export async function enableMotion() {

    if (
        typeof DeviceOrientationEvent ===
        "undefined"
    ) {
        return false;
    }


    if (
        typeof DeviceOrientationEvent
            .requestPermission ===
        "function"
    ) {

        try {

            const permission =
                await DeviceOrientationEvent
                    .requestPermission();


            if (permission !== "granted") {
                return false;
            }

        } catch {
            return false;
        }
    }


    window.addEventListener(
        "deviceorientation",
        handleOrientation
    );


    enabled = true;

    return true;
}


export function disableMotion() {

    window.removeEventListener(
        "deviceorientation",
        handleOrientation
    );


    enabled = false;

    targetX = 0;
    targetY = 0;
}


animate();