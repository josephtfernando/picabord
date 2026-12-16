import { lenis } from './lenis';
// Small vanilla layer. The menu, phone bar, form checks and the dealt moment come from /assets/system.js.
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

/* service picker: one need at a time, answers read in place */
const needs = $$<HTMLButtonElement>('[data-need]');
function pick(id: string, focus = false, redraw = false) {
  needs.forEach((b) => {
    const on = b.dataset.need === id;
    b.setAttribute('aria-pressed', String(on));
    const a = document.getElementById(b.getAttribute('aria-controls')!);
    if (a) answer(a, on, redraw);
    if (on) b.closest('.needs')?.style.setProperty('--i', b.dataset.i!);
    if (on && focus) b.focus();
  });
}
/* the incoming card restarts its drawing (hide, reflow, show); the outgoing one fades and hides when its fade ends */
function answer(a: HTMLElement, on: boolean, redraw: boolean) {
  if (on) {
    if (a.hidden || redraw || a.classList.contains('is-leaving')) { a.classList.remove('is-leaving'); a.hidden = true; void a.offsetWidth; a.hidden = false; }
    return;
  }
  if (a.hidden) return;
  if (reduced) { a.hidden = true; return; }
  a.classList.add('is-leaving');
  const end = (e: AnimationEvent) => {
    if (e.target !== a) return;
    a.removeEventListener('animationend', end);
    if (a.classList.contains('is-leaving')) { a.classList.remove('is-leaving'); a.hidden = true; }
  };
  a.addEventListener('animationend', end);
}
needs.forEach((b, i) => {
  b.addEventListener('click', () => { pick(b.dataset.need!); chip(b.dataset.need!); });   // the enquiry form's chip follows the pick
  b.addEventListener('keydown', (e) => {
    const n = needs.length;
    const j = e.key === 'ArrowDown' ? (i + 1) % n : e.key === 'ArrowUp' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (j < 0) return;
    e.preventDefault();
    pick(needs[j].dataset.need!, true);
    chip(needs[j].dataset.need!);
  });
});
/* the pictures loop only on screen, and the open card draws itself in when the section first arrives */
const svc = $('#services');
if (svc && 'IntersectionObserver' in window) {
  let seen = false;
  new IntersectionObserver(([e]) => {
    svc.classList.toggle('is-out', !e.isIntersecting);
    if (e.isIntersecting && !seen) {
      seen = true;
      const cur = needs.find((b) => b.getAttribute('aria-pressed') === 'true');
      if (cur) pick(cur.dataset.need!, false, true);
    }
  }, { threshold: 0.25 }).observe(svc);
}

/* a ?service= link picks the form's chip */
function chip(id: string) {
  const r = $<HTMLInputElement>(`input[name="service"][value="${CSS.escape(id)}"]`);
  if (r) r.checked = true;
}
const q = new URLSearchParams(location.search).get('service');
if (q) chip(q);

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/* how far a pinned section has scrolled: 0 at its top, 1 when its pin lets go */
const progress = (sec: Element) => { const r = sec.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };

/* nav: clear over the hero, solid after it; the mark's edges follow the pointer */
const nav = $('header.nav'), hero = $('.hero');
if (nav && hero) {
  new IntersectionObserver(([e]) => nav.classList.toggle('nav--over', e.isIntersecting), { rootMargin: '-260px 0px 0px 0px' }).observe(hero);
  if (!reduced) {   // the idle motion runs only while the hero is on screen, after its entrance
    let on = false, ready = false;
    const set = () => hero.classList.toggle('is-live', on && ready);
    new IntersectionObserver(([e]) => { on = e.isIntersecting; set(); }).observe(hero);
    setTimeout(() => { ready = true; set(); }, 2400);
  }
}

/* nav: dark once the contact ground is behind it */
const closing = $('footer.closing');
if (nav && closing) {
  let io: IntersectionObserver | undefined;
  const watch = () => {
    io?.disconnect();
    io = new IntersectionObserver(([e]) => nav.classList.toggle('nav--dark', e.isIntersecting), { rootMargin: `0px 0px ${72 - innerHeight}px 0px` });
    io.observe(closing);
  };
  watch(); addEventListener('resize', watch);
}

/* system: one timeline, p from 0 (five tools) to 1 (one system). The windows gather into a stack at the system's
   centre, the stack fades as one layer (so no copy shows through another), then the system rises and its parts
   follow in turn. A wide screen pins it and scrolling drives p through a lerp, so it never jerks; anywhere else
   the switch plays it (1.6s), and a tablet plays it once on arrival. A phone cross-fades in CSS. */
