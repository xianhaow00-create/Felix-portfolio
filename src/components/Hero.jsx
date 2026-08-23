import { site } from '../data/site.js';
import StrokeText from './StrokeText.jsx';

export function Hero() {
  const { kicker, titleLines, subtitle, image } = site.hero;
  return (
    <header className="hero wrap" id="top">
      <div className="hero__grid">
        <div className="hero__copy reveal">
          <span className="eyebrow">Portfolio — 2026</span>
          <div className="hero__stroke-wrap">
            <StrokeText
              text={kicker}
              strokeColor="rgba(255, 245, 232, 0.95)"
              fillColor="#ffffff"
              strokeWidth={1.2}
              drawDuration={1.8}
              fillDelay={0.2}
              stagger={0.045}
              ease="power2.out"
              trigger="scroll"
              fillMode="wipe"
              fontSize={128}
              fontWeight={700}
              letterSpacing={-3}
              className="hero__stroke"
            />
          </div>
          <p className="hero__sub">{subtitle}</p>
          <div className="hero__actions">
            <a className="btn" href="#work">
              View work <span className="arrow">→</span>
            </a>
            <a className="btn btn-ghost" href="#contact">
              Contact <span className="arrow">→</span>
            </a>
          </div>
          <div className="hero__scroll">
            <span className="ln" /> Scroll to explore
          </div>
        </div>
        <div className="hero__media reveal" data-delay="2">
          <img src={image} alt="Felix Wu — selected work" loading="eager" />
          <span className="tag">Selected work · 2026</span>
        </div>
      </div>
    </header>
  );
}
