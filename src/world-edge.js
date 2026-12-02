// The world's edge: what the player sees past the mapped York Keele campus.
// Reads actual dtmMeta/outMeta bounds from window.stanford or falls back to Keele defaults,
// extending flat North York / Vaughan surroundings with Toronto autumn trees and low houses.
import { U, FOG, TOON, rng } from './kit.js';

const REACH = 2400;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z) => {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const inRect = (R, x, z, pad = 0) => x > R.x0 - pad && x < R.x1 + pad && z > R.z0 - pad && z < R.z1 + pad;
const outside = (R, x, z) => Math.hypot(Math.max(R.x0 - x, 0, x - R.x1), Math.max(R.z0 - z, 0, z - R.z1));

export function worldEdge(ctx) {
  const { THREE, heightAt, scene, world, addSeg } = ctx;
  let done = false;
  return () => { if (done) return; done = true; try { make(); } catch (e) { console.error('world edge failed', e); } };

  function make() {
    const t0 = performance.now(), S = globalThis.stanford, data = S?.data;
    const GO = S?.GO ?? { x0: -3460, x1: 3540, z0: -3160, z1: 3160 };
    const GI = S?.GI ?? { x0: -1400, x1: 1400, z0: -1400, z1: 1400 };
    const MAP = { x0: -1400, x1: 1400, z0: -1400, z1: 1400 };

    const H = (x, z) => heightAt(Math.min(GO.x1, Math.max(GO.x0, x)), Math.min(GO.z1, Math.max(GO.z0, z)));
    const painted = (x, z) => {
      const n = noise(x / 800 + 3.1, z / 800) * 0.6 + noise(x / 350, z / 350 + 9.7) * 0.4;
      return (n - 0.5) * 14 - 4;
    };
    const ground = (x, z) => {
      const d = outside(GO, x, z); if (d <= 0) return H(x, z);
      const w = smooth(120, 1100, d) * smooth(REACH + 40, REACH + 700, Math.hypot(x, z));
      return H(x, z) + (painted(x, z) - H(x, z)) * w;
    };

    const C = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
    const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const FIELD = C('#8b7b52'), FIELD2 = C('#9c824c'), TOWN = C('#5d6e46'), PARK = C('#6a7c48'), WOODMASS = C('#8f542a');
    const landColour = (x, z) => {
      const d = outside(GO, x, z);
      let c = mix3(FIELD, FIELD2, noise(x / 300, z / 300));
      const wood = smooth(0.55, 0.78, noise(x / 480 + 4, z / 480));
      const town = mix3(TOWN, PARK, noise(x / 400 + 8, z / 400));
      c = mix3(c, town, smooth(60, 700, d) * 0.85);
      c = mix3(c, WOODMASS, wood * smooth(120, 800, d) * 0.75);
      return c;
    };

    const P = [], COL = [], K = [], IDX = [];
    {
      const D = [-40, 0, 80, 200, 360, 560, 820, 1150, 1550, 2000, 2500, 3000, 3600, 4200, 4800];
      const nu = Math.max(20, Math.round((GO.x1 - GO.x0) / 100)), nv = Math.max(20, Math.round((GO.z1 - GO.z0) / 100)), cols = 2 * (nu + nv);
      const ring = (d, k) => {
        const x0 = GO.x0 - d, x1 = GO.x1 + d, z0 = GO.z0 - d, z1 = GO.z1 + d;
        if (k < nu) return [x0 + (x1 - x0) * k / nu, z0];
        if (k < nu + nv) return [x1, z0 + (z1 - z0) * (k - nu) / nv];
        if (k < 2 * nu + nv) return [x1 - (x1 - x0) * (k - nu - nv) / nu, z1];
        return [x0, z1 - (z1 - z0) * (k - 2 * nu - nv) / nv];
      };
      for (let r = 0; r < D.length; r++) for (let k = 0; k < cols; k++) {
        const [x, z] = ring(D[r], k);
        let y = ground(x, z);
        if (r === 0) y -= 5;
        else if (r === 1) y -= 0.25;
        P.push(x, y, z); COL.push(...landColour(x, z)); K.push(0);
      }
      for (let r = 0; r < D.length - 1; r++) for (let k = 0; k < cols; k++) {
        const a = r * cols + k, b = r * cols + (k + 1) % cols, c = a + cols, d = b + cols;
        IDX.push(a, b, c, b, d, c);
      }
    }
    const apronGeo = new THREE.BufferGeometry();
    apronGeo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    apronGeo.setAttribute('color', new THREE.Float32BufferAttribute(COL, 3));
    apronGeo.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1));
    apronGeo.setIndex(IDX); apronGeo.computeVertexNormals();

    const CELL = 10, nx = Math.ceil((GO.x1 - GO.x0) / CELL), nz = Math.ceil((GO.z1 - GO.z0) / CELL), taken = new Uint8Array(nx * nz);
    const stamp = (x, z, r) => {
      const i0 = Math.max(0, Math.floor((x - r - GO.x0) / CELL)), i1 = Math.min(nx - 1, Math.floor((x + r - GO.x0) / CELL));
      const j0 = Math.max(0, Math.floor((z - r - GO.z0) / CELL)), j1 = Math.min(nz - 1, Math.floor((z + r - GO.z0) / CELL));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) taken[j * nx + i] = 1;
    };
    const free = (x, z, r = 0) => {
      if (!inRect(GO, x, z)) return true;
      for (const [dx, dz] of r ? [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]] : [[0, 0]]) {
        const i = Math.floor((x + dx - GO.x0) / CELL), j = Math.floor((z + dz - GO.z0) / CELL);
        if (i >= 0 && j >= 0 && i < nx && j < nz && taken[j * nx + i]) return false;
      }
      return true;
    };
    for (const rd of data?.roads ?? []) for (let i = 2; i + 3 < rd.length; i += 2) {
      const ax = rd[i] / 10, az = rd[i + 1] / 10, bx = rd[i + 2] / 10, bz = rd[i + 3] / 10, L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 8));
      if (inRect(MAP, ax, az, -60) && inRect(MAP, bx, bz, -60)) continue;
      for (let k = 0; k <= n; k++) stamp(ax + (bx - ax) * k / n, az + (bz - az) * k / n, 9);
    }
    for (const b of data?.buildings ?? []) { const r = b.r[0]; for (let i = 0; i < r.length; i += 2) stamp(r[i] / 10, r[i + 1] / 10, 10); }

    const BIN = { P: [], N: [], C: [] }, binOf = () => BIN;
    const ico = new THREE.IcosahedronGeometry(1, 0).toNonIndexed().attributes.position.array, octa = new THREE.OctahedronGeometry(1, 0).toNonIndexed().attributes.position.array;
    const r = rng(2026);
    let nTree = 0, nHouse = 0;
    const lump = (b, sphere, x, y, z, rx, ry, col, seed) => {
      for (let i = 0; i < sphere.length; i += 3) {
        const ux = sphere[i], uy = sphere[i + 1], uz = sphere[i + 2], k = 0.82 + 0.36 * hash(ux * 7.3 + seed, uy * 3.1 + uz * 5.7);
        b.P.push(x + ux * rx * k, y + uy * ry * k, z + uz * rx * k); b.N.push(ux, uy * 1.2 + 0.25, uz);
        const sh = uy < -0.25 ? 0.55 : uy < 0.35 ? 0.8 : 1.04; b.C.push(col[0] * sh, col[1] * sh, col[2] * sh);
      }
    };
    const TRUNK = C('#4a3a2e');
    const trunk = (b, x, y0, y1, z, w) => {
      for (let k = 0; k < 3; k++) {
        const a0 = k * 2.094, a1 = a0 + 2.094, x0 = x + Math.cos(a0) * w, z0 = z + Math.sin(a0) * w, x1 = x + Math.cos(a1) * w, z1 = z + Math.sin(a1) * w, am = a0 + 1.047;
        b.P.push(x0, y0, z0, x1, y1, z1, x1, y0, z1, x0, y0, z0, x0, y1, z0, x1, y1, z1);
        for (let q = 0; q < 6; q++) { b.N.push(Math.cos(am), 0, Math.sin(am)); b.C.push(...TRUNK); }
      }
    };
    const LEAF = {
      autumn: ['#9e241b', '#c4511a', '#d68f20', '#c8a828', '#874622', '#4c6630'],
      fir: ['#1e382e', '#26473a'],
    };
    const tree = (x, z, kind, far) => {
      const y = ground(x, z), b = binOf(x, z), pal = LEAF[kind], col = C(pal[Math.floor(r() * pal.length)]), seed = r() * 100;
      const near = !far, walk = Math.hypot(x, z) < REACH + 60;
      if (kind === 'fir') {
        const h = 15 + r() * 10, w = 2.4 + r() * 1.2;
        for (let k = 0; k < 6; k++) {
          const a0 = k * 1.0472, a1 = a0 + 1.0472;
          b.P.push(x + Math.cos(a1) * w, y + 2.5, z + Math.sin(a1) * w, x + Math.cos(a0) * w, y + 2.5, z + Math.sin(a0) * w, x, y + h, z);
          b.N.push(Math.cos(a1), 0.3, Math.sin(a1), Math.cos(a0), 0.3, Math.sin(a0), Math.cos(a0 + 0.52), 0.6, Math.sin(a0 + 0.52));
          b.C.push(...mix3(col, [0, 0, 0], 0.25), ...mix3(col, [0, 0, 0], 0.25), ...col);
        }
        if (near) { trunk(b, x, y - 0.5, y + 3, z, 0.38); if (walk) addSeg(x, z, x, z, 0.45, y + 6); }
      } else {
        const rx = (3.4 + r() * 2.6) * (far ? 1.5 : 1), ry = rx * 0.8, h = ry * 2 + 2.0 + r() * 2.2;
        lump(b, near ? ico : octa, x, y + h - ry, z, rx, ry, col, seed);
        if (near) {
          const t = r() * 6.28, q = 0.62 + r() * 0.16, lo = [col[0] * 0.88, col[1] * 0.92, col[2] * 0.94];
          lump(b, octa, x + Math.cos(t) * rx * 0.75, y + h - ry * 1.3, z + Math.sin(t) * rx * 0.75, rx * q, ry * q, lo, seed + 3);
          trunk(b, x, y - 0.5, y + h - ry * 1.2, z, 0.34); if (walk) addSeg(x, z, x, z, 0.4, y + 3);
        }
      }
      nTree++;
    };
    const WALLS = ['#9e513e', '#8e4838', '#b57b5b', '#cbc5b8', '#d5cfc2', '#b8b2a6'].map(C), ROOFS = ['#4c4f54', '#5c554e', '#43464b', '#665b52'].map(C);
    const house = (x, z, rot, w, d, h, flat) => {
      const b = binOf(x, z), c = Math.cos(rot), s = Math.sin(rot), q = (u, v) => [x + u * c - v * s, z + u * s + v * c];
      const ring = [q(-w, -d), q(w, -d), q(w, d), q(-w, d)], g = Math.min(...ring.map(p => ground(p[0], p[1]))) - 0.4, top = Math.max(...ring.map(p => ground(p[0], p[1]))) + h;
      const wc = WALLS[Math.floor(r() * WALLS.length)], rc = flat ? C('#a8a49c') : ROOFS[Math.floor(r() * ROOFS.length)];
      const quad = (a, b2, c2, d2, n, col) => { b.P.push(...a, ...b2, ...c2, ...a, ...c2, ...d2); for (let k = 0; k < 6; k++) { b.N.push(...n); b.C.push(...col); } };
      for (let k = 0; k < 4; k++) {
        const A = ring[k], B = ring[(k + 1) % 4], L = Math.hypot(B[0] - A[0], B[1] - A[1]);
        quad([A[0], g, A[1]], [A[0], top, A[1]], [B[0], top, B[1]], [B[0], g, B[1]], [(B[1] - A[1]) / L, 0, -(B[0] - A[0]) / L], wc);
        if (Math.hypot(x, z) < REACH + 60) addSeg(A[0], A[1], B[0], B[1]);
      }
      if (flat) quad([ring[0][0], top, ring[0][1]], [ring[3][0], top, ring[3][1]], [ring[2][0], top, ring[2][1]], [ring[1][0], top, ring[1][1]], [0, 1, 0], rc);
      else {
        const e = 0.5, rise = Math.min(w, d) * 0.45, E = [q(-w - e, -d - e), q(w + e, -d - e), q(w + e, d + e), q(-w - e, d + e)].map(p => [p[0], top - 0.1, p[1]]);
        const long = w > d, i = Math.max(0.5, Math.abs(w - d)), R0 = long ? q(-i, 0) : q(0, -i), R1 = long ? q(i, 0) : q(0, i), A = [R0[0], top + rise, R0[1]], B = [R1[0], top + rise, R1[1]];
        const face = (p0, p1, p2, p3) => {
          const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2], vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
          let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const l = Math.hypot(...n) || 1; n = n.map(v => v / l * (n[1] < 0 ? -1 : 1));
          b.P.push(...p0, ...p1, ...p2); if (p3) b.P.push(...p0, ...p2, ...p3);
          for (let k = 0; k < (p3 ? 6 : 3); k++) { b.N.push(...n); b.C.push(...rc); }
        };
        if (long) { face(E[0], E[1], B, A); face(E[2], E[3], A, B); face(E[1], E[2], B, null); face(E[3], E[0], A, null); }
        else { face(E[1], E[2], B, A); face(E[3], E[0], A, B); face(E[0], E[1], A, null); face(E[2], E[3], B, null); }
      }
      stamp(x, z, Math.max(w, d) + 2); nHouse++;
    };

    // North York / Vaughan street grid (~15 deg alignment) outside Keele Campus
    const GRID = -0.26, gc = Math.cos(GRID), gs = Math.sin(GRID), X0 = GO.x0 - 700, X1 = GO.x1 + 700, Z0 = GO.z0 - 700, Z1 = GO.z1 + 700;
    for (let v = -4200; v < 4200; v += 45) for (let u = -4200; u < 4200; u += 28) {
      const um = ((u % 140) + 140) % 140, row = ((Math.round(v / 45) % 2) + 2) % 2; if (um < 22) continue;
      const x = u * gc - (v + (row ? -7 : 7)) * gs + (r() - 0.5) * 3, z = u * gs + (v + (row ? -7 : 7)) * gc + (r() - 0.5) * 3, keep = r(), big = r();
      if (x < X0 || x > X1 || z < Z0 || z > Z1 || inRect(MAP, x, z, 40)) continue;
      const d = outside(GO, x, z);
      if (d > 40 || keep > 0.45 || !free(x, z, 10)) continue;
      if (Math.abs(ground(x + 8, z) - ground(x - 8, z)) + Math.abs(ground(x, z + 8) - ground(x, z - 8)) > 5) continue;
      if (x > 1400 || z < -1400) house(x, z, GRID, 14 + big * 14, 10 + r() * 8, 7 + r() * 5, true); // Keele / Steeles commercial-industrial
      else house(x, z, GRID + (r() - 0.5) * 0.06, 5.5 + big * 3.5, 4.2 + r() * 1.6, big > 0.7 ? 6.5 : 3.8 + r() * 1.0, false);
    }

    for (let z = Z0; z < Z1; z += 36) for (let x = X0; x < X1; x += 36) {
      const px = x + r() * 36, pz = z + r() * 36, roll = r(), kindRoll = r();
      if (inRect(GI, px, pz, 8)) continue;
      const d = outside(GO, px, pz), far = d > 60 || Math.hypot(px, pz) > REACH + 150;
      const thin = 1 - 0.85 * smooth(150, 800, d);
      const p = 0.28 * thin;
      if (roll < p && free(px, pz, 5)) tree(px, pz, kindRoll < 0.1 ? 'fir' : 'autumn', far);
    }

    const mat = new THREE.ShaderMaterial({
      uniforms: { ...U },
      vertexShader: /* glsl */`attribute vec3 color; attribute float aK; varying vec3 vWorld, vN, vCol; varying float vK;
        void main(){ vWorld = position; vN = normal; vCol = color; vK = aK; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */`${FOG}
        uniform vec3 uLightDir, uShadeColor, uSunTint; uniform float uShade;
        ${TOON}
        varying vec3 vWorld, vN, vCol; varying float vK;
        float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
        void main(){
          vec3 col = vCol, n = normalize(vN);
          if (vK < 0.5) {
            vec2 p = vWorld.xz; float p120 = vn(p / 120.0), p45 = vn(p / 45.0 + 7.0);
            col *= mix(vec3(1.04, 1.0, 0.9), vec3(0.94, 1.0, 1.04), p120 * 0.7 + p45 * 0.3) * (0.93 + 0.12 * p45);
            float broad = vn(p / 310.0 + 3.0) + 0.25 * (p120 - 0.5);
            col *= 0.9 + 0.09 * smoothstep(0.36, 0.42, broad) + 0.09 * smoothstep(0.58, 0.64, broad);
          }
          col = toonShade(col, n, dot(n, uLightDir), 1.0, uShade);
          gl_FragColor = vec4(applyFog(col, vWorld), 1.0);
        }`,
    });
    const ap = apronGeo.toNonIndexed(), n0 = ap.attributes.position.count, n1 = BIN.P.length / 3, geo = new THREE.BufferGeometry();
    const join = (name, a, b, size) => { const o = new Float32Array((n0 + n1) * size); o.set(a); o.set(b, n0 * size); geo.setAttribute(name, new THREE.BufferAttribute(o, size)); };
    join('position', ap.attributes.position.array, BIN.P, 3); join('normal', ap.attributes.normal.array, BIN.N, 3); join('color', ap.attributes.color.array, BIN.C, 3);
    join('aK', new Float32Array(n0), new Float32Array(n1).fill(1), 1);
    const mesh = new THREE.Mesh(geo, mat), meshes = [mesh], tris = (n0 + n1) / 3;
    mesh.frustumCulled = false; mesh.name = 'world edge'; mesh.matrixAutoUpdate = false; scene.add(mesh); world.noCast?.push(mesh);
    if (S?.layers) S.layers.edge = meshes;
    globalThis.worldEdgeStats = { ms: Math.round(performance.now() - t0), meshes: meshes.length, tris: Math.round(tris), trees: nTree, houses: nHouse };
  }
}
