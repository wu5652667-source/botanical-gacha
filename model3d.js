// 森屿花契 · 真 3D 植物网格建模与 WebGL 渲染引擎 (model3d.js)
// 为全部 28 种植物生成具有真实植物学三维结构（茎干、叶片厚度、弧面花瓣、铃铛/捕虫笼旋转体、多肉饱满叶瓣）的 360° 立体模型。

window.BotanicalModel3D = (function () {
  // --- Color & Math Utilities ---
  function hexToRgb(hex) {
    const h = (hex || '#7ab89a').replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  function mixRgb(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function mulRgb(a, s) {
    return [Math.min(1, a[0] * s), Math.min(1, a[1] * s), Math.min(1, a[2] * s)];
  }
  function vAdd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vSub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vScale(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function vCross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function vNorm(a) {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  }

  // 4x4 Matrix helpers (column-major for WebGL)
  function mat4Identity() {
    return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  }
  function mat4Mul(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }
  function mat4Translate(m, x, y, z) {
    return mat4Mul(m, new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]));
  }
  function mat4Scale(m, sx, sy, sz) {
    return mat4Mul(m, new Float32Array([sx,0,0,0, 0,sy,0,0, 0,0,sz,0, 0,0,0,1]));
  }
  function mat4RotX(m, rad) {
    const c = Math.cos(rad), s = Math.sin(rad);
    return mat4Mul(m, new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]));
  }
  function mat4RotY(m, rad) {
    const c = Math.cos(rad), s = Math.sin(rad);
    return mat4Mul(m, new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]));
  }
  function mat4RotZ(m, rad) {
    const c = Math.cos(rad), s = Math.sin(rad);
    return mat4Mul(m, new Float32Array([c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]));
  }
  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, (2 * far * near) * nf, 0
    ]);
  }
  function mat4LookAt(eye, target, up) {
    const z = vNorm(vSub(eye, target));
    const x = vNorm(vCross(up, z));
    const y = vCross(z, x);
    return new Float32Array([
      x[0], y[0], z[0], 0,
      x[1], y[1], z[1], 0,
      x[2], y[2], z[2], 0,
      -(x[0]*eye[0] + x[1]*eye[1] + x[2]*eye[2]),
      -(y[0]*eye[0] + y[1]*eye[1] + y[2]*eye[2]),
      -(z[0]*eye[0] + z[1]*eye[1] + z[2]*eye[2]),
      1
    ]);
  }
  function transformPos(m, p) {
    return [
      m[0]*p[0] + m[4]*p[1] + m[8]*p[2] + m[12],
      m[1]*p[0] + m[5]*p[1] + m[9]*p[2] + m[13],
      m[2]*p[0] + m[6]*p[1] + m[10]*p[2] + m[14]
    ];
  }
  function transformDir(m, n) {
    return vNorm([
      m[0]*n[0] + m[4]*n[1] + m[8]*n[2],
      m[1]*n[0] + m[5]*n[1] + m[9]*n[2],
      m[2]*n[0] + m[6]*n[1] + m[10]*n[2]
    ]);
  }
  // Build local basis matrix whose +Y aligns with dir
  function mat4FromPosDir(pos, dir, roll = 0) {
    const y = vNorm(dir);
    const ref = Math.abs(y[1]) > 0.92 ? [1, 0, 0] : [0, 1, 0];
    const x = vNorm(vCross(ref, y));
    const z = vCross(x, y);
    let m = new Float32Array([
      x[0], x[1], x[2], 0,
      y[0], y[1], y[2], 0,
      z[0], z[1], z[2], 0,
      pos[0], pos[1], pos[2], 1
    ]);
    if (roll) m = mat4RotY(m, roll);
    return m;
  }

  // Cubic Bezier evaluation
  function bezierPoint(p0, p1, p2, p3, t) {
    const u = 1 - t;
    const b0 = u*u*u, b1 = 3*u*u*t, b2 = 3*u*t*t, b3 = t*t*t;
    return [
      b0*p0[0] + b1*p1[0] + b2*p2[0] + b3*p3[0],
      b0*p0[1] + b1*p1[1] + b2*p2[1] + b3*p3[1],
      b0*p0[2] + b1*p1[2] + b2*p2[2] + b3*p3[2]
    ];
  }
  function sampleBezier(p0, p1, p2, p3, steps = 14) {
    const pts = [];
    for (let i = 0; i <= steps; i++) pts.push(bezierPoint(p0, p1, p2, p3, i / steps));
    return pts;
  }

  // --- Mesh Builder ---
  class MeshBuilder {
    constructor() {
      this.pos = [];
      this.nor = [];
      this.col = [];
      this.mat = []; // [subsurface, shininess]
      this.idx = [];
    }
    addVert(p, n, c, sss = 0.25, shine = 0.3) {
      const id = this.pos.length / 3;
      this.pos.push(p[0], p[1], p[2]);
      this.nor.push(n[0], n[1], n[2]);
      this.col.push(c[0], c[1], c[2]);
      this.mat.push(sss, shine);
      return id;
    }
    addTri(a, b, c) { this.idx.push(a, b, c); }
    addQuad(a, b, c, d) { this.idx.push(a, b, c, a, c, d); }

    // 1. Smooth 3D swept tube along polyline (stems, branches, roots, tendrils, filaments)
    addTube(pts, r0, r1, col0, col1, radialSegs = 12, sss = 0.15) {
      const n = pts.length;
      if (n < 2) return;
      let prevN = [1, 0, 0];
      const rings = [];
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        const p = pts[i];
        const tan = vNorm(
          i === 0 ? vSub(pts[1], pts[0]) :
          i === n - 1 ? vSub(pts[n - 1], pts[n - 2]) :
          vSub(pts[i + 1], pts[i - 1])
        );
        if (i === 0) {
          const ref = Math.abs(tan[0]) > 0.85 ? [0, 0, 1] : [1, 0, 0];
          prevN = vNorm(vCross(tan, ref));
        } else {
          // Parallel transport projection
          const dot = prevN[0]*tan[0] + prevN[1]*tan[1] + prevN[2]*tan[2];
          prevN = vNorm(vSub(prevN, vScale(tan, dot)));
        }
        const bin = vNorm(vCross(tan, prevN));
        const r = typeof r0 === 'function' ? r0(t) : (r0 + (r1 - r0) * t);
        const c = mixRgb(col0, col1 || col0, t);
        const ring = [];
        for (let j = 0; j < radialSegs; j++) {
          const ang = (j / radialSegs) * Math.PI * 2;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const dir = [prevN[0]*ca + bin[0]*sa, prevN[1]*ca + bin[1]*sa, prevN[2]*ca + bin[2]*sa];
          ring.push(this.addVert(vAdd(p, vScale(dir, r)), dir, c, sss, 0.25));
        }
        rings.push(ring);
      }
      for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < radialSegs; j++) {
          const nj = (j + 1) % radialSegs;
          this.addQuad(rings[i][j], rings[i][nj], rings[i + 1][nj], rings[i + 1][j]);
        }
      }
      // Cap tip
      const last = pts[n - 1];
      const tan = vNorm(vSub(pts[n - 1], pts[n - 2]));
      const tipId = this.addVert(last, tan, col1 || col0, sss, 0.25);
      for (let j = 0; j < radialSegs; j++) {
        this.addTri(rings[n - 1][j], rings[n - 1][(j + 1) % radialSegs], tipId);
      }
    }

    // 2. Smooth 360° Lathe revolution surface (pots, water bowls, lily bells, pitchers, buds)
    addLathe(profile, segs = 28, xform = mat4Identity(), sss = 0.12, shine = 0.4, scallop = 0, scallopFreq = 6) {
      // profile: array of [radius, y, rgbColor]
      const rings = [];
      for (let i = 0; i < profile.length; i++) {
        const [rBase, y, col] = profile[i];
        const prev = profile[Math.max(0, i - 1)];
        const next = profile[Math.min(profile.length - 1, i + 1)];
        const dr = next[0] - prev[0];
        const dy = next[1] - prev[1];
        // Outward 2D normal to (r(t), y(t)) is (dy, -dr)
        const nLen = Math.hypot(dy, dr) || 1;
        const nr = dy / nLen, ny = -dr / nLen;
        const ring = [];
        for (let j = 0; j < segs; j++) {
          const ang = (j / segs) * Math.PI * 2;
          const wave = scallop && i === profile.length - 1 ? Math.cos(ang * scallopFreq) * scallop : 0;
          const r = Math.max(0.0001, rBase);
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const lp = [r * ca, y + wave, r * sa];
          const ln = vNorm([nr * ca, ny, nr * sa]);
          ring.push(this.addVert(transformPos(xform, lp), transformDir(xform, ln), col, sss, shine));
        }
        rings.push(ring);
      }
      for (let i = 0; i < rings.length - 1; i++) {
        for (let j = 0; j < segs; j++) {
          const nj = (j + 1) % segs;
          this.addQuad(rings[i][j], rings[i + 1][j], rings[i + 1][nj], rings[i][nj]);
        }
      }
    }

    // 3. Double-sided thick 3D curved botanical leaf / petal mesh!
    // Supports shapes: 'ovate', 'lance', 'heart', 'round', 'fan' (ginkgo), 'ribbon', 'rose', 'bellpetal'
    addLeafOrPetal(opts) {
      const {
        xform = mat4Identity(),
        length = 0.5,
        width = 0.22,
        thickness = 0.014,
        arch = 0.16,       // forward curve in +Z
        droop = 0.0,       // tip droop
        cup = 0.045,       // concave transverse curl
        ruffle = 0.0,      // edge wave
        shape = 'ovate',
        colBase,
        colTip,
        colMidrib = null,
        sss = 0.65,
        shine = 0.35,
        uSegs = 8,
        vSegs = 12
      } = opts;

      function widthProfile(v) {
        if (shape === 'lance') return Math.sin(Math.pow(v, 0.7) * Math.PI) * (1 - 0.25 * v);
        if (shape === 'heart') return Math.sin(Math.pow(v, 0.52) * Math.PI) * (1.15 - 0.2 * v);
        if (shape === 'round') return Math.sqrt(Math.max(0, 1 - Math.pow(v * 2 - 1, 2)));
        if (shape === 'fan') return 0.12 + 0.92 * Math.pow(v, 0.78);
        if (shape === 'rose') return Math.sin(Math.pow(v, 0.58) * Math.PI) * (0.85 + 0.35 * v);
        if (shape === 'ribbon') return (1 - 0.55 * v * v) * 0.45;
        return Math.sin(Math.pow(v, 0.65) * Math.PI); // 'ovate'
      }

      function evalSurface(u, v, sideSign) {
        // u in [-1, 1], v in [0, 1]
        const w = width * widthProfile(v);
        let y = v * length;
        if (shape === 'heart' && v < 0.22) {
          y -= (1 - Math.abs(u)) * 0.045 * length * (1 - v / 0.22);
        }
        if (shape === 'fan' && v > 0.78) {
          // Bilobed ginkgo notch in center
          const notch = Math.exp(-u * u * 18) * 0.11 * length * ((v - 0.78) / 0.22);
          y -= notch;
        }
        const x = u * w * 0.5;
        const spineZ = Math.sin(v * Math.PI * 0.72) * arch - Math.pow(v, 2.4) * droop;
        const cupZ = -(u * u) * cup * Math.sin(v * Math.PI);
        const waveZ = ruffle ? Math.sin(u * 5.0 + v * 7.0) * ruffle * Math.abs(u) * v : 0;
        const edgeTapering = (1 - u * u * 0.75) * Math.sin(Math.max(0.05, v) * Math.PI);
        const halfT = thickness * 0.5 * Math.max(0.18, edgeTapering);
        const z = spineZ + cupZ + waveZ + sideSign * halfT;
        return [x, y, z];
      }

      const topGrid = [], botGrid = [];
      for (let iv = 0; iv <= vSegs; iv++) {
        const v = iv / vSegs;
        const tRow = [], bRow = [];
        for (let iu = 0; iu <= uSegs; iu++) {
          const u = (iu / uSegs) * 2 - 1;
          const pTop = evalSurface(u, v, 1);
          const pBot = evalSurface(u, v, -1);
          // Finite-difference surface tangent normals
          const eps = 0.03;
          const pu = evalSurface(Math.min(1, u + eps), v, 1);
          const pv = evalSurface(u, Math.min(1, v + eps), 1);
          let nLocal = vNorm(vCross(vSub(pu, pTop), vSub(pv, pTop)));
          if (nLocal[2] < 0) nLocal = vScale(nLocal, -1);

          let c = mixRgb(colBase, colTip, Math.pow(v, 0.85));
          if (colMidrib && Math.abs(u) < 0.16) {
            c = mixRgb(c, colMidrib, (1 - Math.abs(u) / 0.16) * (1 - v * 0.4));
          }
          tRow.push(this.addVert(transformPos(xform, pTop), transformDir(xform, nLocal), c, sss, shine));
          bRow.push(this.addVert(transformPos(xform, pBot), transformDir(xform, vScale(nLocal, -1)), mulRgb(c, 0.86), sss, shine * 0.8));
        }
        topGrid.push(tRow);
        botGrid.push(bRow);
      }

      for (let iv = 0; iv < vSegs; iv++) {
        for (let iu = 0; iu < uSegs; iu++) {
          this.addQuad(topGrid[iv][iu], topGrid[iv][iu + 1], topGrid[iv + 1][iu + 1], topGrid[iv + 1][iu]);
          this.addQuad(botGrid[iv][iu], botGrid[iv + 1][iu], botGrid[iv + 1][iu + 1], botGrid[iv][iu + 1]);
        }
        // Stitch left & right thickness rims so side edges are completely sealed!
        this.addQuad(topGrid[iv][0], topGrid[iv + 1][0], botGrid[iv + 1][0], botGrid[iv][0]);
        this.addQuad(topGrid[iv][uSegs], botGrid[iv][uSegs], botGrid[iv + 1][uSegs], topGrid[iv + 1][uSegs]);
      }
    }

    // 4. Chubby 3D Ellipsoid / Plump Succulent Lobe / Sphere / Seed Dome
    addEllipsoid(xform, rx, ry, rz, colBottom, colTop, uSegs = 18, vSegs = 14, sss = 0.55, shine = 0.45, taperBottom = 0) {
      const grid = [];
      for (let iv = 0; iv <= vSegs; iv++) {
        const v = iv / vSegs; // 0 (bottom) -> 1 (top)
        const phi = (v - 0.5) * Math.PI;
        const cp = Math.cos(phi), sp = Math.sin(phi);
        const taper = taperBottom ? (0.45 + 0.55 * Math.pow(v, 0.55)) : 1;
        const row = [];
        const c = mixRgb(colBottom, colTop || colBottom, v);
        for (let iu = 0; iu <= uSegs; iu++) {
          const theta = (iu / uSegs) * Math.PI * 2;
          const ct = Math.cos(theta), st = Math.sin(theta);
          const lp = [rx * cp * ct * taper, ry * (sp + (taperBottom ? 1 : 0)), rz * cp * st * taper];
          const ln = vNorm([(cp * ct) / rx, sp / ry, (cp * st) / rz]);
          row.push(this.addVert(transformPos(xform, lp), transformDir(xform, ln), c, sss, shine));
        }
        grid.push(row);
      }
      for (let iv = 0; iv < vSegs; iv++) {
        for (let iu = 0; iu < uSegs; iu++) {
          this.addQuad(grid[iv][iu], grid[iv + 1][iu], grid[iv + 1][iu + 1], grid[iv][iu + 1]);
        }
      }
    }

    // 5. Ribbed 3D Cactus Column with rounded crown
    addRibbedCactus(xform, radius, height, ribs, colDark, colLight) {
      const uSegs = ribs * 4, vSegs = 18;
      const grid = [];
      for (let iv = 0; iv <= vSegs; iv++) {
        const v = iv / vSegs;
        // Dome top in upper 20%
        let y = v * height;
        let domeScale = 1;
        if (v > 0.82) {
          const t = (v - 0.82) / 0.18;
          domeScale = Math.sqrt(Math.max(0.01, 1 - t * t));
        } else if (v < 0.08) {
          domeScale = 0.86 + 0.14 * (v / 0.08);
        }
        const row = [];
        for (let iu = 0; iu <= uSegs; iu++) {
          const theta = (iu / uSegs) * Math.PI * 2;
          const ribWave = Math.cos(theta * ribs);
          const r = radius * domeScale * (1 + 0.13 * ribWave);
          const ct = Math.cos(theta), st = Math.sin(theta);
          const lp = [r * ct, y, r * st];
          const ny = v > 0.82 ? ((v - 0.82) / 0.18) * 0.9 : 0;
          const ribNormalShift = -0.28 * Math.sin(theta * ribs);
          const ln = vNorm([ct - st * ribNormalShift, ny, st + ct * ribNormalShift]);
          const c = mixRgb(colDark, colLight, (ribWave * 0.5 + 0.5) * 0.7 + v * 0.3);
          row.push(this.addVert(transformPos(xform, lp), transformDir(xform, ln), c, 0.3, 0.35));
        }
        grid.push(row);
      }
      for (let iv = 0; iv < vSegs; iv++) {
        for (let iu = 0; iu < uSegs; iu++) {
          this.addQuad(grid[iv][iu], grid[iv + 1][iu], grid[iv + 1][iu + 1], grid[iv][iu + 1]);
        }
      }
    }
  }

  // --- Shared Pedestal & Helper Sub-Assemblies ---
  function addCeramicPot(mb, potHex, soilHex = '#2a201b', yBase = -0.95, scale = 1) {
    const pCol = hexToRgb(potHex);
    const pDark = mulRgb(pCol, 0.72);
    const pHi = mixRgb(pCol, [1, 0.96, 0.88], 0.22);
    const sCol = hexToRgb(soilHex);
    const xf = mat4Scale(mat4Translate(mat4Identity(), 0, yBase, 0), scale, scale, scale);
    mb.addLathe([
      [0.01, 0.0, pDark],
      [0.34, 0.0, pDark],
      [0.38, 0.16, pCol],
      [0.44, 0.38, pCol],
      [0.48, 0.41, pHi],
      [0.48, 0.47, pHi],
      [0.43, 0.48, pDark],
      [0.41, 0.43, sCol],
      [0.01, 0.45, mixRgb(sCol, [0.35, 0.45, 0.32], 0.2)]
    ], 32, xf, 0.08, 0.5);
  }

  function addWaterPondBase(mb, waterHex = '#17484b', yBase = -0.82) {
    const wCol = hexToRgb(waterHex);
    const wEdge = hexToRgb('#78c8be');
    const gold = hexToRgb('#d8b670');
    const xf = mat4Translate(mat4Identity(), 0, yBase, 0);
    mb.addLathe([
      [0.01, -0.08, mulRgb(wCol, 0.6)],
      [0.76, -0.08, mulRgb(wCol, 0.7)],
      [0.82, 0.0, gold],
      [0.79, 0.03, wEdge],
      [0.62, 0.015, mixRgb(wCol, wEdge, 0.35)],
      [0.44, 0.024, mixRgb(wCol, wEdge, 0.5)],
      [0.24, 0.012, wCol],
      [0.01, 0.02, mixRgb(wCol, wEdge, 0.4)]
    ], 36, xf, 0.45, 0.85);
  }

  function addMossAltarBase(mb, mossHex = '#234a3c', yBase = -0.88) {
    const mCol = hexToRgb(mossHex);
    const mTop = mixRgb(mCol, hexToRgb('#74b58e'), 0.42);
    const gold = hexToRgb('#d9b673');
    const xf = mat4Translate(mat4Identity(), 0, yBase, 0);
    mb.addLathe([
      [0.01, -0.1, mulRgb(mCol, 0.5)],
      [0.68, -0.1, mulRgb(mCol, 0.65)],
      [0.72, -0.03, gold],
      [0.67, 0.01, mCol],
      [0.48, 0.09, mTop],
      [0.22, 0.14, mTop],
      [0.01, 0.155, mixRgb(mTop, [0.9, 0.95, 0.78], 0.18)]
    ], 32, xf, 0.22, 0.25);
  }

  // Helper: Multi-petal 3D flower head at given transform (local +Y is flower normal!)
  function addBlossom3D(mb, xf, opts) {
    const {
      petals = 8,
      tiers = 1,
      petalLen = 0.28,
      petalWid = 0.13,
      colBase,
      colTip,
      colCenter = hexToRgb('#f7d26a'),
      centerR = 0.065,
      tiltDeg = 64,
      arch = 0.08,
      cup = 0.03,
      shape = 'ovate',
      stamens = 0
    } = opts;

    for (let t = 0; t < tiers; t++) {
      const count = petals - t * Math.max(0, Math.floor(petals * 0.16));
      const len = petalLen * (1 - t * 0.2);
      const wid = petalWid * (1 - t * 0.15);
      const tilt = (tiltDeg - t * 18) * (Math.PI / 180);
      const rotOffset = t * (Math.PI / count);
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + rotOffset;
        let m = mat4RotY(xf, ang);
        m = mat4Translate(m, 0, t * 0.015, centerR * 0.45);
        m = mat4RotX(m, tilt);
        mb.addLeafOrPetal({
          xform: m, length: len, width: wid, thickness: 0.01,
          arch, cup, shape, colBase, colTip, sss: 0.8, shine: 0.42, uSegs: 6, vSegs: 9
        });
      }
    }
    if (centerR > 0) {
      mb.addEllipsoid(xf, centerR, centerR * 0.58, centerR, mulRgb(colCenter, 0.78), colCenter, 14, 10, 0.35, 0.4);
    }
    for (let s = 0; s < stamens; s++) {
      const a = (s / stamens) * Math.PI * 2;
      const r = centerR * 0.65;
      const p0 = transformPos(xf, [Math.cos(a) * r * 0.4, 0.01, Math.sin(a) * r * 0.4]);
      const p1 = transformPos(xf, [Math.cos(a) * r * 1.3, petalLen * 0.32, Math.sin(a) * r * 1.3]);
      const p2 = transformPos(xf, [Math.cos(a) * r * 1.8, petalLen * 0.48, Math.sin(a) * r * 1.8]);
      mb.addTube([p0, p1, p2], 0.007, 0.004, colCenter, [1, 0.97, 0.82], 6, 0.5);
      mb.addEllipsoid(mat4Translate(mat4Identity(), p2[0], p2[1], p2[2]), 0.016, 0.016, 0.016, colCenter, [1, 0.98, 0.85], 8, 6, 0.6, 0.5);
    }
  }

  // --- 28 Individual Species 3D Builders ---
  function buildSpeciesMesh(plantId) {
    const mb = new MeshBuilder();

    switch (plantId) {
      case 'mint': { // 001 薄荷 — Decussate opposite serrated-feel 3D mint stems in pot
        addCeramicPot(mb, '#6c9c88');
        const stemC = hexToRgb('#2d6b56'), leafB = hexToRgb('#357f67'), leafT = hexToRgb('#7bc7a8'), vein = hexToRgb('#d8f7e4');
        [[-0.14, 0.06, -0.16, 1.05], [0.02, -0.04, 0.04, 1.25], [0.15, 0.08, 0.18, 0.98]].forEach(([ox, oz, lean, h], si) => {
          const pts = sampleBezier([ox, -0.5, oz], [ox + lean * 0.4, -0.05, oz], [ox + lean * 0.8, 0.42 * h, oz * 1.3], [ox + lean, 0.82 * h, oz * 0.8], 12);
          mb.addTube(pts, 0.026, 0.012, stemC, leafB, 10);
          for (let k = 2; k <= 10; k += 2) {
            const p = pts[k];
            const baseYaw = (k / 2) * (Math.PI * 0.5) + si * 0.7; // 90-degree alternating opposite pairs!
            for (const side of [0, Math.PI]) {
              let m = mat4Translate(mat4Identity(), p[0], p[1], p[2]);
              m = mat4RotY(m, baseYaw + side);
              m = mat4RotX(m, 0.92);
              const sc = 1 - k * 0.045;
              mb.addLeafOrPetal({ xform: m, length: 0.34 * sc, width: 0.19 * sc, arch: 0.09, cup: 0.03, colBase: leafB, colTip: leafT, colMidrib: vein, sss: 0.6 });
            }
          }
        });
        break;
      }

      case 'clover': { // 002 三叶草 — Trifoliate & lucky 4-leaf 3D clovers + white puff blooms
        addMossAltarBase(mb, '#2c5e47');
        const stemC = hexToRgb('#3b7d56'), lb = hexToRgb('#439463'), lt = hexToRgb('#7fd196'), mark = hexToRgb('#d8f7d4');
        const stalks = [
          [-0.24, 0.16, 0.36, 3], [0.26, 0.12, 0.42, 3], [0.0, -0.04, 0.62, 4], // center lucky 4-leaf!
          [-0.16, -0.22, 0.28, 3], [0.18, -0.2, 0.32, 3]
        ];
        stalks.forEach(([tx, tz, ty, count], idx) => {
          const pts = sampleBezier([tx * 0.25, -0.74, tz * 0.25], [tx * 0.6, -0.2, tz * 0.6], [tx * 0.9, ty * 0.6, tz * 0.9], [tx, ty, tz], 10);
          mb.addTube(pts, 0.022, 0.013, stemC, lb, 9);
          const head = mat4RotX(mat4Translate(mat4Identity(), tx, ty, tz), 0.22 * (idx % 2 ? 1 : -1));
          for (let i = 0; i < count; i++) {
            let m = mat4RotY(head, (i / count) * Math.PI * 2 + idx);
            m = mat4RotX(m, 1.18);
            mb.addLeafOrPetal({ xform: m, length: 0.26, width: 0.23, shape: 'heart', arch: 0.04, cup: -0.025, colBase: lb, colTip: lt, colMidrib: mark, sss: 0.65 });
          }
        });
        // Two fluffy white clover flower heads
        [[-0.32, 0.05, -0.05], [0.3, 0.18, 0.14]].forEach(([fx, fy, fz]) => {
          mb.addTube([[fx * 0.3, -0.74, fz * 0.3], [fx, fy, fz]], 0.016, 0.011, stemC, lb, 8);
          mb.addEllipsoid(mat4Translate(mat4Identity(), fx, fy + 0.04, fz), 0.085, 0.095, 0.085, hexToRgb('#dcefd8'), hexToRgb('#fffdf4'), 14, 12, 0.75);
        });
        break;
      }

      case 'dandelion': { // 003 蒲公英 — Golden bloom + true 3D spherical dandelion seedhead puffball!
        addMossAltarBase(mb, '#3a5738');
        const stemC = hexToRgb('#678c53'), lb = hexToRgb('#3f7344'), lt = hexToRgb('#78ad63');
        for (let i = 0; i < 8; i++) {
          let m = mat4Translate(mat4Identity(), 0, -0.73, 0);
          m = mat4RotY(m, (i / 8) * Math.PI * 2);
          m = mat4RotX(m, 1.18);
          mb.addLeafOrPetal({ xform: m, length: 0.52, width: 0.16, shape: 'lance', ruffle: 0.022, arch: 0.1, colBase: lb, colTip: lt });
        }
        // Golden blooming dandelion
        const s1 = sampleBezier([-0.06, -0.73, 0.02], [-0.18, -0.2, 0.08], [-0.22, 0.22, 0.12], [-0.2, 0.48, 0.14], 12);
        mb.addTube(s1, 0.026, 0.018, stemC, hexToRgb('#8cb369'), 10);
        addBlossom3D(mb, mat4RotX(mat4Translate(mat4Identity(), -0.2, 0.49, 0.14), 0.35), {
          petals: 18, tiers: 3, petalLen: 0.22, petalWid: 0.055, shape: 'ribbon',
          colBase: hexToRgb('#e89e24'), colTip: hexToRgb('#ffe26a'), colCenter: hexToRgb('#d9861c'), centerR: 0.06, tiltDeg: 72
        });
        // Spherical 3D Dandelion Clock Puffball (Fibonacci sphere of 46 3D pappus filaments!)
        const s2 = sampleBezier([0.05, -0.73, -0.02], [0.16, -0.1, -0.06], [0.2, 0.35, -0.04], [0.18, 0.68, -0.02], 12);
        mb.addTube(s2, 0.026, 0.017, stemC, hexToRgb('#9ab884'), 10);
        const cx = 0.18, cy = 0.7, cz = -0.02;
        mb.addEllipsoid(mat4Translate(mat4Identity(), cx, cy, cz), 0.045, 0.045, 0.045, hexToRgb('#7d7559'), hexToRgb('#b5ab8a'), 10, 8);
        const N = 44, golden = Math.PI * (3 - Math.sqrt(5));
        for (let i = 0; i < N; i++) {
          const ny = 1 - (i / (N - 1)) * 1.75; // mostly upper+mid sphere
          const r = Math.sqrt(Math.max(0, 1 - ny * ny));
          const th = golden * i;
          const dir = vNorm([Math.cos(th) * r, ny, Math.sin(th) * r]);
          const tip = vAdd([cx, cy, cz], vScale(dir, 0.24));
          mb.addTube([[cx, cy, cz], tip], 0.004, 0.003, hexToRgb('#dcd8c8'), [1, 1, 0.98], 5, 0.8);
          mb.addEllipsoid(mat4Translate(mat4Identity(), tip[0], tip[1], tip[2]), 0.032, 0.014, 0.032, [0.95, 0.94, 0.9], [1, 1, 1], 7, 5, 0.9);
        }
        break;
      }

      case 'peach_succulent': { // 004 桃蛋多肉 — Fibonacci spiral rosette of plump chubby 3D peach lobes snugly rooted in soil!
        addCeramicPot(mb, '#d6b4ad', '#473633', -0.92, 1.04);
        const jade = hexToRgb('#b8d9c5'), peach = hexToRgb('#f4b6c2'), blush = hexToRgb('#e3879b');
        // Raised soil mound + central succulent stem core so outer lobes rest snugly on soil
        mb.addEllipsoid(mat4Translate(mat4Identity(), 0, -0.5, 0), 0.36, 0.08, 0.36, hexToRgb('#3d2e2b'), hexToRgb('#59443f'), 16, 10, 0.1, 0.15);
        mb.addTube([[0, -0.54, 0], [0, -0.26, 0]], 0.055, 0.03, jade, peach, 10);
        const N = 24, golden = 2.399963;
        for (let i = 0; i < N; i++) {
          const t = i / (N - 1); // 0 center -> 1 outer
          const r = 0.025 + Math.pow(t, 0.78) * 0.21;
          const ang = i * golden;
          const y = -0.47 + (1 - t) * 0.19;
          let m = mat4Translate(mat4Identity(), Math.cos(ang) * r, y, Math.sin(ang) * r);
          m = mat4RotY(m, -ang + Math.PI * 0.5);
          m = mat4RotX(m, 0.32 + t * 0.86);
          const sz = 0.56 + t * 0.52;
          mb.addEllipsoid(m, 0.088 * sz, 0.14 * sz, 0.07 * sz, mixRgb(jade, peach, 0.35 + t * 0.3), mixRgb(peach, blush, 0.35 + (1 - t) * 0.35), 14, 11, 0.75, 0.5, 1);
        }
        break;
      }

      case 'mimosa': { // 005 含羞草 — Feathery bipinnate compound fronds + fluffy pink spherical pom-poms
        addCeramicPot(mb, '#9e8489');
        const stemC = hexToRgb('#7d5e66'), lb = hexToRgb('#4f8f69'), lt = hexToRgb('#8fd19e');
        const branches = [
          [[-0.04, -0.48, 0], [-0.24, 0.05, 0.12], [-0.36, 0.46, 0.16]],
          [[0.02, -0.48, 0], [0.06, 0.12, -0.06], [0.04, 0.66, -0.04]],
          [[0.05, -0.48, 0], [0.26, 0.02, 0.1], [0.38, 0.42, 0.12]]
        ];
        branches.forEach(([p0, p1, p2], bi) => {
          const pts = sampleBezier(p0, p1, p1, p2, 10);
          mb.addTube(pts, 0.02, 0.01, stemC, stemC, 8);
          // Feathery pinnae pairs
          for (const k of [4, 7, 9]) {
            const p = pts[k];
            for (const side of [-1, 1]) {
              let m = mat4Translate(mat4Identity(), p[0], p[1], p[2]);
              m = mat4RotY(m, bi * 0.9 + side * 1.1);
              m = mat4RotZ(m, side * 0.35);
              mb.addTube([[0,0,0].map((_, idx) => m[12 + idx]), transformPos(m, [0, 0.24, 0.1])], 0.008, 0.005, lb, lt, 6);
              for (let j = 1; j <= 5; j++) {
                const f = j / 5.5;
                const lp = transformPos(m, [0, 0.24 * f, 0.1 * f]);
                for (const ls of [-1, 1]) {
                  let lm = mat4Translate(mat4Identity(), lp[0], lp[1], lp[2]);
                  lm = mat4RotY(lm, bi * 0.9 + ls * 1.3);
                  lm = mat4RotX(lm, 1.1);
                  mb.addLeafOrPetal({ xform: lm, length: 0.095, width: 0.036, shape: 'lance', arch: 0.015, colBase: lb, colTip: lt, uSegs: 4, vSegs: 5 });
                }
              }
            }
          }
          // Fluffy pink pom-pom blossom head + radiating filaments
          const tip = p2;
          mb.addEllipsoid(mat4Translate(mat4Identity(), tip[0], tip[1] + 0.06, tip[2]), 0.085, 0.085, 0.085, hexToRgb('#d96c94'), hexToRgb('#ffb8d2'), 14, 12, 0.85, 0.3);
        });
        break;
      }

      case 'lily_valley': { // 006 铃兰 — Sheathing emerald leaves + arching raceme of 7 3D scalloped bells!
        addMossAltarBase(mb, '#1c4a4e');
        const lb = hexToRgb('#245954'), lt = hexToRgb('#599c8e'), stemC = hexToRgb('#4f8f83');
        [[-0.22, -0.35], [0.24, 0.42], [0.02, 2.5]].forEach(([ox, yaw], i) => {
          let m = mat4Translate(mat4Identity(), ox * 0.4, -0.75, 0);
          m = mat4RotY(m, yaw);
          m = mat4RotX(m, 0.42);
          mb.addLeafOrPetal({ xform: m, length: 1.05 - i * 0.1, width: 0.36, shape: 'lance', arch: 0.24, cup: 0.07, colBase: lb, colTip: lt, sss: 0.55 });
        });
        const scape = sampleBezier([-0.08, -0.74, 0.04], [-0.14, 0.1, 0.08], [0.05, 0.72, 0.08], [0.34, 0.58, 0.04], 16);
        mb.addTube(scape, 0.024, 0.011, stemC, lt, 10);
        const bellWhite = hexToRgb('#fffdf6'), bellShade = hexToRgb('#d7ebe5');
        [6, 8, 10, 12, 14, 16].forEach((idx, bi) => {
          const p = scape[idx];
          const pedEnd = [p[0] + 0.04, p[1] - 0.09, p[2] + (bi % 2 ? 0.05 : -0.05)];
          mb.addTube([p, pedEnd], 0.008, 0.006, lt, lt, 6);
          // Hanging 3D bell (lathe pointing downward!)
          let bm = mat4Translate(mat4Identity(), pedEnd[0], pedEnd[1], pedEnd[2]);
          bm = mat4RotZ(bm, Math.PI + (bi % 2 ? 0.15 : -0.15));
          mb.addLathe([
            [0.005, 0.0, lt],
            [0.048, 0.03, bellShade],
            [0.078, 0.085, bellWhite],
            [0.072, 0.13, bellWhite],
            [0.092, 0.165, bellWhite]
          ], 20, bm, 0.85, 0.5, 0.014, 6);
        });
        break;
      }

      case 'sunflower': { // 007 向日葵 — Tall leafy stalk + tilted 3D sunflower disk, 26 golden rays & back calyx!
        addMossAltarBase(mb, '#4a3d2b');
        const stemC = hexToRgb('#4f783b'), lb = hexToRgb('#3f6b34'), lt = hexToRgb('#7da856');
        const stalk = sampleBezier([0, -0.76, 0], [-0.06, -0.25, 0.04], [-0.04, 0.2, 0.05], [0.0, 0.56, 0.04], 14);
        mb.addTube(stalk, 0.042, 0.028, stemC, lt, 12);
        [[3, -1.1], [6, 1.15], [9, 2.8]].forEach(([idx, yaw]) => {
          const p = stalk[idx];
          let m = mat4RotY(mat4Translate(mat4Identity(), p[0], p[1], p[2]), yaw);
          m = mat4RotX(m, 1.05);
          mb.addLeafOrPetal({ xform: m, length: 0.42, width: 0.3, shape: 'heart', arch: 0.12, droop: 0.06, cup: 0.03, colBase: lb, colTip: lt });
        });
        // Flower head facing slightly forward (+Z) and upward
        let head = mat4Translate(mat4Identity(), 0.0, 0.58, 0.06);
        head = mat4RotX(head, 1.18); // tilts local +Y toward camera +Z!
        // Green sepal involucre on the back of the head!
        addBlossom3D(mb, mat4Translate(head, 0, -0.03, 0), {
          petals: 14, tiers: 1, petalLen: 0.24, petalWid: 0.08, shape: 'lance',
          colBase: stemC, colTip: lt, centerR: 0.16, colCenter: stemC, tiltDeg: 84, arch: -0.04
        });
        // 24 Golden ray petals + rich dark brown seed dome!
        addBlossom3D(mb, head, {
          petals: 22, tiers: 2, petalLen: 0.34, petalWid: 0.095, shape: 'lance',
          colBase: hexToRgb('#e6981e'), colTip: hexToRgb('#ffe05c'),
          colCenter: hexToRgb('#4a2916'), centerR: 0.19, tiltDeg: 82, arch: 0.05, cup: 0.018
        });
        mb.addEllipsoid(mat4Translate(head, 0, 0.02, 0), 0.15, 0.055, 0.15, hexToRgb('#331a0d'), hexToRgb('#784722'), 18, 10, 0.2, 0.25);
        break;
      }

      case 'flytrap': { // 008 捕蝇草 — Potted rosette of 3D hinged crimson-mouthed Venus flytraps with teeth!
        addCeramicPot(mb, '#bf7856');
        const petC = hexToRgb('#42855e'), petHi = hexToRgb('#6cb883'), mouth = hexToRgb('#d44452'), tooth = hexToRgb('#e6f5d0');
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + 0.3;
          const rise = i % 2 === 0 ? 0.32 : 0.12;
          const p0 = [Math.cos(ang) * 0.06, -0.44, Math.sin(ang) * 0.06];
          const p1 = [Math.cos(ang) * 0.26, -0.1 + rise * 0.5, Math.sin(ang) * 0.26];
          const p2 = [Math.cos(ang) * 0.44, -0.02 + rise, Math.sin(ang) * 0.44];
          mb.addTube(sampleBezier(p0, p1, p1, p2, 9), 0.032, 0.02, petC, petHi, 9);
          // Hinged bivalve trap at p2
          let hm = mat4Translate(mat4Identity(), p2[0], p2[1], p2[2]);
          hm = mat4RotY(hm, -ang + Math.PI * 0.5);
          hm = mat4RotX(hm, 0.4);
          const openAng = i === 1 ? 0.24 : 0.62;
          for (const s of [-1, 1]) {
            let lobe = mat4RotZ(hm, s * openAng);
            mb.addLeafOrPetal({ xform: lobe, length: 0.22, width: 0.17, shape: 'round', cup: s * 0.045, arch: 0.02, colBase: mouth, colTip: petHi, sss: 0.7 });
            // Marginal cilia teeth along rim
            for (let t = 1; t <= 5; t++) {
              const tv = t / 6;
              const tp = transformPos(lobe, [s * 0.075 * Math.sin(tv * Math.PI), tv * 0.21, 0]);
              const td = transformPos(lobe, [s * 0.01, tv * 0.21 + 0.04, 0.04]);
              mb.addTube([tp, td], 0.006, 0.002, tooth, tooth, 5);
            }
          }
        }
        break;
      }

      case 'hydrangea': { // 009 绣球花 — Full 3D spherical mophead of 34 four-petal pastel-blue/violet florets!
        addMossAltarBase(mb, '#243c5a');
        const stemC = hexToRgb('#2e634d'), lb = hexToRgb('#2a5c4a'), lt = hexToRgb('#59947b');
        mb.addTube([[0, -0.75, 0], [0, 0.15, 0]], 0.04, 0.028, stemC, lt, 10);
        for (let i = 0; i < 4; i++) {
          let m = mat4RotY(mat4Translate(mat4Identity(), 0, -0.34, 0), (i / 4) * Math.PI * 2 + 0.4);
          m = mat4RotX(m, 1.08);
          mb.addLeafOrPetal({ xform: m, length: 0.48, width: 0.32, shape: 'ovate', arch: 0.12, cup: 0.04, colBase: lb, colTip: lt });
        }
        const cx = 0, cy = 0.26, cz = 0, R = 0.34;
        const c1 = hexToRgb('#86a8f0'), c2 = hexToRgb('#b69ef2'), c3 = hexToRgb('#bfe0ff');
        const N = 32, golden = Math.PI * (3 - Math.sqrt(5));
        for (let i = 0; i < N; i++) {
          const ny = 1 - (i / (N - 1)) * 1.55;
          const rr = Math.sqrt(Math.max(0, 1 - ny * ny));
          const th = golden * i;
          const dir = vNorm([Math.cos(th) * rr, ny, Math.sin(th) * rr]);
          const pos = vAdd([cx, cy, cz], vScale(dir, R));
          const fm = mat4FromPosDir(pos, dir, i * 0.7);
          const col = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
          addBlossom3D(mb, fm, {
            petals: 4, tiers: 1, petalLen: 0.13, petalWid: 0.11, shape: 'round',
            colBase: mulRgb(col, 0.85), colTip: mixRgb(col, [1,1,1], 0.35),
            colCenter: hexToRgb('#fff7cc'), centerR: 0.022, tiltDeg: 76, arch: 0.02, cup: 0.015
          });
        }
        break;
      }

      case 'cactus': { // 010 仙人掌 — 8-ribbed 3D Saguaro column + seamless curved 3D side arms + blooming pink crown flower!
        addCeramicPot(mb, '#c4795e', '#4d372e', -0.94, 1.02);
        const cDark = hexToRgb('#2d6e4e'), cLight = hexToRgb('#6ec48c');
        mb.addRibbedCactus(mat4Translate(mat4Identity(), 0, -0.48, 0), 0.19, 1.12, 8, cDark, cLight);
        // Seamless curved left & right 3D arms (elbow transformed in exact same frame `m`!)
        [[ -1, -0.02, 0.25 ], [ 1, 0.12, -0.22 ]].forEach(([dir, yOff, yaw]) => {
          const m = mat4RotY(mat4Translate(mat4Identity(), 0, -0.08 + yOff, 0), yaw);
          const elbowPts = sampleBezier(
            transformPos(m, [dir * 0.1, 0, 0]),
            transformPos(m, [dir * 0.27, -0.01, 0]),
            transformPos(m, [dir * 0.33, 0.03, 0]),
            transformPos(m, [dir * 0.33, 0.12, 0]),
            8
          );
          mb.addTube(elbowPts, 0.108, 0.106, cDark, cLight, 14, 0.3);
          mb.addRibbedCactus(mat4Translate(m, dir * 0.33, 0.1, 0), 0.106, 0.42, 7, cDark, cLight);
        });
        // Crown blossom
        addBlossom3D(mb, mat4Translate(mat4Identity(), 0, 0.65, 0), {
          petals: 12, tiers: 2, petalLen: 0.18, petalWid: 0.08,
          colBase: hexToRgb('#d94c7a'), colTip: hexToRgb('#ffb5cd'),
          colCenter: hexToRgb('#ffe066'), centerR: 0.05, tiltDeg: 54
        });
        break;
      }

      case 'star_rose': { // 011 星辉玫瑰 — True 3D spiral cabbage-rose whorls + thorny stem & pinnate leaves!
        addMossAltarBase(mb, '#23384a');
        const stemC = hexToRgb('#235957'), lb = hexToRgb('#1f5452'), lt = hexToRgb('#4e948c');
        const stalk = sampleBezier([0, -0.76, 0], [0.05, -0.35, 0.03], [-0.03, 0.05, 0.04], [0, 0.38, 0.02], 14);
        mb.addTube(stalk, 0.034, 0.024, stemC, lt, 11);
        [[4, -1.2], [8, 1.3]].forEach(([idx, yaw]) => {
          const p = stalk[idx];
          let m = mat4RotY(mat4Translate(mat4Identity(), p[0], p[1], p[2]), yaw);
          m = mat4RotX(m, 1.05);
          mb.addLeafOrPetal({ xform: m, length: 0.36, width: 0.21, shape: 'ovate', arch: 0.09, colBase: lb, colTip: lt });
        });
        // Spiral 3D Rose Whorls (26 cupped rose petals spiraling from tight inner cone to lush outer bloom!)
        const head = mat4RotX(mat4Translate(mat4Identity(), 0, 0.4, 0.03), 0.32);
        const rDeep = hexToRgb('#b84472'), rMid = hexToRgb('#eb8aad'), rTip = hexToRgb('#ffdbe8');
        // Green calyx cup
        mb.addEllipsoid(mat4Translate(head, 0, -0.04, 0), 0.09, 0.07, 0.09, stemC, lt, 12, 8);
        const N = 26, golden = 2.399963;
        for (let i = 0; i < N; i++) {
          const t = i / (N - 1); // 0 inner cone -> 1 outer lush petals
          const ang = i * golden;
          const rad = 0.02 + t * 0.13;
          let m = mat4RotY(head, ang);
          m = mat4Translate(m, 0, (1 - t) * 0.06, rad);
          m = mat4RotX(m, 0.16 + Math.pow(t, 1.15) * 1.08);
          mb.addLeafOrPetal({
            xform: m, length: 0.19 + t * 0.16, width: 0.14 + t * 0.15, shape: 'rose',
            arch: 0.08, cup: 0.065, droop: t > 0.65 ? 0.045 : 0,
            colBase: mixRgb(rDeep, rMid, t * 0.5), colTip: mixRgb(rMid, rTip, 0.35 + t * 0.65),
            sss: 0.88, shine: 0.48, uSegs: 7, vSegs: 9
          });
        }
        break;
      }

      case 'sakura': { // 012 樱花 — Gnarled dark bonsai trunk sweeping in 3D + 12 five-petaled 3D sakura blossoms!
        addMossAltarBase(mb, '#2b223d');
        const bark = hexToRgb('#2d1e36'), barkHi = hexToRgb('#4f3759');
        const trunk = sampleBezier([0.28, -0.76, -0.08], [0.16, -0.25, 0.08], [-0.08, 0.22, 0.12], [-0.34, 0.58, -0.04], 16);
        mb.addTube(trunk, 0.068, 0.02, bark, barkHi, 12);
        const br1 = sampleBezier(trunk[7], [0.18, 0.22, 0.16], [0.32, 0.42, 0.14], [0.42, 0.54, 0.06], 10);
        const br2 = sampleBezier(trunk[10], [-0.18, 0.2, -0.14], [-0.3, 0.28, -0.22], [-0.42, 0.32, -0.18], 9);
        mb.addTube(br1, 0.032, 0.012, bark, barkHi, 9);
        mb.addTube(br2, 0.028, 0.011, bark, barkHi, 9);

        const pBase = hexToRgb('#e87ea6'), pTip = hexToRgb('#ffe8f1'), stamenC = hexToRgb('#d9416e');
        const spots = [trunk[11], trunk[13], trunk[15], trunk[16], br1[5], br1[8], br1[10], br2[5], br2[8], [0.02, 0.36, 0.18], [-0.16, 0.5, 0.12]];
        spots.forEach((pos, idx) => {
          const dir = vNorm([(idx % 3) - 1, 0.8, ((idx + 1) % 3) - 0.6]);
          addBlossom3D(mb, mat4FromPosDir(pos, dir, idx), {
            petals: 5, tiers: 1, petalLen: 0.15, petalWid: 0.11, shape: 'heart',
            colBase: pBase, colTip: pTip, colCenter: stamenC, centerR: 0.026, tiltDeg: 68, stamens: 5
          });
        });
        break;
      }

      case 'water_lily': { // 013 睡莲 — Shimmering pond + 3D floating lily pads + 3-tier 24-petal glowing lotus!
        addWaterPondBase(mb, '#103b4a', -0.68);
        const padB = hexToRgb('#1f635c'), padT = hexToRgb('#499c89');
        [[-0.36, -0.26, 0.5], [0.38, -0.2, 2.4], [-0.28, 0.32, 4.1], [0.32, 0.34, 5.4]].forEach(([px, pz, yaw]) => {
          let m = mat4Translate(mat4Identity(), px, -0.64, pz);
          m = mat4RotY(m, yaw);
          m = mat4RotX(m, Math.PI * 0.5 - 0.04);
          mb.addLeafOrPetal({ xform: m, length: 0.38, width: 0.38, shape: 'heart', arch: 0.01, cup: -0.015, colBase: padB, colTip: padT });
        });
        // Multi-tier radiant Water Lily sitting centrally on the water + gentle rising aura stem
        addBlossom3D(mb, mat4Translate(mat4Identity(), 0, -0.58, 0.02), {
          petals: 10, tiers: 3, petalLen: 0.42, petalWid: 0.16, shape: 'lance',
          colBase: hexToRgb('#f09ab8'), colTip: hexToRgb('#fff9fc'),
          colCenter: hexToRgb('#ffd86b'), centerR: 0.095, tiltDeg: 68, arch: 0.1, cup: 0.035, stamens: 10
        });
        break;
      }

      case 'bird_paradise': { // 014 鹤望兰 — Paddle leaves + 3D boat spathe + fiery orange & cobalt-blue bird crest!
        addMossAltarBase(mb, '#2a4544');
        const lb = hexToRgb('#215e57'), lt = hexToRgb('#59a693'), vein = hexToRgb('#d8c896');
        [[-0.32, -0.5], [0.34, 0.55], [-0.15, -2.5], [0.18, 2.4]].forEach(([ox, yaw], i) => {
          const st = [[ox * 0.3, -0.75, 0], [ox * 0.7, -0.25, (i % 2 ? -0.1 : 0.1)]];
          mb.addTube(st, 0.026, 0.02, lb, lt, 8);
          let m = mat4Translate(mat4Identity(), st[1][0], st[1][1], st[1][2]);
          m = mat4RotY(m, yaw);
          m = mat4RotX(m, 0.46);
          mb.addLeafOrPetal({ xform: m, length: 0.76, width: 0.28, shape: 'ovate', arch: 0.14, cup: 0.04, colBase: lb, colTip: lt, colMidrib: vein });
        });
        // Iconic Crane / Bird of Paradise flower head!
        const scape = sampleBezier([-0.08, -0.75, 0.04], [-0.12, -0.2, 0.06], [-0.08, 0.18, 0.06], [-0.04, 0.34, 0.05], 12);
        mb.addTube(scape, 0.03, 0.022, lb, hexToRgb('#d97a48'), 10);
        // Horizontal beak-shaped boat spathe pointing right (+X)
        const beak = sampleBezier([-0.06, 0.34, 0.05], [0.1, 0.31, 0.05], [0.28, 0.35, 0.05], [0.44, 0.42, 0.05], 10);
        mb.addTube(beak, 0.048, 0.008, hexToRgb('#357568'), hexToRgb('#d95b43'), 10, 0.4);
        // Fiery orange crest sepals fanning up from the beak!
        [0.08, 0.15, 0.22, 0.29].forEach((bx, idx) => {
          let m = mat4Translate(mat4Identity(), bx, 0.35, 0.05);
          m = mat4RotZ(m, -0.25 - idx * 0.22);
          m = mat4RotY(m, (idx - 1.5) * 0.16);
          mb.addLeafOrPetal({ xform: m, length: 0.36 - idx * 0.03, width: 0.085, shape: 'lance', arch: 0.06, cup: 0.02, colBase: hexToRgb('#e85d1a'), colTip: hexToRgb('#ffc145'), sss: 0.9 });
        });
        // Cobalt-blue arrow tongue petals
        [0.14, 0.22].forEach((bx, idx) => {
          let m = mat4Translate(mat4Identity(), bx, 0.36, 0.07);
          m = mat4RotZ(m, -0.75 - idx * 0.18);
          mb.addLeafOrPetal({ xform: m, length: 0.28, width: 0.055, shape: 'lance', colBase: hexToRgb('#1d4ed8'), colTip: hexToRgb('#60a5fa'), sss: 0.75 });
        });
        break;
      }

      case 'jacaranda': { // 015 蓝楹花 — Spreading dark branches + hanging panicles of violet-blue trumpet blossoms!
        addMossAltarBase(mb, '#222048');
        const bark = hexToRgb('#241e42'), barkHi = hexToRgb('#4b4075');
        const trunk = sampleBezier([0.22, -0.76, 0], [0.14, -0.2, 0.05], [0.0, 0.25, 0.04], [-0.24, 0.62, -0.02], 14);
        mb.addTube(trunk, 0.062, 0.022, bark, barkHi, 11);
        const b1 = sampleBezier(trunk[8], [0.2, 0.28, 0.12], [0.34, 0.44, 0.1], [0.42, 0.5, 0.04], 9);
        const b2 = sampleBezier(trunk[10], [-0.14, 0.34, -0.15], [-0.26, 0.44, -0.2], [-0.34, 0.46, -0.14], 8);
        mb.addTube(b1, 0.03, 0.012, bark, barkHi, 9);
        mb.addTube(b2, 0.026, 0.012, bark, barkHi, 8);
        const vDark = hexToRgb('#6e5ad6'), vLight = hexToRgb('#cbbcff');
        // Hanging cloud panicles of violet-blue bells
        [[-0.22, 0.58, 0.0], [0.0, 0.44, 0.12], [0.34, 0.46, 0.08], [-0.26, 0.42, -0.16], [0.14, 0.32, -0.1]].forEach(([cx, cy, cz], ci) => {
          for (let j = 0; j < 7; j++) {
            const a = (j / 7) * Math.PI * 2 + ci;
            const rr = 0.06 + (j % 3) * 0.055;
            const py = cy - (j / 7) * 0.26;
            const pos = [cx + Math.cos(a) * rr, py, cz + Math.sin(a) * rr];
            addBlossom3D(mb, mat4FromPosDir(pos, vNorm([Math.cos(a) * 0.5, -0.7, Math.sin(a) * 0.5]), j), {
              petals: 5, tiers: 1, petalLen: 0.11, petalWid: 0.07, shape: 'round',
              colBase: vDark, colTip: vLight, colCenter: hexToRgb('#fff2b8'), centerR: 0.018, tiltDeg: 52
            });
          }
        });
        break;
      }

      case 'moon_epiphyllum': { // 016 月下昙 — Flat arching epiphyllum stems + grand 3-tier snow-white lunar bloom!
        addMossAltarBase(mb, '#0f3338');
        const cb = hexToRgb('#184a48'), ct = hexToRgb('#3d857b');
        // Flat fleshy scalloped Epiphyllum cladode stems arching out in 3D
        [[-0.36, -0.5, 0.72], [0.38, 0.55, 0.76], [-0.15, -2.3, 0.65], [0.2, 2.2, 0.68]].forEach(([ox, yaw, len]) => {
          let m = mat4Translate(mat4Identity(), ox * 0.3, -0.74, 0);
          m = mat4RotY(m, yaw);
          m = mat4RotX(m, 0.42);
          mb.addLeafOrPetal({ xform: m, length: len, width: 0.19, thickness: 0.022, shape: 'lance', ruffle: 0.018, arch: 0.2, droop: 0.12, colBase: cb, colTip: ct, colMidrib: hexToRgb('#7bc2b2') });
        });
        // Continuous curved flower stalk + J-tube anchored smoothly into the moss base (zero air gap!)
        const tube = sampleBezier([0.04, -0.74, -0.04], [0.14, -0.24, 0.04], [0.12, 0.12, 0.18], [0.0, 0.28, 0.12], 15);
        mb.addTube(tube, 0.034, 0.042, cb, hexToRgb('#a8876c'), 10);
        let head = mat4Translate(mat4Identity(), 0, 0.3, 0.13);
        head = mat4RotX(head, 1.05);
        // Outer golden-amber narrow sepal halo
        addBlossom3D(mb, mat4Translate(head, 0, -0.02, 0), {
          petals: 12, tiers: 1, petalLen: 0.44, petalWid: 0.055, shape: 'lance',
          colBase: hexToRgb('#d9b46e'), colTip: hexToRgb('#fff3cf'), centerR: 0.05, tiltDeg: 80, arch: -0.05
        });
        // Magnificent 24-petal snow-white inner lunar petals + cascading golden stamens!
        addBlossom3D(mb, head, {
          petals: 12, tiers: 2, petalLen: 0.39, petalWid: 0.13, shape: 'ovate',
          colBase: hexToRgb('#dfF2ef'), colTip: hexToRgb('#ffffff'),
          colCenter: hexToRgb('#ffe680'), centerR: 0.065, tiltDeg: 62, arch: 0.1, cup: 0.038, stamens: 14
        });
        break;
      }

      case 'gilded_ginkgo': { // 017 鎏金银杏 — Sculpted dark 3D tree branch + 22 bilobed golden 3D fan leaves!
        addMossAltarBase(mb, '#183033');
        const bark = hexToRgb('#241c18'), barkHi = hexToRgb('#4a392c');
        const trunk = sampleBezier([-0.26, -0.76, -0.04], [-0.14, -0.22, 0.06], [0.04, 0.22, 0.06], [0.28, 0.62, -0.02], 15);
        mb.addTube(trunk, 0.064, 0.02, bark, barkHi, 12);
        const b1 = sampleBezier(trunk[7], [-0.24, 0.18, 0.12], [-0.36, 0.38, 0.1], [-0.42, 0.48, 0.02], 9);
        const b2 = sampleBezier(trunk[10], [0.14, 0.26, -0.14], [0.28, 0.36, -0.18], [0.38, 0.4, -0.12], 9);
        mb.addTube(b1, 0.03, 0.012, bark, barkHi, 9);
        mb.addTube(b2, 0.028, 0.012, bark, barkHi, 9);

        const gBase = hexToRgb('#c98a1e'), gTip = hexToRgb('#ffe678');
        const anchors = [trunk[8], trunk[10], trunk[12], trunk[13], trunk[14], trunk[15], b1[4], b1[6], b1[8], b1[9], b2[4], b2[7], b2[9]];
        anchors.forEach((p, idx) => {
          for (let s = 0; s < 2; s++) {
            let m = mat4Translate(mat4Identity(), p[0], p[1], p[2]);
            m = mat4RotY(m, idx * 1.45 + s * 2.2);
            m = mat4RotX(m, 0.65 + (idx % 3) * 0.25);
            mb.addLeafOrPetal({ xform: m, length: 0.25, width: 0.27, shape: 'fan', arch: 0.06, cup: 0.02, ruffle: 0.012, colBase: gBase, colTip: gTip, sss: 0.85, shine: 0.5 });
          }
        });
        break;
      }

      case 'ghost_orchid': { // 018 幽灵兰 — Dark forest trunk + clinging silvery 3D aerial roots + hovering twin-tailed ghost orchids!
        addMossAltarBase(mb, '#0e2d33');
        const bark = hexToRgb('#0e242c'), barkHi = hexToRgb('#244852'), rootC = hexToRgb('#8ccfc0');
        // Gnarled cypress trunk on the left
        const trunk = sampleBezier([-0.26, -0.76, -0.08], [-0.28, -0.2, -0.04], [-0.22, 0.3, -0.05], [-0.26, 0.76, -0.08], 14);
        mb.addTube(trunk, 0.095, 0.065, bark, barkHi, 12);
        // Radiating silvery-green 3D photosynthetic roots clinging & arching
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 1.5 - 0.8;
          const rPts = sampleBezier([-0.2, 0.08, 0.02], [-0.18 + Math.cos(a) * 0.14, 0.08 + Math.sin(a) * 0.18, 0.08], [-0.16 + Math.cos(a) * 0.26, 0.04 + Math.sin(a) * 0.32, 0.04], [-0.2 + Math.cos(a) * 0.28, -0.04 + Math.sin(a) * 0.38, -0.02], 9);
          mb.addTube(rPts, 0.015, 0.007, rootC, hexToRgb('#ccf7ec'), 7, 0.5);
        }
        // Two ethereal hovering Ghost Orchid blooms with signature long trailing twin tails!
        [[0.12, 0.32, 0.14, 1.0], [0.24, -0.04, 0.08, 0.76]].forEach(([gx, gy, gz, sc], gi) => {
          const ped = sampleBezier([-0.19, 0.08 - gi * 0.1, 0.03], [-0.02, gy + 0.05, 0.12], [gx - 0.05, gy, gz], [gx, gy, gz], 10);
          mb.addTube(ped, 0.01, 0.007, rootC, hexToRgb('#e2fff7'), 7);
          let hm = mat4Scale(mat4Translate(mat4Identity(), gx, gy, gz), sc, sc, sc);
          hm = mat4RotY(hm, -0.25);
          const wBase = hexToRgb('#d2f7ee'), wTip = hexToRgb('#ffffff');
          // 3 crisp narrow upper/lateral sepals
          [0, 1.9, -1.9].forEach((ang) => {
            let sm = mat4RotZ(hm, ang);
            sm = mat4RotX(sm, 0.25);
            mb.addLeafOrPetal({ xform: sm, length: 0.28, width: 0.065, shape: 'lance', arch: -0.05, colBase: wBase, colTip: wTip, sss: 0.9 });
          });
          // Broad white lip + two long graceful trailing ribbon tails!
          [-0.42, 0.42].forEach((ang) => {
            let tm = mat4RotZ(hm, Math.PI + ang);
            tm = mat4RotX(tm, 0.18);
            mb.addLeafOrPetal({ xform: tm, length: 0.48, width: 0.075, shape: 'ribbon', arch: 0.12, droop: 0.08, colBase: wTip, colTip: wBase, sss: 0.95 });
          });
          mb.addEllipsoid(hm, 0.045, 0.045, 0.035, hexToRgb('#9ef0d8'), wTip, 10, 8, 0.8);
        });
        break;
      }

      case 'wisteria': { // 019 紫藤 — Overhead twisted ancient vine + 7 cascading 3D conical violet blossom racemes!
        addMossAltarBase(mb, '#1e1c42');
        const bark = hexToRgb('#241c3d'), barkHi = hexToRgb('#4d3e73'), lb = hexToRgb('#356b5c'), lt = hexToRgb('#74b89b');
        // Arched arbor trunk rising on left and sweeping across the top canopy!
        const vine = sampleBezier([-0.34, -0.76, -0.08], [-0.38, 0.05, 0.06], [-0.26, 0.66, 0.08], [0.38, 0.64, -0.04], 18);
        mb.addTube(vine, 0.062, 0.024, bark, barkHi, 12);
        // Top canopy green leaflets
        [10, 12, 14, 16, 17].forEach((idx, li) => {
          const p = vine[idx];
          for (const s of [-1, 1]) {
            let m = mat4Translate(mat4Identity(), p[0], p[1] + 0.03, p[2]);
            m = mat4RotY(m, li + s * 1.2);
            m = mat4RotX(m, 1.0);
            mb.addLeafOrPetal({ xform: m, length: 0.22, width: 0.1, shape: 'lance', arch: 0.05, colBase: lb, colTip: lt });
          }
        });
        // 7 Hanging 3D Wisteria Racemes (cascading grape-like cones of violet->lilac->pale florets!)
        const wTop = hexToRgb('#7f5de0'), wMid = hexToRgb('#b698f7'), wTip = hexToRgb('#f0e3ff');
        const drops = [
          [-0.22, 0.6, 0.1, 0.68], [-0.05, 0.64, 0.04, 0.82], [0.14, 0.63, 0.12, 0.74],
          [0.28, 0.61, -0.04, 0.62], [0.04, 0.62, -0.14, 0.7], [-0.14, 0.58, -0.1, 0.58], [0.22, 0.58, 0.02, 0.54]
        ];
        drops.forEach(([rx, ry, rz, len], di) => {
          mb.addTube([[rx, ry, rz], [rx, ry - len, rz]], 0.009, 0.004, lt, wMid, 6);
          const steps = 11;
          for (let k = 0; k < steps; k++) {
            const t = k / (steps - 1); // 0 top (wide, deep violet) -> 1 bottom tip (narrow, pale lilac)
            const y = ry - 0.05 - t * (len - 0.06);
            const rad = (1 - t * 0.72) * 0.072;
            const c = t < 0.5 ? mixRgb(wTop, wMid, t * 2) : mixRgb(wMid, wTip, (t - 0.5) * 2);
            const petalsInWhorl = t > 0.75 ? 3 : 5;
            for (let p = 0; p < petalsInWhorl; p++) {
              const a = (p / petalsInWhorl) * Math.PI * 2 + k * 0.9 + di;
              const bx = rx + Math.cos(a) * rad * 0.55;
              const bz = rz + Math.sin(a) * rad * 0.55;
              mb.addEllipsoid(mat4Translate(mat4Identity(), bx, y, bz), rad * 0.62, rad * 0.72, rad * 0.62, mulRgb(c, 0.85), c, 8, 6, 0.85, 0.35);
            }
          }
        });
        break;
      }

      case 'world_tree': { // 020 世界树幼苗 — Luminous braided trunk + golden-emerald crown + 3D tilted celestial rings!
        addMossAltarBase(mb, '#113836');
        const rootC = hexToRgb('#54997d'), goldC = hexToRgb('#ffe28a'), leafG = hexToRgb('#7ee8be');
        // 3 braided luminous root-trunk strands twisting upward together!
        for (let s = 0; s < 3; s++) {
          const a0 = (s / 3) * Math.PI * 2;
          const pts = [];
          for (let k = 0; k <= 14; k++) {
            const t = k / 14;
            const r = (1 - t * 0.65) * 0.07 + (t > 0.75 ? (t - 0.75) * 0.3 : 0);
            const a = a0 + t * 3.4;
            pts.push([Math.cos(a) * r, -0.74 + t * 0.96, Math.sin(a) * r]);
          }
          mb.addTube(pts, 0.036, 0.018, rootC, goldC, 9, 0.55);
        }
        // Two large glowing cotyledon leaves mid-stem
        for (const side of [-1, 1]) {
          let m = mat4Translate(mat4Identity(), 0, -0.25, 0);
          m = mat4RotY(m, side > 0 ? 0.2 : Math.PI + 0.2);
          m = mat4RotX(m, 0.98);
          mb.addLeafOrPetal({ xform: m, length: 0.38, width: 0.24, shape: 'ovate', arch: 0.1, cup: 0.035, colBase: rootC, colTip: leafG, colMidrib: goldC, sss: 0.85 });
        }
        // Radiant golden-emerald World Tree canopy dome of 26 3D leaves!
        const cx = 0, cy = 0.36, cz = 0;
        for (let i = 0; i < 26; i++) {
          const t = i / 25;
          const a = i * 2.399963;
          const phi = 0.25 + t * 1.15;
          const dir = [Math.sin(phi) * Math.cos(a), Math.cos(phi) * 0.85 + 0.2, Math.sin(phi) * Math.sin(a)];
          const pos = vAdd([cx, cy, cz], vScale(vNorm(dir), 0.14 + t * 0.16));
          let m = mat4FromPosDir(pos, dir, i);
          mb.addLeafOrPetal({ xform: m, length: 0.22, width: 0.12, shape: 'ovate', arch: 0.04, colBase: leafG, colTip: goldC, sss: 0.92, shine: 0.55, uSegs: 5, vSegs: 7 });
        }
        // Twin tilted 3D Golden Celestial Astrolabe Rings orbiting the canopy!
        [[0.42, 0.28, 0.56], [-0.38, -0.24, 0.48]].forEach(([rx, rz, rad]) => {
          let rm = mat4Translate(mat4Identity(), 0, cy, 0);
          rm = mat4RotX(rm, rx);
          rm = mat4RotZ(rm, rz);
          const ringPts = [];
          for (let k = 0; k <= 36; k++) {
            const a = (k / 36) * Math.PI * 2;
            ringPts.push(transformPos(rm, [Math.cos(a) * rad, 0, Math.sin(a) * rad]));
          }
          mb.addTube(ringPts, 0.008, 0.008, goldC, hexToRgb('#b7f1e3'), 7, 0.95);
        });
        break;
      }

      case 'rosemary': { // 021 迷迭香 — Woody sprigs with radial whorls of 3D pine-like needles & pale-blue florets
        addCeramicPot(mb, '#857161');
        const stemC = hexToRgb('#5e483a'), nb = hexToRgb('#2f6952'), nt = hexToRgb('#6eb392'), fl = hexToRgb('#9fd4ff');
        [[-0.14, 0.05, -0.18, 1.0], [0.0, -0.03, 0.02, 1.2], [0.15, 0.06, 0.18, 0.96]].forEach(([ox, oz, lean, h], si) => {
          const pts = sampleBezier([ox, -0.46, oz], [ox + lean * 0.5, 0.0, oz], [ox + lean * 0.85, 0.45 * h, oz], [ox + lean, 0.82 * h, oz], 14);
          mb.addTube(pts, 0.024, 0.011, stemC, nb, 8);
          for (let k = 2; k <= 13; k++) {
            const p = pts[k];
            for (let w = 0; w < 4; w++) {
              let m = mat4Translate(mat4Identity(), p[0], p[1], p[2]);
              m = mat4RotY(m, (w / 4) * Math.PI * 2 + k * 0.6 + si);
              m = mat4RotX(m, 0.72);
              mb.addLeafOrPetal({ xform: m, length: 0.18, width: 0.042, shape: 'ribbon', arch: 0.04, colBase: nb, colTip: nt, uSegs: 4, vSegs: 6 });
            }
            if (k % 3 === 0) {
              const fp = [p[0] + (k % 2 ? 0.06 : -0.06), p[1] + 0.02, p[2] + 0.05];
              mb.addEllipsoid(mat4Translate(mat4Identity(), fp[0], fp[1], fp[2]), 0.032, 0.026, 0.032, hexToRgb('#6aaee6'), fl, 8, 6, 0.85);
            }
          }
        });
        break;
      }

      case 'coin_grass': { // 022 铜钱草 — Shallow water pond + 10 slender stalks topped by horizontal 3D round coin leaves!
        addWaterPondBase(mb, '#1b5957', -0.74);
        const stemC = hexToRgb('#2a6b48'), lb = hexToRgb('#3d9160'), lt = hexToRgb('#7ad496'), center = hexToRgb('#dcfae2');
        const coins = [
          [0.0, 0.46, 0.0, 0.25], [-0.28, 0.26, 0.16, 0.21], [0.28, 0.28, 0.12, 0.2],
          [-0.22, 0.1, -0.22, 0.19], [0.24, 0.14, -0.2, 0.21], [0.02, 0.02, 0.28, 0.18],
          [-0.36, -0.06, -0.04, 0.17], [0.36, -0.04, -0.02, 0.17], [0.0, 0.28, -0.18, 0.2]
        ];
        coins.forEach(([cx, cy, cz, r], i) => {
          const pts = sampleBezier([cx * 0.25, -0.72, cz * 0.25], [cx * 0.7, (cy - 0.72) * 0.5, cz * 0.7], [cx, cy - 0.12, cz], [cx, cy, cz], 9);
          mb.addTube(pts, 0.016, 0.011, stemC, lb, 8);
          // Peltate circular coin disc attached at its center!
          let m = mat4Translate(mat4Identity(), cx, cy, cz);
          m = mat4RotX(m, (i % 3 - 1) * 0.14);
          m = mat4RotZ(m, ((i + 1) % 3 - 1) * 0.14);
          mb.addLathe([
            [0.005, -0.012, center],
            [r * 0.45, 0.005, lt],
            [r * 0.92, -0.008, lb],
            [r, -0.018, lt],
            [r * 0.92, -0.024, mulRgb(lb, 0.8)],
            [0.005, -0.018, stemC]
          ], 24, m, 0.75, 0.45);
        });
        break;
      }

      case 'lithops': { // 023 生石花 — Desert bowl + cleft paired chubby 3D living-stone bodies + blooming white daisy!
        addCeramicPot(mb, '#7a5861', '#4a353b', -0.92, 1.05);
        const palettes = [
          ['#9e6e78', '#d9aab2'], ['#768a72', '#b5c9ae'], ['#a88272', '#e3bfa8'], ['#8c7388', '#c8b0c4']
        ];
        const cluster = [[0.0, -0.36, 0.04, 1.15, 0], [-0.23, -0.41, -0.08, 0.85, 1.1], [0.23, -0.41, -0.06, 0.86, -0.8], [0.02, -0.43, -0.22, 0.78, 2.2]];
        cluster.forEach(([lx, ly, lz, sc, yaw], idx) => {
          const [cB, cT] = palettes[idx % palettes.length].map(hexToRgb);
          // Paired split-stone lobes with central cleft!
          for (const side of [-1, 1]) {
            let m = mat4Translate(mat4Identity(), lx, ly, lz);
            m = mat4RotY(m, yaw);
            m = mat4Translate(m, side * 0.062 * sc, 0, 0);
            m = mat4RotZ(m, -side * 0.08);
            mb.addEllipsoid(m, 0.072 * sc, 0.12 * sc, 0.11 * sc, cB, cT, 14, 11, 0.55, 0.45);
          }
        });
        // White daisy flower emerging straight out of the main central stone fissure!
        mb.addTube([[0, -0.3, 0.04], [0, 0.06, 0.05]], 0.018, 0.014, hexToRgb('#7a946b'), hexToRgb('#a8c495'), 8);
        addBlossom3D(mb, mat4RotX(mat4Translate(mat4Identity(), 0, 0.07, 0.05), 0.35), {
          petals: 16, tiers: 1, petalLen: 0.22, petalWid: 0.045, shape: 'lance',
          colBase: hexToRgb('#f0e8f5'), colTip: hexToRgb('#ffffff'),
          colCenter: hexToRgb('#f7c948'), centerR: 0.052, tiltDeg: 74
        });
        break;
      }

      case 'lavender': { // 024 薰衣草 — Silvery foliage tuft + 7 radiating stalks crowned with 3D violet flower spikes!
        addMossAltarBase(mb, '#252c4a');
        const stemC = hexToRgb('#5f8772'), lb = hexToRgb('#4e7563'), v1 = hexToRgb('#7f5fd1'), v2 = hexToRgb('#cbb8ff');
        for (let i = 0; i < 12; i++) {
          let m = mat4RotY(mat4Translate(mat4Identity(), 0, -0.74, 0), (i / 12) * Math.PI * 2);
          m = mat4RotX(m, 0.95);
          mb.addLeafOrPetal({ xform: m, length: 0.36, width: 0.055, shape: 'ribbon', arch: 0.08, colBase: lb, colTip: stemC });
        }
        const spikes = [
          [0, 0, 0.68], [-0.22, 0.12, 0.56], [0.22, 0.1, 0.58],
          [-0.18, -0.18, 0.52], [0.2, -0.16, 0.54], [-0.32, -0.02, 0.46], [0.32, 0.0, 0.48]
        ];
        spikes.forEach(([sx, sz, h], si) => {
          const pts = sampleBezier([sx * 0.2, -0.74, sz * 0.2], [sx * 0.6, -0.2, sz * 0.6], [sx * 0.9, h * 0.5, sz * 0.9], [sx, h, sz], 12);
          mb.addTube(pts, 0.016, 0.009, lb, stemC, 8);
          // 6 whorls of 3D lavender calyx buds along upper spike
          for (let w = 0; w < 6; w++) {
            const wy = h - 0.26 + w * 0.052;
            const wr = 0.036 * (1 - w * 0.07);
            for (let b = 0; b < 4; b++) {
              const a = (b / 4) * Math.PI * 2 + w * 0.8 + si;
              mb.addEllipsoid(
                mat4Translate(mat4Identity(), sx + Math.cos(a) * wr, wy, sz + Math.sin(a) * wr),
                0.028, 0.038, 0.028, v1, v2, 8, 6, 0.82
              );
            }
          }
        });
        break;
      }

      case 'pitcher_plant': { // 025 猪笼草 — Glossy broad leaves + tendrils suspending 3 sculpted 3D Nepenthes pitcher traps!
        addMossAltarBase(mb, '#153b36');
        const lb = hexToRgb('#24614d'), lt = hexToRgb('#4ba37e'), tendrilC = hexToRgb('#87b068');
        const pBot = hexToRgb('#87b875'), pMid = hexToRgb('#e8a26e'), pTop = hexToRgb('#d95750'), lipC = hexToRgb('#9e3030');
        const traps = [[-0.36, 0.05, 0.14, 0.95], [0.36, 0.08, 0.1, 0.95], [0.02, 0.22, -0.24, 0.88]];
        traps.forEach(([tx, ty, tz, sc], idx) => {
          const yaw = Math.atan2(tx, tz);
          let lm = mat4RotY(mat4Translate(mat4Identity(), 0, -0.68, 0), yaw);
          lm = mat4RotX(lm, 0.82);
          mb.addLeafOrPetal({ xform: lm, length: 0.52, width: 0.22, shape: 'lance', arch: 0.12, droop: 0.06, colBase: lb, colTip: lt });
          const leafTip = transformPos(lm, [0, 0.52, 0.06]);
          mb.addTube(sampleBezier(leafTip, [tx, leafTip[1] - 0.14, tz], [tx, ty - 0.16, tz], [tx, ty - 0.06, tz], 10), 0.011, 0.01, lt, tendrilC, 7);
          // 3D Lathe Nepenthes Pitcher Vessel + Ribbed Peristome Collar + Overarching Lid!
          const pm = mat4Scale(mat4Translate(mat4Identity(), tx, ty - 0.06, tz), sc, sc, sc);
          mb.addLathe([
            [0.008, 0.0, pBot],
            [0.095, 0.06, pBot],
            [0.115, 0.15, pMid],
            [0.086, 0.26, pTop],
            [0.092, 0.34, pTop],
            [0.118, 0.365, hexToRgb('#f7d5a3')],
            [0.096, 0.38, lipC]
          ], 22, pm, 0.65, 0.55);
          // Pitcher lid arching over the mouth
          let lidM = mat4Translate(pm, 0, 0.38, -0.085);
          lidM = mat4RotX(lidM, 1.15);
          mb.addLeafOrPetal({ xform: lidM, length: 0.19, width: 0.17, shape: 'round', arch: 0.04, cup: 0.03, colBase: lipC, colTip: pTop, sss: 0.75 });
        });
        break;
      }

      case 'plumbago': { // 026 蓝雪花 — Arching emerald stems + 3 lush 3D spherical umbels of 5-petal ice-blue blooms!
        addMossAltarBase(mb, '#162d46');
        const stemC = hexToRgb('#356b58'), lt = hexToRgb('#5ba183'), bBase = hexToRgb('#4ea8de'), bTip = hexToRgb('#c9f0ff');
        const heads = [[-0.28, 0.24, 0.1, 0.88], [0.02, 0.54, 0.04, 1.05], [0.3, 0.22, -0.06, 0.86]];
        heads.forEach(([hx, hy, hz, sc], hi) => {
          const pts = sampleBezier([0, -0.74, 0], [hx * 0.5, -0.2, hz * 0.5], [hx * 0.9, hy - 0.2, hz], [hx, hy, hz], 11);
          mb.addTube(pts, 0.022, 0.012, stemC, lt, 8);
          for (const k of [4, 7]) {
            let lm = mat4RotY(mat4Translate(mat4Identity(), pts[k][0], pts[k][1], pts[k][2]), hi * 2 + k);
            lm = mat4RotX(lm, 0.95);
            mb.addLeafOrPetal({ xform: lm, length: 0.22, width: 0.12, arch: 0.05, colBase: stemC, colTip: lt });
          }
          for (let j = 0; j < 8; j++) {
            const a = (j / 8) * Math.PI * 2;
            const ny = j === 0 ? 1 : 0.35;
            const rr = j === 0 ? 0 : 0.85;
            const dir = vNorm([Math.cos(a) * rr, ny, Math.sin(a) * rr]);
            const pos = vAdd([hx, hy, hz], vScale(dir, 0.11 * sc));
            addBlossom3D(mb, mat4FromPosDir(pos, dir, j), {
              petals: 5, tiers: 1, petalLen: 0.13 * sc, petalWid: 0.075 * sc, shape: 'ovate',
              colBase: bBase, colTip: bTip, colCenter: hexToRgb('#1d6396'), centerR: 0.018, tiltDeg: 78
            });
          }
        });
        break;
      }

      case 'witch_hazel': { // 027 金缕梅 — Gnarled winter branches studded with crinkly amber-gold 3D ribbon clusters!
        addMossAltarBase(mb, '#242422');
        const bark = hexToRgb('#33231a'), barkHi = hexToRgb('#593f30');
        const bMain = sampleBezier([-0.18, -0.76, 0], [-0.1, -0.22, 0.06], [0.06, 0.24, 0.04], [0.24, 0.66, -0.04], 15);
        const bLeft = sampleBezier(bMain[6], [-0.26, 0.08, 0.1], [-0.38, 0.32, 0.08], [-0.44, 0.48, 0.0], 10);
        const bBack = sampleBezier(bMain[9], [0.14, 0.22, -0.14], [0.28, 0.34, -0.2], [0.38, 0.42, -0.14], 9);
        mb.addTube(bMain, 0.056, 0.018, bark, barkHi, 11);
        mb.addTube(bLeft, 0.03, 0.012, bark, barkHi, 9);
        mb.addTube(bBack, 0.028, 0.012, bark, barkHi, 8);
        const gBase = hexToRgb('#d98a18'), gTip = hexToRgb('#fff08a'), calC = hexToRgb('#a82c24');
        [bMain[9], bMain[12], bMain[14], bLeft[5], bLeft[8], bLeft[10], bBack[5], bBack[8]].forEach((pos, idx) => {
          const dir = vNorm([(idx % 3) - 1, 0.85, ((idx + 1) % 3) - 0.7]);
          addBlossom3D(mb, mat4FromPosDir(pos, dir, idx), {
            petals: 8, tiers: 1, petalLen: 0.2, petalWid: 0.045, shape: 'ribbon',
            arch: 0.09, droop: 0.05, ruffle: 0.018,
            colBase: gBase, colTip: gTip, colCenter: calC, centerR: 0.034, tiltDeg: 66
          });
        });
        break;
      }

      case 'astral_fern': // 028 琉璃星蕨 — 7 arching 3D pinnate translucent emerald fern fronds + golden orbital ring!
      default: {
        addMossAltarBase(mb, '#0e3634');
        const rachisC = hexToRgb('#1b473e'), fBase = hexToRgb('#128268'), fTip = hexToRgb('#b6fce5');
        for (let f = 0; f < 7; f++) {
          const yaw = (f / 7) * Math.PI * 2 + 0.2;
          const tall = f % 2 === 0 ? 1.05 : 0.82;
          const rm = mat4RotY(mat4Identity(), yaw);
          const pts = sampleBezier(
            transformPos(rm, [0, -0.73, 0.02]),
            transformPos(rm, [0, -0.2, 0.14 * tall]),
            transformPos(rm, [0, 0.34 * tall, 0.32 * tall]),
            transformPos(rm, [0, 0.58 * tall, 0.52 * tall]),
            14
          );
          mb.addTube(pts, 0.018, 0.007, rachisC, fBase, 7);
          for (let k = 3; k <= 13; k++) {
            const p = pts[k];
            const sc = (1 - (k / 15) * 0.48) * tall;
            for (const s of [-1, 1]) {
              let pm = mat4Translate(mat4Identity(), p[0], p[1], p[2]);
              pm = mat4RotY(pm, yaw + s * 1.18);
              pm = mat4RotX(pm, 0.92);
              mb.addLeafOrPetal({
                xform: pm, length: 0.19 * sc, width: 0.15 * sc, shape: 'fan',
                arch: 0.04, cup: 0.015, colBase: fBase, colTip: fTip, sss: 0.95, shine: 0.5, uSegs: 5, vSegs: 6
              });
            }
          }
        }
        break;
      }
    }

    // Add 10 delicate floating 3D golden starlight motes around the sculpture
    const sporeC = hexToRgb('#ffe9a6');
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 * 1.6;
      const r = 0.45 + (i % 3) * 0.09;
      const y = -0.35 + (i / 10) * 0.95;
      mb.addEllipsoid(
        mat4Translate(mat4Identity(), Math.cos(a) * r, y, Math.sin(a) * r),
        0.0085, 0.0085, 0.0085, sporeC, [1, 1, 0.95], 6, 5, 1.0, 0.9
      );
    }

    return mb;
  }

  // --- WebGL Shaders (Subsurface Botanical Translucency + Moonlight Rim Fresnel + Specular) ---
  const VS_SRC = `
    attribute vec3 aPos;
    attribute vec3 aNor;
    attribute vec3 aCol;
    attribute vec2 aMat;
    uniform mat4 uProj;
    uniform mat4 uView;
    uniform mat4 uModel;
    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec3 vColor;
    varying vec2 vMat;
    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vNormal = normalize(mat3(uModel) * aNor);
      vColor = aCol;
      vMat = aMat;
      gl_Position = uProj * uView * wp;
    }
  `;

  const FS_SRC = `
    precision mediump float;
    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec3 vColor;
    varying vec2 vMat;
    uniform vec3 uEye;
    uniform vec3 uRimCol;
    void main() {
      vec3 N = normalize(vNormal);
      if (!gl_FrontFacing) N = -N;
      vec3 V = normalize(uEye - vWorldPos);

      // Key warm moonlight + cool conservatory sky fill + warm ground bounce
      vec3 L1 = normalize(vec3(0.55, 0.78, 0.62));
      vec3 L2 = normalize(vec3(-0.65, 0.35, -0.45));

      float ndl1 = max(0.0, dot(N, L1));
      float wrap = max(0.0, (dot(N, L1) + 0.45) / 1.45);
      float ndl2 = max(0.0, dot(N, L2));

      // Botanical subsurface scattering (back-lit petals & leaves glow softly!)
      float sssWeight = vMat.x;
      float backLight = pow(max(0.0, dot(V, -L1 + N * 0.35)), 2.4) * sssWeight;
      float thinGlow = max(0.0, -dot(N, L1)) * 0.42 * sssWeight;

      // Soft Blinn-Phong specular
      vec3 H = normalize(L1 + V);
      float spec = pow(max(0.0, dot(N, H)), 26.0) * vMat.y * 0.42;

      // Fresnel rim halo
      float fres = pow(1.0 - max(0.0, dot(N, V)), 2.7);

      // Vertical ambient gradient (subtle AO near soil base)
      float hemi = clamp((vWorldPos.y + 1.0) * 0.52, 0.0, 1.0);
      vec3 amb = mix(vec3(0.16, 0.22, 0.22), vec3(0.38, 0.44, 0.42), hemi);

      vec3 col = vColor * (amb + wrap * vec3(0.94, 0.91, 0.82) + ndl2 * vec3(0.18, 0.28, 0.30));
      col += vColor * (backLight * 0.68 + thinGlow) * vec3(1.05, 0.96, 0.82);
      col += vec3(1.0, 0.96, 0.86) * spec;
      col += uRimCol * fres * (0.28 + sssWeight * 0.24);

      // Gentle filmic tone mapping
      col = col / (1.0 + col * 0.16);
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compileShader(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('Shader error:', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  let activeCleanup = null;

  // Mount interactive 360° WebGL 3D botanical viewer into container
  function mountViewer(canvas, plant) {
    if (activeCleanup) { activeCleanup(); activeCleanup = null; }
    if (!canvas || !plant) return null;

    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!gl) return null;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VS_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FS_SRC);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const mb = buildSpeciesMesh(plant.id);
    const uintExt = gl.getExtension('OES_element_index_uint');

    function makeBuf(target, arr, usage = gl.STATIC_DRAW) {
      const b = gl.createBuffer();
      gl.bindBuffer(target, b);
      gl.bufferData(target, arr, usage);
      return b;
    }

    const bPos = makeBuf(gl.ARRAY_BUFFER, new Float32Array(mb.pos));
    const bNor = makeBuf(gl.ARRAY_BUFFER, new Float32Array(mb.nor));
    const bCol = makeBuf(gl.ARRAY_BUFFER, new Float32Array(mb.col));
    const bMat = makeBuf(gl.ARRAY_BUFFER, new Float32Array(mb.mat));
    const indexType = uintExt ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
    const bIdx = makeBuf(gl.ELEMENT_ARRAY_BUFFER, uintExt ? new Uint32Array(mb.idx) : new Uint16Array(mb.idx));
    const indexCount = mb.idx.length;

    const locPos = gl.getAttribLocation(prog, 'aPos');
    const locNor = gl.getAttribLocation(prog, 'aNor');
    const locCol = gl.getAttribLocation(prog, 'aCol');
    const locMat = gl.getAttribLocation(prog, 'aMat');
    const uProj = gl.getUniformLocation(prog, 'uProj');
    const uView = gl.getUniformLocation(prog, 'uView');
    const uModel = gl.getUniformLocation(prog, 'uModel');
    const uEye = gl.getUniformLocation(prog, 'uEye');
    const uRimCol = gl.getUniformLocation(prog, 'uRimCol');

    const rimMap = { SSR: '#f8dc8c', SR: '#cfa8f7', R: '#8bc8ed', N: '#9ad1b3' };
    const rimRgb = hexToRgb(rimMap[plant.rarity] || '#9ad1b3');

    // Calm composed 3/4 initial camera angle (NO automatic figure-8 wobble!)
    let yaw = -0.32;       // ~ -18° horizontal so 3D depth is clear immediately
    let pitch = 0.24;      // ~ +14° slight top-down conservatory view
    let dist = 2.85;
    let dragging = false, lastX = 0, lastY = 0;
    let destroyed = false;

    function render() {
      if (destroyed) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(10, Math.floor((canvas.clientWidth || 250) * dpr));
      const h = Math.max(10, Math.floor((canvas.clientHeight || 330) * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.enable(gl.DEPTH_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.useProgram(prog);
      const eye = [
        Math.cos(pitch) * Math.sin(yaw) * dist,
        Math.sin(pitch) * dist - 0.04,
        Math.cos(pitch) * Math.cos(yaw) * dist
      ];
      const proj = mat4Perspective(38 * Math.PI / 180, w / h, 0.1, 20.0);
      const view = mat4LookAt(eye, [0, -0.08, 0], [0, 1, 0]);
      const model = mat4Identity();

      gl.uniformMatrix4fv(uProj, false, proj);
      gl.uniformMatrix4fv(uView, false, view);
      gl.uniformMatrix4fv(uModel, false, model);
      gl.uniform3fv(uEye, new Float32Array(eye));
      gl.uniform3fv(uRimCol, new Float32Array(rimRgb));

      gl.bindBuffer(gl.ARRAY_BUFFER, bPos);
      gl.enableVertexAttribArray(locPos);
      gl.vertexAttribPointer(locPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, bNor);
      gl.enableVertexAttribArray(locNor);
      gl.vertexAttribPointer(locNor, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, bCol);
      gl.enableVertexAttribArray(locCol);
      gl.vertexAttribPointer(locCol, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, bMat);
      gl.enableVertexAttribArray(locMat);
      gl.vertexAttribPointer(locMat, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIdx);
      gl.drawElements(gl.TRIANGLES, indexCount, indexType, 0);
    }

    const onDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      yaw -= dx * 0.012; // Full 360° unrestricted horizontal orbit!
      pitch = Math.max(-0.45, Math.min(1.18, pitch + dy * 0.01));
      requestAnimationFrame(render);
    };
    const onUp = () => { dragging = false; };
    const onWheel = (e) => {
      e.preventDefault();
      dist = Math.max(1.85, Math.min(4.2, dist + (e.deltaY > 0 ? 0.18 : -0.18)));
      requestAnimationFrame(render);
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    requestAnimationFrame(render);

    activeCleanup = () => {
      destroyed = true;
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('wheel', onWheel);
    };
    return { render, resetView() { yaw = -0.32; pitch = 0.24; dist = 2.85; requestAnimationFrame(render); } };
  }

  return { buildSpeciesMesh, mountViewer };
})();
