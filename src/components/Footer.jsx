export function Footer() {
  const y = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="wrap footer__in">
        <span className="footer__brand">Felix Wu — Visual Designer</span>
        <span>© {y} · Crafted with care in Guangzhou</span>
        <span className="footer__top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          Back to top ↑
        </span>
      </div>
    </footer>
  );
}
