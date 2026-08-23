import { useState, useEffect } from 'react';
import { site } from '../data/site.js';

export function Navigation() {
  const [past, setPast] = useState(false);   // scrolled past the Chinese-style hero
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setPast(y > window.innerHeight * 0.85);
      setScrolled(y > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cls = ['nav'];
  if (!past) cls.push('is-hidden');
  if (scrolled) cls.push('scrolled');

  return (
    <nav className={cls.join(' ')}>
      <a className="nav__brand" href="#hero">
        <span className="dot" />
        Felix Wu
      </a>
      <div className="nav__links">
        {site.nav.map((n) => (
          <a key={n.id} className="nav__link" href={`#${n.id}`}>
            {n.label}
            <span className="cn">{n.cn}</span>
          </a>
        ))}
        <a className="btn nav__cta" href="#contact">
          Contact <span className="arrow">→</span>
        </a>
      </div>
    </nav>
  );
}
