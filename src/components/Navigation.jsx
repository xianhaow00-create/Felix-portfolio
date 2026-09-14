import { useState, useEffect } from 'react';
import { site } from '../data/site.js';

export function Navigation() {
  const [past, setPast] = useState(false);   // scrolled past the Chinese-style hero
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);   // mobile drawer

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setPast(y > window.innerHeight * 0.85);
      setScrolled(y > 24);
      if (y > 24) setOpen(false);            // auto-close drawer on scroll
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // iOS-style: lock body scroll when drawer is open
  useEffect(() => {
    document.body.classList.toggle('nav-locked', open);
    return () => document.body.classList.remove('nav-locked');
  }, [open]);

  // ESC closes the menu
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const cls = ['nav'];
  if (!past) cls.push('is-hidden');
  if (scrolled) cls.push('scrolled');
  if (open) cls.push('open');

  const close = () => setOpen(false);

  return (
    <nav className={cls.join(' ')} aria-label="主导航">
      <a className="nav__brand" href="#hero" onClick={close}>
        <span className="dot" />
        Felix Wu
      </a>

      <button
        type="button"
        className="nav__burger"
        aria-label={open ? '关闭菜单' : '打开菜单'}
        aria-expanded={open}
        aria-controls="nav-links"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="nav__burger-bar" />
        <span className="nav__burger-bar" />
        <span className="nav__burger-bar" />
      </button>

      <div className="nav__scrim" onClick={close} aria-hidden="true" />

      <div id="nav-links" className="nav__links">
        {site.nav.map((n) => (
          <a key={n.id} className="nav__link" href={`#${n.id}`} onClick={close}>
            {n.label}
          </a>
        ))}
        <a className="btn nav__cta" href="#contact" onClick={close}>
          Contact <span className="arrow">→</span>
        </a>
      </div>
    </nav>
  );
}
