import * as THREE from 'three';
import { createViewport, createTriad } from './three-shared.js';

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;
const EPS = 1e-6;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const fmt = (v, d = 2) => {
  const n = Math.abs(v) < 1e-9 ? 0 : v;
  return Number(n.toFixed(d)).toString();
};
const fmtFixed = (v, d = 4) => (Math.abs(v) < 1e-9 ? 0 : v).toFixed(d);

function rotAxis(axis, rad) {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  if (axis === 'X') return [[1, 0, 0], [0, c, -s], [0, s, c]];
  if (axis === 'Y') return [[c, 0, s], [0, 1, 0], [-s, 0, c]];
  return [[c, -s, 0], [s, c, 0], [0, 0, 1]];
}

function matMul(A, B) {
  const R = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      R[i][j] = A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j];
    }
  }
  return R;
}

function normalizeQuat(q) {
  const len = Math.hypot(q.x, q.y, q.z, q.w);
  if (len < 1e-12) return { x: 0, y: 0, z: 0, w: 1 };
  const s = q.w < 0 ? -1 / len : 1 / len;
  return { x: q.x * s, y: q.y * s, z: q.z * s, w: q.w * s };
}

function quatToMat(q) {
  const { x, y, z, w } = normalizeQuat(q);
  return [
    [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
    [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
    [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
  ];
}

function matToQuat(R) {
  const t = R[0][0] + R[1][1] + R[2][2];
  let x, y, z, w;
  if (t > 0) {
    const s = 0.5 / Math.sqrt(t + 1);
    w = 0.25 / s;
    x = (R[2][1] - R[1][2]) * s;
    y = (R[0][2] - R[2][0]) * s;
    z = (R[1][0] - R[0][1]) * s;
  } else if (R[0][0] > R[1][1] && R[0][0] > R[2][2]) {
    const s = 2 * Math.sqrt(1 + R[0][0] - R[1][1] - R[2][2]);
    w = (R[2][1] - R[1][2]) / s;
    x = 0.25 * s;
    y = (R[0][1] + R[1][0]) / s;
    z = (R[0][2] + R[2][0]) / s;
  } else if (R[1][1] > R[2][2]) {
    const s = 2 * Math.sqrt(1 + R[1][1] - R[0][0] - R[2][2]);
    w = (R[0][2] - R[2][0]) / s;
    x = (R[0][1] + R[1][0]) / s;
    y = 0.25 * s;
    z = (R[1][2] + R[2][1]) / s;
  } else {
    const s = 2 * Math.sqrt(1 + R[2][2] - R[0][0] - R[1][1]);
    w = (R[1][0] - R[0][1]) / s;
    x = (R[0][2] + R[2][0]) / s;
    y = (R[1][2] + R[2][1]) / s;
    z = 0.25 * s;
  }
  return normalizeQuat({ x, y, z, w });
}

function quatToAxisAngleDeg(q) {
  const nq = normalizeQuat(q);
  const sinHalf = Math.hypot(nq.x, nq.y, nq.z);
  if (sinHalf < 1e-10) return [0, 0, 0];
  const angle = 2 * Math.atan2(sinHalf, nq.w) * RAD;
  return [(nq.x / sinHalf) * angle, (nq.y / sinHalf) * angle, (nq.z / sinHalf) * angle];
}

function axisAngleDegToQuat(ox, oy, oz) {
  const angleDeg = Math.hypot(ox, oy, oz);
  if (angleDeg < 1e-10) return { x: 0, y: 0, z: 0, w: 1 };
  const half = (angleDeg * DEG) / 2;
  const s = Math.sin(half) / angleDeg;
  return normalizeQuat({ x: ox * s, y: oy * s, z: oz * s, w: Math.cos(half) });
}

function eulerToMat(seq, degs, mode) {
  const [a1, a2, a3] = seq.split('');
  const [t1, t2, t3] = degs.map((d) => d * DEG);
  if (mode === 'extrinsic') {
    return matMul(matMul(rotAxis(a3, t3), rotAxis(a2, t2)), rotAxis(a1, t1));
  }
  return matMul(matMul(rotAxis(a1, t1), rotAxis(a2, t2)), rotAxis(a3, t3));
}

function matToIntrinsicEuler(R, seq) {
  let a = 0, b = 0, c = 0, singular = false;
  switch (seq) {
    case 'ZYX': {
      const sy = clamp(-R[2][0], -1, 1);
      b = Math.asin(sy);
      if (Math.abs(sy) < 1 - EPS) {
        a = Math.atan2(R[1][0], R[0][0]);
        c = Math.atan2(R[2][1], R[2][2]);
      } else {
        singular = true;
        a = Math.atan2(-R[0][1], R[1][1]);
        c = 0;
      }
      break;
    }
    case 'XYZ': {
      const sy = clamp(R[0][2], -1, 1);
      b = Math.asin(sy);
      if (Math.abs(sy) < 1 - EPS) {
        a = Math.atan2(-R[1][2], R[2][2]);
        c = Math.atan2(-R[0][1], R[0][0]);
      } else {
        singular = true;
        a = Math.atan2(R[2][1], R[1][1]);
        c = 0;
      }
      break;
    }
    case 'XZY': {
      const sz = clamp(-R[0][1], -1, 1);
      b = Math.asin(sz);
      if (Math.abs(sz) < 1 - EPS) {
        a = Math.atan2(R[2][1], R[1][1]);
        c = Math.atan2(R[0][2], R[0][0]);
      } else {
        singular = true;
        a = Math.atan2(-R[1][2], R[2][2]);
        c = 0;
      }
      break;
    }
    case 'YXZ': {
      const sx = clamp(-R[1][2], -1, 1);
      b = Math.asin(sx);
      if (Math.abs(sx) < 1 - EPS) {
        a = Math.atan2(R[0][2], R[2][2]);
        c = Math.atan2(R[1][0], R[1][1]);
      } else {
        singular = true;
        a = Math.atan2(-R[2][0], R[0][0]);
        c = 0;
      }
      break;
    }
    case 'YZX': {
      const sz = clamp(R[1][0], -1, 1);
      b = Math.asin(sz);
      if (Math.abs(sz) < 1 - EPS) {
        a = Math.atan2(-R[2][0], R[0][0]);
        c = Math.atan2(-R[1][2], R[1][1]);
      } else {
        singular = true;
        a = Math.atan2(R[0][2], R[2][2]);
        c = 0;
      }
      break;
    }
    case 'ZXY': {
      const sx = clamp(R[2][1], -1, 1);
      b = Math.asin(sx);
      if (Math.abs(sx) < 1 - EPS) {
        a = Math.atan2(-R[0][1], R[1][1]);
        c = Math.atan2(-R[2][0], R[2][2]);
      } else {
        singular = true;
        a = Math.atan2(R[1][0], R[0][0]);
        c = 0;
      }
      break;
    }
    case 'ZYZ': {
      const cy = clamp(R[2][2], -1, 1);
      b = Math.acos(cy);
      if (Math.sin(b) > 1e-4) {
        a = Math.atan2(R[1][2], R[0][2]);
        c = Math.atan2(R[2][1], -R[2][0]);
      } else {
        singular = true;
        a = 0;
        c = cy > 0 ? Math.atan2(R[1][0], R[0][0]) : Math.atan2(-R[1][0], -R[0][0]);
      }
      break;
    }
  }
  return { angles: [a * RAD, b * RAD, c * RAD], singular };
}

function matToEuler(R, seq, mode) {
  if (mode === 'extrinsic') {
    const rev = seq.split('').reverse().join('');
    const res = matToIntrinsicEuler(R, rev);
    return { angles: [res.angles[2], res.angles[1], res.angles[0]], singular: res.singular };
  }
  return matToIntrinsicEuler(R, seq);
}

const FORMATS = {
  kuka: {
    desc: '先绕自身 Z 转 A，再绕新 Y 转 B，最后绕新 X 转 C。',
    fields: ['A (Z°)', 'B (Y′°)', 'C (X″°)'],
    toQuat: (v) => matToQuat(eulerToMat('ZYX', v, 'intrinsic')),
    fromQuat: (q) => matToEuler(quatToMat(q), 'ZYX', 'intrinsic'),
  },
  fanuc: {
    desc: '始终绕固定轴：先绕 X 转 W，再绕 Y 转 P，最后绕 Z 转 R。与 KUKA ABC 数学等价、分量顺序相反。',
    fields: ['W (X°)', 'P (Y°)', 'R (Z°)'],
    toQuat: (v) => matToQuat(eulerToMat('XYZ', v, 'extrinsic')),
    fromQuat: (q) => matToEuler(quatToMat(q), 'XYZ', 'extrinsic'),
  },
  mitsubishi: {
    desc: '始终绕固定轴 X → Y → Z。注意与 KUKA ABC 同名但首尾两轴互换。',
    fields: ['A (X°)', 'B (Y°)', 'C (Z°)'],
    toQuat: (v) => matToQuat(eulerToMat('XYZ', v, 'extrinsic')),
    fromQuat: (q) => matToEuler(quatToMat(q), 'XYZ', 'extrinsic'),
  },
  kawasaki: {
    desc: '先绕自身 Z 转 O，再绕新 Y 转 A，最后绕新 Z 转 T（ZYZ 欧拉角）。',
    fields: ['O (Z°)', 'A (Y′°)', 'T (Z″°)'],
    toQuat: (v) => matToQuat(eulerToMat('ZYZ', v, 'intrinsic')),
    fromQuat: (q) => matToEuler(quatToMat(q), 'ZYZ', 'intrinsic'),
  },
  ur: {
    desc: '向量方向为旋转轴，向量模长为旋转角（此处按 FiberArt 习惯以度显示）。',
    fields: ['OX (°)', 'OY (°)', 'OZ (°)'],
    toQuat: (v) => axisAngleDegToQuat(v[0], v[1], v[2]),
    fromQuat: (q) => ({ angles: quatToAxisAngleDeg(q), singular: false }),
  },
  quat: {
    desc: 'FiberArt 内部与剪贴板 JSON 顺序为 [i, j, k, w]；无万向节锁，输入后自动归一化。',
    fields: ['I', 'J', 'K', 'W'],
    toQuat: (v) => normalizeQuat({ x: v[0], y: v[1], z: v[2], w: v[3] }),
    fromQuat: (q) => {
      const nq = normalizeQuat(q);
      return { angles: [nq.x, nq.y, nq.z, nq.w], singular: false };
    },
  },
  euler: {
    desc: '自由切换内旋 / 外旋及常用轴序，观察与其他格式的等价关系。',
    fields: ['θ₁ (°)', 'θ₂ (°)', 'θ₃ (°)'],
  },
};

function initWidget(root) {
  const state = {
    t: [0.35, -0.15, 0.42],
    q: { x: 0, y: 0, z: 0, w: 1 },
    activeFmt: 'kuka',
    eulerMode: 'intrinsic',
    eulerSeq: 'XYZ',
  };

  const viewBox = root.querySelector('[data-pose-canvas]');
  const fmtSelect = root.querySelector('[data-pose-format]');
  const fmtDesc = root.querySelector('[data-pose-desc]');
  const eulerOpts = root.querySelector('[data-euler-opts]');
  const eulerModeSel = root.querySelector('[data-euler-mode]');
  const eulerSeqSel = root.querySelector('[data-euler-seq]');
  const inputsBox = root.querySelector('[data-pose-inputs]');
  const lockBadge = root.querySelector('[data-gimbal-badge]');
  const matrixBox = root.querySelector('[data-pose-matrix]');
  const jsonOut = root.querySelector('[data-pose-json]');
  const copyBtn = root.querySelector('[data-pose-copy]');
  const abbOut = root.querySelector('[data-pose-abb]');
  const tableBody = root.querySelector('[data-pose-compare-body]');
  const tInputs = Array.from(root.querySelectorAll('[data-pose-t]'));

  // Three.js viewport
  const vp = createViewport(viewBox, {
    camPos: [1.9, -2.1, 1.5],
    target: [0, 0, 0],
    gridSize: 3,
    gridDivisions: 6,
  });

  // Reference world triad (semi-transparent)
  vp.scene.add(createTriad(1.05, 0.011, 0.35));

  // Rotated rigid body (flange block + tool pointer + body triad)
  const bodyGroup = new THREE.Group();
  const block = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.38, 0.24),
    new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      roughness: 0.35,
      metalness: 0.2,
      transparent: true,
      opacity: 0.78,
    })
  );
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.24, 18),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.25 })
  );
  nose.rotation.x = Math.PI / 2;
  nose.position.z = 0.24;
  bodyGroup.add(block, nose, createTriad(0.95, 0.02, 1.0));
  vp.scene.add(bodyGroup);

  function getActiveValues() {
    const R = quatToMat(state.q);
    if (state.activeFmt === 'euler') {
      return matToEuler(R, state.eulerSeq, state.eulerMode);
    }
    return FORMATS[state.activeFmt].fromQuat(state.q);
  }

  function rebuildInputs() {
    const f = FORMATS[state.activeFmt];
    if (fmtDesc) fmtDesc.textContent = f.desc;
    if (eulerOpts) eulerOpts.hidden = state.activeFmt !== 'euler';

    const vals = getActiveValues().angles;
    const isQuat = state.activeFmt === 'quat';
    inputsBox.innerHTML = '';
    f.fields.forEach((lbl, idx) => {
      const wrap = document.createElement('label');
      wrap.className = 'fa-pose-field';
      const title = document.createElement('span');
      title.textContent = lbl;
      const row = document.createElement('div');
      row.className = 'fa-pose-field-row';

      const num = document.createElement('input');
      num.type = 'number';
      num.step = isQuat ? '0.01' : '1';
      num.value = isQuat ? fmtFixed(vals[idx], 4) : fmt(vals[idx], 2);

      const slider = document.createElement('input');
      slider.type = 'range';
      slider.min = isQuat ? '-1' : '-180';
      slider.max = isQuat ? '1' : '180';
      slider.step = isQuat ? '0.01' : '1';
      slider.value = String(clamp(vals[idx], isQuat ? -1 : -180, isQuat ? 1 : 180));

      const onChange = (src) => {
        const allNums = Array.from(inputsBox.querySelectorAll('input[type="number"]'));
        const vec = allNums.map((el, i) => {
          const v = i === idx ? parseFloat(src.value) : parseFloat(el.value);
          return Number.isFinite(v) ? v : 0;
        });
        if (src === slider) num.value = isQuat ? fmtFixed(vec[idx], 4) : fmt(vec[idx], 2);
        else slider.value = String(clamp(vec[idx], isQuat ? -1 : -180, isQuat ? 1 : 180));

        state.q =
          state.activeFmt === 'euler'
            ? matToQuat(eulerToMat(state.eulerSeq, vec, state.eulerMode))
            : FORMATS[state.activeFmt].toQuat(vec);
        renderOutputs();
      };

      num.addEventListener('input', () => onChange(num));
      slider.addEventListener('input', () => onChange(slider));

      row.appendChild(slider);
      row.appendChild(num);
      wrap.appendChild(title);
      wrap.appendChild(row);
      inputsBox.appendChild(wrap);
    });
  }

  function syncActiveInputValues() {
    const vals = getActiveValues().angles;
    const isQuat = state.activeFmt === 'quat';
    const nums = inputsBox.querySelectorAll('input[type="number"]');
    const sliders = inputsBox.querySelectorAll('input[type="range"]');
    vals.forEach((v, idx) => {
      if (nums[idx]) nums[idx].value = isQuat ? fmtFixed(v, 4) : fmt(v, 2);
      if (sliders[idx]) sliders[idx].value = String(clamp(v, isQuat ? -1 : -180, isQuat ? 1 : 180));
    });
  }

  function renderOutputs() {
    const nq = normalizeQuat(state.q);
    const R = quatToMat(nq);

    bodyGroup.quaternion.set(nq.x, nq.y, nq.z, nq.w);

    if (matrixBox) {
      matrixBox.innerHTML = R.flat()
        .map((v) => `<span>${fmtFixed(v, 3)}</span>`)
        .join('');
    }

    const jsonArr = [
      Number(state.t[0].toFixed(4)),
      Number(state.t[1].toFixed(4)),
      Number(state.t[2].toFixed(4)),
      Number(nq.x.toFixed(6)),
      Number(nq.y.toFixed(6)),
      Number(nq.z.toFixed(6)),
      Number(nq.w.toFixed(6)),
    ];
    if (jsonOut) jsonOut.textContent = JSON.stringify(jsonArr);
    if (abbOut) {
      abbOut.textContent = `[${fmtFixed(nq.w, 4)}, ${fmtFixed(nq.x, 4)}, ${fmtFixed(nq.y, 4)}, ${fmtFixed(nq.z, 4)}]`;
    }

    const activeRes = getActiveValues();
    if (lockBadge) lockBadge.hidden = !activeRes.singular;

    if (tableBody) {
      const kuka = FORMATS.kuka.fromQuat(nq);
      const fanuc = FORMATS.fanuc.fromQuat(nq);
      const mitsu = FORMATS.mitsubishi.fromQuat(nq);
      const kawa = FORMATS.kawasaki.fromQuat(nq);
      const ur = FORMATS.ur.fromQuat(nq);
      const rows = [
        ['KUKA ABC', '内旋 Z-Y′-X″', `A ${fmt(kuka.angles[0], 2)}°, B ${fmt(kuka.angles[1], 2)}°, C ${fmt(kuka.angles[2], 2)}°`],
        ['FANUC WPR', '外旋 X-Y-Z', `W ${fmt(fanuc.angles[0], 2)}°, P ${fmt(fanuc.angles[1], 2)}°, R ${fmt(fanuc.angles[2], 2)}°`],
        ['Mitsubishi ABC', '外旋 X-Y-Z', `A ${fmt(mitsu.angles[0], 2)}°, B ${fmt(mitsu.angles[1], 2)}°, C ${fmt(mitsu.angles[2], 2)}°`],
        ['Kawasaki OAT', '内旋 Z-Y′-Z″', `O ${fmt(kawa.angles[0], 2)}°, A ${fmt(kawa.angles[1], 2)}°, T ${fmt(kawa.angles[2], 2)}°`],
        ['UR 轴角', '旋转向量 (°)', `OX ${fmt(ur.angles[0], 2)}°, OY ${fmt(ur.angles[1], 2)}°, OZ ${fmt(ur.angles[2], 2)}°`],
        ['四元数', '[I, J, K, W]', `${fmtFixed(nq.x, 4)}, ${fmtFixed(nq.y, 4)}, ${fmtFixed(nq.z, 4)}, ${fmtFixed(nq.w, 4)}`],
      ];
      tableBody.innerHTML = rows
        .map(([name, conv, val]) => `<tr><td><strong>${name}</strong></td><td>${conv}</td><td><code>${val}</code></td></tr>`)
        .join('');
    }
  }

  fmtSelect.addEventListener('change', () => {
    state.activeFmt = fmtSelect.value;
    rebuildInputs();
    renderOutputs();
  });
  if (eulerModeSel) {
    eulerModeSel.addEventListener('change', () => {
      state.eulerMode = eulerModeSel.value;
      rebuildInputs();
      renderOutputs();
    });
  }
  if (eulerSeqSel) {
    eulerSeqSel.addEventListener('change', () => {
      state.eulerSeq = eulerSeqSel.value;
      rebuildInputs();
      renderOutputs();
    });
  }
  tInputs.forEach((inp, idx) => {
    inp.addEventListener('input', () => {
      const v = parseFloat(inp.value);
      state.t[idx] = Number.isFinite(v) ? v : 0;
      renderOutputs();
    });
  });

  root.querySelectorAll('[data-pose-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-pose-preset');
      if (preset === 'identity') state.q = { x: 0, y: 0, z: 0, w: 1 };
      else if (preset === 'yaw90') state.q = matToQuat(eulerToMat('ZYX', [90, 0, 0], 'intrinsic'));
      else if (preset === 'gimbal') state.q = matToQuat(eulerToMat('ZYX', [30, 90, 0], 'intrinsic'));
      else if (preset === 'tooldown') state.q = matToQuat(eulerToMat('ZYX', [0, 0, 180], 'intrinsic'));
      else if (preset === 'compound') state.q = matToQuat(eulerToMat('ZYX', [45, -30, 60], 'intrinsic'));
      syncActiveInputValues();
      renderOutputs();
    });
  });

  if (copyBtn && jsonOut) {
    copyBtn.addEventListener('click', async () => {
      const orig = copyBtn.textContent;
      try {
        await navigator.clipboard.writeText(jsonOut.textContent || '');
        copyBtn.textContent = '已复制';
      } catch {
        copyBtn.textContent = '复制失败';
      }
      setTimeout(() => { copyBtn.textContent = orig; }, 1400);
    });
  }

  state.q = matToQuat(eulerToMat('ZYX', [35, -20, 15], 'intrinsic'));
  rebuildInputs();
  renderOutputs();
}

document.querySelectorAll('[data-fa-pose-lab]').forEach(initWidget);
