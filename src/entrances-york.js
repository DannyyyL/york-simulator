// York University (Keele Campus) building entrances: 128 OSM-verified outward-facing doors
// rendered with 5 instanced draw calls + a ray-box interior parallax lobby shader behind the glass.
// Each entry: [x, z, nx, nz, isMain] (world metres, unit outward wall normal, 1 = grand main entrance).
const ENTRANCES = [[223.74,-7.34,-0.475,-0.88,1],[-253.56,117.55,0.955,-0.295,1],[-353.21,124.77,0.96,-0.279,1],[-268.18,-18.09,0.292,0.956,1],[22.55,-66.23,0.299,0.954,1],[152.11,-25.5,-0.855,-0.519,1],[-605.01,-76.14,0.297,0.955,1],[-41.87,-401.28,-0.955,0.298,1],[-160.63,289.07,0.94,-0.342,0],[-178.51,232.79,0.953,-0.303,0],[-249.04,237.5,-0.295,-0.955,0],[-111.35,-264.69,-0.954,0.299,0],[-690.32,-407.68,-0.974,0.227,0],[-335.59,2.97,0.298,0.955,0],[-307.03,-5.95,0.298,0.955,0],[-573.43,29.38,0.296,0.955,0],[-56.68,221.35,-0.952,0.307,0],[-598.87,-366.4,-0.365,0.931,0],[-434.95,-38.65,-0.329,-0.944,0],[519.33,-493.42,0.295,0.956,0],[-166.51,205.79,-0.292,-0.956,0],[-555.18,64.19,-0.316,-0.949,0],[-227.49,1.73,-0.281,-0.96,0],[-52.61,164.43,-0.952,0.306,0],[98.78,49.63,-0.292,-0.957,0],[-174.61,21.06,0.952,-0.307,0],[-590.54,-388.51,0.365,-0.931,0],[-460.17,-314.4,0.279,0.96,0],[-530.67,47.07,0.299,0.954,0],[434.55,-471.27,0.954,-0.301,0],[-565.12,-94.56,0.301,0.954,0],[-377.7,-3.09,0.294,0.956,0],[-567.34,39.49,-0.758,-0.653,0],[-36.71,-53.32,-0.949,0.316,0],[-91.71,193.15,0.956,-0.293,0],[113.05,-123.22,0.302,0.953,0],[-243.21,-22.94,0.295,0.955,0],[-521.3,-84.18,-0.298,-0.955,0],[-437.03,93.34,0.299,0.954,0],[-291.43,-37.14,-0.301,-0.954,0],[-393.36,-49.55,-0.316,-0.949,0],[335.18,-60.04,-0.523,-0.852,0],[-4.69,71.47,-0.288,-0.958,0],[-532.84,23.28,-0.301,-0.954,0],[-271.8,-132.0,-0.955,0.296,0],[-163.19,227.93,-0.954,0.298,0],[8.14,120.27,0.957,-0.292,0],[-367.89,72.62,0.304,0.953,0],[-170.47,172.06,0.282,0.959,0],[300.7,253.63,-0.906,0.423,0],[-73.64,91.74,-0.306,-0.952,0],[-49.76,-218.59,0.282,0.959,0],[-52.34,290.12,-0.954,0.298,0],[-336.39,107.15,-0.955,0.298,0],[513.1,-515.3,-0.295,-0.956,0],[131.27,-168.07,0.951,-0.309,0],[106.7,-95.95,0.95,-0.312,0],[-217.39,-66.96,0.293,0.956,0],[-166.51,217.32,-0.954,0.298,0],[-0.45,-59.02,0.299,0.954,0],[-160.23,16.59,-0.954,0.301,0],[382.84,-446.5,0.308,0.952,0],[82.39,41.9,0.955,-0.295,0],[63.51,-136.37,-0.295,-0.956,0],[24.64,243.47,0.953,-0.304,0],[-56.64,-373.27,0.956,-0.293,0],[-355.37,-56.63,-0.298,-0.955,0],[-291.02,-82.25,-0.299,-0.954,0],[-568.32,-124.74,0.953,-0.303,0],[253.66,122.7,-0.953,0.303,0],[-568.15,29.24,-0.964,0.268,0],[-272.98,205.86,-0.955,0.296,0],[-509.32,-46.24,0.298,0.954,0],[-249.12,-62.45,0.953,-0.302,0],[-195.71,148.01,0.295,0.956,0],[-288.75,-28.54,0.302,0.953,0],[-234.87,160.09,0.295,0.956,0],[-502.14,-25.42,-0.296,-0.955,0],[-483.24,-96.07,-0.298,-0.955,0],[-387.35,-50.14,0.954,-0.298,0],[-558.5,7.88,0.956,-0.293,0],[-566.37,-118.6,0.953,-0.303,0],[-80.12,99.48,-0.944,0.33,0],[-543.37,35.71,-0.299,-0.954,0],[-45.22,217.58,0.955,-0.296,0],[-374.58,-9.23,0.954,-0.298,0],[-372.6,-48.45,-0.954,0.3,0],[-210.53,219.4,-0.288,-0.958,0],[157.74,265.41,0.954,-0.298,0],[17.6,112.8,0.295,0.956,0],[175.76,11.09,-0.294,-0.956,0],[-450.38,-104.87,0.953,-0.302,0],[-464.21,-216.25,0.951,-0.309,0],[40.04,-71.71,0.299,0.954,0],[-439.22,-69.63,0.953,-0.302,0],[-479.47,54.08,-0.95,0.311,0],[-472.85,-57.65,0.298,0.954,0],[74.09,-82.37,0.299,0.954,0],[-436.01,-33.95,-0.964,0.267,0],[-479.09,-55.7,0.298,0.954,0],[-551.87,59.26,0.331,0.944,0],[-139.54,129.89,0.952,-0.307,0],[-379.05,20.7,0.964,-0.267,0],[-134.57,108.97,-0.951,0.308,0],[312.98,-41.55,0.533,0.846,0],[-416.74,8.71,0.293,0.956,0],[-619.11,-145.59,-0.309,-0.951,0],[-459.19,101.15,0.351,0.936,0],[-360.58,108.65,0.753,-0.659,0],[-488.8,31.9,-0.707,0.707,0],[-303.81,28.36,-0.957,0.289,0],[-528.87,-351.13,0.952,0.305,0],[-427.64,31.92,-0.297,-0.955,0],[-469.77,1.72,0.585,-0.811,0],[128.61,-73.27,-0.694,-0.72,0],[-101.08,-76.66,-0.955,0.297,0],[150.42,20.34,-0.954,0.3,0],[-510.3,60.56,0.958,-0.287,0],[-120.39,15.37,-0.297,-0.955,0],[129.83,272.38,-0.302,-0.953,0]];

