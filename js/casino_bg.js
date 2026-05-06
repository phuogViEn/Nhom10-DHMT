// 360 Casino Background Integration using Three.js

let bgScene, bgCamera, bgRenderer, bgControls;

function initCasinoBackground() {
    const container = document.getElementById('bg3dContainer');
    if (!container) return;

    // Initialize Scene
    bgScene = new THREE.Scene();

    // Initialize Camera
    bgCamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    bgCamera.position.set(0, 1.5, 0); // Stand in the middle of the room

    // Initialize Renderer
    bgRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    bgRenderer.setSize(window.innerWidth, window.innerHeight);
    bgRenderer.setPixelRatio(window.devicePixelRatio);
    bgRenderer.outputEncoding = THREE.sRGBEncoding;
    bgRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(bgRenderer.domElement);

    // Initialize OrbitControls for 360 view
    bgControls = new THREE.OrbitControls(bgCamera, document.body);
    bgControls.enableZoom = false; // Disable zoom, only look around
    bgControls.enablePan = false; // Disable panning
    bgControls.enableDamping = true;
    bgControls.dampingFactor = 0.05;
    bgControls.target.set(0, 1.5, -1); // Look slightly forward

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    bgScene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 10, 5);
    bgScene.add(dirLight);

    // Load Model
    const loader = new THREE.GLTFLoader();
    loader.load('models/casino_scene/scene.gltf', function(gltf) {
        const model = gltf.scene;
        bgScene.add(model);

        // Compute bounding box to find the center of the room
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());

        // Position camera DEAD CENTER inside the room
        // Elevate it slightly above the exact vertical center if needed
        bgCamera.position.set(center.x, center.y + 1, center.z);
        
        // Point the target extremely close to the camera
        // This makes OrbitControls act like a First-Person 360 viewer!
        bgControls.target.set(center.x, center.y + 1, center.z - 0.1);
        
        bgControls.enableZoom = false; // Prevent zooming out of the room
        bgControls.enablePan = false;  // Prevent dragging out of the room
        bgControls.update();
        
    }, undefined, function(error) {
        console.error('Error loading casino background model:', error);
    });

    // Handle Window Resize
    window.addEventListener('resize', onWindowResize, false);

    // Animation Loop
    animateBackground();
}

function onWindowResize() {
    bgCamera.aspect = window.innerWidth / window.innerHeight;
    bgCamera.updateProjectionMatrix();
    bgRenderer.setSize(window.innerWidth, window.innerHeight);
}

function animateBackground() {
    requestAnimationFrame(animateBackground);
    if (bgControls) bgControls.update();
    if (bgRenderer && bgScene && bgCamera) {
        bgRenderer.render(bgScene, bgCamera);
    }
}

// Start when DOM is loaded
document.addEventListener('DOMContentLoaded', initCasinoBackground);
