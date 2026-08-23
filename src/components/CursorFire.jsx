import { useEffect, useRef } from 'react';
import './CursorFire.css';

// Renders a soft "fire" light that follows the cursor across the page
// (hidden while the user is still on the Chinese-style hero).
export function CursorFire() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let tx = -300, ty = -300;
    let cx = -300, cy = -300;
    let raf = 0;
    let visible = false;

    const setVisible = (v) => {
      if (v === visible) return;
      visible = v;
      el.style.opacity = v ? '1' : '0';
    };

    const onMove = (e) => {
      tx = e.clientX; ty = e.clientY;
      if (!visible) setVisible(true);
    };
    const onLeave = () => setVisible(false);
    const onScroll = () => {
      // Hero 100vh 之下才显示
      setVisible(window.scrollY > window.innerHeight * 0.85);
    };

    const loop = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      el.style.transform = `translate3d(${cx - 150}px, ${cy - 150}px, 0)`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return <div ref={ref} className="cursor-fire" aria-hidden="true" />;
}
