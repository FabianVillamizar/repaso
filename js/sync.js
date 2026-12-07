/* Repaso · sincronización con el Worker de Cloudflare (carpeta Sincronización/).
   Sube los eventos pendientes y baja los que otros dispositivos subieron después del último cursor.
   Sin dirección o sin código configurado, la app funciona igual y guarda todo en este navegador. */
(function () {
  var R = Repaso;
  var temporizador = null, enCurso = false;

  var S = R.sync = {
    estado: 'local',   // local, ok, subiendo, error
    configurado: function () { var a = R.almacen.ajustes(); return !!(a.syncUrl && a.syncCodigo); },
    texto: function () {
      var a = R.almacen.ajustes();
      if (!S.configurado()) return 'Solo en este equipo';
      if (S.estado === 'subiendo') return 'Sincronizando…';
      if (S.estado === 'error') return 'Sin conexión, se guarda aquí';
      if (!a.syncUltima) return 'Sin sincronizar todavía';
      var min = Math.floor((Date.now() - a.syncUltima) / 60000);
      if (min < 1) return 'Sincronizado hace un momento';
      if (min < 60) return 'Sincronizado hace ' + min + ' min';
      var h = Math.floor(min / 60);
      if (h < 24) return 'Sincronizado hace ' + h + ' h';
      return 'Sincronizado hace ' + Math.floor(h / 24) + ' d';
    },
    pronto: function () {
      if (!S.configurado()) return;
      clearTimeout(temporizador);
      temporizador = setTimeout(S.sincronizar, 3000);
    },
    sincronizar: function () {
      if (!S.configurado() || enCurso) return Promise.resolve();
      var a = R.almacen.ajustes();
      var pend = R.almacen.pendientes().map(function (e) { var c = Object.assign({}, e); delete c.pend; return c; });
      enCurso = true; S.estado = 'subiendo'; avisar();
      return fetch(a.syncUrl.replace(/\/$/, '') + '/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo: a.syncCodigo, desde: a.syncCursor || 0, eventos: pend })
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(function (j) {
        R.almacen.marcarSubidos(pend.map(function (e) { return e.id; }));
        var nuevos = R.almacen.unir(j.eventos || []);
        var b = R.almacen.ajustes();
        b.syncCursor = j.cursor || b.syncCursor || 0;
        b.syncUltima = Date.now();
        R.almacen.guardarAjustes(b);
        S.estado = 'ok';
        enCurso = false; avisar(nuevos > 0);
        if (j.mas) setTimeout(S.sincronizar, 200); // quedan eventos por bajar
      }).catch(function (e) {
        console.warn('Sincronización', e);
        S.estado = 'error'; enCurso = false; avisar();
      });
    },
    /* Para el diálogo: prueba una dirección y un código sin guardar nada. */
    probar: function (url, codigo) {
      return fetch(url.replace(/\/$/, '') + '/sync', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo: codigo, desde: 0, eventos: [], soloProbar: true })
      }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
    }
  };

  function avisar(hayNuevos) {
    if (R.vistas && R.vistas.syncCambio) R.vistas.syncCambio(hayNuevos);
  }

  document.addEventListener('visibilitychange', function () { if (!document.hidden) S.sincronizar(); });
  setInterval(function () { S.sincronizar(); avisar(); }, 5 * 60000);
})();
