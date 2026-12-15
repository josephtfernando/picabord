// Page-wide motion. Everything here is off under prefers-reduced-motion (the CSS only hides what this script can reveal).
const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* headings and lists enter once as they come into view */
const targets = [...$$('[data-rv]'), ...$$('[data-stagger]')];
if (reduced || !('IntersectionObserver' in window)) targets.forEach((t) => t.classList.add('is-in'));
else {
  $$('[data-stagger]').forEach((l) => [...l.children].forEach((c, i) => (c as HTMLElement).style.setProperty('--i', String(i))));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px', threshold: 0.1 });
  targets.forEach((t) => io.observe(t));
}
