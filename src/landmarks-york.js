// Hand-built York University (Keele Campus) architectural links & details.

// Enclosed indoor corridor linking Behavioural Sciences (w29003236) and First Student Centre (w29003676).
// Blocks squeezing past outside between the buildings while keeping the central indoor hallway open and walkable.
export const bsbFirstStudentCorridor = {
  name: 'bsb-1sc-corridor',
  replaces: [],
  build(ctx) {
    const { THREE, scene, styleMat, heightAt } = ctx;
    const CX = -128.9, CZ = -32.3;
    const TX = 0.3020, TZ = 0.9533; // unit vector SSE along corridor axis
    const HALF_L = 13.0;             // total 26 m: north (-132.8,-44.7) to south (-125.0,-19.9), passes through (-126.4,-23.5)
    const WALL_IN = 2.6;             // clear hallway width = 5.2 m (x in [-2.6, +2.6])
    const WING_L = -8.8, WING_R = 9.4; // embeds >= 2.2 m inside both BSB and 1SC exterior walls

    const nx = -HALF_L * TX + CX, nz = -HALF_L * TZ + CZ;
    const sx = HALF_L * TX + CX, sz = HALF_L * TZ + CZ;
    const yNorthGround = heightAt(nx, nz), ySouthGround = heightAt(sx, sz);
    let maxMidClear = 0.08;
    for (let k = -HALF_L; k <= HALF_L; k += 2) {
      const u = (k + HALF_L) / (HALF_L * 2);
      const px = CX + k * TX, pz = CZ + k * TZ;
      const interp = yNorthGround * (1 - u) + ySouthGround * u;
      maxMidClear = Math.max(maxMidClear, heightAt(px, pz) - interp + 0.07);
    }
    const yNorth = yNorthGround + maxMidClear, ySouth = ySouthGround + maxMidClear;
    const yFloorMid = (yNorth + ySouth) / 2;
    const slopeAngle = -Math.atan2(ySouth - yNorth, HALF_L * 2);
    const yBase = Math.min(yNorthGround, ySouthGround) - 1.5;
    const yCeil = Math.max(yNorth, ySouth) + 4.15;
    const yRoofTop = yCeil + 0.95;
    const wallH = yRoofTop - yBase;
    const wallCy = (yBase + yRoofTop) / 2;

    const g = new THREE.Group();
    g.name = 'bsb-1sc-corridor';
    g.position.set(CX, 0, CZ);
    g.rotation.y = Math.atan2(TX, TZ);

    const concreteMat = styleMat('#cbc4b6', '#dcd6c8', yBase, yRoofTop);
    const roofCapMat = styleMat('#9e978b', '#b5aea2', yCeil, yRoofTop);
    const interiorMat = styleMat('#ded8cd', '#ece7de', yBase, yCeil, { shadeScale: 0.4 });
    const ceilMat = styleMat('#eae6de', '#f2efe8', yCeil - 0.1, yCeil + 0.1, { shadeScale: 0.3 });
    const darkMetalMat = styleMat('#2f343c', '#454b54', yBase, yRoofTop);
    const glassMat = styleMat('#2c3e4d', '#4f6d82', yBase, yRoofTop);
    const floorMat = styleMat('#d4cdc0', '#dfd9cc', yBase, yFloorMid + 0.2, { shadeScale: 0.35 });
    const floorEdgeMat = styleMat('#6d685e', '#7d776d', yBase, yFloorMid + 0.2, { shadeScale: 0.35 });
    const lightMat = styleMat('#fff7e4', '#ffffff', yCeil - 0.15, yCeil + 0.05, { shadeScale: 0.08, nightGlow: '#ffe5b0' });
    const yorkRedMat = styleMat('#a60d26', '#c8102e', yBase, yCeil, { shadeScale: 0.35 });

    const box = (w, h, d, x, y, z, mat, rx = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      if (rx) m.rotation.x = rx;
      g.add(m);
      return m;
    };

    // 1. Walkable terrazzo hallway floor slab (slopes smoothly between north and south portal grades)
    box(WALL_IN * 2 + 0.3, 0.28, HALF_L * 2 + 0.4, 0, yFloorMid - 0.14, 0, floorMat, slopeAngle);
    for (const s of [-1, 1]) {
      box(0.22, 0.285, HALF_L * 2 + 0.4, s * (WALL_IN - 0.12), yFloorMid - 0.14, 0, floorEdgeMat, slopeAngle);
    }

    // 2. Solid sealing wings embedding into Behavioural Sciences (west, -X) and First Student Centre (east, +X)
    const wWidth = -WALL_IN - WING_L;
    box(wWidth, wallH, HALF_L * 2, WING_L + wWidth / 2, wallCy, 0, concreteMat);
    const eWidth = WING_R - WALL_IN;
    box(eWidth, wallH, HALF_L * 2, WALL_IN + eWidth / 2, wallCy, 0, concreteMat);

    // 3. Full-span roof & interior ceiling soffit (open underneath for x in [-2.6, +2.6])
    const roofW = WING_R - WING_L;
    const roofCx = (WING_L + WING_R) / 2;
    box(roofW, yRoofTop - yCeil, HALF_L * 2 + 0.5, roofCx, (yCeil + yRoofTop) / 2, 0, concreteMat);
    box(roofW - 0.4, 0.08, HALF_L * 2 + 0.2, roofCx, yRoofTop + 0.04, 0, roofCapMat);
    box(WALL_IN * 2 + 0.04, 0.08, HALF_L * 2, 0, yCeil - 0.03, 0, ceilMat);

    // 4. Interior hallway finish panels, baseboards, pilasters & warm LED light strips
    const zSteps = [-10, -5, 0, 5, 10];
    for (const z of zSteps) {
      box(0.75, 0.06, 2.5, 0, yCeil - 0.07, z, lightMat);
    }
    for (const s of [-1, 1]) {
      const wx = s * (WALL_IN - 0.02);
      const localMidY = (yFloorMid + yCeil) / 2;
      const intH = yCeil - yFloorMid + 0.4;
      box(0.06, intH, HALF_L * 2 - 0.1, wx, localMidY, 0, interiorMat);
      box(0.09, 0.24, HALF_L * 2 - 0.1, s * (WALL_IN - 0.03), yFloorMid + 0.1, 0, darkMetalMat, slopeAngle);
      for (let z = -12; z <= 12; z += 4.8) {
        box(0.14, intH, 0.24, s * (WALL_IN - 0.05), localMidY, z, darkMetalMat);
      }
    }

    // 5. Blocked interior double-door vestibules into Behavioural Sciences (-X, z = -2.2) & First Student Centre (+X, z = +2.2)
    for (const [s, zDoor] of [[-1, -2.2], [1, 2.2]]) {
      const floorAtDoor = yFloorMid - Math.tan(slopeAngle) * zDoor;
      const frameH = 2.65, frameW = 2.5;
      // Dark anodized perimeter frame & transom sign header (BSB / First Student Centre)
      box(0.14, frameH, frameW, s * (WALL_IN - 0.05), floorAtDoor + frameH / 2, zDoor, darkMetalMat);
      // Tinted closed glass leaves
      box(0.16, 2.18, frameW - 0.26, s * (WALL_IN - 0.05), floorAtDoor + 1.12, zDoor, glassMat);
      // Center mullion meeting stile + push bars (visually locked/closed interior doors)
      box(0.19, 2.22, 0.08, s * (WALL_IN - 0.05), floorAtDoor + 1.12, zDoor, darkMetalMat);
      box(0.21, 0.05, frameW - 0.42, s * (WALL_IN - 0.05), floorAtDoor + 1.04, zDoor, darkMetalMat);
      // York Red doorway header stripe
      box(0.16, 0.24, frameW - 0.12, s * (WALL_IN - 0.05), floorAtDoor + frameH - 0.16, zDoor, yorkRedMat);
    }

    // 6. North & South open walkable entry portals + flanking glazed wing facades
    const portalClearTop = Math.max(yNorth, ySouth) + 3.35;
    for (const end of [-1, 1]) {
      const zEnd = end * HALF_L;
      const floorEnd = end < 0 ? yNorth : ySouth;
      // Open portal frame posts + glazed overhead transom (leaves x in [-2.52, +2.52] open!)
      for (const s of [-1, 1]) {
        box(0.22, yCeil - floorEnd + 0.5, 0.28, s * (WALL_IN - 0.05), (floorEnd - 0.5 + yCeil) / 2, zEnd, darkMetalMat);
      }
      if (yCeil > portalClearTop) {
        box(WALL_IN * 2 + 0.1, yCeil - portalClearTop, 0.24, 0, (portalClearTop + yCeil) / 2, zEnd, glassMat);
        box(WALL_IN * 2 + 0.2, 0.14, 0.3, 0, portalClearTop, zEnd, darkMetalMat);
        box(WALL_IN * 2 + 0.2, 0.22, 0.3, 0, yCeil + 0.48, zEnd, yorkRedMat);
      }
      // Exterior glazing accents on the flanking wing faces visible from outside
      for (const [gx, gw] of [[-4.3, 2.6], [4.3, 2.6]]) {
        const gh = yCeil - floorEnd - 0.55;
        if (gh > 0.8) {
          box(gw, gh, 0.12, gx, floorEnd + 0.35 + gh / 2, zEnd + end * 0.02, glassMat);
          box(gw + 0.18, 0.12, 0.18, gx, floorEnd + 0.35, zEnd + end * 0.04, darkMetalMat);
        }
      }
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

    // 1. Vari Hall: iconic horizontal-banded sandstone/limestone rotunda, engraved limestone portal tablet,
    //    flanking glass atrium bridges, banded wing portal screens, teal conical dome, bollards & light columns.
    {
      const vx = -132.25, vz = 43.75; // exact OSM rotunda circle center (error < 3 cm)
      const yG = heightAt(-118.5, 39.5);
      const vh = new THREE.Group();
      vh.name = 'vari-hall-facade';
      vh.position.set(vx, 0, vz);
      // Local +Z = ENE toward York Blvd (0.955, -0.296); +X = North (right); -X = South (left)
      vh.rotation.y = Math.atan2(0.955, -0.296);

      const ochreMat = styleMat('#c9ab74', '#d8bd89', yG, yG + 11);
      const creamMat = styleMat('#dcd4c4', '#ece5d6', yG, yG + 11);
      const darkTrim = styleMat('#2d3138', '#424750', yG, yG + 14);
      const bronzeCap = styleMat('#383634', '#504d49', yG + 10, yG + 14);
      const tealMat = styleMat('#276c63', '#419d90', yG + 13, yG + 19);
      const metalMat = styleMat('#9aa1a8', '#c6ccd2', yG, yG + 19);
      const glassMat = styleMat('#2a4156', '#4d708f', yG, yG + 13);
      const lobbyBackMat = styleMat('#4d4942', '#696256', yG, yG + 10, { shadeScale: 0.35, nightGlow: '#594226' });
      const concColMat = styleMat('#b9b4aa', '#d1ccc2', yG, yG + 5);
      const bollardMat = styleMat('#8b8d90', '#a7a9ac', yG, yG + 1);
      const soilMat = styleMat('#3d3228', '#524336', yG, yG + 0.6);
      const shrubDark = styleMat('#254624', '#396634', yG, yG + 2.6);
      const shrubBright = styleMat('#3f6b2e', '#659642', yG, yG + 2.6);
      const shrubAccent = styleMat('#6b3b2c', '#94523b', yG, yG + 1.4);

      // 1a. Striped sandstone/limestone rotunda drum with 4 columns of recessed square punch windows per side
      const drumC = document.createElement('canvas');
      drumC.width = 1024; drumC.height = 512;
      const dc = drumC.getContext('2d');
      dc.fillStyle = '#cfaf76'; dc.fillRect(0, 0, 1024, 512);
      // Alternating cream limestone horizontal bands
      for (let i = 0; i < 9; i++) {
        const y = 18 + i * 56;
        dc.fillStyle = '#e5dfd0';
        dc.fillRect(0, y, 1024, 19);
        dc.fillStyle = 'rgba(92,76,54,0.16)';
        dc.fillRect(0, y + 19, 1024, 2);
        dc.fillRect(0, y - 1, 1024, 1);
      }
      // Subtle vertical ashlar masonry lines
      dc.strokeStyle = 'rgba(110,92,68,0.10)'; dc.lineWidth = 1;
      for (let x = 0; x < 1024; x += 28) { dc.beginPath(); dc.moveTo(x, 0); dc.lineTo(x, 512); dc.stroke(); }
      // Recessed dark square punch windows flanking the central portal tablet
      const punchCols = [0.16, 0.23, 0.30, 0.36, 0.64, 0.70, 0.77, 0.84];
      const punchRows = [0.22, 0.36, 0.50, 0.64, 0.78];
      for (const u of punchCols) {
        for (const v of punchRows) {
          const px = u * 1024 - 6, py = v * 512 - 6;
          dc.fillStyle = '#3d3730'; dc.fillRect(px - 2, py - 2, 16, 14);
          dc.fillStyle = '#24313d'; dc.fillRect(px, py, 12, 10);
        }
      }
      const drumH = 10.65;
      add(vh, new THREE.CylinderGeometry(13.56, 13.58, drumH + 0.5, 36, 1, true, -1.24, 2.48), texMat(drumC), 0, yG + drumH / 2 - 0.25, 0);

      // 1b. Upper clerestory glass ring, dark charcoal/bronze drum cornice, and teal conical dome
      const yDrumTop = yG + drumH;
      add(vh, new THREE.CylinderGeometry(13.72, 13.72, 0.38, 36), bronzeCap, 0, yDrumTop + 0.19, 0);
      add(vh, new THREE.CylinderGeometry(13.56, 13.56, 1.12, 36), glassMat, 0, yDrumTop + 0.94, 0);
      // Clerestory vertical mullions around visible arc
      for (let a = -1.35; a <= 1.35; a += 0.15) {
        add(vh, new THREE.BoxGeometry(0.11, 1.14, 0.16), darkTrim, Math.sin(a) * 13.62, yDrumTop + 0.94, Math.cos(a) * 13.62, 0, a, 0);
      }
      // Bold dark bronze/charcoal upper cornice drum cap
      add(vh, new THREE.CylinderGeometry(13.86, 13.86, 0.92, 36), bronzeCap, 0, yDrumTop + 1.92, 0);
      add(vh, new THREE.CylinderGeometry(14.02, 14.02, 0.22, 36), darkTrim, 0, yDrumTop + 2.42, 0);
      // Iconic teal-green conical rotunda dome + silver finial
      const coneH = 5.6;
      add(vh, new THREE.ConeGeometry(13.95, coneH, 32), tealMat, 0, yDrumTop + 2.48 + coneH / 2, 0);
      add(vh, new THREE.CylinderGeometry(0.38, 0.85, 0.95, 12), metalMat, 0, yDrumTop + 2.48 + coneH + 0.35, 0);

      // 1c. Hero Pale Limestone Central Portal Tablet ("VARI HALL" + York Crest) + Double-Height Glazed Portal
      const tabW = 7.4, tabH = 10.65, tabZ = 13.48;
      const tabC = document.createElement('canvas');
      tabC.width = 512; tabC.height = 768;
      const tc = tabC.getContext('2d');
      tc.fillStyle = '#e0dad0'; tc.fillRect(0, 0, 512, 768);
      // Subtle limestone ashlar block grid
      tc.strokeStyle = 'rgba(115,108,98,0.22)'; tc.lineWidth = 2;
      for (let y = 0; y < 768; y += 64) { tc.beginPath(); tc.moveTo(0, y); tc.lineTo(512, y); tc.stroke(); }
      for (let x = 0; x <= 512; x += 128) { tc.beginPath(); tc.moveTo(x, 0); tc.lineTo(x, 768); tc.stroke(); }
      // Border reveal frame
      tc.strokeStyle = 'rgba(105,98,88,0.45)'; tc.lineWidth = 8;
      tc.strokeRect(10, 10, 492, 748);
      // Carved York University heraldic shield crest centered above text
      tc.save();
      tc.translate(256, 122);
      tc.fillStyle = '#8b847a';
      tc.beginPath(); tc.moveTo(-22, -28); tc.lineTo(22, -28); tc.lineTo(22, 4); tc.quadraticCurveTo(22, 28, 0, 38); tc.quadraticCurveTo(-22, 28, -22, 4); tc.closePath(); tc.fill();
      tc.fillStyle = '#c8c1b5';
      tc.beginPath(); tc.moveTo(-16, -22); tc.lineTo(16, -22); tc.lineTo(16, 2); tc.quadraticCurveTo(16, 20, 0, 29); tc.quadraticCurveTo(-16, 20, -16, 2); tc.closePath(); tc.fill();
      tc.fillStyle = '#7d776e'; tc.fillRect(-16, -22, 32, 12);
      tc.fillStyle = '#8f887e'; tc.fillRect(-10, -40, 20, 9); // crest crown above shield
      tc.restore();
      // Engraved "VARI HALL" lettering
      tc.fillStyle = '#847d72';
      tc.font = 'bold 42px Georgia, serif';
      tc.textAlign = 'center'; tc.textBaseline = 'middle';
      tc.fillText('VARI HALL', 256, 208);
      tc.fillStyle = 'rgba(255,252,245,0.45)';
      tc.fillText('VARI HALL', 255, 207);
      // Dark cutout shadow where recessed glass curtain wall sits
      tc.fillStyle = '#4e4c48';
      tc.fillRect(102, 268, 308, 500);

      // Tablet limestone surround + front carved face
      add(vh, new THREE.BoxGeometry(tabW, tabH, 0.9), creamMat, 0, yG + tabH / 2, tabZ - 0.2);
      add(vh, new THREE.PlaneGeometry(tabW, tabH), texMat(tabC), 0, yG + tabH / 2, tabZ + 0.27);
      // Recessed double-height glazed portal curtain wall (4.35 m x 6.95 m)
      const pW = 4.35, pH = 6.95;
      add(vh, new THREE.BoxGeometry(pW + 0.26, pH + 0.16, 0.34), darkTrim, 0, yG + pH / 2, tabZ + 0.20);
      add(vh, new THREE.PlaneGeometry(pW - 0.14, pH - 0.12), lobbyBackMat, 0, yG + pH / 2, tabZ + 0.39);
      add(vh, new THREE.PlaneGeometry(pW - 0.14, pH - 0.12), glassMat, 0, yG + pH / 2, tabZ + 0.40);
      // Curtain wall grid mullions (3 columns x 5 rows) + ground-level double doors
      for (const mx of [-2.12, -0.74, 0.74, 2.12]) {
        add(vh, new THREE.BoxGeometry(0.10, pH, 0.14), metalMat, mx, yG + pH / 2, tabZ + 0.42);
      }
      for (const my of [2.35, 3.55, 4.75, 5.90, 6.92]) {
        add(vh, new THREE.BoxGeometry(pW + 0.08, 0.10, 0.14), metalMat, 0, yG + my, tabZ + 0.42);
      }
      add(vh, new THREE.BoxGeometry(0.08, 2.35, 0.14), metalMat, 0, yG + 1.18, tabZ + 0.43); // center door seam
      add(vh, new THREE.BoxGeometry(1.15, 0.06, 0.16), metalMat, 0, yG + 1.05, tabZ + 0.44); // push bars

      // 1d. Flanking 3-story recessed glass atrium links (left -X and right +X of the drum)
      for (const s of [-1, 1]) {
        const ax = s * 11.85, az = 12.15, aW = 6.2, aH = 10.25;
        const aRot = -s * 0.24;
        const ag = new THREE.Group();
        ag.position.set(ax, yG, az);
        ag.rotation.y = aRot;
        add(ag, new THREE.BoxGeometry(aW + 0.4, aH, 0.9), lobbyBackMat, 0, aH / 2, -0.55);
        add(ag, new THREE.PlaneGeometry(aW, aH), glassMat, 0, aH / 2, 0.02);
        // Interior floor slabs visible through the glass bridge
        for (const fy of [3.4, 6.7]) {
          add(ag, new THREE.BoxGeometry(aW - 0.1, 0.34, 0.30), ochreMat, 0, fy, 0.08);
          add(ag, new THREE.BoxGeometry(aW + 0.08, 0.12, 0.22), darkTrim, 0, fy + 0.18, 0.12);
        }
        // Vertical & top mullions
        for (const mx of [-3.02, -1.51, 0, 1.51, 3.02]) {
          add(ag, new THREE.BoxGeometry(0.12, aH, 0.20), darkTrim, mx, aH / 2, 0.08);
        }
        add(ag, new THREE.BoxGeometry(aW + 0.3, 0.40, 0.44), darkTrim, 0, aH + 0.14, 0.10);
        vh.add(ag);
      }

      // 1e. Angled ochre-sandstone left & right wings + signature freestanding banded-limestone portal screens
      const wingBandC = document.createElement('canvas');
      wingBandC.width = 256; wingBandC.height = 512;
      const wc = wingBandC.getContext('2d');
      wc.fillStyle = '#d0b27a'; wc.fillRect(0, 0, 256, 512);
      for (let i = 0; i < 8; i++) {
        wc.fillStyle = '#e7e0d2';
        wc.fillRect(0, 20 + i * 62, 256, 20);
        wc.fillStyle = 'rgba(95,78,56,0.16)';
        wc.fillRect(0, 40 + i * 62, 256, 2);
      }
      const bandedMat = texMat(wingBandC);

      for (const s of [-1, 1]) {
        // Inner forecourt-facing sandstone wing wall
        const innerX = s < 0 ? -14.15 : 13.85;
        add(vh, new THREE.BoxGeometry(0.45, 10.4, 12.2), ochreMat, innerX, yG + 5.15, 19.0);
        add(vh, new THREE.BoxGeometry(0.55, 0.26, 12.4), darkTrim, innerX, yG + 10.42, 19.0);
        // Side glass doorway on inner wing wall
        add(vh, new THREE.BoxGeometry(0.54, 3.1, 1.8), darkTrim, innerX, yG + 1.55, 22.8);
        add(vh, new THREE.BoxGeometry(0.58, 2.8, 1.5), glassMat, innerX, yG + 1.5, 22.8);

        // Front sandstone wing facade + glazed ground-floor wing lobby
        const frontX = s * 19.4, frontZ = 24.95, wingW = 10.6;
        add(vh, new THREE.BoxGeometry(wingW, 6.7, 0.45), ochreMat, frontX, yG + 3.6 + 3.35, frontZ);
        add(vh, new THREE.BoxGeometry(wingW + 0.15, 0.26, 0.56), darkTrim, frontX, yG + 10.42, frontZ);
        // Ground-floor glazed wing entrance wall + silver awning canopy
        add(vh, new THREE.BoxGeometry(wingW - 0.3, 3.6, 0.32), darkTrim, frontX, yG + 1.8, frontZ - 0.15);
        add(vh, new THREE.PlaneGeometry(wingW - 0.6, 3.35), glassMat, frontX, yG + 1.75, frontZ + 0.04);
        for (let k = -4.2; k <= 4.2; k += 1.4) {
          add(vh, new THREE.BoxGeometry(0.09, 3.4, 0.12), metalMat, frontX + k, yG + 1.75, frontZ + 0.08);
        }
        add(vh, new THREE.BoxGeometry(wingW - 0.4, 0.08, 0.12), metalMat, frontX, yG + 2.35, frontZ + 0.09);
        add(vh, new THREE.BoxGeometry(wingW - 0.4, 0.05, 0.14), metalMat, frontX, yG + 1.04, frontZ + 0.10);
        add(vh, new THREE.BoxGeometry(wingW + 0.2, 0.52, 1.25), concColMat, frontX, yG + 3.85, frontZ + 0.45);

        // Signature freestanding banded-limestone rectangular portal arch screen projecting in front of each wing
        const pZ = 26.65, pH = 8.45, pW = 8.4, colW = 1.22;
        add(vh, new THREE.BoxGeometry(colW, pH, 0.72), bandedMat, frontX - pW / 2 + colW / 2, yG + pH / 2, pZ);
        add(vh, new THREE.BoxGeometry(colW, pH, 0.72), bandedMat, frontX + pW / 2 - colW / 2, yG + pH / 2, pZ);
        add(vh, new THREE.BoxGeometry(pW, 1.15, 0.74), bandedMat, frontX, yG + pH - 0.57, pZ); // top arch lintel
        add(vh, new THREE.BoxGeometry(pW - colW, 0.42, 0.62), bandedMat, frontX, yG + 4.35, pZ); // mid crossbar
        // Tie beams connecting portal screen back to wing facade
        for (const sx of [-pW / 2 + colW / 2, pW / 2 - colW / 2]) {
          add(vh, new THREE.BoxGeometry(0.62, 0.75, 1.85), ochreMat, frontX + sx, yG + pH - 0.4, pZ - 0.95);
        }
      }

      // 1f. Curved landscaped shrub beds hugging base of rotunda drum on either side of central slate runner
      for (const s of [-1, 1]) {
        const bedAngles = [0.22, 0.34, 0.47, 0.60, 0.73];
        for (let i = 0; i < bedAngles.length; i++) {
          const a = s * bedAngles[i], r = 14.35 + (i % 2) * 0.45;
          const bx = Math.sin(a) * r, bz = Math.cos(a) * r;
          const mat = i === 1 ? shrubBright : (i === 3 ? shrubDark : (i === 0 ? shrubDark : shrubBright));
          const rad = 0.85 + (i % 3) * 0.28;
          add(vh, new THREE.DodecahedronGeometry(rad, 1), mat, bx, yG + rad * 0.68, bz, 0, i * 1.1, 0, 1.15, 0.82, 1.0);
          if (i === 0) { // tall pyramidal cedar framing central portal edge
            add(vh, new THREE.ConeGeometry(0.65, 2.55, 8), shrubDark, bx + s * 0.3, yG + 1.25, bz - 0.2);
          }
          if (i === 2) { // low crimson accent shrub
            add(vh, new THREE.DodecahedronGeometry(0.55, 1), shrubAccent, bx, yG + 0.38, bz + 0.65, 0, 0.6, 0, 1.2, 0.65, 0.9);
          }
        }
        // Low soil berm along drum base
        const aMid = s * 0.48;
        add(vh, new THREE.BoxGeometry(6.8, 0.22, 2.2), soilMat, Math.sin(aMid) * 14.35, yG + 0.11, Math.cos(aMid) * 14.35, 0, aMid, 0);
        // Concrete waste bin near central slate runner edge
        add(vh, new THREE.CylinderGeometry(0.30, 0.32, 0.92, 12), concColMat, s * 2.55, yG + 0.46, 15.1);
        add(vh, new THREE.CylinderGeometry(0.32, 0.32, 0.08, 12), darkTrim, s * 2.55, yG + 0.94, 15.1);
      }

      // 1g. Forecourt curb dome-topped grey stone bollards + 4 tall concrete cylindrical light columns with disk canopies
      const bollardXs = [-14.2, -9.8, -5.4, -2.55, 2.55, 6.8, 11.4, 15.8];
      for (const bx of bollardXs) {
        const wx = vx + 33.15 * 0.955 - bx * 0.296, wz = vz - 33.15 * 0.296 - bx * 0.955;
        const yb = heightAt(wx, wz);
        add(vh, new THREE.CylinderGeometry(0.21, 0.23, 0.62, 12), bollardMat, bx, yb + 0.31, 33.15);
        add(vh, new THREE.SphereGeometry(0.21, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), bollardMat, bx, yb + 0.62, 33.15);
      }
      const lightCols = [[-19.6, 29.2], [19.4, 29.2], [-11.8, 18.8], [11.6, 18.8]];
      const lampGlowMat = styleMat('#dcd6c8', '#efe8d8', yG + 3.5, yG + 4.8, { shadeScale: 0.2, nightGlow: '#544124' });
      for (const [lx, lz] of lightCols) {
        const wx = vx + lz * 0.955 - lx * 0.296, wz = vz - lz * 0.296 - lx * 0.955;
        const yl = heightAt(wx, wz);
        add(vh, new THREE.CylinderGeometry(0.22, 0.27, 4.25, 14), concColMat, lx, yl + 2.12, lz);
        add(vh, new THREE.CylinderGeometry(0.29, 0.31, 0.45, 14), concColMat, lx, yl + 0.22, lz);
        add(vh, new THREE.CylinderGeometry(0.18, 0.18, 0.42, 12), lampGlowMat, lx, yl + 4.44, lz);
        add(vh, new THREE.CylinderGeometry(0.76, 0.72, 0.12, 16), metalMat, lx, yl + 4.68, lz);
      }
      // Curb street sign near right wing forecourt edge (matching Photo 1)
      {
        const sx = 16.6, sz = 32.4;
        const wx = vx + sz * 0.955 - sx * 0.296, wz = vz - sz * 0.296 - sx * 0.955;
        const ys = heightAt(wx, wz);
        add(vh, new THREE.CylinderGeometry(0.035, 0.04, 2.65, 8), metalMat, sx, ys + 1.32, sz);
        add(vh, new THREE.CylinderGeometry(0.36, 0.36, 0.04, 8), darkTrim, sx, ys + 2.48, sz, Math.PI / 2, 0, 0);
      }
      root.add(vh);

      // Silver-grey barrel vault over Vari Hall's rear central hall
      const bx = -123.5, bz = 84.5, yb = heightAt(bx, bz) + 10.23;
      const vault = new THREE.Group();
      vault.position.set(bx, yb, bz);
      vault.rotation.y = CAMPUS_ROT;
      add(vault, new THREE.CylinderGeometry(8.2, 8.2, 24.5, 20, 1, false, 0, Math.PI), metalMat, 0, 0, 0, Math.PI / 2, 0, Math.PI / 2, 1, 1, 0.58);
      add(vault, new THREE.BoxGeometry(16.8, 0.7, 25.0), creamMat, 0, 0.35, 0);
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

    // 11. Curtis Lecture Halls (CLH) Campus Walk north facade: cantilevered brutalist upper bay with continuous
    //     blue ribbon window, recessed 4-leaf dark-framed entrance alcove, concrete ramp + steel handrails,
    //     red-and-white York wayfinding sign, black modern light pole, climbing ivy, and twin rooftop penthouses.
    {
      const cx = -270.5, cz = 12.5; // exact midpoint of north central bay (vertices 35..36)
      const yG = heightAt(cx, cz);
      const clh = new THREE.Group();
      clh.name = 'curtis-lecture-halls-facade';
      clh.position.set(cx, 0, cz);
      // Local +X = West (-0.9533, +0.3020) [right in Street View]; +Z = North (-0.3020, -0.9533) [toward Campus Walk]
      clh.rotation.y = Math.atan2(-0.3020, -0.9533);
      const toW = (lx, lz) => [cx - lz * 0.3020 - lx * 0.9533, cz - lz * 0.9533 + lx * 0.3020];

      // Brutalist horizontally ribbed/board-formed weathered concrete texture
      const concC = document.createElement('canvas');
      concC.width = 512; concC.height = 512;
      const cc = concC.getContext('2d');
      cc.fillStyle = '#a29e96'; cc.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 512; y += 8) {
        cc.fillStyle = (y % 16 === 0) ? 'rgba(65,62,58,0.14)' : 'rgba(235,232,224,0.08)';
        cc.fillRect(0, y, 512, 3);
      }
      for (let x = 0; x < 512; x += 64) {
        cc.fillStyle = 'rgba(55,52,48,0.12)';
        cc.fillRect(x, 0, 2, 512);
      }
      // Subtle top concrete weathering gradient
      const wg = cc.createLinearGradient(0, 0, 0, 140);
      wg.addColorStop(0, 'rgba(62,60,56,0.28)'); wg.addColorStop(1, 'rgba(62,60,56,0)');
      cc.fillStyle = wg; cc.fillRect(0, 0, 512, 140);
      const brutalMat = texMat(concC);

      const concLight = styleMat('#b8b3aa', '#ccc7be', yG, yG + 12);
      const concShade = styleMat('#7a7771', '#918d86', yG, yG + 10);
      const concDark = styleMat('#585652', '#6e6c67', yG, yG + 10);
      const ribbonGlass = styleMat('#385e87', '#6c98c4', yG + 4.5, yG + 8.0);
      const doorGlass = styleMat('#1b242e', '#324659', yG, yG + 4.0, { shadeScale: 0.4, nightGlow: '#4a3a24' });
      const darkBronze = styleMat('#202226', '#33363c', yG, yG + 10);
      const steelMat = styleMat('#adb3ba', '#dce1e6', yG, yG + 5);
      const blackPole = styleMat('#1c1e22', '#2f3238', yG, yG + 6);
      const ivyDark = styleMat('#294d23', '#3e6e31', yG, yG + 9.5);
      const ivyBright = styleMat('#3f722d', '#5c943e', yG, yG + 9.5);
      const crimsonTree = styleMat('#4d2530', '#6e3442', yG, yG + 10);
      const shrubMat = styleMat('#385c2b', '#56823b', yG, yG + 2.5);
      const flowerMat = styleMat('#dad7cc', '#f2f0e6', yG, yG + 2.0);
      const soilMat = styleMat('#3e3328', '#524436', yG, yG + 1.0);

      // 11a. Flanking brutalist concrete north walls covering auto-windows (east -X and west +X wings)
      add(clh, new THREE.BoxGeometry(26.1, 9.1, 0.55), brutalMat, -23.6, yG + 4.55, -1.62);
      add(clh, new THREE.BoxGeometry(26.1, 0.24, 0.72), concDark, -23.6, yG + 9.15, -1.58);
      add(clh, new THREE.BoxGeometry(26.0, 9.1, 0.55), brutalMat, 23.6, yG + 4.55, -1.72);
      add(clh, new THREE.BoxGeometry(26.0, 0.24, 0.72), concDark, 23.6, yG + 9.15, -1.68);
      // Twin concrete mechanical penthouses rising behind roofline (visible on left & right of Photo 2)
      add(clh, new THREE.BoxGeometry(8.6, 2.85, 6.4), concShade, -12.6, yG + 10.45, -7.2);
      add(clh, new THREE.BoxGeometry(9.2, 3.05, 6.6), concShade, 13.0, yG + 10.55, -7.4);

      // 11b. Iconic cantilevered 2nd-floor concrete bay (21.6 m wide, projecting proudly over ground alcove)
      const bayW = 21.6;
      add(clh, new THREE.BoxGeometry(bayW, 0.88, 3.55), brutalMat, 0, yG + 4.78, 0.05); // cantilevered lower fascia & deep soffit
      add(clh, new THREE.BoxGeometry(bayW, 1.85, 3.55), brutalMat, 0, yG + 8.38, 0.05); // upper brutalist parapet beam
      add(clh, new THREE.BoxGeometry(bayW + 0.16, 0.22, 3.70), concDark, 0, yG + 9.34, 0.05); // roof coping lip
      for (const s of [-1, 1]) {
        add(clh, new THREE.BoxGeometry(0.75, 2.30, 3.52), brutalMat, s * (bayW / 2 - 0.37), yG + 6.32, 0.05);
      }
      // Continuous recessed blue-tinted clerestory ribbon window + crisp dark vertical mullions
      add(clh, new THREE.BoxGeometry(bayW - 1.4, 2.24, 0.40), concDark, 0, yG + 6.32, 1.38);
      add(clh, new THREE.PlaneGeometry(bayW - 1.5, 2.18), ribbonGlass, 0, yG + 6.32, 1.62);
      for (let mx = -9.6; mx <= 9.6; mx += 1.6) {
        add(clh, new THREE.BoxGeometry(0.11, 2.24, 0.18), darkBronze, mx, yG + 6.32, 1.70);
      }
      add(clh, new THREE.BoxGeometry(bayW - 1.4, 0.10, 0.18), darkBronze, 0, yG + 5.75, 1.71);
      add(clh, new THREE.BoxGeometry(bayW - 1.4, 0.16, 0.34), concLight, 0, yG + 5.20, 1.78);

      // 11c. Shaded recessed ground-level alcove (proud of w29003786's z=0 wall) + wide 4-leaf dark-bronze glass entrance
      for (const s of [-1, 1]) {
        add(clh, new THREE.BoxGeometry(7.55, 4.65, 0.85), concShade, s * 7.0, yG + 2.15, 0.55); // outer flanking concrete walls
      }
      add(clh, new THREE.BoxGeometry(6.9, 1.10, 0.55), concShade, 0, yG + 3.92, 0.32); // shaded lintel over alcove doors
      // Wide 4-leaf dark-bronze entrance portal (6.4 m x 3.65 m) set cleanly in front of z=0 wall under the 1.5 m overhang
      const dW = 6.4, dH = 3.65, dZ = 0.28;
      add(clh, new THREE.BoxGeometry(dW + 0.32, dH + 0.16, 0.36), darkBronze, 0, yG + dH / 2 - 0.1, dZ);
      add(clh, new THREE.PlaneGeometry(dW - 0.12, dH - 0.10), doorGlass, 0, yG + dH / 2 - 0.1, dZ + 0.20);
      for (const mx of [-3.12, -1.56, 0, 1.56, 3.12]) {
        add(clh, new THREE.BoxGeometry(0.10, dH, 0.16), darkBronze, mx, yG + dH / 2 - 0.1, dZ + 0.24);
      }
      add(clh, new THREE.BoxGeometry(dW, 0.12, 0.18), darkBronze, 0, yG + 2.48, dZ + 0.24); // transom bar
      add(clh, new THREE.BoxGeometry(dW - 0.3, 0.06, 0.20), steelMat, 0, yG + 1.12, dZ + 0.26); // silver push bars across all 4 leaves

      // 11d. Concrete accessible ramp + low retaining curb + brushed-steel tubular handrails (right side of alcove)
      const rampPts = [3.8, 12.8];
      const rampLen = rampPts[1] - rampPts[0];
      add(clh, new THREE.BoxGeometry(rampLen, 0.42, 2.1), concLight, 8.3, yG + 0.12, 2.05);
      add(clh, new THREE.BoxGeometry(rampLen + 0.3, 0.56, 0.28), concLight, 8.3, yG + 0.28, 3.12);
      add(clh, new THREE.BoxGeometry(0.28, 0.56, 2.3), concLight, 3.8, yG + 0.28, 2.05);
      for (const rz of [1.18, 3.12]) {
        add(clh, new THREE.BoxGeometry(rampLen, 0.05, 0.05), steelMat, 8.3, yG + 1.18, rz);
        add(clh, new THREE.BoxGeometry(rampLen, 0.04, 0.04), steelMat, 8.3, yG + 0.86, rz);
        for (let rx = 3.9; rx <= 12.7; rx += 1.75) {
          add(clh, new THREE.CylinderGeometry(0.026, 0.026, 0.72, 6), steelMat, rx, yG + 0.84, rz);
        }
      }

      // 11e. Dense flat climbing green ivy clinging snugly to right brutalist wing + shrubs + purple feature tree
      for (let i = 0; i < 28; i++) {
        const col = i % 10, row = Math.floor(i / 10);
        const ix = 11.2 + col * 1.45 + (row % 2) * 0.55;
        const iy = yG + 8.3 - row * 1.25 - (col < 3 ? (3 - col) * 0.35 : 0) - ((i * 7) % 5) * 0.16;
        if (iy < yG + 3.4) continue;
        const r = 0.62 + ((i * 3) % 4) * 0.14;
        add(clh, new THREE.DodecahedronGeometry(r, 1), i % 2 ? ivyBright : ivyDark, ix, iy, -1.38, 0, i * 0.7, 0, 1.35, 0.95, 0.14);
      }
      // Shrub beds tucked behind right ramp & along left edge of entrance
      add(clh, new THREE.BoxGeometry(16.0, 0.24, 3.2), soilMat, 14.5, yG + 0.12, 0.2);
      for (let sx = 6.2; sx <= 21.5; sx += 2.1) {
        const rad = 0.72 + ((Math.round(sx) * 7) % 3) * 0.22;
        add(clh, new THREE.DodecahedronGeometry(rad, 1), (Math.round(sx) % 2) ? shrubMat : ivyDark, sx, yG + rad * 0.65, 0.6 + (sx % 1.2), 0, sx, 0, 1.25, 0.75, 1.05);
        if (Math.round(sx) % 3 === 0) {
          add(clh, new THREE.DodecahedronGeometry(0.28, 0), flowerMat, sx + 0.4, yG + 0.82, 1.35);
        }
      }
      // Left (east) edge shrubs framing the brick apron
      for (let sx = -14.5; sx <= -5.5; sx += 2.2) {
        const rad = 0.78 + (Math.abs(Math.round(sx)) % 3) * 0.22;
        add(clh, new THREE.DodecahedronGeometry(rad, 1), (Math.abs(Math.round(sx)) % 2) ? shrubMat : ivyBright, sx, yG + rad * 0.68, 2.2 + (Math.abs(sx) % 1.4), 0, sx, 0, 1.2, 0.78, 1.0);
      }
      // Signature crimson-purple ornamental maple/plum tree on the far right (matching Photo 2!)
      {
        const tx = 20.5, tz = 2.6;
        const [wx, wz] = toW(tx, tz);
        const yt = heightAt(wx, wz);
        add(clh, new THREE.CylinderGeometry(0.16, 0.24, 3.2, 8), soilMat, tx, yt + 1.6, tz);
        add(clh, new THREE.DodecahedronGeometry(2.6, 1), crimsonTree, tx, yt + 4.8, tz, 0, 0.4, 0, 1.15, 1.25, 1.1);
        add(clh, new THREE.DodecahedronGeometry(1.9, 1), crimsonTree, tx + 1.2, yt + 6.4, tz - 0.4, 0, 1.2, 0, 1.0, 1.1, 1.0);
        add(clh, new THREE.DodecahedronGeometry(1.8, 1), crimsonTree, tx - 1.1, yt + 6.0, tz + 0.3, 0, 2.1, 0, 1.0, 1.15, 1.0);
      }

      // 11f. York University Red-and-White Wayfinding Sign ("Curtis Lecture Halls") + Black Modern Lamp Pole
      {
        const signC = document.createElement('canvas');
        signC.width = 256; signC.height = 384;
        const sc = signC.getContext('2d');
        sc.fillStyle = '#f2f1ed'; sc.fillRect(0, 0, 256, 384);
        sc.fillStyle = '#c8102e'; sc.fillRect(0, 0, 256, 98); // signature York Red header bar
        sc.fillStyle = '#ffffff'; sc.fillRect(18, 18, 34, 48); // white York badge block
        sc.fillStyle = '#c8102e'; sc.font = 'bold 28px sans-serif'; sc.fillText('Y', 26, 52);
        sc.fillStyle = '#242629'; sc.font = 'bold 27px sans-serif';
        sc.fillText('Curtis', 22, 152);
        sc.fillText('Lecture Halls', 22, 188);
        sc.fillStyle = '#75797f'; sc.font = '18px sans-serif';
        sc.fillText('Campus Walk', 22, 232);
        sc.strokeStyle = '#d4d2cc'; sc.lineWidth = 4; sc.strokeRect(2, 2, 252, 380);
        const signMat = texMat(signC, { side: THREE.DoubleSide });

        const sx = 9.4, sz = 7.4;
        const [wx, wz] = toW(sx, sz);
        const ys = heightAt(wx, wz);
        add(clh, new THREE.CylinderGeometry(0.05, 0.055, 3.35, 8), steelMat, sx, ys + 1.67, sz);
        add(clh, new THREE.BoxGeometry(0.92, 1.28, 0.06), concLight, sx + 0.48, ys + 2.58, sz);
        add(clh, new THREE.PlaneGeometry(0.88, 1.24), signMat, sx + 0.48, ys + 2.58, sz + 0.036);
        add(clh, new THREE.PlaneGeometry(0.88, 1.24), signMat, sx + 0.48, ys + 2.58, sz - 0.036, 0, Math.PI, 0);
      }
      {
        const lx = 3.2, lz = 7.9;
        const [wx, wz] = toW(lx, lz);
        const yl = heightAt(wx, wz);
        const lampHeadGlow = styleMat('#dcd6c8', '#efe8d8', yl + 4.8, yl + 5.6, { shadeScale: 0.15, nightGlow: '#544124' });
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

    // 13. Ross Building North Podium: grand 2-flight concrete stairs, brushed-steel handrails, tall trimmed green
    //     hedge wall + young saplings on the east embankment, curved concrete shrub planter + crimson tree on the west.
    {
      const rx = -209.5, rz = -12.0;
      const rp = new THREE.Group();
      rp.name = 'ross-north-podium';
      rp.position.set(rx, 0, rz);
      rp.rotation.y = CAMPUS_ROT; // +X = east (left from Campus Walk), +Z = south (up stairs toward Ross tower)

      const stepMat = styleMat('#c4bfb6', '#d8d3ca', 0, 6);
      const riserMat = styleMat('#8f8a82', '#a8a39b', 0, 6);
      const wallMat = styleMat('#aba69e', '#c2bdb4', 0, 6);
      const railMat = styleMat('#adb3ba', '#dce1e6', 0, 6);
      const blackPole = styleMat('#1c1e22', '#2f3238', 0, 6);
      const hedgeDark = styleMat('#244721', '#386631', 0, 5);
      const hedgeBright = styleMat('#38662a', '#558a3c', 0, 5);
      const bushMat = styleMat('#496b2e', '#6c9142', 0, 3);
      const trunkMat = styleMat('#6b5848', '#85705d', 0, 6);
      const crimsonTree = styleMat('#4f2632', '#703645', 0, 10);
      const redMat = styleMat('#b5122b', '#d41b36', 0, 4);
      const whiteMat = styleMat('#e8e6e0', '#f7f6f2', 0, 4);

      // 13a. Wide 2-flight grand concrete podium stairs (width 10.6 m, rising cleanly above graded terrain)
      const stW = 10.6;
      // Lower flight: 10 steps (z: -9.4 -> -2.4, y: 0.72 -> 2.92)
      for (let i = 0; i < 10; i++) {
        const z = -9.4 + i * 0.70, yTop = 0.94 + i * 0.22;
        add(rp, new THREE.BoxGeometry(stW, 0.44, 0.76), stepMat, 0, yTop - 0.22, z);
        add(rp, new THREE.BoxGeometry(stW, 0.18, 0.06), riserMat, 0, yTop - 0.11, z - 0.37);
      }
      // Mid-landing concrete terrace (z: -2.2 -> +0.8, y: 2.96)
      add(rp, new THREE.BoxGeometry(stW + 0.2, 0.75, 3.1), stepMat, 0, 2.96 - 0.37, -0.7);
      // Upper flight: 9 steps (z: +0.85 -> +6.45, y: 2.96 -> 4.94)
      for (let i = 0; i < 9; i++) {
        const z = 0.85 + i * 0.68, yTop = 3.18 + i * 0.22;
        add(rp, new THREE.BoxGeometry(stW, 0.48, 0.74), stepMat, 0, yTop - 0.24, z);
        add(rp, new THREE.BoxGeometry(stW, 0.18, 0.06), riserMat, 0, yTop - 0.11, z - 0.36);
      }
      // Top podium deck apron landing cleanly in front of Ross Building north wall (v = 7.95 m)
      add(rp, new THREE.BoxGeometry(stW + 6.0, 0.85, 2.4), stepMat, 0, 5.02 - 0.42, 7.2);
      // Cheek walls & brushed-steel handrails (left, center, right)
      const slopeAng = -Math.atan2(4.2, 16.4);
      for (const hx of [-stW / 2 + 0.14, 0, stW / 2 - 0.14]) {
        add(rp, new THREE.BoxGeometry(0.055, 0.055, 16.6), railMat, hx, 3.72, -1.3, slopeAng, 0, 0);
        for (let k = 0; k <= 6; k++) {
          const z = -9.2 + k * 2.6, y = 0.92 + (k / 6) * 4.05;
          add(rp, new THREE.CylinderGeometry(0.025, 0.025, 0.92, 6), railMat, hx, y + 0.45, z);
        }
      }

      // 13a2. Ross Building North Podium Entrance Portal (double glass doors + sidelights + canopy at top of stairs)
      {
        const doorGlass = styleMat('#1c2a38', '#385470', 5, 9, { shadeScale: 0.4, nightGlow: '#4d3c24' });
        const dx = 0.6, dy = 5.02, dz = 7.62, dW = 4.6, dH = 3.25;
        // Dark bronze surround & cantilevered concrete podium entry canopy
        add(rp, new THREE.BoxGeometry(dW + 0.42, dH + 0.22, 0.42), blackPole, dx, dy + dH / 2, dz);
        add(rp, new THREE.BoxGeometry(dW + 1.2, 0.26, 1.45), wallMat, dx, dy + dH + 0.22, dz - 0.55);
        add(rp, new THREE.BoxGeometry(dW + 0.42, 0.28, 0.48), redMat, dx, dy + dH + 0.02, dz - 0.06); // York Red header accent
        // Glazed double doors + sidelights + transom facing north (-Z) down the grand stairs
        add(rp, new THREE.PlaneGeometry(dW - 0.16, dH - 0.14), doorGlass, dx, dy + dH / 2, dz - 0.23, 0, Math.PI, 0);
        for (const mx of [-2.22, -1.12, 0, 1.12, 2.22]) {
          add(rp, new THREE.BoxGeometry(0.09, dH, 0.14), blackPole, dx + mx, dy + dH / 2, dz - 0.24);
        }
        add(rp, new THREE.BoxGeometry(dW, 0.10, 0.14), blackPole, dx, dy + 2.38, dz - 0.24); // transom bar
        add(rp, new THREE.BoxGeometry(2.1, 0.055, 0.16), railMat, dx, dy + 1.06, dz - 0.26); // brushed steel push bars
      }

      // 13b. Tall trimmed green hedge wall on east (left) embankment + low shrubs + 4 young green saplings
      add(rp, new THREE.BoxGeometry(21.5, 3.25, 3.4), hedgeDark, 16.2, 2.25, -6.8);
      for (let i = 0; i < 18; i++) {
        const hx = 6.2 + i * 1.15;
        add(rp, new THREE.DodecahedronGeometry(0.95, 1), i % 2 ? hedgeBright : hedgeDark, hx, 3.65 + (i % 2) * 0.12, -7.8, 0, i * 0.9, 0, 1.15, 0.65, 0.9);
        add(rp, new THREE.DodecahedronGeometry(0.75, 1), bushMat, hx, 1.05, -8.85, 0, i * 1.3, 0, 1.2, 0.72, 0.95);
      }
      // 4 young slender green trees lined neatly along front of the hedge wall (matching Street View!)
      for (let i = 0; i < 4; i++) {
        const tx = 8.4 + i * 4.6, tz = -8.9;
        add(rp, new THREE.CylinderGeometry(0.045, 0.065, 2.0, 6), trunkMat, tx, 1.65, tz);
        add(rp, new THREE.DodecahedronGeometry(1.05, 1), hedgeBright, tx, 3.05, tz, 0, i * 1.4, 0, 0.95, 1.25, 0.95);
      }

      // 13c. Low concrete retaining planter + bright green shrubs on west (right) of stairs + crimson tree
      add(rp, new THREE.BoxGeometry(6.8, 1.15, 5.4), wallMat, -8.9, 1.15, -5.8);
      for (let i = 0; i < 6; i++) {
        const sx = -11.4 + i * 1.1, sz = -7.2 + (i % 2) * 2.1;
        add(rp, new THREE.DodecahedronGeometry(0.95, 1), i % 2 ? bushMat : hedgeBright, sx, 2.05, sz, 0, i * 1.1, 0, 1.25, 0.72, 1.1);
      }
      // Crimson-purple ornamental tree framing the upper right side of the stairs
      add(rp, new THREE.CylinderGeometry(0.11, 0.16, 2.8, 7), trunkMat, -6.6, 4.2, 1.6);
      add(rp, new THREE.DodecahedronGeometry(2.1, 1), crimsonTree, -6.6, 6.7, 1.6, 0, 0.5, 0, 1.0, 1.25, 1.0);

      // 13d. Foreground black modern Campus Walk lamp pole + York wayfinding sign at left edge of stairs
      add(rp, new THREE.CylinderGeometry(0.07, 0.09, 5.2, 8), blackPole, 5.8, 3.25, -9.4);
      add(rp, new THREE.CylinderGeometry(0.28, 0.22, 0.20, 10), blackPole, 5.8, 5.88, -9.4);
      add(rp, new THREE.CylinderGeometry(0.04, 0.045, 2.8, 6), railMat, 7.2, 2.05, -10.1);
      add(rp, new THREE.BoxGeometry(0.55, 0.85, 0.05), whiteMat, 7.2, 2.95, -10.1);
      add(rp, new THREE.BoxGeometry(0.56, 0.24, 0.06), redMat, 7.2, 3.28, -10.1);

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

      // 18d. West-corner red-brick tower with open pale-steel geometric lattice crown (left side of 84 York Blvd photo!)
      const tx = -41.4, tz = -1.6;
      add(fsc, new THREE.BoxGeometry(5.6, 14.4, 5.4), brickDark, tx, 7.0, tz);
      add(fsc, new THREE.BoxGeometry(5.8, 0.32, 5.6), creamCol, tx, 14.3, tz);
      // Open geometric pale-steel lattice crown frame rising 4.4 m above the brick tower
      const lBase = 14.45, lH = 4.4, lW = 4.6;
      for (const sx of [-lW / 2, 0, lW / 2]) for (const sz of [-lW / 2, lW / 2]) {
        add(fsc, new THREE.BoxGeometry(0.14, lH, 0.14), silverMat, tx + sx, lBase + lH / 2, tz + sz);
      }
      for (const sy of [lBase + 0.1, lBase + lH / 2, lBase + lH]) {
        add(fsc, new THREE.BoxGeometry(lW + 0.14, 0.14, 0.14), silverMat, tx, sy, tz + lW / 2);
        add(fsc, new THREE.BoxGeometry(lW + 0.14, 0.14, 0.14), silverMat, tx, sy, tz - lW / 2);
        add(fsc, new THREE.BoxGeometry(0.14, 0.14, lW + 0.14), silverMat, tx - lW / 2, sy, tz);
        add(fsc, new THREE.BoxGeometry(0.14, 0.14, lW + 0.14), silverMat, tx + lW / 2, sy, tz);
      }
      // Diagonal cross-braces on the front & back of the steel lattice crown
      for (const sz of [-lW / 2, lW / 2]) {
        add(fsc, new THREE.BoxGeometry(0.10, lH * 1.32, 0.10), silverMat, tx, lBase + lH / 2, tz + sz, 0, 0, 0.78);
        add(fsc, new THREE.BoxGeometry(0.10, lH * 1.32, 0.10), silverMat, tx, lBase + lH / 2, tz + sz, 0, 0, -0.78);
      }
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
