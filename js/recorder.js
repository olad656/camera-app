import {
    getStream
} from "./camera.js";


let recorder = null;

let recordedChunks = [];


export function startRecording() {

    const stream = getStream();

    if (!stream) {
        throw new Error(
            "Camera is not running."
        );
    }


    recordedChunks = [];


    recorder =
        new MediaRecorder(stream);


    recorder.ondataavailable = event => {

        if (event.data.size > 0) {

            recordedChunks.push(
                event.data
            );

        }
    };


    recorder.start();
}


export function stopRecording() {

    return new Promise(resolve => {

        if (!recorder) {
            resolve(null);
            return;
        }


        recorder.onstop = () => {

            const blob =
                new Blob(
                    recordedChunks,
                    {
                        type: "video/webm"
                    }
                );


            resolve(blob);

        };


        recorder.stop();

    });
}


export function isRecording() {

    return recorder?.state === "recording";
}