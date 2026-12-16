/**
 * ============================================================================
 * JM Atividade Física — Motor de Parallax GPU & Progresso de Leitura
 * Atualiza apenas --jm-py via transform GPU em desktop (> 900px) respeitando
 * prefers-reduced-motion. Zero layout thrashing no scroll.
 * ============================================================================
 */

let scrollListener = null;
let resizeListener = null;
let rafPending = false;

export function initParallax(scope = document) {
  destroyParallax();

  const reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function update() {
    rafPending = false;
    const vh = window.innerHeight || 900;
    const vw = window.innerWidth || 1280;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const docHeight = Math.max(1, document.documentElement.scrollHeight - vh);

    // Barra de progresso no topo
    const bar = document.getElementById("jm-scroll-progress");
    if (bar) {
      const pct = Math.max(0, Math.min(100, (scrollY / docHeight) * 100));
      bar.style.transform = `scaleX(${(pct / 100).toFixed(4)})`;
    }

    const heroEl = scope.querySelector(".jm-hero");
    const targets = scope.querySelectorAll("[data-parallax]");
    if (reduceMotion || vw < 900) {
      if (heroEl) heroEl.style.setProperty("--jm-hero-cover", "0");
      targets.forEach((el) => el.style.setProperty("--jm-py", "0px"));
      return;
    }

    if (heroEl) {
      const cover = Math.max(0, Math.min(1, scrollY / Math.max(1, vh * 0.85)));
      heroEl.style.setProperty("--jm-hero-cover", cover.toFixed(3));
    }

    const centerViewport = vh * 0.5;
    targets.forEach((el) => {
      const speed = parseFloat(el.getAttribute("data-parallax") || "0");
      if (!speed) return;
      const rect = el.getBoundingClientRect();
      const elCenter = rect.top + rect.height * 0.5;
      const delta = elCenter - centerViewport;
      const offset = Math.max(-72, Math.min(72, delta * speed));
      el.style.setProperty("--jm-py", `${offset.toFixed(1)}px`);
    });
  }

  function schedule() {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(update);
    }
  }

  scrollListener = schedule;
  resizeListener = schedule;

  window.addEventListener("scroll", scrollListener, { passive: true });
  window.addEventListener("resize", resizeListener, { passive: true });
  update();
}

export function destroyParallax() {
  if (scrollListener) {
    window.removeEventListener("scroll", scrollListener);
    scrollListener = null;
  }
  if (resizeListener) {
    window.removeEventListener("resize", resizeListener);
    resizeListener = null;
  }
  rafPending = false;
}