const sys = $('#system');
const stage = $('[data-sys-stage]');
if (sys && stage) {
  const wins = $$('.win', stage);
  const tools = $('[data-sys-today]', stage)!;
  const app = $('[data-sys-app]', stage)!;
  const parts = $$('[data-part]', app);
  const row = $('.is-row', app)!, press = $('[data-sys-press]', app)!;
  const btns = $$('[data-sys]', sys);
  const capEl = $('.sys__cap', sys)!, cap = $('[data-sys-cap]', sys)!, num = $('[data-sys-n]', sys)!;
  const beats: string[] = JSON.parse(capEl.dataset.beats!);
  const track = sys.firstElementChild as HTMLElement;   // the pin's track, between the two hand-overs
  const pinSys = () => !reduced && matchMedia('(min-width: 1024px) and (min-height: 640px)').matches;
  const phone = () => matchMedia('(max-width: 639px)').matches;
  const io = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const sine = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
  const TILT = [-2.2, 1.6, 2.6, 1.9, -1.6];   // the windows' resting tilt (sys.css)
  const ORDER = [0, 1, 2, 1, 0];   // the outer windows leave first; the middle one arrives last, on top
  let p = reduced ? 1 : 0, goal = p, beat = -1, raf = 0, last = 0, capT = 0, touched = false;
  let deck: { x: number; y: number }[] = [];
  const seg = (a: number, b: number) => io(clamp((p - a) / (b - a)));
  const say = (b: number) => {
    const first = beat < 0;
    beat = b;
    const put = () => { cap.textContent = beats[b]; num.textContent = `${b + 1}/3`; capEl.classList.remove('is-swap'); };
    clearTimeout(capT);
    if (first || reduced) return put();
    capEl.classList.add('is-swap');
    capT = window.setTimeout(put, 260);
    // the #1041 status is pressed once, as the last beat lands
    if (b === 2) setTimeout(() => { press.classList.add('is-pressed'); setTimeout(() => press.classList.remove('is-pressed'), 240); }, 320);
  };
  const render = () => {
    if (phone()) {
      [...wins, tools, app, ...parts].forEach((el) => { el.style.transform = ''; el.style.opacity = ''; el.style.rotate = ''; });
      row.style.setProperty('--lit', '1');
    } else {
      wins.forEach((w, i) => {
        const o = ORDER[i] * 0.05, t = seg(0.06 + o, 0.34 + o), d = deck[i] ?? { x: 0, y: 0 };
        w.style.transform = `translate3d(${(d.x * t).toFixed(1)}px, ${(d.y * t).toFixed(1)}px, 0) scale(${(1 - 0.3 * t).toFixed(4)})`;
        w.style.rotate = `${((1 - t) * TILT[i]).toFixed(2)}deg`;   // straightens as it joins the stack
      });
      tools.style.opacity = String(1 - seg(0.4, 0.52));
      const a = seg(0.48, 0.64);
      app.style.opacity = String(a);
      app.style.transform = `translate3d(0, ${(28 * (1 - a)).toFixed(1)}px, 0) scale(${(0.97 + 0.03 * a).toFixed(4)})`;
      parts.forEach((el, k) => {
        const t = seg(0.56 + k * 0.04, 0.72 + k * 0.04);
        el.style.opacity = String(t);
        el.style.transform = `translate3d(0, ${(14 * (1 - t)).toFixed(1)}px, 0)`;
      });
      row.style.setProperty('--lit', seg(0.88, 0.98).toFixed(3));
    }
    const b = p < 0.38 ? 0 : p < 0.72 ? 1 : 2;
    if (b !== beat) say(b);
    const st = p >= 0.5 ? 'with' : 'today';
    if (sys.dataset.state !== st) {
      sys.dataset.state = st;
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.sys === st)));
      tools.setAttribute('aria-hidden', String(st === 'with'));
      app.setAttribute('aria-hidden', String(st === 'today'));
    }
  };
  // where the stack forms: the system's centre, each window a little lower than the last
  // the dashboard is drawn at 1030 x 732 and scaled to fit the stage (--k, sys.css); a phone lays it out fluidly instead
  const fit = () => {
    const r = stage.getBoundingClientRect();
    stage.style.setProperty('--k', phone() ? '1' : clamp(Math.min(r.width / 1030, r.height / 732) * 0.98, 0.3, 1.3).toFixed(4));
  };
  const measure = () => {
    fit();
    if (phone()) return render();
    wins.forEach((w) => { w.style.transform = 'none'; });
    app.style.transform = 'none';
    const r = app.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    deck = wins.map((w, i) => {
      const a = w.getBoundingClientRect();
      return { x: cx - (a.left + a.width / 2), y: cy - (a.top + a.height / 2) + (i - 2) * 10 };
    });
    render();
  };
  // a wide screen: p eases after the scroll (time-based lerp), and stops when it arrives
  const target = () => clamp((progress(track) - 0.06) / 0.86);
  const loop = (now: number) => {
    const dt = Math.min(64, now - (last || now - 16));
    last = now;
    p += (goal - p) * (1 - Math.exp(-dt / 140));
    if (Math.abs(goal - p) < 0.0005) p = goal;
    render();
    raf = p === goal ? 0 : requestAnimationFrame(loop);
  };
  const follow = () => { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } };
  // Lenis already eases the scroll, so with it p follows the scroll one-to-one (a second lerp would lag behind it)
  const onScroll = () => { if (!pinSys()) return; goal = target(); if (lenis) { p = goal; render(); } else follow(); };
  // anywhere else: the switch plays the timeline
  const play = (to: number) => {
    cancelAnimationFrame(raf); raf = 0;
    if (reduced || phone()) { p = goal = to; render(); return; }
    const from = p, t0 = performance.now(), dur = 1600 * Math.abs(to - from);
    const step = (now: number) => {
      const k = clamp((now - t0) / Math.max(1, dur));
      p = goal = from + (to - from) * sine(k); render();
      raf = k < 1 ? requestAnimationFrame(step) : 0;
    };
    raf = requestAnimationFrame(step);
  };
  // pinned: the switch glides the page to that end of the story over 1.6s (Lenis stops it when the visitor scrolls)
  const glide = (to: number) => {
    const top = track.getBoundingClientRect().top + scrollY, span = track.offsetHeight - innerHeight;
    const y = top + span * (0.06 + 0.86 * to) + (to ? 2 : -2);
    if (lenis) lenis.scrollTo(y, { duration: 1.6, easing: sine });
    else scrollTo({ top: y, behavior: 'smooth' });
  };
  btns.forEach((b) => b.addEventListener('click', () => {
    touched = true;
    const to = b.dataset.sys === 'with' ? 1 : 0;
    if (pinSys()) glide(to); else play(to);
  }));
  if (!reduced && 'IntersectionObserver' in window) {
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || touched || pinSys() || phone()) return;
      seen.disconnect();
      setTimeout(() => { if (!touched && p === 0) play(1); }, 600);
    }, { threshold: 0.6 });
    seen.observe(stage);
  }
  const reset = () => { measure(); if (pinSys()) { cancelAnimationFrame(raf); raf = 0; p = goal = target(); render(); } };
  reset();
  addEventListener('resize', reset);
  document.fonts?.ready.then(reset);
  addEventListener('scroll', onScroll, { passive: true });
}

