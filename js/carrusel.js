/* =====================================================================
 * carrusel.js — Componente de carrusel de fotos accesible (RF-06)
 * ---------------------------------------------------------------------
 * Flechas, puntos, miniaturas, teclado (← →, Inicio, Fin) y gesto táctil.
 * Basado en el código de referencia del instructivo (sección 10.5), con
 * una pista deslizante para que la transición sea suave.
 * ===================================================================== */
'use strict';

const Carrusel = (() => {
  /**
   * Crea un carrusel dentro de `cont`.
   * @param {HTMLElement} cont   Contenedor vacío.
   * @param {string[]} fotos     URLs de las imágenes, en orden.
   * @param {string} descripcion Texto base para los alt («Renault Logan 2019»).
   */
  function crearCarrusel(cont, fotos, descripcion = 'vehículo') {
    let i = 0;
    const desc = Validaciones.escaparHTML(descripcion);
    const total = fotos.length;

    cont.classList.add('carrusel');
    cont.setAttribute('role', 'region');
    cont.setAttribute('aria-roledescription', 'carrusel');
    cont.setAttribute('aria-label', 'Fotos de ' + descripcion + '. Use las flechas del teclado para cambiar de foto.');

    cont.innerHTML = `
      <div class="car-ventana">
        <div class="car-pista">
          ${fotos.map((url, k) => `
            <figure class="car-diapo" role="group" aria-roledescription="diapositiva"
                    aria-label="Foto ${k + 1} de ${total}" ${k === 0 ? '' : 'aria-hidden="true"'}>
              <img class="car-img" src="${Validaciones.escaparHTML(url)}"
                   alt="Foto ${k + 1} de ${total} de ${desc}"
                   loading="${k === 0 ? 'eager' : 'lazy'}" draggable="false"
                   onerror="this.onerror=null;this.src='img/placeholder.svg'">
            </figure>`).join('')}
        </div>
        <button type="button" class="car-prev" aria-label="Foto anterior">&#10094;</button>
        <button type="button" class="car-next" aria-label="Foto siguiente">&#10095;</button>
        <p class="car-contador" aria-live="polite"></p>
      </div>
      <div class="car-dots"></div>
      <div class="car-miniaturas"></div>`;

    const pista = cont.querySelector('.car-pista');
    const diapos = [...cont.querySelectorAll('.car-diapo')];
    const dots = cont.querySelector('.car-dots');
    const minis = cont.querySelector('.car-miniaturas');
    const contador = cont.querySelector('.car-contador');

    // Puntos
    fotos.forEach((_, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Ir a la foto ' + (k + 1));
      b.onclick = () => ir(k);
      dots.append(b);
    });

    // Miniaturas
    fotos.forEach((url, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'car-mini';
      b.setAttribute('aria-label', 'Ver foto ' + (k + 1));
      const img = document.createElement('img');
      img.src = url;
      img.alt = '';
      img.loading = 'lazy';
      img.onerror = () => { img.onerror = null; img.src = 'img/placeholder.svg'; };
      b.append(img);
      b.onclick = () => ir(k);
      minis.append(b);
    });

    function ir(n) {
      i = (n + total) % total;
      pista.style.transform = `translateX(-${i * 100}%)`;
      diapos.forEach((d, k) => d.setAttribute('aria-hidden', String(k !== i)));
      [...dots.children].forEach((d, k) => {
        d.classList.toggle('activo', k === i);
        d.setAttribute('aria-current', k === i ? 'true' : 'false');
      });
      [...minis.children].forEach((m, k) => m.classList.toggle('activo', k === i));
      contador.textContent = `${i + 1} / ${total}`;
    }

    const unaSola = total < 2;
    cont.querySelector('.car-prev').hidden = unaSola;
    cont.querySelector('.car-next').hidden = unaSola;
    dots.hidden = unaSola;
    minis.hidden = unaSola;

    cont.querySelector('.car-prev').onclick = () => ir(i - 1);
    cont.querySelector('.car-next').onclick = () => ir(i + 1);

    // Teclado
    cont.tabIndex = 0;
    cont.onkeydown = e => {
      if (e.key === 'ArrowLeft') { ir(i - 1); e.preventDefault(); }
      if (e.key === 'ArrowRight') { ir(i + 1); e.preventDefault(); }
      if (e.key === 'Home') { ir(0); e.preventDefault(); }
      if (e.key === 'End') { ir(total - 1); e.preventDefault(); }
    };

    // Gesto táctil (deslizar)
    let x0 = 0;
    cont.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    cont.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) ir(i + (dx < 0 ? 1 : -1));
    });

    ir(0);
    return { ir };
  }

  return { crearCarrusel };
})();
