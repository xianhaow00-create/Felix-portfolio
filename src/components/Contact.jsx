import { useEffect, useRef, useState } from 'react';
import { site } from '../data/site.js';
import ParticleText from './ParticleText.jsx';

export function Contact() {
  const { email, phone, location, socials } = site.contact;

  // Lazy-mount ParticleText the first time the title enters the viewport —
  // so the particle gather animation always plays right when the user scrolls
  // to Contact (instead of racing against page load).
  const [titleVisible, setTitleVisible] = useState(false);
  const titleRef = useRef(null);

  useEffect(() => {
    if (!titleRef.current || titleVisible) return undefined;
    const node = titleRef.current;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTitleVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [titleVisible]);

  return (
    <section className="section section--dark" id="contact">
      <div className="wrap">
        <div className="reveal">
          <span className="eyebrow">Contact</span>

          {/* Hero-of-the-section title — particles gather into the phrase the
              first time the visitor scrolls here. */}
          <div className="contact__title" ref={titleRef}>
            {titleVisible && (
              <ParticleText
                text="Let's talk."
                fontSize="clamp(3.2rem, 10.5vw, 7.5rem)"
                fontWeight={700}
                color="#f5f5f5"
                highlightColor="#e8511a"
                density={4}
                particleSize={2.2}
                scatter={220}
                gatherDuration={1700}
                stagger={460}
                glow
                className="contact__particle"
              />
            )}
            {/* Reserve layout so the title block doesn't collapse while React
                waits for the IntersectionObserver to fire. */}
            {!titleVisible && <span className="contact__title-ph">Let&rsquo;s talk.</span>}
            <em className="contact__title-em">联系</em>
          </div>

          <a className="contact__mail" href={`mailto:${email}`}>
            {email}
          </a>
        </div>

        <dl className="contact__rows reveal" data-delay="2">
          <div>
            <dt>Phone</dt>
            <dd>{phone}</dd>
          </div>
          <div>
            <dt>Based</dt>
            <dd>{location}</dd>
          </div>
          <div>
            <dt>Elsewhere</dt>
            <dd>
              <div className="contact__socials">
                {socials.map((s) => (
                  <a key={s.label} href={s.href}>
                    {s.label}
                  </a>
                ))}
              </div>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
