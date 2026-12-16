// The hero's mark opens as the hero scrolls out: --mo-open runs 0 (joined) to 1 (blades apart).
// Transform-only, written on the section, so the three <g> pieces move on the compositor; nothing reflows.
// Reduced motion: the pieces stay joined and the property is never written.
const hero = document.querySelector<HTMLElement>('.hero[data-enter]');
const still = matchMedia('(prefers-reduced-motion: reduce)');

if (hero) {
  let raf = 0;
  let watching = true;

  const write = () => {
    raf = 0;
    if (!watching || still.matches) return;
    const r = hero.getBoundingClientRect();
    // the mark sits near the hero's top and has left the screen by ~0.3 of its height: open it over the first
    // 0.18, while it is still in view, so the parting is seen and not a detail that happens off screen
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height * 0.12)));
    hero.style.setProperty('--mo-open', p.toFixed(3));
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(write); };

  const arm = () => {
    if (still.matches) {
      cancelAnimationFrame(raf);
      raf = 0;
      hero.style.removeProperty('--mo-open');
      return;
    }
    // one observer: the hero's own height is the window; once its foot passes the top there is nothing to move
    new IntersectionObserver(([e]) => {
      watching = e.isIntersecting;
      if (watching) queue();
    }).observe(hero);
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    queue();
  };

  arm();
  still.addEventListener('change', arm);
}
