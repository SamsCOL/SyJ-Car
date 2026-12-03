/* =====================================================================
 * auth.js — Registro, inicio/cierre de sesión, sesión y código de usuario
 * ---------------------------------------------------------------------
 * RF-01 Registro · RF-02 Código único automático · RF-04 Sesión · RF-14 Perfil
 *
 * Contraseñas: en la base de datos se cifran con bcrypt (pgcrypto). En el
 * navegador, sin librerías externas, se guarda SHA-256 con sal aleatoria por
 * usuario y 1000 iteraciones. Nunca se guarda la contraseña en texto plano y
 * el hash jamás se pinta en pantalla.
 * ===================================================================== */
'use strict';

const Auth = (() => {
  const CLAVE_SESION = 'autoclasificados_sesion';
  const ITERACIONES = 1000;

  // ---------- SHA-256 en JavaScript puro (FIPS 180-4) ----------
  const sha256 = (() => {
    const K = new Uint32Array([
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ]);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));

    return function (texto) {
      const datos = new TextEncoder().encode(texto);
      const total = Math.ceil((datos.length + 9) / 64) * 64;
      const buf = new Uint8Array(total);
      buf.set(datos);
      buf[datos.length] = 0x80;
      const vista = new DataView(buf.buffer);
      const bits = datos.length * 8;
      vista.setUint32(total - 8, Math.floor(bits / 0x100000000));
      vista.setUint32(total - 4, bits >>> 0);

      const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
        0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
      const W = new Uint32Array(64);

      for (let i = 0; i < total; i += 64) {
        for (let t = 0; t < 16; t++) W[t] = vista.getUint32(i + t * 4);
        for (let t = 16; t < 64; t++) {
          const s0 = rotr(W[t - 15], 7) ^ rotr(W[t - 15], 18) ^ (W[t - 15] >>> 3);
          const s1 = rotr(W[t - 2], 17) ^ rotr(W[t - 2], 19) ^ (W[t - 2] >>> 10);
          W[t] = (W[t - 16] + s0 + W[t - 7] + s1) | 0;
        }
        let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
        for (let t = 0; t < 64; t++) {
          const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
          const ch = (e & f) ^ (~e & g);
          const t1 = (h + S1 + ch + K[t] + W[t]) | 0;
          const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
          const maj = (a & b) ^ (a & c) ^ (b & c);
          const t2 = (S0 + maj) | 0;
          h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
        }
        H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
      }
      return Array.from(H, x => x.toString(16).padStart(8, '0')).join('');
    };
  })();

  /** Hash de contraseña: SHA-256(sal + contraseña) iterado 1000 veces. */
  function hashContrasena(contrasena, sal) {
    let h = sha256(sal + contrasena);
    for (let i = 1; i < ITERACIONES; i++) h = sha256(h + sal);
    return h;
  }

  /** Sal aleatoria de 16 caracteres hexadecimales. */
  function nuevaSal() {
    const bytes = new Uint8Array(8);
    (window.crypto || window.msCrypto).getRandomValues(bytes);
    return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  }

  // ---------- Código único de usuario (NS-0, NS-1, ST-0 ...) ----------
  // Mismo criterio que el trigger de la base de datos: secuencia por departamento desde 0.
  function generarCodigoUsuario(idDepartamento) {
    const dep = DATA.departamentos.find(d => d.id === idDepartamento);
    const sec = JSON.parse(localStorage.getItem('secuencias') || '{}');
    const siguiente = (sec[dep.abreviatura] ?? -1) + 1;
    sec[dep.abreviatura] = siguiente;
    localStorage.setItem('secuencias', JSON.stringify(sec));
    return `${dep.abreviatura}-${siguiente}`;
  }

  // ---------- Sesión ----------
  function leerSesion() {
    try { return JSON.parse(localStorage.getItem(CLAVE_SESION) || 'null'); } catch { return null; }
  }

  /** Usuario con sesión iniciada (objeto de la tabla) o null. */
  function usuarioActual() {
    const s = leerSesion();
    if (!s || s.tipo !== 'usuario') return null;
    const u = Almacen.usuario(s.codigo);
    if (!u || u.estado !== 'activo') { localStorage.removeItem(CLAVE_SESION); return null; }
    return u;
  }

  function esAdmin() {
    const s = leerSesion();
    return !!s && s.tipo === 'admin';
  }

  const correoExiste = (correo, excepto = null) => {
    const c = correo.trim().toLowerCase();
    return Almacen.tabla('usuarios').some(u => u.correo.toLowerCase() === c && u.codigo !== excepto) ||
      DATA.administradores.some(a => a.correo === c);
  };

  /** Registra un usuario. Devuelve el código asignado. Lanza Error si viola una regla. */
  function registrar(datos) {
    if (correoExiste(datos.correo)) throw new Error('Ya existe una cuenta con ese correo.');
    if (!Ubicacion.municipioPerteneceA(datos.idMunicipio, datos.idDepartamento)) {
      throw new Error('El municipio no pertenece al departamento elegido.');
    }
    const sal = nuevaSal();
    const ahora = new Date().toISOString();
    const usuario = {
      codigo: generarCodigoUsuario(datos.idDepartamento),
      primerNombre: datos.primerNombre.trim(),
      segundoNombre: datos.segundoNombre.trim() || null,
      primerApellido: datos.primerApellido.trim(),
      segundoApellido: datos.segundoApellido.trim() || null,
      correo: datos.correo.trim().toLowerCase(),
      telefono: datos.telefono.trim(),
      idDepartamento: datos.idDepartamento,
      idMunicipio: datos.idMunicipio,
      sal,
      contrasenaHash: hashContrasena(datos.contrasena, sal),
      correoVerificado: false,
      estado: 'activo',
      fechaRegistro: ahora,
      fechaActualizacion: ahora
    };
    Almacen.tabla('usuarios').push(usuario);
    Almacen.guardar();
    localStorage.setItem(CLAVE_SESION, JSON.stringify({ tipo: 'usuario', codigo: usuario.codigo }));
    return usuario.codigo;
  }

  /** Inicia sesión con correo y contraseña. Devuelve 'usuario' o 'admin'. */
  function iniciarSesion(correo, contrasena) {
    const c = correo.trim().toLowerCase();
    const admin = DATA.administradores.find(a => a.correo === c);
    if (admin) {
      if (hashContrasena(contrasena, admin.sal) !== admin.contrasenaHash) throw new Error('Correo o contraseña incorrectos.');
      localStorage.setItem(CLAVE_SESION, JSON.stringify({ tipo: 'admin', correo: c }));
      return 'admin';
    }
    const u = Almacen.tabla('usuarios').find(x => x.correo.toLowerCase() === c && x.estado !== 'eliminado');
    if (!u || hashContrasena(contrasena, u.sal) !== u.contrasenaHash) {
      throw new Error('Correo o contraseña incorrectos.');
    }
    if (u.estado === 'suspendido') throw new Error('Tu cuenta está suspendida. Contacta al administrador.');
    localStorage.setItem(CLAVE_SESION, JSON.stringify({ tipo: 'usuario', codigo: u.codigo }));
    return 'usuario';
  }

  function cerrarSesion() {
    localStorage.removeItem(CLAVE_SESION);
    window.location.href = 'index.html';
  }

  /** Página actual con su consulta (para volver después del login). */
  function paginaActual() {
    const archivo = window.location.pathname.split('/').pop() || 'index.html';
    return archivo + window.location.search;
  }

  /** Solo acepta páginas internas como destino (evita redirecciones abiertas). */
  function destinoSeguro(valor) {
    return /^[a-z-]+\.html(\?[\w=&%.-]*)?$/.test(valor || '') ? valor : 'index.html';
  }

  /** Exige sesión de usuario; si no hay, lleva al login y vuelve luego aquí. */
  function requerirSesion() {
    const u = usuarioActual();
    if (!u) {
      window.location.href = 'login.html?volver=' + encodeURIComponent(paginaActual());
      return null;
    }
    return u;
  }

  function nombreCompleto(u, conSegundos = true) {
    if (!u) return '';
    const partes = conSegundos
      ? [u.primerNombre, u.segundoNombre, u.primerApellido, u.segundoApellido]
      : [u.primerNombre, u.primerApellido];
    return partes.filter(Boolean).join(' ');
  }

  // ---------- Menú (cambia según haya sesión o no) ----------
  function pintarMenu() {
    const u = usuarioActual();
    const admin = esAdmin();
    const pagina = (window.location.pathname.split('/').pop() || 'index.html');

    document.querySelectorAll('#menu-principal a[href]').forEach(a => {
      if (a.getAttribute('href') === pagina) a.setAttribute('aria-current', 'page');
    });
    document.querySelectorAll('[data-solo-sesion]').forEach(el => { el.hidden = !u; });
    document.querySelectorAll('[data-solo-admin]').forEach(el => { el.hidden = !admin; });

    const enlace = document.getElementById('enlace-sesion');
    if (enlace) {
      if (u || admin) {
        enlace.textContent = 'Salir';
        enlace.href = '#';
        enlace.setAttribute('aria-label', 'Cerrar sesión de ' + (u ? u.primerNombre + ' (' + u.codigo + ')' : 'administrador'));
        enlace.addEventListener('click', e => { e.preventDefault(); cerrarSesion(); });
      } else {
        enlace.textContent = 'Entrar';
        const sinVolver = ['login.html', 'registro.html'].includes(pagina);
        enlace.href = sinVolver ? 'login.html' : 'login.html?volver=' + encodeURIComponent(paginaActual());
      }
    }

    const saludo = document.getElementById('saludo-usuario');
    if (saludo) {
      saludo.textContent = u ? `Hola, ${u.primerNombre} · ${u.codigo}` : (admin ? 'Administrador' : '');
      saludo.hidden = !(u || admin);
    }

    // Indicador de mensajes no leídos (RF-11)
    const insignia = document.querySelector('[data-no-leidos]');
    if (insignia) {
      const n = u ? contarNoLeidos(u.codigo) : 0;
      insignia.textContent = n;
      insignia.hidden = n === 0;
      insignia.setAttribute('aria-label', n + ' mensajes sin leer');
    }

    // Botón de menú en móvil
    const boton = document.querySelector('.menu-toggle');
    const nav = document.getElementById('menu-principal');
    if (boton && nav) {
      boton.addEventListener('click', () => {
        const abierto = nav.classList.toggle('abierto');
        boton.setAttribute('aria-expanded', String(abierto));
      });
    }

    // Restablecer datos de ejemplo (pie de página)
    const reset = document.getElementById('restablecer-datos');
    if (reset) {
      reset.addEventListener('click', () => {
        if (confirm('¿Borrar todos los cambios guardados en este navegador y volver a los datos de ejemplo?')) {
          Almacen.reiniciar();
          window.location.href = 'index.html';
        }
      });
    }
  }

  /** Mensajes recibidos y no leídos por un usuario (en todas sus conversaciones). */
  function contarNoLeidos(codigo) {
    const vehiculos = Almacen.tabla('vehiculos');
    const misConvs = Almacen.tabla('conversaciones').filter(c => {
      const v = vehiculos.find(x => x.id === c.idVehiculo);
      return c.codigoComprador === codigo || (v && v.codigoUsuario === codigo);
    }).map(c => c.id);
    return Almacen.tabla('mensajes')
      .filter(m => misConvs.includes(m.idConversacion) && !m.leido && m.codigoRemitente !== codigo).length;
  }

  // ---------- Lectura y validación del formulario de datos personales ----------
  function validarDatosPersonales(form, { conContrasena, excepto }) {
    const V = Validaciones;
    const f = form.elements;
    let ok = true;
    ok = V.marcar(f.primerNombre, V.nombre(f.primerNombre.value, true, 'El primer nombre')) && ok;
    ok = V.marcar(f.segundoNombre, V.nombre(f.segundoNombre.value, false, 'El segundo nombre')) && ok;
    ok = V.marcar(f.primerApellido, V.nombre(f.primerApellido.value, true, 'El primer apellido')) && ok;
    ok = V.marcar(f.segundoApellido, V.nombre(f.segundoApellido.value, false, 'El segundo apellido')) && ok;
    let errCorreo = V.correo(f.correo.value);
    if (!errCorreo && correoExiste(f.correo.value, excepto)) errCorreo = 'Ya existe una cuenta con ese correo.';
    ok = V.marcar(f.correo, errCorreo) && ok;
    ok = V.marcar(f.telefono, V.telefono(f.telefono.value)) && ok;
    ok = V.marcar(f.departamento, V.obligatorio(f.departamento.value, 'El departamento')) && ok;
    let errMun = V.obligatorio(f.municipio.value, 'El municipio');
    if (!errMun && !Ubicacion.municipioPerteneceA(f.municipio.value, f.departamento.value)) {
      errMun = 'El municipio no pertenece al departamento.';
    }
    ok = V.marcar(f.municipio, errMun) && ok;
    if (conContrasena) {
      ok = V.marcar(f.contrasena, V.contrasena(f.contrasena.value)) && ok;
      const errConf = f.confirmacion.value !== f.contrasena.value ? 'Las contraseñas no coinciden.' : '';
      ok = V.marcar(f.confirmacion, f.confirmacion.value ? errConf : 'Confirme la contraseña.') && ok;
    }
    return ok;
  }

  // ---------- Página: registro.html ----------
  function iniciarRegistro() {
    const form = document.getElementById('form-registro');
    const f = form.elements;
    if (usuarioActual()) {
      Validaciones.aviso(document.getElementById('aviso-registro'),
        'Ya tienes una sesión iniciada. Cierra sesión si quieres crear otra cuenta.', 'info');
    }
    Ubicacion.enlazar(f.departamento, f.municipio);
    // Validación al salir de cada campo
    form.addEventListener('focusout', e => {
      if (e.target.matches('input, select')) validarCampoSuelto(form, e.target, null);
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validarDatosPersonales(form, { conContrasena: true, excepto: null })) {
        Validaciones.enfocarPrimerError(form);
        return;
      }
      try {
        const codigo = registrar({
          primerNombre: f.primerNombre.value, segundoNombre: f.segundoNombre.value,
          primerApellido: f.primerApellido.value, segundoApellido: f.segundoApellido.value,
          correo: f.correo.value, telefono: f.telefono.value,
          idDepartamento: Number(f.departamento.value), idMunicipio: Number(f.municipio.value),
          contrasena: f.contrasena.value
        });
        form.hidden = true;
        const panel = document.getElementById('registro-exito');
        panel.querySelector('[data-codigo]').textContent = codigo;
        panel.hidden = false;
        panel.querySelector('h2').focus();
        pintarMenuDeNuevo();
      } catch (err) {
        Validaciones.aviso(document.getElementById('aviso-registro'), err.message, 'error');
      }
    });
  }

  /** Valida un solo campo cuando el usuario sale de él. */
  function validarCampoSuelto(form, campo, excepto) {
    const V = Validaciones;
    const f = form.elements;
    const v = campo.value;
    const reglas = {
      primerNombre: () => V.nombre(v, true, 'El primer nombre'),
      segundoNombre: () => V.nombre(v, false, 'El segundo nombre'),
      primerApellido: () => V.nombre(v, true, 'El primer apellido'),
      segundoApellido: () => V.nombre(v, false, 'El segundo apellido'),
      correo: () => V.correo(v) || (correoExiste(v, excepto) ? 'Ya existe una cuenta con ese correo.' : ''),
      telefono: () => V.telefono(v),
      contrasena: () => V.contrasena(v),
      confirmacion: () => (v && v !== f.contrasena.value ? 'Las contraseñas no coinciden.' : '')
    };
    if (reglas[campo.name] && (v || campo.required)) V.marcar(campo, reglas[campo.name]());
  }

  /** Vuelve a pintar el menú tras cambiar la sesión sin recargar. */
  function pintarMenuDeNuevo() {
    const enlace = document.getElementById('enlace-sesion');
    if (enlace) enlace.replaceWith(enlace.cloneNode(true));
    const boton = document.querySelector('.menu-toggle');
    if (boton) boton.replaceWith(boton.cloneNode(true));
    const reset = document.getElementById('restablecer-datos');
    if (reset) reset.replaceWith(reset.cloneNode(true));
    pintarMenu();
  }

  // ---------- Página: login.html ----------
  function iniciarLogin() {
    const form = document.getElementById('form-login');
    const aviso = document.getElementById('aviso-login');
    const volver = destinoSeguro(new URLSearchParams(window.location.search).get('volver'));
    const actual = usuarioActual();
    if (actual) {
      Validaciones.aviso(aviso, `Ya iniciaste sesión como ${actual.primerNombre} (${actual.codigo}).`, 'info');
    }
    // Rellenar con una cuenta de prueba desde la tabla de ayuda
    document.querySelectorAll('[data-correo-demo]').forEach(b => {
      b.addEventListener('click', () => {
        form.elements.correo.value = b.dataset.correoDemo;
        form.elements.contrasena.value = 'Demo1234';
        form.elements.correo.focus();
      });
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const V = Validaciones;
      V.limpiar(form);
      let ok = V.marcar(form.elements.correo, V.correo(form.elements.correo.value));
      ok = V.marcar(form.elements.contrasena, V.obligatorio(form.elements.contrasena.value, 'La contraseña')) && ok;
      if (!ok) { V.enfocarPrimerError(form); return; }
      try {
        const tipo = iniciarSesion(form.elements.correo.value, form.elements.contrasena.value);
        window.location.href = tipo === 'admin' ? 'admin.html' : volver;
      } catch (err) {
        V.aviso(aviso, err.message, 'error');
        form.elements.contrasena.value = '';
        form.elements.contrasena.focus();
      }
    });
  }

  // ---------- Página: perfil.html ----------
  function iniciarPerfil() {
    const u = requerirSesion();
    if (!u) return;
    const form = document.getElementById('form-perfil');
    const f = form.elements;
    const aviso = document.getElementById('aviso-perfil');

    f.codigo.value = u.codigo;
    f.primerNombre.value = u.primerNombre;
    f.segundoNombre.value = u.segundoNombre || '';
    f.primerApellido.value = u.primerApellido;
    f.segundoApellido.value = u.segundoApellido || '';
    f.correo.value = u.correo;
    f.telefono.value = u.telefono;
    Ubicacion.enlazar(f.departamento, f.municipio, u.idDepartamento, u.idMunicipio);
    document.getElementById('perfil-registro').textContent =
      new Date(u.fechaRegistro).toLocaleDateString('es-CO', { dateStyle: 'long' });
    document.getElementById('perfil-publicaciones').textContent =
      Almacen.tabla('vehiculos').filter(v => v.codigoUsuario === u.codigo).length;

    form.addEventListener('focusout', e => {
      if (e.target.matches('input, select')) validarCampoSuelto(form, e.target, u.codigo);
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      const V = Validaciones;
      let ok = validarDatosPersonales(form, { conContrasena: false, excepto: u.codigo });
      // Cambio de contraseña (opcional)
      const quiereCambiar = f.nuevaContrasena.value || f.contrasenaActual.value;
      if (quiereCambiar) {
        const errActual = hashContrasena(f.contrasenaActual.value, u.sal) !== u.contrasenaHash
          ? 'La contraseña actual no es correcta.' : '';
        ok = V.marcar(f.contrasenaActual, errActual) && ok;
        ok = V.marcar(f.nuevaContrasena, V.contrasena(f.nuevaContrasena.value)) && ok;
      }
      if (!ok) { V.enfocarPrimerError(form); return; }

      // El código de usuario NO cambia aunque cambie el departamento.
      u.primerNombre = f.primerNombre.value.trim();
      u.segundoNombre = f.segundoNombre.value.trim() || null;
      u.primerApellido = f.primerApellido.value.trim();
      u.segundoApellido = f.segundoApellido.value.trim() || null;
      if (u.correo !== f.correo.value.trim().toLowerCase()) u.correoVerificado = false;
      u.correo = f.correo.value.trim().toLowerCase();
      u.telefono = f.telefono.value.trim();
      u.idDepartamento = Number(f.departamento.value);
      u.idMunicipio = Number(f.municipio.value);
      if (quiereCambiar) {
        u.sal = nuevaSal();
        u.contrasenaHash = hashContrasena(f.nuevaContrasena.value, u.sal);
        f.contrasenaActual.value = '';
        f.nuevaContrasena.value = '';
      }
      u.fechaActualizacion = new Date().toISOString();   // equivale al trigger tocar_fecha()
      try {
        Almacen.guardar();
        V.aviso(aviso, 'Datos actualizados correctamente.', 'exito');
        pintarMenuDeNuevo();
      } catch (err) {
        V.aviso(aviso, err.message, 'error');
      }
      aviso.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    // Eliminar cuenta: borrado lógico (estado «eliminado») y se pausan sus publicaciones
    document.getElementById('eliminar-cuenta').addEventListener('click', () => {
      if (!confirm('¿Seguro que quieres eliminar tu cuenta? Tus publicaciones dejarán de mostrarse.')) return;
      u.estado = 'eliminado';
      u.fechaActualizacion = new Date().toISOString();
      Almacen.tabla('vehiculos')
        .filter(v => v.codigoUsuario === u.codigo && v.estado === 'publicado')
        .forEach(v => { v.estado = 'pausado'; });
      Almacen.guardar();
      cerrarSesion();
    });
  }

  document.addEventListener('DOMContentLoaded', pintarMenu);

  return {
    sha256, hashContrasena, generarCodigoUsuario, registrar, iniciarSesion, cerrarSesion,
    usuarioActual, esAdmin, requerirSesion, nombreCompleto, contarNoLeidos, pintarMenuDeNuevo,
    iniciarRegistro, iniciarLogin, iniciarPerfil
  };
})();
