// ==================== IMAGE LOADING ====================

let imagesLoaded = 0;
const totalImages = 2;

function hideLoading() {
    document.getElementById('loading').classList.add('hidden');
}

function checkAllImagesLoaded() {
    imagesLoaded++;
    console.log(`Image ${imagesLoaded}/${totalImages} loaded`);
    
    if (imagesLoaded === totalImages) {
        console.log('All images loaded successfully!');
        hideLoading();
    }
}

// Load image and extract pixel positions
function loadImageData(imagePath, targetArray, callback) {
    console.log('Loading image:', imagePath);
    
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = function() {
        console.log('Image loaded, processing pixels...');
        
        // Create canvas to read pixel data
        const canvas = document.createElement('canvas');
        canvas.width = CONFIG.IMAGE_WIDTH;
        canvas.height = CONFIG.IMAGE_HEIGHT;
        const ctx = canvas.getContext('2d');
        
        // Draw and resize image
        ctx.drawImage(img, 0, 0, CONFIG.IMAGE_WIDTH, CONFIG.IMAGE_HEIGHT);
        const imageData = ctx.getImageData(0, 0, CONFIG.IMAGE_WIDTH, CONFIG.IMAGE_HEIGHT);
        
        // Extract positions of visible pixels
        const pixelPositions = [];
        
        for (let y = 0; y < CONFIG.IMAGE_HEIGHT; y++) {
            for (let x = 0; x < CONFIG.IMAGE_WIDTH; x++) {
                const index = (y * CONFIG.IMAGE_WIDTH + x) * 4;
                const r = imageData.data[index];
                const g = imageData.data[index + 1];
                const b = imageData.data[index + 2];
                const alpha = imageData.data[index + 3];
                
                // Include pixels that aren't too dark or transparent
                const brightness = (r + g + b) / 3;
                if (alpha > 50 && brightness > 20) {
                    pixelPositions.push({
                        x: (x - CONFIG.IMAGE_WIDTH / 2) * 0.5,
                        y: -(y - CONFIG.IMAGE_HEIGHT / 2) * 0.5,
                        z: 0
                    });
                }
            }
        }
        
        console.log(`Found ${pixelPositions.length} visible pixels`);
        
        // Map particles to pixel positions
        for (let i = 0; i < CONFIG.PARTICLE_COUNT; i++) {
            const pixel = pixelPositions[i % pixelPositions.length];
            const i3 = i * 3;
            
            // Add slight randomness for organic look
            targetArray[i3] = pixel.x + (Math.random() - 0.5) * 2;
            targetArray[i3 + 1] = pixel.y + (Math.random() - 0.5) * 2;
            targetArray[i3 + 2] = pixel.z + (Math.random() - 0.5) * 10;
        }
        
        // Update GPU buffers
        particleGeometry.attributes.targetA.needsUpdate = true;
        particleGeometry.attributes.targetB.needsUpdate = true;
        
        console.log('Target positions updated');
        
        if (callback) callback();
    };
    
    img.onerror = function() {
        console.error('Failed to load image:', imagePath);
        console.log('Creating fallback shape...');
        
        // Create heart shape as fallback
        createHeartShape(targetArray);
        
        if (callback) callback();
    };
    
    // Start loading
    img.src = imagePath;
}

// Fallback: Create a heart shape
function createHeartShape(targetArray) {
    console.log('Generating heart shape');
    
    for (let i = 0; i < CONFIG.PARTICLE_COUNT; i++) {
        const i3 = i * 3;
        const t = (i / CONFIG.PARTICLE_COUNT) * Math.PI * 2;
        
        // Parametric heart curve
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        
        targetArray[i3] = x * 8 + (Math.random() - 0.5) * 5;
        targetArray[i3 + 1] = y * 8 + (Math.random() - 0.5) * 5;
        targetArray[i3 + 2] = (Math.random() - 0.5) * 20;
    }
    
    particleGeometry.attributes.targetA.needsUpdate = true;
    particleGeometry.attributes.targetB.needsUpdate = true;
    
    console.log('Heart shape created');
}

// Load both images
console.log('Starting to load images...');
loadImageData(CONFIG.IMAGE_A_PATH, targetPositionsA, checkAllImagesLoaded);
loadImageData(CONFIG.IMAGE_B_PATH, targetPositionsB, checkAllImagesLoaded);