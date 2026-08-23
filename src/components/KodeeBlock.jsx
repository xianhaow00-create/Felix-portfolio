import { site } from '../data/site.js';
import './KodeeBlock.css';

export function KodeeBlock() {
  return (
    <section className="kodee" id="index">
      <div className="kodee__inner">
        <span className="kodee__label">Index — 索引</span>
        <nav className="kodee__nav">
          {site.nav.map((item) => (
            <a className="kodee__link" key={item.id} href={`#${item.id}`}>
              <span className="kodee__en">{item.label}</span>
              <span className="kodee__cn">{item.cn}</span>
              <span className="kodee__rule" aria-hidden="true" />
            </a>
          ))}
        </nav>
        <p className="kodee__foot">Felix Wu — Visual / Brand / AI Designer · Guangzhou</p>
      </div>
    </section>
  );
}
