import { useEffect, useRef } from 'react';
import './GhostCursor.css';

// GhostCursor — a soft, glowing cursor "ghost" trail with inertia + post-fx.
// Fills its parent container and only reacts to mouse movement INSIDE that
// container (so it works as a contained interactive region). Tracks a chain
// of trailing points (trailLength) that lag behind the cursor via `inertia`.
// bloom -> shadowBlur glow, grain -> low-alpha noise overlay.
export default function GhostCursor({
  color = '#B497CF',
  brightness = 1,
  edgeIntensity = 0, // reserved (edge highlight) — 0 disables
  trailLength = 50,
  inertia = 0.5,
  grainIntensity = 0.05,
  bloomStrength = 0.1,
  bloomRadius = 1.0,
  bloomThreshold = 0.025, // reserved (post-process threshold) — unused in 2D approximation
  fadeDelayMs = 1000,
  fadeDurationMs = 1500,
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    let raf = 0;
    let running = true;

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      W = Math.max(1, r.width);
      H = Math.max(1, r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const N = Math.max(2, Math.floor(trailLength));
    const pts = Array.from({ length: N }, () => ({ x: W / 2, y: H / 2 }));
    const target = { x: W / 2, y: H / 2 };
    let hasTarget = false;
    let lastMove = 0;
    let fade = 1;

    const onMove = (e) => {
      const r = wrap.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (x < -60 || y < -60 || x > W + 60 || y > H + 60) {
        hasTarget = false;
        return;
      }
      target.x = x;
      target.y = y;
      hasTarget = true;
      lastMove = performance.now();
    };
    wrap.addEventListener('mousemove', onMove);
    wrap.addEventListener('mouseleave', () => {
      hasTarget = false;
    });

    // pre-baked noise tile for the grain overlay
    const noise = document.createElement('canvas');
    noise.width = noise.height = 96;
    const nctx = noise.getContext('2d');
    const id = nctx.createImageData(96, 96);
    for (let i = 0; i < id.data.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
      id.data[i + 3] = 255;
    }
    nctx.putImageData(id, 0, 0);
    const noisePattern = ctx.createPattern(noise, 'repeat');

    const lerpK = Math.max(0.05, Math.min(0.95, inertia));
    const lerp = (a, b, t) => a + (b - a) * t;

    const frame = () => {
      if (!running) return;
      const now = performance.now();
      if (hasTarget) fade = 1;
      else if (now - lastMove > fadeDelayMs) {
        const t = (now - lastMove - fadeDelayMs) / fadeDurationMs;
        fade = Math.max(0, 1 - Math.min(1, t));
      }

      if (hasTarget || fade > 0.001) {
        if (hasTarget) {
          pts[0].x = lerp(pts[0].x, target.x, lerpK);
          pts[0].y = lerp(pts[0].y, target.y, lerpK);
        }
        for (let i = 1; i < N; i++) {
          pts[i].x = lerp(pts[i].x, pts[i - 1].x, lerpK);
          pts[i].y = lerp(pts[i].y, pts[i - 1].y, lerpK);
        }

        ctx.clearRect(0, 0, W, H);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = color;
        ctx.shadowColor = color;

        // tapering trail: faint/thin at the tail, bright/thick toward the head
        for (let i = N - 1; i > 0; i--) {
          const f = i / N;
          ctx.globalAlpha = fade * brightness * (0.05 + 0.95 * f);
          ctx.lineWidth = (1 - f) * 14 * bloomRadius + 1;
          ctx.shadowBlur = (4 + bloomStrength * 50) * bloomRadius;
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[i - 1].x, pts[i - 1].y);
          ctx.stroke();
        }

        // bright head glow
        ctx.globalAlpha = fade * brightness;
        ctx.shadowBlur = (12 + bloomStrength * 80) * bloomRadius;
        const hr = 5 + bloomStrength * 40;
        const g = ctx.createRadialGradient(pts[0].x, pts[0].y, 0, pts[0].x, pts[0].y, hr * 2);
        g.addColorStop(0, color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pts[0].x, pts[0].y, hr * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // grain overlay
        if (grainIntensity > 0 && noisePattern) {
          ctx.globalAlpha = fade * grainIntensity;
          ctx.globalCompositeOperation = 'overlay';
          ctx.fillStyle = noisePattern;
          ctx.fillRect(0, 0, W, H);
          ctx.globalCompositeOperation = 'source-over';
        }
        ctx.globalAlpha = 1;
      } else {
        ctx.clearRect(0, 0, W, H);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onResize = () => resize();
    window.addEventListener('resize', onResize);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      wrap.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
    };
  }, [
    color,
    brightness,
    edgeIntensity,
    trailLength,
    inertia,
    grainIntensity,
    bloomStrength,
    bloomRadius,
    bloomThreshold,
    fadeDelayMs,
    fadeDurationMs,
  ]);

  return (
    <span ref={wrapRef} className="ghost-cursor" aria-hidden="true">
      <canvas ref={canvasRef} className="ghost-cursor__canvas" />
    </span>
  );
}
