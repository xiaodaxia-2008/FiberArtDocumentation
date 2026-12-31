import * as THREE from 'three';
import { createViewport, createTriad, applyMat4 } from './three-shared.js';

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;
const fmt = (v, d = 3) => (Math.abs(v) < 1e-9 ? 0 : v).toFixed(d);

function dhMat(theta, d, a, alpha) {
  const ct = Math.cos(theta), st = Math.sin(theta);
  const ca = Math.cos(alpha), sa = Math.sin(alpha);
  return [
    [ct, -st * ca, st * sa, a * ct],
    [st, ct * ca, -ct * sa, a * st],
    [0, sa, ca, d],
    [0, 0, 0, 1],
  ];
}

function mul4(A, B) {
  const M = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      M[i][j] = A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j] + A[i][3] * B[3][j];
    }
  }
  return M;
}

function transMat(x, y, z) {
  return [[1, 0, 0, x], [0, 1, 0, y], [0, 0, 1, z], [0, 0, 0, 1]];
}
function rotZ4(r) {
  const c = Math.cos(r), s = Math.sin(r);
  return [[c, -s, 0, 0], [s, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
}
function rotY4(r) {
  const c = Math.cos(r), s = Math.sin(r);
  return [[c, 0, s, 0], [0, 1, 0, 0], [-s, 0, c, 0], [0, 0, 0, 1]];
}
function rotX4(r) {
  const c = Math.cos(r), s = Math.sin(r);
  return [[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1]];
}

function matToZYXDeg(M) {
  const sy = Math.max(-1, Math.min(1, -M[2][0]));
  const b = Math.asin(sy);
  let a, c;
  if (Math.abs(sy) < 1 - 1e-6) {
    a = Math.atan2(M[1][0], M[0][0]);
    c = Math.atan2(M[2][1], M[2][2]);
  } else {
    a = Math.atan2(-M[0][1], M[1][1]);
    c = 0;
  }
  return [a * RAD, b * RAD, c * RAD];
}

function renderMatrix4(el, M) {
  if (!el) return;
  el.innerHTML = M.flat()
    .map((v, idx) => {
      const isT = idx % 4 === 3 && idx < 12;
      return `<span${isT ? ' class="is-t"' : ''}>${fmt(v, 3)}</span>`;
    })
    .join('');
}

// Helper: cylinder connecting point A to point B in local space
function makeLinkCylinder(pA, pB, rTop, rBot, mat) {
  const a = new THREE.Vector3(...pA);
  const b = new THREE.Vector3(...pB);
  const diff = b.clone().sub(a);
  const len = diff.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, 18), mat);
  mesh.position.copy(a).addScaledVector(diff, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize());
  return mesh;
}

/* ==========================================================================
 * 1. 6-Axis Serial Robot (Standard DH, Orthogonal Spherical Wrist)
 * ========================================================================== */
