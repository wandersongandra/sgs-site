/**
 * Sistema de movimento do site SGS.
 * Regras: só transform/opacity; nada roda com prefers-reduced-motion; tudo funciona sem JS (conteúdo visível).
 * Detalhes em docs/MOTION.md.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

const root = document.documentElement;
const reduce = root.classList.contains('reduce-motion');
const fine = root.classList.contains('fine');
let lenis: Lenis | null = null;

const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => Array.from(c.querySelectorAll<T>(s));

export function initMotion(): void {
  gsap.registerPlugin(ScrollTrigger);
  splitHeadings();
  initHeader();
  initMenu();
  initConsole();
  initModules();
  initOffline();
  initReveals();
  initChat();
  if (!reduce) {
    initSmoothScroll();
    initHeroScroll();
    initJourney();
    initMagnetic();
    initTilt();
  }
  initAnchors();
  requestAnimationFrame(() => $('[data-hero]')?.classList.add('is-loaded'));
}

/* ---------- utilidades ---------- */
function splitHeadings(): void {
  for (const el of $$('[data-split]')) {
    if (el.dataset.splitDone) continue;
    const text = (el.textContent ?? '').trim().replace(/\s+/g, ' ');
    el.setAttribute('aria-label', text);
    el.textContent = '';
    text.split(' ').forEach((word, k) => {
      const outer = document.createElement('span');
      outer.className = 'sw';
      outer.setAttribute('aria-hidden', 'true');
      const inner = document.createElement('span');
      inner.textContent = word;
      inner.style.setProperty('--k', String(k));
      outer.append(inner);
      el.append(outer, document.createTextNode(' '));
    });
    el.dataset.splitDone = '1';
    el.classList.add('is-ready');
  }
}

function initReveals(): void {
  const items = $$('[data-reveal], [data-split]');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  // atraso em cascata para irmãos
  for (const group of $$('[data-reveal-group]')) {
    $$('[data-reveal]', group).forEach((el, i) => el.style.setProperty('--rd', String(i)));
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.05 },
  );
  items.forEach((el) => io.observe(el));
}

/* ---------- header: estado escuro/claro, esconder ao descer, progresso ---------- */
function initHeader(): void {
  const header = $('[data-header]');
  const hero = $('[data-hero]');
  const journey = $('[data-journey]');
  const final = $('[data-final]');
  const bar = $('[data-progress]');
  if (!header) return;
  let lastY = window.scrollY;
  let ticking = false;
  const darkZones = [hero, journey, final].filter(Boolean) as HTMLElement[];
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const probe = 34;
    const onDark = darkZones.some((z) => {
      const r = z.getBoundingClientRect();
      return r.top <= probe && r.bottom > probe;
    }) || !!$('.nf');
    header.classList.toggle('is-scrolled', y > 24);
    header.classList.toggle('is-light', !onDark);
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    if (!root.classList.contains('menu-open')) {
      if (goingDown && y > 600) header.classList.add('is-hidden');
      else if (goingUp || y < 600) header.classList.remove('is-hidden');
    }
    lastY = y;
    if (bar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    }
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();

  // item de menu atual
  const links = $$<HTMLAnchorElement>('[data-nav-link]');
  const sections = links.map((a) => $(a.hash)).filter(Boolean) as HTMLElement[];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          links.forEach((a) => (a.hash === '#' + e.target.id ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((s) => io.observe(s));
  }
}

/* ---------- menu mobile ---------- */
function initMenu(): void {
  const btn = $<HTMLButtonElement>('[data-menu-toggle]');
  const menu = $('[data-menu]');
  const label = $('[data-menu-label]');
  if (!btn || !menu) return;
  const set = (open: boolean) => {
    btn.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Fechar menu' : 'Abrir menu';
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => root.classList.add('menu-open'));
      lenis?.stop();
      document.body.style.overflow = 'hidden';
    } else {
      root.classList.remove('menu-open');
      menu.hidden = true;
      lenis?.start();
      document.body.style.overflow = '';
    }
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); }
  });
  window.matchMedia('(min-width: 1100px)').addEventListener('change', (m) => { if (m.matches) set(false); });
}

