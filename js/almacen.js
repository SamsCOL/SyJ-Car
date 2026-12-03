/* =====================================================================
 * almacen.js — Lectura y escritura de datos en localStorage
 * ---------------------------------------------------------------------
 * Hace el papel de la base de datos cuando el sitio se abre sin servidor.
 *  - Si localStorage está vacío, copia los datos iniciales de data.js.
 *  - Los catálogos (departamentos, municipios, marcas...) se leen siempre
 *    de DATA porque no cambian.
 *  - Las tablas que cambian (usuarios, vehículos, fotos, mensajes...) se
 *    guardan en localStorage bajo una sola clave.
 *  - Aplica en el navegador las mismas reglas de integridad que el SQL:
 *    borrado en cascada, identificadores autoincrementales, etc.
 * ===================================================================== */
'use strict';

const Almacen = (() => {
  const CLAVE_BD = 'autoclasificados_bd';
  const CLAVE_SECUENCIAS = 'secuencias';          // la usa generarCodigoUsuario (auth.js)
  const VERSION = 2;          // 2: fotos reales y nombre SyJ Car (re-siembra datos viejos)
  const TABLAS = ['usuarios', 'vehiculos', 'fotos', 'conversaciones', 'mensajes', 'favoritos', 'reportes'];

  let bd = null;

  /** Copia profunda sencilla (los datos son JSON puro). */
  const copiar = obj => JSON.parse(JSON.stringify(obj));

  /** Crea la base local a partir de data.js. */
  function sembrar() {
    bd = { version: VERSION };
    TABLAS.forEach(t => { bd[t] = copiar(DATA[t]); });
    localStorage.setItem(CLAVE_SECUENCIAS, JSON.stringify(DATA.secuencias));
    guardar();
  }

  /** Carga la base desde localStorage (o la siembra la primera vez). */
  function cargar() {
    if (bd) return bd;
    try {
      const texto = localStorage.getItem(CLAVE_BD);
      const leido = texto ? JSON.parse(texto) : null;
      if (leido && leido.version === VERSION && TABLAS.every(t => Array.isArray(leido[t]))) {
        bd = leido;
        if (!localStorage.getItem(CLAVE_SECUENCIAS)) {
          localStorage.setItem(CLAVE_SECUENCIAS, JSON.stringify(DATA.secuencias));
        }
      } else {
        sembrar();
      }
    } catch (e) {
      // Datos corruptos: se vuelve a sembrar para que el sitio siga funcionando
      sembrar();
    }
    return bd;
  }

  /** Guarda la base en localStorage. Lanza un error claro si no hay espacio. */
  function guardar() {
    try {
      localStorage.setItem(CLAVE_BD, JSON.stringify(bd));
    } catch (e) {
      throw new Error('No hay espacio suficiente en el navegador para guardar los cambios. ' +
        'Pruebe con menos fotos o fotos más livianas.');
    }
  }

  /** Devuelve el arreglo de una tabla (por referencia: modificarlo y luego llamar guardar()). */
  function tabla(nombre) {
    cargar();
    if (!TABLAS.includes(nombre)) throw new Error('Tabla desconocida: ' + nombre);
    return bd[nombre];
  }

  /** Siguiente identificador (equivale a GENERATED ... AS IDENTITY). */
  function siguienteId(nombre) {
    return tabla(nombre).reduce((max, fila) => Math.max(max, fila.id || 0), 0) + 1;
  }

  /** Elimina un vehículo y todo lo que depende de él (ON DELETE CASCADE). */
  function eliminarVehiculoEnCascada(idVehiculo) {
    cargar();
    const convs = bd.conversaciones.filter(c => c.idVehiculo === idVehiculo).map(c => c.id);
    bd.mensajes = bd.mensajes.filter(m => !convs.includes(m.idConversacion));
    bd.conversaciones = bd.conversaciones.filter(c => c.idVehiculo !== idVehiculo);
    bd.fotos = bd.fotos.filter(f => f.idVehiculo !== idVehiculo);
    bd.favoritos = bd.favoritos.filter(f => f.idVehiculo !== idVehiculo);
    bd.reportes = bd.reportes.filter(r => r.idVehiculo !== idVehiculo);
    bd.vehiculos = bd.vehiculos.filter(v => v.id !== idVehiculo);
    guardar();
  }

  /** Borra todo lo guardado y vuelve a los datos de ejemplo. */
  function reiniciar() {
    localStorage.removeItem(CLAVE_BD);
    localStorage.removeItem(CLAVE_SECUENCIAS);
    localStorage.removeItem('autoclasificados_sesion');
    bd = null;
    cargar();
  }

  // ---------- Consultas de catálogo (equivalen a los JOIN de la vista) ----------
  const departamento = id => DATA.departamentos.find(d => d.id === Number(id)) || null;
  const municipio = id => DATA.municipios.find(m => m.id === Number(id)) || null;
  const categoria = id => DATA.categorias.find(c => c.id === Number(id)) || null;
  const tipo = id => DATA.tipos.find(t => t.id === Number(id)) || null;
  const modelo = id => DATA.modelos.find(m => m.id === Number(id)) || null;
  const marca = id => DATA.marcas.find(m => m.id === Number(id)) || null;
  const usuario = codigo => tabla('usuarios').find(u => u.codigo === codigo) || null;
  const vehiculo = id => tabla('vehiculos').find(v => v.id === Number(id)) || null;

  /** Fotos de un vehículo ordenadas (la principal primero). */
  function fotosDe(idVehiculo) {
    return tabla('fotos')
      .filter(f => f.idVehiculo === Number(idVehiculo))
      .sort((a, b) => (b.esPrincipal - a.esPrincipal) || (a.orden - b.orden));
  }

  return {
    cargar, guardar, tabla, siguienteId, eliminarVehiculoEnCascada, reiniciar,
    departamento, municipio, categoria, tipo, modelo, marca, usuario, vehiculo, fotosDe
  };
})();

// La base se prepara apenas se carga el script.
Almacen.cargar();
