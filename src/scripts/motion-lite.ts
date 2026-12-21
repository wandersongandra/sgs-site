export function initLiteMotion(): void {
  const root = document.documentElement;
  const revealEls = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !revealEls.length) {
    revealEls.forEach((element) => element.classList.add('is-revealed'));
    return;
  }

  const reveal = (element: Element) => {
    (element as HTMLElement).classList.add('is-revealed');
  };
  if (!('IntersectionObserver' in window)) {
    revealEls.forEach(reveal);
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          reveal(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px 40px 0px', threshold: 0.01 },
  );
  root.classList.add('motion-ready');
  revealEls.forEach((element) => observer.observe(element));
}
