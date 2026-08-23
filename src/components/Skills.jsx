import { site } from '../data/site.js';

export function Skills() {
  return (
    <section className="section section--alt" id="skills">
      <div className="wrap">
        <div className="sec-head reveal">
          <div>
            <span className="eyebrow">Capabilities</span>
            <h2 className="sec-head__title">
              What I do. <em>honestly.</em>
            </h2>
          </div>
          <p className="sec-head__note">
            品牌、编辑、动态、AI 视觉、空间与电商 —— 一条龙从概念到落地。
          </p>
        </div>

        <div className="skills__grid">
          {site.skills.map((s, i) => (
            <div className="skill-card reveal" data-delay={(i % 3) + 1} key={s.title}>
              <div className="skill-card__idx">0{i + 1}</div>
              <h3 className="skill-card__title">{s.title}</h3>
              <div className="skill-card__cn">{s.cn}</div>
              <p className="skill-card__desc">{s.desc}</p>
              <div className="skill-card__tags">
                {s.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="tools">
          {site.tools.map((t) => (
            <div className="tool reveal" key={t.name}>
              <div className="tool__name">{t.name}</div>
              <div className="tool__bar">
                <i style={{ '--lvl': `${t.level}%` }} />
              </div>
              <div className="tool__pct">{t.level}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
