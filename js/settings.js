const settings = {
    quality: "auto",
    aspectRatio: "original",
    timer: 0,
    grid: false,
    mirror: false,
    zoom: 1
};


export function getSettings() {
    return { ...settings };
}


export function setSetting(name, value) {

    if (!(name in settings)) {
        return;
    }

    settings[name] = value;
}


export function getResolution() {

    switch (settings.quality) {

        case "hd":
            return {
                width: 1280,
                height: 720
            };

        case "fhd":
            return {
                width: 1920,
                height: 1080
            };

        case "4k":
            return {
                width: 3840,
                height: 2160
            };

        default:
            return {
                width: 3840,
                height: 2160
            };
    }
}