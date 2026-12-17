/* =========================================================
   water.js - Interactive water ripples (Calm Corner)
   A small wave simulation runs on a low-resolution grid.
   Moving the cursor (or a finger) over the section drops
   ripples on the water; soft rain drops fall on their own.
   The canvas only draws light and shade, so the koi video
   underneath looks like it is moving under real water.
   ========================================================= */

(function () {
  const canvas = document.getElementById("waterCanvas");
  const section = document.getElementById("calm");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  const SCALE = 4;          // 1 simulation cell = 4 x 4 screen pixels
  const DAMPING = 0.975;    // how quickly ripples fade

  let w = 0, h = 0;
  let current, previous, image;
  let running = false;
  let lastDrop = 0;
  let lastPointer = null;

  function resize() {
    const rect = section.getBoundingClientRect();
    w = Math.max(2, Math.ceil(rect.width / SCALE));
    h = Math.max(2, Math.ceil(rect.height / SCALE));
    canvas.width = w;
    canvas.height = h;
    current = new Float32Array(w * h);
    previous = new Float32Array(w * h);
    image = ctx.createImageData(w, h);
  }

  // Push the water down in a small circle
  function drop(x, y, radius, strength) {
    const cx = Math.floor(x / SCALE);
    const cy = Math.floor(y / SCALE);
    for (let j = -radius; j <= radius; j++) {
      for (let i = -radius; i <= radius; i++) {
        const px = cx + i;
        const py = cy + j;
        if (px < 1 || py < 1 || px >= w - 1 || py >= h - 1) continue;
        const d = Math.sqrt(i * i + j * j);
        if (d <= radius) previous[py * w + px] += strength * (1 - d / radius);
      }
    }
  }

  // One step of the classic 2D ripple algorithm
  function step() {
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        current[i] = ((previous[i - 1] + previous[i + 1] + previous[i - w] + previous[i + w]) / 2 - current[i]) * DAMPING;
      }
    }
    const temp = previous;
    previous = current;
    current = temp;
  }

  // Turn the slope of the water into highlights (light) and shadows (dark)
  function draw() {
    const data = image.data;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const slope = (previous[i - 1] - previous[i + 1]) + (previous[i - w] - previous[i + w]);
        const p = i * 4;
        if (slope > 0) {
          data[p] = 220; data[p + 1] = 250; data[p + 2] = 255;   // pale aqua light
          data[p + 3] = Math.min(150, slope * 3.2);
        } else {
          data[p] = 0; data[p + 1] = 20; data[p + 2] = 40;      // deep water shade
          data[p + 3] = Math.min(110, -slope * 2.4);
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  function loop(time) {
    if (!running) return;

    // Gentle rain so the water is never completely still
    if (time - lastDrop > 450 + Math.random() * 500) {
      lastDrop = time;
      drop(Math.random() * w * SCALE, Math.random() * h * SCALE, 2, 90 + Math.random() * 60);
    }

    step();
    draw();
    requestAnimationFrame(loop);
  }

  function start() {
    if (running) return;
    running = true;
    requestAnimationFrame(loop);
  }

  function stop() { running = false; }

  // Cursor ripples (only every few pixels so it stays smooth)
  section.addEventListener("pointermove", (e) => {
    const rect = section.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (lastPointer && Math.hypot(x - lastPointer.x, y - lastPointer.y) < 10) return;
    lastPointer = { x, y };
    drop(x, y, 3, 140);
  });

  // A click makes a bigger splash
  section.addEventListener("pointerdown", (e) => {
    const rect = section.getBoundingClientRect();
    drop(e.clientX - rect.left, e.clientY - rect.top, 6, 420);
  });

  // Only run while the section is on screen (saves battery)
  new IntersectionObserver((entries) => {
    entries[0].isIntersecting ? start() : stop();
  }).observe(section);

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 200);
  });

  resize();
})();
