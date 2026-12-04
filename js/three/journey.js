/* The home page time corridor. The camera flies from the hero portal through the
   eras 2006 → 2046; objects beyond the 2026 gate turn into violet holograms.
   Stations are built only when the camera gets close to them. */
window.MUSEUM = window.MUSEUM || {};
(function (M) {
  let T = null;
  const GAP = 16;

  /* index = scroll scene; side: +1 objects on the reading-end side, -1 start side, 0 centred */
  const STATIONS = [
    { kind: 'hero', side: 1 },
    { kind: 'era', side: 1, imagined: false, models: [['dna', '#f0648c'], ['phone', '#0ea5e9'], ['rover', '#6c7cf5']] },
    { kind: 'era', side: -1, imagined: false, models: [['telescope', '#8b6cf0'], ['drone', '#f97352'], ['solar', '#f5a524']] },
    { kind: 'gate', side: 0 },
    { kind: 'era', side: 1, imagined: true, models: [['tree', '#10b981'], ['drop', '#0ea5e9'], ['reactor', '#f5a524']] },
    { kind: 'era', side: -1, imagined: true, models: [['habitat', '#6c7cf5'], ['city', '#0891b2'], ['eye', '#f0648c']] },
    { kind: 'finale', side: 0 }
  ];

  function create(canvas) {
    if (!M.three.supported) return null;
    T = window.THREE;
    const { mat, particles, halo, seeded } = M.three;
    let narrow = canvas.clientWidth < 760;
    let layoutDirty = true;
    const stage = M.three.stage(canvas, {
      fov: 40,
      onResize: (w, h, camera) => { narrow = w < 760; camera.fov = narrow ? 50 : 40; camera.updateProjectionMatrix(); layoutDirty = true; }
    });
    if (!stage) return null;
    const { scene, camera } = stage;
    let target = 0;
    let pos = 0;

    const stations = STATIONS.map((spec, i) => {
      const node = new T.Group();
      node.position.z = -i * GAP;
      scene.add(node);
      return { spec, node, built: false, parts: [] };
    });

    /* corridor: rings and light dust along the whole path */
    const corridor = new T.Group();
    scene.add(corridor);
    const rings = [];
    const length = GAP * (STATIONS.length - 1);
    const glassA = mat.glass(0xcdeaff, 0x0ea5e9, 0.02);
    const glassB = mat.glass(0xe4dcff, 0x8b6cf0, 0.03);
    const ringGeo = new T.TorusGeometry(5.4, 0.05, 8, 96);
    const hexGeo = new T.TorusGeometry(5.4, 0.05, 8, 6);
    for (let z = -9, n = 0; z > -length - 4; z -= GAP / 3, n++) {
      const imagined = z < -3 * GAP;
      const ring = new T.Mesh(imagined ? hexGeo : ringGeo, imagined ? glassB : glassA);
      ring.position.z = z;
      corridor.add(ring);
      rings.push({ ring, n });
    }
    const dust = particles(narrow ? 420 : 1100, [24, 15, length + 30], 0x38bdf8, 0.07, seeded(201));
    dust.position.z = -length / 2;
    corridor.add(dust);
    const violetDust = particles(narrow ? 120 : 300, [20, 12, length / 2], 0x8b6cf0, 0.08, seeded(203));
    violetDust.position.z = -length * 0.76;
    corridor.add(violetDust);

    function buildHero(s) {
      const world = new T.Group();
      const globe = M.models.dottedGlobe(1.55);
      globe.rotation.set(0.28, -0.55, 0.05);
      world.add(globe);
      world.add(halo(0x7dd3fc, 5.4, 0.22));
      const portal = [[2.05, 0.05, 0.34], [2.42, 0.028, 0.12], [2.85, 0.085, 0.06]].map(([r, w, o], i) => {
        const g = new T.Group();
        g.add(new T.Mesh(new T.TorusGeometry(r, w, 16, 120), mat.glass(0xbfe8ff, 0x0284c7, o)));
        const bead = new T.Mesh(new T.SphereGeometry(0.08 + i * 0.02, 16, 12), mat.glow(i === 1 ? 0xf59e0b : 0x0ea5e9, 0.65));
        bead.position.x = r;
        g.add(bead);
        g.rotation.set(1.15 + i * 0.5, 0.35 - i * 0.55, 0);
        world.add(g);
        return g;
      });
      const shards = [[-2.7, 1.5, 0.3], [2.6, -1.6, 0.6], [2.2, 1.9, -0.8], [-2.2, -1.7, -0.4], [3.1, 0.4, -1.4]].map(([x, y, z], i) => {
        const geo = i % 2 ? new T.BoxGeometry(0.46, 0.46, 0.46) : new T.OctahedronGeometry(0.34, 0);
        const m = new T.Mesh(geo, mat.glass(0xd9f2ff, 0x0ea5e9, 0.2));
        m.add(new T.LineSegments(new T.EdgesGeometry(geo), mat.line(0x38bdf8, 0.7)));
        m.position.set(x, y, z);
        world.add(m);
        return { m, y, i };
      });
      s.node.add(world);
      s.world = world;
      s.update = (t, p) => {
        globe.rotation.y = -0.55 + t * 0.13 + p * 2.6 + M.three.pointer.x * 0.5;
        globe.rotation.x = 0.28 + M.three.pointer.y * 0.22;
        portal.forEach((g, i) => {
          g.rotation.x = 1.15 + i * 0.5 + t * (0.13 + i * 0.05) * (i % 2 ? -1 : 1) + p * 1.8;
          g.rotation.y = 0.35 - i * 0.55 + t * 0.09 + p * (i - 1) * 1.4;
          g.scale.setScalar(1 + p * (0.35 + i * 0.28));
        });
        shards.forEach(({ m, y, i }) => { m.rotation.set(t * 0.4 + i + p * 4, t * 0.3 + p * 3, 0); m.position.y = y + Math.sin(t * 0.8 + i * 1.6) * 0.2; });
      };
      s.place = () => {
        const side = M.isRTL() ? -1 : 1;
        world.position.set(narrow ? 0 : side * 2.55, narrow ? 1.42 : -0.05, 0);
        world.scale.setScalar(narrow ? 0.56 : Math.min(1, camera.aspect / 1.65 + 0.08));
      };
    }

    function buildEra(s) {
      const items = s.spec.models.map(([key, color], k) => {
        const holder = new T.Group();
        const model = M.models.build(key, { color, imagined: s.spec.imagined });
        holder.add(model);
        s.node.add(holder);
        return { holder, model, k, base: [0, 0, 0], size: 1 };
      });
      s.update = (t, p, near) => {
        items.forEach((it) => {
          it.model.userData.update(t + it.k);
          const spread = 1 + Math.abs(near) * (0.8 + it.k * 0.5);
          it.holder.position.set(it.base[0] * spread, it.base[1] * spread + Math.sin(t * 0.7 + it.k * 2) * 0.1, it.base[2] - Math.abs(near) * it.k * 2.5);
          it.holder.rotation.set(0.08 + M.three.pointer.y * 0.12, near * 2.4 + Math.sin(t * 0.3 + it.k) * 0.3 + M.three.pointer.x * 0.25, 0);
          it.holder.scale.setScalar(it.size * (1 - Math.min(Math.abs(near), 1) * 0.25));
        });
      };
      s.place = () => {
        const side = s.spec.side * (M.isRTL() ? -1 : 1);
        const f = Math.min(1, camera.aspect / 1.65 + 0.08);
        const layout = narrow
          ? [[0, 1.5, 0, 0.74], [-1.25, 2.75, -2.5, 0.44], [1.3, 2.7, -3, 0.42]]
          : [[side * 2.55 * f, 0.05, 0, 1.18 * f], [side * 4.3 * f, 1.85, -2.6, 0.62 * f], [side * 1.15 * f, -1.9, -1.4, 0.55 * f]];
        items.forEach((it, i) => { it.base = layout[i].slice(0, 3); it.size = layout[i][3]; });
      };
    }

    function buildGate(s) {
      const g = new T.Group();
      s.node.add(g);
      const frames = [3.15, 3.55, 4.05].map((r, i) => {
        const m = new T.Mesh(new T.TorusGeometry(r, [0.14, 0.025, 0.05][i], 16, 128), i === 1 ? mat.glow(0x8b6cf0, 0.6) : mat.glass(0xcfeaff, i ? 0x8b6cf0 : 0x0ea5e9, 0.3));
        g.add(m);
        return m;
      });
      const ticks = new T.Group();
      for (let i = 0; i < 41; i++) {
        const a = (i / 41) * Math.PI * 2;
        const tick = new T.Mesh(new T.BoxGeometry(0.05, i <= 20 ? 0.3 : 0.2, 0.05), mat.glow(i <= 20 ? 0x0ea5e9 : 0x8b6cf0, 0.7));
        tick.position.set(Math.cos(Math.PI / 2 - a) * 3.34, Math.sin(Math.PI / 2 - a) * 3.34, 0);
        tick.rotation.z = -a;
        ticks.add(tick);
      }
      g.add(ticks);
      s.update = (t, p, near) => {
        frames[0].rotation.y = Math.sin(t * 0.4) * 0.12 + near * 0.8;
        frames[1].rotation.x = near * 1.4;
        frames[2].rotation.set(near, -near * 1.2, t * 0.1);
        ticks.rotation.z = t * 0.06 + near * 2;
      };
      s.place = () => { g.scale.setScalar(narrow ? 0.52 : Math.min(1, camera.aspect / 1.5)); g.position.y = narrow ? 0.3 : 0; };
    }

    function buildFinale(s) {
      const core = new T.Group();
      s.node.add(core);
      const portal = M.models.build('portal', { color: '#0ea5e9' });
      portal.scale.setScalar(1.25);
      core.add(portal);
      const around = M.data.halls.slice(0, 7).map((hall) => {
        const m = M.models.build(hall.model, { color: hall.color });
        const holder = new T.Group();
        holder.add(m);
        holder.scale.setScalar(0.42);
        core.add(holder);
        return { holder, m };
      });
      s.update = (t, p, near) => {
        portal.userData.update(t);
        around.forEach(({ holder, m }, i) => {
          const a = (i / around.length) * Math.PI * 2 + t * 0.12 + near * 1.5;
          const r = 3.55 + Math.abs(near) * 3;
          m.userData.update(t + i);
          holder.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.66, Math.sin(a * 2) * 0.4);
          holder.rotation.y = Math.sin(t * 0.4 + i) * 0.4;
        });
      };
      s.place = () => {
        core.scale.setScalar(narrow ? 0.48 : Math.min(1.2, camera.aspect / 1.3));
        core.position.set(0, narrow ? 1.35 : 0.2, -3.4);
      };
    }

    const BUILDERS = { hero: buildHero, era: buildEra, gate: buildGate, finale: buildFinale };

    stage.onFrame((t, dt) => {
      pos += (target - pos) * (M.reducedMotion() ? 1 : Math.min(1, dt * 7));
      const px = M.reducedMotion() ? 0 : M.three.pointer.x;
      const py = M.reducedMotion() ? 0 : M.three.pointer.y;
      camera.position.set(px * 0.28, -py * 0.2, 8 - pos * GAP);
      camera.rotation.set(-py * 0.012, -px * 0.022, Math.sin(pos * Math.PI) * 0.018);
      stations.forEach((s, i) => {
        const near = pos - i;
        /* the next station emerges only during the second half of the approach,
           so distant objects never compete with the text being read */
        const gate = s.spec.kind === 'gate';
        const from = gate ? -0.8 : -0.72;
        if (!s.built && near > -1.6 && near < 1) { BUILDERS[s.spec.kind](s); s.built = true; s.place(); }
        s.node.visible = s.built && near > from && near < 0.62;
        if (!s.node.visible) return;
        s.node.scale.setScalar(gate ? 1 : 0.15 + 0.85 * M.smooth(M.clamp((near - from) / 0.55)));
        s.update(t, M.clamp(near, -1, 1), near);
      });
      if (layoutDirty) { stations.forEach((s) => s.built && s.place()); layoutDirty = false; }
      rings.forEach(({ ring, n }) => { ring.rotation.z = t * 0.05 * (n % 2 ? 1 : -1) + pos * 0.9 * (n % 3 ? 1 : -1); });
      dust.rotation.z = pos * 0.12 + t * 0.008;
      violetDust.rotation.z = -pos * 0.16;
    });

    return {
      stage,
      setPosition(value) { target = value; stage.invalidate(); },
      relayout() { layoutDirty = true; stage.invalidate(); },
      dispose() { stage.dispose(); }
    };
  }

  M.journey = { create, count: STATIONS.length };
})(window.MUSEUM);
