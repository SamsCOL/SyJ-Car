/* =====================================================================
 * vehiculos.js — Listado, filtros, detalle, publicar, editar y estados
 * ---------------------------------------------------------------------
 * RF-05 Publicar · RF-06 Fotos · RF-07 Listado y filtros · RF-08 Detalle
 * RF-09 Contactar · RF-10 Mis publicaciones · RF-12 Favoritos · RF-13 Reportar
 * ===================================================================== */
'use strict';

const Vehiculos = (() => {
  const esc = s => Validaciones.escaparHTML(s);
  const ID_MOTO = 1;
  const POR_PAGINA = 12;
  const MAX_FOTOS = 10;

  // ---------- Formatos (código de referencia, sección 10.5) ----------
  // Se quita el espacio que Intl pone tras «$» para mostrar $38.500.000
  const precioCOP = n => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n).replace(/\s/g, '');
  const placaParcial = p => p.slice(0, 3) + '-' + p[3] + '**';
  const numero = n => new Intl.NumberFormat('es-CO').format(n);
  const fecha = iso => new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });

  const ETIQUETA_ESTADO = {
    borrador: 'Borrador', publicado: 'Publicado', pausado: 'Pausado', vendido: 'Vendido', rechazado: 'Suspendido'
  };

  /**
   * Une un vehículo con sus catálogos (equivale a la vista v_vehiculos_publicados).
   * Nunca incluye datos sensibles del vendedor (hash, sal...).
   */
  function detalle(v) {
    const mo = Almacen.modelo(v.idModelo);
    const ma = mo ? Almacen.marca(mo.idMarca) : null;
    const t = v.idTipo ? Almacen.tipo(v.idTipo) : null;
    const fotos = Almacen.fotosDe(v.id);
    return {
      ...v,
      categoria: Almacen.categoria(v.idCategoria)?.nombre || '',
      tipo: t ? t.nombre : null,
      marca: ma ? ma.nombre : '',
      modelo: mo ? mo.nombre : '',
      idMarca: ma ? ma.id : null,
      departamento: Almacen.departamento(v.idDepartamento)?.nombre || '',
      municipio: Almacen.municipio(v.idMunicipio)?.nombre || '',
      fotoPrincipal: fotos[0]?.url || 'img/placeholder.svg',
      fotos: fotos.map(f => f.url),
      titulo: `${ma ? ma.nombre : ''} ${mo ? mo.nombre : ''} ${v.anio}`.trim()
    };
  }

  /** Vehículos visibles al público: publicados y de vendedores activos. */
  function publicados() {
    return Almacen.tabla('vehiculos')
      .filter(v => v.estado === 'publicado' && Almacen.usuario(v.codigoUsuario)?.estado === 'activo')
      .map(detalle);
  }

  // ---------- Favoritos (RF-12) ----------
  function esFavorito(codigo, idVehiculo) {
    return Almacen.tabla('favoritos').some(f => f.codigoUsuario === codigo && f.idVehiculo === idVehiculo);
  }

  /** Agrega o quita un favorito. Devuelve el nuevo estado (true = guardado). */
  function alternarFavorito(idVehiculo) {
    const u = Auth.usuarioActual();
    if (!u) {
      window.location.href = 'login.html?volver=' + encodeURIComponent(location.pathname.split('/').pop() + location.search);
      return false;
    }
    const tabla = Almacen.tabla('favoritos');
    const pos = tabla.findIndex(f => f.codigoUsuario === u.codigo && f.idVehiculo === idVehiculo);
    if (pos >= 0) tabla.splice(pos, 1);
    else tabla.push({ codigoUsuario: u.codigo, idVehiculo, fecha: new Date().toISOString() });
    Almacen.guardar();
    return pos < 0;
  }

  // ---------- Tarjeta del listado ----------
  function tarjeta(d, opciones = {}) {
    const u = Auth.usuarioActual();
    const fav = u ? esFavorito(u.codigo, d.id) : false;
    const etiqueta = d.estado !== 'publicado' ? `<span class="etiqueta-estado estado-${esc(d.estado)}">${esc(ETIQUETA_ESTADO[d.estado])}</span>` : '';
    const esPropio = u && u.codigo === d.codigoUsuario;
    return `
      <article class="tarjeta" data-id="${d.id}">
        <a class="tarjeta-enlace" href="vehiculo.html?id=${d.id}" aria-label="Ver ${esc(d.titulo)}, ${esc(precioCOP(d.precio))}">
          <div class="tarjeta-foto">
            <img src="${esc(d.fotoPrincipal)}" alt="${esc(d.categoria)} ${esc(d.titulo)}, color ${esc(d.color || 'sin especificar')}"
                 loading="lazy" onerror="this.onerror=null;this.src='img/placeholder.svg'">
            <span class="insignia-categoria">${esc(d.categoria)}${d.tipo ? ' · ' + esc(d.tipo) : ''}</span>
            ${etiqueta}
          </div>
          <div class="tarjeta-cuerpo">
            <p class="tarjeta-precio">${esc(precioCOP(d.precio))}</p>
            <h3 class="tarjeta-titulo">${esc(d.marca)} ${esc(d.modelo)}</h3>
            <ul class="tarjeta-datos">
              <li><span class="sr-only">Año: </span>${esc(d.anio)}</li>
              <li><span class="sr-only">Kilometraje: </span>${esc(numero(d.kilometraje))} km</li>
              <li><span class="sr-only">Ciudad: </span>${esc(d.municipio)}</li>
            </ul>
          </div>
        </a>
        ${opciones.sinCorazon || esPropio ? '' : `
        <button type="button" class="boton-favorito${fav ? ' activo' : ''}" data-favorito="${d.id}"
                aria-pressed="${fav}" aria-label="${fav ? 'Quitar de' : 'Guardar en'} favoritos: ${esc(d.titulo)}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.1C.9 8.6 3 5 6.6 5c2 0 3.4 1.1 4.4 2.5C12 6.1 13.4 5 15.4 5 19 5 21.1 8.6 19.6 11.9 17.5 16.4 12 21 12 21z"/></svg>
        </button>`}
      </article>`;
  }

  /** Activa los corazones de favoritos dentro de un contenedor. */
  function conectarFavoritos(cont, alCambiar) {
    cont.addEventListener('click', e => {
      const b = e.target.closest('[data-favorito]');
      if (!b) return;
      const id = Number(b.dataset.favorito);
      const activo = alternarFavorito(id);
      b.classList.toggle('activo', activo);
      b.setAttribute('aria-pressed', String(activo));
      const titulo = b.getAttribute('aria-label').split(': ').slice(1).join(': ');
      b.setAttribute('aria-label', `${activo ? 'Quitar de' : 'Guardar en'} favoritos: ${titulo}`);
      if (alCambiar) alCambiar(id, activo);
    });
  }

  // ---------- Listas dependientes de catálogos ----------
  function llenar(sel, items, textoVacio) {
    const previo = sel.value;
    sel.innerHTML = '';
    sel.add(new Option(textoVacio, ''));
    items.forEach(it => sel.add(new Option(it.nombre, it.id)));
    if ([...sel.options].some(o => o.value === previo)) sel.value = previo;
  }
  const tiposDe = idCat => DATA.tipos.filter(t => t.idCategoria === Number(idCat));
  const marcasDe = idCat => {
    const ids = DATA.marcaCategoria.filter(mc => !idCat || mc.idCategoria === Number(idCat)).map(mc => mc.idMarca);
    return DATA.marcas.filter(m => ids.includes(m.id)).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  };
  const modelosDe = idMarca => DATA.modelos.filter(m => m.idMarca === Number(idMarca))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  // =====================================================================
  //  Página: index.html — listado con filtros (RF-07)
  // =====================================================================
  function iniciarListado() {
    const form = document.getElementById('form-filtros');
    const f = form.elements;
    const rejilla = document.getElementById('rejilla');
    const contador = document.getElementById('contador-resultados');
    const botonMas = document.getElementById('cargar-mas');
    let visibles = POR_PAGINA;

    // Catálogos de los filtros
    llenar(f.categoria, DATA.categorias, 'Todas');
    llenar(f.marca, marcasDe(null), 'Todas');
    f.tipo.disabled = true;
    llenar(f.tipo, [], 'Todos');
    Ubicacion.enlazar(f.departamento, f.municipio, '', '', { dep: 'Todos', mun: 'Todos' });

    // La categoría condiciona el tipo (no aplica a motos) y las marcas
    f.categoria.addEventListener('change', () => {
      const id = f.categoria.value;
      llenar(f.tipo, id ? tiposDe(id) : [], id === String(ID_MOTO) ? 'No aplica' : 'Todos');
      f.tipo.disabled = !id || id === String(ID_MOTO);
      llenar(f.marca, marcasDe(id || null), 'Todas');
    });

    // Filtros que llegan en la URL (ej. index.html?categoria=1)
    const params = new URLSearchParams(location.search);
    if (params.get('categoria')) { f.categoria.value = params.get('categoria'); f.categoria.dispatchEvent(new Event('change')); }
    if (params.get('q')) f.q.value = params.get('q');

    function filtrar() {
      const q = f.q.value.trim().toLowerCase();
      const n = v => (v === '' ? null : Number(v));
      const pMin = n(f.precioMin.value), pMax = n(f.precioMax.value);
      const aMin = n(f.anioMin.value), aMax = n(f.anioMax.value);

      let lista = publicados().filter(d =>
        (!f.categoria.value || d.idCategoria === Number(f.categoria.value)) &&
        (!f.tipo.value || d.idTipo === Number(f.tipo.value)) &&
        (!f.marca.value || d.idMarca === Number(f.marca.value)) &&
        (pMin === null || d.precio >= pMin) && (pMax === null || d.precio <= pMax) &&
        (aMin === null || d.anio >= aMin) && (aMax === null || d.anio <= aMax) &&
        (!f.departamento.value || d.idDepartamento === Number(f.departamento.value)) &&
        (!f.municipio.value || d.idMunicipio === Number(f.municipio.value)) &&
        (!f.combustible.value || d.combustible === f.combustible.value) &&
        (!f.transmision.value || d.transmision === f.transmision.value) &&
        (!q || [d.marca, d.modelo, d.categoria, d.tipo, d.color, d.descripcion, d.municipio, d.departamento, String(d.anio)]
          .some(x => (x || '').toLowerCase().includes(q)))
      );

      const ordenes = {
        recientes: (a, b) => new Date(b.fechaPublicacion) - new Date(a.fechaPublicacion),
        antiguos: (a, b) => new Date(a.fechaPublicacion) - new Date(b.fechaPublicacion),
        precioAsc: (a, b) => a.precio - b.precio,
        precioDesc: (a, b) => b.precio - a.precio,
        anioDesc: (a, b) => b.anio - a.anio
      };
      lista.sort(ordenes[f.orden.value] || ordenes.recientes);
      return lista;
    }

    function pintar() {
      const lista = filtrar();
      const pagina = lista.slice(0, visibles);
      contador.textContent = lista.length === 1 ? '1 vehículo encontrado' : `${lista.length} vehículos encontrados`;
      rejilla.innerHTML = pagina.length
        ? pagina.map(d => tarjeta(d)).join('')
        : '<p class="vacio">No hay vehículos que coincidan con los filtros. Pruebe ampliando la búsqueda.</p>';
      botonMas.hidden = lista.length <= visibles;
      botonMas.textContent = `Cargar más (${lista.length - pagina.length} restantes)`;
    }

    // Filtrado en vivo
    form.addEventListener('input', () => { visibles = POR_PAGINA; pintar(); });
    form.addEventListener('change', () => { visibles = POR_PAGINA; pintar(); });
    form.addEventListener('submit', e => { e.preventDefault(); pintar(); });
    form.addEventListener('reset', () => setTimeout(() => {
      f.tipo.disabled = true; llenar(f.tipo, [], 'Todos'); llenar(f.marca, marcasDe(null), 'Todas');
      Ubicacion.cargarMunicipios(f.departamento, f.municipio, 'Todos');
      visibles = POR_PAGINA; pintar();
    }));
    botonMas.addEventListener('click', () => { visibles += POR_PAGINA; pintar(); });

    // Mostrar/ocultar filtros en móvil
    const toggle = document.getElementById('toggle-filtros');
    if (toggle) {
      toggle.addEventListener('click', () => {
        const abierto = form.classList.toggle('abierto');
        toggle.setAttribute('aria-expanded', String(abierto));
        toggle.textContent = abierto ? 'Ocultar filtros' : 'Mostrar filtros';
      });
    }

    conectarFavoritos(rejilla);
    pintar();
  }

  /** Autor y licencia de las fotos tomadas de Wikimedia Commons (atribución obligatoria). */
  function creditosFotos(idVehiculo) {
    const vistos = new Set();
    const creditos = Almacen.fotosDe(idVehiculo)
      .filter(f => f.credito && !vistos.has(f.credito.fuente) && vistos.add(f.credito.fuente))
      .map(f => `<a href="${esc(f.credito.fuente)}" target="_blank" rel="noopener noreferrer">${esc(f.credito.autor || 'Autor desconocido')}</a> (${esc(f.credito.licencia)})`);
    return creditos.length
      ? `<p class="nota creditos-foto">Fotos de referencia del modelo, vía Wikimedia Commons: ${creditos.join(' · ')}</p>`
      : '';
  }

  // =====================================================================
  //  Página: vehiculo.html — detalle con carrusel (RF-08, RF-09, RF-13)
  // =====================================================================
  function iniciarDetalle() {
    const main = document.getElementById('detalle');
    const id = Number(new URLSearchParams(location.search).get('id'));
    const v = Almacen.vehiculo(id);
    const u = Auth.usuarioActual();
    const vendedor = v ? Almacen.usuario(v.codigoUsuario) : null;
    const esDueno = !!(u && v && u.codigo === v.codigoUsuario);

    // Solo se muestran publicaciones activas (o propias / guardadas como favorito)
    const visible = v && (esDueno || Auth.esAdmin() ||
      (v.estado === 'publicado' && vendedor?.estado === 'activo') ||
      (u && esFavorito(u.codigo, v.id) && ['vendido', 'pausado'].includes(v.estado)));
    if (!visible) {
      main.innerHTML = `<h1>Publicación no disponible</h1>
        <p class="vacio">El vehículo que busca no existe o ya no está publicado.</p>
        <p><a class="boton" href="index.html">Volver al listado</a></p>`;
      return;
    }

    const d = detalle(v);
    document.title = `${d.titulo} · ${precioCOP(d.precio)} | SyJ Car`;
    const fav = u ? esFavorito(u.codigo, d.id) : false;

    const fila = (etq, val) => val === null || val === undefined || val === ''
      ? '' : `<div><dt>${esc(etq)}</dt><dd>${esc(val)}</dd></div>`;

    const aviso = d.estado !== 'publicado'
      ? `<p class="aviso aviso-info">Esta publicación está <strong>${esc(ETIQUETA_ESTADO[d.estado].toLowerCase())}</strong> y no aparece en el listado público.</p>`
      : '';

    // Datos de contacto: solo con sesión iniciada
    let contacto;
    if (!u) {
      contacto = `<p class="nota">Para ver el teléfono y el correo del vendedor,
        <a href="login.html?volver=${encodeURIComponent('vehiculo.html?id=' + d.id)}">inicia sesión</a> o
        <a href="registro.html">regístrate</a>.</p>`;
    } else {
      const textoWA = `Hola ${vendedor.primerNombre}, vi tu ${d.titulo} publicado en SyJ Car por ${precioCOP(d.precio)}. ¿Sigue disponible?`;
      contacto = `
        <dl class="ficha ficha-contacto">
          ${fila('Teléfono', vendedor.telefono)}
          ${fila('Correo', vendedor.correo)}
        </dl>
        ${esDueno ? '' : `<a class="boton boton-whatsapp" target="_blank" rel="noopener noreferrer"
           href="https://wa.me/57${encodeURIComponent(vendedor.telefono)}?text=${encodeURIComponent(textoWA)}">Escribir por WhatsApp</a>`}`;
    }

    main.innerHTML = `
      <nav class="migas" aria-label="Ruta de navegación">
        <a href="index.html">Inicio</a> › <a href="index.html?categoria=${d.idCategoria}">${esc(d.categoria)}</a> › <span>${esc(d.titulo)}</span>
      </nav>
      ${aviso}
      <div class="detalle-rejilla">
        <section class="detalle-fotos" aria-label="Fotos">
          <div id="carrusel"></div>
          ${creditosFotos(d.id)}
        </section>

        <section class="detalle-resumen" aria-labelledby="titulo-vehiculo">
          <p class="insignia-categoria en-linea">${esc(d.categoria)}${d.tipo ? ' · ' + esc(d.tipo) : ''}</p>
          <h1 id="titulo-vehiculo">${esc(d.marca)} ${esc(d.modelo)} <span class="anio">${esc(d.anio)}</span></h1>
          <p class="detalle-precio">${esc(precioCOP(d.precio))}</p>
          <p class="detalle-sub">${esc(numero(d.kilometraje))} km · ${esc(d.municipio)}, ${esc(d.departamento)}</p>
          <div class="acciones">
            ${esDueno
              ? `<a class="boton" href="publicar.html?id=${d.id}">Editar publicación</a>
                 <p class="nota">Esta es tu publicación: no puedes escribirte a ti mismo.</p>`
              : `<button type="button" class="boton" id="escribir">Escribir al vendedor</button>
                 <button type="button" class="boton boton-secundario boton-fav-detalle${fav ? ' activo' : ''}" id="fav-detalle" aria-pressed="${fav}">
                   ${fav ? '♥ Guardado en favoritos' : '♡ Guardar en favoritos'}</button>`}
          </div>
          <section class="vendedor" aria-labelledby="titulo-vendedor">
            <h2 id="titulo-vendedor">Vendedor</h2>
            <p><strong>${esc(Auth.nombreCompleto(vendedor, false))}</strong> <span class="codigo">${esc(vendedor.codigo)}</span></p>
            <p class="nota">Vive en ${esc(Ubicacion.texto(vendedor.idMunicipio, vendedor.idDepartamento))}</p>
            ${contacto}
          </section>
        </section>
      </div>

      <div class="detalle-info">
        <section aria-labelledby="titulo-ficha">
          <h2 id="titulo-ficha">Ficha técnica</h2>
          <dl class="ficha">
            ${fila('Categoría', d.categoria)}
            ${fila('Tipo de carrocería', d.tipo || (d.idCategoria === ID_MOTO ? 'No aplica (moto)' : ''))}
            ${fila('Marca', d.marca)}
            ${fila('Modelo', d.modelo)}
            ${fila('Año', d.anio)}
            ${fila('Cilindraje', numero(d.cilindraje) + ' cc')}
            ${fila('Kilometraje', numero(d.kilometraje) + ' km')}
            ${fila('Color', d.color)}
            ${fila('Combustible', d.combustible)}
            ${fila('Transmisión', d.transmision || (d.idCategoria === ID_MOTO ? 'No aplica' : ''))}
            ${fila('Condición', d.condicion === 'nuevo' ? 'Nuevo' : 'Usado')}
            ${fila('Placa', esDueno ? d.placa : placaParcial(d.placa))}
            ${fila('Publicado', fecha(d.fechaPublicacion))}
            ${fila('Código de publicación', '#' + d.id)}
          </dl>
        </section>
        <section aria-labelledby="titulo-desc">
          <h2 id="titulo-desc">Descripción</h2>
          <p class="descripcion">${esc(d.descripcion || 'El vendedor no agregó descripción.')}</p>
          <h2>Ubicación del vehículo</h2>
          <p>${esc(d.municipio)}, ${esc(d.departamento)}</p>
          ${esDueno ? '' : `
          <details class="reportar">
            <summary>Reportar esta publicación</summary>
            <form id="form-reporte" novalidate>
              <div class="campo">
                <label for="motivo">Motivo del reporte <span class="req" aria-hidden="true">*</span></label>
                <select id="motivo" name="motivo" required>
                  <option value="">Seleccione un motivo</option>
                  <option>Las fotos parecen de otro vehículo</option>
                  <option>Precio o datos engañosos</option>
                  <option>El vehículo ya fue vendido</option>
                  <option>Posible fraude o estafa</option>
                  <option>Contenido ofensivo</option>
                  <option value="otro">Otro motivo</option>
                </select>
              </div>
              <div class="campo" id="campo-detalle-motivo" hidden>
                <label for="detalleMotivo">Describa el motivo <span class="req" aria-hidden="true">*</span></label>
                <textarea id="detalleMotivo" name="detalleMotivo" maxlength="200" rows="3"></textarea>
              </div>
              <button type="submit" class="boton boton-peligro">Enviar reporte</button>
              <p id="aviso-reporte" role="status" hidden></p>
            </form>
          </details>`}
        </section>
      </div>`;

    Carrusel.crearCarrusel(document.getElementById('carrusel'), d.fotos.length ? d.fotos : ['img/placeholder.svg'], d.titulo);

    if (esDueno) return;

    // Escribir al vendedor: abre o crea la conversación (RF-09)
    document.getElementById('escribir').addEventListener('click', () => {
      const yo = Auth.requerirSesion();
      if (!yo) return;
      try {
        const idConv = Mensajes.abrirOCrear(d.id, yo.codigo);
        location.href = 'mensajes.html?c=' + idConv;
      } catch (err) { alert(err.message); }
    });

    // Favorito desde el detalle
    const bFav = document.getElementById('fav-detalle');
    bFav.addEventListener('click', () => {
      const activo = alternarFavorito(d.id);
      bFav.classList.toggle('activo', activo);
      bFav.setAttribute('aria-pressed', String(activo));
      bFav.textContent = activo ? '♥ Guardado en favoritos' : '♡ Guardar en favoritos';
    });

    // Reportar publicación (RF-13): motivo obligatorio, queda «pendiente»
    const formR = document.getElementById('form-reporte');
    const selMotivo = formR.elements.motivo;
    const campoOtro = document.getElementById('campo-detalle-motivo');
    selMotivo.addEventListener('change', () => { campoOtro.hidden = selMotivo.value !== 'otro'; });
    formR.addEventListener('submit', e => {
      e.preventDefault();
      const yo = Auth.requerirSesion();
      if (!yo) return;
      const V = Validaciones;
      let ok = V.marcar(selMotivo, V.obligatorio(selMotivo.value, 'El motivo'));
      let motivo = selMotivo.value;
      if (motivo === 'otro') {
        motivo = formR.elements.detalleMotivo.value.trim();
        ok = V.marcar(formR.elements.detalleMotivo, V.obligatorio(motivo, 'La descripción del motivo')) && ok;
      }
      if (!ok) return;
      const yaReportado = Almacen.tabla('reportes').some(r =>
        r.idVehiculo === d.id && r.codigoUsuario === yo.codigo && r.estado === 'pendiente');
      if (yaReportado) {
        V.aviso(document.getElementById('aviso-reporte'), 'Ya tienes un reporte pendiente sobre esta publicación.', 'info');
        return;
      }
      Almacen.tabla('reportes').push({
        id: Almacen.siguienteId('reportes'), idVehiculo: d.id, codigoUsuario: yo.codigo,
        motivo: motivo.slice(0, 200), fecha: new Date().toISOString(), estado: 'pendiente'
      });
      Almacen.guardar();
      formR.reset();
      campoOtro.hidden = true;
      V.aviso(document.getElementById('aviso-reporte'), 'Gracias. Tu reporte quedó en estado «pendiente» para revisión.', 'exito');
    });
  }

  // =====================================================================
  //  Página: publicar.html — crear / editar publicación (RF-05, RF-06)
  // =====================================================================
  function iniciarPublicar() {
    const u = Auth.requerirSesion();
    if (!u) return;
    const form = document.getElementById('form-publicar');
    const f = form.elements;
    const aviso = document.getElementById('aviso-publicar');
    const V = Validaciones;
    const idEditar = Number(new URLSearchParams(location.search).get('id')) || null;
    let existente = null;

    if (idEditar) {
      existente = Almacen.vehiculo(idEditar);
      if (!existente || existente.codigoUsuario !== u.codigo) {
        document.getElementById('publicar').innerHTML = `<h1>No puedes editar esta publicación</h1>
          <p class="vacio">La publicación no existe o pertenece a otro usuario.</p>
          <p><a class="boton" href="mis-publicaciones.html">Ir a mis publicaciones</a></p>`;
        return;
      }
      document.getElementById('titulo-publicar').textContent = 'Editar publicación #' + existente.id;
      document.getElementById('boton-publicar').textContent =
        existente.estado === 'borrador' ? 'Publicar vehículo' : 'Guardar cambios';
      document.title = 'Editar publicación | SyJ Car';
    }

    // Límites dinámicos de año
    f.anio.max = new Date().getFullYear() + 1;

    // Cascada categoría → tipo → marca → modelo
    llenar(f.categoria, DATA.categorias, 'Seleccione categoría');
    const campoTipo = document.getElementById('campo-tipo');
    const campoTransmision = document.getElementById('campo-transmision');
    const ayudaPlaca = document.getElementById('ayuda-placa');

    function alCambiarCategoria() {
      const id = f.categoria.value;
      const esMoto = id === String(ID_MOTO);
      // El campo «Tipo» solo aparece en carros, camionetas y furgones
      campoTipo.hidden = !id || esMoto;
      f.tipo.required = !!id && !esMoto;
      llenar(f.tipo, id && !esMoto ? tiposDe(id) : [], 'Seleccione tipo');
      if (esMoto) f.tipo.value = '';
      // Las motos no registran transmisión
      campoTransmision.hidden = esMoto;
      if (esMoto) f.transmision.value = '';
      llenar(f.marca, id ? marcasDe(id) : [], id ? 'Seleccione marca' : 'Primero elija la categoría');
      f.marca.disabled = !id;
      alCambiarMarca();
      ayudaPlaca.textContent = esMoto ? 'Formato de moto: ABC12D' : 'Formato: ABC123';
      f.placa.placeholder = esMoto ? 'ABC12D' : 'ABC123';
    }
    function alCambiarMarca() {
      llenar(f.modelo, f.marca.value ? modelosDe(f.marca.value) : [], f.marca.value ? 'Seleccione modelo' : 'Primero elija la marca');
      f.modelo.disabled = !f.marca.value;
    }
    f.categoria.addEventListener('change', alCambiarCategoria);
    f.marca.addEventListener('change', alCambiarMarca);
    f.placa.addEventListener('input', () => { f.placa.value = f.placa.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });

    Ubicacion.enlazar(f.departamento, f.municipio,
      existente ? existente.idDepartamento : u.idDepartamento,
      existente ? existente.idMunicipio : u.idMunicipio);

    // ---------- Fotos: vista previa, principal y orden ----------
    // Cada foto: { url } (dataURL comprimida o URL existente)
    let fotos = [];
    let principal = 0;
    const previa = document.getElementById('vista-previa');
    const inputFotos = f.fotos;
    const errorFotos = document.getElementById('error-fotos');
    const contadorFotos = document.getElementById('contador-fotos');

    function pintarFotos() {
      contadorFotos.textContent = `${fotos.length} de ${MAX_FOTOS} fotos`;
      previa.innerHTML = fotos.map((ft, k) => `
        <li class="previa-item${k === principal ? ' principal' : ''}">
          <img src="${esc(ft.url)}" alt="Vista previa de la foto ${k + 1}" loading="lazy">
          ${k === principal ? '<span class="previa-sello">Principal</span>' : ''}
          <div class="previa-acciones">
            <button type="button" data-accion="principal" data-k="${k}" aria-label="Marcar la foto ${k + 1} como principal"
              ${k === principal ? 'disabled' : ''}>★</button>
            <button type="button" data-accion="izq" data-k="${k}" aria-label="Mover la foto ${k + 1} a la izquierda" ${k === 0 ? 'disabled' : ''}>◀</button>
            <button type="button" data-accion="der" data-k="${k}" aria-label="Mover la foto ${k + 1} a la derecha" ${k === fotos.length - 1 ? 'disabled' : ''}>▶</button>
            <button type="button" data-accion="quitar" data-k="${k}" aria-label="Quitar la foto ${k + 1}">✕</button>
          </div>
        </li>`).join('');
      inputFotos.disabled = fotos.length >= MAX_FOTOS;
    }

    previa.addEventListener('click', e => {
      const b = e.target.closest('button[data-accion]');
      if (!b) return;
      const k = Number(b.dataset.k);
      const mover = (a, c) => {
        [fotos[a], fotos[c]] = [fotos[c], fotos[a]];
        if (principal === a) principal = c; else if (principal === c) principal = a;
      };
      if (b.dataset.accion === 'principal') principal = k;
      if (b.dataset.accion === 'izq' && k > 0) mover(k, k - 1);
      if (b.dataset.accion === 'der' && k < fotos.length - 1) mover(k, k + 1);
      if (b.dataset.accion === 'quitar') {
        fotos.splice(k, 1);
        if (principal === k) principal = 0; else if (principal > k) principal--;
      }
      pintarFotos();
    });

    /** Reduce la imagen (máx. 1200 px) para que quepa en localStorage. */
    function comprimir(archivo) {
      return new Promise((resolver, rechazar) => {
        const lector = new FileReader();
        lector.onerror = () => rechazar(new Error('No se pudo leer ' + archivo.name));
        lector.onload = () => {
          const img = new Image();
          img.onerror = () => rechazar(new Error('«' + archivo.name + '» no es una imagen válida.'));
          img.onload = () => {
            const escala = Math.min(1, 1200 / Math.max(img.width, img.height));
            const lienzo = document.createElement('canvas');
            lienzo.width = Math.round(img.width * escala);
            lienzo.height = Math.round(img.height * escala);
            lienzo.getContext('2d').drawImage(img, 0, 0, lienzo.width, lienzo.height);
            resolver(lienzo.toDataURL('image/jpeg', 0.72));
          };
          img.src = lector.result;
        };
        lector.readAsDataURL(archivo);
      });
    }

    inputFotos.addEventListener('change', async () => {
      const archivos = [...inputFotos.files];
      inputFotos.value = '';
      const errores = [];
      for (const a of archivos) {
        if (fotos.length >= MAX_FOTOS) { errores.push(`Solo se permiten ${MAX_FOTOS} fotos; se ignoraron las demás.`); break; }
        const err = V.archivoFoto(a);
        if (err) { errores.push(err); continue; }
        try { fotos.push({ url: await comprimir(a) }); } catch (ex) { errores.push(ex.message); }
      }
      errorFotos.textContent = errores.join(' ');
      pintarFotos();
    });

    // ---------- Cargar datos si es edición ----------
    if (existente) {
      f.categoria.value = existente.idCategoria;
      alCambiarCategoria();
      f.tipo.value = existente.idTipo || '';
      const mo = Almacen.modelo(existente.idModelo);
      f.marca.value = mo.idMarca;
      alCambiarMarca();
      f.modelo.value = existente.idModelo;
      ['anio', 'placa', 'precio', 'kilometraje', 'color', 'combustible', 'condicion', 'descripcion']
        .forEach(c => { f[c].value = existente[c] ?? ''; });
      f.cilindraje.value = existente.cilindraje;
      f.transmision.value = existente.transmision || '';
      fotos = Almacen.fotosDe(existente.id).map(ft => ({ url: ft.url, credito: ft.credito }));
      principal = 0;
      document.getElementById('guardar-borrador').hidden = existente.estado !== 'borrador';
    } else {
      alCambiarCategoria();
    }
    pintarFotos();

    // ---------- Validación y guardado ----------
    function validar() {
      V.limpiar(form);
      const esMoto = f.categoria.value === String(ID_MOTO);
      let ok = true;
      ok = V.marcar(f.categoria, V.obligatorio(f.categoria.value, 'La categoría')) && ok;
      if (!esMoto && f.categoria.value) {
        let errTipo = V.obligatorio(f.tipo.value, 'El tipo de carrocería');
        // El tipo debe corresponder a la categoría (FK compuesta en la BD)
        if (!errTipo && Almacen.tipo(f.tipo.value)?.idCategoria !== Number(f.categoria.value)) {
          errTipo = 'El tipo no corresponde a la categoría.';
        }
        ok = V.marcar(f.tipo, errTipo) && ok;
      }
      ok = V.marcar(f.marca, V.obligatorio(f.marca.value, 'La marca')) && ok;
      ok = V.marcar(f.modelo, V.obligatorio(f.modelo.value, 'El modelo')) && ok;
      ok = V.marcar(f.anio, V.anio(f.anio.value)) && ok;
      ok = V.marcar(f.cilindraje, V.enteroPositivo(f.cilindraje.value, 'El cilindraje')) && ok;
      let errPlaca = V.placa(f.placa.value, esMoto);
      if (!errPlaca) {
        const placa = f.placa.value.trim().toUpperCase();
        const repetida = Almacen.tabla('vehiculos').some(v => v.placa === placa && v.id !== idEditar);
        if (repetida) errPlaca = 'Ya existe una publicación con esa placa.';
      }
      ok = V.marcar(f.placa, errPlaca) && ok;
      ok = V.marcar(f.precio, V.enteroPositivo(f.precio.value, 'El precio')) && ok;
      ok = V.marcar(f.kilometraje, V.enteroNoNegativo(f.kilometraje.value, 'El kilometraje')) && ok;
      ok = V.marcar(f.combustible, V.obligatorio(f.combustible.value, 'El combustible')) && ok;
      if (!esMoto) ok = V.marcar(f.transmision, V.obligatorio(f.transmision.value, 'La transmisión')) && ok;
      ok = V.marcar(f.departamento, V.obligatorio(f.departamento.value, 'El departamento')) && ok;
      let errMun = V.obligatorio(f.municipio.value, 'El municipio');
      if (!errMun && !Ubicacion.municipioPerteneceA(f.municipio.value, f.departamento.value)) {
        errMun = 'El municipio no pertenece al departamento.';
      }
      ok = V.marcar(f.municipio, errMun) && ok;
      const errFotos = V.cantidadFotos(fotos.length);
      errorFotos.textContent = errFotos;
      document.getElementById('zona-fotos').classList.toggle('invalido', !!errFotos);
      ok = !errFotos && ok;
      return ok;
    }

    function guardar(estadoNuevo) {
      if (!validar()) {
        V.aviso(aviso, 'Revise los campos marcados en rojo.', 'error');
        V.enfocarPrimerError(form);
        if (V.cantidadFotos(fotos.length)) document.getElementById('zona-fotos').scrollIntoView({ block: 'center' });
        return;
      }
      const esMoto = f.categoria.value === String(ID_MOTO);
      const ahora = new Date().toISOString();
      const datos = {
        idCategoria: Number(f.categoria.value),
        idTipo: esMoto ? null : Number(f.tipo.value),           // NULL solo en motos
        idModelo: Number(f.modelo.value),
        anio: Number(f.anio.value),
        cilindraje: Number(f.cilindraje.value),
        placa: f.placa.value.trim().toUpperCase(),               // se guarda en mayúsculas
        precio: Number(f.precio.value),
        kilometraje: Number(f.kilometraje.value),
        color: f.color.value.trim() || null,
        combustible: f.combustible.value,
        transmision: esMoto ? null : f.transmision.value,
        condicion: f.condicion.value,
        descripcion: f.descripcion.value.trim() || null,
        idDepartamento: Number(f.departamento.value),
        idMunicipio: Number(f.municipio.value),
        fechaActualizacion: ahora
      };

      // Copia de seguridad por si localStorage se llena
      const respaldo = JSON.stringify({ v: Almacen.tabla('vehiculos'), f: Almacen.tabla('fotos') });
      let id;
      if (existente) {
        Object.assign(existente, datos);
        if (estadoNuevo) existente.estado = estadoNuevo;
        id = existente.id;
      } else {
        id = Almacen.siguienteId('vehiculos');
        Almacen.tabla('vehiculos').push({
          id, codigoUsuario: u.codigo, ...datos, estado: estadoNuevo || 'publicado', fechaPublicacion: ahora
        });
      }
      // Reemplazar las fotos (orden 1..10, una sola principal)
      const tablaFotos = Almacen.tabla('fotos');
      for (let k = tablaFotos.length - 1; k >= 0; k--) if (tablaFotos[k].idVehiculo === id) tablaFotos.splice(k, 1);
      const ordenadas = [fotos[principal], ...fotos.filter((_, k) => k !== principal)];
      let sigFoto = Almacen.siguienteId('fotos');
      ordenadas.forEach((ft, k) => tablaFotos.push({
        id: sigFoto++, idVehiculo: id, url: ft.url, orden: k + 1, esPrincipal: k === 0, credito: ft.credito || null
      }));

      try {
        Almacen.guardar();
      } catch (err) {
        // Restaurar el estado anterior en memoria
        const r = JSON.parse(respaldo);
        Almacen.tabla('vehiculos').splice(0, Infinity, ...r.v);
        Almacen.tabla('fotos').splice(0, Infinity, ...r.f);
        V.aviso(aviso, err.message, 'error');
        return;
      }
      location.href = 'mis-publicaciones.html?ok=' + (existente ? 'editado' : (estadoNuevo === 'borrador' ? 'borrador' : 'publicado')) + '&id=' + id;
    }

    form.addEventListener('submit', e => {
      e.preventDefault();
      guardar(existente && existente.estado === 'borrador' ? 'publicado' : null);
    });
    document.getElementById('guardar-borrador').addEventListener('click', () => guardar('borrador'));
  }

  // =====================================================================
  //  Página: mis-publicaciones.html (RF-10)
  // =====================================================================
  function iniciarMisPublicaciones() {
    const u = Auth.requerirSesion();
    if (!u) return;
    const lista = document.getElementById('lista-mias');
    const aviso = document.getElementById('aviso-mias');
    const resumen = document.getElementById('resumen-mias');
    const params = new URLSearchParams(location.search);
    const mensajesOk = {
      publicado: 'Tu vehículo quedó publicado.', editado: 'Cambios guardados.', borrador: 'Guardado como borrador.'
    };
    if (mensajesOk[params.get('ok')]) Validaciones.aviso(aviso, mensajesOk[params.get('ok')], 'exito');

    function pintar() {
      const mias = Almacen.tabla('vehiculos')
        .filter(v => v.codigoUsuario === u.codigo)
        .sort((a, b) => new Date(b.fechaPublicacion) - new Date(a.fechaPublicacion))
        .map(detalle);
      const cuenta = e => mias.filter(m => m.estado === e).length;
      resumen.textContent = `${mias.length} publicaciones · ${cuenta('publicado')} publicadas · ${cuenta('pausado')} pausadas · ${cuenta('vendido')} vendidas`;

      if (!mias.length) {
        lista.innerHTML = `<p class="vacio">Aún no has publicado vehículos.</p>
          <p><a class="boton" href="publicar.html">Publicar mi primer vehículo</a></p>`;
        return;
      }
      lista.innerHTML = mias.map(d => {
        const acc = [];
        acc.push(`<a class="boton boton-chico boton-secundario" href="vehiculo.html?id=${d.id}">Ver</a>`);
        if (d.estado !== 'vendido' && d.estado !== 'rechazado') acc.push(`<a class="boton boton-chico boton-secundario" href="publicar.html?id=${d.id}">Editar</a>`);
        if (d.estado === 'publicado') acc.push(`<button type="button" class="boton boton-chico boton-secundario" data-accion="pausar" data-id="${d.id}">Pausar</button>`);
        if (d.estado === 'pausado' || d.estado === 'borrador') acc.push(`<button type="button" class="boton boton-chico" data-accion="reactivar" data-id="${d.id}">${d.estado === 'borrador' ? 'Publicar' : 'Reactivar'}</button>`);
        if (d.estado === 'publicado' || d.estado === 'pausado') acc.push(`<button type="button" class="boton boton-chico boton-exito" data-accion="vendido" data-id="${d.id}">Marcar como vendido</button>`);
        acc.push(`<button type="button" class="boton boton-chico boton-peligro" data-accion="eliminar" data-id="${d.id}">Eliminar</button>`);
        const nConv = Almacen.tabla('conversaciones').filter(c => c.idVehiculo === d.id).length;
        const nFav = Almacen.tabla('favoritos').filter(x => x.idVehiculo === d.id).length;
        return `
          <article class="fila-mia">
            <div class="fila-mia-foto">
              <img src="${esc(d.fotoPrincipal)}" alt="${esc(d.titulo)}" loading="lazy" onerror="this.onerror=null;this.src='img/placeholder.svg'">
              ${d.estado !== 'publicado' ? `<span class="etiqueta-estado estado-${esc(d.estado)}">${esc(ETIQUETA_ESTADO[d.estado])}</span>` : ''}
            </div>
            <div class="fila-mia-cuerpo">
              <h2><a href="vehiculo.html?id=${d.id}">${esc(d.marca)} ${esc(d.modelo)} ${esc(d.anio)}</a></h2>
              <p class="tarjeta-precio">${esc(precioCOP(d.precio))}</p>
              <p class="nota">Placa ${esc(d.placa)} · ${esc(d.municipio)} · ${esc(numero(d.kilometraje))} km ·
                <span class="chip chip-${esc(d.estado)}">${esc(ETIQUETA_ESTADO[d.estado])}</span></p>
              <p class="nota">${nConv} conversaciones · ${nFav} lo guardaron en favoritos</p>
              ${d.estado === 'rechazado' ? '<p class="nota error-texto">Publicación suspendida por el administrador tras un reporte.</p>' : ''}
              <div class="acciones">${acc.join('')}</div>
            </div>
          </article>`;
      }).join('');
    }

    lista.addEventListener('click', e => {
      const b = e.target.closest('button[data-accion]');
      if (!b) return;
      const v = Almacen.vehiculo(b.dataset.id);
      if (!v || v.codigoUsuario !== u.codigo) return;
      const titulo = detalle(v).titulo;
      const ahora = new Date().toISOString();
      switch (b.dataset.accion) {
        case 'pausar': v.estado = 'pausado'; break;
        case 'reactivar': v.estado = 'publicado'; break;
        case 'vendido':
          if (!confirm(`¿Marcar «${titulo}» como vendido? Dejará de aparecer en el listado.`)) return;
          v.estado = 'vendido'; break;
        case 'eliminar':
          if (!confirm(`¿Eliminar definitivamente «${titulo}»? Se borrarán sus fotos y conversaciones. Esta acción no se puede deshacer.`)) return;
          Almacen.eliminarVehiculoEnCascada(v.id);
          Validaciones.aviso(aviso, 'Publicación eliminada.', 'exito');
          pintar();
          return;
      }
      v.fechaActualizacion = ahora;
      Almacen.guardar();
      Validaciones.aviso(aviso, `«${titulo}» ahora está ${ETIQUETA_ESTADO[v.estado].toLowerCase()}.`, 'exito');
      pintar();
    });

    pintar();
  }

  // =====================================================================
  //  Página: favoritos.html (RF-12)
  // =====================================================================
  function iniciarFavoritos() {
    const u = Auth.requerirSesion();
    if (!u) return;
    const rejilla = document.getElementById('rejilla-favoritos');
    const contador = document.getElementById('contador-favoritos');

    function pintar() {
      const favs = Almacen.tabla('favoritos')
        .filter(f => f.codigoUsuario === u.codigo)
        .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
        .map(f => Almacen.vehiculo(f.idVehiculo))
        .filter(Boolean)
        .map(detalle);
      contador.textContent = favs.length === 1 ? '1 vehículo guardado' : `${favs.length} vehículos guardados`;
      rejilla.innerHTML = favs.length
        ? favs.map(d => tarjeta(d)).join('')
        : `<p class="vacio">Aún no tienes favoritos. Toca el corazón ♡ de cualquier vehículo para guardarlo aquí.</p>
           <p><a class="boton" href="index.html">Explorar vehículos</a></p>`;
    }
    conectarFavoritos(rejilla, (id, activo) => { if (!activo) pintar(); });
    pintar();
  }

  return {
    precioCOP, placaParcial, detalle, publicados, tarjeta, ETIQUETA_ESTADO,
    iniciarListado, iniciarDetalle, iniciarPublicar, iniciarMisPublicaciones, iniciarFavoritos
  };
})();
