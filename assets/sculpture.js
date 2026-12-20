// The curve is a trefoil. Sweep a partial circle along its tangent, twisting
// the section twice to get a continuous family of closed strands.
(() => {
  const plot = document.querySelector('.plot');
  const canvas = plot.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const controls = document.querySelector('.model-controls');
  const orbit = document.querySelector('#satellite');
  const motion = document.querySelector('#motion');
  const reset = document.querySelector('#reset');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const { PI, sin, cos } = Math;
  const TAU = 2 * PI;
  const strands = 69;
  const samples = 320;
  const start = { pitch: .35, yaw: .24 };
  let view = { ...start };
  let drag;
  let paintFrame;

  function makeKnot() {
    const points = new Float32Array(strands * samples * 3);
    for (let i = 0; i < samples; i++) {
      const t = i * TAU / samples;
      const x = 71 * (sin(t) + 2 * sin(2 * t));
      const y = 71 * (cos(t) - 2 * cos(2 * t));
      const z = -97 * sin(3 * t);
      const dx = 71 * (cos(t) + 4 * cos(2 * t));
      const dy = 71 * (-sin(t) + 4 * sin(2 * t));
      const dz = -291 * cos(3 * t);
      // An orthonormal basis for the plane perpendicular to the curve.
      const length = Math.hypot(dx, dy, dz);
      const xy = Math.hypot(dx, dy);
      const ux = dy / xy, uy = -dx / xy;
      const vx = -dz * uy / length, vy = dz * ux / length, vz = -xy / length;
      const radius = 77 * (1 + .18 * sin(3 * t - .5));
      for (let j = 0; j < strands; j++) {
        const a = (j / (strands - 1) - .5) * .53 * TAU + 2 * t + .4;
        const u = radius * cos(a), v = radius * sin(a);
        const k = (j * samples + i) * 3;
        points[k] = x + ux * u + vx * v;
        points[k + 1] = y + uy * u + vy * v;
        points[k + 2] = z + vz * v;
      }
    }
    return points;
  }

  const points = makeKnot();
  const projected = new Float32Array(2 * strands * samples);

  function paint() {
    paintFrame = 0;
    const width = Math.round(plot.clientWidth * Math.min(devicePixelRatio || 1, 2.5));
    if (!width) return;
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = Math.round(width * 560 / 640);
    }
    const sx = sin(view.pitch), cx = cos(view.pitch);
    const sy = sin(view.yaw), cy = cos(view.yaw);
    const sz = sin(-.75), cz = cos(-.75);
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (let k = 0, p = 0; k < points.length; k += 3) {
      const x = points[k], y = points[k + 1], z = points[k + 2];
      const ry = y * cx + z * sx;
      const rx = x * cy - (z * cx - y * sx) * sy;
      const X = rx * cz - ry * sz, Y = rx * sz + ry * cz;
      projected[p++] = X;
      projected[p++] = Y;
      left = Math.min(left, X);
      top = Math.min(top, Y);
      right = Math.max(right, X);
      bottom = Math.max(bottom, Y);
    }

    const scale = width / 640 * Math.min(552 / (right - left), 498 / (bottom - top));
    ctx.resetTransform();
    ctx.clearRect(0, 0, width, canvas.height);
    ctx.translate(width / 2, canvas.height / 2);
    ctx.scale(scale, scale);
    ctx.translate(-(left + right) / 2, -(top + bottom) / 2);
    ctx.lineWidth = 1.18 * width / 640 / scale;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#173fe0';
    for (let j = 0; j < strands; j++) {
      const offset = j * samples * 2;
      ctx.beginPath();
      ctx.moveTo(projected[offset], projected[offset + 1]);
      for (let p = offset + 2; p < offset + samples * 2; p += 2) {
        ctx.lineTo(projected[p], projected[p + 1]);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  function invalidate() {
    if (!paintFrame) paintFrame = requestAnimationFrame(paint);
  }

  // The small orbit is independent of the canvas. Redraw the knot only on
  // rotation and resize. Time spent off screen doesn't move the marker.
  let angle = 0;
  let playing = !reduce.matches;
  let visible = false;
  let timer = 0;
  let last = 0;
  function positionMarker() {
    orbit.setAttribute('cx', 326 * cos(angle));
    orbit.setAttribute('cy', 151 * sin(angle));
  }
  function tick(now) {
    if (last) angle = (angle + Math.min(now - last, 100) * TAU / 38000) % TAU;
    last = now;
    positionMarker();
    timer = requestAnimationFrame(tick);
  }
  function updateMotion() {
    cancelAnimationFrame(timer);
    last = 0;
    if (playing && visible && !document.hidden) timer = requestAnimationFrame(tick);
    const label = playing ? 'Pause motion' : 'Play motion';
    motion.setAttribute('aria-label', label);
    motion.title = label;
    motion.classList.toggle('paused', !playing);
  }

  function resetView() {
    view = { ...start };
    angle = 0;
    positionMarker();
    invalidate();
  }
  reset.addEventListener('click', resetView);
  motion.addEventListener('click', () => {
    playing = !playing;
    updateMotion();
  });
  reduce.addEventListener('change', () => {
    if (reduce.matches) {
      playing = false;
      updateMotion();
    }
  });
  document.addEventListener('visibilitychange', updateMotion);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateMotion();
  }).observe(plot);
  new ResizeObserver(invalidate).observe(plot);
  plot.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ...view };
    plot.setPointerCapture(drag.id);
    plot.classList.add('dragging');
  });
  plot.addEventListener('pointermove', e => {
    if (e.pointerId !== drag?.id) return;
    const sensitivity = 5 / plot.clientWidth;
    view.yaw = drag.yaw + (drag.x - e.clientX) * sensitivity;
    view.pitch = drag.pitch + (e.clientY - drag.y) * sensitivity;
    invalidate();
  });
  plot.addEventListener('lostpointercapture', e => {
    if (e.pointerId !== drag?.id) return;
    drag = null;
    plot.classList.remove('dragging');
  });
  plot.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    switch (event.key) {
      case 'ArrowLeft':  view.yaw += .14; break;
      case 'ArrowRight': view.yaw -= .14; break;
      case 'ArrowUp':    view.pitch -= .14; break;
      case 'ArrowDown':  view.pitch += .14; break;
      case 'Home':       resetView(); break;
      default: return;
    }
    event.preventDefault();
    invalidate();
  });

  paint();
  plot.tabIndex = 0;
  plot.setAttribute('role', 'group');
  plot.setAttribute('aria-label', 'Rotate the knot');
  plot.setAttribute('aria-describedby', 'rotate-hint');
  controls.hidden = false;
  canvas.hidden = false;
  updateMotion();
})();
