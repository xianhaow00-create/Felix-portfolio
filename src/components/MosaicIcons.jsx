// MosaicIcons — four polished, interactive SVG scenes for the Hobbies
// section. Each is a self-contained SVG that responds to the pointer:
//   • Travel   — tap anywhere on the map, the little traveller walks there
//   • Reading  — tap the book to turn a page, tap a spine to pick a book
//   • Badminton — hover: the shuttlecock flies to the racket (which swings)
//   • Mystic   — tap a tarot card to flip it and reveal a random blessing
// Polished vector art (gradients + soft shadows, smooth curves) — no more
// pixelated crispEdges blocks.

import { forwardRef, useEffect, useRef, useState } from 'react';

const Scene = forwardRef(function Scene(
  { children, label, onClick, onMouseEnter, onMouseLeave },
  ref
) {
  return (
    <svg
      ref={ref}
      viewBox="0 0 120 160"
      className="mosaic"
      role="img"
      aria-label={label}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      shapeRendering="geometricPrecision"
    >
      {children}
    </svg>
  );
});

/* ---------- Travel: map + walking traveller ---------- */
export function TravelIcon() {
  const svgRef = useRef(null);
  const posRef = useRef({ x: 22, y: 128 });
  const rafRef = useRef(0);
  const [person, setPerson] = useState(posRef.current);
  const [landmark, setLandmark] = useState(null);
  const [walking, setWalking] = useState(false);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  function toSvg(e) {
    const r = svgRef.current.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * 120,
      y: ((e.clientY - r.top) / r.height) * 160,
    };
  }
  function handleClick(e) {
    const p = toSvg(e);
    const lx = Math.max(16, Math.min(104, p.x));
    const ly = Math.max(26, Math.min(146, p.y));
    setLandmark({ x: lx, y: ly });
    const start = posRef.current;
    const tx = lx - 13;
    const ty = ly + 4;
    cancelAnimationFrame(rafRef.current);
    setWalking(true);
    const t0 = performance.now();
    const dur = 950;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; // easeInOut
      const nx = start.x + (tx - start.x) * e;
      const ny = start.y + (ty - start.y) * e;
      posRef.current = { x: nx, y: ny };
      setPerson({ x: nx, y: ny });
      if (k < 1) rafRef.current = requestAnimationFrame(step);
      else setWalking(false);
    };
    rafRef.current = requestAnimationFrame(step);
  }

  return (
    <Scene ref={svgRef} label="旅游：点地图任意位置，小人会走过去" onClick={handleClick}>
      <defs>
        <linearGradient id="travelMap" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4ecd6" />
          <stop offset="1" stopColor="#e7d9bc" />
        </linearGradient>
        <linearGradient id="travelWater" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c4e6ef" />
          <stop offset="1" stopColor="#8fc2d6" />
        </linearGradient>
        <radialGradient id="travelPin" cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#e7643f" />
          <stop offset="1" stopColor="#b5381f" />
        </radialGradient>
        <filter id="travelShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#3a2f1c" floodOpacity="0.2" />
        </filter>
      </defs>

      {/* map card */}
      <rect x="8" y="14" width="104" height="132" rx="12" fill="url(#travelMap)"
        stroke="#d9c6a0" strokeWidth="1.5" filter="url(#travelShadow)" />
      <path d="M92 14 L112 14 L112 34 Z" fill="#ddcaa1" />
      <path d="M92 14 L112 34 L92 34 Z" fill="#cdb88f" opacity="0.6" />

      {/* soft street grid */}
      <g stroke="#d6c49c" strokeWidth="2" opacity="0.6" strokeLinecap="round">
        <line x1="8" y1="62" x2="112" y2="62" />
        <line x1="8" y1="104" x2="112" y2="104" />
        <line x1="46" y1="14" x2="46" y2="146" />
        <line x1="82" y1="14" x2="82" y2="146" />
      </g>
      {/* little parks */}
      <rect x="16" y="22" width="22" height="18" rx="4" fill="#cfe0c2" opacity="0.75" />
      <rect x="90" y="26" width="18" height="20" rx="4" fill="#cfe0c2" opacity="0.75" />

      {/* water */}
      <path d="M8 122 Q34 114 60 122 T112 120 L112 146 L8 146 Z" fill="url(#travelWater)" />
      <path d="M8 122 Q34 114 60 122 T112 120" fill="none" stroke="#a9d6e2"
        strokeWidth="1.5" opacity="0.7" />

      {/* dashed route */}
      <path d="M22 130 Q40 96 60 80 T96 40" fill="none" stroke="#c8472f"
        strokeWidth="2.4" strokeDasharray="5 5" strokeLinecap="round" opacity="0.85" />

      {/* landmark pin */}
      {landmark && (
        <g transform={`translate(${landmark.x} ${landmark.y})`}>
          <ellipse cx="0" cy="6" rx="7" ry="2.4" fill="#000" opacity="0.12" />
          <path d="M0 4 C-9 -10 -9 -20 0 -20 C9 -20 9 -10 0 4 Z" fill="url(#travelPin)" />
          <circle cx="0" cy="-12" r="4" fill="#fff" />
        </g>
      )}

      {/* walking person */}
      <g transform={`translate(${person.x} ${person.y})`}>
        <g className={walking ? 'twalk' : ''}>
          <ellipse cx="0" cy="4" rx="6" ry="2" fill="#000" opacity="0.12" />
          <circle cx="0" cy="-30" r="5.5" fill="#3a2f26" />
          <path d="M-6 -24 Q0 -27 6 -24 L5 -7 Q0 -5 -5 -7 Z" fill="#c8472f" />
          <path d="M-4 -7 L-5 3" stroke="#3a2f26" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M4 -7 L5 3" stroke="#3a2f26" strokeWidth="3.4" strokeLinecap="round" />
        </g>
      </g>
    </Scene>
  );
}

