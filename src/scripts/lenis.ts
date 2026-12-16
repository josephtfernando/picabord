// Smooth scrolling for the whole page. Lenis keeps the native scroll position (so position: sticky, the scroll
// events and the IntersectionObservers in ui.ts still work) and only eases how it gets there.
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const lenis = reduced ? null : new Lenis({ autoRaf: true, lerp: 0.09, wheelMultiplier: 0.95, anchors: true });

// the open menu sheet locks the page (system.js sets body.nav-locked): Lenis must not scroll it behind the sheet
if (lenis) new MutationObserver(() => (document.body.classList.contains('nav-locked') ? lenis.stop() : lenis.start())).observe(document.body, { attributes: true, attributeFilter: ['class'] });
(window as unknown as { __lenis?: Lenis | null }).__lenis = lenis;
