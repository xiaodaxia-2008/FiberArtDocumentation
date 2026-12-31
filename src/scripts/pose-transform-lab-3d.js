import * as THREE from 'three';
import { createViewport, createTriad, applyMat4 } from './three-shared.js';

const DEG = Math.PI / 180;
const fmt = (v, d = 2) => (Math.abs(v) < 1e-9 ? 0 : v).toFixed(d);

function rotZ(r) {
  const c = Math.cos(r), s = Math.sin(r);
  return [[c, -s, 0], [s, c, 0], [0, 0, 1]];
}
function rotY(r) {
  const c = Math.cos(r), s = Math.sin(r);
  return [[c, 0, s], [0, 1, 0], [-s, 0, c]];
}
function rotX(r) {
  const c = Math.cos(r), s = Math.sin(r);
  return [[1, 0, 0], [0, c, -s], [0, s, c]];
}
function mul3(A, B) {
  const R = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      R[i][j] = A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j];
    }
  }
  return R;
}
function makeT(tx, ty, tz, rzDeg, ryDeg, rxDeg) {
  const R = mul3(mul3(rotZ(rzDeg * DEG), rotY(ryDeg * DEG)), rotX(rxDeg * DEG));
  return [
    [R[0][0], R[0][1], R[0][2], tx],
    [R[1][0], R[1][1], R[1][2], ty],
    [R[2][0], R[2][1], R[2][2], tz],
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

function makeMarkerFrame(boxColor, opacity = 1.0) {
  const g = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.18, 0.12),
    new THREE.MeshStandardMaterial({
      color: boxColor,
      roughness: 0.4,
      metalness: 0.15,
      transparent: opacity < 1,
      opacity,
    })
  );
  g.add(box, createTriad(0.55, 0.015, opacity));
  return g;
}

function initLab(root) {
  const state = {
    base: [0.6, 0.0, 0.0, 90, 0, 0],
    delta: [0.8, 0.0, 0.0, 0, 0, 0],
  };

  const viewBox = root.querySelector('[data-tf-canvas]');
  const baseInputs = Array.from(root.querySelectorAll('[data-tf-base]'));
  const deltaInputs = Array.from(root.querySelectorAll('[data-tf-delta]'));
  const leftMatEl = root.querySelector('[data-tf-left-mat]');
  const rightMatEl = root.querySelector('[data-tf-right-mat]');
  const leftPosEl = root.querySelector('[data-tf-left-pos]');
  const rightPosEl = root.querySelector('[data-tf-right-pos]');

  const vp = createViewport(viewBox, {
    camPos: [2.8, -3.0, 2.3],
    target: [0.3, 0.2, 0.1],
    gridSize: 5,
    gridDivisions: 10,
  });

  // World reference axes
  vp.scene.add(createTriad(1.3, 0.011, 0.32));

  const initFrame = makeMarkerFrame(0x94a3b8, 0.42);
  const leftFrame = makeMarkerFrame(0xf59e0b, 0.92);
  const rightFrame = makeMarkerFrame(0x2563eb, 0.92);
  vp.scene.add(initFrame, leftFrame, rightFrame);

  // Dashed displacement connectors
  function makeLine(color) {
    const geom = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(),
      new THREE.Vector3(),
    ]);
    const mat = new THREE.LineDashedMaterial({ color, dashSize: 0.08, gapSize: 0.05 });
    const line = new THREE.Line(geom, mat);
    vp.scene.add(line);
    return line;
  }
  const lineL = makeLine(0xd97706);
  const lineR = makeLine(0x2563eb);

  function updateLine(line, p0, p1) {
    line.geometry.setFromPoints([
      new THREE.Vector3(p0[0], p0[1], p0[2]),
      new THREE.Vector3(p1[0], p1[1], p1[2]),
    ]);
    line.computeLineDistances();
  }

  function renderMatrix(el, M) {
    if (!el) return;
    el.innerHTML = M.flat()
      .map((v, idx) => {
        const isT = idx % 4 === 3 && idx < 12;
        return `<span${isT ? ' class="is-t"' : ''}>${fmt(v, 2)}</span>`;
      })
      .join('');
  }

  function syncInputs() {
    baseInputs.forEach((el, i) => { el.value = String(state.base[i]); });
    deltaInputs.forEach((el, i) => { el.value = String(state.delta[i]); });
  }

  function update() {
    const T = makeT(...state.base);
    const dT = makeT(...state.delta);
    const Tleft = mul4(dT, T);
    const Tright = mul4(T, dT);

    applyMat4(initFrame, T);
    applyMat4(leftFrame, Tleft);
    applyMat4(rightFrame, Tright);

    const p0 = [T[0][3], T[1][3], T[2][3]];
    const pL = [Tleft[0][3], Tleft[1][3], Tleft[2][3]];
    const pR = [Tright[0][3], Tright[1][3], Tright[2][3]];
    updateLine(lineL, p0, pL);
    updateLine(lineR, p0, pR);

    renderMatrix(leftMatEl, Tleft);
    renderMatrix(rightMatEl, Tright);
    if (leftPosEl) leftPosEl.textContent = `(${fmt(pL[0], 2)}, ${fmt(pL[1], 2)}, ${fmt(pL[2], 2)})`;
    if (rightPosEl) rightPosEl.textContent = `(${fmt(pR[0], 2)}, ${fmt(pR[1], 2)}, ${fmt(pR[2], 2)})`;
  }

  baseInputs.forEach((el, idx) => {
    el.addEventListener('input', () => {
      const v = parseFloat(el.value);
      state.base[idx] = Number.isFinite(v) ? v : 0;
      update();
    });
  });
  deltaInputs.forEach((el, idx) => {
    el.addEventListener('input', () => {
      const v = parseFloat(el.value);
      state.delta[idx] = Number.isFinite(v) ? v : 0;
      update();
    });
  });

  root.querySelectorAll('[data-tf-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.getAttribute('data-tf-preset');
      if (p === 'rot90-tx') {
        state.base = [0.0, 0.0, 0.0, 90, 0, 0];
        state.delta = [1.0, 0.0, 0.0, 0, 0, 0];
      } else if (p === 'orbit-spin') {
        state.base = [1.0, 0.0, 0.0, 0, 0, 0];
        state.delta = [0.0, 0.0, 0.0, 90, 0, 0];
      } else if (p === 'tool-feed') {
        state.base = [0.4, 0.3, 0.2, 30, 45, 0];
        state.delta = [0.0, 0.0, 0.8, 0, 0, 0];
      } else if (p === 'compound') {
        state.base = [0.6, -0.3, 0.2, 45, -20, 0];
        state.delta = [0.5, 0.0, 0.3, 30, 0, 0];
      }
      syncInputs();
      update();
    });
  });

  syncInputs();
  update();
}

document.querySelectorAll('[data-fa-tf-lab]').forEach(initLab);