/* ---------- Reading: book + page turn + pick ---------- */
const BOOKS = [{ color: '#c8472f' }, { color: '#2a6bc8' }, { color: '#3a8b4a' }];

export function ReadingIcon() {
  const svgRef = useRef(null);
  const flipT = useRef(0);
  const [book, setBook] = useState(0);
  const [flipping, setFlipping] = useState(false);

  useEffect(() => () => clearTimeout(flipT.current), []);

  function toSvg(e) {
    const r = svgRef.current.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * 120,
      y: ((e.clientY - r.top) / r.height) * 160,
    };
  }
  function handle(e) {
    const p = toSvg(e);
    if (p.y > 104) {
      const i = Math.max(0, Math.min(2, Math.floor((p.x - 18) / 38)));
      setBook(i);
    } else {
      setFlipping(true);
      clearTimeout(flipT.current);
      flipT.current = setTimeout(() => setFlipping(false), 600);
    }
  }

  const c = BOOKS[book].color;
  return (
    <Scene ref={svgRef} label="阅读：点书翻页，点下方书脊换书" onClick={handle}>
      <defs>
        <linearGradient id="readPage" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffdf6" />
          <stop offset="1" stopColor="#f1e7cf" />
        </linearGradient>
        <linearGradient id="readSheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <filter id="readShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#3a2f1c" floodOpacity="0.18" />
        </filter>
      </defs>

      <ellipse cx="60" cy="100" rx="48" ry="6" fill="#000" opacity="0.1" />

      {/* left page (cover colour) */}
      <path d="M14 40 Q34 34 56 40 L56 96 Q34 102 14 96 Z" fill={c} />
      <path d="M14 40 Q34 34 56 40 L56 96 Q34 102 14 96 Z" fill="url(#readSheen)" />
      {/* right page (cream) */}
      <path d="M64 40 Q86 34 106 40 L106 96 Q86 102 64 96 Z" fill="url(#readPage)"
        stroke="#e3d4b2" strokeWidth="1" />
      {/* spine */}
      <path d="M56 40 Q60 38 64 40 L64 96 Q60 98 56 96 Z" fill="#d8c8a4" />
      {/* text lines */}
      <g stroke="#b7a883" strokeWidth="1.4" opacity="0.8" strokeLinecap="round">
        <line x1="70" y1="50" x2="100" y2="50" />
        <line x1="70" y1="58" x2="100" y2="58" />
        <line x1="70" y1="66" x2="94" y2="66" />
        <line x1="70" y1="74" x2="100" y2="74" />
        <line x1="70" y1="82" x2="90" y2="82" />
      </g>
      <circle cx="34" cy="86" r="3" fill="#fff" opacity="0.7" />
      {/* bookmark ribbon */}
      <path d="M96 40 L96 60 L92 56 L88 60 L88 40 Z" fill="#c8472f" />

      {/* turning page */}
      {flipping && (
        <g className="rflip" style={{ transformBox: 'fill-box', transformOrigin: 'left center' }}>
          <path d="M64 40 Q86 34 106 40 L106 96 Q86 102 64 96 Z" fill={c} opacity="0.95" />
          <g stroke="#fff" strokeWidth="1.2" opacity="0.5">
            <line x1="70" y1="50" x2="100" y2="50" />
            <line x1="70" y1="58" x2="100" y2="58" />
            <line x1="70" y1="66" x2="94" y2="66" />
          </g>
        </g>
      )}

      {/* spines — tap to pick a book */}
      {BOOKS.map((b, i) => (
        <g key={i} transform={`translate(${18 + i * 38} 110)`}>
          <rect x="0" y={book === i ? -5 : 0} width="30" height="18" rx="3" fill={b.color}
            stroke={book === i ? '#e8c45a' : 'transparent'} strokeWidth={book === i ? 2 : 0} />
          <rect x="5" y={book === i ? -2 : 3} width="20" height="2" rx="1" fill="#fff" opacity="0.55" />
        </g>
      ))}
    </Scene>
  );
}

