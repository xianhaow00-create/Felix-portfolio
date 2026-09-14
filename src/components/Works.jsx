import { useState, useEffect, useRef } from 'react';
import { site } from '../data/site.js';

export function Works() {
  const [active, setActive] = useState(null); // active project for lightbox
  const touchY = useRef(0);
  const touchDY = useRef(0);
  const scrolling = useRef(false);

  const open = (p) => {
    setActive(p);
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    setActive(null);
    document.body.style.overflow = '';
  };

  // ESC closes the lightbox
  useEffect(() => {
    if (!active) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active]);

  const slides = (p) =>
    Array.isArray(p.work) ? p.work : [p.work];

  // iOS 风格：触屏下拉手势关闭（仅当内容未滚动时）
  const onTouchStart = (e) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    touchY.current = t.clientY;
    touchDY.current = 0;
    const scrollEl = e.currentTarget.querySelector('.lb__scroll');
    scrolling.current = scrollEl ? scrollEl.scrollTop > 4 : false;
  };
  const onTouchMove = (e) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    touchDY.current = t.clientY - touchY.current;
  };
  const onTouchEnd = (e) => {
    if (scrolling.current) { touchDY.current = 0; return; }
    // 下滑超过 120px 关闭
    if (touchDY.current > 120) {
      close();
    }
    touchDY.current = 0;
  };

  return (
    <section className="section" id="work">
      <div className="wrap">
        <div className="sec-head reveal">
          <div>
            <span className="eyebrow">Selected Work</span>
            <h2 className="sec-head__title">
              Things I’ve made, <em>slowly</em>, with care.
            </h2>
          </div>
          <p className="sec-head__note">
            从品牌识别到空间陈列 —— 十二个真实项目，点开看完整作品。
          </p>
        </div>

        <div className="works__grid">
          {site.projects.map((p, i) => (
            <article
              key={p.id}
              className={`work-card work-card--${p.size} reveal`}
              data-delay={(i % 3) + 1}
              onClick={() => open(p)}
            >
              <div className="work-card__media">
                <img src={p.cover} alt={p.title} loading="lazy" />
                {!p.hideYear && <span className="yr">{p.year}</span>}
              </div>
              <div className="work-card__body">
                <div>
                  <h3 className="work-card__title">{p.title}</h3>
                  <div className="work-card__cat">{p.category}</div>
                </div>
                <span className="work-card__arrow">↗</span>
              </div>
            </article>
          ))}
        </div>
      </div>

      {active && (
        <div
          className="lb open"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={(e) => e.target === e.currentTarget && close()}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <button className="lb__close" onClick={close} aria-label="关闭">×</button>
          <div className="lb__panel" onClick={(e) => e.stopPropagation()}>
            <div className="lb__info">
              <div className="lb__cat">{active.category}</div>
              <h3 className="lb__title">{active.title}</h3>
              <div className="lb__titlecn">{active.titleCn}</div>
              <p className="lb__desc">{active.desc}</p>
              <div className="lb__meta">
                <div>
                  <span>Type</span>
                  <b>{active.type}</b>
                </div>
                <div>
                  <span>Year</span>
                  <b>{active.year}</b>
                </div>
                <div>
                  <span>Slides</span>
                  <b>{slides(active).length}</b>
                </div>
              </div>
            </div>

            <div className="lb__scroll">
              {slides(active).map((w, i) => (
                <figure className="lb__slide" key={i}>
                  <img src={w} alt={`${active.title} — ${i + 1}`} />
                </figure>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