function initSixAxis(root) {
  // Standard DH parameters (meters)
  const DH = [
    { d: 0.45, a: 0.15, alpha: -Math.PI / 2, offset: 0 },
    { d: 0.0, a: 0.72, alpha: 0, offset: -Math.PI / 2 },
    { d: 0.0, a: 0.12, alpha: -Math.PI / 2, offset: 0 },
    { d: 0.68, a: 0.0, alpha: Math.PI / 2, offset: 0 },
    { d: 0.0, a: 0.0, alpha: -Math.PI / 2, offset: 0 },
    { d: 0.22, a: 0.0, alpha: 0, offset: 0 },
  ];

  const qDeg = [20, 15, -25, 0, 45, 0];
  const viewBox = root.querySelector('[data-fk6-canvas]');
  const matEl = root.querySelector('[data-fk6-mat]');
  const posEl = root.querySelector('[data-fk6-pos]');
  const abcEl = root.querySelector('[data-fk6-abc]');
  const sliders = Array.from(root.querySelectorAll('[data-fk6-q]'));
  const valLabels = Array.from(root.querySelectorAll('[data-fk6-qval]'));

  const vp = createViewport(viewBox, {
    camPos: [2.3, -2.5, 1.85],
    target: [0.35, 0, 0.85],
    gridSize: 4,
    gridDivisions: 8,
  });

  vp.scene.add(createTriad(0.45, 0.012, 0.5));

  const matBase = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.35 });
  const matArm = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.25 });
  const matArm2 = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35, metalness: 0.2 });
  const matJoint = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.45 });
  const matWrist = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.3 });
  const matFlange = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.35 });

  // Static pedestal on floor
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.16, 24), matBase);
  pedestal.rotation.x = Math.PI / 2;
  pedestal.position.z = 0.08;
  vp.scene.add(pedestal);

  // Frame groups attached directly via cumulative T_{0,i}
  const f1 = new THREE.Group();
  const f2 = new THREE.Group();
  const f3 = new THREE.Group();
  const f4 = new THREE.Group();
  const f5 = new THREE.Group();
  const f6 = new THREE.Group();
  vp.scene.add(f1, f2, f3, f4, f5, f6);

  // In frame 1 (origin at shoulder [a1, 0, d1] in frame 0 rotated by theta1):
  // Draw column down to base and shoulder drum along Z1
  f1.add(makeLinkCylinder([-0.15, 0.3, 0], [-0.15, 0, 0], 0.11, 0.13, matBase));
  f1.add(makeLinkCylinder([-0.15, 0, 0], [0, 0, 0], 0.1, 0.1, matArm));
  const j2Drum = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 20), matJoint);
  j2Drum.rotation.x = Math.PI / 2;
  f1.add(j2Drum);

  // In frame 2 (origin at elbow, -a2 along X2 goes back to J2):
  f2.add(makeLinkCylinder([-0.72, 0, 0], [0, 0, 0], 0.075, 0.095, matArm));
  const j3Drum = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.2, 20), matJoint);
  j3Drum.rotation.x = Math.PI / 2;
  f2.add(j3Drum);

  // In frame 3 (origin shifted by a3 along X3, Z3 points along forearm toward wrist center):
  f3.add(makeLinkCylinder([-0.12, 0, 0], [0, 0, 0], 0.08, 0.08, matArm2));
  f3.add(makeLinkCylinder([0, 0, 0], [0, 0, 0.68], 0.058, 0.075, matArm2));
  const j4Ring = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.1, 20), matWrist);
  j4Ring.rotation.x = Math.PI / 2;
  j4Ring.position.z = 0.34;
  f3.add(j4Ring);

  // Frame 4 & 5: Spherical wrist center! Highlight translucent sphere + J5 drum
  const wristSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 20, 20),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.22,
      roughness: 0.3,
    })
  );
  f4.add(wristSphere);
  const j5Drum = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.15, 20), matWrist);
  j5Drum.rotation.x = Math.PI / 2;
  f4.add(j5Drum);

  // Frame 6: Wrist center (-d6 along Z6) to flange & TCP
  f6.add(makeLinkCylinder([0, 0, -0.22], [0, 0, -0.05], 0.045, 0.055, matWrist));
  const flangePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.03, 20), matJoint);
  flangePlate.rotation.x = Math.PI / 2;
  flangePlate.position.z = -0.035;
  const tcpTip = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.05, 16), matFlange);
  tcpTip.rotation.x = Math.PI / 2;
  tcpTip.position.z = -0.005;
  f6.add(flangePlate, tcpTip, createTriad(0.32, 0.011, 1.0));

  function update() {
    const T01 = dhMat((qDeg[0] * DEG) + DH[0].offset, DH[0].d, DH[0].a, DH[0].alpha);
    const T12 = dhMat((qDeg[1] * DEG) + DH[1].offset, DH[1].d, DH[1].a, DH[1].alpha);
    const T23 = dhMat((qDeg[2] * DEG) + DH[2].offset, DH[2].d, DH[2].a, DH[2].alpha);
    const T34 = dhMat((qDeg[3] * DEG) + DH[3].offset, DH[3].d, DH[3].a, DH[3].alpha);
    const T45 = dhMat((qDeg[4] * DEG) + DH[4].offset, DH[4].d, DH[4].a, DH[4].alpha);
    const T56 = dhMat((qDeg[5] * DEG) + DH[5].offset, DH[5].d, DH[5].a, DH[5].alpha);

    const T02 = mul4(T01, T12);
    const T03 = mul4(T02, T23);
    const T04 = mul4(T03, T34);
    const T05 = mul4(T04, T45);
    const T06 = mul4(T05, T56);

    applyMat4(f1, T01);
    applyMat4(f2, T02);
    applyMat4(f3, T03);
    applyMat4(f4, T04);
    applyMat4(f5, T05);
    applyMat4(f6, T06);

    renderMatrix4(matEl, T06);
    if (posEl) posEl.textContent = `(${fmt(T06[0][3], 3)}, ${fmt(T06[1][3], 3)}, ${fmt(T06[2][3], 3)}) m`;
    if (abcEl) {
      const [A, B, C] = matToZYXDeg(T06);
      abcEl.textContent = `A ${fmt(A, 1)}°, B ${fmt(B, 1)}°, C ${fmt(C, 1)}°`;
    }
  }

  function syncUI() {
    sliders.forEach((s, i) => {
      s.value = String(qDeg[i]);
      if (valLabels[i]) valLabels[i].textContent = `${qDeg[i]}°`;
    });
  }

  sliders.forEach((s, idx) => {
    s.addEventListener('input', () => {
      qDeg[idx] = parseFloat(s.value) || 0;
      if (valLabels[idx]) valLabels[idx].textContent = `${qDeg[idx]}°`;
      update();
    });
  });

  root.querySelectorAll('[data-fk6-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.getAttribute('data-fk6-preset');
      const map = {
        zero: [0, 0, 0, 0, 0, 0],
        work: [20, 15, -25, 0, 45, 0],
        reach: [-35, 42, -55, 40, 35, -30],
        singular: [15, 20, -20, 30, 0, -30],
      };
      if (map[p]) {
        map[p].forEach((v, i) => { qDeg[i] = v; });
        syncUI();
        update();
      }
    });
  });

  syncUI();
  update();
}

