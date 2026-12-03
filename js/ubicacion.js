/* =====================================================================
 * ubicacion.js — Listas dependientes departamento → municipio (RF-03)
 * ---------------------------------------------------------------------
 * Al elegir un departamento se cargan solo sus municipios; si no hay
 * departamento elegido, la lista de municipios queda deshabilitada.
 * ===================================================================== */
'use strict';

const Ubicacion = (() => {
  /** Llena el <select> de departamentos (32 departamentos + Bogotá D.C.). */
  function cargarDepartamentos(selDep, textoVacio = 'Seleccione departamento') {
    selDep.innerHTML = '';
    selDep.add(new Option(textoVacio, ''));
    DATA.departamentos.forEach(d => selDep.add(new Option(d.nombre, d.id)));
  }

  /** Llena el <select> de municipios según el departamento elegido. */
  function cargarMunicipios(selDep, selMun, textoVacio = 'Seleccione municipio') {
    const id = Number(selDep.value);
    selMun.innerHTML = '';
    selMun.add(new Option(textoVacio, ''));
    selMun.disabled = !id;
    DATA.municipios
      .filter(m => m.idDepartamento === id)
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
      .forEach(m => selMun.add(new Option(m.nombre, m.id)));
  }

  /** Conecta ambos selects y, opcionalmente, deja valores preseleccionados. */
  function enlazar(selDep, selMun, idDep = '', idMun = '', textos = {}) {
    cargarDepartamentos(selDep, textos.dep);
    selDep.value = idDep ? String(idDep) : '';
    cargarMunicipios(selDep, selMun, textos.mun);
    selMun.value = idMun ? String(idMun) : '';
    selDep.addEventListener('change', () => {
      cargarMunicipios(selDep, selMun, textos.mun);
      selMun.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  /** Regla de integridad: el municipio debe pertenecer al departamento. */
  function municipioPerteneceA(idMunicipio, idDepartamento) {
    const m = DATA.municipios.find(x => x.id === Number(idMunicipio));
    return !!m && m.idDepartamento === Number(idDepartamento);
  }

  /** Texto «Municipio, Departamento». */
  function texto(idMunicipio, idDepartamento) {
    const m = Almacen.municipio(idMunicipio);
    const d = Almacen.departamento(idDepartamento);
    if (!m || !d) return '';
    return m.nombre === d.nombre ? m.nombre : `${m.nombre}, ${d.nombre}`;
  }

  return { cargarDepartamentos, cargarMunicipios, enlazar, municipioPerteneceA, texto };
})();
