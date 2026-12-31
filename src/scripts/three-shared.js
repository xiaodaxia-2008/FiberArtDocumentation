import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function isDarkTheme() {
  return document.documentElement.getAttribute('data-theme') === 'dark';
}

/**
 * Create a Three.js Z-up robotics viewport mounted inside `container`.
 */
export function createViewport(container, {
  camPos = [2.2, -2.4, 1.8],
  target = [0, 0, 0],
  gridSize = 4,
  gridDivisions = 8,
} = {}) {
  const scene = new THREE.Scene();

  const width = Math.max(260, container.clientWidth || 360);
  const height = Math.max(240, container.clientHeight || 280);

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.05, 50);
  camera.up.set(0, 0, 1);
  camera.position.set(...camPos);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = false;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.set(...target);
  controls.update();

  // Lighting
  const hemi = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.95);
  hemi.position.set(0, 0, 5);
  scene.add(hemi);

  const dir1 = new THREE.DirectionalLight(0xffffff, 0.85);
  dir1.position.set(3, -3, 5);
  scene.add(dir1);

  const dir2 = new THREE.DirectionalLight(0x93c5fd, 0.35);
  dir2.position.set(-4, 3, 2);
  scene.add(dir2);

  // XY floor grid (Z = 0)
  let grid = null;
  function rebuildTheme() {
    const dark = isDarkTheme();
    scene.background = new THREE.Color(dark ? 0x0b1220 : 0xf8fafc);
    if (grid) scene.remove(grid);
    grid = new THREE.GridHelper(
      gridSize,
      gridDivisions,
      dark ? 0x334155 : 0x94a3b8,
      dark ? 0x1e293b : 0xe2e8f0
    );
    grid.rotation.x = Math.PI / 2;
    scene.add(grid);
  }
  rebuildTheme();

  // Resize observer
  const ro = new ResizeObserver(() => {
    const w = Math.max(240, container.clientWidth);
    const h = Math.max(220, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
  ro.observe(container);

  // Theme observer
  const mo = new MutationObserver(() => rebuildTheme());
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // Render loop
  let rafId = 0;
  function animate() {
    rafId = requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  return { scene, camera, renderer, controls, stop: () => cancelAnimationFrame(rafId) };
}

/**
 * Create a clean 3D RGB coordinate triad (X=Red, Y=Green, Z=Blue) built from cylinders & cones.
 */
export function createTriad(length = 0.6, radius = 0.016, opacity = 1.0) {
  const group = new THREE.Group();
  const shaftLen = length * 0.78;
  const headLen = length * 0.22;
  const headRad = radius * 2.4;

  const defs = [
    { dir: [1, 0, 0], color: 0xdc2626, rot: [0, 0, -Math.PI / 2] },
    { dir: [0, 1, 0], color: 0x16a34a, rot: [0, 0, 0] },
    { dir: [0, 0, 1], color: 0x2563eb, rot: [Math.PI / 2, 0, 0] },
  ];

  defs.forEach(({ dir, color, rot }) => {
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.4,
      metalness: 0.1,
      transparent: opacity < 1,
      opacity,
    });
    const axis = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, shaftLen, 12),
      mat
    );
    shaft.position.y = shaftLen / 2;
    const head = new THREE.Mesh(
      new THREE.ConeGeometry(headRad, headLen, 14),
      mat
    );
    head.position.y = shaftLen + headLen / 2;
    axis.add(shaft, head);
    axis.rotation.set(...rot);
    group.add(axis);
  });

  const origin = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.9, 14, 14),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.35,
      transparent: opacity < 1,
      opacity,
    })
  );
  group.add(origin);
  return group;
}

/**
 * Apply a 4x4 row-major JS array matrix to a Three.js Object3D.
 */
export function applyMat4(obj, M) {
  obj.matrixAutoUpdate = false;
  obj.matrix.set(
    M[0][0], M[0][1], M[0][2], M[0][3],
    M[1][0], M[1][1], M[1][2], M[1][3],
    M[2][0], M[2][1], M[2][2], M[2][3],
    0, 0, 0, 1
  );
  obj.matrixWorldNeedsUpdate = true;
}
