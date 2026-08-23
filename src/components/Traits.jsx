// Traits — personal-traits word animation + a button to open the full CV
// (about.jpg) in a self-contained lightbox. Sits right after the About
// section so the resume lives one click away from the user's story.
//
// The 9-word font animation uses <FallingText> (React Bits port, physics
// via matter-js): words start inline, then on trigger become Matter.js
// bodies that fall under gravity and can be dragged with the mouse.
import { useState, useEffect } from 'react';
import FallingText from './FallingText.jsx';
import './Traits.css';

const CV_WORDS = 'Focus Results-driven Execution Drive Learning Evolving refined poised ascendant';

export function Traits() {
  const [open, setOpen] = useState(false);
  // Bumped to remount <FallingText> so the full fall-then-settle sequence
  // re-runs from scratch (the physics engine's lifecycle lives inside the
  // component, so a key change is the cleanest way to restart it).
  const [animationKey, setAnimationKey] = useState(0);

  // Esc to close + lock page scroll while the lightbox is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <section className="section traits" id="traits">
      <div className="wrap">
        <div className="traits__head reveal">
          <span className="eyebrow">Qualities · 个人特质</span>
          <button
            className="traits__replay"
            onClick={() => setAnimationKey((k) => k + 1)}
            aria-label="Replay falling animation"
            data-cursor="hover"
            type="button"
          >
            <span className="traits__replay-icon" aria-hidden>↻</span>
            <span>Replay</span>
          </button>
        </div>

        <div className="traits__focus reveal" data-delay="1">
          <FallingText
            key={animationKey}
            text={CV_WORDS}
            trigger="hover"
            backgroundColor="transparent"
            wireframes={false}
            gravity={0.56}
            mouseConstraintStiffness={0.9}
            fontSize="clamp(1.4rem, 3.2vw, 2.4rem)"
            highlightWords={['Focus', 'Drive', 'Execution']}
          />
        </div>

        <div className="traits__cta reveal" data-delay="2">
          <a
            href="/works/real/about.jpg"
            onClick={(e) => {
              e.preventDefault();
              setOpen(true);
            }}
            className="btn"
            data-cursor="hover"
          >
            <span>Read full CV</span>
            <span className="arrow">↗</span>
          </a>
        </div>
      </div>

      {/* Self-contained lightbox — mirrors the pdf-lightbox look from
          Projects.jsx but lives here so this section has no CSS coupling. */}
      {open && (
        <div
          className="cv-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Felix Wu — Resume"
          onClick={() => setOpen(false)}
        >
          <div className="cv-lightbox-panel" onClick={(e) => e.stopPropagation()}>
            <div className="cv-lightbox-bar">
              <div className="cv-lightbox-info">
                <span className="cv-lightbox-cat">CV</span>
                <span className="cv-lightbox-title">Felix Wu · 简历 / CV</span>
              </div>
              <div className="cv-lightbox-actions">
                <a
                  className="cv-lightbox-ext"
                  href="/works/real/about.jpg"
                  target="_blank"
                  rel="noreferrer"
                >
                  新标签打开 ↗
                </a>
                <button
                  className="cv-lightbox-close"
                  onClick={() => setOpen(false)}
                  aria-label="关闭"
                >
                  ×
                </button>
              </div>
            </div>
            <div className="cv-lightbox-scroll">
              <img
                className="cv-lightbox-img"
                src="/works/real/about.jpg"
                alt="Felix Wu — Resume"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
