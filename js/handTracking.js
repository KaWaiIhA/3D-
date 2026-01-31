// ==================== MEDIAPIPE HAND TRACKING ====================

// Hand tracking state
let handDetected = false;
let indexFingerTip = { x: 0, y: 0, z: 0 };
let thumbTip = { x: 0, y: 0, z: 0 };

// Initialize MediaPipe Hands
console.log('Initializing MediaPipe Hands...');

const hands = new Hands({
    locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
    }
});

hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
});

hands.onResults(onHandResults);

// Process hand tracking results
function onHandResults(results) {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        
        // Get finger tip positions
        // Landmark 8 = index finger tip
        // Landmark 4 = thumb tip
        const indexTip = landmarks[8];
        const thumbTipLandmark = landmarks[4];
        
        // Convert normalized coordinates (0-1) to 3D space coordinates
        indexFingerTip = {
            x: (indexTip.x - 0.5) * 600,
            y: -(indexTip.y - 0.5) * 450,
            z: -indexTip.z * 200
        };
        
        thumbTip = {
            x: (thumbTipLandmark.x - 0.5) * 600,
            y: -(thumbTipLandmark.y - 0.5) * 450,
            z: -thumbTipLandmark.z * 200
        };
        
        handDetected = true;
    } else {
        handDetected = false;
    }
}

// Setup camera
const videoElement = document.getElementById('video');

const camera_utils = new Camera(videoElement, {
    onFrame: async () => {
        await hands.send({ image: videoElement });
    },
    width: 640,
    height: 480
});

camera_utils.start()
    .then(() => {
        console.log('Camera started successfully');
    })
    .catch((error) => {
        console.error('Camera failed to start:', error);
        alert('Please allow camera access to use hand tracking!');
    });

// Export for main.js
window.handTracking = {
    isDetected: () => handDetected,
    getIndexTip: () => indexFingerTip,
    getThumbTip: () => thumbTip
};