/* ---------- console do hero: 4 etapas, autoplay pausável ---------- */
function initConsole(): void {
  const el = $('[data-console]');
  if (!el) return;
  const steps = $$<HTMLButtonElement>('[data-console-step]', el);
  const cap = $('[data-console-caption]', el);
  const pause = $<HTMLButtonElement>('[data-console-pause]', el);
  const pauseLabel = $('[data-pause-label]', el);
  const sync = $('[data-sync-label]', el);
  const CYCLE = 4200;
  el.style.setProperty('--cycle', CYCLE + 'ms');
  let i = 0;
  let timer = 0;
  let userPaused = reduce;
  let hoverPaused = false;
  let visible = true;
  const syncLabels = ['Sincronizado', 'Aguardando assinatura', 'Documento gerado', 'Atualizado agora'];

  const go = (n: number) => {
    i = (n + steps.length) % steps.length;
    el.dataset.step = String(i);
    steps.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    if (cap) cap.textContent = steps[i].dataset.caption ?? '';
    if (sync) sync.textContent = syncLabels[i];
    // reinicia a barra de progresso da etapa
    const bar = $('.console-step-bar span', steps[i]);
    if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
    schedule();
  };
  const schedule = () => {
    window.clearTimeout(timer);
    const paused = userPaused || hoverPaused || !visible;
    el.classList.toggle('is-paused', userPaused || hoverPaused);
    if (!paused) timer = window.setTimeout(() => go(i + 1), CYCLE);
  };
  const setUserPaused = (p: boolean) => {
    userPaused = p;
    pause?.setAttribute('aria-pressed', String(p));
    if (pauseLabel) pauseLabel.textContent = p ? 'Retomar a demonstração automática' : 'Pausar a demonstração automática';
    schedule();
  };
  steps.forEach((b, k) => b.addEventListener('click', () => go(k)));
  pause?.addEventListener('click', () => setUserPaused(!userPaused));
  el.addEventListener('pointerenter', (e) => { if ((e as PointerEvent).pointerType === 'mouse') { hoverPaused = true; schedule(); } });
  el.addEventListener('pointerleave', () => { hoverPaused = false; schedule(); });
  el.addEventListener('focusin', () => { hoverPaused = true; schedule(); });
  el.addEventListener('focusout', () => { hoverPaused = false; schedule(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; schedule(); }).observe(el);
  }
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; schedule(); });
  if (reduce) setUserPaused(true);
  go(0);
}

/* ---------- abas de módulos (WAI-ARIA tabs) ---------- */
function initModules(): void {
  const wrap = $('[data-mod-tabs]');
  if (!wrap) return;
  const tabs = $$<HTMLButtonElement>('[data-mod-tab]', wrap);
  const ink = $('[data-mod-ink]', wrap);
  const panels = $$('[data-mod-panel]');
  const select = (k: number, focus = false) => {
    tabs.forEach((t, j) => {
      const on = j === k;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panels[j].dataset.active = String(on);
    });
    if (focus) tabs[k].focus();
    if (ink) ink.style.setProperty('--ink-y', tabs[k].offsetTop + 'px');
    // no mobile, traz a aba para a área visível sem rolar a página
    const t = tabs[k];
    const wr = wrap.getBoundingClientRect();
    const tr = t.getBoundingClientRect();
    if (wrap.scrollWidth > wrap.clientWidth + 2 && (tr.left < wr.left || tr.right > wr.right)) {
      wrap.scrollTo({ left: wrap.scrollLeft + (tr.left - wr.left) - 24, behavior: reduce ? 'auto' : 'smooth' });
    }
    ScrollTrigger.refresh();
  };
  tabs.forEach((t, k) => {
    t.addEventListener('click', () => select(k));
    t.addEventListener('keydown', (e) => {
      const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (e.key in keys) { e.preventDefault(); select((k + keys[e.key] + tabs.length) % tabs.length, true); }
      if (e.key === 'Home') { e.preventDefault(); select(0, true); }
      if (e.key === 'End') { e.preventDefault(); select(tabs.length - 1, true); }
    });
  });
  if (ink) ink.style.setProperty('--ink-y', tabs[0].offsetTop + 'px');
}

/* ---------- simulador de sinal (offline) ---------- */
function initOffline(): void {
  const sec = $('[data-offline]');
  const btn = $<HTMLButtonElement>('[data-signal]', sec ?? document);
  const state = $('[data-signal-state]', sec ?? document);
  if (!sec || !btn) return;
  btn.addEventListener('click', () => {
    const off = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(off));
    sec.dataset.online = String(!off);
    if (state) state.textContent = off ? 'Sem internet · veja o que continua funcionando' : 'Conectado · tudo disponível';
  });
}

