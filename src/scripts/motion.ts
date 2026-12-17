import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function initMotion(): void {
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

  // 2. Mobile drawer
  const toggleBtn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const drawer = document.querySelector<HTMLElement>('[data-mobile-drawer]');
  const setDrawer = (open: boolean) => {
    if (!toggleBtn || !drawer) return;
    toggleBtn.setAttribute('aria-expanded', String(open));
    toggleBtn.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    if (open) {
      drawer.hidden = false;
      requestAnimationFrame(() => drawer.classList.add('is-open'));
      document.body.style.overflow = 'hidden';
    } else {
      drawer.classList.remove('is-open');
      document.body.style.overflow = '';
      window.setTimeout(() => {
        if (!drawer.classList.contains('is-open')) drawer.hidden = true;
      }, 240);
    }
  };
  toggleBtn?.addEventListener('click', () => {
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setDrawer(!isOpen);
  });
  document.querySelectorAll('[data-mobile-link]').forEach((a) => {
    a.addEventListener('click', () => setDrawer(false));
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggleBtn?.getAttribute('aria-expanded') === 'true') {
      setDrawer(false);
      toggleBtn.focus();
    }
  });

  // 3. Modules interactive tabs (click + arrow keys)
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-mod-tab]'));
  const panels = Array.from(document.querySelectorAll<HTMLElement>('[data-mod-panel]'));
  const activateTab = (id: string, focusTab = false) => {
    tabs.forEach((tab) => {
      const active = tab.dataset.modTab === id;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focusTab) tab.focus();
    });
    panels.forEach((panel) => {
      const active = panel.dataset.modPanel === id;
      panel.hidden = !active;
      if (active && !reduced) {
        gsap.fromTo(panel, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.34, ease: 'power2.out' });
      }
    });
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab.dataset.modTab || 'campo'));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const nextIdx = e.key === 'ArrowRight' ? (index + 1) % tabs.length : (index - 1 + tabs.length) % tabs.length;
        activateTab(tabs[nextIdx].dataset.modTab || 'campo', true);
      }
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
    syncStates.forEach((el) => {
      el.textContent = goingOffline ? 'Na fila' : 'Enviado';
    });
  });

  if (reduced) {
    document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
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
  const heroStage = document.querySelector('[data-hero-stage]');
  if (heroCopy && heroStage) {
    gsap.from(heroCopy.children, {
      opacity: 0,
      y: 22,
      duration: 0.72,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });
    gsap.from(heroStage, {
      opacity: 0,
      y: 28,
      scale: 0.98,
      duration: 0.85,
      delay: 0.14,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });
  }

  // 7. Reliable scroll reveals (IntersectionObserver + viewport fallback)
  const revealEls = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  const revealNow = (el: HTMLElement) => el.classList.add('is-revealed');
  const checkVisible = () => {
    const vh = window.innerHeight || 900;
    revealEls.forEach((el) => {
      if (el.classList.contains('is-revealed')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 1.05) revealNow(el);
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
      { rootMargin: '0px 0px 40px 0px', threshold: 0.01 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach(revealNow);
  }
  checkVisible();
  window.addEventListener('scroll', checkVisible, { passive: true });

  // 8. Subtle 3D tilt on product window + magnetic WhatsApp CTA (fine pointer only)
  if (finePointer) {
    document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = 'rotateY(' + (x * 5).toFixed(2) + 'deg) rotateX(' + (-y * 4).toFixed(2) + 'deg)';
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = 'rotateY(0deg) rotateX(0deg)';
      });
    });

    document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
        btn.style.transform = 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px)';
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }
}
