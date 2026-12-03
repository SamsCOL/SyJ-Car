/* =====================================================================
 * mensajes.js — Conversaciones y mensajes internos (RF-09, RF-11)
 * ---------------------------------------------------------------------
 * Una conversación por comprador y vehículo. El vendedor no puede
 * escribirse a sí mismo (equivale al trigger validar_conversacion).
 * ===================================================================== */
'use strict';

const Mensajes = (() => {
  const esc = s => Validaciones.escaparHTML(s);

  /** Abre la conversación existente o crea una nueva. Devuelve su id. */
  function abrirOCrear(idVehiculo, codigoComprador) {
    const v = Almacen.vehiculo(idVehiculo);
    if (!v) throw new Error('El vehículo no existe.');
    if (v.codigoUsuario === codigoComprador) {
      throw new Error('No puedes iniciar una conversación sobre tu propio vehículo');
    }
    const tabla = Almacen.tabla('conversaciones');
    let c = tabla.find(x => x.idVehiculo === v.id && x.codigoComprador === codigoComprador);
    if (!c) {
      c = { id: Almacen.siguienteId('conversaciones'), idVehiculo: v.id, codigoComprador, fechaInicio: new Date().toISOString() };
      tabla.push(c);
      Almacen.guardar();
    }
    return c.id;
  }

  /** Envía un mensaje (contenido no vacío, remitente participante). */
  function enviar(idConversacion, codigoRemitente, contenido) {
    const texto = contenido.trim();
    if (!texto) throw new Error('El mensaje no puede estar vacío.');
    if (texto.length > 1000) throw new Error('El mensaje no puede superar 1000 caracteres.');
    const c = Almacen.tabla('conversaciones').find(x => x.id === idConversacion);
    if (!c || !participantes(c).includes(codigoRemitente)) throw new Error('No participas en esta conversación.');
    Almacen.tabla('mensajes').push({
      id: Almacen.siguienteId('mensajes'), idConversacion, codigoRemitente,
      contenido: texto, fechaEnvio: new Date().toISOString(), leido: false
    });
    Almacen.guardar();
  }

  function participantes(c) {
    const v = Almacen.vehiculo(c.idVehiculo);
    return [c.codigoComprador, v ? v.codigoUsuario : null];
  }

  /** Conversaciones de un usuario (como comprador o vendedor), la más reciente primero. */
  function deUsuario(codigo) {
    const todos = Almacen.tabla('mensajes');
    return Almacen.tabla('conversaciones')
      .filter(c => participantes(c).includes(codigo))
      .map(c => {
        const msgs = todos.filter(m => m.idConversacion === c.id)
          .sort((a, b) => new Date(a.fechaEnvio) - new Date(b.fechaEnvio));
        const v = Almacen.vehiculo(c.idVehiculo);
        const soyVendedor = v.codigoUsuario === codigo;
        const otro = Almacen.usuario(soyVendedor ? c.codigoComprador : v.codigoUsuario);
        return {
          ...c, msgs, vehiculo: Vehiculos.detalle(v), soyVendedor, otro,
          ultimo: msgs[msgs.length - 1] || null,
          noLeidos: msgs.filter(m => !m.leido && m.codigoRemitente !== codigo).length
        };
      })
      .sort((a, b) => new Date(b.ultimo?.fechaEnvio || b.fechaInicio) - new Date(a.ultimo?.fechaEnvio || a.fechaInicio));
  }

  function horaCorta(iso) {
    const d = new Date(iso);
    const hoy = new Date();
    return d.toDateString() === hoy.toDateString()
      ? d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
      : d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }) + ' ' +
        d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
  }

  // =====================================================================
  //  Página: mensajes.html — bandeja y chat
  // =====================================================================
  function iniciarBandeja() {
    const u = Auth.requerirSesion();
    if (!u) return;
    const bandeja = document.getElementById('bandeja');
    const listaConv = document.getElementById('lista-conversaciones');
    const chat = document.getElementById('chat');
    let actual = Number(new URLSearchParams(location.search).get('c')) || null;

    function pintarLista() {
      const convs = deUsuario(u.codigo);
      if (!convs.length) {
        listaConv.innerHTML = `<li class="vacio">No tienes conversaciones. Entra a un vehículo y pulsa «Escribir al vendedor».</li>`;
        return convs;
      }
      listaConv.innerHTML = convs.map(c => `
        <li>
          <button type="button" class="conv${c.id === actual ? ' activa' : ''}" data-conv="${c.id}"
                  aria-current="${c.id === actual ? 'true' : 'false'}">
            <img src="${esc(c.vehiculo.fotoPrincipal)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='img/placeholder.svg'">
            <span class="conv-texto">
              <span class="conv-titulo">${esc(c.vehiculo.titulo)}</span>
              <span class="conv-persona">${c.soyVendedor ? 'Comprador' : 'Vendedor'}: ${esc(Auth.nombreCompleto(c.otro, false))} (${esc(c.otro.codigo)})</span>
              <span class="conv-ultimo">${c.ultimo ? esc((c.ultimo.codigoRemitente === u.codigo ? 'Tú: ' : '') + c.ultimo.contenido) : 'Sin mensajes todavía'}</span>
            </span>
            ${c.noLeidos ? `<span class="insignia-nav" aria-label="${c.noLeidos} sin leer">${c.noLeidos}</span>` : ''}
          </button>
        </li>`).join('');
      return convs;
    }

    function pintarChat() {
      const convs = deUsuario(u.codigo);
      const c = convs.find(x => x.id === actual);
      if (!c) {
        chat.innerHTML = '<p class="vacio chat-vacio">Selecciona una conversación para ver los mensajes.</p>';
        bandeja.classList.remove('viendo-chat');
        return;
      }
      // Marcar como leídos los mensajes recibidos
      let cambio = false;
      Almacen.tabla('mensajes').forEach(m => {
        if (m.idConversacion === c.id && !m.leido && m.codigoRemitente !== u.codigo) { m.leido = true; cambio = true; }
      });
      if (cambio) { Almacen.guardar(); Auth.pintarMenuDeNuevo(); pintarLista(); }

      bandeja.classList.add('viendo-chat');
      chat.innerHTML = `
        <header class="chat-cabecera">
          <button type="button" class="boton boton-chico boton-secundario volver-lista" aria-label="Volver a la lista de conversaciones">← Volver</button>
          <img src="${esc(c.vehiculo.fotoPrincipal)}" alt="" onerror="this.onerror=null;this.src='img/placeholder.svg'">
          <div>
            <h2><a href="vehiculo.html?id=${c.vehiculo.id}">${esc(c.vehiculo.titulo)}</a></h2>
            <p class="nota">${esc(Vehiculos.precioCOP(c.vehiculo.precio))} · Conversas con ${esc(Auth.nombreCompleto(c.otro, false))}
              (${c.soyVendedor ? 'interesado' : 'vendedor'})</p>
          </div>
        </header>
        <ol class="chat-mensajes" aria-live="polite" aria-label="Mensajes">
          ${c.msgs.length ? c.msgs.map(m => `
            <li class="burbuja ${m.codigoRemitente === u.codigo ? 'mia' : 'suya'}">
              <p>${esc(m.contenido)}</p>
              <span class="burbuja-meta">${m.codigoRemitente === u.codigo ? 'Tú' : esc(c.otro.primerNombre)} · ${esc(horaCorta(m.fechaEnvio))}${m.codigoRemitente === u.codigo ? (m.leido ? ' · Leído' : ' · Enviado') : ''}</span>
            </li>`).join('') : '<li class="vacio">Escribe el primer mensaje.</li>'}
        </ol>
        <form class="chat-form" id="form-chat" novalidate>
          <label for="texto-mensaje" class="sr-only">Escribe un mensaje</label>
          <textarea id="texto-mensaje" name="texto" rows="2" maxlength="1000" placeholder="Escribe un mensaje… (Enter para enviar)" required></textarea>
          <button type="submit" class="boton">Enviar</button>
        </form>
        <p class="error-campo" id="error-chat" aria-live="polite"></p>`;

      const ol = chat.querySelector('.chat-mensajes');
      ol.scrollTop = ol.scrollHeight;
      const form = document.getElementById('form-chat');
      const ta = form.elements.texto;
      ta.focus();
      ta.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
      });
      form.addEventListener('submit', e => {
        e.preventDefault();
        try {
          enviar(c.id, u.codigo, ta.value);
          pintarLista();
          pintarChat();
        } catch (err) {
          document.getElementById('error-chat').textContent = err.message;
        }
      });
      chat.querySelector('.volver-lista').addEventListener('click', () => {
        actual = null;
        history.replaceState(null, '', 'mensajes.html');
        pintarLista();
        pintarChat();
      });
    }

    listaConv.addEventListener('click', e => {
      const b = e.target.closest('[data-conv]');
      if (!b) return;
      actual = Number(b.dataset.conv);
      history.replaceState(null, '', 'mensajes.html?c=' + actual);
      pintarLista();
      pintarChat();
    });

    pintarLista();
    pintarChat();
  }

  return { abrirOCrear, enviar, deUsuario, iniciarBandeja };
})();
