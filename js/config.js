// ==================== CONFIGURATION ====================
const CONFIG = {
    // Particle settings
    PARTICLE_COUNT: 50000,
    PARTICLE_SIZE: 2.0,
    
    // Image dimensions for processing
    IMAGE_WIDTH: 512,
    IMAGE_HEIGHT: 512,
    
    // Image file paths - CHANGE THESE TO YOUR ACTUAL IMAGE PATHS
    IMAGE_A_PATH: 'images/couple1.jpg',  // Replace with your first image
    IMAGE_B_PATH: 'images/couple2.jpg',  // Replace with your second image
    
    // Hand tracking thresholds
    HAND_MAX_DISTANCE: 200,  // Maximum distance between thumb and index finger
    HAND_MIN_DISTANCE: 20,   // Minimum distance for pinch detection
    
    // Animation smoothing
    ANIMATION_SMOOTHING: 0.1,  // Lower = smoother but slower response
    
    // Camera settings
    CAMERA_FOV: 75,
    CAMERA_NEAR: 0.1,
    CAMERA_FAR: 1000,
    CAMERA_Z: 300,
    
    // Scene settings
    BACKGROUND_COLOR: 0x0a0a0a,
    
    // Particle spread
    RANDOM_SPREAD: 600,
    RANDOM_DEPTH: 200,
    
    // Colors (RGB 0-1 range)
    COLOR_RED: { r: 1.0, g: 0.0, b: 0.0 },
    COLOR_PINK: { r: 1.0, g: 0.41, b: 0.71 }
};