/* ---------- conversa da Sophie entra em sequência ---------- */
function initChat(): void {
  const chat = $('[data-chat]');
  if (!chat) return;
  const msgs = $$('.msg', chat);
  const typing = $('.chat-typing', chat);
  if (reduce || !('IntersectionObserver' in window)) { msgs.forEach((m) => m.classList.add('is-on')); return; }
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    let t = 200;
    msgs.forEach((m) => {
      const isSophie = m.classList.contains('msg-sophie');
      if (isSophie) {
        window.setTimeout(() => typing?.classList.add('is-on'), t);
        t += 900;
      }
      window.setTimeout(() => { typing?.classList.remove('is-on'); m.classList.add('is-on'); }, t);
      t += 700;
    });
  }, { threshold: 0.35 });
  io.observe(chat);
}

/* ---------- Lenis (só ponteiro fino) ---------- */
function initSmoothScroll(): void {
  if (!fine || window.innerWidth < 1024) return;
  lenis = new Lenis({ duration: 1.05, easing: (t) => 1 - Math.pow(1 - t, 4) });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

function initAnchors(): void {
  for (const a of $$<HTMLAnchorElement>('a[href^="#"]')) {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      const focusTarget = () => {
        const f = target.matches('section, main') ? target : target;
        if (!f.hasAttribute('tabindex')) f.setAttribute('tabindex', '-1');
        f.focus({ preventScroll: true });
      };
      if (lenis) {
        lenis.scrollTo(target, { offset: id === '#topo' ? 0 : -20, duration: 1.1, onComplete: focusTarget });
      } else {
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        window.setTimeout(focusTarget, reduce ? 0 : 600);
      }
      history.replaceState(null, '', id);
    });
  }
}

/* ---------- hero recua enquanto o corpo claro sobe por cima ---------- */
function initHeroScroll(): void {
  const hero = $('[data-hero]');
  const inner = $('[data-hero-inner]');
  if (!hero || !inner) return;
  gsap.to(inner, {
    scale: 0.94,
    yPercent: 6,
    opacity: 0.35,
    ease: 'none',
    scrollTrigger: { trigger: hero, start: 'bottom bottom', end: 'bottom top', scrub: true },
  });
}

/* ---------- jornada: trilha horizontal fixada no desktop ---------- */
function initJourney(): void {
  const sec = $('[data-journey]');
  const pin = $('[data-journey-pin]');
  const track = $('[data-journey-track]');
  const bar = $('[data-journey-bar]');
  if (!sec || !pin || !track) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px) and (min-height: 640px)', () => {
    sec.classList.add('is-pinned');
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const tween = gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: {
        trigger: sec,
        start: 'top top',
        end: () => '+=' + dist(),
        pin: pin,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => { if (bar) bar.style.transform = 'scaleX(' + self.progress + ')'; },
      },
    });
    ScrollTrigger.refresh();
    return () => { tween.scrollTrigger?.kill(); tween.kill(); sec.classList.remove('is-pinned'); gsap.set(track, { clearProps: 'transform' }); };
  });
  // números grandes deslizam em paralaxe dentro da trilha
  mm.add('(min-width: 1024px) and (min-height: 640px)', () => {
    const nums = $$('.jstep-n', sec);
    const tweens = nums.map((n, i) => gsap.fromTo(n, { xPercent: 18 + i * 4 }, { xPercent: -6, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + Math.max(0, track.scrollWidth - window.innerWidth), scrub: true } }));
    return () => tweens.forEach((t) => { t.scrollTrigger?.kill(); t.kill(); });
  });
}

/* ---------- botões magnéticos ---------- */
function initMagnetic(): void {
  if (!fine) return;
  for (const el of $$('[data-magnetic]')) {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * 0.22;
      const y = (e.clientY - (r.top + r.height / 2)) * 0.3;
      el.style.setProperty('--mx', x.toFixed(1) + 'px');
      el.style.setProperty('--my', y.toFixed(1) + 'px');
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--mx', '0px'); el.style.setProperty('--my', '0px'); });
  }
}

/* ---------- console inclina com o ponteiro ---------- */
function initTilt(): void {
  if (!fine) return;
  const stage = $('[data-tilt]');
  const fig = $('[data-console]');
  if (!stage || !fig) return;
  let raf = 0;
  fig.addEventListener('pointermove', (e) => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = fig.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      stage.style.transform = 'perspective(1400px) rotateY(' + (px * 5).toFixed(2) + 'deg) rotateX(' + (-py * 4).toFixed(2) + 'deg)';
    });
  });
  fig.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); stage.style.transform = ''; });
}
