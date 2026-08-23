import { useEffect, useRef, useState } from 'react';
import './MeteorBoard.css';

const rand = (a, b) => a + Math.random() * (b - a);

// MeteorBoard — a dark "blackboard" with (Round 4 state, restored in Round 6):
//   • a quiet field of twinkling stars,
//   • ambient meteors that streak in slowly on a timer,
//   • a soft green glow follows the pointer (NOT mouse-spawned meteors — those
//     were removed at the user's request; only the glow stays on cursor move),
//   • OCCASIONAL AURORA BLOBS — soft, drifting green/teal/violet glows that
//     fade in and out (no regular rays, so no "grid" look),
//   • clicking bursts a radial fan of meteors,
//   • and a WISH interaction: click anywhere to write a wish; it floats up on
//     the board in a handwritten font and gently fades away after 6 seconds.
// prefers-reduced-motion: static stars + aurora, no mouse meteors.
export function MeteorBoard() {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const apiRef = useRef({});
  const [wishInput, setWishInput] = useState(null); // { x, y } in board px
  const [wishes, setWishes] = useState([]); // { id, x, y, text }
  const wishSeq = useRef(0);
  const inputRef = useRef(null);
  // Round 53: the boy is a draggable "chess piece". His position is a ref so
  // the canvas frame loop reads the latest value without re-rendering React,
  // and the pointer handlers can mutate it directly while dragging.
  const boyPosRef = useRef({ x: 0, y: 0, placed: false });
  const draggingRef = useRef(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    const reduce =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    let raf = 0;
    let running = true;
    let stars = [];
    const meteors = [];
    const auroras = [];
    let lastAmbient = 0;
    let lastAurora = 0;
    let lastT = performance.now();
    const t0 = performance.now();

    // cursor glow + mouse-metor spawn state (Round 4: 跟手光晕 + 鼠标出流星)
    const pointer = { x: 0, y: 0, active: false, lastSpawn: 0 };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = wrap.getBoundingClientRect();
      W = Math.max(1, r.width);
      H = Math.max(1, r.height);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const SN = Math.min(70, Math.floor((W * H) / 14000));
      stars = Array.from({ length: SN }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: rand(0.4, 1.3),
        phase: Math.random() * Math.PI * 2,
        speed: rand(0.6, 1.6),
      }));
      if (!pointer.active) {
        pointer.x = W / 2;
        pointer.y = H / 2;
      }
      // place the boy on the ground the first time, then re-seat him on the
      // ground whenever the window resizes (unless the user is currently
      // dragging him — keep his chosen spot).
      if (!boyPosRef.current.placed) {
        boyPosRef.current.x = W * 0.5;
        boyPosRef.current.y = H * 0.86 + 2;
        boyPosRef.current.placed = true;
      } else if (!draggingRef.current) {
        boyPosRef.current.y = H * 0.86 + 2;
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const spawnMeteor = (x, y, angle, speed, life, hue) => {
      meteors.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        maxLife: life,
        hue:
          hue ||
          (Math.random() < 0.7
            ? '#fff7e0'
            : Math.random() < 0.5
            ? '#ffe9a8'
            : '#cfe6ff'),
        width: rand(1.4, 2.6),
      });
    };

    const spawnAmbient = () => {
      const startX = rand(-20, W * 0.6);
      const startY = rand(-20, H * 0.15);
      const angle = rand(Math.PI * 0.18, Math.PI * 0.42);
      const speed = rand(120, 220);
      spawnMeteor(startX, startY, angle, speed, rand(1.4, 2.4));
    };

    // ---- Round 4: occasional aurora blobs (soft drifting glow, NO grid) ----
    const AURORA_HUES = [
      'rgba(120,255,180,', // green
      'rgba(110,210,255,', // teal
      'rgba(170,130,255,', // violet
    ];
    const spawnAurora = () => {
      const hue = AURORA_HUES[Math.floor(Math.random() * AURORA_HUES.length)];
      auroras.push({
        x: rand(W * 0.15, W * 0.85),
        y: rand(H * 0.18, H * 0.5),
        r: rand(W * 0.16, W * 0.3),
        hue,
        life: 0,
        maxLife: rand(4.5, 8),
        driftX: rand(-12, 12),
        driftY: rand(-8, 6),
        phase: rand(0, Math.PI * 2),
      });
      if (auroras.length > 4) auroras.shift();
    };

    const drawAurora = (a, t) => {
      const p = a.life / a.maxLife;
      // fade in (first 22%), hold, fade out (last 22%)
      const fade = p < 0.22 ? p / 0.22 : p > 0.78 ? (1 - p) / 0.22 : 1;
      const alpha = 0.5 * fade;
      const cx = a.x + Math.sin(t * 0.3 + a.phase) * a.driftX;
      const cy = a.y + Math.cos(t * 0.25 + a.phase) * a.driftY;
      const baseR = a.r * (0.85 + 0.15 * Math.sin(t * 0.5 + a.phase));

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.filter = 'blur(40px)';
      ctx.translate(cx, cy);
      ctx.scale(1, 1.25); // slight vertical stretch — reads as aurora, not a dot

      // Irregular organic shape: 32 points + heavy blur so polygon facets
      // dissolve into a soft roundish blob (no sharp angular edges).
      const points = 32;
      const path = new Path2D();
      for (let i = 0; i <= points; i++) {
        const angle = (i / points) * Math.PI * 2;
        const noise =
          Math.sin(angle * 2.3 + a.phase + t * 0.18) * 0.22 +
          Math.sin(angle * 4.7 + a.phase * 1.6 + t * 0.11) * 0.14 +
          Math.sin(angle * 7.1 + a.phase * 2.3 + t * 0.07) * 0.08;
        const rr = baseR * (1 + noise);
        const x = Math.cos(angle) * rr;
        const y = Math.sin(angle) * rr;
        if (i === 0) path.moveTo(x, y);
        else path.lineTo(x, y);
      }
      path.closePath();

      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, baseR * 1.3);
      g.addColorStop(0, a.hue + alpha.toFixed(3) + ')');
      g.addColorStop(0.4, a.hue + (alpha * 0.4).toFixed(3) + ')');
      g.addColorStop(1, a.hue + '0)');
      ctx.fillStyle = g;
      ctx.fill(path);
      ctx.restore();
    };

    // Round 4: soft green glow that follows the cursor
    const drawGlow = () => {
      if (!pointer.active) return;
      const r = Math.min(W, H) * 0.24;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.filter = 'blur(24px)';
      const g = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        r
      );
      g.addColorStop(0, 'rgba(150,255,205,0.55)');
      g.addColorStop(0.5, 'rgba(150,255,205,0.18)');
      g.addColorStop(1, 'rgba(150,255,205,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pointer.x, pointer.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    // ---- click burst (the "previous" interaction) ----
    const burst = (cx, cy) => {
      const n = 10;
      for (let i = 0; i < n; i++) {
        const angle = (i / n) * Math.PI * 2 + rand(-0.18, 0.18);
        const speed = rand(140, 240);
        spawnMeteor(cx, cy, angle, speed, rand(0.7, 1.05), '#fff5d8');
      }
    };
    apiRef.current.burst = burst;

    // ---- Round 52: foreground scenery — a ground/horizon at the bottom with a
    // small boy sitting and looking up at the meteors & aurora. ----
    const drawGround = () => {
      const horizon = H * 0.86;
      // land mass: vertical gradient, transparent at the very top edge into a
      // dark, slightly cool ground toward the bottom (dims the sky behind it).
      const g = ctx.createLinearGradient(0, horizon - 8, 0, H);
      g.addColorStop(0, 'rgba(10,18,15,0)');
      g.addColorStop(0.12, 'rgba(8,16,13,0.55)');
      g.addColorStop(1, 'rgba(3,8,6,0.97)');
      ctx.fillStyle = g;
      ctx.fillRect(0, horizon - 8, W, H - (horizon - 8));

      // soft glowing horizon line (echoes the aurora's teal)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.filter = 'blur(7px)';
      const hl = ctx.createLinearGradient(0, 0, W, 0);
      hl.addColorStop(0, 'rgba(120,255,180,0)');
      hl.addColorStop(0.5, 'rgba(140,255,200,0.5)');
      hl.addColorStop(1, 'rgba(120,255,180,0)');
      ctx.fillStyle = hl;
      ctx.fillRect(0, horizon - 4, W, 8);
      ctx.restore();
    };

    const drawBoy = () => {
      const bp = boyPosRef.current;
      const s = Math.max(38, Math.min(64, H * 0.13)); // figure height
      const cx = bp.x;
      const baseY = bp.y;

      ctx.save();

      // soft backlight behind the boy so the dark silhouette reads on the ground
      ctx.globalCompositeOperation = 'lighter';
      const bg = ctx.createRadialGradient(
        cx, baseY - s * 0.5, 2,
        cx, baseY - s * 0.5, s * 1.4
      );
      bg.addColorStop(0, 'rgba(150,255,205,0.22)');
      bg.addColorStop(1, 'rgba(150,255,205,0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, baseY - s * 0.5, s * 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';

      // silhouette fill (near-black, just a hair above the ground tone)
      ctx.fillStyle = 'rgba(3,7,5,0.98)';

      // crossed-legs base
      ctx.beginPath();
      ctx.ellipse(cx, baseY, s * 0.36, s * 0.13, 0, 0, Math.PI * 2);
      ctx.fill();

      // torso / robe — rounded trapezoid from shoulders down to the lap
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.30, baseY - s * 0.04);
      ctx.quadraticCurveTo(cx - s * 0.34, baseY - s * 0.45, cx - s * 0.17, baseY - s * 0.60);
      ctx.quadraticCurveTo(cx - s * 0.20, baseY - s * 0.74, cx - s * 0.11, baseY - s * 0.80);
      ctx.lineTo(cx + s * 0.11, baseY - s * 0.80);
      ctx.quadraticCurveTo(cx + s * 0.20, baseY - s * 0.74, cx + s * 0.17, baseY - s * 0.60);
      ctx.quadraticCurveTo(cx + s * 0.34, baseY - s * 0.45, cx + s * 0.30, baseY - s * 0.04);
      ctx.closePath();
      ctx.fill();

      // head (tilted slightly up — sits a touch above the shoulders)
      const headR = s * 0.17;
      const headY = baseY - s * 0.80 - headR * 0.6;
      ctx.beginPath();
      ctx.arc(cx, headY, headR, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    // Round 53: pointer handling — soft cursor glow + dragging the boy
    // chess piece + click-elsewhere-to-write-a-wish. The boy is hit-tested
    // by a circle around his middle; grabbing him sets pointer capture so
    // the drag tracks even if the pointer leaves the board, and releasing
    // spawns a small meteor fan at the new spot for landing feedback.
    const boyHit = (x, y) => {
      const bp = boyPosRef.current;
      if (!bp.placed) return false;
      const hitR = Math.max(30, Math.min(W, H) * 0.09);
      return Math.hypot(x - bp.x, y - (bp.y - 14)) < hitR;
    };
    const onMove = (e) => {
      const r = wrap.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
      if (draggingRef.current) {
        boyPosRef.current.x = Math.max(24, Math.min(W - 24, x));
        boyPosRef.current.y = Math.max(24, Math.min(H - 24, y));
        wrap.style.cursor = 'grabbing';
      } else {
        wrap.style.cursor = boyHit(x, y) ? 'grab' : 'crosshair';
      }
    };
    const onLeave = () => {
      pointer.active = false;
      if (!draggingRef.current) wrap.style.cursor = 'crosshair';
    };
    const onDown = (e) => {
      // ignore events on the wish input itself
      if (e.target.closest && e.target.closest('.meteor-board__wish-input')) return;
      const r = wrap.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (boyHit(x, y)) {
        draggingRef.current = true;
        try { wrap.setPointerCapture(e.pointerId); } catch {}
        wrap.style.cursor = 'grabbing';
      }
    };
    const onUp = (e) => {
      // ignore events on the wish input itself
      if (e.target.closest && e.target.closest('.meteor-board__wish-input')) return;
      if (draggingRef.current) {
        draggingRef.current = false;
        try { wrap.releasePointerCapture(e.pointerId); } catch {}
        // drop the piece — meteor fan at the new spot for landing feedback
        const bp = boyPosRef.current;
        if (apiRef.current.burst) apiRef.current.burst(bp.x, bp.y - 22);
        wrap.style.cursor = 'grab';
      } else {
        // click not on the boy → existing burst + wish input
        const r = wrap.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        if (apiRef.current.burst) apiRef.current.burst(x, y);
        setWishInput({ x, y });
      }
    };
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerleave', onLeave);
    wrap.addEventListener('pointerdown', onDown);
    wrap.addEventListener('pointerup', onUp);
    wrap.addEventListener('pointercancel', onUp);

    const frame = (now) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      const t = (now - t0) / 1000;

      if (!reduce) {
        if (now - lastAmbient > rand(700, 1300)) {
          lastAmbient = now;
          spawnAmbient();
        }
        if (now - lastAurora > rand(3200, 6500)) {
          lastAurora = now;
          spawnAurora();
        }
      }

      ctx.clearRect(0, 0, W, H);

      // aurora blobs (Round 4: soft, drifting, NO grid lines)
      for (let i = auroras.length - 1; i >= 0; i--) {
        const a = auroras[i];
        a.life += dt;
        if (a.life >= a.maxLife) {
          auroras.splice(i, 1);
          continue;
        }
        drawAurora(a, t);
      }

      // twinkling stars
      ctx.fillStyle = '#e8e4d6';
      for (const s of stars) {
        const a = 0.32 + 0.4 * Math.sin(t * s.speed + s.phase);
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // cursor glow (Round 4: 跟手光晕)
      drawGlow();

      // meteors (additive)
      ctx.globalCompositeOperation = 'lighter';
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.life -= dt;
        if (
          m.life <= 0 ||
          m.x < -120 ||
          m.x > W + 120 ||
          m.y > H + 120
        ) {
          meteors.splice(i, 1);
          continue;
        }
        const lifeF = Math.max(0, m.life / m.maxLife);
        const speed = Math.hypot(m.vx, m.vy);
        const tailLen = 55 + 95 * lifeF;
        const tx = m.x - (m.vx / speed) * tailLen;
        const ty = m.y - (m.vy / speed) * tailLen;

        const grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
        grad.addColorStop(0, m.hue);
        grad.addColorStop(1, 'rgba(255,250,235,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = m.width;
        ctx.lineCap = 'round';
        ctx.globalAlpha = lifeF;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        // glowing head
        ctx.globalAlpha = lifeF;
        ctx.fillStyle = m.hue;
        ctx.shadowColor = m.hue;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.width * 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      if (meteors.length > 90) meteors.splice(0, meteors.length - 90);

      // Round 52: foreground scenery — ground/horizon + a boy sitting and
      // looking up. Drawn last so the meteors & aurora pass behind him.
      drawGround();
      drawBoy();

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onHide = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    window.addEventListener('pagehide', onHide);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pagehide', onHide);
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      wrap.removeEventListener('pointerdown', onDown);
      wrap.removeEventListener('pointerup', onUp);
      wrap.removeEventListener('pointercancel', onUp);
      apiRef.current = {};
    };
  }, []);

  // ---- wish interaction (React layer) ----
  function commitWish() {
    const el = inputRef.current;
    const text = el ? el.value.trim() : '';
    if (text && wishInput) {
      const id = ++wishSeq.current;
      const pos = wishInput;
      setWishes((w) => [...w, { id, x: pos.x, y: pos.y, text }]);
      setTimeout(() => setWishes((w) => w.filter((q) => q.id !== id)), 6000);
    }
    setWishInput(null);
  }

  return (
    <div
      className="meteor-board"
      ref={wrapRef}
      aria-label="极光黑板 — 点一下写下愿望，拖动小男孩到新位置"
    >
      <canvas ref={canvasRef} className="meteor-board__canvas" />

      {wishes.map((q) => (
        <div key={q.id} className="meteor-board__wish" style={{ left: q.x, top: q.y }}>
          {q.text}
        </div>
      ))}

      {wishInput && (
        <input
          ref={inputRef}
          className="meteor-board__wish-input"
          style={{ left: wishInput.x, top: wishInput.y }}
          placeholder="写下你的愿望，回车许下…"
          maxLength={24}
          autoFocus
          onClick={(e) => e.stopPropagation()}
          onBlur={() => setWishInput(null)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commitWish();
            } else if (e.key === 'Escape') {
              setWishInput(null);
            }
          }}
        />
      )}

      <div className="meteor-board__hint" aria-hidden="true">
        <span className="meteor-board__hint-en">click · wish</span>
        <span className="meteor-board__hint-cn">点一下写下愿望，让流星与极光替你记下</span>
      </div>
    </div>
  );
}
