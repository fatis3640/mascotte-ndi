/* Shared Three.js plumbing: stages that only render while visible, materials and
   small geometry helpers. If WebGL is unavailable every caller degrades to the
   static design (gradients and icons). */
window.MUSEUM = window.MUSEUM || {};
(function (M) {
  let THREE = window.THREE;

  /* The 3D library is by far the biggest file, so it is fetched only after the first
     paint; everything that needs it goes through M.afterPaint. If it cannot be
     loaded, callers fall back exactly as they do without WebGL. */
  const source = M.url('assets/vendor/three.min.js');
  M.prepare = () => THREE ? null : new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = source;
    script.onload = () => { THREE = window.THREE; resolve(); };
    script.onerror = resolve;
    document.head.appendChild(script);
  });

  /* asked on first use: creating a context starts the GPU, too costly for script load */
  let webgl = null;
  function supported() {
    if (webgl === null) {
      try {
        const c = document.createElement('canvas');
        webgl = Boolean(THREE && (c.getContext('webgl2') || c.getContext('webgl')));
      } catch (e) { webgl = false; }
    }
    return webgl;
  }

  const dprCap = () => Math.min(window.devicePixelRatio || 1, M.isSmall() ? 1.35 : 1.75);

  function lights(scene) {
    scene.add(new THREE.HemisphereLight(0xffffff, 0x7fb8e6, 0.82));
    const key = new THREE.DirectionalLight(0xffffff, 0.62);
    key.position.set(3, 5, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.45);
    rim.position.set(-5, -1, -3);
    scene.add(rim);
  }

  const GLASS_VERTEX = `
    varying vec3 vN; varying vec3 vV;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal);
      vV = -mv.xyz;
      gl_Position = projectionMatrix * mv;
    }`;
  const GLASS_FRAGMENT = `
    uniform vec3 uColor; uniform vec3 uEdge; uniform float uOpacity; uniform float uFade;
    varying vec3 vN; varying vec3 vV;
    void main() {
      vec3 n = normalize(vN); vec3 v = normalize(vV);
      if (!gl_FrontFacing) n = -n;
      float f = pow(1.0 - clamp(abs(dot(n, v)), 0.0, 1.0), 2.2);
      float spec = pow(max(dot(reflect(-normalize(vec3(.45, .75, .55)), n), v), 0.0), 36.0);
      float band = pow(max(dot(reflect(-normalize(vec3(-.7, -.2, .5)), n), v), 0.0), 8.0);
      vec3 col = mix(uColor, uEdge, f) + spec * .9 + band * .18;
      gl_FragColor = vec4(col, clamp(uOpacity + f * .62 + spec * .7 + band * .12, 0.0, 1.0) * uFade);
    }`;

  const mat = {
    solid(color, opts = {}) {
      return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.38, metalness: 0.08 }, opts));
    },
    white: (opts) => mat.solid(0xf4faff, Object.assign({ roughness: 0.3 }, opts)),
    metal: (color = 0xcfe3f2) => mat.solid(color, { metalness: 0.55, roughness: 0.28, emissive: 0x16304a, emissiveIntensity: 0.25 }),
    glow: (color, intensity = 0.55) => mat.solid(color, { emissive: color, emissiveIntensity: intensity, roughness: 0.3 }),
    flat: (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, side: THREE.DoubleSide, depthWrite: opacity >= 1 }),
    glass(color = 0xbfe8ff, edge = 0x0ea5e9, opacity = 0.1) {
      return new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(color) }, uEdge: { value: new THREE.Color(edge) }, uOpacity: { value: opacity }, uFade: { value: 1 } },
        vertexShader: GLASS_VERTEX, fragmentShader: GLASS_FRAGMENT, transparent: true, depthWrite: false, side: THREE.DoubleSide
      });
    },
    line: (color, opacity = 0.7) => new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
    points(color, size = 0.05, opacity = 0.9) {
      return new THREE.PointsMaterial({ color, size, map: dotTexture(), transparent: true, opacity, depthWrite: false, sizeAttenuation: true });
    }
  };

  let dot = null;
  function dotTexture() {
    if (dot) return dot;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.45, 'rgba(255,255,255,.95)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    dot = new THREE.CanvasTexture(c);
    return dot;
  }

  function halo(color, size, opacity = 0.35) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color, transparent: true, opacity, depthWrite: false }));
    sprite.scale.set(size, size, 1);
    return sprite;
  }

  function particles(count, spread, color, size, random = Math.random) {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (random() - 0.5) * spread[0];
      pos[i * 3 + 1] = (random() - 0.5) * spread[1];
      pos[i * 3 + 2] = (random() - 0.5) * spread[2];
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return new THREE.Points(geo, mat.points(color, size, 0.75));
  }

  function disposeTree(object) {
    object.traverse((node) => {
      if (node.geometry) node.geometry.dispose();
      const materials = Array.isArray(node.material) ? node.material : node.material ? [node.material] : [];
      materials.forEach((m) => {
        if (m.map && m.map !== dot) m.map.dispose();
        m.dispose();
      });
    });
  }

  /* A renderer bound to one canvas. The loop runs only while the canvas is on
     screen and the tab is visible; with reduced motion it renders on demand. */
  function stage(canvas, { fov = 35, onResize } = {}) {
    if (!supported()) return null;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) { return null; }
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);
    camera.position.set(0, 0, 8);
    lights(scene);

    const callbacks = [];
    let visible = true;
    let frame = 0;
    let last = 0;
    let time = 0;
    let disposed = false;

    /* Before the first frames the shaders are compiled one object kind per frame,
       so a cold GPU never freezes the page in a single long one. */
    let ready = false;
    let kinds = null;
    function warm() {
      if (!kinds) {
        callbacks.forEach((fn) => fn(0, 0));
        const found = new Map();
        scene.traverseVisible((o) => { if (o.material) found.set([o.type, o.material.type, o.material.side, o.material.transparent, Boolean(o.material.map)].join(), o); });
        kinds = Array.from(found.values());
        return true;
      }
      const object = kinds.pop();
      if (!object) return false;
      const bench = new THREE.Scene();
      lights(bench);
      bench.add(object.clone(false));
      renderer.compile(bench, camera);
      return true;
    }

    function draw(now) {
      frame = 0;
      if (disposed) return;
      if (!ready) {
        if (warm()) { setTimeout(request, 0); return; }
        ready = true;
      }
      const dt = Math.min((now - last) / 1000 || 0.016, 0.05);
      last = now;
      if (!M.reducedMotion()) time += dt;
      callbacks.forEach((fn) => fn(time, M.reducedMotion() ? 1 : dt));
      renderer.render(scene, camera);
      if (visible && !document.hidden && !M.reducedMotion()) request();
    }
    function request() { if (!frame && !disposed) frame = requestAnimationFrame(draw); }

    function resize() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(dprCap());
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (onResize) onResize(w, h, camera);
      request();
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) { last = performance.now(); request(); } });
    io.observe(canvas);
    const onVisibility = () => { if (!document.hidden && visible) { last = performance.now(); request(); } };
    const onWake = () => request();
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('museum:motion', onWake);
    document.addEventListener('museum:theme', onWake);
    const onLost = (e) => e.preventDefault();
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onWake);

    const api = {
      renderer, scene, camera, canvas,
      get visible() { return visible; },
      onFrame(fn) { callbacks.push(fn); request(); },
      invalidate: request,
      resize,
      dispose() {
        if (disposed) return;
        disposed = true;
        cancelAnimationFrame(frame);
        ro.disconnect();
        io.disconnect();
        document.removeEventListener('visibilitychange', onVisibility);
        document.removeEventListener('museum:motion', onWake);
        document.removeEventListener('museum:theme', onWake);
        canvas.removeEventListener('webglcontextlost', onLost);
        canvas.removeEventListener('webglcontextrestored', onWake);
        disposeTree(scene);
        renderer.dispose();
        renderer.forceContextLoss();
      }
    };
    resize();
    return api;
  }

  /* pointer position in [-1, 1], shared by all scenes */
  const pointer = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  /* deterministic random numbers so scenes and thumbnails look the same on every visit */
  const seeded = (seed = 7) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  M.three = { get supported() { return supported(); }, stage, mat, halo, particles, lights, pointer, seeded, disposeTree, dotTexture };
})(window.MUSEUM);
