import gsap from 'gsap';
import Lenis from 'lenis';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktopPointer = () => window.matchMedia('(min-width: 900px) and (pointer: fine)').matches;

function focusTarget(target: HTMLElement) {
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}

function initNav() {
  const button = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
  const links = document.querySelector<HTMLElement>('[data-nav-links]');
  if (!button || !links) return;

  const open = (value: boolean) => {
    links.classList.toggle('is-open', value);
    button.setAttribute('aria-expanded', String(value));
    button.setAttribute('aria-label', value ? 'Fechar menu' : 'Abrir menu');
  };
  button.addEventListener('click', () => open(button.getAttribute('aria-expanded') !== 'true'));
  links.querySelectorAll('a').forEach(link => link.addEventListener('click', () => open(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      open(false);
      button.focus();
    }
  });
  window.matchMedia('(max-width: 800px)').addEventListener('change', () => open(false));
  document.documentElement.classList.add('nav-enhanced');
}

function initTabs(kind: 'mod' | 'workflow') {
  const group = document.querySelector<HTMLElement>(`[data-${kind}-tabs]`);
  const tabAttr = `data-${kind}-tab`;
  const panelAttr = `data-${kind}-panel`;
  const tabs = [...document.querySelectorAll<HTMLButtonElement>(`[${tabAttr}]`)];
  const panels = [...document.querySelectorAll<HTMLElement>(`[${panelAttr}]`)];
  if (!group || !tabs.length || tabs.length !== panels.length
    || tabs.some(tab => !panels.some(panel => panel.getAttribute(panelAttr) === tab.getAttribute(tabAttr)))) return;
  group.setAttribute('role', 'tablist');
  tabs.forEach((tab) => {
    tab.setAttribute('role', 'tab');
    const panel = panels.find(item => item.getAttribute(panelAttr) === tab.getAttribute(tabAttr));
    if (panel) {
      tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      if (kind === 'workflow') panel.tabIndex = 0;
    }
  });
  const activate = (index: number, animate = false) => {
    const active = tabs[index];
    tabs.forEach(tab => {
      const selected = tab === active;
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute('aria-selected', String(selected));
    });
    panels.forEach(panel => {
      const selected = panel.getAttribute(panelAttr) === active.getAttribute(tabAttr);
      panel.hidden = !selected;
      if (selected && animate && !reduced()) {
        gsap.killTweensOf(panel);
        gsap.fromTo(panel, { opacity: .94 }, { opacity: 1, duration: .16, clearProps: 'opacity' });
      }
    });
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(index, true));
    tab.addEventListener('keydown', event => {
      const moves: Record<string, number> = {
        ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: tabs.length - 1,
      };
      if (!(event.key in moves)) return;
      event.preventDefault();
      const next = (moves[event.key] + tabs.length) % tabs.length;
      activate(next, true);
      tabs[next].focus();
    });
  });
  activate(0);
  document.documentElement.classList.add(kind === 'mod' ? 'tabs-ready' : 'workflow-ready');
}

function initAnchors() {
  let lenis: Lenis | undefined;
  let frame = 0;
  const advance = (time: number) => {
    lenis?.raf(time);
    if (lenis) frame = requestAnimationFrame(advance);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    lenis?.destroy();
    lenis = undefined;
  };
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', stop);
  window.addEventListener('pagehide', stop);

  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const href = link.getAttribute('href');
      const target = href && document.getElementById(href.slice(1));
      if (!href || !target) return;
      if (reduced() || !desktopPointer() || link.classList.contains('skip-link')) {
        setTimeout(() => focusTarget(target), 0);
        return;
      }
      event.preventDefault();
      if (location.hash !== href) history.pushState(null, '', href);
      lenis ??= new Lenis({ smoothWheel: false, autoRaf: false, anchors: false });
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(advance);
      const top = document.querySelector('header')?.getBoundingClientRect().height ?? 72;
      lenis.scrollTo(target, { offset: -top - 12, duration: .35, onComplete: () => {
        focusTarget(target);
        stop();
      } });
    });
  });
}

export function initMotion() {
  initNav();
  initTabs('workflow');
  initTabs('mod');
  initAnchors();
}
