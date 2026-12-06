import { useEffect } from 'react';
import { Navigation } from './components/Navigation.jsx';
import { Opening } from './components/Opening.jsx';
import { Credentials } from './components/Credentials.jsx';
import { Works } from './components/Works.jsx';
import { About } from './components/About.jsx';
import { Traits } from './components/Traits.jsx';
import { Experience } from './components/Experience.jsx';
import { Skills } from './components/Skills.jsx';
import { KodeeBlock } from './components/KodeeBlock.jsx';
import { Contact } from './components/Contact.jsx';
import { Footer } from './components/Footer.jsx';
import { CursorFire } from './components/CursorFire.jsx';
import { Honors } from './components/Honors.jsx';
import { Play } from './components/Play.jsx';

export default function App() {
  // Reveal-on-scroll
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  // Smooth-scroll anchors (offset for sticky nav)
  useEffect(() => {
    const handler = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: 'smooth' });
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  return (
    <div className="app">
      <Navigation />
      <CursorFire />
      <main>
        <Opening />
        <Credentials />
        <Works />
        <About />
        <Traits />
        <Experience />
        <Skills />
        <Honors />
        <Play />
        <KodeeBlock />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
