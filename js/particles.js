// ==================== PARTICLE SYSTEM ====================

// Vertex Shader - Runs on GPU for each particle
const vertexShader = `
    attribute vec3 randomPosition;
    attribute vec3 targetA;
    attribute vec3 targetB;
    attribute vec3 color;
    
    uniform float pinchStrength;
    uniform float dispersionStrength;
    uniform vec3 handCenter;
    uniform float currentImage;
    
    varying vec3 vColor;
    
    void main() {
        vColor = color;
        
        // Choose which target image to use
        vec3 currentTarget = mix(targetA, targetB, currentImage);
        
        // Blend between random position and target position based on pinch
        vec3 targetPosition = mix(randomPosition, currentTarget, pinchStrength);
        
        // Calculate dispersion effect (push away from hand)
        vec3 toParticle = randomPosition - handCenter;
        vec3 pushDirection = normalize(toParticle);
        vec3 dispersedPosition = randomPosition + pushDirection * dispersionStrength * 100.0;
        
        // Combine pinch and dispersion effects
        vec3 finalPosition = mix(targetPosition, dispersedPosition, dispersionStrength * 0.5);
        
        // Calculate point size with depth
        vec4 mvPosition = modelViewMatrix * vec4(finalPosition, 1.0);
        gl_PointSize = 2.5 * (300.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
    }
`;

// Fragment Shader - Determines pixel color
const fragmentShader = `
    varying vec3 vColor;
    
    void main() {
        // Create circular particles
        vec2 center = gl_PointCoord - vec2(0.5);
        float dist = length(center);
        
        // Discard pixels outside circle
        if (dist > 0.5) {
            discard;
        }
        
        // Soft glow effect
        float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
        gl_FragColor = vec4(vColor, alpha);
    }
`;

// Create geometry
const particleGeometry = new THREE.BufferGeometry();

// Create data arrays
const positions = new Float32Array(CONFIG.PARTICLE_COUNT * 3);
const colors = new Float32Array(CONFIG.PARTICLE_COUNT * 3);
const randomPositions = new Float32Array(CONFIG.PARTICLE_COUNT * 3);
const targetPositionsA = new Float32Array(CONFIG.PARTICLE_COUNT * 3);
const targetPositionsB = new Float32Array(CONFIG.PARTICLE_COUNT * 3);

// Initialize particles with random positions and colors
console.log('Initializing', CONFIG.PARTICLE_COUNT, 'particles...');

for (let i = 0; i < CONFIG.PARTICLE_COUNT; i++) {
    const i3 = i * 3;
    
    // Random positions in 3D space
    randomPositions[i3] = (Math.random() - 0.5) * CONFIG.RANDOM_SPREAD;
    randomPositions[i3 + 1] = (Math.random() - 0.5) * CONFIG.RANDOM_SPREAD;
    randomPositions[i3 + 2] = (Math.random() - 0.5) * CONFIG.RANDOM_DEPTH;
    
    // Start at random positions
    positions[i3] = randomPositions[i3];
    positions[i3 + 1] = randomPositions[i3 + 1];
    positions[i3 + 2] = randomPositions[i3 + 2];
    
    // Alternate between red and pink
    const isRed = Math.random() > 0.5;
    colors[i3] = isRed ? CONFIG.COLOR_RED.r : CONFIG.COLOR_PINK.r;
    colors[i3 + 1] = isRed ? CONFIG.COLOR_RED.g : CONFIG.COLOR_PINK.g;
    colors[i3 + 2] = isRed ? CONFIG.COLOR_RED.b : CONFIG.COLOR_PINK.b;
}

console.log('Particles initialized');

// Set attributes
particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
particleGeometry.setAttribute('randomPosition', new THREE.BufferAttribute(randomPositions, 3));
particleGeometry.setAttribute('targetA', new THREE.BufferAttribute(targetPositionsA, 3));
particleGeometry.setAttribute('targetB', new THREE.BufferAttribute(targetPositionsB, 3));

// Create shader material
const particleMaterial = new THREE.ShaderMaterial({
    vertexShader: vertexShader,
    fragmentShader: fragmentShader,
    uniforms: {
        pinchStrength: { value: 0.0 },
        dispersionStrength: { value: 0.0 },
        handCenter: { value: new THREE.Vector3(0, 0, 0) },
        currentImage: { value: 0.0 }
    },
    transparent: true,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});

// Create particle system
const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
scene.add(particleSystem);

console.log('Particle system added to scene');

// Export references
window.particleGeometry = particleGeometry;
window.particleMaterial = particleMaterial;
window.particleSystem = particleSystem;
window.targetPositionsA = targetPositionsA;
window.targetPositionsB = targetPositionsB;