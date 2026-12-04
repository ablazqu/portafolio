// =========================================================
// PÁGINA DEL PROYECTO: títulos de sección que se apilan al hacer scroll
//
//  - Cada franja roja se queda pegada arriba (debajo de la barra de navegación)
//    y las siguientes se van juntando debajo de ella.
//  - Al hacer clic (o Enter) en una franja, la página vuelve a esa sección.
//  - El hover (letras rojas + relleno blanco) está en css/proyecto4.css.
// =========================================================
(function () {
  const banners = Array.from(document.querySelectorAll('.p4-banner'));
  if (!banners.length) return;

  const nav = document.querySelector('.navbar');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Alto de una franja apilada (fina): se lee de --p4-bar-h-stuck en css/proyecto4.css
  function stuckHeight() {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;visibility:hidden;width:0;height:var(--p4-bar-h-stuck)';
    banners[0].appendChild(probe);
    const h = probe.offsetHeight;
    probe.remove();
    return h;
  }

  // Posición de cada franja cuando queda pegada: barra de navegación + las franjas anteriores
  function layout() {
    const navH = nav ? nav.getBoundingClientRect().height : 0;
    const h = stuckHeight();
    banners.forEach(function (b, i) {
      b.style.top = navH + i * h + 'px';
    });
    updateStuck();
  }

  // Marca como "apiladas" (finas) las franjas que ya llegaron arriba
  function updateStuck() {
    banners.forEach(function (b) {
      const top = parseFloat(b.style.top) || 0;
      b.classList.toggle('is-stuck', b.getBoundingClientRect().top <= top + 0.5);
    });
  }

  // Scroll al que hay que ir para que la sección quede justo bajo su franja apilada
  function targetY(i) {
    const b = banners[i];
    const next = b.nextElementSibling;
    const gap = parseFloat(getComputedStyle(b.parentElement.parentElement).rowGap) || 0;
    // alto que ocupa la franja en el flujo (alto + margen inferior que lo compensa)
    const barH = b.getBoundingClientRect().height + (parseFloat(getComputedStyle(b).marginBottom) || 0);
    const naturalTop = next.getBoundingClientRect().top + window.scrollY - gap - barH;
    return Math.max(0, naturalTop - parseFloat(b.style.top));
  }

  function goTo(i) {
    const y = targetY(i);
    if (window.blazLenis) {
      window.blazLenis.scrollTo(y);                      // scroll suave con inercia (smooth.js)
    } else {
      window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }

  banners.forEach(function (b, i) {
    b.setAttribute('role', 'button');
    b.setAttribute('tabindex', '0');
    b.addEventListener('click', function () { goTo(i); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        goTo(i);
      }
    });
  });

  layout();
  window.addEventListener('scroll', updateStuck, { passive: true });
  window.addEventListener('resize', layout);
  window.addEventListener('load', layout);
})();
