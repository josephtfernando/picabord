// The nav: which ground is behind it (glass tone), which section you are in (the gliding pill and aria-current),
// and out of the way on the way down, back on the way up. Plain scroll events: Lenis keeps firing them.
const nav = document.querySelector<HTMLElement>('header.nav');
if (nav) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wrap = nav.querySelector<HTMLElement>('.nav__links');
  const links = [...nav.querySelectorAll<HTMLAnchorElement>('.nav__links .nav__link[href^="#"]')];
  const glide = document.createElement('span');
  glide.className = 'nav__glide'; glide.setAttribute('aria-hidden', 'true');
  wrap?.prepend(glide);
  const grounds = [...document.querySelectorAll<HTMLElement>('main > section, footer.closing')];
  const DARK = '.hero, #system, #process, #questions, footer.closing';
  let tone = '', here: HTMLAnchorElement | null | undefined, lastY = scrollY, raf = 0;

  const under = (y: number) => grounds.find((g) => { const r = g.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
  const place = (a: HTMLAnchorElement | null) => {
    if (!wrap || !a || !a.offsetWidth) { glide.classList.remove('is-on'); return; }
    glide.style.setProperty('--x', `${a.offsetLeft}px`);
    glide.style.setProperty('--w', `${a.offsetWidth}px`);
    glide.classList.add('is-on');
  };
  const read = () => {
    raf = 0;
    nav.style.setProperty('--t', Math.min(1, Math.max(0, scrollY / 110)).toFixed(3));   // hero top = plain bar, 110px down = pill
    const t = under(40)?.matches(DARK) ? 'dark' : 'light';
    if (t !== tone) { tone = t; nav.dataset.tone = t; }
    const s = under(innerHeight * 0.4);
    const a = s ? links.find((l) => l.hash === `#${s.id}`) ?? null : null;
    if (a !== here) {
      here = a;
      links.forEach((l) => (l === a ? l.setAttribute('aria-current', 'location') : l.removeAttribute('aria-current')));
      place(a);
    }
    const dy = scrollY - lastY;
    if (Math.abs(dy) > 4) {
      const open = nav.classList.contains('is-open');
      if (open || scrollY < 160 || dy < 0 || nav.matches(':focus-within')) nav.removeAttribute('data-hidden');
      else if (!reduced) nav.setAttribute('data-hidden', '');
      lastY = scrollY;
    }
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(read); };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', () => { here = undefined; queue(); });
  nav.addEventListener('focusin', () => nav.removeAttribute('data-hidden'));
  document.fonts?.ready.then(() => { here = undefined; queue(); });
  read();
}
