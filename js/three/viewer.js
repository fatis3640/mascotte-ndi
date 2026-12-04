/* Interactive 3D viewer for one exhibit: drag or use the arrow keys to rotate,
   buttons for the same actions, gentle auto-rotation when motion is allowed. */
window.MUSEUM = window.MUSEUM || {};
(function (M) {
  function create(host, { model, color, status = 'real', label = '', controls = true } = {}) {
    host.classList.add('viewer');
    host.innerHTML = `
      <canvas tabindex="0" role="img" aria-label="${M.esc(label + ' — ' + M.t('viewer.hint'))}"></canvas>
      ${controls ? `<div class="viewer__controls" role="group" aria-label="${M.esc(M.t('viewer.controls'))}">
        <button type="button" class="icon-btn" data-turn="-1" aria-label="${M.esc(M.t('viewer.left'))}">${M.icon('chevron-left')}</button>
        <button type="button" class="icon-btn" data-reset aria-label="${M.esc(M.t('viewer.reset'))}">${M.icon('rotate-3d')}</button>
        <button type="button" class="icon-btn" data-turn="1" aria-label="${M.esc(M.t('viewer.right'))}">${M.icon('chevron-right')}</button>
      </div>` : ''}`;
    const canvas = host.querySelector('canvas');
    let attached = null;
    let wanted = null;
    let disposed = false;
    M.afterPaint(() => { if (!disposed) attached = attach(host, canvas, wanted || { model, color, status, label }, { color, label }); });

    return {
      set(next) {
        if (attached) { attached.set(next); return; }
        wanted = next;
        canvas.setAttribute('aria-label', (next.label || label) + ' — ' + M.t('viewer.hint'));
      },
      dispose() { disposed = true; if (attached) attached.dispose(); }
    };
  }

  function attach(host, canvas, first, { color, label }) {
    const T = window.THREE;
    const stage = M.three.supported && M.three.stage(canvas, {
      fov: 32,
      onResize: (w, h, camera) => { camera.position.set(0, 0.35, Math.max(5.9, 5.6 / Math.max(camera.aspect, 0.45))); camera.lookAt(0, 0, 0); }
    });
    if (!stage) {
      host.innerHTML = `<div class="viewer__fallback" role="img" aria-label="${M.esc(label)}">${M.icon('sparkles')}<p>${M.esc(M.t('viewer.unsupported'))}</p></div>`;
      return { set() {}, dispose() {} };
    }

    const turntable = new T.Group();
    stage.scene.add(turntable);
    stage.scene.add(M.three.particles(70, [9, 6, 4], new T.Color(color).getHex(), 0.045, M.three.seeded(5)));
    let current = null;
    let rotY = 0;
    let rotX = 0;
    let targetY = 0;
    let targetX = 0;
    let appear = 0;
    let drag = null;

    function set(next) {
      if (current) { turntable.remove(current); M.three.disposeTree(current); }
      current = M.models.build(next.model, { color: next.color, imagined: next.status === 'imagined' });
      turntable.add(current);
      appear = M.reducedMotion() ? 1 : 0;
      targetY = 0;
      targetX = 0;
      rotY = M.reducedMotion() ? 0 : -1.6;
      canvas.setAttribute('aria-label', (next.label || label) + ' — ' + M.t('viewer.hint'));
      stage.invalidate();
    }
    set(first);

    stage.onFrame((t, dt) => {
      const k = M.reducedMotion() ? 1 : Math.min(1, dt * 6);
      if (!drag && !M.reducedMotion()) targetY += dt * 0.22;
      rotY += (targetY - rotY) * k;
      rotX += (targetX - rotX) * k;
      appear += (1 - appear) * (M.reducedMotion() ? 1 : Math.min(1, dt * 4));
      turntable.rotation.set(rotX, rotY, 0);
      turntable.scale.setScalar(0.4 + appear * 0.6);
      current.userData.update(t);
    });

    const turn = (dy, dx = 0) => { targetY += dy; targetX = M.clamp(targetX + dx, -0.9, 0.9); stage.invalidate(); };
    canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', (e) => {
      if (!drag) return;
      turn((e.clientX - drag.x) * 0.011, (e.clientY - drag.y) * 0.006);
      drag = { x: e.clientX, y: e.clientY };
    });
    const release = () => { drag = null; };
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);
    canvas.addEventListener('keydown', (e) => {
      const moves = { ArrowLeft: [-0.35, 0], ArrowRight: [0.35, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] };
      if (moves[e.key]) { e.preventDefault(); turn(...moves[e.key]); }
    });
    const click = (e) => {
      const b = e.target.closest('[data-turn]');
      if (b) turn(Number(b.dataset.turn) * 0.8);
      if (e.target.closest('[data-reset]')) { targetY = 0; targetX = 0; rotY = 0; rotX = 0; stage.invalidate(); }
    };
    host.addEventListener('click', click);

    return {
      set,
      dispose() { host.removeEventListener('click', click); stage.dispose(); }
    };
  }

  M.viewer = { create };
})(window.MUSEUM);
