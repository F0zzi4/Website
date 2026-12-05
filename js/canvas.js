export function initBackgroundCanvas() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return { setPaused: () => {} };

  const ctx = canvas.getContext("2d", { alpha: false });
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let isPaused = prefersReduced.matches;
  let time = 0;

  let targetScroll = 0;
  let smoothScroll = 0;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;

  const COUNT = 900;
  const particles = [];

  // Precompute 4 distinct 3D target shapes for each particle
  for (let i = 0; i < COUNT; i++) {
    const u = (i / COUNT) * Math.PI * 2;
    const v = ((i * 137.508) % 360) * (Math.PI / 180);
    const t = i / COUNT;

    // Shape 0: Sweeping 3D Harmonic Wave / Ribbon
    const wx = (t - 0.5) * 4.4;
    const wy = Math.sin(t * Math.PI * 4 + v) * 0.65 + Math.cos(v * 2) * 0.35;
    const wz = Math.cos(t * Math.PI * 3 + v) * 0.9;

    // Shape 1: Orbital Geodesic Sphere + Rings
    const phi = Math.acos(1 - 2 * ((i + 0.5) / COUNT));
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const isRing = i % 5 === 0;
    const r1 = isRing ? 1.85 : 1.25;
    const sx = isRing ? Math.cos(theta) * r1 : r1 * Math.sin(phi) * Math.cos(theta);
    const sy = isRing ? Math.sin(theta * 2) * 0.22 : r1 * Math.cos(phi);
    const sz = isRing ? Math.sin(theta) * r1 : r1 * Math.sin(phi) * Math.sin(theta);

    // Shape 2: 3D Helical Data Tunnel / Matrix
    const angle2 = t * Math.PI * 14;
    const radius2 = 0.75 + (i % 4) * 0.28;
    const tx = Math.cos(angle2) * radius2;
    const ty = Math.sin(angle2) * radius2;
    const tz = (t - 0.5) * 4.2;

    // Shape 3: Converging Cosmic Halo
    const angle3 = i * 0.38;
    const radius3 = 0.35 + Math.sqrt(t) * 1.95;
    const hx = Math.cos(angle3) * radius3;
    const hy = Math.sin(angle3) * radius3 * 0.45 + Math.sin(t * 10) * 0.12;
    const hz = Math.sin(angle3 * 2) * 0.5;

    particles.push({
      shapes: [
        [wx, wy, wz],
        [sx, sy, sz],
        [tx, ty, tz],
        [hx, hy, hz],
      ],
      size: 1.0 + (i % 4) * 0.55,
      hueShift: (i * 0.6180339887) % 1,
    });
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function updateScrollTarget() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(t) {
    return t * t * (3 - 2 * t);
  }

  function drawAurora(progress) {
    // Shift ambient glow colors smoothly across the 4 scroll acts
    const cx1 = width * (0.28 + Math.sin(progress * Math.PI * 1.5) * 0.22);
    const cy1 = height * (0.3 + Math.cos(progress * Math.PI) * 0.18);
    const g1 = ctx.createRadialGradient(cx1, cy1, 0, cx1, cy1, Math.max(width, height) * 0.55);
    g1.addColorStop(0, `rgba(56, 189, 248, ${0.14 - progress * 0.03})`);
    g1.addColorStop(0.5, "rgba(99, 102, 241, 0.06)");
    g1.addColorStop(1, "rgba(6, 7, 12, 0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, width, height);

    const cx2 = width * (0.72 - Math.sin(progress * Math.PI) * 0.2);
    const cy2 = height * (0.68 - Math.cos(progress * Math.PI * 1.2) * 0.18);
    const g2 = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, Math.max(width, height) * 0.5);
    g2.addColorStop(0, `rgba(192, 132, 252, ${0.08 + progress * 0.06})`);
    g2.addColorStop(0.55, "rgba(56, 189, 248, 0.03)");
    g2.addColorStop(1, "rgba(6, 7, 12, 0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, width, height);
  }

  function renderFrame() {
    smoothScroll = lerp(smoothScroll, targetScroll, 0.08);
    smoothPointerX = lerp(smoothPointerX, pointerX, 0.06);
    smoothPointerY = lerp(smoothPointerY, pointerY, 0.06);

    if (!isPaused) {
      time += 0.008;
    }

    // Clear with deep obsidian
    ctx.fillStyle = "#06070c";
    ctx.fillRect(0, 0, width, height);

    drawAurora(smoothScroll);

    // Determine which two acts we're interpolating between (0..3)
    const scaled = smoothScroll * 3;
    const actA = Math.min(2, Math.floor(scaled));
    const actB = actA + 1;
    const blend = smoothstep(scaled - actA);

    // Camera rotation driven by scroll + subtle idle + pointer
    const rotY = smoothScroll * Math.PI * 2.2 + time * 0.35 + smoothPointerX * 0.35;
    const rotX = Math.sin(smoothScroll * Math.PI) * 0.45 + smoothPointerY * 0.25 + time * 0.12;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    const fov = Math.min(width, height) * 0.42;
    const cameraDist = 3.8 - Math.sin(smoothScroll * Math.PI) * 0.45;
    const centerX = width * 0.5;
    const centerY = height * 0.5;

    const projected = [];

    for (let i = 0; i < COUNT; i++) {
      const p = particles[i];
      const a = p.shapes[actA];
      const b = p.shapes[actB];

      // Morph position
      let x = lerp(a[0], b[0], blend);
      let y = lerp(a[1], b[1], blend);
      let z = lerp(a[2], b[2], blend);

      // Subtle organic breathing wave
      if (!isPaused) {
        const wave = Math.sin(time * 1.4 + i * 0.05) * 0.035;
        y += wave;
        x += Math.cos(time * 1.1 + i * 0.04) * 0.025;
      }

      // Rotate Y then X
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const depth = cameraDist + z2;
      if (depth <= 0.2) continue;

      const scale = fov / depth;
      const sx = centerX + x1 * scale;
      const sy = centerY + y2 * scale;

      projected.push({
        sx,
        sy,
        depth,
        scale,
        size: p.size,
        hueShift: p.hueShift,
        idx: i,
      });
    }

    // Sort back-to-front for clean depth layering
    projected.sort((a, b) => b.depth - a.depth);

    // Draw subtle geometric constellation lines on a subset of nodes
    ctx.lineWidth = 0.7;
    for (let i = 0; i < projected.length; i += 6) {
      const p1 = projected[i];
      const p2 = projected[i + 1];
      if (!p2) continue;
      const dx = p1.sx - p2.sx;
      const dy = p1.sy - p2.sy;
      const distSq = dx * dx + dy * dy;
      if (distSq < 9500) {
        const alpha = (1 - distSq / 9500) * 0.16;
        ctx.strokeStyle = `rgba(125, 211, 252, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
      }
    }

    // Draw glowing particles
    for (let i = 0; i < projected.length; i++) {
      const p = projected[i];
      const depthAlpha = Math.min(0.92, Math.max(0.12, 1.35 - p.depth * 0.22));
      const radius = Math.max(0.7, p.size * (p.scale / 140));

      // Blend color palette from cyan -> indigo -> violet based on scroll + particle
      const mix = (p.hueShift + smoothScroll * 0.5) % 1;
      let r, g, b;
      if (mix < 0.5) {
        const k = mix * 2;
        r = Math.round(lerp(56, 129, k));
        g = Math.round(lerp(189, 140, k));
        b = Math.round(lerp(248, 248, k));
      } else {
        const k = (mix - 0.5) * 2;
        r = Math.round(lerp(129, 192, k));
        g = Math.round(lerp(140, 132, k));
        b = Math.round(lerp(248, 252, k));
      }

      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${depthAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop() {
    renderFrame();
    rafId = requestAnimationFrame(loop);
  }

  window.addEventListener("resize", () => {
    resize();
    if (isPaused) renderFrame();
  });

  window.addEventListener(
    "scroll",
    () => {
      updateScrollTarget();
      if (isPaused) renderFrame();
    },
    { passive: true }
  );

  window.addEventListener(
    "pointermove",
    (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true }
  );

  resize();
  updateScrollTarget();
  smoothScroll = targetScroll;
  loop();

  return {
    setPaused(paused) {
      isPaused = paused;
      if (paused) {
        renderFrame();
      }
    },
    isPaused() {
      return isPaused;
    },
  };
}
