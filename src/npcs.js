// Ambient client-side York students: 18 silent, nametag-free pedestrians strolling real Keele Campus paths.
// 100% local (zero server/Cloudflare quota cost, never counted in the online total, never targetable in Tag)
// and automatically thins out as real online players join so the campus feels alive without ever feeling fake.
import { remoteStudent } from './player.js';

const LOOKS = [
  'mh2a1f19c8102e', 'fh1b1411c8102e', 'mh14111022334b', 'fh3d281b2d3138',
  'mt1f1814d8d2c6', 'ft2a1d146e1b2c', 'mh0f0e0e2d5a3d', 'fh5a3d241f2a38',
  'mt322419c8102e', 'ft1813103b4d63', 'mh241b164a5568', 'fh0e0d0ec8102e',
  'mt4a34232c3e50', 'ft2218148c3b4a', 'mh1a15129c7a54', 'fh3826192e4038',
  'mh0d0c0c374151', 'ft1d1612c8102e',
];

// Real Keele Campus pedestrian loops [x, z] — all verified clear of buildings & raised planters
const ROUTES = [
  // 1. Vari Hall forecourt & York Blvd north-south stroll
  [[-108, 26], [-103, 35], [-100, 44], [-107, 49], [-112, 38], [-110, 29]],
  // 2. Vari Hall <-> Harry W. Arthurs Common crosswalk loop
  [[-113, 38], [-101, 35], [-86, 31], [-72, 26], [-72, 36], [-88, 37], [-103, 40]],
  // 3. Campus Walk south lane (Steacie -> Curtis -> Lassonde -> Ross)
  [[-365, 19], [-330, 12], [-294, 4], [-264, -2], [-234, -12], [-212, -23], [-238, -24], [-276, -12], [-312, -1], [-348, 9]],
  // 4. Campus Walk north lane (reverse direction past Steacie / Curtis / Lassonde)
  [[-214, -25], [-242, -17], [-278, -8], [-314, 1], [-350, 11], [-380, 16], [-346, 17], [-306, 6], [-266, -1], [-232, -14]],
  // 5. BSB <-> First Student Centre indoor corridor walk-through
  [[-134, -46], [-129, -32], [-124, -18], [-117, -14], [-125, -20], [-131, -38]],
  // 6. Vari Hall north wing <-> First Student Centre east sidewalk stroll
  [[-106, 18], [-110, 4], [-112, -12], [-104, -20], [-108, -6], [-104, 10]],
  // 7. William Small "Tims Café" <-> Chemistry-Petrie Atrium
  [[-474, 41], [-456, 35], [-438, 28], [-426, 22], [-434, 24], [-454, 32], [-472, 39]],
  // 8. Harry W. Arthurs Common pond loop
  [[-66, 22], [-50, 14], [-34, 20], [-30, 42], [-48, 52], [-64, 42]],
  // 9. Ross North Podium apron <-> Curtis / Lassonde
  [[-222, -26], [-206, -24], [-192, -28], [-204, -32], [-224, -30]],
];

const TARGET_CROWD = 18;
const SHOW_RANGE = 175, POSE_FULL = 75;

export function ambientStudents(stanford, triton) {
  const { scene, camera } = triton;
  const heightAt = stanford.heightAt;
  const npcs = [];

  // Friendly stationary hotdog stand vendor serving right behind the York Blvd cart (-101.97, -19.63)
  const vx = -101.55, vz = -20.55, vy = heightAt(vx, vz);
  const vendor = remoteStudent(scene, 777, 'mt1a1512e8e6e0'); // crisp white vendor shirt
  vendor.mesh.visible = true;

  for (let i = 0; i < TARGET_CROWD; i++) {
    const route = ROUTES[i % ROUTES.length];
    const dir = (i % 2 === 0) ? 1 : -1;
    const idx = Math.floor((i * 3) % route.length);
    const nextIdx = (idx + dir + route.length) % route.length;
    const p0 = route[idx], p1 = route[nextIdx];
    const frac = ((i * 0.37) % 0.85) + 0.05;
    const x = p0[0] + (p1[0] - p0[0]) * frac;
    const z = p0[1] + (p1[1] - p0[1]) * frac;
    const yaw = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]);
    const rig = remoteStudent(scene, 500 + i * 17, LOOKS[i % LOOKS.length]);
    rig.mesh.visible = false;
    npcs.push({
      rig, route, dir, target: nextIdx,
      x, y: heightAt(x, z), z, yaw,
      walkSpeed: 1.38 + (i % 5) * 0.11,
      speed: 0,
      pause: (i % 4 === 0) ? 1.5 + (i % 3) : 0,
      tick: i & 1,
    });
  }

  let frame = 0;
  triton.onFrame((dt, t) => {
    if (!dt || dt > 0.25) return;
    frame++;
    const realOthers = triton.net?.others?.size ?? 0;
    const activeBudget = Math.max(0, TARGET_CROWD - realOthers);
    const cx = camera.position.x, cz = camera.position.z;

    // Keep hotdog vendor gently idling behind the York Blvd cart
    const dv = Math.hypot(vx - cx, vz - cz);
    vendor.mesh.visible = dv < SHOW_RANGE;
    if (vendor.mesh.visible) vendor.update(dt, t, vx, vy, vz, 0.307, 0, 0, 0);

    for (let i = 0; i < npcs.length; i++) {
      const n = npcs[i];
      if (i >= activeBudget) { n.rig.mesh.visible = false; continue; }

      // Advance along campus loop (even when out of view, cheap 2D math keeps positions fresh)
      if (n.pause > 0) {
        n.pause -= dt;
        n.speed = Math.max(0, n.speed - dt * 5);
      } else {
        const goal = n.route[n.target];
        const dx = goal[0] - n.x, dz = goal[1] - n.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.7) {
          n.target = (n.target + n.dir + n.route.length) % n.route.length;
          if (((i + n.target) % 5) === 0) n.pause = 2.0 + ((i * 1.3 + n.target) % 3.5);
        } else {
          n.speed = Math.min(n.walkSpeed, n.speed + dt * 4);
          const step = Math.min(dist, n.speed * dt);
          n.x += (dx / dist) * step;
          n.z += (dz / dist) * step;
          const wantYaw = Math.atan2(dx, dz);
          let diff = ((wantYaw - n.yaw + Math.PI) % (Math.PI * 2)) - Math.PI;
          if (diff < -Math.PI) diff += Math.PI * 2;
          n.yaw += diff * Math.min(1, dt * 6);
        }
      }

      const dCam = Math.hypot(n.x - cx, n.z - cz);
      const vis = dCam < SHOW_RANGE;
      n.rig.mesh.visible = vis;
      if (!vis) continue;
      if (dCam > POSE_FULL && ((frame + n.tick) & 1)) continue;

      n.y = heightAt(n.x, n.z);
      n.rig.update(dt, t, n.x, n.y, n.z, n.yaw, n.speed, 0, 0);
    }
  });
}
