import { useEffect, useRef, useState } from 'react';
import { site } from '../data/site.js';
import LiquidOrb from './LiquidOrb.jsx';
import StrokeText from './StrokeText.jsx';
import './Opening.css';

const SLOGANS = [
  'Brand worlds, quietly made.',
  'Visual stories, refined.',
  'Design that gets to the essence.',
  'AI-assisted, human-led.',
];

const MARQUEE = [
  'Brand Worlds', '品牌世界', 'Editorial', '编辑设计', 'Motion',
  '动态影像', 'AI Research', 'AI 研究', 'Spatial', '空间陈列',
  'Packaging', '包装系统',
];

export function Opening() {
  const kicker = site.hero.kicker; // "Hello! I'm Felix Wu."
  const [sloganIdx, setSloganIdx] = useState(0);
  // Round 54: ref to the headline wrap so we can re-anchor the inner SVG to
  // the LEFT after mount (the CSS `preserveAspectRatio` declaration alone
  // wasn't reliably overriding the SVG's hardcoded xMidYMid attribute in the
  // user's browser, so the headline kept rendering centered; setting the
  // attribute directly from JS guarantees it sticks).
  const strokeWrapRef = useRef(null);

  useEffect(() => {
    const id = setInterval(() => {
      setSloganIdx((i) => (i + 1) % SLOGANS.length);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const svg = strokeWrapRef.current?.querySelector('.stroke-text__svg');
    if (svg) svg.setAttribute('preserveAspectRatio', 'xMinYMid meet');
  }, []);

  return (
    <section className="opening" id="opening" aria-label="Intro">
      <div className="opening__orb" aria-hidden="true">
        <LiquidOrb />
      </div>

      <div className="opening__inner">
        <span className="opening__kicker">Portfolio — 2026</span>

        {/* Round 50: replaced the per-word animation with a single
            stroke-draw SVG headline (React Bits StrokeText, gsap-powered).
            Each glyph outlines first, then a fill wipes left → right. */}
        <div className="opening__stroke-wrap" ref={strokeWrapRef}>
          <StrokeText
            text={kicker}
            strokeColor="#ff6a00"
            fillColor="#ffffff"
            strokeWidth={1.2}
            drawDuration={1.8}
            fillDelay={0.2}
            stagger={0.045}
            ease="power2.out"
            trigger="scroll"
            fillMode="wipe"
            repeatInterval={6}
            fontSize={128}
            fontWeight={700}
            letterSpacing={-3}
            className="opening__stroke"
          />
        </div>

        <div className="opening__rotator" aria-live="polite">
          {SLOGANS.map((s, i) => (
            <span key={i} className={`opening__line${i === sloganIdx ? ' is-on' : ''}`}>
              {s}
            </span>
          ))}
        </div>

        {/* 精简履历：作为首屏的一行小字出现，不再单独成板块。
            中文为主、英文小字辅助，点号分隔，一眼扫过即可读完。 */}
        <div className="opening__exp" aria-label="履历">
          <span className="opening__exp-label">
            {site.credentials.labelCn}<i>/</i>{site.credentials.label}
          </span>
          <div className="opening__exp-list">
            {site.credentials.items.map((x, i) => (
              <span className="opening__exp-item" key={x.org}>
                <b>{x.orgCn}</b>
                <em>{x.short}</em>
                {i < site.credentials.items.length - 1 && (
                  <i className="opening__exp-sep" aria-hidden="true">·</i>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="opening__marquee" aria-hidden="true">
        <div className="opening__track">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span className="opening__chip" key={i}>
              {m}
              <i className="opening__dot">✦</i>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
