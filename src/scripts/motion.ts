import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const FULL_REVEAL_DURATION = 0.55; // --dur-slow
const HERO_DURATION = 0.72; // full-only entrance duration
const HERO_STAGGER = 0.08; // full-only entrance stagger
const TAB_DURATION = 0.34; // full-only tab transition
const MAGNETIC_FACTOR = 0.14;

export function initFullMotion(): void {
  const root = document.documentElement;
  root.style.setProperty('--motion-reveal-duration', `${FULL_REVEAL_DURATION}s`);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  if (reduced) {
    document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => {
      element.classList.add('is-revealed');
    });
    root.classList.add('motion-ready');
    return;
  }

  if (finePointer) {
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const heroCopy = document.querySelector('[data-hero-enter]');
  if (heroCopy) {
    gsap.from(heroCopy.children, {
      opacity: 0,
      y: 22,
      duration: HERO_DURATION,
      stagger: HERO_STAGGER,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });
  }

  const revealEls = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  const revealNow = (element: HTMLElement) => element.classList.add('is-revealed');
  const checkVisible = () => {
    const vh = window.innerHeight || 900;
    revealEls.forEach((element) => {
      if (element.classList.contains('is-revealed')) return;
      const rect = element.getBoundingClientRect();
      if (rect.top < vh * 1.05) revealNow(element);
    });
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            revealNow(entry.target as HTMLElement);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px 40px 0px', threshold: 0.01 },
    );
    revealEls.forEach((element) => observer.observe(element));
  } else {
    revealEls.forEach(revealNow);
  }
  root.classList.add('motion-ready');
  checkVisible();
  window.addEventListener('scroll', checkVisible, { passive: true });

  document.addEventListener('sgs:tab-change', (event) => {
    const panel = (event as CustomEvent<{ panel?: HTMLElement }>).detail?.panel;
    if (!panel) return;
    gsap.fromTo(panel, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: TAB_DURATION, ease: 'power2.out' });
  });

  const magneticMedia = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (!magneticMedia.matches) return;

  const magneticButtons = Array.from(document.querySelectorAll<HTMLElement>('[data-magnetic]'));
  const invalidateButtons: Array<() => void> = [];
  magneticButtons.forEach((button) => {
    let rect: DOMRect | null = null;
    let frame = 0;
    let pending: { x: string; y: string } | null = null;
    const reset = () => {
      rect = null;
      pending = null;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      button.classList.remove('is-magnetic-active');
      button.style.removeProperty('--mag-x');
      button.style.removeProperty('--mag-y');
    };
    invalidateButtons.push(reset);
    const cacheRect = () => {
      rect = button.getBoundingClientRect();
    };
    const onMove = (event: PointerEvent) => {
      if (!rect) return;
      const dx = (event.clientX - (rect.left + rect.width / 2)) * MAGNETIC_FACTOR;
      const dy = (event.clientY - (rect.top + rect.height / 2)) * MAGNETIC_FACTOR;
      pending = { x: `${dx.toFixed(1)}px`, y: `${dy.toFixed(1)}px` };
      if (frame) return;
      frame = requestAnimationFrame(() => {
        if (pending) {
          button.style.setProperty('--mag-x', pending.x);
          button.style.setProperty('--mag-y', pending.y);
        }
        pending = null;
        frame = 0;
      });
    };
    button.addEventListener('pointerenter', () => {
      cacheRect();
      button.classList.add('is-magnetic-active');
    });
    button.addEventListener('pointermove', onMove);
    button.addEventListener('pointerleave', reset);
    button.addEventListener('pointercancel', reset);
    button.addEventListener('blur', reset);
  });
  const invalidate = () => invalidateButtons.forEach((reset) => reset());
  window.addEventListener('resize', invalidate, { passive: true });
  window.addEventListener('scroll', invalidate, { passive: true });
}
