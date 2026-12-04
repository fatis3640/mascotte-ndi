/* The museum's collection of procedural 3D models. Nothing is downloaded:
   every object is built from geometry on demand.
   M.models.build(key, { color, imagined }) -> THREE.Group with userData.update(time) */
window.MUSEUM = window.MUSEUM || {};
(function (M) {
  let T = null; /* set by the public builders: the library arrives after the first paint */
  const { mat, halo, particles, seeded } = M.three;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const INK = 0x16436b;
  const SKY = 0x38bdf8;
  const LIGHT = 0x7dd3fc;

  function add(parent, geometry, material, pos = [0, 0, 0], rot = [0, 0, 0], scale) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    if (scale) mesh.scale.set(...(Array.isArray(scale) ? scale : [scale, scale, scale]));
    parent.add(mesh);
    return mesh;
  }
  const group = (parent, pos = [0, 0, 0], rot = [0, 0, 0]) => {
    const g = new T.Group();
    g.position.set(...pos);
    g.rotation.set(...rot);
    parent.add(g);
    return g;
  };
  const sphere = (r, d = 28) => new T.SphereGeometry(r, d, Math.round(d * 0.75));
  const cyl = (a, b, h, s = 24) => new T.CylinderGeometry(a, b, h, s);
  const box = (x, y, z) => new T.BoxGeometry(x, y, z);
  const torus = (r, t, s = 80) => new T.TorusGeometry(r, t, 12, s);
  const curve = (points, closed) => new T.CatmullRomCurve3(points, closed);
  const tube = (points, r, closed = false, seg = 90) => new T.TubeGeometry(curve(points, closed), seg, r, 10, closed);
  function line(parent, points, color, opacity = 0.7) {
    const l = new T.Line(new T.BufferGeometry().setFromPoints(points), mat.line(color, opacity));
    parent.add(l);
    return l;
  }
  function roundedShape(w, h, r) {
    const s = new T.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function slab(w, h, d, r) {
    const bevel = Math.min(d * 0.3, 0.04);
    const g = new T.ExtrudeGeometry(roundedShape(w, h, r), { depth: d, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 10 });
    g.translate(0, 0, -d / 2);
    return g;
  }
  const lathe = (profile, seg = 48) => new T.LatheGeometry(profile.map(([x, y]) => new T.Vector2(x, y)), seg);

  function figure(parent, x, z, s, material) {
    const g = group(parent, [x, 0, z]);
    add(g, lathe([[0, 0], [0.2, 0], [0.19, 0.28], [0.12, 0.48], [0, 0.52]]), material);
    add(g, sphere(0.14, 20), material, [0, 0.68, 0]);
    g.scale.setScalar(s);
    return g;
  }

  function dottedGlobe(radius, opts = {}) {
    T = window.THREE;
    const g = new T.Group();
    const data = M.globePoints || [];
    const land = [];
    const region = [];
    for (let i = 0; i < data.length; i += 3) {
      const lat = (data[i] * Math.PI) / 180;
      const lon = (data[i + 1] * Math.PI) / 180;
      const v = [radius * Math.cos(lat) * Math.sin(lon), radius * Math.sin(lat), radius * Math.cos(lat) * Math.cos(lon)];
      (data[i + 2] ? region : land).push(...v);
    }
    const cloud = (arr, color, size) => {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(arr, 3));
      g.add(new T.Points(geo, mat.points(color, size, 1)));
    };
    cloud(land, opts.land || 0x0e7fc0, radius * 0.036);
    cloud(region, opts.region || 0xf59e0b, radius * 0.044);
    add(g, sphere(radius * 0.975, 48), mat.glass(0xd8f1ff, 0x38bdf8, 0.16));
    return g;
  }

  const BUILD = {
    globe(g, c, up) {
      const world = dottedGlobe(1);
      world.rotation.set(0.25, -0.5, 0);
      g.add(world);
      const ring = add(g, torus(1.32, 0.012), mat.glow(c), [0, 0, 0], [1.9, 0.3, 0]);
      const sat = add(g, sphere(0.07), mat.glow(0xffffff));
      up((t) => {
        world.rotation.y = -0.5 + t * 0.2;
        sat.position.set(Math.cos(t * 0.7) * 1.32, Math.sin(t * 0.7) * 1.32, 0).applyEuler(ring.rotation);
      });
    },

    phone(g, c, up) {
      const body = group(g, [0, 0, 0], [0, -0.35, 0.08]);
      add(body, slab(1.15, 2.25, 0.12, 0.2), mat.white());
      add(body, slab(1.0, 2.05, 0.02, 0.14), mat.solid(INK, { roughness: 0.15, metalness: 0.3 }), [0, 0, 0.1]);
      add(body, slab(0.34, 0.07, 0.02, 0.035), mat.flat(0x000000), [0, 0.9, 0.14]);
      const colors = [c, LIGHT, 0xffffff, 0xf59e0b, 0x10b981, SKY];
      const apps = colors.map((col, i) => add(body, slab(0.24, 0.24, 0.05, 0.06), mat.glow(col, 0.35), [-0.3 + (i % 3) * 0.3, 0.35 - Math.floor(i / 3) * 0.34, 0.2]));
      const orbit = group(g);
      [0, 1, 2].forEach((i) => add(orbit, slab(0.3, 0.3, 0.06, 0.08), mat.glass(0xffffff, c, 0.3), [Math.cos(i * 2.1) * 1.15, -0.6 + i * 0.6, Math.sin(i * 2.1) * 0.7]));
      up((t) => {
        apps.forEach((a, i) => { a.position.z = 0.19 + Math.max(0, Math.sin(t * 1.6 + i)) * 0.09; });
        orbit.rotation.y = t * 0.35;
      });
    },

    atom(g, c, up) {
      const core = group(g);
      const rnd = seeded(11);
      for (let i = 0; i < 14; i++) add(core, sphere(0.16, 16), mat.solid(i % 2 ? c : 0xffffff), [(rnd() - 0.5) * 0.4, (rnd() - 0.5) * 0.4, (rnd() - 0.5) * 0.4]);
      g.add(halo(c, 1.5, 0.3));
      const electrons = [[1.2, 0, 0], [1.2, 1.05, 0], [1.2, -1.05, 0]].map(([r, rz], i) => {
        const o = group(g, [0, 0, 0], [0, 0, rz]);
        const flat = group(o, [0, 0, 0], [1.22, 0, 0]);
        add(flat, torus(r, 0.012), mat.glow(LIGHT));
        return { e: add(flat, sphere(0.085), mat.glow(c, 0.8)), r, i };
      });
      up((t) => {
        electrons.forEach(({ e, r, i }) => e.position.set(Math.cos(t * 1.5 + i * 2) * r, Math.sin(t * 1.5 + i * 2) * r, 0));
        core.rotation.set(t * 0.5, t * 0.7, 0);
      });
    },

    brain(g, c, up) {
      const rnd = seeded(23);
      const nodes = [];
      for (let i = 0; i < 90; i++) {
        const u = rnd() * Math.PI * 2;
        const v = Math.acos(2 * rnd() - 1);
        const side = i % 2 ? 1 : -1;
        nodes.push(V(side * 0.08 + side * Math.abs(Math.sin(v) * Math.cos(u)) * 0.95, Math.cos(v) * 0.82, Math.sin(v) * Math.sin(u) * 1.1));
      }
      const segs = [];
      nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b) => { if (a.distanceTo(b) < 0.5) segs.push(a, b); }));
      g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(segs), mat.line(c, 0.55)));
      const dots = nodes.map((n, i) => add(g, sphere(i % 9 === 0 ? 0.075 : 0.038, 12), mat.glow(i % 9 === 0 ? c : INK, i % 9 === 0 ? 0.7 : 0.2), [n.x, n.y, n.z]));
      add(g, sphere(1, 40), mat.glass(0xd9f2ff, c, 0.05), [0, 0, 0], [0, 0, 0], [1.12, 0.95, 1.25]);
      up((t) => dots.forEach((d, i) => { if (i % 9 === 0) d.scale.setScalar(1 + Math.sin(t * 3 + i) * 0.4); }));
    },

    goboard(g, c, up) {
      const b = group(g, [0, -0.15, 0], [0.62, 0.6, 0]);
      add(b, box(2.1, 0.16, 2.1), mat.white());
      for (let i = 0; i < 9; i++) {
        const p = -0.92 + i * 0.23;
        line(b, [V(-0.92, 0.09, p), V(0.92, 0.09, p)], INK, 0.4);
        line(b, [V(p, 0.09, -0.92), V(p, 0.09, 0.92)], INK, 0.4);
      }
      [[2, 2, 0], [3, 3, 1], [4, 2, 0], [5, 5, 1], [6, 3, 0], [2, 6, 1], [4, 4, 0], [3, 5, 1], [6, 6, 0], [1, 4, 1]].forEach(([x, z, w]) =>
        add(b, sphere(0.105, 20), mat.solid(w ? 0xffffff : INK, { roughness: 0.15 }), [-0.92 + x * 0.23, 0.12, -0.92 + z * 0.23], [0, 0, 0], [1, 0.5, 1]));
      const move = add(b, sphere(0.115, 24), mat.glow(c, 0.7), [0.46, 0.5, -0.46], [0, 0, 0], [1, 0.55, 1]);
      const mark = add(b, torus(0.17, 0.012, 40), mat.glow(c), [0.46, 0.1, -0.46], [Math.PI / 2, 0, 0]);
      up((t) => {
        const k = (Math.sin(t * 1.4) + 1) / 2;
        move.position.y = 0.14 + k * 0.65;
        mark.scale.setScalar(1 + k * 0.5);
      });
    },

    tunnel(g, c, up) {
      const t3 = group(g, [0, 0, 0], [0.1, -0.65, 0]);
      for (let i = 0; i < 7; i++) add(t3, torus(0.95, 0.055, 48), i % 2 ? mat.white() : mat.solid(c), [0, 0, -1.5 + i * 0.5]);
      add(t3, cyl(0.95, 0.95, 3.1, 48), mat.glass(0xd9f2ff, c, 0.02), [0, 0, 0], [Math.PI / 2, 0, 0]);
      [-0.22, 0.22].forEach((x) => add(t3, box(0.04, 0.04, 3.6), mat.metal(), [x, -0.62, 0]));
      const train = group(t3, [0, -0.4, 0]);
      [-0.55, 0, 0.55].forEach((z) => {
        add(train, slab(0.46, 0.34, 0.46, 0.14), mat.white(), [0, 0, z]);
        add(train, box(0.57, 0.08, 0.36), mat.glow(c, 0.5), [0, 0.04, z]);
      });
      up((t) => { train.position.z = Math.sin(t * 0.8) * 0.9; });
    },

    chip(g, c, up) {
      const b = group(g, [0, -0.2, 0], [0.75, 0.55, 0]);
      add(b, box(1.8, 0.14, 1.8), mat.white());
      add(b, box(0.85, 0.12, 0.85), mat.solid(INK, { metalness: 0.5, roughness: 0.2 }), [0, 0.13, 0]);
      add(b, box(0.42, 0.04, 0.42), mat.glow(c, 0.8), [0, 0.21, 0]);
      for (let i = 0; i < 7; i++) {
        const p = -0.72 + i * 0.24;
        [[p, 1.0, 0.08, 0.28], [p, -1.0, 0.08, 0.28], [1.0, p, 0.28, 0.08], [-1.0, p, 0.28, 0.08]].forEach(([x, z, w, d]) => add(b, box(w, 0.07, d), mat.metal(0x9fd4f2), [x, 0, z]));
        line(b, [V(p, 0.08, -0.88), V(p * 0.5, 0.08, -0.45)], c, 0.8);
        line(b, [V(p, 0.08, 0.88), V(p * 0.5, 0.08, 0.45)], c, 0.8);
      }
      const qubits = [0, 1, 2, 3, 4].map((i) => add(b, sphere(0.085), mat.glow(i % 2 ? c : LIGHT, 0.7)));
      up((t) => qubits.forEach((q, i) => {
        const a = t * 0.9 + (i / 5) * Math.PI * 2;
        q.position.set(Math.cos(a) * 0.55, 0.65 + Math.sin(t * 2 + i) * 0.16, Math.sin(a) * 0.55);
      }));
    },

    orb(g, c, up) {
      add(g, sphere(1, 48), mat.glass(0xd9f2ff, c, 0.1));
      const core = add(g, new T.IcosahedronGeometry(0.34, 1), mat.glow(c, 0.7));
      g.add(halo(c, 1.9, 0.28));
      const rings = [0, 1, 2].map((i) => add(g, torus(0.62 + i * 0.11, 0.014), mat.glow(i === 1 ? 0xffffff : LIGHT), [0, 0, 0], [i, i * 0.7, 0]));
      const bubbles = [[1.15, 0.75], [-1.2, -0.45], [1.0, -0.8]].map(([x, y], i) => {
        const b = group(g, [x, y, 0.3]);
        add(b, slab(0.5, 0.3, 0.08, 0.13), mat.white());
        [-0.12, 0, 0.12].forEach((dx) => add(b, sphere(0.034, 10), mat.glow(c), [dx, 0, 0.09]));
        return { b, y, i };
      });
      up((t) => {
        rings.forEach((r, i) => { r.rotation.x = i + t * (0.4 + i * 0.2); r.rotation.y = t * 0.3; });
        core.rotation.set(t * 0.6, t * 0.8, 0);
        bubbles.forEach(({ b, y, i }) => { b.position.y = y + Math.sin(t * 1.5 + i * 2) * 0.08; });
      });
    },

    cell(g, c, up) {
      add(g, sphere(1.15, 48), mat.glass(0xe3f6ff, c, 0.1));
      const nucleus = add(g, sphere(0.42), mat.solid(c, { roughness: 0.55 }), [-0.15, 0.08, 0]);
      add(g, sphere(0.52), mat.glass(0xffffff, c, 0.12), [-0.15, 0.08, 0]);
      const rnd = seeded(5);
      const bits = [];
      for (let i = 0; i < 14; i++) {
        const dir = V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().multiplyScalar(0.65 + rnd() * 0.3);
        bits.push(add(g, i % 3 ? sphere(0.07, 12) : torus(0.12, 0.045, 24), mat.glow(i % 2 ? LIGHT : 0x0369a1, 0.35), [dir.x, dir.y, dir.z], [rnd() * 3, rnd() * 3, 0]));
      }
      up((t) => {
        bits.forEach((b, i) => { b.rotation.x += 0.006; b.position.y += Math.sin(t * 1.3 + i) * 0.0009; });
        nucleus.scale.setScalar(1 + Math.sin(t * 1.8) * 0.04);
      });
    },

    dna(g, c, up) {
      const h = group(g, [0, 0, 0], [0, 0, 0.32]);
      const a = [];
      const b = [];
      for (let i = 0; i <= 26; i++) {
        const y = -1.35 + i * 0.104;
        const ang = i * 0.46;
        const p = V(Math.cos(ang) * 0.55, y, Math.sin(ang) * 0.55);
        const q = V(-p.x, y, -p.z);
        a.push(p); b.push(q);
        add(h, sphere(0.082, 14), mat.solid(c), [p.x, p.y, p.z]);
        add(h, sphere(0.082, 14), mat.white(), [q.x, q.y, q.z]);
        if (i % 2 === 0) {
          const rung = add(h, cyl(0.022, 0.022, 1.08, 8), mat.glow(i % 4 ? LIGHT : 0x0369a1, 0.35), [0, y, 0]);
          rung.quaternion.setFromUnitVectors(V(0, 1, 0), p.clone().sub(q).normalize());
        }
      }
      add(h, tube(a, 0.028), mat.solid(c));
      add(h, tube(b, 0.028), mat.white());
      up((t) => { h.rotation.y = t * 0.55; });
    },

    capsule(g, c, up) {
      const pill = group(g, [0, 0, 0], [0, 0, -0.75]);
      add(pill, cyl(0.46, 0.46, 0.62, 40), mat.solid(c), [0, 0.31, 0]);
      add(pill, new T.SphereGeometry(0.46, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat.solid(c), [0, 0.62, 0]);
      add(pill, cyl(0.46, 0.46, 0.62, 40), mat.white(), [0, -0.31, 0]);
      add(pill, new T.SphereGeometry(0.46, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat.white(), [0, -0.62, 0]);
      add(g, sphere(1.35, 40), mat.glass(0xeaf8ff, LIGHT, 0.02));
      const rnd = seeded(31);
      const drops = Array.from({ length: 16 }, (_, i) => add(g, new T.IcosahedronGeometry(0.05 + rnd() * 0.05, 0), mat.glow(i % 2 ? c : SKY, 0.4), [(rnd() - 0.5) * 2.2, (rnd() - 0.5) * 2.2, (rnd() - 0.5) * 1.2]));
      up((t) => {
        pill.rotation.y = t * 0.6;
        pill.position.y = Math.sin(t) * 0.1;
        drops.forEach((d, i) => { d.rotation.x = t + i; d.rotation.y = t * 0.7; });
      });
    },

    protein(g, c, up) {
      const rnd = seeded(97);
      const pts = [];
      let p = V(-0.8, -0.8, 0);
      for (let i = 0; i < 26; i++) {
        p = p.clone().add(V(rnd() - 0.45, rnd() - 0.45, rnd() - 0.5).multiplyScalar(0.95));
        p.multiplyScalar(p.length() > 1.1 ? 1.1 / p.length() : 1);
        pts.push(p);
      }
      const k = group(g);
      const colors = [c, SKY, LIGHT, 0x8b6cf0];
      for (let i = 0; i < 4; i++) add(k, tube(pts.slice(i * 6, i * 6 + 9), 0.095, false, 80), mat.solid(colors[i], { roughness: 0.25 }));
      pts.filter((_, i) => i % 4 === 0).forEach((q) => add(k, sphere(0.13, 16), mat.glow(0xffffff, 0.2), [q.x, q.y, q.z]));
      up((t) => { k.rotation.set(Math.sin(t * 0.3) * 0.3, t * 0.4, 0); });
    },

    neuron(g, c, up) {
      const path = [V(0.05, -1.35, 0.1), V(-0.12, -0.7, -0.05), V(0.14, -0.1, 0.05), V(0, 0.45, 0), V(0.02, 0.85, 0.05)];
      const spine = curve(path);
      for (let i = 0; i < 11; i++) {
        const q = spine.getPoint(i / 13);
        add(g, torus(0.24, 0.085, 24), mat.white(), [q.x, q.y, q.z], [Math.PI / 2, 0, 0]);
      }
      add(g, tube(path, 0.035), mat.glow(c, 0.7));
      add(g, sphere(0.42), mat.glass(0xd9f2ff, c, 0.25), [0, 1.15, 0]);
      add(g, new T.IcosahedronGeometry(0.22, 1), mat.glow(c, 0.5), [0, 1.15, 0]);
      add(g, box(0.18, 0.28, 0.08), mat.solid(INK), [0.42, -0.35, 0]);
      const arc = [V(0.15, 1.05, 0.1), V(0.9, 0.5, 0.2), V(0.45, -0.35, 0)];
      add(g, tube(arc, 0.014), mat.glow(LIGHT));
      const link = curve(arc);
      const pulses = [0, 1, 2].map(() => add(g, sphere(0.065, 12), mat.glow(c, 0.9)));
      up((t) => pulses.forEach((s, i) => s.position.copy(link.getPoint((t * 0.45 + i / 3) % 1))));
    },

    solar(g, c, up) {
      const field = group(g, [0, -0.55, 0], [0.35, -0.45, 0]);
      for (let x = -1; x <= 1; x++) {
        for (let z = 0; z <= 1; z++) {
          const p = group(field, [x * 0.74, 0, z * 0.7 - 0.2], [-0.55, 0, 0]);
          add(p, box(0.66, 0.045, 0.52), mat.solid(0x0b5f99, { metalness: 0.6, roughness: 0.18, emissive: 0x06304f, emissiveIntensity: 0.5 }));
          [-0.11, 0.11].forEach((d) => line(p, [V(d, 0.03, -0.26), V(d, 0.03, 0.26)], LIGHT, 0.9));
          line(p, [V(-0.33, 0.03, 0), V(0.33, 0.03, 0)], LIGHT, 0.9);
          add(field, cyl(0.025, 0.025, 0.3, 8), mat.metal(), [x * 0.74, -0.16, z * 0.7 - 0.2]);
        }
      }
      add(field, cyl(1.5, 1.5, 0.08, 56), mat.white(), [0, -0.36, 0.15]);
      const sun = group(g, [0.55, 0.9, -0.3]);
      add(sun, sphere(0.34), mat.glow(0xffb938, 0.85));
      sun.add(halo(0xffc95c, 1.5, 0.5));
      const rays = group(sun);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        add(rays, box(0.035, 0.17, 0.035), mat.glow(0xffb938, 0.7), [Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0], [0, 0, a - Math.PI / 2]);
      }
      up((t) => { rays.rotation.z = t * 0.35; sun.position.y = 0.9 + Math.sin(t * 0.8) * 0.06; });
    },

    reactor(g, c, up) {
      const r = group(g, [0, 0, 0], [1.05, 0, 0]);
      add(r, new T.TorusGeometry(0.95, 0.36, 24, 80), mat.glass(0xd9f2ff, c, 0.08));
      const plasma = add(r, new T.TorusGeometry(0.95, 0.13, 16, 80), mat.glow(c, 0.85));
      const inner = add(r, torus(0.95, 0.045), mat.glow(0xffffff, 0.9));
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const coil = group(r, [Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0], [0, 0, a]);
        add(coil, torus(0.43, 0.036, 40), mat.metal(0xe4f2fc), [0, 0, 0], [Math.PI / 2, 0, 0]);
      }
      add(g, cyl(0.2, 0.2, 1.4, 24), mat.white());
      g.add(halo(c, 2.8, 0.16));
      up((t) => {
        plasma.scale.setScalar(1 + Math.sin(t * 3) * 0.012);
        inner.rotation.z = t;
        r.rotation.z = t * 0.18;
      });
    },

    ocean(g, c, up) {
      const layers = [0, 1, 2].map((i) => {
        const geo = new T.CircleGeometry(1.35 - i * 0.12, 64);
        const grid = new T.RingGeometry(0.001, 1.35 - i * 0.12, 64, 12);
        geo.dispose();
        const m = add(g, grid, mat.solid([0x7dd3fc, 0x38bdf8, 0x0284c7][i], { transparent: true, opacity: 0.62, side: T.DoubleSide, roughness: 0.2 }), [0, 0.2 - i * 0.34, 0], [-Math.PI / 2, 0, 0]);
        return { m, i };
      });
      const school = group(g, [0, 0.55, 0]);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const fish = group(school, [Math.cos(a) * 0.85, Math.sin(i * 2.3) * 0.2, Math.sin(a) * 0.85], [0, -a, 0]);
        add(fish, sphere(0.09, 14), mat.glow(i % 3 ? 0xffffff : 0xf59e0b, 0.35), [0, 0, 0], [0, 0, 0], [0.55, 0.7, 1.35]);
        add(fish, new T.ConeGeometry(0.065, 0.11, 4), mat.glow(c, 0.4), [0, 0, -0.16], [Math.PI / 2, 0, 0]);
      }
      const wave = (t) => layers.forEach(({ m, i }) => {
        const pos = m.geometry.attributes.position;
        for (let v = 0; v < pos.count; v++) pos.setZ(v, Math.sin(pos.getX(v) * 3.4 + t * 1.5 + i) * 0.075 + Math.cos(pos.getY(v) * 2.8 + t) * 0.055);
        pos.needsUpdate = true;
        m.geometry.computeVertexNormals();
      });
      wave(0);
      up((t) => { wave(t); school.rotation.y = -t * 0.5; });
    },

    rover(g, c, up) {
      const r = group(g, [0, -0.1, 0], [0.18, -0.6, 0]);
      add(r, slab(1.4, 0.34, 0.8, 0.1), mat.white());
      add(r, box(1.25, 0.06, 0.78), mat.solid(c), [0, 0.23, 0]);
      const wheels = [];
      [-0.62, 0, 0.62].forEach((x) => [-0.58, 0.58].forEach((z) => {
        const w = group(r, [x, -0.36, z]);
        add(w, torus(0.19, 0.075, 24), mat.solid(INK, { roughness: 0.7 }));
        add(w, box(0.3, 0.035, 0.05), mat.metal());
        add(w, box(0.035, 0.3, 0.05), mat.metal());
        wheels.push(w);
      }));
      add(r, cyl(0.035, 0.035, 0.7, 12), mat.metal(), [0.42, 0.6, 0]);
      const head = group(r, [0.42, 1.0, 0]);
      add(head, slab(0.34, 0.2, 0.24, 0.06), mat.white());
      add(head, sphere(0.065, 16), mat.glow(c, 0.8), [0.18, 0, 0.07]);
      add(r, cyl(0.2, 0.06, 0.09, 24), mat.metal(), [-0.4, 0.46, 0.1], [0.4, 0, 0.3]);
      add(g, cyl(1.5, 1.35, 0.16, 48), mat.solid(0xe88a5c, { roughness: 0.9 }), [0, -0.78, 0]);
      const rnd = seeded(41);
      for (let i = 0; i < 9; i++) add(g, new T.DodecahedronGeometry(0.06 + rnd() * 0.1, 0), mat.solid(0xc96a45, { roughness: 1 }), [(rnd() - 0.5) * 2.4, -0.65, (rnd() - 0.5) * 1.7]);
      up((t) => { wheels.forEach((w) => { w.rotation.z = -t * 1.2; }); head.rotation.y = Math.sin(t * 0.7) * 0.9; });
    },

    asteroid(g, c, up) {
      const geo = new T.IcosahedronGeometry(0.82, 3);
      const pos = geo.attributes.position;
      const v = V(0, 0, 0);
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        v.multiplyScalar(1 + Math.sin(v.x * 5.1) * 0.11 + Math.cos(v.y * 6.7 + v.z * 3) * 0.1 + Math.sin(v.z * 9) * 0.05);
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      geo.computeVertexNormals();
      const rock = add(g, geo, mat.solid(0x8aa3b8, { roughness: 0.92, flatShading: true }), [-0.3, -0.15, 0]);
      const probe = group(g, [0.9, 0.75, 0.2]);
      add(probe, box(0.24, 0.24, 0.24), mat.white());
      [-0.38, 0.38].forEach((x) => add(probe, box(0.46, 0.18, 0.02), mat.glow(c, 0.45), [x, 0, 0]));
      line(g, [V(0.9, 0.75, 0.2), V(0.2, 0.2, 0.1)], c, 0.8);
      g.add(particles(60, [3.2, 2.6, 1.6], SKY, 0.035, seeded(3)));
      up((t) => {
        rock.rotation.set(t * 0.2, t * 0.3, 0);
        probe.position.set(0.9 + Math.sin(t) * 0.12, 0.75 + Math.cos(t * 1.3) * 0.08, 0.2);
        probe.rotation.z = -0.5 + Math.sin(t * 0.8) * 0.15;
      });
    },

    waves(g, c, up) {
      const plane = group(g, [0, -0.25, 0], [0.62, 0, 0]);
      const rings = Array.from({ length: 8 }, (_, i) => add(plane, torus(1, 0.013), mat.glow(i % 2 ? c : SKY, 0.6), [0, 0, 0], [Math.PI / 2, 0, 0]));
      const pair = group(plane, [0, 0.22, 0]);
      const a = add(pair, sphere(0.23), mat.solid(0x0a1b2e, { roughness: 0.1, metalness: 0.7 }), [0.34, 0, 0]);
      const b = add(pair, sphere(0.18), mat.solid(0x0a1b2e, { roughness: 0.1, metalness: 0.7 }), [-0.34, 0, 0]);
      a.add(halo(c, 0.9, 0.45));
      b.add(halo(c, 0.75, 0.45));
      const ripple = (t) => rings.forEach((r, i) => {
        const k = (i / 8 + t * 0.12) % 1;
        r.scale.setScalar(0.25 + k * 1.25);
        r.position.y = Math.sin(k * 16 - t * 2) * 0.05;
        r.material.opacity = 1 - k;
        r.material.transparent = true;
      });
      ripple(0);
      up((t) => { pair.rotation.y = t * 1.6; ripple(t); });
    },

    blackhole(g, c, up) {
      add(g, sphere(0.56, 48), mat.flat(0x050d18));
      const tilt = group(g, [0, 0, 0], [1.28, 0.12, 0]);
      const disc = group(tilt);
      [[0.72, 0.075, 0xfff1d0], [0.87, 0.085, 0xffc04d], [1.04, 0.07, 0xf5842e], [1.22, 0.035, c], [1.38, 0.014, LIGHT]].forEach(([r, w, col]) => add(disc, torus(r, w), mat.flat(col)));
      const rnd = seeded(61);
      const dust = new T.BufferGeometry().setFromPoints(Array.from({ length: 220 }, () => { const a = rnd() * 6.283; const r = 0.7 + rnd() * 0.85; return V(Math.cos(a) * r, Math.sin(a) * r, (rnd() - 0.5) * 0.08); }));
      disc.add(new T.Points(dust, mat.points(0xf59e0b, 0.045, 0.9)));
      add(g, torus(0.62, 0.025), mat.flat(0xffd58a));
      g.add(halo(0xffa63d, 2.2, 0.3));
      up((t) => { disc.rotation.z = -t * 0.55; });
    },

    telescope(g, c, up) {
      const mirror = group(g, [0, 0.38, 0], [-0.12, -0.38, 0]);
      const cells = [[0, 0]];
      const dirs = [[1, 0], [0.5, 0.866], [-0.5, 0.866], [-1, 0], [-0.5, -0.866], [0.5, -0.866]];
      dirs.forEach((d) => cells.push(d));
      dirs.forEach((d, i) => { cells.push([d[0] * 2, d[1] * 2]); const n = dirs[(i + 1) % 6]; cells.push([d[0] + n[0], d[1] + n[1]]); });
      cells.slice(1).forEach(([x, y]) => add(mirror, cyl(0.205, 0.205, 0.07, 6), mat.solid(0xf6c453, { metalness: 0.75, roughness: 0.22, emissive: 0x7a4d00, emissiveIntensity: 0.45 }), [x * 0.372, y * 0.372, -(x * x + y * y) * 0.012 + 0.04], [Math.PI / 2, Math.PI / 6, 0]));
      [[0, 0.85], [-0.75, -0.45], [0.75, -0.45]].forEach(([x, y]) => line(mirror, [V(x, y, 0.08), V(0, 0, 0.95)], INK, 0.8));
      add(mirror, sphere(0.1), mat.metal(), [0, 0, 0.95]);
      const shield = group(g, [0, -0.72, 0], [0.22, 0, 0]);
      [0, 1, 2, 3].forEach((i) => add(shield, cyl(1.45 - i * 0.07, 1.45 - i * 0.07, 0.018, 4), mat.glass(0xf3d9ff, i % 2 ? c : 0xb48cf2, 0.35), [0, -i * 0.085, 0], [0, Math.PI / 4 * 0, 0], [1, 1, 0.55]));
      g.add(particles(80, [3.6, 3, 1], c, 0.035, seeded(13)));
      up((t) => { mirror.rotation.y = -0.38 + Math.sin(t * 0.45) * 0.4; });
    },

    rocket(g, c, up) {
      const r = group(g, [0, 0.1, 0], [0, 0, -0.45]);
      add(r, lathe([[0, -0.75], [0.27, -0.75], [0.33, -0.4], [0.33, 0.42], [0.25, 0.72], [0.12, 0.95], [0, 1.02]]), mat.white());
      add(r, cyl(0.335, 0.335, 0.13, 40), mat.solid(c), [0, 0.18, 0]);
      add(r, sphere(0.12), mat.glow(SKY, 0.6), [0, 0.45, 0.27]);
      add(r, torus(0.13, 0.025, 32), mat.metal(), [0, 0.45, 0.325]);
      [0, 2.094, 4.188].forEach((a) => {
        const f = group(r, [0, -0.55, 0], [0, a, 0]);
        add(f, box(0.06, 0.42, 0.3), mat.solid(c), [0, 0, 0.4], [0.45, 0, 0]);
      });
      add(r, cyl(0.18, 0.24, 0.14, 24), mat.metal(0x8fb7d4), [0, -0.82, 0]);
      const flame = add(r, new T.ConeGeometry(0.18, 0.62, 20), mat.flat(0xffb43d, 0.85), [0, -1.2, 0], [Math.PI, 0, 0]);
      const flame2 = add(r, new T.ConeGeometry(0.1, 0.4, 20), mat.flat(0xfff3c4, 0.95), [0, -1.08, 0], [Math.PI, 0, 0]);
      const moon = add(g, sphere(0.34), mat.solid(0xcbd9e6, { roughness: 0.95 }), [0.95, 0.75, -0.6]);
      [[0.1, 0.1], [-0.12, -0.06], [0.02, -0.17]].forEach(([x, y]) => add(moon, torus(0.07, 0.014, 20), mat.solid(0xa9bccd), [x, y, 0.31]));
      g.add(particles(50, [3, 3, 1], SKY, 0.04, seeded(17)));
      up((t) => {
        r.position.y = 0.1 + Math.sin(t * 1.3) * 0.09;
        flame.scale.y = 1 + Math.sin(t * 21) * 0.18;
        flame2.scale.y = 1 + Math.cos(t * 27) * 0.16;
      });
    },

    hands(g, c, up) {
      [-1, 1].forEach((s) => {
        const h = group(g, [s * 0.5, -0.45, 0], [0, 0, s * 0.5]);
        add(h, slab(0.42, 0.68, 0.2, 0.2), mat.white());
        for (let i = 0; i < 4; i++) add(h, tube([V(-s * 0.15, 0.2, -0.24 + i * 0.16), V(-s * 0.2, 0.55, -0.24 + i * 0.16), V(-s * 0.3, 0.75, -0.2 + i * 0.13)], 0.062, false, 20), mat.white());
        add(h, cyl(0.17, 0.2, 0.45, 20), mat.solid(c), [s * 0.08, -0.52, 0], [0, 0, -s * 0.2]);
      });
      const gem = add(g, new T.IcosahedronGeometry(0.32, 1), mat.glow(c, 0.6), [0, 0.45, 0]);
      const shell = add(g, sphere(0.5), mat.glass(0xffffff, c, 0.08), [0, 0.45, 0]);
      const aura = halo(c, 1.8, 0.28);
      aura.position.y = 0.45;
      g.add(aura);
      up((t) => {
        gem.rotation.set(t * 0.6, t, 0);
        gem.position.y = shell.position.y = aura.position.y = 0.48 + Math.sin(t * 1.4) * 0.09;
      });
    },

    people(g, c, up) {
      add(g, cyl(1.35, 1.45, 0.16, 56), mat.white(), [0, -0.55, 0]);
      add(g, torus(1.05, 0.02), mat.glow(c), [0, -0.46, 0], [Math.PI / 2, 0, 0]);
      const ring = group(g, [0, -0.46, 0]);
      const cols = [c, SKY, 0x10b981, 0x8b6cf0, 0xf59e0b, 0x0369a1, LIGHT];
      const folk = cols.map((col, i) => {
        const a = (i / cols.length) * Math.PI * 2;
        return figure(ring, Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0.78 + (i % 3) * 0.11, mat.solid(col));
      });
      const spark = add(g, new T.OctahedronGeometry(0.23, 0), mat.glow(0xffffff, 0.5), [0, 0.45, 0]);
      spark.add(halo(c, 1.4, 0.5));
      up((t) => {
        ring.rotation.y = t * 0.25;
        folk.forEach((f, i) => { f.position.y = Math.max(0, Math.sin(t * 2 + i)) * 0.09; });
        spark.rotation.y = t;
      });
    },

    book(g, c, up) {
      const b = group(g, [0, -0.35, 0], [0.55, 0, 0]);
      [-1, 1].forEach((s) => {
        const leaf = group(b, [0, 0, 0], [0, 0, s * 0.2]);
        add(leaf, box(1.12, 0.07, 1.4), mat.solid(c), [s * 0.58, -0.07, 0]);
        add(leaf, box(1.04, 0.09, 1.3), mat.white(), [s * 0.56, 0.01, 0]);
        for (let i = 0; i < 7; i++) line(leaf, [V(s * 0.18, 0.063, -0.48 + i * 0.16), V(s * (i % 3 === 2 ? 0.7 : 0.94), 0.063, -0.48 + i * 0.16)], INK, 0.45);
      });
      const ideas = group(g, [0, 0.45, 0]);
      const shapes = [new T.OctahedronGeometry(0.19), sphere(0.15), box(0.22, 0.22, 0.22), new T.TetrahedronGeometry(0.19), torus(0.13, 0.045, 28)];
      const bits = shapes.map((s, i) => add(ideas, s, mat.glow([c, SKY, LIGHT, 0xf59e0b, 0x10b981][i], 0.45)));
      g.add(particles(45, [2.2, 1.8, 1.2], c, 0.04, seeded(19)));
      up((t) => bits.forEach((m, i) => {
        const a = t * 0.5 + (i / bits.length) * Math.PI * 2;
        m.position.set(Math.cos(a) * 0.72, Math.sin(t * 1.5 + i * 1.7) * 0.2 + (i % 2) * 0.25, Math.sin(a) * 0.5);
        m.rotation.set(t + i, t * 0.8, 0);
      }));
    },

    board(g, c, up) {
      const b = group(g, [0, 0, 0], [0.85, 0.45, 0.05]);
      add(b, box(2.2, 0.09, 1.45), mat.solid(0x0f8b6d, { roughness: 0.55 }));
      add(b, box(0.48, 0.12, 0.48), mat.solid(INK, { metalness: 0.4 }), [-0.15, 0.1, 0]);
      add(b, box(0.34, 0.1, 0.34), mat.metal(), [0.38, 0.09, 0.1]);
      [-0.45, 0, 0.45].forEach((z) => add(b, box(0.34, 0.24, 0.32), mat.metal(0xe2eef7), [1.02, 0.17, z]));
      for (let i = 0; i < 20; i++) [-0.58, -0.49].forEach((z) => add(b, box(0.035, 0.17, 0.035), mat.solid(0xf6c453, { metalness: 0.6 }), [-0.98 + i * 0.075, 0.13, z]));
      const leds = [0, 1, 2].map((i) => add(b, sphere(0.05, 10), mat.glow([0xff5d5d, c, 0x6effa8][i], 0.9), [-0.82 + i * 0.17, 0.08, 0.52]));
      for (let i = 0; i < 6; i++) line(b, [V(-0.15, 0.052, -0.2 + i * 0.08), V(-0.7, 0.052, -0.2 + i * 0.08), V(-0.9, 0.052, 0.05 + i * 0.09)], 0xbff3df, 0.7);
      up((t) => {
        leds.forEach((l, i) => l.scale.setScalar(Math.sin(t * 5 + i * 2) > 0 ? 1.25 : 0.7));
        b.rotation.y = 0.45 + Math.sin(t * 0.5) * 0.35;
      });
    },

    eye(g, c, up) {
      const ball = group(g);
      add(ball, sphere(0.82, 48), mat.white({ roughness: 0.15 }));
      add(ball, new T.CircleGeometry(0.4, 48), mat.flat(c), [0, 0, 0.825]);
      add(ball, torus(0.4, 0.045), mat.solid(0x0a4a75), [0, 0, 0.8]);
      add(ball, torus(0.27, 0.016), mat.glow(LIGHT), [0, 0, 0.845]);
      add(ball, new T.CircleGeometry(0.17, 40), mat.flat(0x06192b), [0, 0, 0.85]);
      add(ball, new T.CircleGeometry(0.055, 20), mat.flat(0xffffff), [0.1, 0.11, 0.86]);
      const rings = [1.12, 1.3].map((r, i) => add(g, torus(r, 0.012), mat.glow(i ? LIGHT : c), [0, 0, 0], [i ? 0.7 : -0.5, i, 0]));
      up((t) => {
        ball.rotation.set(Math.sin(t * 0.9) * 0.2, Math.sin(t * 0.6) * 0.45, 0);
        rings.forEach((r, i) => { r.rotation.y = t * (0.5 + i * 0.3) * (i ? -1 : 1); });
      });
    },

    heart(g, c, up) {
      const s = new T.Shape();
      s.moveTo(0, -0.85);
      s.bezierCurveTo(-0.25, -0.6, -1.05, -0.15, -1.0, 0.32);
      s.bezierCurveTo(-0.95, 0.85, -0.25, 0.95, 0, 0.45);
      s.bezierCurveTo(0.25, 0.95, 0.95, 0.85, 1.0, 0.32);
      s.bezierCurveTo(1.05, -0.15, 0.25, -0.6, 0, -0.85);
      const geo = new T.ExtrudeGeometry(s, { depth: 0.28, bevelEnabled: true, bevelSize: 0.14, bevelThickness: 0.17, bevelSegments: 8, curveSegments: 32 });
      geo.translate(0, 0, -0.14);
      const h = add(g, geo, mat.solid(c, { roughness: 0.22 }), [0, 0.08, 0], [0, -0.3, 0]);
      const ecg = [[-1.5, 0], [-0.75, 0], [-0.55, 0.16], [-0.38, -0.12], [-0.18, 0.62], [0.04, -0.5], [0.22, 0.05], [0.5, 0.2], [0.72, 0], [1.5, 0]].map(([x, y]) => V(x, y, 0.52));
      line(g, ecg, 0x0369a1, 1);
      const walk = new T.CurvePath();
      for (let i = 1; i < ecg.length; i++) walk.add(new T.LineCurve3(ecg[i - 1], ecg[i]));
      const blip = add(g, sphere(0.07, 12), mat.glow(SKY, 1));
      blip.add(halo(SKY, 0.5, 0.8));
      up((t) => {
        const beat = Math.pow(Math.max(0, Math.sin(t * 4.4)), 8);
        h.scale.setScalar(1 + beat * 0.08);
        h.rotation.y = -0.3 + Math.sin(t * 0.6) * 0.4;
        blip.position.copy(walk.getPoint((t * 0.35) % 1));
      });
    },

    tree(g, c, up) {
      add(g, cyl(1.35, 1.05, 0.28, 48), mat.solid(0xe3b985, { roughness: 0.95 }), [0, -0.9, 0]);
      const crown = [0x10b981, 0x34d399, 0x059669, 0x6ee7b7];
      const trees = [[0, 0, 1], [-0.78, 0.3, 0.55], [0.75, 0.38, 0.62], [0.55, -0.6, 0.45], [-0.5, -0.65, 0.5]].map(([x, z, s], n) => {
        const tr = group(g, [x, -0.78, z]);
        add(tr, cyl(0.07, 0.12, 0.85, 10), mat.solid(0x9a6b45, { roughness: 0.9 }), [0, 0.42, 0]);
        [[0, 1.2, 0, 0.46], [-0.3, 0.95, 0.1, 0.28], [0.32, 1.0, -0.05, 0.3], [0.05, 1.62, 0, 0.26]].forEach(([a, b, d, r], i) => add(tr, new T.IcosahedronGeometry(r, 1), mat.solid(crown[(i + n) % 4], { flatShading: true }), [a, b, d]));
        tr.scale.setScalar(s);
        return tr;
      });
      const leaves = particles(55, [2.6, 2.2, 1.8], 0x34d399, 0.065, seeded(29));
      leaves.position.y = 0.2;
      g.add(leaves);
      up((t) => {
        trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 0.9 + i) * 0.035; });
        leaves.rotation.y = t * 0.15;
      });
    },

    shield(g, c, up) {
      const s = new T.Shape();
      s.moveTo(0, 1.15);
      s.quadraticCurveTo(0.5, 0.85, 0.95, 0.85);
      s.bezierCurveTo(0.98, -0.15, 0.65, -0.82, 0, -1.15);
      s.bezierCurveTo(-0.65, -0.82, -0.98, -0.15, -0.95, 0.85);
      s.quadraticCurveTo(-0.5, 0.85, 0, 1.15);
      const geo = new T.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 24 });
      geo.translate(0, 0, -0.07);
      const body = group(g);
      add(body, geo, mat.glass(0xd9f2ff, c, 0.32));
      add(body, geo.clone(), mat.white(), [0, 0, -0.14], [0, 0, 0], [0.72, 0.72, 0.8]);
      add(body, box(0.22, 0.78, 0.17), mat.glow(c, 0.55), [0, 0.05, 0.1]);
      add(body, box(0.78, 0.22, 0.17), mat.glow(c, 0.55), [0, 0.05, 0.1]);
      const orbit = group(g);
      for (let i = 0; i < 6; i++) add(orbit, new T.IcosahedronGeometry(0.09, 0), mat.solid(0x8aa3b8, { flatShading: true }), [Math.cos(i * 1.047) * 1.35, Math.sin(i * 2.1) * 0.5, Math.sin(i * 1.047) * 1.0]);
      up((t) => { body.rotation.y = Math.sin(t * 0.7) * 0.55; orbit.rotation.y = t * 0.4; });
    },

    drone(g, c, up) {
      const d = group(g, [0, 0.35, 0], [0.35, 0.4, 0]);
      add(d, sphere(0.34), mat.white(), [0, 0, 0], [0, 0, 0], [1.25, 0.62, 1.25]);
      add(d, sphere(0.1), mat.glow(c, 0.7), [0, 0, 0.43]);
      const props = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z]) => {
        add(d, cyl(0.035, 0.035, 1.05, 10), mat.metal(), [x * 0.38, 0, z * 0.38], [Math.PI / 2, 0, -Math.atan2(x, z)]);
        add(d, cyl(0.07, 0.07, 0.16, 16), mat.solid(c), [x * 0.75, 0.05, z * 0.75]);
        add(d, torus(0.36, 0.018, 40), mat.white(), [x * 0.75, 0.15, z * 0.75], [Math.PI / 2, 0, 0]);
        const p = group(d, [x * 0.75, 0.16, z * 0.75]);
        add(p, box(0.64, 0.012, 0.07), mat.solid(INK));
        add(p, box(0.07, 0.012, 0.64), mat.solid(INK));
        return p;
      });
      const parcel = group(g, [0, -0.75, 0]);
      add(parcel, new T.SphereGeometry(0.34, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat.solid(0xf97352, { side: T.DoubleSide }), [0, 0.12, 0], [0, 0, 0], [1, 0.62, 1]);
      add(parcel, box(0.3, 0.24, 0.3), mat.white(), [0, -0.34, 0]);
      add(parcel, box(0.17, 0.05, 0.32), mat.flat(0xe5484d), [0, -0.34, 0]);
      add(parcel, box(0.05, 0.17, 0.322), mat.flat(0xe5484d), [0, -0.34, 0]);
      [-0.28, 0.28].forEach((x) => line(parcel, [V(x, 0.12, 0), V(x * 0.4, -0.23, 0)], INK, 0.7));
      up((t) => {
        props.forEach((p, i) => { p.rotation.y = t * (i % 2 ? 17 : -17); });
        d.position.y = 0.38 + Math.sin(t * 1.7) * 0.07;
        parcel.position.y = -0.75 + Math.sin(t * 1.1) * 0.12;
        parcel.rotation.z = Math.sin(t * 0.9) * 0.14;
      });
    },

    satellite(g, c, up) {
      const planet = add(g, sphere(0.62), mat.solid(0xe0825a, { roughness: 0.85 }), [-0.62, -0.62, -0.7]);
      add(planet, sphere(0.69), mat.glass(0xffd9c7, 0xff9d6e, 0.03));
      const s = group(g, [0.2, 0.25, 0.2], [0.3, -0.45, 0.2]);
      add(s, box(0.48, 0.55, 0.48), mat.solid(0xf6c453, { metalness: 0.65, roughness: 0.28, emissive: 0x6b4300, emissiveIntensity: 0.4 }));
      [-1, 1].forEach((x) => {
        add(s, cyl(0.025, 0.025, 0.28, 8), mat.metal(), [x * 0.37, 0, 0], [0, 0, Math.PI / 2]);
        add(s, box(0.82, 0.46, 0.035), mat.solid(0x0b5f99, { metalness: 0.5, roughness: 0.2, emissive: 0x06304f, emissiveIntensity: 0.6 }), [x * 0.92, 0, 0]);
        [-0.2, 0, 0.2].forEach((k) => line(s, [V(x * 0.92 + k, -0.23, 0.025), V(x * 0.92 + k, 0.23, 0.025)], LIGHT, 0.9));
      });
      add(s, new T.SphereGeometry(0.3, 28, 12, 0, Math.PI * 2, 0, Math.PI / 3.1), mat.white({ side: T.DoubleSide }), [0, -0.02, 0.62], [-Math.PI / 2, 0, 0]);
      const beams = [0.22, 0.36, 0.5].map((r) => add(s, torus(r, 0.008, 40), mat.glow(c), [0, 0, 0.75]));
      g.add(particles(60, [3.4, 2.8, 1], SKY, 0.035, seeded(37)));
      up((t) => {
        s.rotation.y = -0.45 + Math.sin(t * 0.5) * 0.35;
        s.position.y = 0.25 + Math.sin(t) * 0.07;
        beams.forEach((b, i) => { const k = (t * 0.45 + i / 3) % 1; b.position.z = 0.65 + k * 0.7; b.scale.setScalar(0.5 + k); });
        planet.rotation.y = t * 0.12;
      });
    },

    lattice(g, c, up) {
      const l = group(g);
      const n = [-0.75, 0, 0.75];
      n.forEach((x) => n.forEach((y) => n.forEach((z) => {
        add(l, new T.OctahedronGeometry(0.12, 0), mat.solid(c, { metalness: 0.35, flatShading: true }), [x, y, z]);
        if (x < 0.7) add(l, cyl(0.022, 0.022, 0.75, 8), mat.white(), [x + 0.375, y, z], [0, 0, Math.PI / 2]);
        if (y < 0.7) add(l, cyl(0.022, 0.022, 0.75, 8), mat.white(), [x, y + 0.375, z]);
        if (z < 0.7) add(l, cyl(0.022, 0.022, 0.75, 8), mat.white(), [x, y, z + 0.375], [Math.PI / 2, 0, 0]);
      })));
      const drops = [[0.37, 0.37, 0.37], [-0.37, -0.37, 0.37], [0.37, -0.37, -0.37], [-0.37, 0.37, -0.37]].map(([x, y, z]) => ({ m: add(l, sphere(0.17), mat.glass(0xbfe8ff, 0x0284c7, 0.55), [x, y, z]), y }));
      up((t) => {
        l.rotation.set(0.35 + Math.sin(t * 0.25) * 0.15, t * 0.3, 0);
        drops.forEach(({ m, y }, i) => { m.position.y = y + Math.sin(t * 2 + i * 1.5) * 0.08; });
      });
    },

    tardigrade(g, c, up) {
      const body = group(g, [0, 0, 0], [0.12, 0.65, 0]);
      const skin = mat.solid(0x9fc9ea, { roughness: 0.55 });
      [[-0.78, 0.46], [-0.34, 0.58], [0.16, 0.6], [0.62, 0.52]].forEach(([x, r]) => add(body, sphere(r, 32), skin, [x, 0, 0]));
      add(body, sphere(0.34), skin, [1.05, -0.04, 0]);
      add(body, torus(0.13, 0.055, 28), mat.solid(c), [1.37, -0.08, 0], [0, Math.PI / 2, 0]);
      [-0.16, 0.16].forEach((z) => add(body, sphere(0.055, 12), mat.solid(0x06192b), [1.27, 0.14, z]));
      const legs = [];
      [-0.75, -0.28, 0.2, 0.66].forEach((x) => [-0.35, 0.35].forEach((z) => {
        const leg = group(body, [x, -0.4, z]);
        add(leg, cyl(0.15, 0.09, 0.34, 14), skin, [0, -0.1, 0]);
        add(leg, sphere(0.095, 12), mat.solid(c), [0, -0.28, 0]);
        legs.push(leg);
      }));
      g.add(particles(70, [3.4, 2.6, 1.4], SKY, 0.04, seeded(43)));
      up((t) => {
        legs.forEach((l, i) => { l.rotation.z = Math.sin(t * 2.6 + i * 1.3) * 0.35; });
        body.position.y = Math.sin(t * 0.9) * 0.14;
        body.rotation.y = 0.65 + Math.sin(t * 0.4) * 0.35;
      });
    },

    vault(g, c, up) {
      add(g, new T.ConeGeometry(1.55, 1.5, 7), mat.solid(0xe8f5fe, { roughness: 0.85, flatShading: true }), [-0.2, -0.2, -0.45]);
      add(g, cyl(1.55, 1.6, 0.14, 40), mat.white(), [0, -0.98, 0]);
      const gate = group(g, [0.25, -0.4, 0.55], [0, 0.3, 0]);
      const s = new T.Shape();
      s.moveTo(-0.28, -0.52); s.lineTo(0.28, -0.52); s.lineTo(0.2, 0.75); s.lineTo(-0.2, 0.62); s.lineTo(-0.28, -0.52);
      add(gate, new T.ExtrudeGeometry(s, { depth: 0.75, bevelEnabled: false }), mat.solid(0x7b93a8, { roughness: 0.6 }), [0, 0, -0.35]);
      add(gate, box(0.23, 0.4, 0.03), mat.glow(c, 0.65), [0, -0.28, 0.42]);
      add(gate, box(0.28, 0.22, 0.03), mat.glow(0x7dd3fc, 0.9), [0, 0.4, 0.42]);
      const seeds = Array.from({ length: 12 }, (_, i) => add(g, sphere(0.062, 12), mat.glow([0x10b981, 0xf59e0b, c][i % 3], 0.5), [0, 0, 0], [0, 0, i], [1, 1.5, 1]));
      up((t) => seeds.forEach((m, i) => {
        const a = t * 0.3 + (i / 12) * Math.PI * 2;
        m.position.set(Math.cos(a) * 1.3, 0.45 + Math.sin(a * 3 + t) * 0.22, Math.sin(a) * 0.85);
        m.rotation.x = t + i;
      }));
    },

    microscope(g, c, up) {
      const m = group(g, [0, 0, 0], [0.2, -0.55, 0.22]);
      add(m, slab(1.9, 0.62, 0.08, 0.09), mat.white(), [0, 0, 0]);
      add(m, slab(1.55, 0.46, 0.06, 0.07), mat.solid(c), [0.15, 0.04, 0.12]);
      add(m, slab(0.58, 1.15, 0.05, 0.07), mat.white(), [-0.3, 0, -0.12]);
      add(m, torus(0.17, 0.045, 36), mat.metal(0x9fd4f2), [0.45, 0.04, 0.2]);
      add(m, sphere(0.13), mat.glass(0xffffff, c, 0.4), [0.45, 0.04, 0.2]);
      const view = group(g, [0.62, 0.78, 0.2]);
      add(view, new T.CircleGeometry(0.46, 48), mat.flat(0xeaf8ff, 0.85));
      add(view, torus(0.46, 0.025), mat.solid(c));
      const cells = [[-0.18, 0.1, 0.11], [0.14, 0.14, 0.08], [0.05, -0.18, 0.13], [-0.2, -0.14, 0.06]].map(([x, y, r], i) => add(view, torus(r, 0.028, 24), mat.glow(i % 2 ? 0x10b981 : 0xf0648c, 0.4), [x, y, 0.03]));
      line(g, [V(0.48, 0.1, 0.4), V(0.28, 0.62, 0.2)], c, 0.8);
      line(g, [V(0.5, 0.1, 0.4), V(1.05, 0.62, 0.2)], c, 0.8);
      up((t) => {
        m.rotation.y = -0.55 + Math.sin(t * 0.6) * 0.22;
        cells.forEach((o, i) => { o.rotation.z = t + i; o.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.14); });
      });
    },

    bacteria(g, c, up) {
      const bottle = group(g, [-0.55, -0.05, -0.2], [0, 0, 0.3]);
      add(bottle, lathe([[0, -1], [0.36, -1], [0.4, -0.9], [0.4, 0.35], [0.16, 0.72], [0.14, 0.95], [0, 0.95]]), mat.glass(0xd9fbff, 0x22b8cf, 0.18));
      add(bottle, cyl(0.17, 0.17, 0.13, 24), mat.solid(c), [0, 1.0, 0]);
      const bugs = [[0.55, 0.45, 0.3, -0.6], [0.65, -0.45, 0.1, 0.5], [0.0, -0.1, 0.55, 1.2]].map(([x, y, z, rz], i) => {
        const b = group(g, [x, y, z], [0, 0, rz]);
        add(b, cyl(0.17, 0.17, 0.34, 24), mat.solid(0x34d399), [0, 0, 0], [0, 0, Math.PI / 2]);
        [-0.17, 0.17].forEach((d) => add(b, sphere(0.17), mat.solid(0x34d399), [d, 0, 0]));
        add(b, tube([V(0.32, 0, 0), V(0.5, 0.13, 0), V(0.66, -0.1, 0), V(0.82, 0.08, 0)], 0.022, false, 30), mat.solid(0x059669));
        [-0.08, 0.1].forEach((d) => add(b, sphere(0.036, 10), mat.solid(0x06291f), [d, 0.05, 0.165]));
        return { b, x, y, i };
      });
      g.add(particles(50, [2.8, 2.4, 1.2], 0x34d399, 0.05, seeded(47)));
      up((t) => {
        bugs.forEach(({ b, x, y, i }) => { b.position.set(x + Math.sin(t + i * 2) * 0.12, y + Math.cos(t * 1.3 + i) * 0.1, b.position.z); b.rotation.x = Math.sin(t * 3 + i) * 0.4; });
        bottle.rotation.y = t * 0.3;
      });
    },

    octopus(g, c, up) {
      const o = group(g, [0, 0.15, 0]);
      const skin = mat.solid(c, { roughness: 0.3, transparent: true, opacity: 0.94 });
      add(o, sphere(0.56, 40), skin, [0, 0.35, 0], [0, 0, 0], [1, 1.08, 1]);
      [-0.18, 0.18].forEach((x) => { add(o, sphere(0.1, 16), mat.white(), [x, 0.32, 0.5]); add(o, sphere(0.048, 12), mat.solid(0x06192b), [x, 0.32, 0.585]); });
      const arms = Array.from({ length: 8 }, (_, i) => {
        const a = group(o, [0, 0, 0], [0, (i / 8) * Math.PI * 2, 0]);
        const bend = group(a);
        const pts = [V(0.25, 0.08, 0), V(0.62, -0.28, 0), V(0.82, -0.78, 0.06), V(1.12, -0.88, -0.05), V(1.24, -0.68, 0)];
        add(bend, tube(pts, 0.085, false, 50), skin);
        add(bend, sphere(0.085, 12), mat.glow(0x7dd3fc, 0.4), [1.24, -0.68, 0]);
        return bend;
      });
      add(o, sphere(0.14), mat.glow(0xffffff, 0.6), [0, 0.7, 0]);
      g.add(particles(40, [3, 2.6, 1.4], LIGHT, 0.055, seeded(53)));
      up((t) => {
        arms.forEach((a, i) => { a.rotation.z = Math.sin(t * 1.9 + (i % 2) * Math.PI) * 0.17; });
        o.rotation.y = t * 0.22;
        o.position.y = 0.15 + Math.sin(t * 1.9) * 0.08;
      });
    },

    cubes(g, c, up) {
      add(g, cyl(1.4, 1.25, 0.2, 40), mat.solid(0xb89270, { roughness: 0.95 }), [0, -0.85, 0]);
      const set = [[-0.5, -0.43, 0.2, 0.56, c], [0.35, -0.48, 0.38, 0.46, 0xf59e0b], [0.42, -0.42, -0.45, 0.56, SKY], [-0.05, 0.28, -0.05, 0.5, 0xffffff]].map(([x, y, z, s, col], i) => {
        const m = add(g, slab(s * 0.82, s * 0.82, s * 0.82, 0.07), mat.solid(col, { roughness: 0.45 }), [x, y, z], [0, i * 0.7, 0]);
        return { m, y, i };
      });
      const q = add(g, torus(0.18, 0.045, 32), mat.glow(c, 0.5), [0.85, 0.75, 0]);
      add(g, sphere(0.058, 12), mat.glow(c, 0.5), [0.85, 0.4, 0]);
      up((t) => {
        const top = set[3];
        top.m.position.y = top.y + 0.18 + Math.sin(t * 1.5) * 0.18;
        top.m.rotation.set(t * 0.6, t * 0.8, 0);
        q.rotation.y = t * 1.2;
      });
    },

    xenobot(g, c, up) {
      const bot = group(g);
      const rnd = seeded(71);
      for (let i = 0; i < 95; i++) {
        const a = 0.45 + rnd() * 5.4;
        const r = 0.72 + (rnd() - 0.5) * 0.34;
        add(bot, sphere(0.14 + rnd() * 0.07, 14), mat.solid([0x6ee7b7, 0x34d399, 0x7dd3fc, c][Math.floor(rnd() * 4)], { roughness: 0.6 }), [Math.cos(a) * r, Math.sin(a) * r, (rnd() - 0.5) * 0.45]);
      }
      add(g, sphere(1.35, 40), mat.glass(0xe6fff5, 0x10b981, 0.03));
      const food = add(g, sphere(0.16), mat.glow(0xf59e0b, 0.6), [0.9, 0, 0]);
      up((t) => {
        bot.rotation.set(Math.sin(t * 0.5) * 0.3, Math.sin(t * 0.4) * 0.5, t * 0.28);
        bot.scale.setScalar(1 + Math.sin(t * 2.4) * 0.025);
        food.position.set(0.75 + Math.sin(t) * 0.25, Math.sin(t * 1.7) * 0.2, 0);
      });
    },

    drop(g, c, up) {
      const d = group(g, [0, 0.2, 0]);
      add(d, lathe([[0, -0.72], [0.3, -0.66], [0.55, -0.43], [0.65, -0.1], [0.55, 0.28], [0.32, 0.65], [0.12, 0.95], [0, 1.12]]), mat.glass(0xbfe8ff, 0x0284c7, 0.38));
      const core = add(d, new T.IcosahedronGeometry(0.24, 1), mat.glow(c, 0.55), [0, -0.2, 0]);
      const rings = [0, 1, 2, 3].map(() => add(g, torus(1, 0.013), mat.glow(SKY, 0.6), [0, -0.85, 0], [Math.PI / 2, 0, 0]));
      const rnd = seeded(73);
      const vapour = Array.from({ length: 14 }, () => add(g, sphere(0.035 + rnd() * 0.04, 10), mat.glass(0xffffff, c, 0.55), [(rnd() - 0.5) * 2.3, (rnd() - 0.5) * 2, (rnd() - 0.5)]));
      const ripple = (t) => rings.forEach((r, i) => {
        const k = (i / 4 + t * 0.18) % 1;
        r.scale.setScalar(0.25 + k * 1.15);
        r.material.transparent = true;
        r.material.opacity = 1 - k;
      });
      ripple(0);
      up((t) => {
        d.position.y = 0.25 + Math.sin(t * 1.3) * 0.12;
        core.rotation.y = t;
        ripple(t);
        vapour.forEach((v, i) => { v.position.y += 0.0035; if (v.position.y > 1.2) v.position.y = -0.85; v.position.x += Math.sin(t + i) * 0.0012; });
      });
    },

    habitat(g, c, up) {
      add(g, cyl(1.65, 1.45, 0.22, 56), mat.solid(0xd9a183, { roughness: 0.95 }), [0, -0.72, 0]);
      const dome = (x, z, r) => {
        add(g, new T.SphereGeometry(r, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat.glass(0xe3f6ff, c, 0.2), [x, -0.61, z]);
        add(g, torus(r, 0.035, 56), mat.white(), [x, -0.6, z], [Math.PI / 2, 0, 0]);
        add(g, torus(r, 0.01, 56), mat.glow(LIGHT), [x, -0.61, z], [0, 0.7, 0], [1, 1, 1]);
        figure(group(g, [0, -0.6, 0]), x, z, r * 0.62, mat.solid(c));
      };
      dome(-0.3, -0.1, 0.78);
      dome(0.82, 0.35, 0.5);
      dome(-0.85, 0.72, 0.34);
      add(g, cyl(0.1, 0.1, 0.62, 16), mat.white(), [0.38, -0.5, 0.17], [0, 0.38, Math.PI / 2]);
      add(g, cyl(0.025, 0.025, 0.85, 8), mat.metal(), [0.7, -0.2, -0.65]);
      const beacon = add(g, sphere(0.075, 12), mat.glow(0xf59e0b, 1), [0.7, 0.25, -0.65]);
      const earth = add(g, sphere(0.23), mat.glow(SKY, 0.45), [0.8, 0.95, -0.7]);
      earth.add(halo(SKY, 0.9, 0.4));
      g.add(particles(60, [3.6, 2.2, 1.4], c, 0.035, seeded(79)));
      up((t) => { beacon.scale.setScalar(1 + Math.sin(t * 4) * 0.4); earth.position.y = 0.95 + Math.sin(t * 0.7) * 0.07; });
    },

    city(g, c, up) {
      add(g, cyl(1.55, 1.4, 0.2, 56), mat.white(), [0, -0.9, 0]);
      const rnd = seeded(83);
      [[0, 0, 1.7], [-0.55, 0.2, 1.1], [0.55, -0.1, 1.35], [-0.25, -0.6, 0.9], [0.35, 0.58, 0.75], [-0.85, -0.3, 0.65], [0.95, 0.4, 0.55], [-0.4, 0.75, 0.5]].forEach(([x, z, h], i) => {
        const w = 0.27 + rnd() * 0.08;
        add(g, box(w, h, w), i % 2 ? mat.white() : mat.solid(0xbfe3fa), [x, -0.8 + h / 2, z]);
        for (let y = -0.62; y < -0.9 + h; y += 0.2) add(g, box(w + 0.012, 0.035, w + 0.012), mat.glow(c, 0.35), [x, y, z]);
        add(g, new T.IcosahedronGeometry(w * 0.55, 0), mat.solid(0x34d399, { flatShading: true }), [x, -0.76 + h, z]);
      });
      const loop = add(g, torus(1.27, 0.022), mat.glow(c), [0, -0.35, 0], [Math.PI / 2 - 0.12, 0, 0]);
      const pods = [0, 1, 2].map(() => add(g, sphere(0.085, 14), mat.glow(0xf59e0b, 0.6)));
      up((t) => pods.forEach((p, i) => {
        const a = t * 0.8 + i * 2.1;
        p.position.set(Math.cos(a) * 1.27, Math.sin(a) * 1.27, 0).applyEuler(loop.rotation).add(loop.position);
      }));
    },

    portal(g, c, up) {
      const rings = [1.35, 1.1, 0.86].map((r, i) => add(g, torus(r, 0.06 - i * 0.012), i === 1 ? mat.glow(c, 0.6) : mat.white()));
      add(g, new T.CircleGeometry(0.8, 56), mat.flat(0xbfe8ff, 0.22));
      const gem = add(g, new T.OctahedronGeometry(0.43, 0), mat.glass(0xd9f2ff, c, 0.4));
      add(gem, new T.OctahedronGeometry(0.2, 0), mat.glow(c, 0.8));
      g.add(halo(c, 2.4, 0.25));
      g.add(particles(80, [3, 3, 1.4], SKY, 0.045, seeded(89)));
      up((t) => {
        rings[0].rotation.y = t * 0.45;
        rings[1].rotation.x = t * 0.6;
        rings[2].rotation.set(t * 0.4, -t * 0.5, 0);
        gem.rotation.y = t * 0.8;
      });
    },

    turbine(g, c, up) {
      const rotors = [[-0.35, 0, 1], [0.8, -0.5, 0.68]].map(([x, z, s]) => {
        const w = group(g, [x, -0.95, z], [0, -0.28, 0]);
        add(w, cyl(0.035, 0.085, 1.7, 16), mat.white(), [0, 0.85, 0]);
        add(w, sphere(0.11), mat.solid(c), [0, 1.72, 0.04]);
        const r = group(w, [0, 1.72, 0.14]);
        for (let i = 0; i < 3; i++) {
          const arm = group(r, [0, 0, 0], [0, 0, (i * Math.PI * 2) / 3]);
          add(arm, sphere(0.5, 20), mat.white(), [0, 0.46, 0], [0, 0.35, 0], [0.16, 1, 0.045]);
        }
        w.scale.setScalar(s);
        return r;
      });
      add(g, sphere(1.55, 48), mat.solid(0x6ee7b7, { roughness: 0.8 }), [0, -1.2, -0.2], [0, 0, 0], [1, 0.2, 0.75]);
      g.add(particles(45, [3.2, 2, 1], c, 0.04, seeded(59)));
      up((t) => rotors.forEach((r, i) => { r.rotation.z = -t * (1.35 + i * 0.5); }));
    },

    crystal(g, c, up) {
      const main = add(g, new T.OctahedronGeometry(0.85, 0), mat.glass(0xd9f2ff, c, 0.28), [0, 0, 0], [0, 0, 0], [0.85, 1.45, 0.85]);
      add(main, new T.OctahedronGeometry(0.34, 0), mat.glow(c, 0.7));
      const edges = new T.LineSegments(new T.EdgesGeometry(main.geometry), mat.line(0xffffff, 0.9));
      main.add(edges);
      const shards = Array.from({ length: 6 }, (_, i) => add(g, new T.OctahedronGeometry(0.17, 0), mat.glass(0xffffff, i % 2 ? c : SKY, 0.45), [0, 0, 0], [0, 0, 0], [0.7, 1.4, 0.7]));
      add(g, torus(1.2, 0.012), mat.glow(LIGHT), [0, -0.2, 0], [1.8, 0, 0]);
      up((t) => {
        main.rotation.y = t * 0.45;
        shards.forEach((s, i) => {
          const a = t * 0.4 + (i / 6) * Math.PI * 2;
          s.position.set(Math.cos(a) * 1.2, Math.sin(t * 1.2 + i) * 0.4, Math.sin(a) * 0.9);
          s.rotation.y = -t;
        });
      });
    },

    planet(g, c, up) {
      const p = group(g, [0, 0, 0], [0.4, 0, -0.28]);
      const ball = group(p);
      add(ball, sphere(0.82, 48), mat.solid(c, { roughness: 0.65 }));
      [-0.42, -0.12, 0.26, 0.55].forEach((y, i) => add(ball, torus(Math.sqrt(0.6724 - y * y) + 0.004, 0.028 + (i % 2) * 0.018), mat.solid(i % 2 ? 0xffffff : LIGHT), [0, y, 0], [Math.PI / 2, 0, 0]));
      add(ball, sphere(0.14), mat.white(), [0.48, 0.2, 0.62]);
      [[1.18, 0.07, 0xbfe8ff], [1.36, 0.035, 0xffffff], [1.5, 0.014, c]].forEach(([r, w, col]) => add(p, torus(r, w), mat.glow(col, 0.3), [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 0.35]));
      const moon = add(g, sphere(0.17), mat.white());
      g.add(particles(70, [3.6, 3, 1.4], SKY, 0.035, seeded(67)));
      up((t) => {
        ball.rotation.y = t * 0.35;
        moon.position.set(Math.cos(t * 0.6) * 1.65, 0.55 + Math.sin(t * 0.6) * 0.3, Math.sin(t * 0.6) * 0.9);
      });
    }
  };

  /* Imagined (2027–2046) objects look like holograms: violet wire edges, a dashed
     halo and drifting light — a visual cue that backs up the text label. */
  function hologram(g, updaters) {
    const violet = 0x8b6cf0;
    const meshes = [];
    g.traverse((n) => { if (n.isMesh && n.material.isMeshStandardMaterial) meshes.push(n); });
    meshes.slice(0, 60).forEach((m) => {
      m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry, 28), mat.line(violet, 0.5)));
    });
    meshes.forEach((m) => {
      m.material.transparent = true;
      m.material.opacity = Math.min(m.material.opacity, 0.84);
      m.material.emissive.lerp(new T.Color(violet), 0.55);
      m.material.emissiveIntensity = Math.max(m.material.emissiveIntensity * 0.7, 0.2);
    });
    const pts = Array.from({ length: 129 }, (_, i) => { const a = (i / 128) * Math.PI * 2; return V(Math.cos(a) * 1.42, Math.sin(a) * 1.42, -0.35); });
    const ring = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineDashedMaterial({ color: violet, dashSize: 0.13, gapSize: 0.1, transparent: true, opacity: 0.85 }));
    ring.computeLineDistances();
    ring.userData.decor = true;
    g.add(ring);
    const dust = particles(36, [2.8, 2.8, 1], violet, 0.06, seeded(101));
    g.add(dust);
    updaters.push((t) => { ring.rotation.z = t * 0.15; dust.rotation.y = t * 0.2; });
  }

  function build(key, { color = '#0ea5e9', imagined = false } = {}) {
    T = window.THREE;
    const accent = new T.Color(color).getHex();
    const inner = new T.Group();
    const updaters = [];
    (BUILD[key] || BUILD.crystal)(inner, accent, (fn) => updaters.push(fn));

    /* centre and normalise so every model frames identically */
    inner.updateMatrixWorld(true);
    const bounds = new T.Box3();
    inner.traverse((n) => { if (n.isMesh) bounds.expandByObject(n); });
    const size = bounds.getSize(new T.Vector3());
    const centre = bounds.getCenter(new T.Vector3());
    const scale = 2.55 / Math.max(size.x, size.y, size.z * 0.8, 0.001);

    if (imagined) hologram(inner, updaters);

    const fit = new T.Group();
    fit.add(inner);
    inner.scale.setScalar(scale);
    inner.position.copy(centre).multiplyScalar(-scale);
    const outer = new T.Group();
    outer.add(fit);
    outer.userData.update = (t) => updaters.forEach((fn) => fn(t));
    return outer;
  }

  M.models = { build, keys: Object.keys(BUILD), dottedGlobe };
})(window.MUSEUM);
