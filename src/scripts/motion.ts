import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const FOCUSABLE_SELECTOR =
  'a[href], area[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function initMotion(): void {
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  // 1. Sticky header state transition (dark glass over hero -> crisp white on scroll)
  const header = document.querySelector<HTMLElement>('[data-header]');
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // Keep the visible section discoverable to assistive technology and keyboard users.
  const sectionLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-section-link]'));
  const sectionTargets = sectionLinks
    .map((link) => document.getElementById(link.hash.slice(1)))
    .filter((section): section is HTMLElement => section !== null);
  const scrollToHashTarget = () => {
    if (!window.location.hash) return;
    const targetId = decodeURIComponent(window.location.hash.slice(1));
    const target = document.getElementById(targetId);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - (header?.offsetHeight ?? 68) - 16;
    const previousBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, Math.max(0, top));
    root.style.scrollBehavior = previousBehavior;
  };
  window.setTimeout(scrollToHashTarget, 80);
  const updateCurrentSection = () => {
    if (!sectionLinks.length || !sectionTargets.length) return;
    const marker = window.scrollY + Math.min(window.innerHeight * 0.35, 240);
    let currentId = '';
    sectionTargets.forEach((section) => {
      if (section.getBoundingClientRect().top + window.scrollY <= marker) currentId = section.id;
    });
    sectionLinks.forEach((link) => {
      if (currentId && link.hash === `#${currentId}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  updateCurrentSection();
  window.addEventListener('scroll', updateCurrentSection, { passive: true });
  window.addEventListener('resize', updateCurrentSection);

  // 2. Mobile drawer with focus containment and progressive hidden state
  const toggleBtn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const drawer = document.querySelector<HTMLElement>('[data-mobile-drawer]');
  const pageBackground = Array.from(
    document.querySelectorAll<HTMLElement>('[data-page-content] > .skip-link, [data-page-content] > main, [data-page-content] > footer'),
  );
  let drawerOpen = false;
  let previousBodyOverflow = '';
  let lastFocused: HTMLElement | null = null;

  const setBackgroundInert = (inert: boolean) => {
    pageBackground.forEach((element) => {
      element.inert = inert;
      if (inert) {
        element.setAttribute('inert', '');
        element.setAttribute('aria-hidden', 'true');
      } else {
        element.removeAttribute('inert');
        element.removeAttribute('aria-hidden');
      }
    });
  };

  const drawerFocusables = () =>
    drawer
      ? Array.from(drawer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
          (element) => !element.hidden && element.getClientRects().length > 0,
        )
      : [];

  const setDrawer = (open: boolean, restoreFocus = true) => {
    if (!toggleBtn || !drawer) return;
    drawerOpen = open;
    toggleBtn.setAttribute('aria-expanded', String(open));
    toggleBtn.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    drawer.setAttribute('aria-hidden', String(!open));

    if (open) {
      lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      previousBodyOverflow = document.body.style.overflow;
      drawer.hidden = false;
      setBackgroundInert(true);
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => {
        drawer.classList.add('is-open');
        drawerFocusables()[0]?.focus();
      });
      return;
    }

    drawer.classList.remove('is-open');
    setBackgroundInert(false);
    document.body.style.overflow = previousBodyOverflow;
    window.setTimeout(() => {
      if (!drawer.classList.contains('is-open')) drawer.hidden = true;
    }, 240);
    if (restoreFocus && lastFocused?.isConnected) lastFocused.focus();
  };

  toggleBtn?.addEventListener('click', () => {
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setDrawer(!isOpen);
  });
  document.querySelectorAll('[data-mobile-link]').forEach((link) => {
    link.addEventListener('click', () => setDrawer(false, false));
  });
  window.addEventListener('keydown', (event) => {
    if (!drawerOpen || !drawer) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setDrawer(false);
      return;
    }
    if (event.key !== 'Tab') return;
    const focusables = drawerFocusables();
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (!drawer.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
      return;
    }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  document.addEventListener('focusin', (event) => {
    if (!drawerOpen || !drawer) return;
    const target = event.target;
    if (target instanceof Node && drawer.contains(target)) return;
    drawerFocusables()[0]?.focus();
  });
  const desktopQuery = window.matchMedia('(min-width: 1024px)');
  desktopQuery.addEventListener?.('change', () => {
    if (desktopQuery.matches && drawerOpen) setDrawer(false, false);
  });

  // 3. Modules interactive tabs (click + arrow/Home/End keys)
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-mod-tab]'));
  const panels = Array.from(document.querySelectorAll<HTMLElement>('[data-mod-panel]'));
  const activateTab = (id: string, focusTab = false, animate = true) => {
    tabs.forEach((tab) => {
      const active = tab.dataset.modTab === id;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focusTab) tab.focus();
    });
    panels.forEach((panel) => {
      const active = panel.dataset.modPanel === id;
      panel.hidden = !active;
      panel.setAttribute('aria-hidden', String(!active));
      if (active && animate && !reduced) {
        gsap.fromTo(panel, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.34, ease: 'power2.out' });
      }
    });
  };
  const initialTab = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') ?? tabs[0];
  if (initialTab) activateTab(initialTab.dataset.modTab || 'campo', false, false);
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab.dataset.modTab || 'campo'));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const nextIdx =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? tabs.length - 1
            : event.key === 'ArrowRight'
              ? (index + 1) % tabs.length
              : (index - 1 + tabs.length) % tabs.length;
      activateTab(tabs[nextIdx].dataset.modTab || 'campo', true);
    });
  });

  // 4. Offline simulator toggle
  const offlineBtn = document.querySelector<HTMLButtonElement>('[data-offline-toggle]');
  const offlineLabel = document.querySelector<HTMLElement>('[data-offline-btn-label]');
  const syncCard = document.querySelector<HTMLElement>('[data-sync-card]');
  const syncPill = document.querySelector<HTMLElement>('[data-sync-pill]');
  const syncSub = document.querySelector<HTMLElement>('[data-sync-sub]');
  const syncFooter = document.querySelector<HTMLElement>('[data-sync-footer]');
  const syncStates = Array.from(document.querySelectorAll<HTMLElement>('[data-sync-state]'));

  offlineBtn?.addEventListener('click', () => {
    const goingOffline = offlineBtn.getAttribute('aria-pressed') !== 'true';
    offlineBtn.setAttribute('aria-pressed', String(goingOffline));
    syncCard?.classList.toggle('is-offline', goingOffline);
    if (offlineLabel) offlineLabel.textContent = goingOffline ? 'Restaurar conexão' : 'Simular sem internet';
    if (syncPill) syncPill.textContent = goingOffline ? 'Sem internet · Fila local (3)' : 'Online · Sincronizado';
    if (syncSub) syncSub.textContent = goingOffline ? 'Gravando no navegador do aparelho' : 'Conexão ativa com app.sgsseguranca.com.br';
    if (syncFooter) {
      syncFooter.textContent = goingOffline
        ? 'APR, PT, checklists e não conformidades continuam sendo salvos no aparelho e sobem assim que o sinal voltar.'
        : 'Todos os registros de campo estão sincronizados com o painel do escritório.';
    }
    syncStates.forEach((element) => {
      element.textContent = goingOffline ? 'Na fila' : 'Enviado';
    });
  });

  if (reduced) {
    document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => {
      element.style.opacity = '1';
      element.style.transform = 'none';
    });
    root.classList.add('motion-ready');
    return;
  }

  // 5. Smooth scroll (Lenis) on fine pointer
  if (finePointer) {
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // 6. Hero entrance choreography
  const heroCopy = document.querySelector('[data-hero-enter]');
  if (heroCopy) {
    gsap.from(heroCopy.children, {
      opacity: 0,
      y: 22,
      duration: 0.72,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });
  }

  // 7. Reliable scroll reveals. The ready class is applied only after setup,
  // so an unavailable bundle leaves all content readable instead of invisible.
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
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            revealNow(entry.target as HTMLElement);
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px 40px 0px', threshold: 0.01 },
    );
    revealEls.forEach((element) => io.observe(element));
  } else {
    revealEls.forEach(revealNow);
  }
  root.classList.add('motion-ready');
  checkVisible();
  window.addEventListener('scroll', checkVisible, { passive: true });

  // 8. Subtle 3D tilt on product window + magnetic WhatsApp CTA (fine pointer only)
  if (finePointer) {
    document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = 'rotateY(' + (x * 5).toFixed(2) + 'deg) rotateX(' + (-y * 4).toFixed(2) + 'deg)';
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = 'rotateY(0deg) rotateX(0deg)';
      });
    });

    document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        const rect = button.getBoundingClientRect();
        const dx = (event.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (event.clientY - (rect.top + rect.height / 2)) * 0.14;
        button.style.transform = 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px)';
      });
      button.addEventListener('pointerleave', () => {
        button.style.transform = '';
      });
    });
  }
}
