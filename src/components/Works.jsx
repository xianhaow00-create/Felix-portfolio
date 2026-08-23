import { useState } from 'react';
import { site } from '../data/site.js';

export function Works() {
  const [active, setActive] = useState(null); // active project for lightbox

  const open = (p) => {
    setActive(p);
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    setActive(null);
    document.body.style.overflow = '';
  };

  const slides = (p) =>
    Array.isArray(p.work) ? p.work : [p.work];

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
        <div className="lb open" onClick={(e) => e.target === e.currentTarget && close()}>
          <button className="lb__close" onClick={close} aria-label="Close">×</button>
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