/* ---------- Badminton: racket + shuttlecock (hover fly) ---------- */
export function BadmintonIcon() {
  const [hit, setHit] = useState(false);
  return (
    <Scene
      label="羽毛球：悬停看球飞向球拍"
      onMouseEnter={() => setHit(true)}
      onMouseLeave={() => setHit(false)}
    >
      <defs>
        <linearGradient id="badFrame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a3c30" />
          <stop offset="1" stopColor="#2a211a" />
        </linearGradient>
        <linearGradient id="badHandle" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b07a4e" />
          <stop offset="1" stopColor="#7c4f2e" />
        </linearGradient>
        <radialGradient id="badCork" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#fffdf6" />
          <stop offset="1" stopColor="#ecdfc2" />
        </radialGradient>
        <linearGradient id="badFeather" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e7e1d2" />
        </linearGradient>
        <filter id="badShadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#3a2f1c" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* racket */}
      <g transform="translate(40 92)" filter="url(#badShadow)">
        <g className={hit ? 'bhit on' : 'bhit'}>
          <ellipse cx="0" cy="-26" rx="22" ry="28" fill="none"
            stroke="url(#badFrame)" strokeWidth="5" />
          <g stroke="#c9bda3" strokeWidth="1">
            <line x1="-13" y1="-46" x2="-13" y2="2" />
            <line x1="0" y1="-50" x2="0" y2="6" />
            <line x1="13" y1="-46" x2="13" y2="2" />
            <line x1="-20" y1="-26" x2="20" y2="-26" />
            <line x1="-20" y1="-12" x2="20" y2="-12" />
            <line x1="-17" y1="2" x2="17" y2="2" />
          </g>
          <rect x="-4" y="2" width="8" height="34" rx="4" fill="url(#badHandle)" />
          <g stroke="#5e3c22" strokeWidth="1" opacity="0.6">
            <line x1="-4" y1="10" x2="4" y2="10" />
            <line x1="-4" y1="18" x2="4" y2="18" />
            <line x1="-4" y1="26" x2="4" y2="26" />
          </g>
        </g>
      </g>

      {/* shuttlecock */}
      <g transform="translate(92 46)">
        <g className={hit ? 'bfly on' : 'bfly'}>
          <path d="M-6 -4 L-12 -22 Q0 -26 12 -22 L6 -4 Z" fill="url(#badFeather)"
            stroke="#d8cfb8" strokeWidth="0.8" />
          <g stroke="#cfc6ad" strokeWidth="0.8">
            <line x1="0" y1="-4" x2="0" y2="-24" />
            <line x1="-3" y1="-4" x2="-7" y2="-22" />
            <line x1="3" y1="-4" x2="7" y2="-22" />
          </g>
          <circle cx="0" cy="2" r="7" fill="url(#badCork)" stroke="#d8c79f" strokeWidth="1" />
          <path d="M-7 2 Q0 -2 7 2" fill="none" stroke="#cdb98e" strokeWidth="1" opacity="0.7" />
        </g>
      </g>
    </Scene>
  );
}