/* process: where it pins (src/styles/process.css), one object holds the middle of the screen and changes state as the
   section scrolls (a thread, the written scope, the build, the support card); the four texts change beside it.
   f (0..3) eases after the scroll. Elsewhere the four stages are stacked, each with its own card, and nothing moves. */
const proc = $('#process'), procStage = $('[data-proc]');
if (proc && procStage) {
  const items = $$('[data-stage]', proc), ticks = $$<HTMLButtonElement>('[data-go]', proc);
  const fill = $('[data-fill]', proc)!, obj = $('[data-object]', proc)!, fit = $('[data-fit]', proc)!, shell = $('[data-shell]', proc)!;
  const layers = $$('[data-layer]', proc), said = $$('[data-status]', proc);
  const story = matchMedia('(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)');
  const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
  let f = 0, goal = 0, raf = 0, on = -1, seen = false, W = 1, H = 1, sz: number[][] = [];
  const measure = () => {
    if (!story.matches) return;
    W = fit.offsetWidth; H = fit.offsetHeight;
    sz = layers.map((l) => [l.offsetWidth, l.offsetHeight]);
    const r = obj.getBoundingClientRect();
    fit.style.setProperty('--k', Math.min(1, r.width / W, r.height / H).toFixed(4));
  };
  const render = () => {
    const pin = story.matches;
    items.forEach((it, i) => {
      const d = f - i;   // held while within .12 of its stage, gone by .5: two texts never show at once
      it.style.opacity = pin ? String(clamp(1 - (Math.abs(d) - 0.12) / 0.38)) : '';
      it.style.setProperty('--d', pin ? d.toFixed(4) : '0');
    });
    if (pin && sz.length) {
      // the shell takes the size between the two states and each state rides it: the thread shrinks into the scope,
      // the scope grows into the build, the build shrinks into the support card. One state is gone just as the next arrives, so their texts never cross.
      const i = Math.min(2, Math.floor(f)), t = ease(f - i);
      const w = lerp(sz[i][0], sz[i + 1][0], t), h = lerp(sz[i][1], sz[i + 1][1], t);
      shell.style.transform = `scale(${(w / W).toFixed(4)}, ${(h / H).toFixed(4)})`;
      layers.forEach((l, j) => {
        const a = Math.abs(f - j);
        l.style.opacity = String(clamp(1 - (a - 0.12) / 0.38));
        l.style.transform = `scale(${Math.min(w / sz[j][0], h / sz[j][1]).toFixed(4)})`;
        // its parts arrive once it holds the stage in view, and reset once it is gone
        if (seen && a < 0.25) l.classList.add('is-at'); else if (!seen || a > 0.55) l.classList.remove('is-at');
      });
    }
    fill.style.transform = `scaleX(${f / 3})`;
    const k = Math.round(f);
    if (k !== on) {
      on = k;
      ticks.forEach((t, j) => (j === k ? t.setAttribute('aria-current', 'step') : t.removeAttribute('aria-current')));
      said.forEach((s, j) => s.classList.toggle('is-on', j === k));
    }
  };
  // Lenis eases the scroll; this eases the stage after it (time-based, ~170ms) so a stage change never snaps
  let lastT = 0;
  const loop = (now: number) => {
    const dt = Math.min(64, now - (lastT || now - 16));
    lastT = now;
    f += (goal - f) * (1 - Math.exp(-dt / 170));
    if (Math.abs(goal - f) < 0.0005) f = goal;
    render();
    raf = f === goal ? (lastT = 0) : requestAnimationFrame(loop);
  };
  const tick = () => {
    if (!story.matches) return;
    // each stage holds for the outer 20% of its third and moves in the middle 60%
    const r = progress(proc) * 3, i = Math.min(2, Math.floor(r)), b = proc.getBoundingClientRect();
    goal = i + clamp((r - i - 0.2) / 0.6);
    seen = b.top < innerHeight * 0.4 && b.bottom > innerHeight * 0.6;
    if (!raf) raf = requestAnimationFrame(loop);
  };
  ticks.forEach((t, i) => t.addEventListener('click', () => {
    const top = proc.getBoundingClientRect().top + scrollY;
    const y = top + ((proc.offsetHeight - innerHeight) * i) / 3;
    if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: 'smooth' });
  }));
  const refit = () => {
    measure(); tick();
    if (!story.matches) { f = goal = 0; render(); }
  };
  addEventListener('resize', refit);
  story.addEventListener('change', refit);
  document.fonts?.ready.then(refit);
  addEventListener('scroll', tick, { passive: true });
  measure();
  tick(); f = goal;   // start where the page loaded, without a run-in
  render();
}

