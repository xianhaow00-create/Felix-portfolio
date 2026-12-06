import { site } from '../data/site.js';
import './Credentials.css';

// 首屏正下方的「履历简介」条 —— 四个实习过的品牌，
// 中英文对照。用竖线分隔的横向轨道，延续首屏的排版气质。
export function Credentials() {
  const { label, labelCn, title, titleCn, items } = site.credentials;
  return (
    <section className="credentials" id="credentials" aria-label={labelCn}>
      <div className="credentials__inner">
        <div className="credentials__head reveal">
          <span className="credentials__label">
            <i className="credentials__label-cn">{labelCn}</i>
            {label}
          </span>
          <h2 className="credentials__title">
            {title}
            <span className="cn">{titleCn}</span>
          </h2>
        </div>

        <ol className="credentials__track">
          {items.map((x, i) => (
            <li className="credentials__item reveal" data-delay={i + 1} key={x.org}>
              <div className="credentials__org-wrap">
                <span className="credentials__org">{x.org}</span>
                <span className="credentials__org-cn">{x.orgCn}</span>
              </div>
              <div className="credentials__meta">
                <span className="credentials__role">{x.role}</span>
                <span className="credentials__role-cn">{x.roleCn}</span>
              </div>
              <span className="credentials__period">{x.period}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
