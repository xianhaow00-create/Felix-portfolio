import { site } from '../data/site.js';

export function Experience() {
  return (
    <section className="section" id="experience">
      <div className="wrap">
        <div className="sec-head reveal">
          <div>
            <span className="eyebrow">Experience</span>
            <h2 className="sec-head__title">Where I’ve been building.</h2>
          </div>
          <p className="sec-head__note"> internship → studio → brand, across beauty, dairy and civic.</p>
        </div>

        <div className="exp__list">
          {site.experiences.map((x, i) => (
            <div className="exp__row reveal" data-delay={(i % 3) + 1} key={x.org}>
              <div>
                <div className="exp__org">{x.org}</div>
                <div className="exp__cn">{x.cn}</div>
                <div className="exp__period">{x.period}</div>
              </div>
              <div>
                <div className="exp__role">{x.role}</div>
                <ul className="exp__bullets">
                  {x.bullets.map((b, j) => (
                    <li key={j}>{b}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