/* the shortest chain: the middle links are struck once, as the rows enter view */
const chain = $('[data-chain]');
if (chain) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) chain.classList.add('is-struck');
  else {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { chain.classList.add('is-struck'); io.disconnect(); }
    }, { threshold: 0.6 });
    io.observe(chain);
  }
}

/* copy the address */
$$('[data-copy]').forEach((b) => {
  const label = b.textContent;
  b.addEventListener('click', async () => {
    const text = b.dataset.copy!;
    try { await navigator.clipboard.writeText(text); }
    catch {
      const t = document.createElement('textarea');
      t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.append(t); t.select();
      try { document.execCommand('copy'); } catch { /* the address is on screen to copy by hand */ }
      t.remove();
    }
    b.textContent = 'Copied';
    setTimeout(() => { b.textContent = label; }, 1800);
  });
});

/* the message grows with what is typed */
$$<HTMLTextAreaElement>('.form textarea').forEach((t) => {
  const grow = () => { t.style.height = 'auto'; t.style.height = `${t.scrollHeight}px`; };
  t.addEventListener('input', grow);
});

/* print: every answer is written out, then the page goes back to how it was (closing.css has the print sheet).
   The name="faq" group lets only one answer stay open, so the name is lifted while printing. */
let wasOpen: HTMLDetailsElement[] = [];
addEventListener('beforeprint', () => {
  const all = $$<HTMLDetailsElement>('details[name="faq"]');
  wasOpen = all.filter((d) => d.open);
  all.forEach((d) => { d.removeAttribute('name'); d.open = true; });
});
addEventListener('afterprint', () => { $$<HTMLDetailsElement>('details:not([name])').forEach((d) => { d.setAttribute('name', 'faq'); d.open = wasOpen.includes(d); }); });
