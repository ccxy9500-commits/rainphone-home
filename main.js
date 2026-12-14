import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas = document.querySelector('#scene');
const stage = document.querySelector('.stage');
const loading = document.querySelector('#loading');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#f2ded9');
scene.fog = new THREE.Fog('#f2ded9', 9, 22);

const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
camera.position.set(6.8, 5.3, 8.5);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.25, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.minDistance = 5;
controls.maxDistance = 13;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minPolarAngle = 0.25;

scene.add(new THREE.HemisphereLight('#fff5ec', '#b98c88', 2.1));
const key = new THREE.DirectionalLight('#fff1df', 3.2);
key.position.set(-4, 8, 5);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
scene.add(key);

const mat = (color, roughness = 0.82) => new THREE.MeshStandardMaterial({ color, roughness });
const floorMat = mat('#e8cfc2');
const wallMat = mat('#fff0e8');
const trimMat = mat('#d6b4a9');
const woodMat = mat('#bd8f7c');
const creamMat = mat('#f8e8dc');
const pinkMat = mat('#d9a9a8');
const greenMat = mat('#9eaa91');

function box(name, size, position, material, cast = true, receive = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  scene.add(mesh);
  return mesh;
}

// Open-front room shell: floor, back wall and two side walls.
box('floor', [8, 0.22, 7], [0, -0.11, 0], floorMat, false);
box('back-wall', [8, 4.6, 0.18], [0, 2.2, -3.5], wallMat, false);
box('left-wall', [0.18, 4.6, 7], [-4, 2.2, 0], wallMat, false);
box('right-wall', [0.18, 4.6, 7], [4, 2.2, 0], wallMat, false);
box('back-trim', [8, 0.12, 0.22], [0, 0.2, -3.36], trimMat, false);

// Large window frame and panes on the back wall.
box('window-frame-top', [3.05, 0.12, 0.12], [-1.35, 3.05, -3.34], trimMat);
box('window-frame-bottom', [3.05, 0.12, 0.12], [-1.35, 1.45, -3.34], trimMat);
box('window-frame-left', [0.12, 1.7, 0.12], [-2.86, 2.25, -3.34], trimMat);
box('window-frame-right', [0.12, 1.7, 0.12], [0.16, 2.25, -3.34], trimMat);
const glass = new THREE.MeshStandardMaterial({ color: '#d7e1df', roughness: 0.28, metalness: 0.05 });
box('window-glass', [2.85, 1.52, 0.035], [-1.35, 2.25, -3.43], glass, false, false);
box('window-mullion', [0.07, 1.55, 0.08], [-1.35, 2.25, -3.28], trimMat);

// Cozy sofa and cushions.
box('sofa-base', [2.65, 0.48, 0.95], [1.35, 0.38, -1.55], pinkMat);
box('sofa-back', [2.65, 1.15, 0.28], [1.35, 0.92, -2.0], pinkMat);
for (const x of [0.55, 1.35, 2.15]) box('sofa-cushion', [0.72, 0.17, 0.72], [x, 0.72, -1.52], creamMat);
for (const x of [0.45, 2.25]) box('sofa-arm', [0.28, 0.72, 0.95], [x, 0.72, -1.55], pinkMat);

// Coffee table, rug, plant pot and stylized leaves (decor, not characters).
box('rug', [3.7, 0.035, 2.4], [0.4, 0.025, 0.65], creamMat, false);
box('coffee-table-top', [1.9, 0.14, 1.0], [0.55, 0.58, 0.55], woodMat);
for (const x of [-0.22, 1.32]) for (const z of [0.2, 0.9]) box('table-leg', [0.09, 0.55, 0.09], [x, 0.28, z], trimMat);
const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.42, 24), pinkMat);
pot.position.set(3.05, 0.25, -2.45); pot.castShadow = true; scene.add(pot);
for (let i = 0; i < 5; i++) {
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), greenMat);
  leaf.scale.set(0.55, 1.8, 0.65);
  leaf.position.set(3.05 + Math.cos(i * 1.25) * 0.2, 0.72 + (i % 2) * 0.12, -2.45 + Math.sin(i * 1.25) * 0.2);
  leaf.rotation.z = Math.cos(i * 1.25) * 0.55;
  scene.add(leaf);
}

const ambient = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), mat('#f2ded9'));
ambient.rotation.x = -Math.PI / 2;
ambient.position.y = -0.24;
ambient.receiveShadow = true;
scene.add(ambient);

function resize() {
  const width = Math.max(1, stage.clientWidth);
  const height = Math.max(1, stage.clientHeight);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}
const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(stage);
resize();

document.querySelector('#reset').addEventListener('click', () => {
  camera.position.set(6.8, 5.3, 8.5);
  controls.target.set(0, 1.25, 0);
  controls.update();
});

renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
});
loading.classList.add('hidden');

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    resize();
    renderer.setAnimationLoop(() => {
      controls.update();
      renderer.render(scene, camera);
    });
  }
});
window.addEventListener('pagehide', () => renderer.setAnimationLoop(null));
window.addEventListener('pageshow', () => { resize(); renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); }); });
