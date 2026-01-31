// ==================== MAIN ANIMATION LOOP ====================

// Animation state
let targetPinchStrength = 0.0;
let currentPinchStrength = 0.0;
let targetDispersionStrength = 0.0;
let currentDispersionStrength = 0.0;

console.log('Starting animation loop...');

function animate() {
    requestAnimationFrame(animate);
    
    if (window.handTracking && window.handTracking.isDetected()) {
        const indexTip = window.handTracking.getIndexTip();
        const thumbTip = window.handTracking.getThumbTip();
        
        // Calculate distance between index finger and thumb
        const dx = indexTip.x - thumbTip.x;
        const dy = indexTip.y - thumbTip.y;
        const dz = indexTip.z - thumbTip.z;
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
        
        // Normalize distance between 0 and 1
        const normalizedDistance = Math.max(0, Math.min(1, 
            (distance - CONFIG.HAND_MIN_DISTANCE) / 
            (CONFIG.HAND_MAX_DISTANCE - CONFIG.HAND_MIN_DISTANCE)
        ));
        
        // Pinch strength is inverse of distance (close = strong)
        targetPinchStrength = 1.0 - normalizedDistance;
        
        // Dispersion strength increases with distance (open = disperse)
        targetDispersionStrength = normalizedDistance;
        
        // Update hand center position for dispersion effect
        particleMaterial.uniforms.handCenter.value.set(
            (indexTip.x + thumbTip.x) / 2,
            (indexTip.y + thumbTip.y) / 2,
            (indexTip.z + thumbTip.z) / 2
        );
    } else {
        // No hand detected - return to random state
        targetPinchStrength = 0.0;
        targetDispersionStrength = 0.0;
    }
    
    // Smooth interpolation for natural movement
    currentPinchStrength += (targetPinchStrength - currentPinchStrength) * CONFIG.ANIMATION_SMOOTHING;
    currentDispersionStrength += (targetDispersionStrength - currentDispersionStrength) * CONFIG.ANIMATION_SMOOTHING;
    
    // Update shader uniforms
    particleMaterial.uniforms.pinchStrength.value = currentPinchStrength;
    particleMaterial.uniforms.dispersionStrength.value = currentDispersionStrength;
    
    // Subtle rotation for visual interest
    particleSystem.rotation.y += 0.0005;
    
    // Render the scene
    renderer.render(scene, camera);
}

// Start the animation loop
animate();

console.log('Animation running!');

// ==================== KEYBOARD CONTROLS ====================

// Switch between images with keyboard
window.addEventListener('keypress', (e) => {
    if (e.key === '1') {
        console.log('Switching to Image A');
        particleMaterial.uniforms.currentImage.value = 0.0;
    } else if (e.key === '2') {
        console.log('Switching to Image B');
        particleMaterial.uniforms.currentImage.value = 1.0;
    }
});

// Debug info
console.log('='.repeat(50));
console.log('Valentine Particle System Ready!');
console.log('='.repeat(50));
console.log('Controls:');
console.log('- Pinch fingers together to reveal image');
console.log('- Open palm to disperse particles');
console.log('- Press 1 for Image A');
console.log('- Press 2 for Image B');
console.log('='.repeat(50));