export function addYorkEntrances(scene, { THREE, U, FOG, styleMat, heightAt, noCast }) {
  const N = ENTRANCES.length;
  if (!N) return;

  // 1. Interior-mapped parallax lobby shader (1 InstancedMesh draw call for all 128 doors)
  const lobbyMat = new THREE.ShaderMaterial({
    uniforms: { ...U },
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: /* glsl */`
      varying vec3 vWorld, vRight, vUp, vOut;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        mat4 M = modelMatrix * instanceMatrix;
        vec4 wp = M * vec4(position, 1.0);
        vWorld = wp.xyz;
        vRight = normalize((M * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
        vUp    = normalize((M * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
        vOut   = normalize((M * vec4(0.0, 0.0, 1.0, 0.0)).xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`${FOG}
      uniform vec3 uSkyMid, uSunTint;
      uniform float uNight;
      varying vec3 vWorld, vRight, vUp, vOut;
      varying vec2 vUv;
      void main() {
        float camDist = distance(vWorld, cameraPosition);
        float detail = 1.0 - smoothstep(18.0, 55.0, camDist);

        // View ray into virtual 3D lobby room behind glass
        vec3 V = normalize(vWorld - cameraPosition);
        vec3 ro = vec3(vUv.x - 0.5, vUv.y - 0.5, 0.0);
        vec3 rd = vec3(dot(V, vRight), dot(V, vUp), max(dot(V, -vOut), 0.14));
        float rx = 0.82, ryBot = -0.50, ryTop = 0.56, rDepth = 1.45;
        float tX = ((rd.x >= 0.0 ? rx : -rx) - ro.x) / (abs(rd.x) > 1e-4 ? rd.x : 1e-4);
        float tY = ((rd.y >= 0.0 ? ryTop : ryBot) - ro.y) / (abs(rd.y) > 1e-4 ? rd.y : 1e-4);
        float tZ = rDepth / rd.z;
        float t = min(tZ, min(tX, tY));
        vec3 hit = ro + rd * t;

        // Shade virtual lobby surfaces (anti-aliased, single calm ceiling light, capped below HDR bloom knee)
        vec3 roomCol;
        if (tY <= tX && tY <= tZ && rd.y < 0.0) {
          vec2 tile = smoothstep(0.04, 0.10, fract(hit.xz * 3.8));
          float grout = mix(0.88, tile.x * tile.y, detail);
          roomCol = mix(vec3(0.58, 0.54, 0.48), vec3(0.76, 0.71, 0.63), grout);
        } else if (tY <= tX && tY <= tZ && rd.y >= 0.0) {
          float lampX = 1.0 - smoothstep(0.26, 0.40, abs(hit.x));
          float lampZ = smoothstep(0.28, 0.46, hit.z) * (1.0 - smoothstep(0.92, 1.12, hit.z));
          float lamp = mix(0.15, lampX * lampZ, detail);
          roomCol = mix(vec3(0.68, 0.65, 0.60), vec3(0.84, 0.80, 0.71), lamp);
        } else if (tZ <= tX && tZ <= tY) {
          float arch = (1.0 - smoothstep(0.32, 0.36, abs(hit.x))) * (1.0 - smoothstep(0.26, 0.30, hit.y));
          float stripe = smoothstep(0.31, 0.33, hit.y) * (1.0 - smoothstep(0.39, 0.41, hit.y));
          roomCol = mix(vec3(0.76, 0.72, 0.65), vec3(0.42, 0.39, 0.36), arch * 0.6);
          roomCol = mix(roomCol, vec3(0.64, 0.08, 0.15), stripe * 0.8 * detail);
        } else {
          float base = 1.0 - smoothstep(-0.42, -0.39, hit.y);
          roomCol = mix(vec3(0.68, 0.64, 0.58), vec3(0.28, 0.29, 0.32), base);
        }

        // Depth falloff + warm interior lobby tone kept strictly below HDR bloom threshold (no flashing halo at night)
        float depthFade = exp(-hit.z * 0.42);
        vec3 warmLight = mix(vec3(0.95, 0.91, 0.83), vec3(0.96, 0.78, 0.52), 0.35 + 0.65 * uNight);
        float brightness = mix(0.64, 0.52, uNight);
        vec3 col = min(roomCol * warmLight * depthFade * brightness, vec3(mix(0.78, 0.34, uNight)));

        // Exterior tinted glass Fresnel reflection
        float fres = pow(1.0 - max(dot(normalize(cameraPosition - vWorld), vOut), 0.0), 3.0);
        vec3 skyRefl = mix(vec3(0.24, 0.36, 0.48), uSkyMid * 1.05, 0.55);
        col = mix(col, skyRefl, 0.16 + 0.38 * fres);

        // Anti-aliased double-door aluminum frames, transom bar, and silver push-bars
        vec2 aa = max(fwidth(vUv) * 1.35, vec2(0.004));
        float transom = 1.0 - smoothstep(0.020 - aa.y, 0.020 + aa.y, abs(vUv.y - 0.78));
        float centerSeam = (1.0 - smoothstep(0.016 - aa.x, 0.016 + aa.x, abs(vUv.x - 0.5))) * (1.0 - smoothstep(0.76, 0.80, vUv.y));
        float outerX = (1.0 - smoothstep(0.042 - aa.x, 0.042 + aa.x, vUv.x)) + smoothstep(0.958 - aa.x, 0.958 + aa.x, vUv.x);
        float outerY = (1.0 - smoothstep(0.042 - aa.y, 0.042 + aa.y, vUv.y)) + smoothstep(0.958 - aa.y, 0.958 + aa.y, vUv.y);
        float frame = clamp(transom + centerSeam + outerX + outerY, 0.0, 1.0);
        float barY = 1.0 - smoothstep(0.015 - aa.y, 0.015 + aa.y, abs(vUv.y - 0.37));
        float barX = smoothstep(0.10, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 0.90, vUv.x)) * smoothstep(0.06, 0.08, abs(vUv.x - 0.5));
        float pushBar = barY * barX * detail;
        vec3 metalCol = vec3(0.18, 0.20, 0.24) * mix(1.0, 0.45, uNight);
        vec3 barCol = vec3(0.72, 0.75, 0.79) * mix(1.0, 0.50, uNight);
        col = mix(col, metalCol, frame);
        col = mix(col, barCol, pushBar * (1.0 - frame));

        gl_FragColor = vec4(applyFog(col, vWorld), 1.0);
      }`,
  });

  // 2. Shared InstancedMeshes for frames, canopies, thresholds, and York Red main lintel accents
  const frameMat = styleMat('#272b33', '#3f4550', -4, 6);
  const canopyMat = styleMat('#383e47', '#555d69', -4, 6);
  const padMat = styleMat('#c4beb2', '#d7d2c7', -4, 4);
  const redMat = styleMat('#a60d26', '#c8102e', -4, 6);

  const glassIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), lobbyMat, N);
  const jambIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), frameMat, N * 3); // left, right, header
  const canopyIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), canopyMat, N);
  const padIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), padMat, N);
  const mainCount = ENTRANCES.reduce((s, e) => s + (e[4] ? 1 : 0), 0);
  const redIM = mainCount ? new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), redMat, mainCount) : null;

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), eul = new THREE.Euler();
  const pos = new THREE.Vector3(), scl = new THREE.Vector3();
  const setM = (im, idx, x, y, z, ry, sx, sy, sz) => {
    q.setFromEuler(eul.set(0, ry, 0));
    m.compose(pos.set(x, y, z), q, scl.set(sx, sy, sz));
    im.setMatrixAt(idx, m);
  };

  let jIdx = 0, rIdx = 0;
  for (let i = 0; i < N; i++) {
    const [x, z, nx, nz, isMain] = ENTRANCES[i];
    const ry = Math.atan2(nx, nz);
    const tx = nz, tz = -nx; // right tangent along wall
    const y0 = heightAt(x, z);
    const w = isMain ? 3.2 : 2.35;
    const h = isMain ? 2.85 : 2.55;
    const frameT = 0.16;
    const depth = 0.42;

    // Parallax lobby glass quad proud of wall (+0.32 m) with polygonOffset to prevent Z-fighting
    setM(glassIM, i, x + nx * 0.32, y0 + h * 0.5 + 0.04, z + nz * 0.32, ry, w, h, 1);

    // Left jamb, right jamb, top transom lintel
    const hw = w * 0.5 + frameT * 0.5;
    setM(jambIM, jIdx++, x + nx * (depth * 0.5) - tx * hw, y0 + h * 0.5 + 0.04, z + nz * (depth * 0.5) - tz * hw, ry, frameT, h + 0.25, depth);
    setM(jambIM, jIdx++, x + nx * (depth * 0.5) + tx * hw, y0 + h * 0.5 + 0.04, z + nz * (depth * 0.5) + tz * hw, ry, frameT, h + 0.25, depth);
    setM(jambIM, jIdx++, x + nx * (depth * 0.5), y0 + h + 0.12, z + nz * (depth * 0.5), ry, w + frameT * 2 + 0.04, 0.22, depth + 0.06);

    // Overhanging entrance canopy
    const cDepth = isMain ? 1.45 : 0.88;
    const cW = w + (isMain ? 1.1 : 0.65);
    setM(canopyIM, i, x + nx * (cDepth * 0.5), y0 + h + 0.28, z + nz * (cDepth * 0.5), ry, cW, 0.16, cDepth);

    // York Red fascia accent stripe on main building entrances
    if (isMain && redIM) {
      setM(redIM, rIdx++, x + nx * (cDepth + 0.02), y0 + h + 0.28, z + nz * (cDepth + 0.02), ry, cW - 0.08, 0.11, 0.05);
    }

    // Flush concrete entry mat / threshold pad right outside door
    setM(padIM, i, x + nx * 0.55, y0 + 0.02, z + nz * 0.55, ry, w + 0.7, 0.12, 1.15);
  }

  for (const im of [glassIM, jambIM, canopyIM, padIM, redIM].filter(Boolean)) {
    im.instanceMatrix.needsUpdate = true;
    im.frustumCulled = false;
    scene.add(im);
  }
  noCast?.push(glassIM, padIM);
  return { count: N, glassIM, jambIM, canopyIM, padIM, redIM };
}