/* ==========================================================================
 * 2. 6-DOF Gantry Machine (XYZ + C-B-A Rotary Head + TCP Offset)
 * ========================================================================== */
function initGantry(root) {
  const state = {
    x: 0.25,
    y: 0.15,
    z: 0.85,
    c: 20,
    b: 30,
    a: -15,
    ptcp: 0.28, // tool length along head -Z
  };

  const viewBox = root.querySelector('[data-fkg-canvas]');
  const matEl = root.querySelector('[data-fkg-mat]');
  const posEl = root.querySelector('[data-fkg-pos]');
  const sliders = Array.from(root.querySelectorAll('[data-fkg-q]'));
  const valLabels = Array.from(root.querySelectorAll('[data-fkg-qval]'));
  const tcpCheck = root.querySelector('[data-fkg-tcp]');

  const vp = createViewport(viewBox, {
    camPos: [2.7, -2.9, 2.2],
    target: [0, 0, 0.75],
    gridSize: 4.5,
    gridDivisions: 9,
  });

  vp.scene.add(createTriad(0.45, 0.012, 0.45));

  const matRail = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.5 });
  const matFrame = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45, metalness: 0.3 });
  const matBeam = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.25 });
  const matRam = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35, metalness: 0.25 });
  const matHead = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.3 });
  const matTip = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.35 });

  // Static twin X-rails along X (-1.3..1.3) at Y = ±1.1
  [-1.1, 1.1].forEach((yPos) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 0.12), matRail);
    rail.position.set(0, yPos, 0.06);
    vp.scene.add(rail);
  });

  // Moving X-bridge (columns + Y crossbeam)
  const bridgeGroup = new THREE.Group();
  [-1.1, 1.1].forEach((yPos) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 1.75), matFrame);
    col.position.set(0, yPos, 0.99);
    bridgeGroup.add(col);
  });
  const crossbeam = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.38, 0.2), matBeam);
  crossbeam.position.set(0, 0, 1.82);
  bridgeGroup.add(crossbeam);
  vp.scene.add(bridgeGroup);

  // Moving Y-saddle on crossbeam
  const saddleGroup = new THREE.Group();
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), matRam);
  saddle.position.set(0, 0, 1.82);
  saddleGroup.add(saddle);
  bridgeGroup.add(saddleGroup);

  // Moving Z-ram
  const ramGroup = new THREE.Group();
  const ramShaft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.05), matRam);
  ramShaft.position.set(0, 0, 0.56);
  ramGroup.add(ramShaft);
  saddleGroup.add(ramGroup);

  // C-axis rotary drum (rotates around Z)
  const cGroup = new THREE.Group();
  const cDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 22), matHead);
  cDrum.rotation.x = Math.PI / 2;
  cDrum.position.z = 0.06;
  // U-shaped B-axis fork arms
  [-0.085, 0.085].forEach((yArm) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 0.14), matHead);
    arm.position.set(0, yArm, -0.05);
    cGroup.add(arm);
  });
  cGroup.add(cDrum);
  ramGroup.add(cGroup);

  // B-axis pivot (rotates around Y at wrist center z=0 in ramGroup)
  const bGroup = new THREE.Group();
  const bPivot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.21, 20), matRail);
  bGroup.add(bPivot);
  cGroup.add(bGroup);

  // A-axis spindle / AFP head (rotates around X or tool axis) + TCP triad
  const aGroup = new THREE.Group();
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.24, 18), matHead);
  spindle.rotation.x = Math.PI / 2;
  spindle.position.z = -0.14;
  const tcpMarker = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 16), matTip);
  const tcpTriad = createTriad(0.28, 0.01, 1.0);
  aGroup.add(spindle, tcpMarker, tcpTriad);
  bGroup.add(aGroup);

  function update() {
    bridgeGroup.position.x = state.x;
    saddleGroup.position.y = state.y;
    ramGroup.position.z = state.z;

    cGroup.rotation.z = state.c * DEG;
    bGroup.rotation.y = state.b * DEG;
    aGroup.rotation.x = state.a * DEG;

    const L = tcpCheck && !tcpCheck.checked ? 0 : state.ptcp;
    spindle.visible = L > 0;
    tcpMarker.position.z = -L;
    tcpTriad.position.z = -L;

    // Exact 4x4 forward kinematics: Trans(x,y,z) * Rz(c) * Ry(b) * Rx(a) * Trans(0,0,-L)
    const Tpos = transMat(state.x, state.y, state.z);
    const Rrot = mul4(mul4(rotZ4(state.c * DEG), rotY4(state.b * DEG)), rotX4(state.a * DEG));
    const Ttcp = mul4(mul4(Tpos, Rrot), transMat(0, 0, -L));

    renderMatrix4(matEl, Ttcp);
    if (posEl) posEl.textContent = `(${fmt(Ttcp[0][3], 3)}, ${fmt(Ttcp[1][3], 3)}, ${fmt(Ttcp[2][3], 3)}) m`;
  }

  const keys = ['x', 'y', 'z', 'c', 'b', 'a'];
  const units = [' m', ' m', ' m', '°', '°', '°'];

  function syncUI() {
    sliders.forEach((s, i) => {
      s.value = String(state[keys[i]]);
      if (valLabels[i]) valLabels[i].textContent = `${state[keys[i]]}${units[i]}`;
    });
  }

  sliders.forEach((s, idx) => {
    s.addEventListener('input', () => {
      state[keys[idx]] = parseFloat(s.value) || 0;
      if (valLabels[idx]) valLabels[idx].textContent = `${state[keys[idx]]}${units[idx]}`;
      update();
    });
  });
  if (tcpCheck) tcpCheck.addEventListener('change', update);

  root.querySelectorAll('[data-fkg-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.getAttribute('data-fkg-preset');
      const map = {
        zero: [0, 0, 0.9, 0, 0, 0],
        tilt: [0.25, 0.15, 0.85, 20, 30, -15],
        swing: [0, 0, 0.85, 0, 45, 0],
        corner: [-0.6, 0.55, 0.65, -45, 35, 25],
      };
      if (map[p]) {
        map[p].forEach((v, i) => { state[keys[i]] = v; });
        syncUI();
        update();
      }
    });
  });

  syncUI();
  update();
}

document.querySelectorAll('[data-fa-fk-6axis]').forEach(initSixAxis);
document.querySelectorAll('[data-fa-fk-gantry]').forEach(initGantry);
