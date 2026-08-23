// AboutEditPad — a draggable, editable adjustment pad the user can place
// anywhere inside the (red) About section to dial in alignment/spacing,
// then copy the exact position back to me. Pure browser-side tool; the
// position + text persist to localStorage so it survives reloads.
import { useEffect, useRef, useState } from 'react';
import './About.css'; // ← Round 5 fix: this stylesheet was never imported, so
//   the pad rendered completely unstyled (invisible / "not editable").

const LS_KEY = 'about-editpad-v2';
const DEFAULT = {
  x: 671,
  y: 229,
  visible: true,
  text: 'About · 关于我\nAbout',
};

export function AboutEditPad() {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) return { ...DEFAULT, ...JSON.parse(raw) };
    } catch {}
    return DEFAULT;
  });
  const [toast, setToast] = useState('');
  const drag = useRef(null);
  const padRef = useRef(null);
  const bodyRef = useRef(null);
  const sectionRef = useRef(null);

  // persist
  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  // seed the editable body once (avoid React re-render cursor jumps)
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.textContent = state.text;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Round 5 fix: the section carries both `.section` and `.about`, so the
  // drag clamp now resolves to the real (red) About box — not the window.
  useEffect(() => {
    sectionRef.current = padRef.current?.closest('.section, .about') || null;
  }, []);

  function onPointerDown(e) {
    if (e.target.closest('[data-no-drag]')) return; // ignore buttons
    const pad = padRef.current;
    const r = pad.getBoundingClientRect();
    drag.current = {
      offX: e.clientX - r.left,
      offY: e.clientY - r.top,
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  }
  function onPointerMove(e) {
    if (!drag.current) return;
    const sec = sectionRef.current;
    const sb = sec
      ? sec.getBoundingClientRect()
      : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
    const pad = padRef.current;
    const pb = pad.getBoundingClientRect();
    let nx = e.clientX - sb.left - drag.current.offX;
    let ny = e.clientY - sb.top - drag.current.offY;
    nx = Math.max(8, Math.min(sb.width - pb.width - 8, nx));
    ny = Math.max(8, Math.min(sb.height - pb.height - 8, ny));
    setState((s) => ({ ...s, x: nx, y: ny }));
  }
  function onPointerUp() {
    drag.current = null;
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
  }
  function onKeyDown(e) {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft') setState((s) => ({ ...s, x: Math.max(8, s.x - step) }));
    else if (e.key === 'ArrowRight') setState((s) => ({ ...s, x: s.x + step }));
    else if (e.key === 'ArrowUp') setState((s) => ({ ...s, y: Math.max(8, s.y - step) }));
    else if (e.key === 'ArrowDown') setState((s) => ({ ...s, y: s.y + step }));
    else return;
    e.preventDefault();
  }
  // persist edits on blur (uncontrolled contentEditable → no cursor jump)
  function onBodyBlur(e) {
    const txt = e.currentTarget.textContent || '';
    setState((s) => (s.text === txt ? s : { ...s, text: txt }));
  }
  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 1400);
  }
  function copyPos() {
    const text = `/* About 调整版块 */\nleft: ${Math.round(state.x)}px;\ntop: ${Math.round(state.y)}px;\n文本: ${state.text}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => flash('已复制位置 ✓'),
        () => window.prompt('复制以下位置：', text)
      );
    } else {
      window.prompt('复制以下位置：', text);
    }
  }

  if (!state.visible) {
    return (
      <button
        className="about-editpad-reopen"
        data-no-drag
        onClick={() => setState((s) => ({ ...s, visible: true }))}
      >
        ✎ 调整 About
      </button>
    );
  }

  return (
    <div
      ref={padRef}
      className="about-editpad"
      style={{ left: state.x, top: state.y }}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <div className="about-editpad__bar" onPointerDown={onPointerDown}>
        <span className="about-editpad__grip">⋮⋮</span>
        <span className="about-editpad__title">About 调整版块</span>
        <button
          className="about-editpad__x"
          data-no-drag
          onClick={() => setState((s) => ({ ...s, visible: false }))}
          aria-label="收起"
        >
          ×
        </button>
      </div>
      <div
        ref={bodyRef}
        className="about-editpad__body"
        contentEditable
        suppressContentEditableWarning
        onBlur={onBodyBlur}
        title="点这里直接编辑文字"
      />
      <div className="about-editpad__foot" data-no-drag>
        <button className="about-editpad__btn" onClick={copyPos}>
          复制位置
        </button>
        <span className="about-editpad__hint">拖标题移动 · 点文字编辑 · 方向键微调</span>
      </div>
      {toast && <div className="about-editpad__toast">{toast}</div>}
    </div>
  );
}
