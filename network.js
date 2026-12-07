(() => {
  const canvas = document.getElementById("network-bg");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const mouse = { x: null, y: null, radius: 160 };

  let w = 0;
  let h = 0;
  let dpr = 1;
  let nodes = [];
  let raf = null;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(110, Math.round((w * h) / 15000));

    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: 1.2 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      glow: 0.7 + Math.random() * 0.3
    }));

    if (reduceMotion) draw();
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);

    const maxDist = Math.min(150, Math.max(100, w * 0.12));

    if (!reduceMotion) {
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      }
    }

    // Draw dynamic connections between nearby nodes.
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);

        if (d < maxDist) {
          const alpha = (1 - d / maxDist) * 0.3;

          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(156, 219, 189, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.shadowColor = "rgba(156, 219, 189, 0.45)";
          ctx.shadowBlur = 5;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      }

      // Mouse proximity connections.
      if (mouse.x !== null && mouse.y !== null) {
        const d = Math.hypot(a.x - mouse.x, a.y - mouse.y);

        if (d < mouse.radius) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle =
            `rgba(188, 235, 212, ${(1 - d / mouse.radius) * 0.55})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    // Glowing, gently pulsing nodes.
    const now = performance.now();

    for (const n of nodes) {
      const pulse = 0.72 +
        (Math.sin(now * 0.0015 + n.phase) + 1) * 0.14;

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r * 4.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(156, 219, 189, ${0.045 * pulse})`;
      ctx.shadowColor = "rgba(156, 219, 189, 0.9)";
      ctx.shadowBlur = 12;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220, 255, 238, ${0.65 + 0.25 * pulse})`;
      ctx.shadowBlur = 8;
      ctx.fill();

      ctx.shadowBlur = 0;
    }

    if (!reduceMotion) {
      raf = requestAnimationFrame(draw);
    }
  }

  window.addEventListener("resize", resize);

  window.addEventListener("pointermove", event => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
  }, { passive: true });

  document.documentElement.addEventListener("pointerleave", () => {
    mouse.x = null;
    mouse.y = null;
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = null;
    } else if (!reduceMotion && raf === null) {
      raf = requestAnimationFrame(draw);
    }
  });

  resize();

  if (!reduceMotion) {
    raf = requestAnimationFrame(draw);
  }
})();
