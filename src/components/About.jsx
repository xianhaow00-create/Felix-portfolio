import { site } from '../data/site.js';
import TrueFocus from './TrueFocus.jsx';
import { AboutEditPad } from './AboutEditPad.jsx';

export function About() {
  const { label, labelCn, heading, headingCn, intro, right, stats } = site.about;
  const paras = intro.split('\n\n');
  return (
    <section className="section section--alt about" id="about">
      <div className="wrap">
        <div className="sec-head reveal">
          <div>
            <span className="eyebrow">{label} · {labelCn}</span>
            <h2 className="sec-head__title">About</h2>
          </div>
        </div>

        <div className="about__focus reveal" data-delay="1">
          <TrueFocus
            sentence="Visual Brand AI Designer"
            blurAmount={5}
            borderColor="rgba(255,255,255,.75)"
            animationDuration={3}
          />
        </div>

        <div className="about__grid">
          <div className="reveal">
            <p className="about__lead">
              {heading}
              <span className="cn">{headingCn}</span>
            </p>
            <div className="about__body">
              {paras.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>

          <aside className="about__side reveal" data-delay="2">
            <div className="about__portrait">
              <img src="/works/real/about-new.png" alt="Felix Wu" loading="lazy" />
            </div>
            <p className="about__decor">Water is the blood. Writing is the soul. Speed is the wings.</p>
            <dl className="about__facts">
              {right.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        <div className="stats reveal">
          {stats.map((s) => (
            <div className="stats__cell" key={s.label}>
              <div className="stats__num">
                {s.num.replace(/(\d+)/, '$1')}
                <em>.</em>
              </div>
              <div className="stats__label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Round 4: draggable / editable adjustment pad so the user can
          fine-tune the About block alignment themselves and hand back
          the exact position. Positioned within the (red) section. */}
      <AboutEditPad />
    </section>
  );
}
