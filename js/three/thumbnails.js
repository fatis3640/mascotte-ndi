/* Card "photography": each <img data-model> is rendered once from its 3D model by
   a single offscreen renderer, only when the card approaches the viewport.
   No image files to download, and only one extra WebGL context. */
window.MUSEUM = window.MUSEUM || {};
(function (M) {
  const cache = new Map();
  const queue = [];
  let studio = null;
  let busy = false;
  let observer = null;

  function createStudio() {
    const T = window.THREE;
    const canvas = document.createElement('canvas');
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setSize(480, 360, false);
    renderer.setClearColor(0x000000, 0);
    const scene = new T.Scene();
    M.three.lights(scene);
    const camera = new T.PerspectiveCamera(32, 4 / 3, 0.1, 50);
    camera.position.set(0, 0.5, 5.6);
    camera.lookAt(0, 0, 0);
    return { canvas, renderer, scene, camera };
  }

  const pause = () => new Promise((resolve) => setTimeout(resolve, 0));

  /* PNG/WebP encoding happens off the main thread; the data URL is only a fallback */
  function encode(canvas) {
    return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/webp', 0.9)), 'image/webp', 0.9));
  }

  async function shoot(model, tint, status) {
    const key = model + tint + status;
    if (cache.has(key)) return cache.get(key);
    if (!studio) { studio = createStudio(); await pause(); }
    const object = M.models.build(model, { color: tint, imagined: status === 'imagined' });
    object.userData.update(1.35);
    studio.scene.add(object);
    if (!cache.size) { studio.renderer.compile(studio.scene, studio.camera); await pause(); }
    studio.renderer.render(studio.scene, studio.camera);
    const encoded = encode(studio.canvas);
    studio.scene.remove(object);
    M.three.disposeTree(object);
    const url = await encoded;
    cache.set(key, url);
    return url;
  }

  /* one picture per frame, each in its own task so it never piles onto the scene's frame */
  const next = () => requestAnimationFrame(() => setTimeout(work, 0));

  async function work() {
    const img = queue.shift();
    if (!img) { busy = false; return; }
    if (img.isConnected && M.three.supported) {
      try {
        const url = await shoot(img.dataset.model, img.dataset.tint, img.dataset.status || 'real');
        img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
        img.src = url;
      } catch (error) {
        console.warn('[museum] thumbnail failed:', img.dataset.model, error);
      }
    }
    next();
  }

  function scan(root = document) {
    M.$$('img[data-model]:not([data-queued])', root).forEach((img) => observer.observe(img));
  }

  M.thumbs = {
    init() {
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          entry.target.dataset.queued = '1';
          queue.push(entry.target);
        });
        if (!busy && queue.length) { busy = true; M.afterPaint(next); }
      }, { rootMargin: '400px 200px' });
      M.on('content', (e) => scan(e.detail.root));
    },
    /* markup helper */
    img(model, tint, alt, status = 'real', cls = '') {
      return `<img class="${cls}" src="${M.thumbs.blank}" alt="${M.esc(alt)}" data-model="${model}" data-tint="${tint}" data-status="${status}" width="480" height="360" decoding="async">`;
    },
    blank: 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
  };
  M.thumbs.init();
})(window.MUSEUM);
