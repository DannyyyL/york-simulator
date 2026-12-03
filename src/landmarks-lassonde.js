// Hand-built Street-View-accurate York University Keele Campus landmarks:
// 1. Lassonde Building (LAS — w29003909, architectsAlliance / Busby, 2001)
// 2. Bergeron Centre for Engineering Excellence (BRG — w239605501, ZAS Architects, 2015)

export const lassondeLandmarks = {
  name: 'lassonde-bergeron-landmarks',
  replaces: ['w29003909', 'w239605501'],
  build(ctx) {
    const { THREE, scene, U, FOG, styleMat, heightAt } = ctx;
    const root = new THREE.Group();
    root.name = 'lassonde-bergeron-landmarks';

    const add = (parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      if (rx || ry || rz) m.rotation.set(rx, ry, rz);
      if (sx !== 1 || sy !== 1 || sz !== 1) m.scale.set(sx, sy, sz);
      parent.add(m);
      return m;
    };

    // Seeded deterministic PRNG
    const mulberry32 = (seed) => {
      let a = seed >>> 0;
      return () => {
        a |= 0; a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    };

    // Canvas-textured architectural material with matching sun/night shading, optional night-glow mask & fog
    const texMat = (canvas, {
      side = THREE.FrontSide,
      shade = 0.85,
      nightMul = 0.30,
      wrapS = THREE.ClampToEdgeWrapping,
      wrapT = THREE.ClampToEdgeWrapping,
      glowCanvas = null,
      glowStrength = 0.85,
    } = {}) => {
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.wrapS = wrapS;
      tex.wrapT = wrapT;
      let glowTex = null;
      if (glowCanvas) {
        glowTex = new THREE.CanvasTexture(glowCanvas);
        glowTex.colorSpace = THREE.SRGBColorSpace;
        glowTex.wrapS = wrapS;
        glowTex.wrapT = wrapT;
      }
      return new THREE.ShaderMaterial({
        side,
        uniforms: {
          ...U,
          uTex: { value: tex },
          uGlowTex: { value: glowTex },
          uHasGlow: { value: glowTex ? 1.0 : 0.0 },
          uGlowStr: { value: glowStrength },
          uShadeAmt: { value: shade },
          uNightMul: { value: nightMul },
        },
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
          uniform sampler2D uTex, uGlowTex;
          uniform vec3 uLightDir, uShadeColor, uSunTint;
          uniform float uShade, uNight, uShadeAmt, uNightMul, uHasGlow, uGlowStr;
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
            vec3 em = vec3(0.0);
            if (uHasGlow > 0.5 && uNight > 0.01) {
              em = texture2D(uGlowTex, vUv).rgb * uNight * uGlowStr;
            }
            gl_FragColor = vec4(applyFog(col + em, vWorld), 1.0);
          }`,
      });
    };

    // Translucent sea-green architectural glass material (for Lassonde canopy & vestibule glazing)
    const makeGlassMat = (tintHex, alphaBase = 0.34, alphaEdge = 0.62) => {
      const tint = new THREE.Color(tintHex);
      return new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: { ...U, uTint: { value: tint }, uA0: { value: alphaBase }, uA1: { value: alphaEdge } },
        vertexShader: /* glsl */`
          varying vec3 vWorld, vN;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorld = wp.xyz;
            vN = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }`,
        fragmentShader: /* glsl */`${FOG}
          uniform vec3 uLightDir, uSkyTop, uSunTint, uTint;
          uniform float uNight, uA0, uA1;
          varying vec3 vWorld, vN;
          void main() {
            vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
            vec3 v = normalize(cameraPosition - vWorld);
            float fres = pow(1.0 - abs(dot(n, v)), 2.0);
            float ndl = max(0.0, dot(n, uLightDir));
            vec3 base = mix(uTint, uSkyTop * 0.65 + vec3(0.32), 0.35);
            base += uSunTint * (ndl * 0.18 + fres * 0.20);
            base *= mix(1.0, 0.38, uNight);
            float alpha = mix(uA0, uA1, fres);
            gl_FragColor = vec4(applyFog(base, vWorld), alpha);
          }`,
      });
    };

    // =========================================================================
    // 1. LASSONDE BUILDING (LAS — w29003909)
    //    Crisp modernist 3-storey bar along Campus Walk:
    //    - East Wing: blue-grey curtain wall + 6 tiers of projecting silver-aluminum
    //      brise-soleil sun-shade louvers wrapping cleanly around the SE corner.
    //    - Central recessed full-height blue-glass atrium slot.
    //    - West Wing & East Rear: pale warm-grey precast concrete panels with vertical
    //      joint seams, dark charcoal west face, thin dark parapet cap.
    //    - Ground Floor: raked (outward-slanted) double-height glass atrium wall,
    //      SE corner glass vestibule, full-length projecting sea-green glass canopy.
    //    - Campus Walk plaza: concrete planter beds, twin waste bins, YorkU wayfinding
    //      pylons, and SE Corten-steel abstract sculpture on circular gravel bed.
    // =========================================================================
    {
      const OX = -269.0, OZ = -53.0;
      const ROT = 0.3002; // exact OSM axis alignment: +X = ENE along Campus Walk, +Z = SSE toward Campus Walk
      const cR = Math.cos(ROT), sR = Math.sin(ROT);
      const toWorld = (lx, lz) => [OX + lx * cR + lz * sR, OZ - lx * sR + lz * cR];

      // Sample terrain across Lassonde footprint so foundation never floats
      let minG = Infinity, maxG = -Infinity, frontSum = 0, frontN = 0;
      for (let lx = -37; lx <= 22; lx += 5) {
        for (let lz = -34; lz <= 36; lz += 6) {
          const [wx, wz] = toWorld(lx, lz);
          const h = heightAt(wx, wz);
          if (h < minG) minG = h;
          if (h > maxG) maxG = h;
          if (lz >= 30 && lx >= -22) { frontSum += h; frontN++; }
        }
      }
      const yFloor = frontN ? frontSum / frontN : maxG;
      const yBase = minG - 2.2;
      const H_MAIN = 12.6;     // 3 storeys (~12.6 m above Campus Walk grade; LiDAR h_max = 12.72 m)
      const yRoof = yFloor + H_MAIN;
      const yGF = yFloor + 4.35; // top of double-height ground floor atrium

      const las = new THREE.Group();
      las.name = 'lassonde-building';
      las.position.set(OX, 0, OZ);
      las.rotation.y = ROT;

      // Procedural pale warm-grey precast concrete panels with crisp vertical joints
      const precastC = document.createElement('canvas');
      precastC.width = 512; precastC.height = 512;
      const pc = precastC.getContext('2d');
      pc.fillStyle = '#d4d0c6';
      pc.fillRect(0, 0, 512, 512);
      const rngP = mulberry32(29003909);
      const colsP = 8;
      for (let i = 0; i < colsP; i++) {
        const x0 = i * (512 / colsP);
        const shade = Math.round((rngP() - 0.5) * 10);
        pc.fillStyle = `rgb(${212 + shade},${208 + shade},${198 + shade})`;
        pc.fillRect(x0 + 2, 0, 512 / colsP - 3, 512);
        // Subtle horizontal precast course seam
        pc.fillStyle = 'rgba(130,126,118,0.28)';
        pc.fillRect(x0, 255, 512 / colsP, 2);
        // Crisp vertical panel joint
        pc.fillStyle = 'rgba(92,89,83,0.52)';
        pc.fillRect(x0, 0, 2, 512);
      }
      // Subtle top shadow under parapet
      const gradP = pc.createLinearGradient(0, 0, 0, 48);
      gradP.addColorStop(0, 'rgba(60,58,54,0.22)');
      gradP.addColorStop(1, 'rgba(60,58,54,0)');
      pc.fillStyle = gradP;
      pc.fillRect(0, 0, 512, 48);

      // Procedural blue-grey curtain wall texture (for East Wing behind louvers & Central Atrium)
      const cwC = document.createElement('canvas');
      cwC.width = 512; cwC.height = 512;
      const cwc = cwC.getContext('2d');
      const cwGlowC = document.createElement('canvas');
      cwGlowC.width = 256; cwGlowC.height = 256;
      const cwg = cwGlowC.getContext('2d');
      cwg.fillStyle = '#000000'; cwg.fillRect(0, 0, 256, 256);

      cwc.fillStyle = '#25394d';
      cwc.fillRect(0, 0, 512, 512);
      const rngC = mulberry32(29003911);
      const cwCols = 10, cwRows = 6;
      for (let r = 0; r < cwRows; r++) {
        const y0 = r * (512 / cwRows), rh = 512 / cwRows;
        const isSpandrel = (r % 3 === 2);
        for (let c = 0; c < cwCols; c++) {
          const x0 = c * (512 / cwCols), cw = 512 / cwCols;
          if (isSpandrel) {
            cwc.fillStyle = '#1f3042';
            cwc.fillRect(x0 + 2, y0 + 2, cw - 4, rh - 4);
          } else {
            const g = cwc.createLinearGradient(x0, y0, x0, y0 + rh);
            g.addColorStop(0, '#3e5872');
            g.addColorStop(0.55, '#2b4259');
            g.addColorStop(1, '#203244');
            cwc.fillStyle = g;
            cwc.fillRect(x0 + 2, y0 + 2, cw - 4, rh - 4);
            if (rngC() < 0.42) {
              const warm = rngC() < 0.7 ? '#b88b4e' : '#8da8bf';
              cwg.fillStyle = warm;
              cwg.fillRect(x0 * 0.5 + 2, y0 * 0.5 + 2, cw * 0.5 - 4, rh * 0.5 - 4);
            }
          }
          // Silver aluminum mullions
          cwc.fillStyle = '#8b96a1';
          cwc.fillRect(x0, y0, 2.5, rh);
          cwc.fillRect(x0, y0, cw, 2.5);
        }
      }

      // Procedural precast + ribbon windows texture for rear/side wings
      const sideC = document.createElement('canvas');
      sideC.width = 512; sideC.height = 512;
      const sc = sideC.getContext('2d');
      const sideGlowC = document.createElement('canvas');
      sideGlowC.width = 256; sideGlowC.height = 256;
      const sg = sideGlowC.getContext('2d');
      sg.fillStyle = '#000000'; sg.fillRect(0, 0, 256, 256);

      sc.drawImage(precastC, 0, 0);
      const rngS = mulberry32(29003915);
      for (const bandY of [92, 232, 372]) {
        sc.fillStyle = '#25374a';
        sc.fillRect(0, bandY, 512, 74);
        for (let i = 0; i < 16; i++) {
          const wx = i * 32;
          sc.fillStyle = '#8c959e';
          sc.fillRect(wx, bandY, 2, 74);
          if (rngS() < 0.35) {
            sg.fillStyle = '#a87e46';
            sg.fillRect(wx * 0.5 + 2, bandY * 0.5 + 2, 12, 33);
          }
        }
        sc.fillStyle = '#9aa0a6';
        sc.fillRect(0, bandY, 512, 3);
        sc.fillRect(0, bandY + 71, 512, 3);
      }

      // Materials
      const precastMat = texMat(precastC, { wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping, shade: 0.82 });
      const sideWinMat = texMat(sideC, { wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping, shade: 0.82, glowCanvas: sideGlowC, glowStrength: 0.55 });
      const curtainMat = texMat(cwC, { wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping, shade: 0.72, glowCanvas: cwGlowC, glowStrength: 0.65 });
      const darkPanelMat = styleMat('#35302d', '#48423e', yBase, yRoof + 1);
      const parapetMat = styleMat('#282c30', '#3d4248', yRoof - 0.5, yRoof + 1.0);
      const roofMat = styleMat('#6b6e72', '#7e8286', yRoof - 0.2, yRoof + 0.5, { shadeScale: 0.45 });
      const silverMat = styleMat('#aeb6be', '#dce2e8', yBase, yRoof + 1);
      const louverMat = styleMat('#b8c2cc', '#e2e8ee', yGF, yRoof + 0.5);
      const plinthMat = styleMat('#8f8c85', '#a6a39b', yBase, yFloor + 0.5);
      const lobbyBackMat = styleMat('#242b33', '#36404c', yFloor, yGF, { shadeScale: 0.4, nightGlow: '#785a32' });
      const canopyGlassMat = makeGlassMat('#8ebcb4', 0.38, 0.64);
      const atriumGlassMat = makeGlassMat('#4e7082', 0.34, 0.62);
      const concMat = styleMat('#c2beb4', '#d4d0c6', yBase, yFloor + 2);
      const soilMat = styleMat('#3c3329', '#4f4336', yFloor, yFloor + 0.6);
      const shrubMat = styleMat('#385732', '#4f7344', yFloor, yFloor + 1.8);
      const cortenMat = styleMat('#6e3d24', '#8e5132', yFloor, yFloor + 4.2);
      const gravelMat = styleMat('#9e9a92', '#b8b4ac', yFloor, yFloor + 0.3, { shadeScale: 0.45 });

      // 1a. Rear Main Academic Bar (exact OSM footprint: lx in [-23.0, +21.8], lz in [-34.5, +24.0])
      const mainW = 44.8, mainD = 58.5, mainH = yRoof - yBase;
      add(las, new THREE.BoxGeometry(mainW, mainH, mainD), sideWinMat, -0.6, (yBase + yRoof) / 2, -5.25);
      // Clean solid precast East facade cladding toward the SE corner (lz in [-34.5, +31.8], lx = +21.8)
      // Rear East wall has precast panels with vertical joints matching sv_lassonde_se.png
      add(las, new THREE.BoxGeometry(0.25, yRoof - yBase, 26.0), precastMat, 21.82, (yBase + yRoof) / 2, 18.8);
      // Roof slab + thin dark charcoal parapet cap around main bar
      add(las, new THREE.BoxGeometry(mainW + 0.2, 0.35, mainD + 0.2), roofMat, -0.6, yRoof - 0.15, -5.25);
      add(las, new THREE.BoxGeometry(mainW + 0.4, 0.45, 0.45), parapetMat, -0.6, yRoof + 0.18, -34.5);
      add(las, new THREE.BoxGeometry(0.45, 0.45, 70.9), parapetMat, 21.85, yRoof + 0.18, 0.9);
      add(las, new THREE.BoxGeometry(0.45, 0.45, 68.1), parapetMat, -22.9, yRoof + 0.18, -0.45);

      // 1b. West Connector Wing to Steacie (exact OSM protrusion: lx in [-37.5, -22.6], lz in [8.5, 17.6])
      const linkTop = yFloor + 8.6;
      add(las, new THREE.BoxGeometry(15.0, linkTop - yBase, 9.1), sideWinMat, -30.0, (yBase + linkTop) / 2, 13.05);
      add(las, new THREE.BoxGeometry(15.2, 0.38, 9.3), parapetMat, -30.0, linkTop + 0.15, 13.05);
      // Secondary small west step (lx in [-28.9, -22.6], lz in [8.5, 13.0])
      add(las, new THREE.BoxGeometry(6.3, linkTop - yBase, 4.5), precastMat, -25.75, (yBase + linkTop) / 2, 10.75);

      // 1c. Iconic East Wing Upper Volume (lx in [-2.2, +21.8], lz in [24.0, 36.25], y in [yGF, yRoof])
      const ewW = 24.0, ewD = 12.25, ewH = yRoof - yGF;
      const ewCx = 9.8, ewCz = 30.125;
      // Core upper volume clad in curtain wall on front/corner, precast on east
      add(las, new THREE.BoxGeometry(ewW, ewH, ewD), curtainMat, ewCx, yGF + ewH / 2, ewCz);
      // Solid precast east wall back half of East Wing (lz in [24.0, 31.7]) so louvers wrap cleanly on the front 4.6m
      add(las, new THREE.BoxGeometry(0.32, ewH + 0.1, 7.8), precastMat, 21.84, yGF + ewH / 2, 27.9);
      // Roof + dark parapet cap over East Wing
      add(las, new THREE.BoxGeometry(ewW + 0.2, 0.32, ewD + 0.2), roofMat, ewCx, yRoof - 0.14, ewCz);
      add(las, new THREE.BoxGeometry(ewW + 0.5, 0.42, 0.45), parapetMat, ewCx, yRoof + 0.16, 36.25);

      // 6 TIERS OF PROJECTING SILVER-ALUMINUM BRISE-SOLEIL LOUVERS (wrapping cleanly around SE corner!)
      const louverProj = 0.72;
      const louverStartY = yGF + 0.55;
      const louverStepY = (yRoof - 0.55 - louverStartY) / 5;
      for (let i = 0; i < 6; i++) {
        const ly = louverStartY + i * louverStepY;
        // Front south louver blade spanning full East Wing + corner wrap (lx in [-2.3, 21.8 + louverProj])
        const frontLen = ewW + louverProj + 0.15;
        const frontCx = -2.3 + frontLen / 2;
        add(las, new THREE.BoxGeometry(frontLen, 0.08, louverProj), louverMat, frontCx, ly, 36.25 + louverProj / 2);
        // Thin crisp nose edge bar for sunlit highlight
        add(las, new THREE.BoxGeometry(frontLen, 0.12, 0.06), silverMat, frontCx, ly, 36.25 + louverProj);
        // Wrapped East corner louver blade (lz in [31.7, 36.25 + louverProj], lx = 21.8 + louverProj/2)
        const wrapLen = 4.55 + louverProj;
        const wrapCz = 31.7 + wrapLen / 2;
        add(las, new THREE.BoxGeometry(louverProj, 0.08, wrapLen), louverMat, 21.8 + louverProj / 2, ly, wrapCz);
        add(las, new THREE.BoxGeometry(0.06, 0.12, wrapLen), silverMat, 21.8 + louverProj, ly, wrapCz);
      }
      // Vertical silver louver outrigger brackets along south facade & SE corner
      for (let lx = -2.2; lx <= 21.9; lx += 3.43) {
        add(las, new THREE.BoxGeometry(0.08, ewH - 0.4, louverProj * 0.9), silverMat, lx, yGF + ewH / 2, 36.25 + louverProj * 0.45);
      }
      // Corner vertical post + east end vertical fin of louver wrap
      add(las, new THREE.BoxGeometry(0.10, ewH - 0.4, 0.10), silverMat, 21.8 + louverProj, yGF + ewH / 2, 36.25 + louverProj);
      add(las, new THREE.BoxGeometry(louverProj * 0.9, ewH - 0.4, 0.08), silverMat, 21.8 + louverProj * 0.45, yGF + ewH / 2, 31.72);
      // Horizontal soffit fascia slab separating ground-floor raked glass from East Wing upper louvers
      add(las, new THREE.BoxGeometry(ewW + 0.6, 0.34, ewD + 0.7), silverMat, ewCx + 0.1, yGF, ewCz + 0.25);

      // 1d. Central Recessed Full-Height Blue-Glass Atrium Slot (lx in [-5.8, -2.2], lz = 33.2)
      add(las, new THREE.BoxGeometry(3.7, yRoof - yBase - 0.2, 9.6), curtainMat, -4.0, (yBase + yRoof - 0.2) / 2, 28.6);
      // Crisp silver vertical atrium mullions + recessed cornice
      for (const mx of [-5.6, -4.0, -2.4]) {
        add(las, new THREE.BoxGeometry(0.10, yRoof - yFloor - 0.2, 0.18), silverMat, mx, (yFloor + yRoof) / 2, 33.42);
      }
      add(las, new THREE.BoxGeometry(3.8, 0.35, 0.45), parapetMat, -4.0, yRoof - 0.05, 33.4);

      // 1e. West Wing Upper Volume (lx in [-22.6, -5.8], lz in [24.0, 33.6], y in [yGF, yRoof])
      const wwW = 16.8, wwD = 9.6, wwH = yRoof - yGF;
      const wwCx = -14.2, wwCz = 28.8;
      add(las, new THREE.BoxGeometry(wwW, wwH, wwD), precastMat, wwCx, yGF + wwH / 2, wwCz);
      // Far-west dark charcoal/bronze-brown panel accent (matching sv_lassonde_west_cw.png!)
      add(las, new THREE.BoxGeometry(0.30, wwH + 0.05, 13.5), darkPanelMat, -22.68, yGF + wwH / 2, 26.8);
      add(las, new THREE.BoxGeometry(wwW + 0.2, 0.30, wwD + 0.2), roofMat, wwCx, yRoof - 0.14, wwCz);
      add(las, new THREE.BoxGeometry(wwW + 0.4, 0.42, 0.45), parapetMat, wwCx, yRoof + 0.16, 33.6);

      // 1f. Recessed Ground Floor Lobby Core + Raked (Outward-Slanted) Glass Atrium Wall
      // Solid interior lobby backdrop recessed ~2.4m behind the raked glass
      add(las, new THREE.BoxGeometry(44.2, yGF - yBase, 11.2), lobbyBackMat, -0.4, (yBase + yGF) / 2, 29.2);
      // Concrete foundation plinth running along the base of the south storefront
      add(las, new THREE.BoxGeometry(45.2, yFloor - yBase + 0.25, 1.4), plinthMat, -0.3, (yBase + yFloor + 0.25) / 2, 35.6);

      // Raked (outward-slanted) double-height glass wall along Campus Walk (lx in [-22.4, +17.4])
      // Bottom at lz = 35.3, top at lz = 36.2 (slanted outward ~0.9m toward Campus Walk, tilt ~ -12 deg)
      const rakeH = yGF - yFloor;
      const rakeTilt = Math.atan2(0.85, rakeH);
      const rakeLen = Math.hypot(0.85, rakeH);
      const rakeMidY = yFloor + rakeH / 2;
      const rakeMidZ = 35.75;
      add(las, new THREE.PlaneGeometry(39.8, rakeLen), atriumGlassMat, -2.5, rakeMidY, rakeMidZ, -rakeTilt, 0, 0);
      // Angled silver aluminum mullions along the raked glass wall
      for (let lx = -22.4; lx <= 17.5; lx += 2.65) {
        add(las, new THREE.BoxGeometry(0.09, rakeLen, 0.14), silverMat, lx, rakeMidY, rakeMidZ, -rakeTilt, 0, 0);
      }
      // Horizontal transom bars on the raked glass
      add(las, new THREE.BoxGeometry(39.8, 0.08, 0.12), silverMat, -2.5, yFloor + 2.45, 35.85);
      add(las, new THREE.BoxGeometry(39.8, 0.10, 0.14), silverMat, -2.5, yFloor + 0.18, 35.35);

      // 1g. SE Corner 2-Storey Projecting Glass Vestibule & Double Entrance Doors (lx in [17.4, 22.5], lz in [32.4, 37.3])
      const vestW = 5.1, vestD = 4.9, vestH = yGF - yFloor + 0.2;
      const vestCx = 19.95, vestCz = 34.85;
      add(las, new THREE.BoxGeometry(vestW, yFloor - yBase + 0.08, vestD), plinthMat, vestCx, (yBase + yFloor + 0.08) / 2, vestCz);
      // Glass walls of SE vestibule
      add(las, new THREE.PlaneGeometry(vestW, vestH), atriumGlassMat, vestCx, yFloor + vestH / 2, 37.3);
      add(las, new THREE.PlaneGeometry(vestD, vestH), atriumGlassMat, 22.5, yFloor + vestH / 2, vestCz, 0, Math.PI / 2, 0);
      // Crisp silver corner & bay framing of SE vestibule
      for (const vx of [17.4, 19.1, 20.8, 22.5]) {
        add(las, new THREE.BoxGeometry(0.11, vestH, 0.12), silverMat, vx, yFloor + vestH / 2, 37.3);
      }
      for (const vz of [32.4, 34.85, 37.3]) {
        add(las, new THREE.BoxGeometry(0.12, vestH, 0.11), silverMat, 22.5, yFloor + vestH / 2, vz);
      }
      add(las, new THREE.BoxGeometry(vestW + 0.15, 0.24, vestD + 0.15), silverMat, vestCx, yFloor + vestH + 0.05, vestCz);

      // Double aluminum-framed glass entrance doors centered under the canopy (lx in [13.2, 17.2])
      for (const dx of [13.4, 15.2, 17.0]) {
        add(las, new THREE.BoxGeometry(0.11, 2.55, 0.16), silverMat, dx, yFloor + 1.28, 36.1);
      }
      add(las, new THREE.BoxGeometry(3.8, 0.12, 0.16), silverMat, 15.2, yFloor + 2.55, 36.1);
      add(las, new THREE.BoxGeometry(1.5, 0.05, 0.18), silverMat, 14.3, yFloor + 1.05, 36.15);
      add(las, new THREE.BoxGeometry(1.5, 0.05, 0.18), silverMat, 16.1, yFloor + 1.05, 36.15);

      // 1h. Full-Length Projecting Sea-Green Translucent Glass Canopy (lx in [-22.8, +22.6], lz in [35.9, 39.2])
      const canW = 45.4, canD = 3.25, canY = yFloor + 3.35, canCz = 37.55;
      add(las, new THREE.BoxGeometry(canW, 0.05, canD), canopyGlassMat, -0.1, canY, canCz);
      // Front & rear continuous silver aluminum canopy beams
      add(las, new THREE.BoxGeometry(canW + 0.1, 0.14, 0.12), silverMat, -0.1, canY, canCz + canD / 2);
      add(las, new THREE.BoxGeometry(canW + 0.1, 0.12, 0.12), silverMat, -0.1, canY, canCz - canD / 2);
      // Transverse silver canopy ribs + slender angled tie struts
      for (let lx = -22.6; lx <= 22.7; lx += 2.66) {
        add(las, new THREE.BoxGeometry(0.08, 0.11, canD), silverMat, lx, canY - 0.03, canCz);
        // Angled strut connecting top of canopy edge back to facade transom
        add(las, new THREE.CylinderGeometry(0.03, 0.03, 2.55, 6), silverMat, lx, canY + 0.55, canCz - 0.25, Math.PI / 2 - 0.42, 0, 0);
      }

      // 1i. Modest Set-Back Rooftop Mechanical Penthouse
      add(las, new THREE.BoxGeometry(18.0, 2.6, 14.0), precastMat, -1.0, yRoof + 1.3, -8.0);
      add(las, new THREE.BoxGeometry(18.3, 0.25, 14.3), parapetMat, -1.0, yRoof + 2.65, -8.0);

      // 1j. Campus Walk Plaza Details (Planters, Twin Bins, YorkU Wayfinding Pylons, Corten Sculpture)
      // Helper to build a YorkU red-and-white wayfinding pylon
      const addYorkPylon = (lx, lz, rotY = 0) => {
        const [wx, wz] = toWorld(lx, lz);
        const pyG = heightAt(wx, wz);
        const pg = new THREE.Group();
        pg.position.set(lx, pyG, lz);
        pg.rotation.y = rotY;
        const scv = document.createElement('canvas');
        scv.width = 256; scv.height = 160;
        const sct = scv.getContext('2d');
        sct.fillStyle = '#f2f2f0'; sct.fillRect(0, 0, 256, 160);
        sct.fillStyle = '#c8102e'; sct.fillRect(0, 0, 256, 54);
        sct.fillStyle = '#ffffff'; sct.font = 'bold 24px sans-serif'; sct.textAlign = 'left';
        sct.fillText('YORK U', 16, 36);
        sct.fillStyle = '#22262a'; sct.font = 'bold 20px sans-serif';
        sct.fillText('Lassonde Building', 16, 94);
        sct.fillStyle = '#555b62'; sct.font = '16px sans-serif';
        sct.fillText('LAS · Campus Walk', 16, 126);
        const signMat = texMat(scv, { shade: 0.55 });
        add(pg, new THREE.CylinderGeometry(0.045, 0.045, 2.35, 8), silverMat, -0.52, 1.18, 0);
        add(pg, new THREE.CylinderGeometry(0.045, 0.045, 2.35, 8), silverMat, 0.52, 1.18, 0);
        add(pg, new THREE.BoxGeometry(1.18, 0.78, 0.07), silverMat, 0, 1.85, 0);
        add(pg, new THREE.PlaneGeometry(1.14, 0.74), signMat, 0, 1.85, 0.04);
        add(pg, new THREE.PlaneGeometry(1.14, 0.74), signMat, 0, 1.85, -0.04, 0, Math.PI, 0);
        las.add(pg);
      };
      addYorkPylon(19.6, 39.2, 0.05);
      addYorkPylon(4.5, 43.2, -0.05);

      // Rectangular concrete-curbed planter beds + twin cylindrical concrete waste bins along Campus Walk
      for (const [px, pz, pw, pd] of [[6.8, 41.2, 5.2, 2.2], [-10.5, 40.6, 5.4, 2.2]]) {
        const [wx, wz] = toWorld(px, pz);
        const pG = heightAt(wx, wz);
        add(las, new THREE.BoxGeometry(pw, 0.65, pd), concMat, px, pG + 0.18, pz);
        add(las, new THREE.BoxGeometry(pw - 0.35, 0.12, pd - 0.35), soilMat, px, pG + 0.50, pz);
        for (let sx = -pw * 0.32; sx <= pw * 0.33; sx += pw * 0.32) {
          add(las, new THREE.DodecahedronGeometry(0.62, 1), shrubMat, px + sx, pG + 0.78, pz, 0, sx, 0, 1.1, 0.72, 1.0);
        }
        // Twin cylindrical concrete waste bins next to planter
        add(las, new THREE.CylinderGeometry(0.32, 0.34, 0.92, 12), concMat, px + pw / 2 + 0.55, pG + 0.42, pz + 0.1);
        add(las, new THREE.CylinderGeometry(0.32, 0.34, 0.92, 12), concMat, px + pw / 2 + 1.28, pG + 0.42, pz + 0.1);
      }

      // Iconic SE Plaza Corten-Steel Abstract Sculpture on circular river-stone gravel bed (sv_lassonde_se.png)
      {
        const scX = 29.8, scZ = 44.5;
        const [wx, wz] = toWorld(scX, scZ);
        const scG = heightAt(wx, wz);
        const scGrp = new THREE.Group();
        scGrp.position.set(scX, scG, scZ);
        // Circular river-stone gravel bed
        add(scGrp, new THREE.CylinderGeometry(3.4, 3.6, 0.18, 20), gravelMat, 0, 0.04, 0);
        // Interlocking rusted Corten-steel tilted plates and beams
        add(scGrp, new THREE.BoxGeometry(1.55, 2.6, 0.14), cortenMat, -0.75, 1.15, 0.35, 0.22, 0.42, -0.35);
        add(scGrp, new THREE.BoxGeometry(0.38, 3.3, 0.14), cortenMat, 0.35, 1.55, -0.15, -0.10, -0.25, 0.18);
        add(scGrp, new THREE.BoxGeometry(0.34, 3.1, 0.14), cortenMat, 0.95, 1.40, 0.20, 0.14, 0.30, -0.45);
        add(scGrp, new THREE.BoxGeometry(0.32, 2.7, 0.14), cortenMat, 0.15, 1.35, 0.10, -0.18, 0.65, 0.52);
        las.add(scGrp);
      }

      root.add(las);
    }

    // =========================================================================
    // 2. BERGERON CENTRE FOR ENGINEERING EXCELLENCE (BRG — w239605501)
    //    Iconic ZAS Architects (2015) "Cloud" building:
    //    - Smooth rounded ovoid upper volume (levels 2–5, ~18.6 m) following exact
    //      21-vertex OSM footprint, with sweeping upward-curved underside over the
    //      NE Arboretum Lane entrance.
    //    - High-res seamless tessellated triangular facade: brushed silver / white
    //      aluminum composite panels with dark triangular seam lines + irregular
    //      angular clusters of dark reflective blue-grey triangular glazing.
    //    - Recessed dark-charcoal-framed ground floor, warm bronze-wood soffit,
    //      and slanted architectural concrete V-piers supporting the cantilever.
    //    - Rooftop curved white/silver mechanical penthouse drum (~22.8 m).
    //    - SE berm concrete staircase with white railings, concrete retaining
    //      planters, dark angled monolith benches, and brushed-steel "The Ring".
    // =========================================================================
    {
      const BX = -374.6, BZ = 140.6;
      // Exact 21 OSM vertices relative to centroid (ordered CCW in XZ plane)
      const OSM_PTS = [
        [9.0, -34.4], [-1.9, -32.7], [-24.5, -26.3], [-29.1, -23.8], [-31.4, -20.8],
        [-31.0, -5.1], [-26.4, 13.3], [-23.1, 20.1], [-19.3, 24.4], [-14.6, 26.8],
        [-4.5, 28.7], [7.5, 29.1], [20.3, 26.3], [22.5, 24.4], [23.9, 21.4],
        [24.8, 15.1], [24.7, 3.3], [23.4, -8.9], [20.7, -18.2], [15.9, -29.8],
        [13.1, -33.0],
      ];

      // Sample terrain across Bergeron footprint
      let minG = Infinity, maxG = -Infinity, avgG = 0;
      for (const [dx, dz] of OSM_PTS) {
        const h = heightAt(BX + dx, BZ + dz);
        if (h < minG) minG = h;
        if (h > maxG) maxG = h;
        avgG += h;
      }
      const yGround = avgG / OSM_PTS.length;
      const yBase = minG - 3.0;
      const yTop = yGround + 18.6; // LiDAR h_eave = 17.65 m, h_median = 19.73 m

      const brg = new THREE.Group();
      brg.name = 'bergeron-centre';
      brg.position.set(BX, 0, BZ);

      // Build smooth closed perimeter spline (96 uniform segments) from exact OSM vertices
      const curve = new THREE.CatmullRomCurve3(
        OSM_PTS.map(([dx, dz]) => new THREE.Vector3(dx, 0, dz)),
        true,
        'centripetal',
        0.5
      );
      const NSEG = 96;
      const ring = [];
      let perim = 0;
      for (let i = 0; i < NSEG; i++) {
        const p = curve.getPointAt(i / NSEG);
        ring.push({ x: p.x, z: p.z, ang: Math.atan2(p.z, p.x), s: perim });
        if (i > 0) perim += Math.hypot(p.x - ring[i - 1].x, p.z - ring[i - 1].z);
      }
      perim += Math.hypot(ring[0].x - ring[NSEG - 1].x, ring[0].z - ring[NSEG - 1].z);

      // Sweeping lower hem height of the cloud: curves gracefully upward over NE Arboretum entrance (ang ~ -45 deg)
      const angleDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
      const cloudBotY = (ang) => {
        const dNE = Math.abs(angleDiff(ang, -0.78)); // NE entrance sweep (~ -45 deg)
        const liftNE = Math.exp(-Math.pow(dNE / 0.58, 2)) * 3.55;
        const dSE = Math.abs(angleDiff(ang, 0.72));  // subtle secondary undulation on SE berm side
        const liftSE = Math.exp(-Math.pow(dSE / 0.45, 2)) * 1.15;
        return yGround + 3.95 + liftNE + liftSE;
      };

      // Procedural 2048x512 seamless tessellated triangular cloud facade texture + night-glow mask
      const triC = document.createElement('canvas');
      triC.width = 2048; triC.height = 512;
      const tc = triC.getContext('2d');
      const triGlowC = document.createElement('canvas');
      triGlowC.width = 512; triGlowC.height = 128;
      const tgc = triGlowC.getContext('2d');
      tgc.fillStyle = '#000000'; tgc.fillRect(0, 0, 512, 128);

      const COLS = 84, ROWS = 13;
      const cellW = triC.width / COLS, cellH = triC.height / ROWS;
      const rngT = mulberry32(239605501);

      // Periodic jittered vertex lattice (col 0 === col COLS for zero seam!)
      const grid = [];
      for (let r = 0; r <= ROWS; r++) {
        const row = [];
        for (let c = 0; c < COLS; c++) {
          const jx = (rngT() - 0.5) * 0.62 * cellW;
          const jy = (r === 0 || r === ROWS) ? 0 : (rngT() - 0.5) * 0.62 * cellH;
          row.push([c * cellW + jx, r * cellH + jy]);
        }
        grid.push(row);
      }

      // Organic sinuous cluster field so glass triangles form iconic jagged diagonal/vertical ribbons
      const glassField = (u, v) => {
        const a1 = Math.sin(u * Math.PI * 2 * 7 + Math.sin(v * Math.PI * 3) * 1.6);
        const a2 = Math.cos(u * Math.PI * 2 * 13 - v * Math.PI * 5 + 1.2);
        const a3 = Math.sin(u * Math.PI * 2 * 21 + v * Math.PI * 7);
        return a1 * 0.48 + a2 * 0.34 + a3 * 0.18;
      };

      const drawTri = (p0, p1, p2, wrapOffset = 0) => {
        const cx = ((p0[0] + p1[0] + p2[0]) / 3 + wrapOffset) / triC.width;
        const cy = (p0[1] + p1[1] + p2[1]) / 3 / triC.height;
        const f = glassField(cx, cy) + (rngT() - 0.5) * 0.28;
        // Keep very top & bottom rim slightly more metallic like real Bergeron
        const edgeBias = (cy < 0.08 || cy > 0.92) ? -0.25 : 0;
        const isGlass = (f + edgeBias) > 0.30;

        tc.beginPath();
        tc.moveTo(p0[0] + wrapOffset, p0[1]);
        tc.lineTo(p1[0] + wrapOffset, p1[1]);
        tc.lineTo(p2[0] + wrapOffset, p2[1]);
        tc.closePath();

        if (isGlass) {
          // Dark reflective blue-grey glass triangle with subtle sky/horizon gradient
          const minY = Math.min(p0[1], p1[1], p2[1]);
          const maxY = Math.max(p0[1], p1[1], p2[1]);
          const g = tc.createLinearGradient(0, minY, 0, maxY);
          const vTone = rngT();
          if (vTone < 0.35) {
            g.addColorStop(0, '#2e4f73'); g.addColorStop(1, '#1a2f46');
          } else if (vTone < 0.7) {
            g.addColorStop(0, '#233c58'); g.addColorStop(1, '#152538');
          } else {
            g.addColorStop(0, '#3c6187'); g.addColorStop(1, '#213750');
          }
          tc.fillStyle = g;
          tc.fill();
          // Subtle night interior glow on ~45% of glass triangles
          if (rngT() < 0.45) {
            tgc.beginPath();
            tgc.moveTo((p0[0] + wrapOffset) * 0.25, p0[1] * 0.25);
            tgc.lineTo((p1[0] + wrapOffset) * 0.25, p1[1] * 0.25);
            tgc.lineTo((p2[0] + wrapOffset) * 0.25, p2[1] * 0.25);
            tgc.closePath();
            tgc.fillStyle = rngT() < 0.75 ? '#c49452' : '#9eb3c4';
            tgc.fill();
          }
        } else {
          // Brushed silver / matte white-silver aluminum composite panel (varied by facet angle)
          const pal = ['#e6ebf0', '#dce2e8', '#cfd7df', '#eef2f5', '#c2ccd6', '#d5dde4', '#dfe4e8'];
          tc.fillStyle = pal[Math.floor(rngT() * pal.length)];
          tc.fill();
        }
        // Crisp dark-grey triangular panel seam
        tc.strokeStyle = '#3f474f';
        tc.lineWidth = 1.6;
        tc.lineJoin = 'round';
        tc.stroke();
      };

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cNext = (c + 1) % COLS;
          const p00 = grid[r][c];
          const p10 = [grid[r][cNext][0] + (cNext === 0 ? triC.width : 0), grid[r][cNext][1]];
          const p01 = grid[r + 1][c];
          const p11 = [grid[r + 1][cNext][0] + (cNext === 0 ? triC.width : 0), grid[r + 1][cNext][1]];
          const flip = rngT() < 0.5;
          for (const off of (c === COLS - 1 ? [0, -triC.width] : c === 0 ? [0, triC.width] : [0])) {
            if (flip) {
              drawTri(p00, p10, p11, off);
              drawTri(p00, p11, p01, off);
            } else {
              drawTri(p00, p10, p01, off);
              drawTri(p10, p11, p01, off);
            }
          }
        }
      }

      const cloudMat = texMat(triC, {
        wrapS: THREE.RepeatWrapping,
        wrapT: THREE.ClampToEdgeWrapping,
        shade: 0.80,
        nightMul: 0.34,
        glowCanvas: triGlowC,
        glowStrength: 0.62,
      });

      // Helper to loft a closed smooth wall ring with per-vertex y0(i), y1(i)
      const buildRingWall = (ptsArr, y0Fn, y1Fn, mat, flipWinding = false) => {
        const n = ptsArr.length;
        const pos = [], uvs = [], idx = [];
        for (let i = 0; i <= n; i++) {
          const p = ptsArr[i % n];
          const u = i / n;
          const yb = y0Fn(p, i % n), yt = y1Fn(p, i % n);
          pos.push(p.x, yb, p.z); uvs.push(u, 0);
          pos.push(p.x, yt, p.z); uvs.push(u, 1);
        }
        for (let i = 0; i < n; i++) {
          const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
          if (!flipWinding) {
            idx.push(a, c, b, b, c, d);
          } else {
            idx.push(a, b, c, b, d, c);
          }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        return new THREE.Mesh(geo, mat);
      };

      // Check winding of ring in XZ plane (ensure outward normals!)
      let ringArea = 0;
      for (let i = 0; i < NSEG; i++) {
        const a = ring[i], b = ring[(i + 1) % NSEG];
        ringArea += a.x * b.z - b.x * a.z;
      }
      // If ringArea > 0, (a -> b) is CW looking from +Y, so cross(a->c, a->b) points inward; flip if needed
      const flipOut = ringArea > 0;

      // 2a. Outer Tessellated Triangular "Cloud" Shell
      const cloudMesh = buildRingWall(ring, p => cloudBotY(p.ang), () => yTop, cloudMat, flipOut);
      brg.add(cloudMesh);

      // 2b. Recessed Ground-Floor Dark-Charcoal Curtain Wall (inset ~4.0m, deeper ~6.2m at NE entrance!)
      const innerRing = ring.map(p => {
        const dNE = Math.abs(angleDiff(p.ang, -0.78));
        const inset = 3.8 + Math.exp(-Math.pow(dNE / 0.55, 2)) * 2.6;
        const r = Math.hypot(p.x, p.z);
        const s = Math.max(0.55, (r - inset) / r);
        return { x: p.x * s, z: p.z * s, ang: p.ang };
      });

      // Procedural dark-charcoal-framed ground-floor curtain wall texture
      const gfC = document.createElement('canvas');
      gfC.width = 1024; gfC.height = 256;
      const gfc = gfC.getContext('2d');
      const gfGlowC = document.createElement('canvas');
      gfGlowC.width = 256; gfGlowC.height = 64;
      const gfg = gfGlowC.getContext('2d');
      gfg.fillStyle = '#000000'; gfg.fillRect(0, 0, 256, 64);

      gfc.fillStyle = '#1b2430'; gfc.fillRect(0, 0, 1024, 256);
      const rngG = mulberry32(239605509);
      const gfCols = 48;
      for (let i = 0; i < gfCols; i++) {
        const x0 = i * (1024 / gfCols), w = 1024 / gfCols;
        // Upper dark mezzanine band + lower tall lobby glass
        gfc.fillStyle = '#253547';
        gfc.fillRect(x0 + 2, 16, w - 4, 86);
        gfc.fillStyle = '#1f2e3e';
        gfc.fillRect(x0 + 2, 114, w - 4, 134);
        if (rngG() < 0.55) {
          gfg.fillStyle = '#b88a4a';
          gfg.fillRect(x0 * 0.25 + 1, 29, w * 0.25 - 2, 30);
        }
        // Dark charcoal mullions
        gfc.fillStyle = '#14181e';
        gfc.fillRect(x0, 0, 3, 256);
      }
      gfc.fillStyle = '#14181e';
      gfc.fillRect(0, 102, 1024, 12);

      const gfMat = texMat(gfC, {
        wrapS: THREE.RepeatWrapping,
        wrapT: THREE.ClampToEdgeWrapping,
        shade: 0.65,
        glowCanvas: gfGlowC,
        glowStrength: 0.65,
      });
      const gfMesh = buildRingWall(innerRing, () => yBase, p => cloudBotY(p.ang) + 0.6, gfMat, flipOut);
      brg.add(gfMesh);

      // 2c. Warm Dark-Bronze/Wood Cantilever Soffit connecting outer cloud hem to inner ground-floor wall
      const soffitMat = styleMat('#3d2f25', '#544235', yGround + 3, yGround + 8, { side: THREE.DoubleSide, shadeScale: 0.45 });
      {
        const pos = [], idx = [];
        for (let i = 0; i <= NSEG; i++) {
          const po = ring[i % NSEG], pi = innerRing[i % NSEG];
          const yHem = cloudBotY(po.ang);
          pos.push(po.x, yHem, po.z);
          pos.push(pi.x, yHem + 0.15, pi.z);
        }
        for (let i = 0; i < NSEG; i++) {
          const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
          idx.push(a, b, c, b, d, c);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        brg.add(new THREE.Mesh(geo, soffitMat));
      }

      // Crisp dark-charcoal lower hem trim lip + silver parapet coping ring
      const hemMat = styleMat('#22272e', '#353c45', yGround + 3, yTop + 1);
      const copeMat = styleMat('#c2cad2', '#e4e9ee', yTop - 0.5, yTop + 1);
      brg.add(buildRingWall(ring, p => cloudBotY(p.ang) - 0.12, p => cloudBotY(p.ang) + 0.18, hemMat, flipOut));
      brg.add(buildRingWall(ring, () => yTop - 0.08, () => yTop + 0.34, copeMat, flipOut));

      // Flat roof slab capping the ovoid cloud
      const roofShape = new THREE.Shape(ring.map(p => new THREE.Vector2(p.x, -p.z)));
      const roofGeo = new THREE.ShapeGeometry(roofShape);
      roofGeo.rotateX(-Math.PI / 2);
      const brgRoofMat = styleMat('#7a7e84', '#92969c', yTop - 0.2, yTop + 0.5, { shadeScale: 0.45 });
      add(brg, roofGeo, brgRoofMat, 0, yTop - 0.04, 0);

      // 2d. Rooftop Curved White/Silver Cylindrical/Ovoid Mechanical Penthouse Drum (sv_bergeron_se_wide.png)
      const drumMat = styleMat('#d4dae0', '#eef2f6', yTop, yTop + 4.4);
      const drumCapMat = styleMat('#b8c0c8', '#d4dce4', yTop + 3.8, yTop + 4.5);
      add(brg, new THREE.CylinderGeometry(11.5, 11.8, 4.1, 32), drumMat, -2.5, yTop + 2.0, 2.0, 0, 0, 0, 1.35, 1.0, 1.0);
      add(brg, new THREE.CylinderGeometry(11.7, 11.7, 0.28, 32), drumCapMat, -2.5, yTop + 4.1, 2.0, 0, 0, 0, 1.35, 1.0, 1.0);
      // Subtle dark louver ribbon around rooftop drum
      add(brg, new THREE.CylinderGeometry(11.62, 11.68, 0.85, 32, 1, true), hemMat, -2.5, yTop + 2.6, 2.0, 0, 0, 0, 1.35, 1.0, 1.0);

      // 2e. Slanted Architectural Concrete V-Piers / Battered Columns under NE Entrance Cantilever (sv_bergeron_arboretum.png)
      const pierMat = styleMat('#8b8d8a', '#a8aaa6', yBase, yGround + 8.5);
      const pierAngles = [-1.10, -0.88, -0.68, -0.45, -0.22];
      for (let i = 0; i < pierAngles.length; i++) {
        const targetAng = pierAngles[i];
        // Find nearest ring point
        let best = ring[0], bestD = Infinity;
        for (const p of ring) {
          const d = Math.abs(angleDiff(p.ang, targetAng));
          if (d < bestD) { bestD = d; best = p; }
        }
        const r = Math.hypot(best.x, best.z);
        const ux = best.x / r, uz = best.z / r;
        const px = best.x - ux * 2.2, pz = best.z - uz * 2.2;
        const pyTop = cloudBotY(best.ang) + 0.35;
        const pH = pyTop - yBase;
        const pier = new THREE.Mesh(new THREE.BoxGeometry(1.05, pH, 1.45), pierMat);
        pier.position.set(px, (yBase + pyTop) / 2, pz);
        pier.rotation.y = Math.atan2(ux, uz);
        // Slanted/battered V-pier lean (alternating inward/outward batter matching sv_bergeron_arboretum.png)
        pier.rotation.z = (i % 2 === 0 ? 0.14 : -0.14);
        pier.rotation.x = 0.08;
        brg.add(pier);
      }

      // 2f. SE Landscaped Berm Wide Concrete Staircase with White Metal Railings (sv_bergeron_se_wide.png)
      {
        const stairAng = 0.82; // SE side facing Scott Library / walkway
        const sx = Math.cos(stairAng) * 32.5, sz = Math.sin(stairAng) * 32.5;
        const stairG = new THREE.Group();
        stairG.position.set(sx, 0, sz);
        stairG.rotation.y = Math.atan2(Math.cos(stairAng), Math.sin(stairAng));
        const stConc = styleMat('#c4c2ba', '#dad8d0', yBase, yGround + 3);
        const railMat = styleMat('#dce2e6', '#f2f5f7', yBase, yGround + 4);
        const topH = heightAt(BX + sx, BZ + sz);
        const botH = heightAt(BX + Math.cos(stairAng) * 43.0, BZ + Math.sin(stairAng) * 43.0);
        const steps = 16, stW = 5.4, run = 9.5;
        for (let i = 0; i < steps; i++) {
          const t = i / (steps - 1);
          const lz = t * run;
          const wx = BX + sx + Math.cos(stairAng) * lz;
          const wz = BZ + sz + Math.sin(stairAng) * lz;
          const sy = Math.max(topH * (1 - t) + botH * t, heightAt(wx, wz) + 0.16);
          add(stairG, new THREE.BoxGeometry(stW, Math.max(0.7, sy - yBase), run / steps + 0.22), stConc, 0, (yBase + sy) / 2, lz);
        }
        // Concrete cheek walls + white metal handrails
        const midY = (topH + botH) / 2;
        const slope = Math.atan2(topH - botH, run);
        const diagLen = Math.hypot(run, topH - botH);
        for (const sideX of [-stW / 2 - 0.18, stW / 2 + 0.18]) {
          add(stairG, new THREE.BoxGeometry(0.32, 0.75, diagLen), stConc, sideX, midY + 0.25, run / 2, slope, 0, 0);
          add(stairG, new THREE.BoxGeometry(0.07, 0.07, diagLen), railMat, sideX, midY + 1.05, run / 2, slope, 0, 0);
          for (let p = 0; p <= 4; p++) {
            const pt = p / 4;
            const py = topH * (1 - pt) + botH * pt;
            add(stairG, new THREE.CylinderGeometry(0.03, 0.03, 0.95, 6), railMat, sideX, py + 0.55, pt * run);
          }
        }
        brg.add(stairG);
      }

      // 2g. Pale Grey Concrete Retaining Planters, Dark Charcoal Monolith Benches & "The Ring" Sculpture (NE Entrance)
      {
        const plConc = styleMat('#c6c4bc', '#dad8d0', yBase, yGround + 3);
        const benchMat = styleMat('#1e2226', '#2e343a', yBase, yGround + 2);
        const ringSteelMat = styleMat('#b4bcc4', '#dfe5eb', yBase, yGround + 5);

        // Low concrete retaining planter wall flanking NE entrance (sv_bergeron_arboretum.png)
        const p1x = 24.5, p1z = -24.0;
        const p1y = heightAt(BX + p1x, BZ + p1z);
        add(brg, new THREE.BoxGeometry(7.2, 1.35, 3.4), plConc, p1x, p1y + 0.45, p1z, 0, -0.78, 0);
        add(brg, new THREE.BoxGeometry(6.8, 0.14, 3.0), benchMat, p1x, p1y + 1.15, p1z, 0, -0.78, 0);

        // Dark charcoal angled monolith benches along NE and SE plaza approaches
        for (const [bx, bz, bry] of [[29.0, -17.5, -0.65], [31.5, -9.5, -0.25], [34.0, 22.0, 0.75]]) {
          const by = heightAt(BX + bx, BZ + bz);
          add(brg, new THREE.BoxGeometry(3.2, 0.52, 0.88), benchMat, bx, by + 0.24, bz, 0.12, bry, 0);
        }

        // Custom brushed-steel faceted "The Ring" Möbius/signage sculpture near NE Arboretum entrance
        const rx = 28.5, rz = -21.5;
        const ry = heightAt(BX + rx, BZ + rz);
        const ringGrp = new THREE.Group();
        ringGrp.position.set(rx, ry, rz);
        ringGrp.rotation.y = -0.62;
        // Concrete plinth base
        add(ringGrp, new THREE.CylinderGeometry(1.45, 1.60, 0.35, 16), plConc, 0, 0.15, 0);
        // Faceted brushed-steel torus sculpture ("The Ring")
        add(ringGrp, new THREE.TorusGeometry(1.15, 0.24, 6, 14), ringSteelMat, 0, 1.55, 0, 0.18, 0.35, 0);
        brg.add(ringGrp);
      }

      root.add(brg);
    }

    scene.add(root);
    return { solids: [root] };
  },
};