/* ---------- Mystic: tarot draw → reveal a random blessing ---------- */
const BLESSINGS = ['升职', '发财', '桃花', '大吉', '健康'];

export function MysticIcon() {
  // Round 9b: 5 blessings shuffled into a random permutation on mount (and
  // re-shuffled whenever the board is fully face-down), so the deck "messes
  // itself up" before each draw and the revealed blessings are always distinct.
  // Round 9c: a visible wash/riffle shuffle animation plays on each deal.
  const deal = () => {
    const perm = BLESSINGS.slice();
    for (let i = perm.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [perm[i], perm[j]] = [perm[j], perm[i]];
    }
    return perm.map((b) => ({ flipped: false, blessing: b }));
  };

  const [cards, setCards] = useState(deal);
  const [shuffling, setShuffling] = useState(true); // play a shuffle on mount
  const shuffleT = useRef(null);
  const wasUp = useRef(false);

  const reshuffle = () => {
    setCards(deal());
    setShuffling(true);
    clearTimeout(shuffleT.current);
    shuffleT.current = setTimeout(() => setShuffling(false), 1250);
  };

  // initial shuffle animation on mount
  useEffect(() => {
    shuffleT.current = setTimeout(() => setShuffling(false), 1250);
    return () => clearTimeout(shuffleT.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // when every card is face-down again, deal a fresh shuffled round
  useEffect(() => {
    const up = cards.some((c) => c.flipped);
    if (wasUp.current && !up && !shuffling) reshuffle();
    wasUp.current = up;
  }, [cards, shuffling]);

  const toggle = (i) =>
    setCards((prev) =>
      prev.map((c, idx) => (idx === i ? { ...c, flipped: !c.flipped } : c))
    );

  return (
    <Scene label="玄学：点一张牌，翻面看看今日的祝福">
      <defs>
        <linearGradient id="mystBack" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a2f63" />
          <stop offset="1" stopColor="#1f1a3a" />
        </linearGradient>
        <linearGradient id="mystGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3d98a" />
          <stop offset="1" stopColor="#c9a24b" />
        </linearGradient>
        <linearGradient id="mystFace" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf3df" />
          <stop offset="1" stopColor="#f0e2c2" />
        </linearGradient>
        <radialGradient id="mystGlow" cx="0.5" cy="0.42" r="0.6">
          <stop offset="0" stopColor="#ffd86a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffd86a" stopOpacity="0" />
        </radialGradient>
        <filter id="mystShadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000" floodOpacity="0.28" />
        </filter>
      </defs>

      {/* Round 9c: 5 cards fan out; each deal plays a visible wash-shuffle.
          While shuffling, cards gather ~70% toward centre with a slight scatter
          + tilt (CSS vars below drive the mysticShuffle keyframe in Play.css). */}
      {[12, 36, 60, 84, 108].map((cx, i) => {
        const gx = (60 - cx) * 0.7;
        const sy = (i - 2) * 3;
        const rot = (i - 2) * 10;
        return (
        <g
          key={i}
          className="mcard"
          transform={`translate(${cx} 58)`}
          onClick={() => toggle(i)}
          style={{
            cursor: shuffling ? 'default' : 'pointer',
            pointerEvents: shuffling ? 'none' : 'auto',
            animation: shuffling ? 'mysticShuffle 1.05s ease-in-out both' : undefined,
            animationDelay: shuffling ? `${i * 0.05}s` : `${-i * 0.8}s`,
            '--gx': `${gx}px`,
            '--sy': `${sy}px`,
            '--rot': `${rot}deg`,
          }}
        >
          <g transform={`rotate(${(i - 2) * 5})`}>
            <g
              style={{
                transform: cards[i].flipped ? 'scaleX(-1)' : 'scaleX(1)',
                transition: 'transform 0.6s cubic-bezier(0.34, 0.9, 0.4, 1)',
                transformBox: 'fill-box',
                transformOrigin: '50% 50%',
              }}
            >
              {/* back face — gold sigil on deep violet */}
              <g style={{ opacity: cards[i].flipped ? 0 : 1, transition: 'opacity 0.3s' }}>
                <rect x="-11" y="-17" width="22" height="34" rx="4"
                  fill="url(#mystBack)" filter="url(#mystShadow)" />
                <rect x="-8" y="-14" width="16" height="28" rx="3"
                  fill="none" stroke="url(#mystGold)" strokeWidth="1.1" />
                <circle cx="0" cy="-2" r="5" fill="none" stroke="url(#mystGold)" strokeWidth="1.2" />
                <g stroke="url(#mystGold)" strokeWidth="1">
                  <line x1="0" y1="-9" x2="0" y2="-7" />
                  <line x1="0" y1="4" x2="0" y2="6" />
                  <line x1="-7" y1="-2" x2="-5" y2="-2" />
                  <line x1="5" y1="-2" x2="7" y2="-2" />
                  <line x1="-5" y1="-7" x2="-3" y2="-5" />
                  <line x1="5" y1="-7" x2="3" y2="-5" />
                  <line x1="-5" y1="4" x2="-3" y2="2" />
                  <line x1="5" y1="4" x2="3" y2="2" />
                </g>
                <circle cx="0" cy="-2" r="1.8" fill="url(#mystGold)" />
              </g>

              {/* face — reveal a fixed blessing. The whole card flips with
                  scaleX(-1); we counter-mirror the TEXT with scale(-1,1) so the
                  Chinese blessing reads left-to-right correctly (Round 9 fix). */}
              <g style={{ opacity: cards[i].flipped ? 1 : 0, transition: 'opacity 0.3s', transitionDelay: cards[i].flipped ? '0.28s' : '0s' }}>
                <rect x="-11" y="-17" width="22" height="34" rx="4"
                  fill="url(#mystFace)" filter="url(#mystShadow)" />
                <rect x="-8" y="-14" width="16" height="28" rx="3"
                  fill="none" stroke="url(#mystGold)" strokeWidth="1.1" />
                <ellipse cx="0" cy="-1" rx="11" ry="11" fill="url(#mystGlow)" />
                {cards[i].blessing && (
                  <g transform="scale(-1,1)">
                    {cards[i].blessing.split('').map((ch, ci) => (
                      <text key={ci} x="0" y={ci === 0 ? -5 : 11} textAnchor="middle"
                        fontFamily="'Noto Serif SC','Songti SC',serif" fontSize="14"
                        fontWeight="700" fill="#c8472f" letterSpacing="1">{ch}</text>
                    ))}
                  </g>
                )}
                <g fill="url(#mystGold)" opacity="0.9">
                  <path d="M-9 -11 l0.8 1.6 1.6 0.8 -1.6 0.8 -0.8 1.6 -0.8 -1.6 -1.6 -0.8 1.6 -0.8 z" />
                  <path d="M9 9 l0.8 1.6 1.6 0.8 -1.6 0.8 -0.8 1.6 -0.8 -1.6 -1.6 -0.8 1.6 -0.8 z" />
                  <path d="M9 -9 l0.6 1.3 1.3 0.6 -1.3 0.6 -0.6 1.3 -0.6 -1.3 -1.3 -0.6 1.3 -0.6 z" />
                </g>
              </g>
            </g>
          </g>
        </g>
        );
      })}
    </Scene>
  );
}
