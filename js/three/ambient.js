/* Calm floating geometry behind page headers: glass spheres, rings, cubes,
   crystals and light particles, optionally with a featured museum object.
   Markup: <canvas class="ambient" data-ambient="mix" data-color="#0ea5e9" data-feature="rocket"> */
window.MUSEUM = window.MUSEUM || {};
(function (M) {
  let T = null;
  const mounted = new Map();

  /* variant -> [type, x, y, depth, size]  (x, y as fractions of the visible area) */
  const VARIANTS = {
    mix: [['sphere', -0.43, 0.25, -1, 0.5], ['ring', 0.4, 0.3, -2, 0.75], ['cube', -0.36, -0.32, -1.5, 0.42], ['crystal', 0.45, -0.3, 0, 0.36], ['sphere', 0.08, 0.42, -4, 0.35], ['ring', -0.2, -0.45, -4, 0.55]],
    rings: [['ring', 0.42, 0.18, -1, 1.15], ['ring', -0.44, -0.2, -2, 0.8], ['ring', 0.12, -0.42, -4, 0.55], ['sphere', -0.34, 0.34, -2, 0.34], ['sphere', 0.46, -0.34, 0, 0.22]],
    crystals: [['crystal', -0.43, 0.22, -1, 0.55], ['crystal', 0.43, -0.22, -0.5, 0.42], ['crystal', 0.3, 0.36, -3, 0.38], ['cube', -0.3, -0.36, -2, 0.36], ['ring', 0.46, 0.3, -3, 0.65]],
    bubbles: [['sphere', -0.45, 0.1, -1, 0.62], ['sphere', 0.43, 0.28, -2, 0.5], ['sphere', 0.34, -0.36, 0, 0.28], ['sphere', -0.28, -0.4, -3, 0.38], ['sphere', -0.2, 0.42, -4, 0.3], ['ring', 0.46, -0.12, -4, 0.7]],
    cubes: [['cube', -0.43, 0.24, -1, 0.55], ['cube', 0.44, -0.24, -1, 0.48], ['cube', 0.24, 0.38, -4, 0.45], ['cube', -0.32, -0.36, -3, 0.35], ['sphere', 0.46, 0.2, -2, 0.3]]
  };

  function shape(type, color) {
    const { mat } = M.three;
    const g = new T.Group();
    const add = (geo, m) => { const mesh = new T.Mesh(geo, m); g.add(mesh); return mesh; };
    if (type === 'sphere') {
      add(new T.SphereGeometry(1, 40, 30), mat.glass(0xd9f2ff, color, 0.07));
    } else if (type === 'ring') {
      add(new T.TorusGeometry(1, 0.085, 16, 90), mat.glass(0xbfe8ff, color, 0.34));
      add(new T.TorusGeometry(0.74, 0.012, 8, 90), mat.glow(0x7dd3fc, 0.55));
    } else if (type === 'cube') {
      const geo = new T.BoxGeometry(1.35, 1.35, 1.35);
      add(geo, mat.glass(0xd9f2ff, color, 0.09));
      g.add(new T.LineSegments(new T.EdgesGeometry(geo), mat.line(0x38bdf8, 0.65)));
    } else {
      const geo = new T.OctahedronGeometry(1, 0);
      add(geo, mat.glass(0xbfe8ff, color, 0.24)).scale.y = 1.45;
      const edges = new T.LineSegments(new T.EdgesGeometry(geo), mat.line(0x7dd3fc, 0.75));
      edges.scale.y = 1.45;
      g.add(edges);
    }
    return g;
  }

  function mount(canvas) {
    T = window.THREE;
    const color = new T.Color(canvas.dataset.color || '#0ea5e9').getHex();
    const items = [];
    let view = { w: 10, h: 6 };
    let feature = null;
    let dust = null;
    const stage = M.three.stage(canvas, { fov: 34, onResize: layout });
    if (!stage) return;

    function layout(w, h, camera) {
      const height = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
      view = { w: height * camera.aspect, h: height };
      queueMicrotask(place);
    }
    function place() {
      const narrow = canvas.clientWidth < 760;
      items.forEach((item) => {
        /* on phones the shapes move to the very edges so they never sit on the text */
        item.base = [item.spec[1] * view.w * (narrow ? 1.22 : 1), item.spec[2] * view.h, item.spec[3]];
        item.node.scale.setScalar(item.spec[4] * Math.min(1, 0.45 + view.w / 16) * (narrow ? 0.7 : 1));
      });
      if (feature) {
        const side = M.isRTL() ? -1 : 1;
        feature.base = narrow ? [0, view.h * 0.5 - 1.35, 0] : [side * view.w * 0.27, -0.15, 0.4];
        feature.node.scale.setScalar(narrow ? Math.min(0.72, view.w / 4.4) : Math.min(1.35, view.w / 8.4));
      }
    }

    (VARIANTS[canvas.dataset.ambient] || VARIANTS.mix).forEach((spec, i) => {
      if (canvas.clientWidth < 760 && i > 3) return;
      const node = shape(spec[0], color);
      stage.scene.add(node);
      items.push({ node, spec, base: [0, 0, 0], seed: i * 1.7 });
    });
    dust = M.three.particles(canvas.clientWidth < 760 ? 60 : 150, [16, 9, 6], color, 0.055, M.three.seeded(111));
    stage.scene.add(dust);
    if (canvas.dataset.feature && M.models) {
      const node = new T.Group();
      const model = M.models.build(canvas.dataset.feature, { color: canvas.dataset.color || '#0ea5e9', imagined: canvas.dataset.imagined === 'true' });
      node.add(model);
      stage.scene.add(node);
      feature = { node, model, base: [0, 0, 0] };
    }
    place();

    let eased = 0;
    let px = 0;
    let py = 0;
    stage.onFrame((t, dt) => {
      const still = M.reducedMotion();
      const rect = canvas.getBoundingClientRect();
      const progress = still ? 0 : M.clamp(-rect.top / Math.max(rect.height, 1), 0, 1.5);
      const k = still ? 1 : Math.min(1, dt * 5);
      eased += (progress - eased) * k;
      px += ((still ? 0 : M.three.pointer.x) - px) * k * 0.6;
      py += ((still ? 0 : M.three.pointer.y) - py) * k * 0.6;
      items.forEach(({ node, base, seed, spec }) => {
        const depth = 1 / (1 + Math.abs(spec[3]) * 0.3);
        node.position.set(
          base[0] + px * 0.45 * depth,
          base[1] + Math.sin(t * 0.5 + seed) * 0.2 - py * 0.3 * depth + eased * (1.4 + depth * 2.2),
          base[2] + eased * (seed % 2 ? 1.6 : -1.6)
        );
        node.rotation.set(t * 0.12 + seed + eased * 2.2, t * 0.17 + seed + eased * 2.8, Math.sin(t * 0.2 + seed) * 0.3);
      });
      dust.rotation.y = t * 0.025 + eased * 0.45;
      dust.position.y = eased * 1.2;
      if (feature) {
        feature.model.userData.update(t);
        feature.node.position.set(feature.base[0] + px * 0.18, feature.base[1] + Math.sin(t * 0.7) * 0.08 + eased * 1.1, feature.base[2]);
        feature.node.rotation.set(py * 0.18 + 0.08, Math.sin(t * 0.25) * 0.25 + px * 0.35 + eased * 2.4, 0);
        feature.node.position.z = feature.base[2] - eased * 1.5;
      }
    });

    mounted.set(canvas, { stage, place });
  }

  function scan() {
    if (!M.three.supported) return;
    M.$$('canvas[data-ambient]').forEach((canvas) => { if (!mounted.has(canvas)) mount(canvas); });
    mounted.forEach((entry, canvas) => {
      if (!canvas.isConnected) { entry.stage.dispose(); mounted.delete(canvas); } else { entry.place(); entry.stage.invalidate(); }
    });
  }

  M.on('content', () => M.afterPaint(scan));
})(window.MUSEUM);
