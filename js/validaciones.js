/* =====================================================================
 * validaciones.js — Reglas de formularios (sección 10.6) y utilidades
 * ---------------------------------------------------------------------
 * Cada validador devuelve '' si el valor es correcto o el mensaje de
 * error que se muestra junto al campo.
 * También incluye el escape de HTML (anti-XSS) que usan todos los módulos.
 * ===================================================================== */
'use strict';

const Validaciones = (() => {
  const RE_NOMBRE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]{2,40}$/;
  const RE_CORREO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  const RE_TELEFONO = /^3[0-9]{9}$/;
  const RE_PLACA_CARRO = /^[A-Z]{3}[0-9]{3}$/;   // ABC123
  const RE_PLACA_MOTO = /^[A-Z]{3}[0-9]{2}[A-Z]$/; // ABC12D
  const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp'];
  const MAX_FOTO_BYTES = 5 * 1024 * 1024;

  /** Escapa texto para pintarlo en HTML sin riesgo de XSS. */
  function escaparHTML(valor) {
    return String(valor ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ---------- Validadores ----------
  function nombre(valor, obligatorio, etiqueta) {
    const v = valor.trim();
    if (!v) return obligatorio ? `${etiqueta} es obligatorio.` : '';
    if (!RE_NOMBRE.test(v)) return `${etiqueta}: solo letras, tildes, ñ, espacios y guion (2 a 40 caracteres).`;
    return '';
  }

  function correo(valor) {
    const v = valor.trim();
    if (!v) return 'El correo es obligatorio.';
    if (v.length > 120 || !RE_CORREO.test(v)) return 'Escriba un correo válido, por ejemplo nombre@dominio.com.';
    return '';
  }

  function telefono(valor) {
    const v = valor.trim();
    if (!v) return 'El teléfono celular es obligatorio.';
    if (!RE_TELEFONO.test(v)) return 'Debe tener 10 dígitos y empezar por 3 (ej. 3105551201).';
    return '';
  }

  function contrasena(valor) {
    if (!valor) return 'La contraseña es obligatoria.';
    if (valor.length < 8) return 'La contraseña debe tener mínimo 8 caracteres.';
    if (!/[A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(valor) || !/[0-9]/.test(valor)) {
      return 'La contraseña debe combinar letras y números.';
    }
    return '';
  }

  function obligatorio(valor, etiqueta) {
    // Concordancia de género: «La marca es obligatoria», «El modelo es obligatorio»
    const final = /^La /.test(etiqueta) ? 'obligatoria' : 'obligatorio';
    return String(valor ?? '').trim() ? '' : `${etiqueta} es ${final}.`;
  }

  function anio(valor) {
    const max = new Date().getFullYear() + 1;
    const n = Number(valor);
    if (valor === '' || !Number.isInteger(n)) return 'Escriba el año del vehículo.';
    if (n < 1950 || n > max) return `El año debe estar entre 1950 y ${max}.`;
    return '';
  }

  function enteroPositivo(valor, etiqueta) {
    const n = Number(valor);
    if (valor === '' || !Number.isInteger(n) || n <= 0) return `${etiqueta} debe ser un número entero mayor que 0.`;
    return '';
  }

  function enteroNoNegativo(valor, etiqueta) {
    const n = Number(valor);
    if (valor === '' || !Number.isInteger(n) || n < 0) return `${etiqueta} debe ser un número entero de 0 en adelante.`;
    return '';
  }

  /** Placa: ABC123 para carros, camionetas y furgones; ABC12D para motos. */
  function placa(valor, esMoto) {
    const v = valor.trim().toUpperCase();
    if (!v) return 'La placa es obligatoria.';
    if (esMoto && !RE_PLACA_MOTO.test(v)) return 'Placa de moto inválida: formato ABC12D.';
    if (!esMoto && !RE_PLACA_CARRO.test(v)) return 'Placa inválida: formato ABC123.';
    return '';
  }

  /** Valida un archivo de imagen individual. */
  function archivoFoto(archivo) {
    if (!TIPOS_FOTO.includes(archivo.type)) return `«${archivo.name}» no es JPG, PNG ni WebP.`;
    if (archivo.size > MAX_FOTO_BYTES) return `«${archivo.name}» pesa más de 5 MB.`;
    return '';
  }

  function cantidadFotos(n) {
    if (n < 1) return 'Agregue al menos 1 foto.';
    if (n > 10) return 'Máximo 10 fotos por vehículo.';
    return '';
  }

  // ---------- Presentación de errores junto a cada campo ----------
  /** Muestra (o limpia si msg es '') el error de un campo. Devuelve true si es válido. */
  function marcar(campo, msg) {
    if (!campo) return !msg;
    const grupo = campo.closest('.campo') || campo.parentElement;
    let error = grupo.querySelector('.error-campo');
    if (!error) {
      error = document.createElement('p');
      error.className = 'error-campo';
      error.id = (campo.id || campo.name) + '-error';
      error.setAttribute('aria-live', 'polite');
      grupo.append(error);
    }
    error.textContent = msg;
    campo.classList.toggle('invalido', !!msg);
    campo.classList.toggle('valido', !msg && campo.value !== '');
    campo.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) campo.setAttribute('aria-describedby', error.id);
    return !msg;
  }

  function limpiar(form) {
    form.querySelectorAll('.error-campo').forEach(e => { e.textContent = ''; });
    form.querySelectorAll('.invalido, .valido').forEach(c => c.classList.remove('invalido', 'valido'));
  }

  /** Enfoca el primer campo con error para que el usuario lo vea. */
  function enfocarPrimerError(form) {
    const c = form.querySelector('.invalido');
    if (c) c.focus();
  }

  /** Mensaje general (éxito o error) en un contenedor con role="status". */
  function aviso(cont, texto, tipo = 'exito') {
    if (!cont) return;
    cont.className = 'aviso aviso-' + tipo;
    cont.textContent = texto;
    cont.hidden = !texto;
  }

  return {
    escaparHTML, nombre, correo, telefono, contrasena, obligatorio, anio,
    enteroPositivo, enteroNoNegativo, placa, archivoFoto, cantidadFotos,
    marcar, limpiar, enfocarPrimerError, aviso
  };
})();
