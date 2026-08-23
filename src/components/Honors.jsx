import { site } from '../data/site.js';
import './Honors.css';

export function Honors() {
  return (
    <section className="section honors" id="awards">
      <div className="wrap">
        <div className="sec-head reveal">
          <div>
            <span className="eyebrow">Recognition</span>
            <h2 className="sec-head__title">
              Awards &amp; <em>Honors.</em>
            </h2>
          </div>
          <p className="sec-head__note">
            从国家级竞赛到省级赛区 —— 把每一次认可都当作下一次的起点。
          </p>
        </div>

        <div className="honors__grid">
          {site.honors.map((h, i) => (
            <article className="honor reveal" data-delay={(i % 4) + 1} key={h.title}>
              <span className="honor__idx">0{i + 1}</span>
              <h3 className="honor__title">{h.title}</h3>
              <div className="honor__cn">{h.cn}</div>
              <div className="honor__foot">
                <span className="honor__award">{h.award}</span>
                <span className="honor__year">{h.year}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
