document.addEventListener("DOMContentLoaded", () => {
  if (typeof THREE === 'undefined') return;

  const canvas = document.getElementById("hero-canvas");
  if (!canvas) return;

  // Scene setup
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0a0a);
  
  // Camera
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 25;

  // Renderer
  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // --- Watch Model (Stylized) ---
  const watchGroup = new THREE.Group();

  // Watch Body (Dark Cylinder)
  const bodyGeo = new THREE.CylinderGeometry(5, 5, 1, 64);
  const bodyMat = new THREE.MeshStandardMaterial({ 
    color: 0x111111,
    metalness: 0.8,
    roughness: 0.4
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.rotation.x = Math.PI / 2;
  watchGroup.add(body);

  // Bezel (Gold Torus)
  const bezelGeo = new THREE.TorusGeometry(5, 0.4, 32, 100);
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xc9a84c,
    metalness: 1.0,
    roughness: 0.2
  });
  const bezel = new THREE.Mesh(bezelGeo, goldMat);
  watchGroup.add(bezel);

  // Hour Markers
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const markerGeo = new THREE.SphereGeometry(0.2, 16, 16);
    const marker = new THREE.Mesh(markerGeo, goldMat);
    const radius = 4.2;
    marker.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.6);
    watchGroup.add(marker);
  }

  // Crown
  const crownGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.8, 16);
  const crown = new THREE.Mesh(crownGeo, goldMat);
  crown.position.set(5.2, 0, 0);
  crown.rotation.z = Math.PI / 2;
  watchGroup.add(crown);

  // Hands Setup
  const minuteHandGeo = new THREE.BoxGeometry(0.15, 3.8, 0.05);
  // Shift pivot to bottom
  minuteHandGeo.translate(0, 1.9, 0);
  const minuteHand = new THREE.Mesh(minuteHandGeo, goldMat);
  minuteHand.position.z = 0.8;
  watchGroup.add(minuteHand);

  const hourHandGeo = new THREE.BoxGeometry(0.2, 2.5, 0.05);
  hourHandGeo.translate(0, 1.25, 0);
  const hourHand = new THREE.Mesh(hourHandGeo, goldMat);
  hourHand.position.z = 0.7;
  watchGroup.add(hourHand);

  // Center Pin
  const pinGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16);
  const pin = new THREE.Mesh(pinGeo, goldMat);
  pin.rotation.x = Math.PI / 2;
  pin.position.z = 0.85;
  watchGroup.add(pin);

  // Rotate entire group slightly for aesthetic angle
  watchGroup.rotation.x = 0.3;
  watchGroup.rotation.y = -0.4;
  scene.add(watchGroup);

  // --- Lighting ---
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambientLight);

  const spotLight = new THREE.SpotLight(0xc9a84c, 5); // Gold light
  spotLight.position.set(10, 20, 15);
  spotLight.angle = Math.PI / 4;
  spotLight.penumbra = 0.5;
  scene.add(spotLight);

  const pointLight = new THREE.PointLight(0x4a7cff, 2); // Cool blue rim light
  pointLight.position.set(-10, -10, -5);
  scene.add(pointLight);

  // --- Particles ---
  const particlesCount = window.innerWidth < 768 ? 100 : 300;
  const particlesGeo = new THREE.BufferGeometry();
  const posArray = new Float32Array(particlesCount * 3);
  
  for(let i = 0; i < particlesCount * 3; i++) {
    // Spread widely
    posArray[i] = (Math.random() - 0.5) * 40;
  }
  
  particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
  const particlesMat = new THREE.PointsMaterial({
    size: 0.15,
    color: 0xc9a84c,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
  });
  
  const particlesMesh = new THREE.Points(particlesGeo, particlesMat);
  scene.add(particlesMesh);

  // --- Mouse Parallax ---
  let mouseX = 0;
  let mouseY = 0;
  let targetX = 0;
  let targetY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth) - 0.5;
    mouseY = (e.clientY / window.innerHeight) - 0.5;
  });

  // --- Resize Handler ---
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // --- Animation Loop ---
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    
    // Rotate Watch Body slowly
    watchGroup.rotation.y += 0.002;

    // Real-time hands update
    const date = new Date();
    const hours = date.getHours() % 12;
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();
    
    // Smooth movement for hands
    const minuteAngle = -(minutes + seconds/60) * (Math.PI * 2 / 60);
    const hourAngle = -(hours + minutes/60) * (Math.PI * 2 / 12);
    
    minuteHand.rotation.z = minuteAngle;
    hourHand.rotation.z = hourAngle;

    // Mouse Parallax (lerp)
    targetX = mouseX * 0.5;
    targetY = mouseY * 0.5;
    watchGroup.rotation.x += 0.05 * (targetY + 0.3 - watchGroup.rotation.x);
    // Note: Y rotation is continuous, so we add a slight offset based on mouse instead of absolute lerp
    // watchGroup.position.x += 0.05 * (mouseX * 5 - watchGroup.position.x);

    // Animate Particles
    const positions = particlesMesh.geometry.attributes.position.array;
    for(let i = 1; i < particlesCount * 3; i+=3) {
      positions[i] += 0.02; // Move up
      if (positions[i] > 20) {
        positions[i] = -20; // Reset to bottom
      }
    }
    particlesMesh.geometry.attributes.position.needsUpdate = true;
    
    renderer.render(scene, camera);
  }

  animate();
});
