const effects = {

    normal: "",

    clean:
        "brightness(1.04) contrast(1.03) saturate(1.02)",

    enhance:
        "brightness(1.08) contrast(1.08) saturate(1.08)",

    warm:
        "brightness(1.05) saturate(1.12) sepia(0.08)",

    cool:
        "brightness(1.04) saturate(0.95) hue-rotate(8deg)",

    mono:
        "grayscale(1) contrast(1.05)"
};


export function applyEffect(
    videoElement,
    effectName
) {

    const filter =
        effects[effectName] ?? effects.normal;


    videoElement.style.filter = filter;
}


export function getEffects() {

    return Object.keys(effects);
}