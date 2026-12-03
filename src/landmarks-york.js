// Hand-built York University (Keele Campus) architectural links & details.

// Glass-enclosed east-to-west connecting link between Behavioural Sciences (w29003236, west)
// and First Student Centre (w29003676, east), matching 84 York Blvd.
// Spans east-to-west with glazed north/south curtain walls, arched skylight roof, open central
// north-south walkthrough portals, and building entrance double doors into BSB and 1SC.
export const bsbFirstStudentCorridor = {
  name: 'bsb-1sc-corridor',
  replaces: [],
  build(ctx) {
    const { THREE, scene, U, FOG, styleMat, heightAt } = ctx;
    const CX = -128.9, CZ = -32.3;
    const TX = 0.3020, TZ = 0.9533; // local +Z = SSE (toward York Blvd)
    const RX = TZ, RZ = -TX;        // local +X = ENE (toward First Student Centre)

    // East-west span between BSB east wall (lx ≈ -6.09) and 1SC front west wall (lx ≈ +5.97)
    const X_WEST = -6.12;           // BSB exterior face
    const X_EAST = 5.98;            // 1SC exterior face (front bay, lz ∈ [4.72, 14.59])
    const X_EMBED_W = -6.75;        // roof/fascia embed into BSB
    const X_EMBED_E = 6.60;         // roof/fascia embed into 1SC
    const X_MID = (X_WEST + X_EAST) / 2;
    const SPAN_W = X_EAST - X_WEST; // ~12.10 m east-west

    // Shallow north-south depth positioned forward toward Vari Hall / York Blvd (1SC front facade is at lz ≈ +14.59)
    const Z_NORTH = 6.2;
    const Z_SOUTH = 12.6;
    const Z_MID = (Z_NORTH + Z_SOUTH) / 2; // +9.4
    const DEPTH = Z_SOUTH - Z_NORTH;       // 6.4 m north-south

    // Open central north-south walkthrough doorway (no mesh triangles inside so player walks freely)
    const DOOR_CX = -0.07;
    const DOOR_HALF_W = 1.75;       // 3.5 m wide clear opening
    const DOOR_L = DOOR_CX - DOOR_HALF_W;
    const DOOR_R = DOOR_CX + DOOR_HALF_W;

    // Sample terrain across the footprint so the terrazzo floor sits cleanly above ground
    let minG = Infinity, maxG = -Infinity;
    for (let lx = X_WEST; lx <= X_EAST; lx += 2.2) {
      for (let lz = Z_NORTH; lz <= Z_SOUTH; lz += 1.6) {
        const wx = CX + lx * RX + lz * TX;
        const wz = CZ + lx * RZ + lz * TZ;
        const h = heightAt(wx, wz);
        if (h < minG) minG = h;
        if (h > maxG) maxG = h;
      }
    }
    const yFloor = maxG + 0.06;
    const yBase = minG - 0.8;
    const yTransom = yFloor + 2.48; // clear walkthrough doorway headroom
    const yEave = yFloor + 3.68;    // top of glass curtain wall
    const yFasciaTop = yEave + 0.44;// anodized silver roof fascia top

    const g = new THREE.Group();
    g.name = 'bsb-1sc-corridor';
    g.position.set(CX, 0, CZ);
    g.rotation.y = Math.atan2(TX, TZ);

    // Materials: bright anodized silver aluminum framing, stylized translucent glass, warm terrazzo floor
    const alumMat = styleMat('#b8bec6', '#d6dce3', yBase, yFasciaTop + 1.0);
    const alumDarkMat = styleMat('#58606b', '#767f8c', yBase, yFasciaTop + 1.0);
    const fasciaMat = styleMat('#a8afb8', '#c6cdd6', yEave, yFasciaTop + 0.4);
    const floorMat = styleMat('#d4cdc1', '#e2dcd1', yBase, yFloor + 0.2, { shadeScale: 0.35 });
    const floorBorderMat = styleMat('#7a756c', '#918b81', yBase, yFloor + 0.2, { shadeScale: 0.35 });
    const doorGlassMat = styleMat('#273948', '#446278', yFloor, yEave, { shadeScale: 0.45 });
    const lightMat = styleMat('#fff6e2', '#ffffff', yEave - 0.1, yEave + 0.1, { shadeScale: 0.08, nightGlow: '#ffe5b0' });
    const yorkRedMat = styleMat('#a60d26', '#c8102e', yFloor, yEave, { shadeScale: 0.35 });

    // Translucent exterior architectural glass (sky-tinted, fog-aware, matches Genshin/BotW shading)
    const glassMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { ...U },
      vertexShader: /* glsl */`
        varying vec3 vWorld, vN;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorld = wp.xyz;
          vN = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: /* glsl */`${FOG}
        uniform vec3 uLightDir, uSkyTop, uSunTint;
        uniform float uNight;
        varying vec3 vWorld, vN;
        void main() {
          vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
          vec3 v = normalize(cameraPosition - vWorld);
          float fres = pow(1.0 - abs(dot(n, v)), 2.2);
          float ndl = max(0.0, dot(n, uLightDir));
          vec3 base = mix(vec3(0.46, 0.58, 0.66), uSkyTop * 0.72 + vec3(0.28), 0.42);
          base += uSunTint * (ndl * 0.16 + fres * 0.18);
          base *= mix(1.0, 0.42, uNight);
          float alpha = mix(0.28, 0.56, fres);
          gl_FragColor = vec4(applyFog(base, vWorld), alpha);
        }`,
    });

    const box = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };

    // 1. Terrazzo floor slab + subtle apron foundation
    box(SPAN_W + 0.6, yFloor - yBase, DEPTH + 0.2, X_MID, (yBase + yFloor) / 2, Z_MID, floorMat);
    for (const zEdge of [Z_NORTH + 0.12, Z_SOUTH - 0.12]) {
      box(SPAN_W + 0.2, 0.03, 0.22, X_MID, yFloor + 0.015, zEdge, floorBorderMat);
    }

    // 2. North & South glazed exterior curtain walls (with open central walkthrough portals)
    const wallH = yEave - yFloor;
    const transomH = yEave - yTransom;
    const kickH = 0.20;
    const lowerGlassH = yTransom - (yFloor + kickH);

    // Helper to build a glazed storefront bay spanning [x0, x1] at z
    const buildGlazedSpan = (x0, x1, z) => {
      const w = x1 - x0;
      if (w < 0.2) return;
      const cx = (x0 + x1) / 2;
      // Kickplate, transom rail, and top head rail
      box(w, kickH, 0.12, cx, yFloor + kickH / 2, z, alumMat);
      box(w, 0.10, 0.14, cx, yTransom, z, alumMat);
      box(w, 0.12, 0.14, cx, yEave - 0.06, z, alumMat);
      // Translucent glass panes (lower + transom)
      box(w - 0.08, lowerGlassH - 0.06, 0.04, cx, yFloor + kickH + lowerGlassH / 2, z, glassMat);
      box(w - 0.08, transomH - 0.12, 0.04, cx, yTransom + transomH / 2, z, glassMat);
      // Vertical aluminum mullions (~1.45 m bay spacing)
      const nBays = Math.max(1, Math.round(w / 1.45));
      for (let i = 0; i <= nBays; i++) {
        const mx = x0 + (w * i) / nBays;
        box(0.09, wallH, 0.14, mx, yFloor + wallH / 2, z, alumMat);
      }
    };

    for (const zFace of [Z_NORTH, Z_SOUTH]) {
      // Left and right flanking glass curtain walls
      buildGlazedSpan(X_WEST, DOOR_L, zFace);
      buildGlazedSpan(DOOR_R, X_EAST, zFace);

      // Central open walkthrough doorway: side jambs + transom bar + overhead glazed transom (clear below yTransom!)
      const doorW = DOOR_R - DOOR_L;
      box(0.13, wallH, 0.18, DOOR_L, yFloor + wallH / 2, zFace, alumMat);
      box(0.13, wallH, 0.18, DOOR_R, yFloor + wallH / 2, zFace, alumMat);
      box(doorW + 0.12, 0.12, 0.18, DOOR_CX, yTransom, zFace, alumMat);
      box(doorW + 0.12, 0.12, 0.18, DOOR_CX, yEave - 0.06, zFace, alumMat);
      box(doorW - 0.08, transomH - 0.12, 0.04, DOOR_CX, yTransom + transomH / 2, zFace, glassMat);
      // Transom vertical dividers above the open doorway
      box(0.08, transomH, 0.14, DOOR_CX, yTransom + transomH / 2, zFace, alumMat);
    }

    // 3. Roof fascia & arched east-to-west glazed barrel-vault skylight (as in 84 York Blvd photo)
    const fullW = X_EMBED_E - X_EMBED_W;
    const fullCx = (X_EMBED_W + X_EMBED_E) / 2;
    // Perimeter fascia beams (south & north eaves) + interior edge soffits
    for (const zEdge of [Z_NORTH, Z_SOUTH]) {
      box(fullW, yFasciaTop - yEave, 0.28, fullCx, (yEave + yFasciaTop) / 2, zEdge, fasciaMat);
      box(fullW, 0.06, 0.34, fullCx, yFasciaTop + 0.03, zEdge, alumDarkMat);
    }
    // Flat edge soffits bordering the central skylight opening
    const soffitD = 1.05;
    box(fullW, 0.16, soffitD, fullCx, yEave + 0.08, Z_NORTH + soffitD / 2, alumMat);
    box(fullW, 0.16, soffitD, fullCx, yEave + 0.08, Z_SOUTH - soffitD / 2, alumMat);
    // Warm interior ceiling light strips along the north & south soffits
    for (const zLight of [Z_NORTH + soffitD * 0.55, Z_SOUTH - soffitD * 0.55]) {
      for (let lx = X_WEST + 2.0; lx <= X_EAST - 1.8; lx += 3.2) {
        box(1.6, 0.05, 0.18, lx, yEave - 0.02, zLight, lightMat);
      }
    }

    // Gently arched translucent skylight barrel vault running east-to-west
    const vaultSpan = DEPTH - soffitD * 2 + 0.25; // ~4.55 m north-south chord
    const vaultRise = 0.68;
    const vaultR = (vaultRise * vaultRise + (vaultSpan / 2) * (vaultSpan / 2)) / (2 * vaultRise);
    const halfTheta = Math.asin((vaultSpan / 2) / vaultR);
    const vaultCenterY = yFasciaTop - 0.06 - (vaultR - vaultRise);

    const vaultGeo = new THREE.CylinderGeometry(
      vaultR, vaultR, fullW - 0.1, 14, 1, true,
      Math.PI / 2 - halfTheta, halfTheta * 2
    );
    vaultGeo.rotateZ(Math.PI / 2); // cylinder axis along X (east-to-west), arch crests at +Y
    const vaultMesh = new THREE.Mesh(vaultGeo, glassMat);
    vaultMesh.position.set(fullCx, vaultCenterY, Z_MID);
    g.add(vaultMesh);

    // Silver aluminum skylight ribs spanning north-south over the arched vault
    const ribGeo = new THREE.CylinderGeometry(
      vaultR + 0.035, vaultR + 0.035, 0.10, 14, 1, true,
      Math.PI / 2 - halfTheta, halfTheta * 2
    );
    ribGeo.rotateZ(Math.PI / 2);
    for (let lx = X_WEST + 0.3; lx <= X_EAST - 0.2; lx += 1.65) {
      const rib = new THREE.Mesh(ribGeo, alumMat);
      rib.position.set(lx, vaultCenterY, Z_MID);
      g.add(rib);
    }
    // Longitudinal ridge bar along the apex of the barrel vault
    box(fullW, 0.09, 0.12, fullCx, yFasciaTop - 0.06 + vaultRise + 0.02, Z_MID, alumMat);

    // 4. Building entrance double doors at the West (BSB) and East (1SC) ends of the link
    for (const [side, xWall] of [[-1, X_WEST], [1, X_EAST]]) {
      const inward = -side; // points into corridor interior
      const xFrame = xWall + inward * 0.08;
      const doorW = 2.65;
      const doorH = 2.42;
      const fullDoorH = yEave - yFloor;

      // Perimeter aluminum frame + full-height sidelight framing flanking the building entrance
      box(0.16, fullDoorH, doorW + 0.28, xFrame, yFloor + fullDoorH / 2, Z_MID, alumMat);
      // Dark glazed double door leaves (visually closed building entrance)
      box(0.18, doorH - 0.14, doorW - 0.18, xFrame + inward * 0.02, yFloor + (doorH - 0.14) / 2 + 0.07, Z_MID, doorGlassMat);
      // Glazed transom above building entrance doors
      box(0.18, transomH - 0.16, doorW - 0.18, xFrame + inward * 0.02, yTransom + transomH / 2, Z_MID, doorGlassMat);
      // Horizontal transom rail, center meeting stile, and push bars
      box(0.20, 0.10, doorW + 0.12, xFrame + inward * 0.03, yTransom, Z_MID, alumMat);
      box(0.21, doorH, 0.08, xFrame + inward * 0.03, yFloor + doorH / 2, Z_MID, alumMat);
      box(0.23, 0.06, doorW - 0.38, xFrame + inward * 0.05, yFloor + 1.04, Z_MID, alumMat);
      // Subtle York Red entrance header accent above transom
      box(0.19, 0.20, doorW + 0.08, xFrame + inward * 0.03, yEave - 0.14, Z_MID, yorkRedMat);
    }

    scene.add(g);
    return { solids: [g] };
  },
};


// Iconic Keele Campus architectural signatures informed by York University's Concept3D map:
// Vari Hall teal conical rotunda dome & barrel vault, Canadian flag at Harry W. Arthurs Common,
// First Student Centre oval skylights, Scott Library atrium skylight, Central Square pyramidal roof,
// Steacie exhaust stacks, Carswell Observatory twin domes, TTC Station white canopy, and Stong Pond pier.
export const yorkCampusLandmarks = {
  name: 'york-campus-landmarks',
  replaces: ['w841784443', 'w1087481180'],
  build(ctx) {
    const { THREE, scene, U, FOG, styleMat, heightAt } = ctx;
    const root = new THREE.Group();
    root.name = 'york-campus-landmarks';
    const CAMPUS_ROT = 0.307; // matches Keele academic core street grid (~17.6 deg)

    const add = (parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      if (rx || ry || rz) m.rotation.set(rx, ry, rz);
      if (sx !== 1 || sy !== 1 || sz !== 1) m.scale.set(sx, sy, sz);
      parent.add(m);
      return m;
    };

    // Canvas-textured architectural material with matching sun/night shading & distance fog
    const texMat = (canvas, { side = THREE.FrontSide, shade = 0.85, nightMul = 0.30 } = {}) => {
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return new THREE.ShaderMaterial({
        side,
        uniforms: { ...U, uTex: { value: tex }, uShadeAmt: { value: shade }, uNightMul: { value: nightMul } },
        vertexShader: /* glsl */`
          varying vec3 vWorld, vN; varying vec2 vUv;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorld = wp.xyz;
            vN = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }`,
        fragmentShader: /* glsl */`${FOG}
          uniform sampler2D uTex; uniform vec3 uLightDir, uShadeColor, uSunTint;
          uniform float uShade, uNight, uShadeAmt, uNightMul;
          varying vec3 vWorld, vN; varying vec2 vUv;
          void main() {
            vec4 s = texture2D(uTex, vUv);
            if (s.a < 0.4) discard;
            vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
            float ndl = dot(n, uLightDir);
            float lit = smoothstep(-0.08, 0.25, ndl);
            vec3 sunLit = s.rgb * mix(vec3(1.0), uSunTint, 0.25);
            vec3 shadowed = s.rgb * mix(vec3(0.72, 0.76, 0.84), uShadeColor * 1.35, 0.35);
            vec3 col = mix(shadowed, sunLit, mix(1.0, lit, uShade * uShadeAmt));
            col *= mix(1.0, uNightMul, uNight);
            gl_FragColor = vec4(applyFog(col, vWorld), 1.0);
          }`,
      });
    };

    // 1. Vari Hall: iconic horizontal-banded buff-brick & limestone rotunda, recessed Indiana limestone portal tablet
    //    with brass "VARI HALL" lettering, flanking 3-story glass atrium bridges, 2-bay (3-pier) banded wing portal
    //    screens, standing-seam verdigris copper conical dome, bollards, disk-canopy light columns & wayfinding sign.
    {
      const vx = -132.25, vz = 43.75; // exact OSM rotunda circle center (error < 3 cm)
      const yG = heightAt(-118.5, 39.5);
      const vh = new THREE.Group();
      vh.name = 'vari-hall-facade';
      vh.position.set(vx, 0, vz);
      // Local +Z = ENE toward York Blvd (0.955, -0.296); +X = North (right); -X = South (left)
      vh.rotation.y = Math.atan2(0.955, -0.296);

      const ochreMat = styleMat('#d4b679', '#e2c58a', yG, yG + 11);
      const limestoneMat = styleMat('#d6d2c8', '#e5e1d7', yG, yG + 11);
      const darkTrim = styleMat('#2b2d32', '#40434a', yG, yG + 14);
      const bronzeCap = styleMat('#2a2320', '#3f3530', yG + 10, yG + 14);
      const metalMat = styleMat('#9ea5ac', '#c8ced4', yG, yG + 19);
      const glassMat = styleMat('#283d50', '#4a6b88', yG, yG + 13);
      const atriumGlassMat = styleMat('#283d50', '#4a6b88', yG, yG + 13, { nightGlow: '#2b2013' });
      const lobbyBackMat = styleMat('#46423c', '#615b52', yG, yG + 10, { shadeScale: 0.35, nightGlow: '#483520' });
      const concColMat = styleMat('#c4c0b7', '#d8d4cb', yG, yG + 10);
      const slabMat = styleMat('#c4c0b8', '#d6d2ca', yG, yG + 10);
      const bollardMat = styleMat('#8b8d90', '#a7a9ac', yG, yG + 1);
      const soilMat = styleMat('#3d3228', '#524336', yG, yG + 0.6);
      const shrubDark = styleMat('#234222', '#365f32', yG, yG + 2.6);
      const shrubBright = styleMat('#3b642c', '#5e8c3e', yG, yG + 2.6);
      const blossomMat = styleMat('#dad6c9', '#f0ece0', yG, yG + 1.4);
      const treeGoldMat = styleMat('#a6782a', '#cca03c', yG, yG + 6);
      const treeOliveMat = styleMat('#5c6e2c', '#7e943c', yG, yG + 6);
      const trunkMat = styleMat('#5a4636', '#765e4a', yG, yG + 5);
      const signWhiteMat = styleMat('#e4e2dc', '#f5f4f0', yG, yG + 4, { shadeScale: 0.35 });

      // 1a. Striped buff-brick & pale-limestone rotunda drum (10 bands, 3x3 recessed punch windows per side)
      const drumC = document.createElement('canvas');
      drumC.width = 1024; drumC.height = 512;
      const dc = drumC.getContext('2d');
      dc.fillStyle = '#d7b97c'; dc.fillRect(0, 0, 1024, 512);
      // Subtle horizontal brick course lines across buff-brick field
      dc.fillStyle = 'rgba(130,104,64,0.10)';
      for (let y = 0; y < 512; y += 6) dc.fillRect(0, y, 1024, 1);
      // 10 crisp cool pale-grey limestone horizontal bands
      const bandStep = 512 / 10;
      for (let i = 0; i < 10; i++) {
        const y = Math.round(i * bandStep + 14);
        dc.fillStyle = '#dcd9d0';
        dc.fillRect(0, y, 1024, 15);
        dc.fillStyle = 'rgba(92,84,72,0.16)';
        dc.fillRect(0, y + 15, 1024, 2);
        dc.fillRect(0, y - 1, 1024, 1);
      }
      // 3 columns x 3 rows of tiny dark-framed square punch windows per side (middle/lower-middle brick courses; top 3 bands solid)
      const punchCols = [0.18, 0.255, 0.33, 0.67, 0.745, 0.82];
      const punchRows = [0.445, 0.545, 0.645];
      for (const u of punchCols) {
        for (const v of punchRows) {
          const px = Math.round(u * 1024) - 5, py = Math.round(v * 512) - 5;
          dc.fillStyle = '#47423c'; dc.fillRect(px - 2, py - 2, 13, 13);
          dc.fillStyle = '#1e2832'; dc.fillRect(px, py, 9, 9);
          dc.fillStyle = '#d4d0c6'; dc.fillRect(px - 2, py + 11, 13, 2); // crisp stone sill
        }
      }
      const drumH = 10.65;
      add(vh, new THREE.CylinderGeometry(13.63, 13.65, drumH + 0.5, 40, 1, true, -1.24, 2.48), texMat(drumC), 0, yG + drumH / 2 - 0.25, 0);
      // Low cool pale-grey limestone base plinth hugging the bottom of the rotunda drum
      add(vh, new THREE.CylinderGeometry(13.72, 13.74, 0.52, 40, 1, false, -1.24, 2.48), limestoneMat, 0, yG + 0.24, 0);

      // 1b. Clerestory glass ribbon, bold espresso-bronze cornice & shallow standing-seam verdigris copper dome
      const yDrumTop = yG + drumH;
      add(vh, new THREE.CylinderGeometry(13.70, 13.70, 0.26, 40), limestoneMat, 0, yDrumTop + 0.13, 0);
      add(vh, new THREE.CylinderGeometry(13.56, 13.56, 1.10, 40), glassMat, 0, yDrumTop + 0.81, 0);
      // Clerestory vertical mullions around visible arc
      for (let a = -1.35; a <= 1.35; a += 0.135) {
        add(vh, new THREE.BoxGeometry(0.10, 1.12, 0.16), darkTrim, Math.sin(a) * 13.62, yDrumTop + 0.81, Math.cos(a) * 13.62, 0, a, 0);
      }
      // Bold overhanging espresso-bronze upper drum cornice fascia with subtle vertical panel seams
      const corniceC = document.createElement('canvas');
      corniceC.width = 512; corniceC.height = 64;
      const cc = corniceC.getContext('2d');
      cc.fillStyle = '#332b27'; cc.fillRect(0, 0, 512, 64);
      cc.fillStyle = '#241e1b'; cc.fillRect(0, 0, 512, 8); cc.fillRect(0, 56, 512, 8);
      cc.fillStyle = 'rgba(255,245,235,0.06)'; cc.fillRect(0, 22, 512, 3); cc.fillRect(0, 40, 512, 3);
      cc.fillStyle = 'rgba(15,12,10,0.35)';
      for (let x = 0; x < 512; x += 16) cc.fillRect(x, 0, 2, 64);
      add(vh, new THREE.CylinderGeometry(13.94, 13.92, 1.06, 40, 1, true), texMat(corniceC, { shade: 0.75 }), 0, yDrumTop + 1.89, 0);
      add(vh, new THREE.CylinderGeometry(13.94, 13.94, 0.14, 40), bronzeCap, 0, yDrumTop + 1.38, 0);
      add(vh, new THREE.CylinderGeometry(14.06, 14.06, 0.18, 40), bronzeCap, 0, yDrumTop + 2.45, 0);

      // Shallow weathered verdigris copper conical dome with radial standing-seam ribs + clean low apex cap
      const domeC = document.createElement('canvas');
      domeC.width = 1024; domeC.height = 256;
      const dmc = domeC.getContext('2d');
      const dGrad = dmc.createLinearGradient(0, 0, 0, 256);
      dGrad.addColorStop(0, '#6a9a8d');
      dGrad.addColorStop(0.55, '#59897c');
      dGrad.addColorStop(1, '#4c796d');
      dmc.fillStyle = dGrad; dmc.fillRect(0, 0, 1024, 256);
      // Horizontal copper sheet lock seams
      dmc.fillStyle = 'rgba(32,54,48,0.22)';
      for (const hy of [64, 128, 192]) dmc.fillRect(0, hy, 1024, 2);
      // 24 radial standing-seam ribs
      const seamStep = 1024 / 24;
      for (let i = 0; i < 24; i++) {
        const sx = Math.round(i * seamStep);
        dmc.fillStyle = 'rgba(26,46,40,0.48)'; dmc.fillRect(sx, 0, 4, 256);
        dmc.fillStyle = 'rgba(155,198,186,0.32)'; dmc.fillRect(sx + 4, 0, 2, 256);
      }
      const coneH = 4.75;
      add(vh, new THREE.ConeGeometry(13.90, coneH, 36, 1, true), texMat(domeC, { shade: 0.78 }), 0, yDrumTop + 2.50 + coneH / 2, 0);
      // Clean low weathered-bronze apex cap (no tall silver cylinder finial)
      add(vh, new THREE.CylinderGeometry(0.18, 0.48, 0.22, 16), bronzeCap, 0, yDrumTop + 2.50 + coneH + 0.08, 0);

      // 1c. Pale Indiana Limestone Central Portal Tablet (stops ~1.9 m below clerestory so 2 drum bands pass above)
      const tabW = 7.2, tabH = 8.75, tabZ = 13.48;
      const tabC = document.createElement('canvas');
      tabC.width = 512; tabC.height = 640;
      const tc = tabC.getContext('2d');
      tc.fillStyle = '#dedad0'; tc.fillRect(0, 0, 512, 640);
      // Faint smooth Indiana limestone slab joints (no dark border or busy grid)
      tc.strokeStyle = 'rgba(118,112,102,0.14)'; tc.lineWidth = 2;
      for (const jy of [96, 192, 288, 384, 480, 576]) { tc.beginPath(); tc.moveTo(0, jy); tc.lineTo(512, jy); tc.stroke(); }
      for (const jx of [112, 256, 400]) { tc.beginPath(); tc.moveTo(jx, 0); tc.lineTo(jx, 640); tc.stroke(); }
      // Subtle top drip shadow line
      tc.fillStyle = 'rgba(105,100,92,0.18)'; tc.fillRect(0, 0, 512, 5);
      // Subtle pale-stone relief York University heraldic shield crest centered above text
      tc.save();
      tc.translate(256, 86);
      tc.fillStyle = '#b4aea2';
      tc.beginPath(); tc.moveTo(-18, -22); tc.lineTo(18, -22); tc.lineTo(18, 4); tc.quadraticCurveTo(18, 24, 0, 32); tc.quadraticCurveTo(-18, 24, -18, 4); tc.closePath(); tc.fill();
      tc.fillStyle = '#e8e4dc';
      tc.beginPath(); tc.moveTo(-14, -18); tc.lineTo(14, -18); tc.lineTo(14, 2); tc.quadraticCurveTo(14, 18, 0, 25); tc.quadraticCurveTo(-14, 18, -14, 2); tc.closePath(); tc.fill();
      tc.fillStyle = '#c2bcb0'; tc.fillRect(-14, -18, 28, 9);
      tc.fillStyle = '#bcb6aa'; tc.fillRect(-9, -32, 18, 7); // relief crown
      tc.restore();
      // Wide-tracked warm gold/brass serif "VARI HALL" lettering
      const letters = 'VARI HALL';
      tc.font = '600 34px Georgia, "Times New Roman", serif';
      tc.textAlign = 'center'; tc.textBaseline = 'middle';
      const drawTracked = (str, cx, cy, track) => {
        const widths = [...str].map(ch => tc.measureText(ch).width);
        const total = widths.reduce((a, b) => a + b, 0) + track * (str.length - 1);
        let x = cx - total / 2;
        for (let i = 0; i < str.length; i++) {
          tc.fillText(str[i], x + widths[i] / 2, cy);
          x += widths[i] + track;
        }
      };
      tc.fillStyle = 'rgba(92,76,46,0.45)'; drawTracked(letters, 257, 152, 6);
      tc.fillStyle = '#9e895e'; drawTracked(letters, 256, 150, 6);
      // Dark cutout recess behind glazed entrance curtain wall
      tc.fillStyle = '#3f3d39';
      tc.fillRect(102, 200, 308, 440);

      // Tablet limestone block + subtle top coping cap + carved front face
      add(vh, new THREE.BoxGeometry(tabW, tabH, 0.88), limestoneMat, 0, yG + tabH / 2, tabZ - 0.20);
      add(vh, new THREE.BoxGeometry(tabW + 0.16, 0.14, 0.96), limestoneMat, 0, yG + tabH + 0.06, tabZ - 0.18);
      add(vh, new THREE.PlaneGeometry(tabW, tabH), texMat(tabC), 0, yG + tabH / 2, tabZ + 0.26);

      // Recessed 3-bay x 5-row glazed entrance curtain wall (wider double-door center bay + narrow sidelights)
      const pW = 4.20, pH = 6.05;
      add(vh, new THREE.BoxGeometry(pW + 0.24, pH + 0.14, 0.34), darkTrim, 0, yG + pH / 2, tabZ + 0.19);
      add(vh, new THREE.PlaneGeometry(pW - 0.14, pH - 0.12), lobbyBackMat, 0, yG + pH / 2, tabZ + 0.38);
      add(vh, new THREE.PlaneGeometry(pW - 0.14, pH - 0.12), atriumGlassMat, 0, yG + pH / 2, tabZ + 0.39);
      // 3-bay vertical mullions (outer frame + wider center double-door bay)
      for (const mx of [-2.05, -0.96, 0.96, 2.05]) {
        add(vh, new THREE.BoxGeometry(0.09, pH, 0.14), metalMat, mx, yG + pH / 2, tabZ + 0.41);
      }
      // 5 horizontal rows
      for (const my of [2.25, 3.22, 4.18, 5.12, 6.02]) {
        add(vh, new THREE.BoxGeometry(pW + 0.06, 0.09, 0.14), metalMat, 0, yG + my, tabZ + 0.41);
      }
      add(vh, new THREE.BoxGeometry(0.07, 2.25, 0.14), metalMat, 0, yG + 1.12, tabZ + 0.42); // center double-door seam
      add(vh, new THREE.BoxGeometry(1.55, 0.055, 0.16), metalMat, 0, yG + 1.02, tabZ + 0.43); // push bars

      // 1d. Flanking 3-story recessed glass atrium links (cool concrete floor slabs, handrails, ground columns, bronze roof fascia)
      for (const s of [-1, 1]) {
        const ax = s * 11.85, az = 12.15, aW = 6.2, aH = 10.25;
        const aRot = -s * 0.24;
        const ag = new THREE.Group();
        ag.position.set(ax, yG, az);
        ag.rotation.y = aRot;
        add(ag, new THREE.BoxGeometry(aW + 0.4, aH, 0.9), lobbyBackMat, 0, aH / 2, -0.55);
        add(ag, new THREE.PlaneGeometry(aW, aH), atriumGlassMat, 0, aH / 2, 0.02);
        // Cool grey-beige concrete interior floor slabs + dark fascia trim + thin metallic safety handrails
        for (const fy of [3.4, 6.7]) {
          add(ag, new THREE.BoxGeometry(aW - 0.1, 0.34, 0.32), slabMat, 0, fy, 0.08);
          add(ag, new THREE.BoxGeometry(aW + 0.08, 0.12, 0.22), darkTrim, 0, fy - 0.16, 0.13);
          add(ag, new THREE.BoxGeometry(aW - 0.2, 0.045, 0.06), metalMat, 0, fy + 0.88, 0.10); // handrail top bar
          add(ag, new THREE.BoxGeometry(aW - 0.2, 0.035, 0.05), metalMat, 0, fy + 0.50, 0.10); // handrail mid bar
        }
        // Slender cylindrical pale concrete ground-level columns inside/at base of atrium link
        for (const cx of [-1.75, 1.75]) {
          add(ag, new THREE.CylinderGeometry(0.17, 0.19, 3.25, 12), concColMat, cx, 1.62, 0.18);
        }
        // Vertical mullions + bold dark espresso-bronze roof fascia beam matching rotunda cornice
        for (const mx of [-3.02, -1.51, 0, 1.51, 3.02]) {
          add(ag, new THREE.BoxGeometry(0.11, aH, 0.18), darkTrim, mx, aH / 2, 0.08);
        }
        add(ag, new THREE.BoxGeometry(aW + 0.36, 0.56, 0.50), bronzeCap, 0, aH + 0.20, 0.12);
        vh.add(ag);
      }

      // 1e. Buff-brick left & right wings + signature freestanding 2-BAY (3-pier) banded portal screens
      // Dedicated textures so vertical piers and horizontal beams have crisp, unstretched limestone banding
      const pierC = document.createElement('canvas');
      pierC.width = 128; pierC.height = 512;
      const pc = pierC.getContext('2d');
      pc.fillStyle = '#d7b97c'; pc.fillRect(0, 0, 128, 512);
      pc.fillStyle = 'rgba(130,104,64,0.10)';
      for (let y = 0; y < 512; y += 6) pc.fillRect(0, y, 128, 1);
      for (let i = 0; i < 9; i++) {
        const y = Math.round(16 + i * 54);
        pc.fillStyle = '#dcd9d0'; pc.fillRect(0, y, 128, 15);
        pc.fillStyle = 'rgba(92,84,72,0.16)'; pc.fillRect(0, y + 15, 128, 2);
      }
      const pierBandMat = texMat(pierC);

      const beamC = document.createElement('canvas');
      beamC.width = 512; beamC.height = 128;
      const bc = beamC.getContext('2d');
      bc.fillStyle = '#d7b97c'; bc.fillRect(0, 0, 512, 128);
      bc.fillStyle = 'rgba(130,104,64,0.10)';
      for (let y = 0; y < 128; y += 8) bc.fillRect(0, y, 512, 1);
      bc.fillStyle = '#dcd9d0'; bc.fillRect(0, 48, 512, 30);
      bc.fillStyle = 'rgba(92,84,72,0.18)'; bc.fillRect(0, 78, 512, 3); bc.fillRect(0, 46, 512, 2);
      const beamBandMat = texMat(beamC);

      for (const s of [-1, 1]) {
        // Inner forecourt-facing buff-brick wing wall with pale limestone top coping & base plinth
        const innerX = s < 0 ? -14.15 : 13.85;
        add(vh, new THREE.BoxGeometry(0.45, 10.4, 12.2), ochreMat, innerX, yG + 5.15, 19.0);
        add(vh, new THREE.BoxGeometry(0.54, 0.24, 12.35), limestoneMat, innerX, yG + 10.42, 19.0);
        add(vh, new THREE.BoxGeometry(0.52, 0.56, 12.25), limestoneMat, innerX, yG + 0.28, 19.0);
        // Side glass doorway on inner wing wall
        add(vh, new THREE.BoxGeometry(0.54, 3.25, 1.85), darkTrim, innerX, yG + 1.62, 22.8);
        add(vh, new THREE.BoxGeometry(0.58, 2.95, 1.55), glassMat, innerX, yG + 1.56, 22.8);

        // Front buff-brick wing facade (recessed behind 2-bay portal screen) + pale limestone coping
        const frontX = s * 19.4, frontZ = 24.95, wingW = 10.6;
        add(vh, new THREE.BoxGeometry(wingW, 6.85, 0.45), ochreMat, frontX, yG + 3.55 + 3.425, frontZ);
        add(vh, new THREE.BoxGeometry(wingW + 0.16, 0.24, 0.58), limestoneMat, frontX, yG + 10.42, frontZ);
        // Recessed dark-framed windows on upper buff-brick wing wall (outer top corner square + outer bay tall window)
        const outerCornerX = frontX + s * 3.75;
        add(vh, new THREE.BoxGeometry(1.75, 1.35, 0.22), darkTrim, outerCornerX, yG + 9.20, frontZ + 0.20);
        add(vh, new THREE.BoxGeometry(1.52, 1.14, 0.25), glassMat, outerCornerX, yG + 9.20, frontZ + 0.22);
        const tallWinX = frontX + s * 2.55;
        add(vh, new THREE.BoxGeometry(1.45, 2.85, 0.22), darkTrim, tallWinX, yG + 5.85, frontZ + 0.20);
        add(vh, new THREE.BoxGeometry(1.24, 2.64, 0.25), glassMat, tallWinX, yG + 5.85, frontZ + 0.22);

        // Ground-floor glazed wing entrance storefronts (no projecting concrete awning)
        add(vh, new THREE.BoxGeometry(wingW - 0.3, 3.55, 0.32), darkTrim, frontX, yG + 1.78, frontZ - 0.15);
        add(vh, new THREE.PlaneGeometry(wingW - 0.6, 3.35), glassMat, frontX, yG + 1.72, frontZ + 0.04);
        for (let k = -4.2; k <= 4.2; k += 1.4) {
          add(vh, new THREE.BoxGeometry(0.09, 3.38, 0.12), metalMat, frontX + k, yG + 1.72, frontZ + 0.08);
        }
        add(vh, new THREE.BoxGeometry(wingW - 0.4, 0.08, 0.12), metalMat, frontX, yG + 2.30, frontZ + 0.09);
        add(vh, new THREE.BoxGeometry(wingW - 0.4, 0.05, 0.14), metalMat, frontX, yG + 1.02, frontZ + 0.10);

        // Signature freestanding 2-BAY (3-pier) banded buff-brick & limestone portal screen
        const pZ = 26.55, pH = 8.45, pW = 10.4, colW = 1.02;
        const pierXs = [frontX - pW / 2 + colW / 2, frontX, frontX + pW / 2 - colW / 2];
        for (const px of pierXs) {
          // Pale limestone base plinth at foot of each pier
          add(vh, new THREE.BoxGeometry(colW + 0.08, 0.72, 0.80), limestoneMat, px, yG + 0.36, pZ);
          // Banded vertical pier shaft
          add(vh, new THREE.BoxGeometry(colW, pH - 0.72, 0.72), pierBandMat, px, yG + 0.72 + (pH - 0.72) / 2, pZ);
          // Tie beams connecting each pier back to wing facade at top & 2nd-floor spandrel level
          add(vh, new THREE.BoxGeometry(0.62, 0.88, 1.72), ochreMat, px, yG + pH - 0.48, pZ - 0.90);
          add(vh, new THREE.BoxGeometry(0.62, 0.78, 1.72), ochreMat, px, yG + 4.00, pZ - 0.90);
        }
        // Solid banded top arch lintel + pale limestone coping
        add(vh, new THREE.BoxGeometry(pW, 1.06, 0.74), beamBandMat, frontX, yG + pH - 0.53, pZ);
        add(vh, new THREE.BoxGeometry(pW + 0.16, 0.18, 0.84), limestoneMat, frontX, yG + pH + 0.08, pZ);
        // Solid banded 2nd-floor horizontal spandrel beam above ground-floor glass doors (leaves 2 open upper bay cutouts)
        add(vh, new THREE.BoxGeometry(pW, 0.92, 0.74), beamBandMat, frontX, yG + 4.02, pZ);
      }

      // 1f. Curved landscaped shrub beds hugging base of rotunda drum (dark greens + cream/white hydrangea blossoms)
      for (const s of [-1, 1]) {
        const bedAngles = [0.22, 0.34, 0.47, 0.60, 0.73];
        for (let i = 0; i < bedAngles.length; i++) {
          const a = s * bedAngles[i], r = 14.35 + (i % 2) * 0.45;
          const bx = Math.sin(a) * r, bz = Math.cos(a) * r;
          const mat = i === 1 ? shrubBright : (i === 3 ? shrubDark : (i === 0 ? shrubDark : shrubBright));
          const rad = 0.82 + (i % 3) * 0.25;
          add(vh, new THREE.DodecahedronGeometry(rad, 1), mat, bx, yG + rad * 0.66, bz, 0, i * 1.1, 0, 1.15, 0.80, 1.0);
          if (i === 0) { // pyramidal cedar framing central portal edge
            add(vh, new THREE.ConeGeometry(0.62, 2.45, 8), shrubDark, bx + s * 0.3, yG + 1.22, bz - 0.2);
          }
          if (i === 2 || i === 4) { // subtle cream/white hydrangea blossom clusters
            add(vh, new THREE.DodecahedronGeometry(0.34, 1), blossomMat, bx + s * 0.15, yG + 0.55, bz + 0.62, 0, i * 0.7, 0, 1.15, 0.72, 0.95);
          }
        }
        // Low soil berm along drum base
        const aMid = s * 0.48;
        add(vh, new THREE.BoxGeometry(6.8, 0.22, 2.2), soilMat, Math.sin(aMid) * 14.35, yG + 0.11, Math.cos(aMid) * 14.35, 0, aMid, 0);
        // Concrete waste bin near central slate runner edge
        add(vh, new THREE.CylinderGeometry(0.30, 0.32, 0.92, 12), concColMat, s * 2.55, yG + 0.46, 15.1);
        add(vh, new THREE.CylinderGeometry(0.32, 0.32, 0.08, 12), darkTrim, s * 2.55, yG + 0.94, 15.1);
      }

      // 1g. Forecourt curb dome-topped grey stone bollards, 4 disk-canopy light columns, 2 slender wing trees & wayfinding sign
      const bollardXs = [-14.2, -9.8, -5.4, -2.55, 2.55, 6.8, 11.4, 15.8];
      for (const bx of bollardXs) {
        const wx = vx + 33.15 * 0.955 - bx * 0.296, wz = vz - 33.15 * 0.296 - bx * 0.955;
        const yb = heightAt(wx, wz);
        add(vh, new THREE.CylinderGeometry(0.21, 0.23, 0.62, 12), bollardMat, bx, yb + 0.31, 33.15);
        add(vh, new THREE.SphereGeometry(0.21, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), bollardMat, bx, yb + 0.62, 33.15);
      }
      const lightCols = [[-19.6, 29.2], [19.4, 29.2], [-11.8, 18.8], [11.6, 18.8]];
      const lampGlowMat = styleMat('#dcd6c8', '#efe8d8', yG + 3.5, yG + 4.8, { shadeScale: 0.2, nightGlow: '#4e3c22' });
      for (const [lx, lz] of lightCols) {
        const wx = vx + lz * 0.955 - lx * 0.296, wz = vz - lz * 0.296 - lx * 0.955;
        const yl = heightAt(wx, wz);
        add(vh, new THREE.CylinderGeometry(0.22, 0.27, 4.25, 14), concColMat, lx, yl + 2.12, lz);
        add(vh, new THREE.CylinderGeometry(0.29, 0.31, 0.45, 14), concColMat, lx, yl + 0.22, lz);
        add(vh, new THREE.CylinderGeometry(0.23, 0.23, 0.08, 12), darkTrim, lx, yl + 4.26, lz);
        add(vh, new THREE.CylinderGeometry(0.18, 0.18, 0.38, 12), lampGlowMat, lx, yl + 4.46, lz);
        add(vh, new THREE.CylinderGeometry(0.76, 0.72, 0.12, 16), metalMat, lx, yl + 4.68, lz);
      }
      // 2 slender deciduous street trees framing the left and right 2-bay wing screens (autumn gold/olive palette)
      for (const [tx, tz] of [[-22.6, 28.9], [21.4, 28.9]]) {
        const wx = vx + tz * 0.955 - tx * 0.296, wz = vz - tz * 0.296 - tx * 0.955;
        const yt = heightAt(wx, wz);
        add(vh, new THREE.CylinderGeometry(0.06, 0.10, 2.9, 8), trunkMat, tx, yt + 1.45, tz);
        add(vh, new THREE.DodecahedronGeometry(0.86, 1), treeGoldMat, tx, yt + 3.65, tz, 0, tx * 0.5, 0, 0.85, 1.32, 0.85);
        add(vh, new THREE.DodecahedronGeometry(0.68, 1), treeOliveMat, tx + 0.26, yt + 3.15, tz - 0.12, 0, 1.2, 0, 0.88, 1.12, 0.88);
        add(vh, new THREE.DodecahedronGeometry(0.58, 1), treeGoldMat, tx - 0.22, yt + 4.45, tz + 0.08, 0, 2.1, 0, 0.80, 1.08, 0.80);
      }
      // York's signature multi-blade white-slat directional wayfinding signpost + curb sign near right wing forecourt
      {
        const sx = 17.8, sz = 30.8;
        const wx = vx + sz * 0.955 - sx * 0.296, wz = vz - sz * 0.296 - sx * 0.955;
        const ys = heightAt(wx, wz);
        add(vh, new THREE.CylinderGeometry(0.045, 0.05, 3.05, 8), darkTrim, sx, ys + 1.52, sz);
        add(vh, new THREE.CylinderGeometry(0.08, 0.08, 0.08, 8), darkTrim, sx, ys + 3.06, sz);
        // Stacked white directional sign blades pointing left/right
        const blades = [
          [-0.48, 2.74, 0.88], [0.46, 2.74, 0.84],
          [-0.50, 2.52, 0.92], [0.44, 2.52, 0.80],
          [-0.46, 2.30, 0.84], [0.48, 2.30, 0.88],
          [-0.42, 2.08, 0.76],
        ];
        for (const [ox, by, bw] of blades) {
          add(vh, new THREE.BoxGeometry(bw, 0.15, 0.035), signWhiteMat, sx + ox, ys + by, sz);
        }
        // Small crosswalk sign on concrete base block near curb
        const cx = 16.0, cz = 32.5;
        const wcx = vx + cz * 0.955 - cx * 0.296, wcz = vz - cz * 0.296 - cx * 0.955;
        const yc = heightAt(wcx, wcz);
        add(vh, new THREE.BoxGeometry(0.46, 0.28, 0.46), concColMat, cx, yc + 0.14, cz);
        add(vh, new THREE.CylinderGeometry(0.03, 0.035, 2.35, 8), metalMat, cx, yc + 1.32, cz);
        add(vh, new THREE.CylinderGeometry(0.32, 0.32, 0.04, 8), metalMat, cx, yc + 2.38, cz, Math.PI / 2, 0, 0);
      }
      root.add(vh);

      // Silver-grey barrel vault over Vari Hall's rear central hall
      const bx = -123.5, bz = 84.5, yb = heightAt(bx, bz) + 10.23;
      const vault = new THREE.Group();
      vault.position.set(bx, yb, bz);
      vault.rotation.y = CAMPUS_ROT;
      add(vault, new THREE.CylinderGeometry(8.2, 8.2, 24.5, 20, 1, false, 0, Math.PI), metalMat, 0, 0, 0, Math.PI / 2, 0, Math.PI / 2, 1, 1, 0.58);
      add(vault, new THREE.BoxGeometry(16.8, 0.7, 25.0), limestoneMat, 0, 0.35, 0);
      root.add(vault);
    }

    // 2. Harry W. Arthurs Common: Canadian flag on flagpole west of the reflecting pond
    {
      const fx = -53.5, fz = 16.5, yg = heightAt(fx, fz);
      const plinthMat = styleMat('#c9c3b8', '#dcd7cd', yg, yg + 0.6);
      const poleMat = styleMat('#b8bfc7', '#e4e8ec', yg, yg + 14);
      const flagRed = styleMat('#b80f24', '#de1a34', yg + 10, yg + 14, { side: THREE.DoubleSide });
      const flagWhite = styleMat('#e8e6e0', '#ffffff', yg + 10, yg + 14, { side: THREE.DoubleSide });
      add(root, new THREE.CylinderGeometry(2.5, 2.7, 0.35, 18), plinthMat, fx, yg + 0.15, fz);
      add(root, new THREE.CylinderGeometry(0.08, 0.14, 13.5, 10), poleMat, fx, yg + 6.9, fz);
      add(root, new THREE.SphereGeometry(0.18, 10, 8), poleMat, fx, yg + 13.7, fz);
      // Canadian triband flag (red - white - red + stylized red maple leaf center)
      const fg = new THREE.Group();
      fg.position.set(fx, yg + 12.5, fz);
      fg.rotation.y = 0.55;
      add(fg, new THREE.BoxGeometry(0.75, 1.55, 0.04), flagRed, 0.45, 0, 0);
      add(fg, new THREE.BoxGeometry(1.45, 1.55, 0.04), flagWhite, 1.55, 0, 0);
      add(fg, new THREE.BoxGeometry(0.75, 1.55, 0.04), flagRed, 2.65, 0, 0);
      add(fg, new THREE.BoxGeometry(0.62, 0.62, 0.06), flagRed, 1.55, 0.04, 0, 0, 0, Math.PI / 4);
      add(fg, new THREE.BoxGeometry(0.12, 0.48, 0.06), flagRed, 1.55, -0.32, 0);
      root.add(fg);
    }

    // 3. First Student Centre: three distinctive oval blue-glazed rooftop skylights
    {
      const cx = -86.0, cz = -48.5, yRoof = heightAt(cx, cz) + 13.73;
      const glassMat = styleMat('#32506d', '#5d8ab0', yRoof, yRoof + 2.5);
      const trimMat = styleMat('#c9c3b8', '#e0dbd0', yRoof, yRoof + 2.5);
      const fg = new THREE.Group();
      fg.position.set(cx, yRoof, cz);
      fg.rotation.y = CAMPUS_ROT;
      for (const ox of [-15.5, 0, 15.5]) {
        add(fg, new THREE.CylinderGeometry(3.2, 3.4, 0.5, 18), trimMat, ox, 0.25, 0, 0, 0, 0, 1.65, 1, 0.85);
        add(fg, new THREE.SphereGeometry(3.1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), glassMat, ox, 0.45, 0, 0, 0, 0, 1.6, 0.52, 0.82);
      }
      root.add(fg);
    }

    // 4. Scott Library: blue-glazed structural grid atrium skylight
    {
      const sx = -296.7, sz = 111.4, yRoof = heightAt(sx, sz) + 22.85;
      const glassMat = styleMat('#2e5274', '#5a8ab5', yRoof, yRoof + 2.4);
      const steelMat = styleMat('#cfd4da', '#e6eaef', yRoof, yRoof + 2.4);
      const sg = new THREE.Group();
      sg.position.set(sx, yRoof, sz);
      sg.rotation.y = CAMPUS_ROT;
      add(sg, new THREE.BoxGeometry(22.4, 1.2, 18.4), steelMat, 0, 0.6, 0);
      add(sg, new THREE.BoxGeometry(21.6, 0.35, 17.6), glassMat, 0, 1.32, 0);
      for (let x = -9; x <= 9; x += 3.0) add(sg, new THREE.BoxGeometry(0.24, 0.48, 17.8), steelMat, x, 1.42, 0);
      for (let z = -7.5; z <= 7.5; z += 3.0) add(sg, new THREE.BoxGeometry(21.8, 0.48, 0.24), steelMat, 0, 1.42, z);
      root.add(sg);
    }

    // 5. Central Square: iconic dark slate pyramidal roof + blue square lantern monitor
    {
      const cx = -235.0, cz = 118.0, yRoof = heightAt(cx, cz) + 5.9;
      const slateMat = styleMat('#585d66', '#767c87', yRoof, yRoof + 6.5);
      const glassMat = styleMat('#305478', '#5c8cb5', yRoof + 4.5, yRoof + 7.2);
      const capMat = styleMat('#4a4f57', '#676d77', yRoof + 6, yRoof + 7.5);
      const cg = new THREE.Group();
      cg.position.set(cx, yRoof, cz);
      cg.rotation.y = CAMPUS_ROT + Math.PI / 4;
      add(cg, new THREE.ConeGeometry(18.5, 5.2, 4), slateMat, 0, 2.6, 0);
      add(cg, new THREE.BoxGeometry(5.6, 1.5, 5.6), glassMat, 0, 4.95, 0, 0, Math.PI / 4, 0);
      add(cg, new THREE.ConeGeometry(4.4, 1.1, 4), capMat, 0, 6.25, 0);
      root.add(cg);
    }

    // 6. Steacie Science & Engineering Library: twin tall silver exhaust stacks
    {
      const stackMat = styleMat('#adb3ba', '#dce0e5', 0, 20);
      for (const [tx, tz] of [[-325.0, -46.0], [-320.0, -48.0]]) {
        const yRoof = heightAt(tx, tz) + 6.4;
        add(root, new THREE.CylinderGeometry(0.95, 1.1, 6.4, 14), stackMat, tx, yRoof + 3.2, tz);
        add(root, new THREE.CylinderGeometry(1.18, 1.18, 0.35, 14), stackMat, tx, yRoof + 6.3, tz);
      }
    }

    // 7. Allan I. Carswell Astronomical Observatory: twin white hemispherical domes
    {
      const domeMat = styleMat('#e3e5e8', '#f8f9fa', 12, 22);
      const slitMat = styleMat('#2f353d', '#47505c', 12, 22);
      for (const [ox, oz] of [[-438.5, -50.0], [-431.5, -52.2]]) {
        const yRoof = heightAt(ox, oz) + 15.13;
        add(root, new THREE.CylinderGeometry(3.45, 3.45, 1.0, 18), domeMat, ox, yRoof + 0.5, oz);
        add(root, new THREE.SphereGeometry(3.45, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), domeMat, ox, yRoof + 1.0, oz);
        add(root, new THREE.BoxGeometry(0.75, 2.6, 3.55), slitMat, ox, yRoof + 2.5, oz, 0, CAMPUS_ROT, 0);
      }
    }

    // 8. York University TTC Subway Station: sculpted white boomerang/wing canopy
    {
      const tx = 152.9, tz = -45.2, yRoof = heightAt(tx, tz) + 6.2;
      const whiteMat = styleMat('#e4e8ec', '#f8fafc', yRoof, yRoof + 4.5);
      const darkRim = styleMat('#3c5e80', '#5a83ab', yRoof, yRoof + 3.0);
      const tg = new THREE.Group();
      tg.position.set(tx, yRoof, tz);
      tg.rotation.y = CAMPUS_ROT;
      // Two gently angled aerodynamic white wing lobes forming the station's iconic sweeping canopy
      add(tg, new THREE.CylinderGeometry(11.5, 12.2, 1.1, 24), whiteMat, -2, 1.4, -14, 0.08, 0, -0.05, 1.1, 1, 1.85);
      add(tg, new THREE.CylinderGeometry(11.5, 12.2, 1.1, 24), whiteMat, 2, 1.4, 14, -0.08, 0, 0.05, 1.1, 1, 1.85);
      add(tg, new THREE.BoxGeometry(14.5, 1.6, 16.0), darkRim, 0, 0.4, 0);
      root.add(tg);
    }

    // 9. Stong Pond: walkable cedar wooden pier jutting west from east shore
    {
      const px = -366.5, pz = 308.0, yShore = heightAt(-359.5, 308.0);
      const yDeck = yShore + 0.25;
      const woodMat = styleMat('#7a5434', '#9a6e47', yDeck - 1.2, yDeck + 0.4);
      const postMat = styleMat('#4f3621', '#6b4a2e', yDeck - 2.0, yDeck + 1.2);
      add(root, new THREE.BoxGeometry(14.5, 0.28, 4.2), woodMat, px, yDeck - 0.14, pz);
      for (const ox of [-6.8, -2.5, 2.0, 6.5]) {
        for (const oz of [-1.85, 1.85]) {
          add(root, new THREE.CylinderGeometry(0.12, 0.14, 2.4, 8), postMat, px + ox, yDeck - 0.45, pz + oz);
        }
      }
      // Subtle low timber curb rails along pier edges
      for (const oz of [-1.95, 1.95]) {
        add(root, new THREE.BoxGeometry(14.5, 0.16, 0.18), postMat, px, yDeck + 0.08, pz + oz);
      }
    }

    // 10. 74 Arboretum Lane Parking Lot: north concrete retaining wall + parking signs, south Scott utility box + yellow bollards, and parked service vehicles
    {
      const ux = 0.9557, uz = -0.2945, rotY = Math.atan2(ux, uz) - Math.PI / 2; // local +X runs ENE along Arboretum Ln, local +Z runs SSE toward Scott Library
      const wallMat = styleMat('#bdb6aa', '#d4cec2', -4, 1);
      const poleMat = styleMat('#6b7078', '#9ea4ad', -4, 2);
      const signMat = styleMat('#e4e2dc', '#f7f6f2', -4, 2);
      const boxMat = styleMat('#aeb6be', '#cdd4dc', -4, 3);
      const trimMat = styleMat('#4c545e', '#69727e', -4, 3);
      const yellowMat = styleMat('#d4a017', '#f0c430', -4, 1);
      const vanWhite = styleMat('#dcdde0', '#f5f6f8', -4, 2);
      const carDark = styleMat('#2c333d', '#444e5c', -4, 2);
      const glassMat = styleMat('#283645', '#445c73', -4, 2);
      const tyreMat = styleMat('#1e2024', '#2e3138', -4, 1);

      // North retaining wall + reserved parking signs along the grass slope edge
      for (let i = 0; i < 10; i++) {
        const s = 2.5 + i * 5.0;
        const wx = -354.5 + ux * s, wz = 62.6 + uz * s, yg = heightAt(wx, wz);
        add(root, new THREE.BoxGeometry(5.1, 1.25, 0.45), wallMat, wx, yg + 0.45, wz, 0, rotY, 0);
        if (i % 2 === 0 && i < 9) {
          const sx = wx + uz * 0.75, sz = wz - ux * 0.75, ys = heightAt(sx, sz);
          add(root, new THREE.CylinderGeometry(0.04, 0.04, 1.8, 6), poleMat, sx, ys + 0.9, sz);
          add(root, new THREE.BoxGeometry(0.42, 0.56, 0.05), signMat, sx, ys + 1.55, sz, 0, rotY, 0);
        }
      }

      // South side (Scott Library edge): grey-blue utility enclosure + yellow safety bollards
      {
        const bx = -321.0, bz = 71.8, yg = heightAt(bx, bz);
        const ug = new THREE.Group();
        ug.position.set(bx, yg, bz);
        ug.rotation.y = rotY;
        add(ug, new THREE.BoxGeometry(10.5, 2.9, 3.0), boxMat, 0, 1.45, 0);
        add(ug, new THREE.BoxGeometry(10.7, 0.18, 3.2), trimMat, 0, 2.92, 0);
        add(ug, new THREE.BoxGeometry(1.1, 2.1, 0.08), trimMat, 1.8, 1.05, -1.52); // steel service door
        for (const ox of [-5.8, -3.2, -0.6, 2.2, 4.8]) {
          add(ug, new THREE.CylinderGeometry(0.11, 0.12, 1.05, 10), yellowMat, ox, 0.52, -2.05);
        }
        root.add(ug);
      }

      // Parked vehicles (two white York service vans + one dark sedan)
      const parked = (x, z, yaw, bodyMat, isVan) => {
        const yg = heightAt(x, z), vg = new THREE.Group();
        vg.position.set(x, yg, z);
        vg.rotation.y = yaw;
        const len = isVan ? 4.6 : 4.2, h = isVan ? 1.85 : 1.32;
        add(vg, new THREE.BoxGeometry(1.85, h * 0.55, len), bodyMat, 0, 0.35 + h * 0.275, 0);
        add(vg, new THREE.BoxGeometry(1.74, h * 0.45, isVan ? len * 0.78 : len * 0.52), bodyMat, 0, 0.35 + h * 0.72, isVan ? -0.35 : -0.15);
        add(vg, new THREE.BoxGeometry(1.78, h * 0.34, isVan ? 1.4 : len * 0.46), glassMat, 0, 0.35 + h * 0.72, isVan ? 0.95 : -0.15);
        for (const sx of [-0.88, 0.88]) for (const sz of [-1.35, 1.35]) {
          add(vg, new THREE.CylinderGeometry(0.32, 0.32, 0.22, 10), tyreMat, sx, 0.32, sz, 0, 0, Math.PI / 2);
        }
        root.add(vg);
      };
      parked(-323.0, 55.8, rotY, vanWhite, true);           // white van parked in north stalls
      parked(-308.5, 62.6, rotY + Math.PI / 2, vanWhite, true); // white service van along south side
      parked(-306.5, 53.5, rotY + Math.PI / 2, carDark, false); // dark car at east end
    }

    // 11. Curtis Lecture Halls (CLH, 125 Campus Walk) north facade: vertical board-formed brutalist concrete
    //     cantilevered upper bay with undivided ribbon windows & deep shadow soffit, bush-hammered exposed-aggregate
    //     ground walls framed by smooth concrete lintel/borders, 4-leaf dark-bronze entrance with heavy transom beam
    //     & vertical pull handles, concrete curb ramp with single-bar galvanized handrails, York 125 Campus Walk sign,
    //     stainless recycling station, refined ivy/landscaping, and stepped brutalist rooftop penthouses.
    {
      const cx = -270.5, cz = 12.5; // exact midpoint of north central bay (vertices 35..36)
      const yG = heightAt(cx, cz);
      const clh = new THREE.Group();
      clh.name = 'curtis-lecture-halls-facade';
      clh.position.set(cx, 0, cz);
      // Local +X = West (-0.9533, +0.3020) [right in Street View]; +Z = North (-0.3020, -0.9533) [toward Campus Walk]
      clh.rotation.y = Math.atan2(-0.3020, -0.9533);
      const toW = (lx, lz) => [cx - lz * 0.3020 - lx * 0.9533, cz - lz * 0.9533 + lx * 0.3020];

      // 11-tex1: Authentic vertical board-formed / fluted brutalist concrete (with panel joints, lift seams, tie-rod holes & rain streaks)
      const makeVertBoardTex = (w, h, panelW, liftStep) => {
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const g = c.getContext('2d');
        g.fillStyle = '#a7a197'; g.fillRect(0, 0, w, h);
        // Fine vertical board-form fluting & tonal variation
        for (let x = 0; x < w; x += 6) {
          g.fillStyle = (x % 12 === 0) ? 'rgba(64,59,52,0.13)' : 'rgba(235,230,220,0.08)';
          g.fillRect(x, 0, 2, h);
        }
        // Crisp vertical panel seam joints + subtle vertical rain-streak weathering under each joint
        for (let x = 0; x < w; x += panelW) {
          g.fillStyle = 'rgba(48,44,39,0.34)'; g.fillRect(x, 0, 2, h);
          const rg = g.createLinearGradient(0, 0, 0, Math.min(h, 110));
          rg.addColorStop(0, 'rgba(46,42,36,0.36)'); rg.addColorStop(1, 'rgba(46,42,36,0)');
          g.fillStyle = rg; g.fillRect(x - 6, 0, 14, Math.min(h, 110));
        }
        // Horizontal concrete pour lift seams + recessed tie-rod hole pairs
        if (liftStep > 0) {
          for (let y = liftStep; y < h; y += liftStep) {
            g.fillStyle = 'rgba(50,46,40,0.32)'; g.fillRect(0, y, w, 2);
          }
          g.fillStyle = 'rgba(42,38,34,0.48)';
          for (let y = Math.round(liftStep * 0.35); y < h; y += liftStep) {
            for (let x = Math.round(panelW * 0.25); x < w; x += Math.round(panelW * 0.5)) {
              g.fillRect(x - 1, y - 1, 3, 3);
            }
          }
        }
        // Top drip weathering gradient
        const wg = g.createLinearGradient(0, 0, 0, Math.round(h * 0.32));
        wg.addColorStop(0, 'rgba(54,50,44,0.28)'); wg.addColorStop(1, 'rgba(54,50,44,0)');
        g.fillStyle = wg; g.fillRect(0, 0, w, Math.round(h * 0.32));
        return texMat(c);
      };
      const brutalVertMat = makeVertBoardTex(512, 512, 64, 170);
      const spandrelVertMat = makeVertBoardTex(1024, 128, 72, 0);

      // 11-tex2: Coarse bush-hammered exposed-aggregate ground wall panels framed by smooth pale concrete borders
      const bushC = document.createElement('canvas');
      bushC.width = 512; bushC.height = 256;
      const bg = bushC.getContext('2d');
      bg.fillStyle = '#9c968b'; bg.fillRect(0, 0, 512, 256);
      // Deterministic bush-hammered aggregate speckles
      let seed = 1337;
      for (let i = 0; i < 6500; i++) {
        seed = (seed * 16807) % 2147483647;
        const px = seed % 512;
        seed = (seed * 16807) % 2147483647;
        const py = seed % 256;
        bg.fillStyle = (i & 1) ? 'rgba(58,54,48,0.24)' : 'rgba(225,220,210,0.20)';
        bg.fillRect(px, py, 2, 2);
      }
      // Smooth recessed pale-concrete perimeter border strips & center vertical joint (matching clh_ext_6.jpg)
      bg.fillStyle = '#b4afa5';
      bg.fillRect(0, 0, 512, 16); bg.fillRect(0, 240, 512, 16);
      bg.fillRect(0, 0, 14, 256); bg.fillRect(498, 0, 14, 256);
      bg.fillRect(250, 0, 12, 256);
      bg.fillStyle = 'rgba(58,54,48,0.34)';
      bg.fillRect(0, 16, 512, 2); bg.fillRect(256, 0, 2, 256);
      const bushHammerMat = texMat(bushC);

      const concLight = styleMat('#b9b4aa', '#cec9bf', yG, yG + 12);
      const concShade = styleMat('#8f8a81', '#a6a097', yG, yG + 10);
      const concDark = styleMat('#44423e', '#5a5752', yG, yG + 10);
      const soffitDark = styleMat('#302e2b', '#44413d', yG, yG + 6);
      const ribbonGlass = styleMat('#3a5772', '#6b8fae', yG + 4.5, yG + 8.0, { nightGlow: '#2c261e' });
      const doorGlass = styleMat('#1b242e', '#324659', yG, yG + 4.0, { shadeScale: 0.4, nightGlow: '#3c2f1e' });
      const darkBronze = styleMat('#1f2125', '#33363c', yG, yG + 10);
      const steelMat = styleMat('#aeb4bb', '#dce1e6', yG, yG + 5);
      const blackPole = styleMat('#1c1e22', '#2f3238', yG, yG + 6);
      const binBlue = styleMat('#1b5fb0', '#2d82e0', yG, yG + 3);
      const binSteel = styleMat('#8d939a', '#b6bcc4', yG, yG + 3);
      const yorkRed = styleMat('#b8112a', '#d61c38', yG, yG + 3);
      const ivyDark = styleMat('#274a22', '#3c6b30', yG, yG + 9.5);
      const ivyBright = styleMat('#3c6d2b', '#5a913d', yG, yG + 9.5);
      const crimsonDark = styleMat('#502430', '#6d3242', yG, yG + 10);
      const crimsonLight = styleMat('#6e3242', '#914559', yG, yG + 10);
      const shrubMat = styleMat('#335627', '#507d37', yG, yG + 2.5);
      const soilMat = styleMat('#3e3328', '#524436', yG, yG + 1.0);
      const fixtureGlow = styleMat('#e4e0d4', '#f7f4ea', yG + 3, yG + 5, { shadeScale: 0.15, nightGlow: '#524126' });

      // 11a. Flanking vertical board-formed brutalist north wing walls + stepped rooftop mechanical/lecture-hall volumes
      add(clh, new THREE.BoxGeometry(26.1, 9.1, 0.55), brutalVertMat, -23.6, yG + 4.55, -1.62);
      add(clh, new THREE.BoxGeometry(26.1, 0.22, 0.72), concDark, -23.6, yG + 9.15, -1.58);
      add(clh, new THREE.BoxGeometry(26.0, 9.1, 0.55), brutalVertMat, 23.6, yG + 4.55, -1.72);
      add(clh, new THREE.BoxGeometry(26.0, 0.22, 0.72), concDark, 23.6, yG + 9.15, -1.68);
      // Stepped brutalist concrete rooftop penthouses clad in matching vertical board-formed concrete
      add(clh, new THREE.BoxGeometry(8.8, 2.95, 6.6), brutalVertMat, -12.6, yG + 10.50, -7.2);
      add(clh, new THREE.BoxGeometry(8.95, 0.18, 6.75), concDark, -12.6, yG + 12.02, -7.2);
      add(clh, new THREE.BoxGeometry(9.4, 3.15, 6.8), brutalVertMat, 13.0, yG + 10.60, -7.4);
      add(clh, new THREE.BoxGeometry(9.55, 0.18, 6.95), concDark, 13.0, yG + 12.22, -7.4);

      // 11b. Iconic cantilevered 2nd-floor vertical-board brutalist concrete bay + undivided ribbon window + deep shadow soffit
      const bayW = 21.6;
      add(clh, new THREE.BoxGeometry(bayW, 0.96, 3.60), spandrelVertMat, 0, yG + 4.82, 0.08); // cantilevered lower spandrel beam
      add(clh, new THREE.BoxGeometry(bayW - 0.1, 0.36, 3.30), soffitDark, 0, yG + 4.26, -0.02); // deep dark shadow soffit band
      add(clh, new THREE.BoxGeometry(bayW, 1.85, 3.60), spandrelVertMat, 0, yG + 8.38, 0.08); // upper brutalist parapet beam
      add(clh, new THREE.BoxGeometry(bayW + 0.16, 0.22, 3.74), concDark, 0, yG + 9.34, 0.08); // roof coping lip
      for (const s of [-1, 1]) {
        add(clh, new THREE.BoxGeometry(0.75, 2.26, 3.56), brutalVertMat, s * (bayW / 2 - 0.37), yG + 6.38, 0.08);
      }
      // Continuous undivided tall-pane ribbon window (NO horizontal mid-transom bar, matching clh_ext_6.jpg)
      add(clh, new THREE.BoxGeometry(bayW - 1.4, 2.22, 0.38), concDark, 0, yG + 6.38, 1.42);
      add(clh, new THREE.PlaneGeometry(bayW - 1.5, 2.16), ribbonGlass, 0, yG + 6.38, 1.65);
      for (let mx = -9.6; mx <= 9.6; mx += 1.6) {
        add(clh, new THREE.BoxGeometry(0.11, 2.22, 0.18), darkBronze, mx, yG + 6.38, 1.72);
      }
      add(clh, new THREE.BoxGeometry(bayW - 1.4, 0.12, 0.24), darkBronze, 0, yG + 5.28, 1.76); // crisp dark window sill frame

      // 11c. Recessed ground-level alcove: smooth horizontal concrete lintel + bush-hammered flanking panels + 4-leaf bronze portal
      add(clh, new THREE.BoxGeometry(bayW - 0.2, 0.72, 0.75), concShade, 0, yG + 3.88, 0.48); // smooth continuous concrete lintel band
      for (const s of [-1, 1]) {
        add(clh, new THREE.BoxGeometry(7.55, 3.65, 0.80), bushHammerMat, s * 7.0, yG + 1.78, 0.50); // coarse bush-hammered aggregate panels
      }
      // Small square exterior wall light fixture on smooth concrete lintel just east (left) of doorway
      add(clh, new THREE.BoxGeometry(0.24, 0.24, 0.16), darkBronze, -3.55, yG + 3.84, 0.90);
      add(clh, new THREE.BoxGeometry(0.18, 0.18, 0.06), fixtureGlow, -3.55, yG + 3.84, 0.97);

      // Wide 4-leaf dark-bronze entrance portal with heavy 0.44 m solid transom header beam & 2 wide upper transom panes
      const dW = 6.4, dH = 3.55, dZ = 0.28;
      add(clh, new THREE.BoxGeometry(dW + 0.30, dH + 0.16, 0.36), darkBronze, 0, yG + dH / 2 - 0.05, dZ);
      add(clh, new THREE.PlaneGeometry(dW - 0.12, dH - 0.10), doorGlass, 0, yG + dH / 2 - 0.05, dZ + 0.20);
      // Heavy solid dark-bronze transom header beam (~0.44 m tall) separating doors from 2 wide upper transom panes
      add(clh, new THREE.BoxGeometry(dW + 0.08, 0.44, 0.22), darkBronze, 0, yG + 2.42, dZ + 0.24);
      // Upper transom: ONLY 1 center vertical mullion + outer frame (2 wide glass panes above header)
      for (const mx of [-3.12, 0, 3.12]) {
        add(clh, new THREE.BoxGeometry(0.10, 0.95, 0.16), darkBronze, mx, yG + 3.05, dZ + 0.24);
      }
      // Lower 4-leaf doors: 5 vertical stiles + vertical silver/chrome door pull handles on pairs
      for (const mx of [-3.12, -1.56, 0, 1.56, 3.12]) {
        add(clh, new THREE.BoxGeometry(0.12, 2.35, 0.16), darkBronze, mx, yG + 1.12, dZ + 0.25);
      }
      for (const px of [-1.72, -1.40, -0.16, 0.16, 1.40, 1.72]) {
        add(clh, new THREE.BoxGeometry(0.035, 0.38, 0.14), steelMat, px, yG + 1.12, dZ + 0.28);
      }

      // 11d. Natural poured-concrete accessible entrance ramp flowing straight from Campus Walk into the 4-leaf doorway,
      //      aligned cleanly to both door jambs with segmented concrete curbs & single-bar galvanized handrails
      {
        const rCx = 0.25, rW = 6.2; // spans x in [-2.85, +3.35], opening cleanly into all 4 entrance doors
        const zTop = 2.4, zBot = 8.5, rLen = zBot - zTop;
        const [wxL, wzL] = toW(rCx - rW / 2, zBot), [wxR, wzR] = toW(rCx + rW / 2, zBot);
        const yBot = Math.max(heightAt(wxL, wzL), heightAt(wxR, wzR)) + 0.04;
        const yTop = Math.max(yG + 0.14, yBot + 0.06);
        const dy = yTop - yBot;
        const pitch = Math.atan2(dy, rLen);
        // Flush pale poured-concrete entrance landing directly in front of all 4 glass doors
        add(clh, new THREE.BoxGeometry(rW + 0.8, 0.42, 2.35), concLight, rCx, yTop - 0.21, 1.45);
        // Smooth sloped concrete ramp deck seamlessly connecting Campus Walk to entrance landing
        const hyp = Math.hypot(rLen, dy);
        add(clh, new THREE.BoxGeometry(rW, 0.36, hyp + 0.25), concLight, rCx, (yTop + yBot) / 2 - 0.18, (zTop + zBot) / 2, pitch, 0, 0);

        // Flanking smooth-sloped concrete curbs + single-bar galvanized tubular steel handrails on both sides
        // West rail (x = +3.55, z = 2.4..8.6) aligns right beside pos (-277.0, 0.25, 5.6) [lx = +4.11, lz = +8.54]
        for (const cxSide of [-3.05, 3.55]) {
          const span = zBot - zTop;
          const y0 = yTop + 0.36, y1 = yBot + 0.36;
          const curbHyp = Math.hypot(span, y0 - y1);
          const curbPitch = Math.atan2(y0 - y1, span);
          add(clh, new THREE.BoxGeometry(0.28, 0.64, curbHyp), concLight, cxSide, (y0 + y1) / 2 - 0.32, (zTop + zBot) / 2, curbPitch, 0, 0);
          // Single-bar galvanized handrail following ramp slope + vertical posts anchored solidly into curb
          const rY0 = yTop + 0.98, rY1 = yBot + 0.98;
          add(clh, new THREE.CylinderGeometry(0.028, 0.028, curbHyp, 8), steelMat, cxSide, (rY0 + rY1) / 2, (zTop + zBot) / 2, Math.PI / 2 + curbPitch, 0, 0);
          for (let k = 0; k <= 4; k++) {
            const zp = zTop + (k / 4) * span;
            const yp = yTop * (1 - k / 4) + yBot * (k / 4);
            add(clh, new THREE.CylinderGeometry(0.026, 0.026, 0.66, 6), steelMat, cxSide, yp + 0.66, zp);
          }
        }

        // West apron safety railing returning from the ramp curb along the shrub/drop-off edge (x: 3.55 -> 10.6, z: 2.4)
        {
          const rx0 = 3.55, rx1 = 10.6, rSpan = rx1 - rx0, rzEdge = 2.4;
          const [wx0, wz0] = toW(rx0, rzEdge), [wx1, wz1] = toW(rx1, rzEdge);
          const ye0 = Math.max(yTop, heightAt(wx0, wz0)), ye1 = Math.max(yTop, heightAt(wx1, wz1));
          const rSlope = Math.atan2(ye1 - ye0, rSpan);
          const rLenW = Math.hypot(rSpan, ye1 - ye0);
          add(clh, new THREE.BoxGeometry(rLenW, 1.10, 0.28), concLight, (rx0 + rx1) / 2, (ye0 + ye1) / 2 - 0.19, rzEdge, 0, 0, rSlope);
          add(clh, new THREE.CylinderGeometry(0.028, 0.028, rLenW, 8), steelMat, (rx0 + rx1) / 2, (ye0 + ye1) / 2 + 0.98, rzEdge, 0, 0, Math.PI / 2 + rSlope);
          for (let k = 0; k <= 4; k++) {
            const xp = rx0 + (k / 4) * rSpan;
            const yp = ye0 * (1 - k / 4) + ye1 * (k / 4);
            add(clh, new THREE.CylinderGeometry(0.026, 0.026, 0.68, 6), steelMat, xp, yp + 0.65, rzEdge);
          }
        }
      }

      // 11e. Refined natural climbing ivy on right brutalist wing + shrubs + multi-cluster crimson tree + east recycling station
      for (let i = 0; i < 36; i++) {
        const col = i % 12, row = Math.floor(i / 12);
        const ix = 11.4 + col * 1.18 + (row % 2) * 0.42;
        const iy = yG + 8.3 - row * 1.05 - (col < 3 ? (3 - col) * 0.35 : 0) - ((i * 7) % 5) * 0.14;
        if (iy < yG + 4.0) continue;
        const r = 0.42 + ((i * 3) % 4) * 0.10;
        add(clh, new THREE.DodecahedronGeometry(r, 1), i % 2 ? ivyBright : ivyDark, ix, iy, -1.40, 0, i * 0.8, 0, 1.25, 0.90, 0.12);
      }
      // Shrub beds tucked cleanly behind west railing & along east edge (never clipping ramp or Campus Walk)
      add(clh, new THREE.BoxGeometry(16.0, 0.22, 2.1), soilMat, 13.5, yG + 0.11, 1.1);
      for (let sx = 5.4; sx <= 21.5; sx += 2.0) {
        const rad = 0.68 + ((Math.round(sx) * 7) % 3) * 0.16;
        add(clh, new THREE.DodecahedronGeometry(rad, 1), (Math.round(sx) % 2) ? shrubMat : ivyDark, sx, yG + rad * 0.62, 1.25 + (sx % 0.6), 0, sx, 0, 1.20, 0.72, 0.95);
      }
      for (let sx = -14.5; sx <= -5.5; sx += 2.1) {
        const rad = 0.76 + (Math.abs(Math.round(sx)) % 3) * 0.18;
        add(clh, new THREE.DodecahedronGeometry(rad, 1), (Math.abs(Math.round(sx)) % 2) ? shrubMat : ivyBright, sx, yG + rad * 0.65, 2.0 + (Math.abs(sx) % 1.2), 0, sx, 0, 1.2, 0.75, 1.0);
      }
      // Stainless-steel recycling station + blue bin tucked cleanly at east (left) apron edge (matching clh_ext_6.jpg)
      {
        const rx = -10.8, rz = 4.6;
        const [wx, wz] = toW(rx, rz);
        const yr = heightAt(wx, wz);
        add(clh, new THREE.BoxGeometry(1.75, 1.18, 0.76), binSteel, rx, yr + 0.60, rz);
        add(clh, new THREE.BoxGeometry(1.62, 0.72, 0.04), darkBronze, rx, yr + 0.56, rz + 0.39);
        add(clh, new THREE.BoxGeometry(0.68, 0.62, 0.05), yorkRed, rx + 0.42, yr + 0.56, rz + 0.40);
        add(clh, new THREE.BoxGeometry(1.05, 0.78, 0.68), binBlue, rx - 1.55, yr + 0.39, rz);
      }
      // Natural multi-clustered crimson-purple ornamental tree on the far right
      {
        const tx = 20.5, tz = 2.6;
        const [wx, wz] = toW(tx, tz);
        const yt = heightAt(wx, wz);
        add(clh, new THREE.CylinderGeometry(0.12, 0.20, 3.0, 8), soilMat, tx, yt + 1.5, tz);
        add(clh, new THREE.DodecahedronGeometry(1.85, 1), crimsonDark, tx, yt + 4.35, tz, 0, 0.4, 0, 1.15, 0.98, 1.10);
        add(clh, new THREE.DodecahedronGeometry(1.45, 1), crimsonLight, tx + 1.05, yt + 5.15, tz - 0.35, 0, 1.2, 0, 1.05, 0.95, 1.00);
        add(clh, new THREE.DodecahedronGeometry(1.38, 1), crimsonLight, tx - 0.98, yt + 4.95, tz + 0.38, 0, 2.1, 0, 1.05, 0.95, 1.05);
        add(clh, new THREE.DodecahedronGeometry(1.22, 1), crimsonDark, tx + 0.15, yt + 5.85, tz + 0.10, 0, 0.9, 0, 1.10, 0.88, 1.00);
      }

      // 11f. York University Wayfinding Sign ("Curtis Lecture Halls / 125 Campus Walk") + Black Modern Lamp Pole
      {
        const signC = document.createElement('canvas');
        signC.width = 256; signC.height = 384;
        const sc = signC.getContext('2d');
        sc.fillStyle = '#f3f2ee'; sc.fillRect(0, 0, 256, 384);
        sc.fillStyle = '#b91c2e'; sc.fillRect(0, 0, 256, 102); // York Red header bar
        // White-bordered red "YORK U" badge mounted top-right (matching clh_ext_6.jpg)
        sc.fillStyle = '#ffffff'; sc.fillRect(184, 14, 54, 72);
        sc.fillStyle = '#b91c2e'; sc.fillRect(191, 28, 40, 44);
        sc.fillStyle = '#ffffff'; sc.font = 'bold 28px sans-serif'; sc.textAlign = 'center'; sc.fillText('U', 211, 60);
        sc.fillStyle = '#b91c2e'; sc.font = 'bold 11px sans-serif'; sc.fillText('YORK', 211, 25);
        // Right-aligned dark-charcoal building title + "125 Campus Walk" address
        sc.textAlign = 'right';
        sc.fillStyle = '#1f2226'; sc.font = 'bold 28px sans-serif';
        sc.fillText('Curtis', 238, 162);
        sc.fillText('Lecture Halls', 238, 198);
        sc.fillStyle = '#4a4e54'; sc.font = 'bold 18px sans-serif';
        sc.fillText('125 Campus Walk', 238, 256);
        sc.strokeStyle = '#d4d2cc'; sc.lineWidth = 4; sc.strokeRect(2, 2, 252, 380);
        const signMat = texMat(signC, { side: THREE.DoubleSide });

        const sx = 9.4, sz = 7.4;
        const [wx, wz] = toW(sx, sz);
        const ys = heightAt(wx, wz);
        // Circular base flange + stout pale-grey steel pole + twin side-clamping brackets
        add(clh, new THREE.CylinderGeometry(0.14, 0.16, 0.08, 12), steelMat, sx, ys + 0.04, sz);
        add(clh, new THREE.CylinderGeometry(0.055, 0.06, 3.45, 10), steelMat, sx, ys + 1.72, sz);
        add(clh, new THREE.BoxGeometry(0.16, 0.09, 0.14), concDark, sx - 0.04, ys + 3.04, sz);
        add(clh, new THREE.BoxGeometry(0.16, 0.09, 0.14), concDark, sx - 0.04, ys + 2.12, sz);
        add(clh, new THREE.BoxGeometry(0.96, 1.32, 0.06), concLight, sx - 0.52, ys + 2.58, sz);
        add(clh, new THREE.PlaneGeometry(0.92, 1.28), signMat, sx - 0.52, ys + 2.58, sz + 0.036);
        add(clh, new THREE.PlaneGeometry(0.92, 1.28), signMat, sx - 0.52, ys + 2.58, sz - 0.036, 0, Math.PI, 0);
      }
      {
        const lx = -4.2, lz = 7.6;
        const [wx, wz] = toW(lx, lz);
        const yl = heightAt(wx, wz);
        const lampHeadGlow = styleMat('#dcd6c8', '#efe8d8', yl + 4.8, yl + 5.6, { shadeScale: 0.15, nightGlow: '#4e3c22' });
        add(clh, new THREE.CylinderGeometry(0.075, 0.095, 5.45, 10), blackPole, lx, yl + 2.72, lz);
        add(clh, new THREE.CylinderGeometry(0.32, 0.24, 0.22, 12), blackPole, lx, yl + 5.52, lz);
        add(clh, new THREE.CylinderGeometry(0.18, 0.14, 0.08, 10), lampHeadGlow, lx, yl + 5.38, lz);
      }

      root.add(clh);
    }

    // 12. Raised Poured-Concrete Planters in the middle of the Bergeron -> Campus Walk -> First Student Centre pathway
    //     Each planter features a beveled poured-concrete sit-wall curb, coping rim, dark mulch bed, ornamental shrubs,
    //     and a young leafy Campus Walk tree (plus concrete trash & blue recycling bins beside the Curtis foreground planter).
    {
      const wallMat = styleMat('#bdb8ae', '#cfcac0', -3, 3);
      const copeMat = styleMat('#d4cfc6', '#e4e0d8', -3, 3);
      const plinthMat = styleMat('#8f8a81', '#a39e95', -3, 2);
      const soilMat = styleMat('#3b3026', '#4f4033', -3, 2);
      const trunkMat = styleMat('#6b5848', '#85705d', -3, 6);
      const leafBright = styleMat('#4d7c2e', '#76a844', -2, 8);
      const leafMid = styleMat('#386127', '#588a3a', -2, 8);
      const leafDeep = styleMat('#274a23', '#3e6b32', -2, 6);
      const flowerMat = styleMat('#dcd9ce', '#f2f0e6', -2, 4);
      const binConc = styleMat('#9e9a92', '#b5b1a8', -3, 2);
      const binBlue = styleMat('#1c60a8', '#2f82d4', -3, 2);
      const binDark = styleMat('#23262b', '#363a42', -3, 2);

      const addConcretePlanter = (x, z, rotY, len, wid, seed, { hasTree = true, hasBins = false } = {}) => {
        const yg = heightAt(x, z);
        const pg = new THREE.Group();
        pg.position.set(x, yg, z);
        pg.rotation.y = rotY;

        const h = 0.62, t = 0.24;
        // Deep underground-extended plinth + main concrete tub walls + wider smooth poured-concrete coping sit-rim
        add(pg, new THREE.BoxGeometry(len - 0.10, 0.48, wid - 0.10), plinthMat, 0, -0.06, 0);
        add(pg, new THREE.BoxGeometry(len, h - 0.08, wid), wallMat, 0, 0.08 + (h - 0.08) / 2, 0);
        // Perimeter top coping rim (4 beams leaving recessed soil pocket)
        add(pg, new THREE.BoxGeometry(len + 0.10, 0.11, t + 0.06), copeMat, 0, h, -wid / 2 + t / 2);
        add(pg, new THREE.BoxGeometry(len + 0.10, 0.11, t + 0.06), copeMat, 0, h, wid / 2 - t / 2);
        add(pg, new THREE.BoxGeometry(t + 0.06, 0.11, wid - t * 2 + 0.06), copeMat, -len / 2 + t / 2, h, 0);
        add(pg, new THREE.BoxGeometry(t + 0.06, 0.11, wid - t * 2 + 0.06), copeMat, len / 2 - t / 2, h, 0);
        // Recessed mulch/soil bed inside planter
        add(pg, new THREE.BoxGeometry(len - t * 2 + 0.04, 0.08, wid - t * 2 + 0.04), soilMat, 0, h - 0.04, 0);

        // Ornamental shrubs & low foliage clusters inside the planter bed
        const nShrubs = Math.max(4, Math.round(len * 1.15));
        for (let i = 0; i < nShrubs; i++) {
          const u = (i + 0.5) / nShrubs - 0.5;
          const sx = u * (len - 1.1);
          const sz = Math.sin(seed * 3.7 + i * 2.3) * (wid * 0.24);
          const rad = 0.52 + ((seed + i * 5) % 4) * 0.13;
          const mat = (i + seed) % 3 === 0 ? leafDeep : ((i + seed) % 3 === 1 ? leafMid : leafBright);
          add(pg, new THREE.DodecahedronGeometry(rad, 1), mat, sx, h + rad * 0.55, sz, 0, i * 1.2 + seed, 0, 1.25, 0.72, 1.05);
          if ((i + seed) % 4 === 1) {
            add(pg, new THREE.DodecahedronGeometry(0.22, 0), flowerMat, sx + 0.18, h + rad * 0.85, sz + 0.15);
          }
        }

        // Young leafy ornamental Campus Walk tree growing out of the raised planter (matching Photo 2!)
        if (hasTree) {
          const tx = ((seed % 3) - 1) * (len * 0.14);
          const tz = ((seed % 2) ? 0.15 : -0.15);
          const trunkH = 2.05 + (seed % 3) * 0.25;
          add(pg, new THREE.CylinderGeometry(0.065, 0.105, trunkH, 7), trunkMat, tx, h + trunkH / 2 - 0.05, tz);
          const cY = h + trunkH + 1.05;
          add(pg, new THREE.DodecahedronGeometry(1.45, 1), leafBright, tx, cY, tz, 0, seed, 0, 1.15, 1.05, 1.1);
          add(pg, new THREE.DodecahedronGeometry(1.12, 1), leafMid, tx + 0.78, cY + 0.55, tz - 0.35, 0, seed + 1.1, 0, 1.05, 0.95, 1.0);
          add(pg, new THREE.DodecahedronGeometry(1.05, 1), leafBright, tx - 0.72, cY + 0.75, tz + 0.32, 0, seed + 2.3, 0, 1.0, 1.05, 1.0);
        }

        // Concrete waste bin + blue recycling bins clustered right at the planter's end (matching Photo 2 foreground!)
        if (hasBins) {
          const bx = -len / 2 - 0.65;
          // Cylindrical grey concrete waste bin
          add(pg, new THREE.CylinderGeometry(0.32, 0.34, 0.92, 12), binConc, bx, 0.46, -0.42);
          add(pg, new THREE.CylinderGeometry(0.33, 0.33, 0.07, 12), copeMat, bx, 0.94, -0.42);
          add(pg, new THREE.CylinderGeometry(0.14, 0.14, 0.09, 10), binDark, bx, 0.95, -0.42);
          // Cylindrical blue domed bottle/can recycling bin
          add(pg, new THREE.CylinderGeometry(0.30, 0.32, 0.86, 12), binConc, bx - 0.55, 0.43, 0.12);
          add(pg, new THREE.SphereGeometry(0.31, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), binBlue, bx - 0.55, 0.86, 0.12, 0, 0, 0, 1, 0.62, 1);
          // Square blue paper recycling bin
          add(pg, new THREE.BoxGeometry(0.56, 0.84, 0.52), binConc, bx + 0.08, 0.42, 0.36);
          add(pg, new THREE.BoxGeometry(0.58, 0.12, 0.54), binBlue, bx + 0.08, 0.88, 0.36);
        }

        root.add(pg);
      };

      // 13 collision-verified raised concrete island planters spanning Bergeron -> Campus Walk -> First Student Centre
      const PLANTERS = [
        [-354.5,  96.0, CAMPUS_ROT + Math.PI / 2, 5.4, 2.3, 1, { hasTree: true }],                 // Bergeron Centre north plaza
        [-392.0,   9.5, CAMPUS_ROT,               5.6, 2.4, 2, { hasTree: true }],                 // Campus Walk west (Petrie/Chem)
        [-355.0,  15.0, CAMPUS_ROT,               6.4, 2.6, 3, { hasTree: true }],                 // Bergeron / Campus Walk junction
        [-326.0,   8.0, CAMPUS_ROT,               6.2, 2.5, 4, { hasTree: true }],                 // Campus Walk south of Steacie W
        [-301.0,   0.5, CAMPUS_ROT,               6.4, 2.5, 5, { hasTree: true }],                 // Campus Walk Steacie / Curtis
        [-285.5,  -3.2, CAMPUS_ROT,               5.6, 2.4, 6, { hasTree: false }],                // Campus Walk west of Curtis
        [-270.0,  -2.6, CAMPUS_ROT,               6.2, 2.7, 7, { hasTree: true, hasBins: true }],  // Curtis foreground planter (Photo 2!)
        [-251.5, -10.8, CAMPUS_ROT,               6.0, 2.5, 8, { hasTree: true }],                 // Campus Walk Curtis / Lassonde
        [-227.5, -22.5, CAMPUS_ROT,               6.8, 2.7, 9, { hasTree: true, hasBins: true }],  // Lassonde / Ross oval island
        [-201.5, -26.5, CAMPUS_ROT,               6.0, 2.4, 10, { hasTree: true }],                // Campus Walk Ross / BSB west
        [-184.0, -34.0, CAMPUS_ROT,               5.6, 2.3, 11, { hasTree: true }],                // Campus Walk BSB NW plaza
        [-154.0, -54.5, CAMPUS_ROT,               5.8, 2.4, 12, { hasTree: true }],                // BSB / 1SC north walkway
        [-112.0, -14.5, CAMPUS_ROT,               5.2, 2.2, 13, { hasTree: true }],                // First Student Centre SW approach
      ];
      for (const [x, z, rot, len, wid, seed, opts] of PLANTERS) {
        addConcretePlanter(x, z, rot, len, wid, seed, opts);
      }
    }

    // 13. Ross Building North Podium: grand 2-flight brutalist concrete stairs with solid cheek/retaining walls,
    //     segmented brushed-steel handrails, full-width upper podium terrace deck, tiered west concrete planter
    //     terraces, east retaining wall + trimmed hedge + saplings, entrance portal, and Ross wayfinding sign.
    {
      const rx = -209.5, rz = -12.0;
      const rp = new THREE.Group();
      rp.name = 'ross-north-podium';
      rp.position.set(rx, 0, rz);
      rp.rotation.y = CAMPUS_ROT; // +X = east (left from Campus Walk), +Z = south (up stairs toward Ross tower)

      const stepMat = styleMat('#c4bfb6', '#d8d3ca', 0, 6);
      const riserMat = styleMat('#8f8a82', '#a8a39b', 0, 6);
      const wallMat = styleMat('#aba69e', '#c2bdb4', 0, 6);
      const copeMat = styleMat('#d4cfc6', '#e6e1d8', 0, 6);
      const railMat = styleMat('#adb3ba', '#dce1e6', 0, 6);
      const blackPole = styleMat('#1c1e22', '#2f3238', 0, 6);
      const soilMat = styleMat('#3d3228', '#524336', 0, 5);
      const hedgeDark = styleMat('#244721', '#386631', 0, 5);
      const hedgeBright = styleMat('#38662a', '#558a3c', 0, 5);
      const bushMat = styleMat('#496b2e', '#6c9142', 0, 3);
      const trunkMat = styleMat('#5e4c3d', '#7a6350', 0, 6);
      const crimsonDark = styleMat('#522532', '#6e3242', 0, 10);
      const crimsonLight = styleMat('#703344', '#94455a', 0, 10);
      const redMat = styleMat('#b5122b', '#d41b36', 0, 4);

      // 13a. Wide 2-flight grand concrete podium stairs (width 10.6 m, fully grounded with solid stair carriages & cheek walls)
      const stW = 10.6;
      // Lower flight: 10 steps (z: -9.4 -> -2.4, y: 0.94 -> 2.92) + solid under-carriage grounded into Campus Walk
      for (let i = 0; i < 10; i++) {
        const z = -9.4 + i * 0.70, yTop = 0.94 + i * 0.22;
        add(rp, new THREE.BoxGeometry(stW, yTop + 0.6, 0.76), stepMat, 0, (yTop - 0.6) / 2, z);
        add(rp, new THREE.BoxGeometry(stW, 0.18, 0.06), riserMat, 0, yTop - 0.11, z - 0.37);
      }
      // Mid-landing concrete terrace (z: -2.2 -> +0.8, y: 2.96, grounded down to y = 0)
      add(rp, new THREE.BoxGeometry(stW + 0.2, 3.16, 3.1), stepMat, 0, 2.96 - 1.58, -0.7);
      // Upper flight: 9 steps (z: +0.85 -> +6.45, y: 3.18 -> 4.94) + solid under-carriage
      for (let i = 0; i < 9; i++) {
        const z = 0.85 + i * 0.68, yTop = 3.18 + i * 0.22;
        add(rp, new THREE.BoxGeometry(stW, yTop + 0.4, 0.74), stepMat, 0, (yTop - 0.4) / 2, z);
        add(rp, new THREE.BoxGeometry(stW, 0.18, 0.06), riserMat, 0, yTop - 0.11, z - 0.36);
      }

      // Solid stepped brutalist concrete cheek walls enclosing both sides of the grand stairs (zero floating edges)
      for (const s of [-1, 1]) {
        const cx = s * (stW / 2 + 0.42);
        add(rp, new THREE.BoxGeometry(0.86, 3.45, 7.6), wallMat, cx, 1.55, -6.0);
        add(rp, new THREE.BoxGeometry(0.94, 0.14, 7.7), copeMat, cx, 3.30, -6.0);
        add(rp, new THREE.BoxGeometry(0.86, 5.45, 9.4), wallMat, cx, 2.55, 2.5);
        add(rp, new THREE.BoxGeometry(0.94, 0.14, 9.5), copeMat, cx, 5.30, 2.5);
      }

      // Full-width grounded upper Ross Podium terrace deck (y = 5.02) + deep concrete retaining wall down to ground
      add(rp, new THREE.BoxGeometry(31.6, 5.42, 4.6), wallMat, 1.2, 2.31, 8.2);
      add(rp, new THREE.BoxGeometry(31.8, 0.24, 4.8), copeMat, 1.2, 4.94, 8.2);
      // Brushed-steel safety guardrail along upper podium terrace wings flanking the stairs
      for (const [gx0, gx1] of [[-14.3, -5.8], [5.8, 16.5]]) {
        const gw = gx1 - gx0, gcx = (gx0 + gx1) / 2;
        add(rp, new THREE.BoxGeometry(gw, 0.05, 0.05), railMat, gcx, 5.96, 6.02);
        add(rp, new THREE.BoxGeometry(gw, 0.035, 0.035), railMat, gcx, 5.56, 6.02);
        for (let px = gx0; px <= gx1 + 0.05; px += 2.1) {
          add(rp, new THREE.CylinderGeometry(0.024, 0.024, 0.94, 6), railMat, Math.min(px, gx1), 5.50, 6.02);
        }
      }

      // Properly segmented brushed-steel stair handrails (lower slope, level mid-landing, upper slope)
      const lowSlope = -Math.atan2(2.02, 7.1);
      const upSlope = -Math.atan2(2.02, 5.9);
      for (const hx of [-stW / 2 + 0.18, 0, stW / 2 - 0.18]) {
        // Lower flight rail
        add(rp, new THREE.BoxGeometry(0.055, 0.055, 7.35), railMat, hx, 2.86, -5.85, lowSlope, 0, 0);
        // Level mid-landing rail
        add(rp, new THREE.BoxGeometry(0.055, 0.055, 3.15), railMat, hx, 3.88, -0.70);
        // Upper flight rail
        add(rp, new THREE.BoxGeometry(0.055, 0.055, 6.25), railMat, hx, 4.90, 3.75, upSlope, 0, 0);
        // Stanchion posts anchored cleanly to treads & mid-landing
        for (const [pz, py] of [[-9.2, 0.98], [-5.8, 1.98], [-2.3, 2.96], [0.85, 2.96], [3.75, 4.02], [6.65, 5.02]]) {
          add(rp, new THREE.CylinderGeometry(0.025, 0.025, 0.92, 6), railMat, hx, py + 0.45, pz);
        }
      }

      // 13a2. Ross Building North Podium Entrance Portal (double glass doors + sidelights + canopy at top of stairs)
      {
        const doorGlass = styleMat('#1c2a38', '#385470', 5, 9, { shadeScale: 0.4, nightGlow: '#4d3c24' });
        const dx = 0.6, dy = 5.02, dz = 7.62, dW = 4.6, dH = 3.25;
        add(rp, new THREE.BoxGeometry(dW + 0.42, dH + 0.22, 0.42), blackPole, dx, dy + dH / 2, dz);
        add(rp, new THREE.BoxGeometry(dW + 1.2, 0.26, 1.45), copeMat, dx, dy + dH + 0.22, dz - 0.55);
        add(rp, new THREE.BoxGeometry(dW + 0.42, 0.28, 0.48), redMat, dx, dy + dH + 0.02, dz - 0.06);
        add(rp, new THREE.PlaneGeometry(dW - 0.16, dH - 0.14), doorGlass, dx, dy + dH / 2, dz - 0.23, 0, Math.PI, 0);
        for (const mx of [-2.22, -1.12, 0, 1.12, 2.22]) {
          add(rp, new THREE.BoxGeometry(0.09, dH, 0.14), blackPole, dx + mx, dy + dH / 2, dz - 0.24);
        }
        add(rp, new THREE.BoxGeometry(dW, 0.10, 0.14), blackPole, dx, dy + 2.38, dz - 0.24);
        add(rp, new THREE.BoxGeometry(2.1, 0.055, 0.16), railMat, dx, dy + 1.06, dz - 0.26);
      }

      // 13b. East (left) embankment: poured-concrete retaining wall + trimmed layered hedge + 4 young saplings
      add(rp, new THREE.BoxGeometry(20.6, 2.2, 4.2), wallMat, 16.0, 1.0, -6.8);
      add(rp, new THREE.BoxGeometry(20.8, 0.16, 4.35), copeMat, 16.0, 2.12, -6.8);
      add(rp, new THREE.BoxGeometry(20.0, 1.65, 3.2), hedgeDark, 16.0, 2.92, -6.8);
      for (let i = 0; i < 16; i++) {
        const hx = 6.6 + i * 1.25;
        add(rp, new THREE.DodecahedronGeometry(0.88, 1), i % 2 ? hedgeBright : hedgeDark, hx, 3.72 + (i % 2) * 0.10, -6.8 + ((i % 3) - 1) * 0.35, 0, i * 0.9, 0, 1.20, 0.62, 1.05);
        add(rp, new THREE.DodecahedronGeometry(0.68, 1), bushMat, hx, 1.15, -9.15, 0, i * 1.3, 0, 1.15, 0.68, 0.90);
      }
      for (let i = 0; i < 4; i++) {
        const tx = 8.4 + i * 4.6, tz = -9.1;
        add(rp, new THREE.CylinderGeometry(0.045, 0.065, 2.1, 6), trunkMat, tx, 1.65, tz);
        add(rp, new THREE.DodecahedronGeometry(0.92, 1), hedgeBright, tx, 3.05, tz, 0, i * 1.4, 0, 0.92, 1.18, 0.92);
        add(rp, new THREE.DodecahedronGeometry(0.66, 1), hedgeDark, tx + 0.28, 3.55, tz - 0.15, 0, i * 0.7, 0, 0.88, 1.0, 0.88);
      }

      // 13c. West (right) tiered brutalist concrete retaining planters + lush organic shrubs + multi-cluster crimson tree
      // Lower tier planter (Campus Walk level)
      add(rp, new THREE.BoxGeometry(8.8, 2.2, 5.6), wallMat, -10.2, 0.95, -5.8);
      add(rp, new THREE.BoxGeometry(9.0, 0.16, 5.8), copeMat, -10.2, 2.08, -5.8);
      add(rp, new THREE.BoxGeometry(8.2, 0.12, 5.0), soilMat, -10.2, 2.12, -5.8);
      for (const [sx, sz, rad, m] of [
        [-13.0, -7.0, 1.15, hedgeBright], [-11.5, -5.2, 1.25, bushMat], [-10.0, -6.9, 1.10, hedgeDark],
        [-8.6, -5.0, 1.20, hedgeBright], [-7.2, -6.7, 1.08, bushMat], [-12.6, -4.5, 0.95, hedgeDark],
        [-9.6, -4.4, 1.05, hedgeBright], [-7.4, -4.6, 0.98, hedgeDark],
      ]) {
        add(rp, new THREE.DodecahedronGeometry(rad, 1), m, sx, 2.18 + rad * 0.42, sz, 0, sx * 1.3 + sz, 0, 1.28, 0.65, 1.12);
      }
      // Mid/upper tier concrete retaining planter cleanly covering the sloped embankment beside the upper stairs
      add(rp, new THREE.BoxGeometry(8.8, 4.45, 8.8), wallMat, -10.2, 2.02, 1.5);
      add(rp, new THREE.BoxGeometry(9.0, 0.16, 9.0), copeMat, -10.2, 4.26, 1.5);
      add(rp, new THREE.BoxGeometry(8.2, 0.12, 8.2), soilMat, -10.2, 4.30, 1.5);
      for (const [sx, sz, rad, m] of [
        [-13.0, -1.4, 1.22, hedgeDark], [-11.2, -1.0, 1.15, bushMat], [-9.2, -1.6, 1.18, hedgeBright],
        [-7.4, -0.8, 1.10, hedgeDark], [-12.6, 1.4, 1.28, bushMat], [-11.0, 3.6, 1.25, hedgeBright],
        [-8.8, 4.0, 1.20, hedgeDark], [-7.2, 2.2, 1.12, bushMat], [-13.2, 4.1, 1.05, hedgeDark],
        [-10.2, 1.0, 1.08, hedgeBright],
      ]) {
        add(rp, new THREE.DodecahedronGeometry(rad, 1), m, sx, 4.34 + rad * 0.40, sz, 0, sx + sz * 1.7, 0, 1.30, 0.62, 1.15);
      }
      // Natural multi-clustered ornamental crimson tree rooted cleanly in the upper west planter (clear of stairs)
      {
        const tx = -9.4, tz = 1.8, ty = 4.30;
        add(rp, new THREE.CylinderGeometry(0.09, 0.15, 2.35, 8), trunkMat, tx, ty + 1.15, tz);
        add(rp, new THREE.CylinderGeometry(0.05, 0.08, 1.2, 6), trunkMat, tx + 0.35, ty + 2.35, tz - 0.15, 0, 0, -0.45);
        add(rp, new THREE.CylinderGeometry(0.05, 0.08, 1.1, 6), trunkMat, tx - 0.32, ty + 2.25, tz + 0.22, 0.35, 0, 0.42);
        add(rp, new THREE.DodecahedronGeometry(1.35, 1), crimsonDark, tx, ty + 3.25, tz, 0, 0.4, 0, 1.15, 0.95, 1.10);
        add(rp, new THREE.DodecahedronGeometry(1.05, 1), crimsonLight, tx + 0.85, ty + 3.75, tz - 0.35, 0, 1.2, 0, 1.10, 0.88, 1.00);
        add(rp, new THREE.DodecahedronGeometry(0.98, 1), crimsonLight, tx - 0.78, ty + 3.55, tz + 0.42, 0, 2.1, 0, 1.05, 0.90, 1.05);
        add(rp, new THREE.DodecahedronGeometry(0.88, 1), crimsonDark, tx + 0.12, ty + 4.35, tz + 0.15, 0, 0.9, 0, 1.10, 0.85, 1.00);
      }

      // 13d. Foreground black modern Campus Walk lamp pole + crisp York "Ross Building" wayfinding sign
      add(rp, new THREE.CylinderGeometry(0.07, 0.09, 5.2, 8), blackPole, 5.9, 3.25, -9.8);
      add(rp, new THREE.CylinderGeometry(0.28, 0.22, 0.20, 10), blackPole, 5.9, 5.88, -9.8);
      {
        const rsC = document.createElement('canvas'); rsC.width = 256; rsC.height = 384;
        const rsc = rsC.getContext('2d');
        rsc.fillStyle = '#f2f1ed'; rsc.fillRect(0, 0, 256, 384);
        rsc.fillStyle = '#c8102e'; rsc.fillRect(0, 0, 256, 98);
        rsc.fillStyle = '#ffffff'; rsc.fillRect(18, 18, 34, 48);
        rsc.fillStyle = '#c8102e'; rsc.font = 'bold 28px sans-serif'; rsc.fillText('Y', 26, 52);
        rsc.fillStyle = '#242629'; rsc.font = 'bold 28px sans-serif';
        rsc.fillText('Ross', 22, 152);
        rsc.fillText('Building', 22, 188);
        rsc.fillStyle = '#75797f'; rsc.font = '18px sans-serif';
        rsc.fillText('North Podium', 22, 232);
        rsc.strokeStyle = '#d4d2cc'; rsc.lineWidth = 4; rsc.strokeRect(2, 2, 252, 380);
        const rSignMat = texMat(rsC, { side: THREE.DoubleSide });
        add(rp, new THREE.CylinderGeometry(0.045, 0.05, 3.1, 8), railMat, 7.2, 1.95, -10.3);
        add(rp, new THREE.BoxGeometry(0.76, 1.12, 0.06), copeMat, 7.62, 2.85, -10.3);
        add(rp, new THREE.PlaneGeometry(0.72, 1.08), rSignMat, 7.62, 2.85, -10.335, 0, Math.PI, 0);
        add(rp, new THREE.PlaneGeometry(0.72, 1.08), rSignMat, 7.62, 2.85, -10.265);
      }

      root.add(rp);
    }

    // 14. York Lions Stadium (replaces boxy OSM shells w841784443 & w1087481180):
    //     12-tier West Main Grandstand with York Red/white seating, press box & cantilevered roof canopy,
    //     7-tier East Visitor Bleachers, team sideline benches, yellow football goalposts, soccer goals,
    //     York Lions LED scoreboard, and 4 corner stadium floodlight towers.
    {
      const cx = -377.1, cz = -192.2, yG = heightAt(cx, cz);
      const st = new THREE.Group();
      st.name = 'york-lions-stadium';
      st.position.set(cx, yG, cz);
      st.rotation.y = CAMPUS_ROT; // +X = East (visitor bleachers), -X = West (main grandstand), +Z = South end zone

      const concMat = styleMat('#b9b4aa', '#d1ccc2', yG, yG + 14);
      const concDark = styleMat('#7a7771', '#949088', yG, yG + 14);
      const redMat = styleMat('#b5122b', '#d41b36', yG, yG + 16);
      const whiteMat = styleMat('#e3e5e8', '#f7f8fa', yG, yG + 16);
      const steelMat = styleMat('#9aa1a8', '#c8ced4', yG, yG + 28);
      const darkSteel = styleMat('#2c3036', '#434952', yG, yG + 28);
      const glassMat = styleMat('#243b52', '#4c759c', yG + 7, yG + 14);
      const yellowMat = styleMat('#e0b319', '#f7cf36', yG, yG + 12);
      const floodGlow = styleMat('#f2f5fa', '#ffffff', yG + 20, yG + 28, { shadeScale: 0.1, nightGlow: '#d4e2ff' });

      // 14a. West Main Grandstand (104 m long, 12 stepped seating tiers + York Red & white bench seating + press box + roof canopy)
      const gLen = 104;
      add(st, new THREE.BoxGeometry(16.0, 2.2, gLen), concDark, -52.5, 0.7, 0); // solid concourse under-structure
      for (let t = 0; t < 12; t++) {
        const tx = -44.6 - t * 1.18, ty = 0.65 + t * 0.56;
        add(st, new THREE.BoxGeometry(1.22, 0.58, gLen), concMat, tx, ty, 0);
        // Alternating York Red and white stadium seat benches along every tier
        add(st, new THREE.BoxGeometry(0.46, 0.22, gLen - 3.0), (t % 3 === 0) ? whiteMat : redMat, tx + 0.16, ty + 0.36, 0);
      }
      // Front York Red retaining wall fascia & concrete aisle stairways
      add(st, new THREE.BoxGeometry(0.45, 1.35, gLen + 0.4), redMat, -43.9, 0.68, 0);
      for (const az of [-36, -18, 0, 18, 36]) {
        add(st, new THREE.BoxGeometry(14.5, 0.22, 1.8), concDark, -51.2, 4.15, az, 0, 0, -0.44);
      }
      // Rear enclosure wall + elevated glass-fronted Press Box
      add(st, new THREE.BoxGeometry(0.65, 8.2, gLen), concMat, -59.5, 4.1, 0);
      add(st, new THREE.BoxGeometry(4.2, 3.2, 26.0), concMat, -58.8, 9.6, 0);
      add(st, new THREE.BoxGeometry(0.25, 1.9, 24.4), glassMat, -56.6, 9.8, 0);
      add(st, new THREE.BoxGeometry(0.32, 0.85, 26.4), redMat, -56.55, 11.1, 0);
      // Sweeping cantilevered stadium roof canopy over upper tiers
      add(st, new THREE.BoxGeometry(16.5, 0.42, 82.0), whiteMat, -52.2, 12.6, 0, 0, 0, -0.10);
      add(st, new THREE.BoxGeometry(0.45, 0.65, 82.2), redMat, -44.0, 13.42, 0); // York Red front roof fascia
      for (let z = -36; z <= 36; z += 12) {
        add(st, new THREE.CylinderGeometry(0.24, 0.28, 12.8, 8), steelMat, -59.2, 6.4, z);
      }

      // 14b. East Visitor Bleachers (70 m long, 7 stepped aluminum bench tiers + York Red front wall)
      const eLen = 70;
      add(st, new THREE.BoxGeometry(8.5, 1.2, eLen), concDark, 48.2, 0.4, 0);
      for (let t = 0; t < 7; t++) {
        const tx = 44.6 + t * 1.05, ty = 0.55 + t * 0.48;
        add(st, new THREE.BoxGeometry(1.08, 0.46, eLen), concMat, tx, ty, 0);
        add(st, new THREE.BoxGeometry(0.42, 0.18, eLen - 2.0), steelMat, tx - 0.12, ty + 0.28, 0);
      }
      add(st, new THREE.BoxGeometry(0.35, 1.15, eLen + 0.4), redMat, 43.9, 0.58, 0);

      // 14c. Team sideline player benches & shelters (4 benches along west & east sidelines)
      for (const sx of [-35.8, 35.8]) {
        for (const sz of [-14, 14]) {
          add(st, new THREE.BoxGeometry(0.55, 0.48, 7.5), steelMat, sx, 0.24, sz);
          add(st, new THREE.BoxGeometry(1.4, 0.10, 7.8), whiteMat, sx + (sx < 0 ? -0.4 : 0.4), 2.15, sz);
          for (const pz of [-3.6, 3.6]) add(st, new THREE.CylinderGeometry(0.04, 0.04, 2.15, 6), darkSteel, sx + (sx < 0 ? -0.9 : 0.9), 1.08, sz + pz);
        }
      }

      // 14d. Yellow Football Uprights (Goalposts) & White Soccer Goals at both North & South end zones
      for (const s of [-1, 1]) {
        const gz = s * 48.0; // goal line
        // Football goalpost (gooseneck + crossbar + twin tall yellow uprights)
        add(st, new THREE.CylinderGeometry(0.11, 0.13, 3.1, 8), yellowMat, 0, 1.55, gz + s * 1.6);
        add(st, new THREE.CylinderGeometry(0.09, 0.09, 1.7, 8), yellowMat, 0, 3.05, gz + s * 0.8, Math.PI / 2, 0, 0);
        add(st, new THREE.CylinderGeometry(0.08, 0.08, 5.7, 8), yellowMat, 0, 3.05, gz, 0, 0, Math.PI / 2);
        for (const ux of [-2.82, 2.82]) {
          add(st, new THREE.CylinderGeometry(0.06, 0.06, 6.4, 8), yellowMat, ux, 6.25, gz);
        }
        // White soccer goal frame (7.32 m wide x 2.44 m tall)
        add(st, new THREE.CylinderGeometry(0.06, 0.06, 7.32, 8), whiteMat, 0, 2.44, gz - s * 0.2, 0, 0, Math.PI / 2);
        for (const ux of [-3.66, 3.66]) {
          add(st, new THREE.CylinderGeometry(0.06, 0.06, 2.44, 8), whiteMat, ux, 1.22, gz - s * 0.2);
          add(st, new THREE.CylinderGeometry(0.04, 0.04, 2.1, 6), whiteMat, ux, 1.22, gz + s * 1.4);
          add(st, new THREE.BoxGeometry(0.05, 0.05, 1.7), whiteMat, ux, 2.42, gz + s * 0.65);
        }
      }

      // 14e. York Lions Stadium Scoreboard (north end, z = -74 m)
      {
        const sbC = document.createElement('canvas');
        sbC.width = 512; sbC.height = 256;
        const sc = sbC.getContext('2d');
        sc.fillStyle = '#181b20'; sc.fillRect(0, 0, 512, 256);
        sc.fillStyle = '#c8102e'; sc.fillRect(0, 0, 512, 54);
        sc.fillStyle = '#ffffff'; sc.font = 'bold 28px sans-serif'; sc.textAlign = 'center';
        sc.fillText('YORK LIONS STADIUM', 256, 37);
        sc.fillStyle = '#cfd4dc'; sc.font = 'bold 22px sans-serif';
        sc.fillText('LIONS', 110, 105); sc.fillText('GUEST', 402, 105); sc.fillText('TIME', 256, 105);
        sc.fillStyle = '#f5c242'; sc.font = 'bold 64px monospace';
        sc.fillText('24', 110, 185); sc.fillText('14', 402, 185);
        sc.fillStyle = '#e84343'; sc.font = 'bold 46px monospace';
        sc.fillText('08:42', 256, 178);
        const sbMat = texMat(sbC, { shade: 0.25, nightMul: 0.85 });

        add(st, new THREE.CylinderGeometry(0.32, 0.38, 11.5, 8), darkSteel, -5.2, 5.75, -75);
        add(st, new THREE.CylinderGeometry(0.32, 0.38, 11.5, 8), darkSteel, 5.2, 5.75, -75);
        add(st, new THREE.BoxGeometry(14.4, 6.2, 0.85), darkSteel, 0, 9.6, -75);
        add(st, new THREE.PlaneGeometry(13.8, 5.8), sbMat, 0, 9.6, -74.54);
      }

      // 14f. Four tall steel stadium floodlight towers framing the field corners
      for (const [fx, fz] of [[-48, -62], [48, -62], [-48, 62], [48, 62]]) {
        const yaw = Math.atan2(-fx, -fz);
        const tg = new THREE.Group();
        tg.position.set(fx, 0, fz);
        tg.rotation.y = yaw;
        add(tg, new THREE.CylinderGeometry(0.26, 0.48, 25.5, 8), steelMat, 0, 12.75, 0);
        add(tg, new THREE.BoxGeometry(6.4, 2.8, 0.45), darkSteel, 0, 25.2, 0.3, 0.28, 0, 0);
        add(tg, new THREE.BoxGeometry(5.8, 2.2, 0.18), floodGlow, 0, 25.15, 0.56, 0.28, 0, 0);
        st.add(tg);
      }

      root.add(st);
    }

    // 15. Vari Hall <-> Behavioural Sciences (BSB) solid ground-to-roof building connector:
    //     Unites Vari Hall and BSB seamlessly across the entire gap west of (-122, 13) with a full-height glazed
    //     limestone facade and east entrance door (no gap or open passageway between them).
    {
      const bx = -142.0, bz = 19.6, yG = heightAt(-126.0, 15.4);
      const vb = new THREE.Group();
      vb.name = 'vari-bsb-connector';
      vb.position.set(bx, yG, bz);
      vb.rotation.y = CAMPUS_ROT; // +X = ENE toward York Blvd, +Z = SSE toward Vari Hall, -Z = NNW toward BSB

      const stoneMat = styleMat('#d4cbbd', '#e4ddd0', yG, yG + 11);
      const baseMat = styleMat('#aba498', '#bfb8ac', yG - 1, yG + 2);
      const trimMat = styleMat('#2f343c', '#454c56', yG, yG + 11);
      const silverMat = styleMat('#b8bec6', '#dfe3e8', yG, yG + 6);
      const glassMat = styleMat('#2c4761', '#547da3', yG, yG + 11);
      const doorGlass = styleMat('#1c2a38', '#385470', yG, yG + 4, { shadeScale: 0.4, nightGlow: '#4d3c24' });

      // Full-height solid building block uniting Vari Hall (+Z) and BSB (-Z) from ground to roof (len = 34 m, span = 10.4 m)
      const bLen = 34.0, bSpan = 10.4, bH = 10.45;
      add(vb, new THREE.BoxGeometry(bLen, bH + 0.8, bSpan), stoneMat, 0, bH / 2 - 0.4, 0);
      add(vb, new THREE.BoxGeometry(bLen + 0.16, 0.24, bSpan + 0.24), trimMat, 0, bH + 0.10, 0); // roof coping
      // Glazed 3-story end facades facing east (+X, right at (-126, 15)) and west (-X)
      for (const s of [-1, 1]) {
        const fx = s * (bLen / 2 + 0.03);
        add(vb, new THREE.BoxGeometry(0.18, 1.0, bSpan - 0.2), baseMat, fx, 0.45, 0);
        // Upper 2 stories curtain-wall windows + horizontal limestone spandrels
        for (const fy of [5.2, 8.4]) {
          add(vb, new THREE.BoxGeometry(0.14, 2.15, bSpan - 2.6), glassMat, fx, fy, 0);
          for (let mz = -3.6; mz <= 3.6; mz += 1.8) {
            add(vb, new THREE.BoxGeometry(0.20, 2.25, 0.11), trimMat, fx, fy, mz);
          }
        }
        // Ground-level recessed double glass entrance door + canopy on both east & west connecting faces
        add(vb, new THREE.BoxGeometry(0.26, 3.1, 3.2), trimMat, fx, 1.55, 0);
        add(vb, new THREE.BoxGeometry(0.30, 2.85, 2.9), doorGlass, fx, 1.48, 0);
        add(vb, new THREE.BoxGeometry(0.34, 2.9, 0.08), trimMat, fx, 1.48, 0);
        add(vb, new THREE.BoxGeometry(0.34, 0.09, 2.95), trimMat, fx, 2.35, 0);
        add(vb, new THREE.BoxGeometry(0.36, 0.055, 2.4), silverMat, fx, 1.05, 0);
        add(vb, new THREE.BoxGeometry(1.3, 0.22, 3.8), stoneMat, fx + s * 0.55, 3.22, 0);
      }

      root.add(vb);
    }

    // 16. Chemistry Building (w29004010) <-> Petrie Science & Engineering (w29003993) Glass Atrium Connector & Entrance:
    //     Completely seals the gap north of (-425.8, 24.2) with a full-height blue glass curtain wall, red-brick
    //     stair tower pier on the Petrie seam, curved silver entrance canopy, double glass doors, wide concrete
    //     stairs, brushed-steel handrail, and tiered poured-concrete retaining wall shrub planter.
    {
      const cx = -429.0, cz = 12.8, yG = heightAt(-426.5, 18.0);
      const cp = new THREE.Group();
      cp.name = 'chemistry-petrie-connector';
      cp.position.set(cx, yG, cz);
      cp.rotation.y = CAMPUS_ROT; // +X = ENE toward Petrie (right in Street View), +Z = SSE toward Campus Walk (-425.8, 24.2)

      const glassMat = styleMat('#305a87', '#6699cc', yG, yG + 15);
      const doorGlass = styleMat('#1c2d3e', '#3b5b7a', yG, yG + 5, { shadeScale: 0.4, nightGlow: '#4d3c24' });
      const silverMat = styleMat('#b8bec6', '#e2e6eb', yG, yG + 15);
      const darkTrim = styleMat('#2b3038', '#424954', yG, yG + 15);
      const brickMat = styleMat('#7a453b', '#995a4e', yG, yG + 17);
      const concMat = styleMat('#b8b3aa', '#cfc9bf', yG, yG + 16);
      const concLight = styleMat('#cbc6bd', '#dfdad0', yG, yG + 6);
      const concRiser = styleMat('#948f87', '#aaa59d', yG, yG + 4);
      const shrubDark = styleMat('#2c5226', '#447335', yG, yG + 4);
      const shrubBright = styleMat('#46732e', '#689942', yG, yG + 4);
      const binBlue = styleMat('#1c5fb0', '#2e80de', yG, yG + 3);
      const floorSlab = styleMat('#d8d4cc', '#ebe8e0', yG, yG + 14);

      // 16a. Solid full-depth connecting atrium volume sealing 100% of the gap between Chemistry (-X) and Petrie (+X)
      add(cp, new THREE.BoxGeometry(19.6, 14.4, 15.6), concMat, 0.2, 7.0, -7.4); // full structural connector embedded into both wings
      // Blue-tinted full-height glass curtain wall facade (left & center, u in [-9.6, +3.2], y in [4.5..13.8])
      const cwW = 12.8, cwCx = -3.2;
      add(cp, new THREE.BoxGeometry(cwW + 0.2, 0.85, 0.65), silverMat, cwCx, 14.0, 0.42); // top aluminum cornice fascia
      add(cp, new THREE.PlaneGeometry(cwW, 9.2), glassMat, cwCx, 9.15, 0.56);
      // Visible interior horizontal floor slabs & balconies behind the blue glass
      for (const fy of [6.9, 10.2]) {
        add(cp, new THREE.BoxGeometry(cwW - 0.1, 0.35, 0.25), floorSlab, cwCx, fy, 0.46);
      }
      // Crisp silver aluminum curtain-wall grid mullions (vertical & horizontal)
      for (let mx = -9.4; mx <= 3.0; mx += 1.55) {
        add(cp, new THREE.BoxGeometry(0.10, 9.3, 0.14), silverMat, mx, 9.15, 0.60);
      }
      for (const my of [4.65, 6.2, 7.75, 9.3, 10.85, 12.4, 13.7]) {
        add(cp, new THREE.BoxGeometry(cwW + 0.1, 0.09, 0.14), silverMat, cwCx, my, 0.60);
      }

      // 16b. Red-brick stair tower pier on the right seam joining into Petrie Science & Engineering (+X)
      add(cp, new THREE.BoxGeometry(4.4, 16.4, 6.2), brickMat, 5.4, 8.0, -1.7);
      add(cp, new THREE.BoxGeometry(4.6, 0.35, 6.4), concMat, 5.4, 16.3, -1.7);
      add(cp, new THREE.BoxGeometry(3.2, 15.6, 8.0), concMat, 8.6, 7.6, -3.2); // concrete tie block sealing Petrie edge

      // 16c. Ground-level glazed entrance vestibule (2 pairs of silver-framed double glass doors) + curved silver canopy
      const entY = 1.65;
      add(cp, new THREE.BoxGeometry(cwW, 3.1, 0.45), darkTrim, cwCx, entY + 1.5, 0.35);
      add(cp, new THREE.PlaneGeometry(cwW - 0.3, 2.95), doorGlass, cwCx, entY + 1.48, 0.60);
      for (let mx = -9.2; mx <= 2.8; mx += 1.5) {
        add(cp, new THREE.BoxGeometry(0.10, 3.0, 0.14), silverMat, mx, entY + 1.48, 0.64);
      }
      add(cp, new THREE.BoxGeometry(cwW - 0.2, 0.09, 0.14), silverMat, cwCx, entY + 2.35, 0.64); // transom bar
      // Double door push bars + cylindrical concrete column + signature blue recycling bin (matching Street View!)
      for (const dx of [-5.4, -1.7]) {
        add(cp, new THREE.BoxGeometry(2.4, 0.06, 0.16), silverMat, dx, entY + 1.05, 0.66);
      }
      add(cp, new THREE.CylinderGeometry(0.32, 0.34, 3.1, 12), concLight, -4.0, entY + 1.55, 1.35);
      add(cp, new THREE.BoxGeometry(0.85, 0.72, 0.55), binBlue, -0.3, entY + 0.36, 1.15);

      // Sweeping curved silver metal & glass entrance canopy supported by structural brackets
      add(cp, new THREE.BoxGeometry(cwW + 0.6, 0.18, 2.55), silverMat, cwCx, entY + 3.08, 1.75, 0.08, 0, 0);
      add(cp, new THREE.BoxGeometry(cwW + 0.7, 0.26, 0.24), silverMat, cwCx, entY + 2.98, 3.02);
      for (let bx = -8.6; bx <= 2.4; bx += 2.2) {
        add(cp, new THREE.BoxGeometry(0.12, 0.24, 2.5), darkTrim, bx, entY + 3.18, 1.72, 0.08, 0, 0);
      }

      // 16d. Wide concrete entrance stairs rising from Campus Walk up to the vestibule + brushed-steel handrail
      const sW = 10.0, sCx = -3.0;
      add(cp, new THREE.BoxGeometry(sW + 2.6, 1.85, 2.6), concLight, sCx, entY - 0.92, 1.4); // top landing platform
      for (let i = 0; i < 8; i++) {
        const z = 2.7 + i * 0.56, yTop = entY - (i + 1) * 0.20;
        add(cp, new THREE.BoxGeometry(sW, 0.36, 0.60), concLight, sCx, yTop - 0.18, z);
        add(cp, new THREE.BoxGeometry(sW, 0.16, 0.05), concRiser, sCx, yTop - 0.10, z + 0.29);
      }
      // Brushed stainless-steel stair handrail hugging the right concrete cheek wall
      add(cp, new THREE.BoxGeometry(0.055, 0.055, 5.1), silverMat, sCx + sW / 2 - 0.18, entY + 0.05, 4.9, 0.34, 0, 0);

      // 16e. Bold tiered poured-concrete retaining wall planter filled with lush green shrubs on the right (matching Photo!)
      add(cp, new THREE.BoxGeometry(6.8, 3.65, 3.2), concMat, 5.4, 1.75, 2.5); // upper tall concrete wall flanking right of stairs
      add(cp, new THREE.BoxGeometry(6.2, 2.15, 4.4), concMat, 5.2, 0.95, 5.6); // lower stepped concrete planter box
      add(cp, new THREE.BoxGeometry(6.35, 0.14, 4.55), concLight, 5.2, 2.04, 5.6);
      for (let i = 0; i < 10; i++) {
        const sx = 2.8 + (i % 5) * 1.15, sz = 4.2 + Math.floor(i / 5) * 1.9 + (i % 2) * 0.4;
        const rad = 0.72 + (i % 3) * 0.22;
        add(cp, new THREE.DodecahedronGeometry(rad, 1), i % 2 ? shrubBright : shrubDark, sx, 2.25 + rad * 0.45, sz, 0, i * 1.1, 0, 1.25, 0.78, 1.1);
      }

      root.add(cp);
    }

    // 17. William Small Centre "Tims Café" Curved Glass Solarium & Entrance (pos -473.8, -2.91, 45.6, yaw 2.75):
    //     Faceted sloped-glass greenhouse pavilion with mint-white spandrel bands, silver mullions, warm cafe interior,
    //     classic "Tims Café" burgundy signage, Iced Capp & $2.69 Breakfast Biscuit window posters, and white-canopy doors.
    {
      const wx = -475.4, wz = 46.6, yG = heightAt(wx, wz);
      const ws = new THREE.Group();
      ws.name = 'william-small-tims';
      ws.position.set(wx, yG, wz);
      // Local +Z = NNW (-0.229, -0.973) facing walkway; +X = WSW (right in photo: doors); -X = ENE (left in photo: solarium)
      ws.rotation.y = Math.atan2(-0.229, -0.973);

      const silverMat = styleMat('#c2c8ce', '#e6eaef', yG, yG + 10);
      const spandrelMat = styleMat('#d2deda', '#e6efec', yG, yG + 6);
      const glassMat = styleMat('#273b4a', '#4c6e87', yG, yG + 10);
      const cafeWarm = styleMat('#5c4d3e', '#826c56', yG, yG + 4, { shadeScale: 0.35, nightGlow: '#594225' });
      const darkTrim = styleMat('#272b32', '#3d434d', yG, yG + 10);
      const whiteCanopy = styleMat('#d8dce0', '#eef1f4', yG, yG + 6);
      const timsRed = styleMat('#7a121c', '#9e1927', yG, yG + 7);
      const shrubMat = styleMat('#2f5728', '#4d7d38', yG, yG + 2);

      // 17a. Faceted sloped-glass solarium greenhouse (left/center, x = -1.6)
      const solX = -1.6, solH = 3.55, rBot = 3.85, rTop = 3.15;
      // Warm interior café floor/core + pendant light glow + curved sloped glass shell
      add(ws, new THREE.CylinderGeometry(rTop - 0.18, rBot - 0.18, solH - 0.15, 7, 1, false, -1.35, 2.7), cafeWarm, solX, solH / 2, 0.15);
      // Bottom & top frosted pale-mint spandrel bands + center tinted glass band (7 crisp faceted bays)
      add(ws, new THREE.CylinderGeometry(rBot - 0.12, rBot, 0.52, 7, 1, true, -1.42, 2.84), spandrelMat, solX, 0.26, 0.15);
      add(ws, new THREE.CylinderGeometry(rTop + 0.14, rBot - 0.10, 2.38, 7, 1, true, -1.42, 2.84), glassMat, solX, 1.71, 0.15);
      add(ws, new THREE.CylinderGeometry(rTop, rTop + 0.14, 0.68, 7, 1, true, -1.42, 2.84), spandrelMat, solX, 3.24, 0.15);
      add(ws, new THREE.CylinderGeometry(rTop + 0.05, rTop + 0.05, 0.14, 7, 1, false, -1.42, 2.84), silverMat, solX, solH + 0.02, 0.15);
      // Radial sloped silver aluminum mullions separating each greenhouse bay
      for (let i = 0; i <= 7; i++) {
        const a = -1.42 + (i / 7) * 2.84;
        const rMid = (rBot + rTop) / 2 + 0.04;
        const mg = new THREE.Group();
        mg.position.set(solX + Math.sin(a) * rMid, solH / 2, 0.15 + Math.cos(a) * rMid);
        mg.rotation.y = a;
        add(mg, new THREE.BoxGeometry(0.11, solH + 0.08, 0.14), silverMat, 0, 0, 0, -0.195, 0, 0);
        ws.add(mg);
      }
      // Small leafy hosta/shrub cluster tucked at left base of solarium (matching photo!)
      for (let i = 0; i < 4; i++) {
        add(ws, new THREE.DodecahedronGeometry(0.45 + (i % 2) * 0.15, 1), shrubMat, solX - 3.6 + i * 0.55, 0.28, 1.3 + i * 0.5, 0, i, 0, 1.2, 0.6, 1.0);
      }

      // 17b. Promotional café window posters mounted inside two front sloped glass bays ("Iced Capp" & "$2.69 Breakfast Biscuit")
      {
        // Poster 1: Iced Capp
        const p1 = document.createElement('canvas'); p1.width = 256; p1.height = 320;
        const c1 = p1.getContext('2d');
        c1.fillStyle = '#dce7f0'; c1.fillRect(0, 0, 256, 320);
        c1.fillStyle = '#8c1622'; c1.fillRect(0, 0, 256, 56);
        c1.fillStyle = '#fff8ec'; c1.font = 'italic bold 30px Georgia, serif'; c1.textAlign = 'center';
        c1.fillText('Tims Café', 128, 38);
        // Two stylized Iced Capp cups
        for (const [cx, cy, r] of [[95, 195, 34], [164, 182, 30]]) {
          c1.fillStyle = '#9c6644'; c1.beginPath(); c1.moveTo(cx - r, cy - 44); c1.lineTo(cx + r, cy - 44); c1.lineTo(cx + r * 0.72, cy + 56); c1.lineTo(cx - r * 0.72, cy + 56); c1.closePath(); c1.fill();
          c1.fillStyle = '#f5ebe0'; c1.beginPath(); c1.arc(cx, cy - 44, r, Math.PI, 0); c1.fill();
          c1.fillStyle = '#8c1622'; c1.fillRect(cx - r * 0.65, cy - 4, r * 1.3, 22);
        }
        c1.fillStyle = '#4a2511'; c1.font = 'bold 26px sans-serif'; c1.fillText('ICED CAPP', 128, 286);
        const a1 = 0.08, r1 = 3.56;
        const m1 = add(ws, new THREE.PlaneGeometry(0.95, 1.18), texMat(p1, { shade: 0.45 }), solX + Math.sin(a1) * r1, 1.35, 0.15 + Math.cos(a1) * r1, -0.195, a1, 0);
        m1.rotation.order = 'YXZ';

        // Poster 2: Breakfast Biscuit Sandwich $2.69
        const p2 = document.createElement('canvas'); p2.width = 256; p2.height = 320;
        const c2 = p2.getContext('2d');
        c2.fillStyle = '#e8dcc8'; c2.fillRect(0, 0, 256, 320);
        c2.fillStyle = '#5c341d'; c2.fillRect(0, 0, 256, 44);
        c2.fillStyle = '#fff5e4'; c2.font = 'italic bold 24px Georgia, serif'; c2.textAlign = 'center';
        c2.fillText('Tims Café', 128, 30);
        c2.fillStyle = '#3d2415'; c2.font = 'bold 26px Georgia, serif';
        c2.fillText('Biscuit Breakfast', 128, 108);
        c2.fillText('Sandwich', 128, 142);
        c2.fillStyle = '#75543e'; c2.font = '16px sans-serif';
        c2.fillText('Freshly Baked Daily', 128, 178);
        c2.fillStyle = '#8c1622'; c2.font = 'bold 54px sans-serif';
        c2.fillText('$2.69', 128, 256);
        const a2 = 0.42, r2 = 3.59;
        const m2 = add(ws, new THREE.PlaneGeometry(0.90, 1.14), texMat(p2, { shade: 0.45 }), solX + Math.sin(a2) * r2, 1.35, 0.15 + Math.cos(a2) * r2, -0.195, a2, 0);
        m2.rotation.order = 'YXZ';
      }

      // 17c. Recessed white-canopy William Small Centre double glass entrance (right side, x = +3.35) + Tims Café sign fascia
      const entX = 3.35, entW = 3.6;
      add(ws, new THREE.BoxGeometry(entW + 0.4, 0.56, 1.85), whiteCanopy, entX, 3.05, 0.72); // crisp white entrance canopy
      add(ws, new THREE.BoxGeometry(entW + 0.1, 2.85, 0.35), darkTrim, entX, 1.42, 0.05);
      add(ws, new THREE.PlaneGeometry(entW - 0.2, 2.68), cafeWarm, entX, 1.40, 0.24);
      add(ws, new THREE.PlaneGeometry(entW - 0.2, 2.68), glassMat, entX, 1.40, 0.25);
      for (const mx of [-1.7, -0.85, 0, 0.85, 1.7]) {
        add(ws, new THREE.BoxGeometry(0.08, 2.75, 0.12), silverMat, entX + mx, 1.40, 0.28);
      }
      add(ws, new THREE.BoxGeometry(entW - 0.2, 0.08, 0.12), silverMat, entX, 2.28, 0.28);
      add(ws, new THREE.BoxGeometry(1.5, 0.05, 0.14), silverMat, entX, 1.04, 0.30);

      // Bold copyright-safe "Tims Café" burgundy-red illuminated fascia sign above the entrance canopy
      {
        const sC = document.createElement('canvas'); sC.width = 512; sC.height = 144;
        const sc = sC.getContext('2d');
        sc.fillStyle = '#8c1622'; sc.fillRect(0, 0, 512, 144);
        sc.strokeStyle = '#e8d8be'; sc.lineWidth = 5; sc.strokeRect(8, 8, 496, 128);
        sc.fillStyle = '#fff9f0'; sc.font = 'italic bold 66px Georgia, serif'; sc.textAlign = 'center'; sc.textBaseline = 'middle';
        sc.fillText('Tims Café', 256, 62);
        sc.fillStyle = '#f0dec2'; sc.font = 'bold 18px sans-serif';
        sc.fillText('COFFEE  ·  ICED CAPP  ·  BAKED GOODS', 256, 114);
        const signMat = texMat(sC, { shade: 0.35, nightMul: 0.72 });
        add(ws, new THREE.BoxGeometry(4.1, 1.15, 0.24), timsRed, entX, 3.92, 1.50);
        add(ws, new THREE.PlaneGeometry(3.98, 1.06), signMat, entX, 3.92, 1.64);
      }

      root.add(ws);
    }

    // 18. First Student Centre (w29003676) iconic south facade (84 York Blvd) + York Blvd Hotdog Stand:
    //     Terracotta-red brick ground arcade with recessed glazed storefronts, 2nd-floor glass curtain wall
    //     framed by paired cream concrete columns, dramatic overhanging dark-bronze cantilevered roof canopy,
    //     west red-brick tower with open steel lattice crown, and the stainless-steel York Dogs cart at (-102, -19.6).
    {
      const fx = -82.15, fz = -31.90, yG = heightAt(-101.97, -19.63);
      const fsc = new THREE.Group();
      fsc.name = 'first-student-centre-facade';
      fsc.position.set(fx, yG, fz);
      fsc.rotation.y = CAMPUS_ROT; // +X = ENE along 77 m south facade, +Z = SSE toward York Blvd

      const brickMat = styleMat('#9c5440', '#b86850', yG, yG + 16);
      const brickDark = styleMat('#7a3e2e', '#944e3b', yG, yG + 16);
      const creamCol = styleMat('#dcd6ca', '#efeae0', yG, yG + 15);
      const glassMat = styleMat('#2b4152', '#52738c', yG + 5, yG + 14);
      const doorGlass = styleMat('#1c2934', '#385266', yG, yG + 6, { shadeScale: 0.4, nightGlow: '#4d3c24' });
      const darkBronze = styleMat('#262320', '#3d3934', yG, yG + 16);
      const silverMat = styleMat('#c2c7cd', '#e5e9ee', yG, yG + 19);
      const crimsonBush = styleMat('#5c1f28', '#7d2b36', yG, yG + 2.5);

      const fW = 77.2;
      // 18a. Terracotta-red brick ground-floor arcade (y = 0..6.3 m) with recessed glazed entrance bays
      add(fsc, new THREE.BoxGeometry(fW, 2.0, 0.55), brickMat, 0, 5.3, 0.28); // continuous brick lintel spandrel band
      add(fsc, new THREE.BoxGeometry(fW + 0.1, 0.22, 0.68), creamCol, 0, 6.32, 0.30); // pale stone belt course
      const bayXs = [-32.5, -21.5, -10.5, 0.5, 11.5, 22.5, 33.0];
      // Brick piers between the recessed glazed bays
      for (let i = 0; i <= bayXs.length; i++) {
        const px = i === 0 ? -38.1 : (i === bayXs.length ? 38.1 : (bayXs[i - 1] + bayXs[i]) / 2);
        add(fsc, new THREE.BoxGeometry(2.6, 4.4, 0.72), brickMat, px, 2.2, 0.30);
      }
      // Recessed ground-floor white/silver-mullioned glazed storefronts & double glass entrance doors
      for (const bx of bayXs) {
        add(fsc, new THREE.PlaneGeometry(8.2, 4.25), doorGlass, bx, 2.12, 0.16);
        for (const mx of [-4.0, -2.0, 0, 2.0, 4.0]) {
          add(fsc, new THREE.BoxGeometry(0.11, 4.3, 0.14), silverMat, bx + mx, 2.15, 0.22);
        }
        add(fsc, new THREE.BoxGeometry(8.2, 0.12, 0.14), silverMat, bx, 2.65, 0.22);
        add(fsc, new THREE.BoxGeometry(3.2, 0.06, 0.16), silverMat, bx, 1.05, 0.24);
      }

      // 18b. 2nd-story double-height glass curtain wall (y = 6.4..13.2 m) + iconic paired cream cylindrical columns
      add(fsc, new THREE.BoxGeometry(fW - 0.6, 6.75, 0.35), darkBronze, 0, 9.8, 0.06);
      add(fsc, new THREE.PlaneGeometry(fW - 1.0, 6.55), glassMat, 0, 9.8, 0.26);
      for (let mx = -37.0; mx <= 37.0; mx += 2.2) {
        add(fsc, new THREE.BoxGeometry(0.08, 6.65, 0.12), darkBronze, mx, 9.8, 0.30);
      }
      for (const my of [7.8, 9.6, 11.4]) {
        add(fsc, new THREE.BoxGeometry(fW - 1.0, 0.09, 0.12), darkBronze, 0, my, 0.30);
      }
      // Paired pale-cream cylindrical columns rising in front of the 2nd-floor curtain wall (signature FSC rhythm!)
      for (let i = 0; i <= bayXs.length; i++) {
        const px = i === 0 ? -37.6 : (i === bayXs.length ? 37.6 : (bayXs[i - 1] + bayXs[i]) / 2);
        for (const ox of [-0.58, 0.58]) {
          add(fsc, new THREE.CylinderGeometry(0.32, 0.34, 7.1, 12), creamCol, px + ox, 9.85, 0.85);
        }
      }

      // 18c. Dramatic overhanging dark-bronze cantilevered roof canopy sweeping across the entire facade
      add(fsc, new THREE.BoxGeometry(fW + 4.4, 0.65, 4.4), darkBronze, 0, 13.68, 1.65);
      add(fsc, new THREE.BoxGeometry(fW + 4.8, 0.36, 4.8), darkBronze, 0, 14.08, 1.85); // crisp tapered overhang eave

      // Crimson-red ornamental shrub cluster on the left sidewalk island (matching Street View!)
      for (let i = 0; i < 5; i++) {
        add(fsc, new THREE.DodecahedronGeometry(0.75 + (i % 2) * 0.25, 1), crimsonBush, -34.2 + i * 0.95, 0.58, 7.6 + (i % 2) * 0.65, 0, i, 0, 1.3, 0.72, 1.1);
      }
      root.add(fsc);

      // 18e. Iconic York Blvd Stainless-Steel Street Hotdog Cart at (-101.97, 0.68, -19.63)
      {
        const hx = -101.97, hz = -19.63, yh = heightAt(hx, hz);
        const hd = new THREE.Group();
        hd.name = 'york-blvd-hotdog-stand';
        hd.position.set(hx, yh, hz);
        hd.rotation.y = CAMPUS_ROT; // faces SSE (+Z) toward York Blvd

        const steelMat = styleMat('#c4cad0', '#eef2f5', yh, yh + 3);
        const steelDark = styleMat('#6b727a', '#8e969e', yh, yh + 2);
        const tyreMat = styleMat('#1b1d21', '#2d3036', yh, yh + 1);
        const redUmbr = styleMat('#c8102e', '#e62240', yh + 1.5, yh + 3.5);
        const yelUmbr = styleMat('#e6b800', '#ffd426', yh + 1.5, yh + 3.5);
        const glassSneeze = styleMat('#9ec2d6', '#d4ebf7', yh + 0.8, yh + 1.8);

        // Cart body, stainless counter, steam lids, sneeze guard, wheels & propane tank
        add(hd, new THREE.BoxGeometry(2.35, 0.92, 1.05), steelMat, 0, 0.68, 0);
        add(hd, new THREE.BoxGeometry(2.48, 0.08, 1.18), steelMat, 0, 1.16, 0); // stainless prep counter
        add(hd, new THREE.BoxGeometry(0.95, 0.16, 0.62), steelDark, -0.45, 1.26, -0.05); // grill & steam tray lids
        add(hd, new THREE.BoxGeometry(0.55, 0.14, 0.58), steelMat, 0.52, 1.25, -0.05);  // bun warmer
        add(hd, new THREE.BoxGeometry(2.25, 0.22, 0.05), glassSneeze, 0, 1.29, 0.48);  // low front sneeze guard so vendor is clearly visible
        // Yellow mustard & red ketchup squeeze bottles on counter!
        add(hd, new THREE.CylinderGeometry(0.045, 0.05, 0.24, 8), yelUmbr, 0.88, 1.32, 0.28);
        add(hd, new THREE.CylinderGeometry(0.045, 0.05, 0.24, 8), redUmbr, 1.02, 1.32, 0.28);
        // Side propane tank + push handle + rubber cart wheels
        add(hd, new THREE.CylinderGeometry(0.18, 0.18, 0.52, 10), steelMat, -1.36, 0.56, 0);
        for (const wx of [-0.85, 0.85]) for (const wz of [-0.54, 0.54]) {
          add(hd, new THREE.CylinderGeometry(0.24, 0.24, 0.10, 10), tyreMat, wx, 0.24, wz, Math.PI / 2, 0, 0);
        }
        // Classic red-and-yellow striped street-cart umbrella canopy
        add(hd, new THREE.CylinderGeometry(0.04, 0.045, 2.55, 8), steelDark, 0, 1.55, -0.15);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          add(hd, new THREE.ConeGeometry(1.75, 0.55, 8, 1, false, a, Math.PI / 4), i % 2 ? redUmbr : yelUmbr, 0, 2.82, -0.15);
        }
        // Front canvas menu sign ("YORK DOGS · HOT DOGS · SAUSAGES")
        const mC = document.createElement('canvas'); mC.width = 512; mC.height = 192;
        const mc = mC.getContext('2d');
        mc.fillStyle = '#c8102e'; mc.fillRect(0, 0, 512, 192);
        mc.fillStyle = '#ffd426'; mc.fillRect(8, 8, 496, 176);
        mc.fillStyle = '#c8102e'; mc.fillRect(16, 16, 480, 160);
        mc.fillStyle = '#ffffff'; mc.font = 'bold 58px sans-serif'; mc.textAlign = 'center';
        mc.fillText('YORK DOGS', 256, 86);
        mc.fillStyle = '#ffd426'; mc.font = 'bold 26px sans-serif';
        mc.fillText('HOT DOGS · SAUSAGES · DRINKS', 256, 142);
        add(hd, new THREE.PlaneGeometry(2.15, 0.78), texMat(mC, { shade: 0.45 }), 0, 0.68, 0.54);

        root.add(hd);
      }
    }

    // 19. First Student Centre (w29003676) <-> York Lanes (w144346950) Glass Entrance Cube & Connector (90 York Blvd):
    //     Unites First Student Centre and York Lanes seamlessly with the projecting 2-story concrete-framed glass
    //     entrance pavilion + recessed silver-mullioned glass connecting link into York Lanes.
    {
      const cx = -42.6, cz = -49.5, yG = heightAt(-44.5, -56.4);
      const yl = new THREE.Group();
      yl.name = 'fsc-york-lanes-connector';
      yl.position.set(cx, yG, cz);
      yl.rotation.y = CAMPUS_ROT; // +X = ENE toward York Lanes, +Z = SSE toward York Blvd (-44.5, -56.4)

      const concMat = styleMat('#9e9a92', '#b5b1a8', yG, yG + 8);
      const darkBeam = styleMat('#4a3e38', '#63534b', yG, yG + 8);
      const silverMat = styleMat('#c4c9cf', '#e6eaef', yG, yG + 8);
      const glassMat = styleMat('#2b4254', '#547894', yG, yG + 8);
      const doorGlass = styleMat('#1b2a36', '#365066', yG, yG + 5, { shadeScale: 0.4, nightGlow: '#4d3c24' });
      const concBin = styleMat('#8f8b84', '#a8a49c', yG, yG + 2);

      // 19a. Solid full-depth connecting volume sealing 100% of the gap between First Student Centre (-X) and York Lanes (+X)
      add(yl, new THREE.BoxGeometry(17.5, 4.7, 13.5), concMat, 1.2, 2.35, -7.2);

      // 19b. Iconic projecting 2-story concrete-framed glass entrance cube (left/center, x in [-5.6, +2.0], z up to +3.6)
      const cW = 7.6, cH = 6.5, cD = 7.4, cX = -1.8, cZ = -0.1;
      // Thick weathered grey concrete portal frame (left/right piers, roof fascia, rear tie)
      add(yl, new THREE.BoxGeometry(0.68, cH, cD), concMat, cX - cW / 2 + 0.34, cH / 2, cZ);
      add(yl, new THREE.BoxGeometry(0.68, cH, cD), concMat, cX + cW / 2 - 0.34, cH / 2, cZ);
      add(yl, new THREE.BoxGeometry(cW, 0.72, cD), concMat, cX, cH - 0.36, cZ);
      add(yl, new THREE.BoxGeometry(cW - 0.4, 0.24, cD - 0.2), darkBeam, cX, 3.65, cZ + 0.05); // rusty dark-bronze mid transom beam
      // Front glazed curtain wall + double glass entrance doors facing +Z (York Blvd)
      const fZ = cZ + cD / 2 - 0.28;
      add(yl, new THREE.PlaneGeometry(cW - 1.35, 3.55), doorGlass, cX, 1.78, fZ);
      add(yl, new THREE.PlaneGeometry(cW - 1.35, 2.25), glassMat, cX, 4.88, fZ);
      for (let mx = cX - 3.1; mx <= cX + 3.15; mx += 1.55) {
        add(yl, new THREE.BoxGeometry(0.11, 3.6, 0.14), silverMat, mx, 1.8, fZ + 0.05);
      }
      add(yl, new THREE.BoxGeometry(cW - 1.3, 0.11, 0.14), silverMat, cX, 2.48, fZ + 0.05);
      add(yl, new THREE.BoxGeometry(2.6, 0.06, 0.16), silverMat, cX, 1.05, fZ + 0.07);
      // Glazed east (+X) side wall of the projecting cube
      add(yl, new THREE.PlaneGeometry(cD - 0.8, 3.55), doorGlass, cX + cW / 2 + 0.02, 1.78, cZ, 0, Math.PI / 2, 0);
      add(yl, new THREE.PlaneGeometry(cD - 0.8, 2.25), glassMat, cX + cW / 2 + 0.02, 4.88, cZ, 0, Math.PI / 2, 0);
      for (let mz = cZ - 2.6; mz <= cZ + 2.6; mz += 1.7) {
        add(yl, new THREE.BoxGeometry(0.14, 3.6, 0.11), silverMat, cX + cW / 2 + 0.05, 1.8, mz);
      }
      // Concrete cylindrical waste bin at front-left corner of cube (matching Photo 1!)
      add(yl, new THREE.CylinderGeometry(0.32, 0.34, 0.95, 12), concBin, cX - cW / 2 - 0.35, 0.48, fZ + 0.65);

      // 19c. Recessed 1-story silver-mullioned glass connecting corridor linking cube (+2.0) straight into York Lanes (+9.6)
      const lW = 7.6, lH = 4.55, lX = 5.8, lZ = -0.5;
      add(yl, new THREE.BoxGeometry(lW, 0.42, 0.45), concMat, lX, lH - 0.21, lZ);
      add(yl, new THREE.PlaneGeometry(lW, lH - 0.42), doorGlass, lX, (lH - 0.42) / 2, lZ + 0.06);
      for (let mx = lX - 3.6; mx <= lX + 3.65; mx += 1.45) {
        add(yl, new THREE.BoxGeometry(0.10, lH - 0.4, 0.14), silverMat, mx, (lH - 0.4) / 2, lZ + 0.10);
      }
      for (const my of [1.4, 2.8]) {
        add(yl, new THREE.BoxGeometry(lW, 0.09, 0.14), silverMat, lX, my, lZ + 0.10);
      }

      root.add(yl);
    }

    scene.add(root);
    return { solids: [root] };
  },
};
