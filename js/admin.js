/* =====================================================================
 * admin.js — Panel de administración (RF-15, opcional)
 * ---------------------------------------------------------------------
 * Revisa reportes (pendiente → revisado / descartado), suspende o
 * restablece publicaciones (estado «rechazado») y suspende o reactiva
 * usuarios (estado «suspendido»).
 * Acceso: admin@syjcar.co / Demo1234
 * ===================================================================== */
'use strict';

const Admin = (() => {
  const esc = s => Validaciones.escaparHTML(s);

  function iniciarPanel() {
    const main = document.getElementById('panel');
    if (!Auth.esAdmin()) {
      main.innerHTML = `<h1>Administración</h1>
        <p class="vacio">Esta sección es solo para el administrador.</p>
        <p><a class="boton" href="login.html?volver=admin.html">Entrar como administrador</a></p>`;
      return;
    }
    const aviso = document.getElementById('aviso-admin');
    const tReportes = document.getElementById('tabla-reportes');
    const tUsuarios = document.getElementById('tabla-usuarios');
    const filtro = document.getElementById('filtro-reportes');

    function pintar() {
      const estado = filtro.value;
      const reportes = Almacen.tabla('reportes')
        .filter(r => !estado || r.estado === estado)
        .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
      document.getElementById('n-pendientes').textContent =
        Almacen.tabla('reportes').filter(r => r.estado === 'pendiente').length;

      tReportes.innerHTML = reportes.length ? reportes.map(r => {
        const v = Almacen.vehiculo(r.idVehiculo);
        const d = v ? Vehiculos.detalle(v) : null;
        const autor = Almacen.usuario(r.codigoUsuario);
        return `<tr>
          <td>#${r.id}</td>
          <td>${d ? `<a href="vehiculo.html?id=${d.id}">${esc(d.titulo)}</a><br><span class="nota">Vendedor ${esc(d.codigoUsuario)} · ${esc(Vehiculos.ETIQUETA_ESTADO[d.estado])}</span>` : 'Eliminado'}</td>
          <td>${esc(autor ? Auth.nombreCompleto(autor, false) + ' (' + autor.codigo + ')' : r.codigoUsuario)}</td>
          <td>${esc(r.motivo)}</td>
          <td>${esc(new Date(r.fecha).toLocaleDateString('es-CO'))}</td>
          <td><span class="chip chip-${esc(r.estado)}">${esc(r.estado)}</span></td>
          <td class="acciones">
            ${r.estado === 'pendiente' ? `
              <button type="button" class="boton boton-chico" data-rep="revisado" data-id="${r.id}">Marcar revisado</button>
              <button type="button" class="boton boton-chico boton-secundario" data-rep="descartado" data-id="${r.id}">Descartar</button>` : ''}
            ${d && d.estado === 'publicado' ? `<button type="button" class="boton boton-chico boton-peligro" data-veh="rechazado" data-id="${d.id}" data-rid="${r.id}">Suspender publicación</button>` : ''}
            ${d && d.estado === 'rechazado' ? `<button type="button" class="boton boton-chico boton-secundario" data-veh="publicado" data-id="${d.id}">Restablecer publicación</button>` : ''}
          </td>
        </tr>`;
      }).join('') : '<tr><td colspan="7" class="vacio">No hay reportes con ese estado.</td></tr>';

      tUsuarios.innerHTML = Almacen.tabla('usuarios').map(u => {
        const n = Almacen.tabla('vehiculos').filter(v => v.codigoUsuario === u.codigo).length;
        return `<tr>
          <td><strong>${esc(u.codigo)}</strong></td>
          <td>${esc(Auth.nombreCompleto(u))}</td>
          <td>${esc(u.correo)}</td>
          <td>${esc(Ubicacion.texto(u.idMunicipio, u.idDepartamento))}</td>
          <td>${n}</td>
          <td><span class="chip chip-${esc(u.estado)}">${esc(u.estado)}</span></td>
          <td>
            ${u.estado === 'activo' ? `<button type="button" class="boton boton-chico boton-peligro" data-usu="suspendido" data-id="${esc(u.codigo)}">Suspender</button>` : ''}
            ${u.estado === 'suspendido' ? `<button type="button" class="boton boton-chico" data-usu="activo" data-id="${esc(u.codigo)}">Reactivar</button>` : ''}
          </td>
        </tr>`;
      }).join('');
    }

    document.getElementById('panel').addEventListener('click', e => {
      const b = e.target.closest('button[data-rep], button[data-veh], button[data-usu]');
      if (!b) return;
      if (b.dataset.rep) {
        const r = Almacen.tabla('reportes').find(x => x.id === Number(b.dataset.id));
        r.estado = b.dataset.rep;
        Validaciones.aviso(aviso, `Reporte #${r.id} marcado como ${r.estado}.`, 'exito');
      }
      if (b.dataset.veh) {
        const v = Almacen.vehiculo(b.dataset.id);
        if (b.dataset.veh === 'rechazado' && !confirm('¿Suspender esta publicación? Dejará de mostrarse al público.')) return;
        v.estado = b.dataset.veh;
        v.fechaActualizacion = new Date().toISOString();
        if (b.dataset.rid) {
          const r = Almacen.tabla('reportes').find(x => x.id === Number(b.dataset.rid));
          if (r) r.estado = 'revisado';
        }
        Validaciones.aviso(aviso, `Publicación #${v.id} ${v.estado === 'rechazado' ? 'suspendida' : 'restablecida'}.`, 'exito');
      }
      if (b.dataset.usu) {
        const u = Almacen.usuario(b.dataset.id);
        if (b.dataset.usu === 'suspendido' && !confirm(`¿Suspender a ${u.codigo}? No podrá iniciar sesión y sus vehículos se ocultarán.`)) return;
        u.estado = b.dataset.usu;
        u.fechaActualizacion = new Date().toISOString();
        Validaciones.aviso(aviso, `Usuario ${u.codigo} ahora está ${u.estado}.`, 'exito');
      }
      Almacen.guardar();
      pintar();
    });

    filtro.addEventListener('change', pintar);
    pintar();
  }

  return { iniciarPanel };
})();
