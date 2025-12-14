const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.z = 80;

const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById("three-canvas"),
  alpha: true
});
renderer.setSize(window.innerWidth, window.innerHeight);

// PARTICLES
const count = 3000;
const geometry = new THREE.BufferGeometry();
const positions = new Float32Array(count * 3);

for (let i = 0; i < positions.length; i++) {
  positions[i] = (Math.random() - 0.5) * 80;
}

geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

const material = new THREE.PointsMaterial({
  color: 0xff66ff,
  size: 1.5
});

const particles = new THREE.Points(geometry, material);
scene.add(particles);

// HAND TRACKING
const hands = new Hands({
  locateFile: file =>
    `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
  maxNumHands: 1,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.7
});

let pinch = 0;

hands.onResults(results => {
  if (results.multiHandLandmarks.length > 0) {
    const lm = results.multiHandLandmarks[0];
    const t = lm[4];
    const i = lm[8];
    pinch = Math.hypot(t.x - i.x, t.y - i.y);
  }
});

// CAMERA INPUT
const video = document.getElementById("video");

const cam = new Camera(video, {
  onFrame: async () => {
    await hands.send({ image: video });
  },
  width: 640,
  height: 480
});
cam.start();

// ANIMATION
function animate() {
  requestAnimationFrame(animate);

  const scale = THREE.MathUtils.clamp(pinch * 8, 0.3, 3);
  particles.scale.set(scale, scale, scale);

  particles.rotation.y += 0.002;
  material.color.setHSL(pinch * 5, 1, 0.6);

  renderer.render(scene, camera);
}

animate();

// RESIZE
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
