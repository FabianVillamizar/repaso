/* Repaso · vistas. Enrutador por hash, las 8 pantallas y los atajos de teclado. */
(function () {
  var R = Repaso, M = R.motor;
  var app = document.getElementById('app');

  /* ── utilidades ── */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function negrita(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
  function plano(s) { return String(s).replace(/\*\*/g, ''); }
  function pct(x) { return Math.round(x * 100) + ' %'; }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function mayus(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function barajar(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function fechaLarga(t) {
    var d = new Date(t);
    var dia = d.toLocaleDateString('es-CO', { weekday: 'long' });
    var mes = d.toLocaleDateString('es-CO', { month: 'long' });
    return mayus(dia) + ' ' + d.getDate() + ' de ' + mes;
  }
  function fechaCorta(t) { var d = new Date(t); return d.getDate() + ' de ' + d.toLocaleDateString('es-CO', { month: 'long' }); }
  function plural(n, a, b) { return n + ' ' + (n === 1 ? a : b); }

  var I = {
    check: function (w, c) { return '<svg aria-hidden="true" width="' + w + '" height="' + w + '" viewBox="0 0 24 24" fill="none" stroke="' + (c || 'currentColor') + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'; },
    x: function (w, c, sw) { return '<svg aria-hidden="true" width="' + w + '" height="' + w + '" viewBox="0 0 24 24" fill="none" stroke="' + (c || 'currentColor') + '" stroke-width="' + (sw || 3) + '" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>'; },
    candado: function (w) { return '<svg aria-hidden="true" width="' + w + '" height="' + w + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'; },
    flecha: function (w) { return '<svg aria-hidden="true" width="' + w + '" height="' + w + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>'; },
    play: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    pausa: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    globo: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>',
    nota: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>',
    ciclo: function (w) { return '<svg aria-hidden="true" width="' + w + '" height="' + w + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>'; },
    atras: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    micro: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>'
  };
  function aro(frac, color, w) {
    w = w || 14; var r = w * 5.5 / 14, cx = w / 2, cir = 2 * Math.PI * r;
    return '<svg aria-hidden="true" width="' + w + '" height="' + w + '" viewBox="0 0 ' + w + ' ' + w + '"><circle cx="' + cx + '" cy="' + cx + '" r="' + r + '" fill="none" stroke="#D9D1C2" stroke-width="2.5"/>' +
      (frac > 0 ? '<circle cx="' + cx + '" cy="' + cx + '" r="' + r + '" fill="none" stroke="' + (color || '#1F5C66') + '" stroke-width="2.5" stroke-dasharray="' + (cir * Math.min(frac, 1)).toFixed(1) + ' ' + cir.toFixed(1) + '" transform="rotate(-90 ' + cx + ' ' + cx + ')"/>' : '') + '</svg>';
  }
  function anillo(frac, tam, grosor, vacio) {
    var r = tam / 2 - grosor / 2 - 2, c = 2 * Math.PI * r, mid = tam / 2;
    if (vacio) return '<div class="anillo" style="width:' + tam + 'px;height:' + tam + 'px"><svg role="img" aria-label="Sin tarjetas" width="' + tam + '" height="' + tam + '"><circle cx="' + mid + '" cy="' + mid + '" r="' + r + '" fill="none" stroke="#D9D1C2" stroke-width="2" stroke-dasharray="3 5"/></svg><span style="font-size:13px;font-weight:400;color:#5E625C">0</span></div>';
    return '<div class="anillo" style="width:' + tam + 'px;height:' + tam + 'px"><svg role="img" aria-label="Dominio ' + pct(frac) + '" width="' + tam + '" height="' + tam + '"><circle cx="' + mid + '" cy="' + mid + '" r="' + r + '" fill="none" stroke="#E4DDD0" stroke-width="' + grosor + '"/>' +
      (frac > 0.004 ? '<circle cx="' + mid + '" cy="' + mid + '" r="' + r + '" fill="none" stroke="#1F5C66" stroke-width="' + grosor + '" stroke-linecap="round" stroke-dasharray="' + (c * frac).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 ' + mid + ' ' + mid + ')"/>' : '') +
      '</svg><span style="font-size:' + (tam > 60 ? 16 : 13) + 'px">' + pct(frac) + '</span></div>';
  }
  var NOMBRE_ESTADO = { porAbrir: 'Por abrir', listo: 'Listo para aprender', aprendiendo: 'Aprendiendo', dominado: 'Dominado', oxidandose: 'Oxidándose · repásalo' };

  function cabecera(activo) {
    var ult = (R.almacen.ajustes().ultimoMazo) || (R.mazos[0] && R.mazos[0].id);
    return '<header class="cab"><div class="cab-in"><div class="cab-izq"><a class="logo" href="#/">Repaso</a><nav class="nav" aria-label="Principal">' +
      '<a href="#/" class="' + (activo === 'inicio' ? 'activo' : '') + '"' + (activo === 'inicio' ? ' aria-current="page"' : '') + '>Inicio</a>' +
      '<a href="#/mazo/' + ult + '" class="' + (activo === 'mazos' ? 'activo' : '') + '"' + (activo === 'mazos' ? ' aria-current="page"' : '') + '>Mazos</a></nav></div>' +
      '<button type="button" class="sync" id="btn-sync" title="Ajustes y sincronización">' + (R.sync.estado === 'ok' ? I.check(14, '#1F5C66') : '') + '<span id="txt-sync">' + esc(R.sync.texto()) + '</span></button></div></header>';
  }

  /* ── estado de la pantalla ── */
  var vista = null;      // nombre de la vista actual
  var teclas = null;     // manejador de teclado de la vista
  var ses = null;        // sesión en curso

  function pintar(html, nombre, fnTeclas, titulo) {
    app.innerHTML = html;
    vista = nombre; teclas = fnTeclas || null;
    document.title = titulo ? titulo + ' · Repaso' : 'Repaso';
    var b = document.getElementById('btn-sync');
    if (b) b.onclick = dialogoSync;
  }

  /* ════════ 1. Inicio ════════ */
  function vistaInicio() {
    var a = R.almacen.ajustes();
    var res = R.mazos.map(function (m) { return M.resumen(m); });
    var venc = res.reduce(function (x, r) { return x + r.vencidas; }, 0);
    var nuevas = res.reduce(function (x, r) { return x + r.nuevas; }, 0);
    var min = res.reduce(function (x, r) { return x + r.minutos; }, 0);
    var hayAlgo = venc + nuevas > 0;
    var conTarjetas = res.filter(function (r) { return r.mazo.tarjetas.length; });

    var filas = res.map(function (r) {
      var m = r.mazo;
      if (!m.tarjetas.length) {
        return '<div class="caja fila-mazo">' + anillo(0, 56, 5, true) +
          '<div class="info"><span class="nombre">' + esc(m.nombre) + '</span><span class="nota">Todavía no tiene tarjetas. Cuando agregues las primeras, aquí aparece su mapa.</span></div>' +
          '<button type="button" class="btn-suave" data-agregar="' + m.id + '">Agregar tarjetas</button></div>';
      }
      var sig = r.siguiente ? ' · siguiente: ' + esc(r.siguiente.tema.nombre) : '';
      var pend = (r.vencidas + r.nuevas) ? plural(r.vencidas, 'repaso', 'repasos') + ' · ' + plural(r.nuevas, 'nueva', 'nuevas') : 'Al día por hoy';
      return '<div class="caja fila-mazo">' + anillo(r.dominio, 56, 5) +
        '<div class="info"><a class="nombre" href="#/mazo/' + m.id + '">' + esc(m.nombre) + '</a><span class="nota">' + m.temas.length + ' temas · ' + plural(r.dominados, 'dominado', 'dominados') + sig + '</span></div>' +
        '<div class="acc"><span>' + pend + '</span>' +
        ((r.vencidas + r.nuevas) ? '<button type="button" class="btn-borde" data-continuar="' + m.id + '">Continuar</button>' : '<a class="btn-borde" href="#/mazo/' + m.id + '">Ver mapa</a>') + '</div></div>';
    }).join('');

    var html = cabecera('inicio') + '<main class="pagina">' +
      '<div class="saludo"><div style="display:flex;flex-direction:column;gap:6px"><p class="suave" style="font-size:14px">' + (a.nombre ? 'Hola, ' + esc(a.nombre) : 'Hoy') + '</p><h1>' + fechaLarga(Date.now()) + '</h1></div>' +
      '<div class="saludo-der">' +
      (hayAlgo
        ? '<div class="resumen-hoy"><span><strong>' + plural(venc + nuevas, 'tarjeta', 'tarjetas') + '</strong> en ' + (conTarjetas.length === 1 ? '1 mazo' : 'los ' + conTarjetas.length + ' mazos') + '</span><span>' + plural(venc, 'repaso', 'repasos') + ' · ' + plural(nuevas, 'nueva', 'nuevas') + ' · ~' + Math.max(1, min) + ' min</span></div><button type="button" class="btn grande on" id="estudiar-todo">Estudiar todo <kbd>Enter</kbd></button>'
        : '<div class="resumen-hoy"><span><strong>Todo al día</strong></span><span>No hay repasos pendientes ahora.</span></div><button type="button" class="btn-sec" id="diez-mas">Aprender 10 más <kbd>Enter</kbd></button>') +
      '</div></div>' +
      '<div class="columnas"><section class="col-mazos" aria-labelledby="h-mazos"><h2 class="rotulo" id="h-mazos">Mazos</h2>' + filas + '</section>' +
      '<section class="col-const" aria-labelledby="h-const"><h2 class="rotulo" id="h-const">Constancia</h2><div class="caja constancia">' + constancia() + '</div></section></div></main>';

    pintar(html, 'inicio', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); if (hayAlgo) iniciarSesion({}); else { M.darMas(); iniciarSesion({}); } }
    });
    var b = document.getElementById('estudiar-todo'); if (b) b.onclick = function () { iniciarSesion({}); };
    var d = document.getElementById('diez-mas'); if (d) d.onclick = function () { M.darMas(); iniciarSesion({}); };
    app.querySelectorAll('[data-continuar]').forEach(function (x) { x.onclick = function () { iniciarSesion({ mazo: x.dataset.continuar }); }; });
    app.querySelectorAll('[data-agregar]').forEach(function (x) { x.onclick = function () { dialogoAgregar(x.dataset.agregar); }; });
  }

  function constancia() {
    var act = M.actividad();
    var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    var mesKey = M.hoy().slice(0, 7);
    var diasMes = Object.keys(act).filter(function (k) { return k.slice(0, 7) === mesKey; }).length;
    var lunes = new Date(hoy); lunes.setDate(hoy.getDate() - ((hoy.getDay() + 6) % 7));
    var msSemana = 0;
    for (var i = 0; i < 7; i++) { var dd = new Date(lunes); dd.setDate(lunes.getDate() + i); var k = M.diaDe(dd); if (act[k]) msSemana += act[k].ms; }
    var minSem = Math.round(msSemana / 60000);
    var tSem = minSem >= 60 ? Math.floor(minSem / 60) + ' h ' + (minSem % 60) + ' min' : minSem + ' min';

    // 20 semanas, columnas de lunes a domingo
    var inicio = new Date(lunes); inicio.setDate(lunes.getDate() - 19 * 7);
    var cols = '<div class="heat-col dias" aria-hidden="true"><div>lun</div><div></div><div>mié</div><div></div><div>vie</div><div></div><div>dom</div></div>';
    var mesPrev = -1;
    for (var w = 0; w < 20; w++) {
      var col = '';
      var d0 = new Date(inicio); d0.setDate(inicio.getDate() + w * 7);
      var etiqueta = d0.getMonth() !== mesPrev && (w > 0 || d0.getDate() <= 7) ? d0.toLocaleDateString('es-CO', { month: 'short' }).replace('.', '') : '';
      if (etiqueta || w === 0) mesPrev = d0.getMonth();
      for (var j = 0; j < 7; j++) {
        var d = new Date(d0); d.setDate(d0.getDate() + j);
        var key = M.diaDe(d), n = act[key] ? act[key].n : 0;
        var cls = d > hoy ? 'fut' : n >= 50 ? 'n4' : n >= 25 ? 'n3' : n >= 10 ? 'n2' : n > 0 ? 'n1' : '';
        col += '<div class="hc ' + cls + '" title="' + fechaCorta(d) + (n ? ': ' + plural(n, 'repaso', 'repasos') : '') + '"></div>';
      }
      cols += '<div class="heat-col"><div class="heat-mes">' + etiqueta + '</div>' + col + '</div>';
    }
    return '<div class="cifras"><div class="cifra"><b>' + plural(diasMes, 'día', 'días') + '</b><span>estudiados este mes</span></div><div class="cifra"><b>' + tSem + '</b><span>esta semana</span></div></div>' +
      '<div class="heat" role="img" aria-label="Días estudiados en las últimas 20 semanas. ' + plural(diasMes, 'día', 'días') + ' este mes."><div class="heat-cols">' + cols + '</div>' +
      '<div class="heat-ley"><span style="margin-right:4px">Menos</span><div class="hc"></div><div class="hc n1"></div><div class="hc n2"></div><div class="hc n3"></div><div class="hc n4"></div><span style="margin-left:4px">Más</span></div></div>';
  }

  /* ════════ 2. Mapa del mazo  ·  3. Detalle de tema ════════ */
  function contenidoNodo(x) {
    var e = x.estado;
    if (e === 'dominado') return '<span class="e">' + I.check(13) + '<span>Dominado</span></span>';
    if (e === 'oxidandose') return '<span class="e"><span class="chip-ox">' + I.ciclo(11) + 'Repásalo</span><span>recuerdo ' + pct(x.recuerdo) + '</span></span>';
    if (e === 'listo') return '<span class="e">' + I.flecha(13) + '<span>Listo para aprender</span></span>';
    if (e === 'porAbrir') {
      var falta = x.pide.filter(function (p) { return !p.firme; }).map(function (p) { return p.tema.c || p.tema.nombre.toLowerCase(); });
      return '<span class="e">' + I.candado(12) + '<span>Pide ' + esc(falta.join(' y ')) + '</span></span>';
    }
    var faltanVer = x.total - x.vistas;
    var txt = faltanVer ? 'Faltan ' + faltanVer + ' por ver' : 'Faltan ' + x.sinDominar + ' para dominarlo';
    var frac = faltanVer ? x.vistas / x.total : x.dominio;
    return '<span class="e">' + aro(frac) + '<span>' + txt + '</span></span>';
  }
  function etiquetaNodo(x) { return x.tema.nombre + ', ' + NOMBRE_ESTADO[x.estado].toLowerCase(); }

  function vistaMapa(mazoId, temaId) {
    var m = M.mazo(mazoId);
    if (!m) { location.hash = '#/'; return; }
    var a = R.almacen.ajustes(); if (a.ultimoMazo !== mazoId) { a.ultimoMazo = mazoId; R.almacen.guardarAjustes(a); }
    var r = M.resumen(m);
    var d = M.calcular();
    var hayAlgo = r.vencidas + r.nuevas > 0;

    var cuerpo;
    if (!m.tarjetas.length) {
      cuerpo = '<div class="caja" style="padding:32px;max-width:640px"><p style="font-size:16px;line-height:1.6">Este mazo todavía no tiene tarjetas. Se escriben en <code>mazos/' + esc(m.id) + '.js</code> con el mismo formato del mazo SENA, y el mapa aparece solo.</p></div>';
    } else {
      cuerpo = '<div class="columnas"><section class="caja camino-caja" aria-label="' + (m.mapa === 'grupos' ? 'Temas por grupo' : 'Camino de temas') + '">' + (m.mapa === 'grupos' ? grupos(m, d) : camino(m, d) + listaTemas(m, d)) + '</section>' + ladoMapa(m, r) + '</div>';
    }
    var html = cabecera('mazos') + '<main class="pagina mapa-pag">' +
      '<div class="mapa-cab">' + (m.tarjetas.length ? anillo(r.dominio, 72, 6) : anillo(0, 72, 6, true)) + '<div class="txt"><a class="migas" href="#/">Inicio / Mazos</a><h1>' + esc(m.nombre) + '</h1>' +
      '<p class="suave" style="font-size:14px">Dominio ' + pct(r.dominio) + ' · ' + m.temas.length + ' temas · Hoy: ' + plural(r.vencidas, 'repaso', 'repasos') + ' y ' + plural(r.nuevas, 'nueva', 'nuevas') + '</p></div></div>' +
      cuerpo + (m.tarjetas.some(function (c) { return c.tipo; }) ? '<footer class="pie-mazo"><span class="suave">Repaso · uso personal</span><a href="#/creditos">Créditos de imágenes y grabaciones</a></footer>' : '') + '</main>' +
      (m.tarjetas.length ? '<div class="barra-fija"><div><span class="suave" style="font-size:14px">' +
        (hayAlgo ? plural(r.vencidas, 'repaso', 'repasos') + ' · ' + plural(r.nuevas, 'nueva', 'nuevas') + ' · ~' + Math.max(1, r.minutos) + ' min' : 'Todo al día por hoy') + '</span>' +
        (hayAlgo ? '<button type="button" class="btn on" id="continuar">Continuar <kbd>Enter</kbd></button>' : '<button type="button" class="btn-sec" id="diez-mas">Seguir con 10 más <kbd>Enter</kbd></button>') + '</div></div>' : '') +
      (temaId ? panelTema(m, d, temaId) : '');

    pintar(html, 'mapa', function (e) {
      if (temaId) {
        if (e.key === 'Escape') { e.preventDefault(); location.hash = '#/mazo/' + mazoId; }
        else if ((e.key === 't' || e.key === 'T') && document.getElementById('estudiar-tema')) { e.preventDefault(); document.getElementById('estudiar-tema').click(); }
        else if ((e.key === 'a' || e.key === 'A') && document.getElementById('abrir-tema')) { e.preventDefault(); document.getElementById('abrir-tema').click(); }
        return;
      }
      if (e.key === 'Enter' && !(e.target && e.target.closest && e.target.closest('a,button'))) {
        e.preventDefault(); if (hayAlgo) iniciarSesion({ mazo: mazoId }); else { M.darMas(mazoId); iniciarSesion({ mazo: mazoId }); }
      }
      if (e.key === 'Escape') location.hash = '#/';
    }, m.corto || m.nombre);
    var c = document.getElementById('continuar'); if (c) c.onclick = function () { iniciarSesion({ mazo: mazoId }); };
    var dm = document.getElementById('diez-mas'); if (dm) dm.onclick = function () { M.darMas(mazoId); iniciarSesion({ mazo: mazoId }); };
    if (temaId) {
      var cerrar = function () { location.hash = '#/mazo/' + mazoId; };
      app.querySelector('.velo').onclick = cerrar;
      document.getElementById('cerrar-panel').onclick = cerrar;
      var et = document.getElementById('estudiar-tema'); if (et) et.onclick = function () { iniciarSesion({ mazo: mazoId, tema: temaId }); };
      var at = document.getElementById('abrir-tema'); if (at) at.onclick = function () { M.abrirTema(mazoId + ':' + temaId); vistaMapa(mazoId, temaId); };
      var h = document.getElementById('tema-titulo'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
    }
  }

  function posiciones(m) {
    var niv = M.niveles(m), porNivel = {}, maxN = 0;
    m.temas.forEach(function (t) { (porNivel[niv[t.id]] = porNivel[niv[t.id]] || []).push(t); maxN = Math.max(maxN, niv[t.id]); });
    var maxK = Math.max.apply(null, Object.keys(porNivel).map(function (k) { return porNivel[k].length; }));
    var W = Math.max(760, maxK * 256 + 24), pos = {};
    for (var L = 1; L <= maxN; L++) {
      var fila = porNivel[L] || [];
      fila.forEach(function (t) { t._px = t.pide.length ? t.pide.reduce(function (a, p) { return a + (pos[p] ? pos[p].x : W / 2); }, 0) / t.pide.length : W / 2; });
      fila.sort(function (a, b) { return (a._px - b._px) || (a.orden - b.orden); });
      var k = fila.length, paso = k > 1 ? Math.min(380, (W - 236 - 24) / (k - 1)) : 0, x0 = W / 2 - paso * (k - 1) / 2;
      // un tema solo en su fila queda debajo de lo que pide, para que la rama se lea recta
      if (k === 1) x0 = Math.min(Math.max(fila[0]._px, 118 + 12), W - 118 - 12);
      fila.forEach(function (t, i) { pos[t.id] = { x: x0 + paso * i, y: 8 + (L - 1) * 108, nivel: L }; });
    }
    return { pos: pos, W: W, H: 8 + maxN * 108 - 20, niv: niv };
  }

  function camino(m, d) {
    var P = posiciones(m), pos = P.pos;
    var grises = '', acentos = '';
    m.temas.forEach(function (t) {
      var c = pos[t.id], x = d.temas[m.id + ':' + t.id];
      t.pide.forEach(function (pid) {
        var p = pos[pid]; if (!p) return;
        var y0 = p.y + 80, y1 = c.y - 1;
        var mid = (c.nivel - p.nivel === 1) ? y0 + 14 : y1 - 14;
        var path = Math.abs(p.x - c.x) < 1 ? 'M' + p.x + ' ' + y0 + 'V' + y1 : 'M' + p.x + ' ' + y0 + 'V' + mid + 'H' + c.x + 'V' + y1;
        if (x.estado === 'listo') acentos += '<path d="' + path + '" stroke="#1F5C66" stroke-width="2.5" marker-end="url(#pa)"/>';
        else grises += '<path d="' + path + '"/>';
      });
    });
    var svg = '<svg aria-hidden="true" width="' + P.W + '" height="' + P.H + '" viewBox="0 0 ' + P.W + ' ' + P.H + '" fill="none" stroke-width="1.5"><defs>' +
      '<marker id="pg" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L8 4L0 8z" fill="#B9AE9B"/></marker>' +
      '<marker id="pa" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L8 4L0 8z" fill="#1F5C66"/></marker></defs>' +
      '<g stroke="#B9AE9B" marker-end="url(#pg)">' + grises + '</g>' + acentos + '</svg>';
    var orden = m.temas.slice().sort(function (a, b) { return (P.niv[a.id] - P.niv[b.id]) || (pos[a.id].x - pos[b.id].x); });
    var nodos = orden.map(function (t) {
      var x = d.temas[m.id + ':' + t.id], p = pos[t.id];
      return '<a class="nodo ' + x.estado + '" href="#/mazo/' + m.id + '/tema/' + t.id + '" style="left:' + (p.x - 118) + 'px;top:' + p.y + 'px" aria-label="' + esc(etiquetaNodo(x)) + '"><span class="t">' + esc(t.nombre) + '</span>' + contenidoNodo(x) + '</a>';
    }).join('');
    return '<div class="camino" style="width:' + P.W + 'px;height:' + P.H + 'px">' + svg + nodos + '</div>';
  }

  /* Mazos sin camino: los temas van en grupos, todos abiertos, en el orden de la fuente. */
  function grupos(m, d) {
    var gs = [], por = {};
    m.temas.forEach(function (t) { var g = t.grupo || 'Temas'; if (!por[g]) { por[g] = []; gs.push(g); } por[g].push(t); });
    return '<div class="grupos">' + gs.map(function (g) {
      return '<div class="grupo"><h2 class="rotulo">' + esc(g) + '</h2><div class="grupo-nodos">' + por[g].map(function (t) {
        var x = d.temas[m.id + ':' + t.id];
        return '<a class="nodo ' + x.estado + '" href="#/mazo/' + m.id + '/tema/' + t.id + '" aria-label="' + esc(etiquetaNodo(x)) + '"><span class="t">' + esc(t.nombre) + '</span>' + (g === 'Países y banderas' ? barritas(m, d, t) : '') + contenidoNodo(x) + '</a>';
      }).join('') + '</div></div>';
    }).join('') + '</div>';
  }

  /* En el celular el camino se vuelve una lista en el mismo orden. */
  /* En los temas de países, cuánto va de ubicar, capital y bandera. */
  function barritas(m, d, t) {
    var tipos = [['Ubicar', ['mapa']], ['Capital', ['texto']], ['Bandera', ['bandera', 'bandera-opciones']]];
    return '<span class="barritas">' + tipos.map(function (x) {
      var cs = m.tarjetas.filter(function (c) { return c.tema === t.id && x[1].indexOf(c.tipo) >= 0; });
      var bien = cs.filter(function (c) { var s = d.tarjetas[c.clave]; return s.card && s.ultG >= 3; }).length;
      return '<span class="barrita"><span>' + x[0] + '</span><i><b style="width:' + (cs.length ? Math.round(100 * bien / cs.length) : 0) + '%"></b></i></span>';
    }).join('') + '</span>';
  }
  function listaTemas(m, d) {
    var niv = M.niveles(m);
    return '<div class="lista-temas">' + m.temas.slice().sort(function (a, b) { return (niv[a.id] - niv[b.id]) || (a.orden - b.orden); }).map(function (t) {
      var x = d.temas[m.id + ':' + t.id];
      return '<a class="nodo ' + x.estado + '" href="#/mazo/' + m.id + '/tema/' + t.id + '" aria-label="' + esc(etiquetaNodo(x)) + '"><span class="t">' + esc(t.nombre) + '</span>' + contenidoNodo(x) + '</a>';
    }).join('') + '</div>';
  }

  function ladoMapa(m, r) {
    var s = r.siguiente, sig;
    if (s) {
      var desc = s.estado === 'listo' ? (m.mapa === 'grupos' ? 'Sigue el orden del libro. Arranca con Continuar o escoge otro tema del mapa.' : s.pide.length ? 'Ya tienes la base. Lo aprendes después de los repasos de hoy.' : 'Es el punto de partida del mazo. Arranca con Continuar.') : 'Llevas ' + s.vistas + ' de ' + s.total + ' tarjetas vistas. Sigue con Continuar.';
      sig = '<div class="sig-paso"><span class="r">Siguiente paso</span><span class="n">' + esc(s.tema.nombre) + '</span><span class="d">' + desc + '</span><a href="#/mazo/' + m.id + '/tema/' + s.tema.id + '" style="align-self:flex-start;font-size:14px;font-weight:600">Ver el tema</a></div>';
    } else {
      sig = '<div class="sig-paso"><span class="r">Siguiente paso</span><span class="d">' + (r.dominados === m.temas.length ? 'Dominaste todos los temas. Solo quedan los repasos.' : 'Lo que sigue se abre cuando te salga bien el 80 % del tema anterior.') + '</span></div>';
    }
    var ox = r.oxidandose.length ? '<div class="caja leyenda"><span class="rotulo" style="margin:0">Conviene repasar</span>' + r.oxidandose.map(function (x) {
      return '<a href="#/mazo/' + m.id + '/tema/' + x.tema.id + '" style="font-size:14px">' + esc(x.tema.nombre) + ' · ' + pct(x.recuerdo) + '</a>';
    }).join('') + '</div>' : '';
    return '<aside class="lado">' + sig + ox + '<div class="caja leyenda"><span class="rotulo" style="margin:0;font-size:12px">Leyenda</span>' +
      (m.mapa === 'grupos' ? '' : '<div class="ley"><i style="background:#EFEAE0;border:1px dashed #C9BFAD">' + I.candado(10) + '</i>Por abrir · se puede abrir con aviso</div>') +
      '<div class="ley"><i style="background:#FFFDF8;border:2px solid #1F5C66;box-shadow:0 0 0 3px rgba(31,92,102,.13)"></i>Listo para aprender</div>' +
      '<div class="ley"><i style="background:#FFFDF8;border:1px solid #D9D1C2">' + aro(0.66, null, 12) + '</i>Aprendiendo</div>' +
      '<div class="ley"><i style="background:#1F5C66"></i>Dominado · aguanta 21 días o más</div>' +
      '<div class="ley"><i style="border:2px solid #C98A2B;background:repeating-linear-gradient(135deg,rgba(214,150,60,.34) 0 3px,transparent 3px 7px),#1F5C66"></i>Oxidándose · repásalo</div>' +
      '</div></aside>';
  }

  function firmeza(s) {
    if (!s.card) return { n: 0, t: 'Sin ver' };
    if (s.S >= M.UMBRAL_DOMINIO && s.R >= 0.9) return { n: 3, t: 'Firme' };
    if (s.S >= 3 && s.R >= 0.8) return { n: 2, t: 'Media' };
    return { n: 1, t: 'Floja' };
  }

  function panelTema(m, d, temaId) {
    var x = d.temas[m.id + ':' + temaId];
    if (!x) return '';
    var t = x.tema, caja = '';
    if (x.estado === 'oxidandose') {
      caja = '<div class="aviso-ox"><span>' + (x.firmeDesde ? 'Lo tenías firme desde el ' + fechaCorta(x.firmeDesde) + '. ' : '') + 'Probabilidad de recordarlo hoy: <strong>' + pct(x.recuerdo) + '</strong></span><div class="pista" role="img" aria-label="' + pct(x.recuerdo) + '"><div style="width:' + Math.round(x.recuerdo * 100) + '%"></div></div></div>';
    } else if (x.estado === 'porAbrir') {
      var falta = x.pide.filter(function (p) { return !p.firme; }).map(function (p) { return p.tema.nombre; });
      caja = '<div class="aviso-bloq">Todavía no te sale bien ' + esc(falta.join(' ni ')) + '. Puedes abrirlo igual, pero rinde más cuando lo previo ya te sale bien.</div>';
    } else if (x.estado === 'dominado') {
      caja = '<div class="aviso-bloq" style="border-style:solid;border-color:#E4DDD0;background:#FBF9F4">Todas sus tarjetas aguantan 21 días o más. Recuerdo promedio hoy: <strong>' + pct(x.recuerdo) + '</strong>.</div>';
    }
    function mini(y) { return '<a class="mini-tema ' + (y.firme ? 'firme' : 'flojo') + '" href="#/mazo/' + m.id + '/tema/' + y.tema.id + '">' + esc(y.tema.nombre) + '</a>'; }
    var pide = x.pide.length ? x.pide.map(mini).join('') : '<span class="suave" style="font-size:13px">Nada, es el punto de partida</span>';
    var abre = x.abre.length ? x.abre.map(mini).join('') : '<span class="suave" style="font-size:13px">Es el final del camino</span>';
    var filas = x.tarjetas.map(function (s) {
      var fz = firmeza(s);
      return '<div class="fila-tarjeta"><span class="q" title="' + esc(s.def.p) + '">' + esc(s.def.p) + '</span><span class="firmeza"><span class="b" aria-hidden="true"><i class="' + (fz.n >= 1 ? 'si' : '') + '"></i><i class="' + (fz.n >= 2 ? 'si' : '') + '"></i><i class="' + (fz.n >= 3 ? 'si' : '') + '"></i></span><span>' + fz.t + '</span></span></div>';
    }).join('');
    var pie = x.estado === 'porAbrir'
      ? '<button type="button" class="btn on" id="abrir-tema" style="justify-content:center">Abrir de todos modos <kbd>A</kbd></button>'
      : '<button type="button" class="btn on" id="estudiar-tema" style="justify-content:center">Estudiar solo este tema <kbd>T</kbd></button>';
    return '<div class="velo"></div><aside class="panel" role="dialog" aria-modal="true" aria-labelledby="tema-titulo"><div class="panel-cuerpo">' +
      '<div style="display:flex;align-items:center;justify-content:space-between"><span class="suave" style="font-size:13px">' + esc(m.corto || m.nombre) + ' · tema ' + (t.orden + 1) + ' de ' + m.temas.length + '</span><button type="button" class="cerrar" id="cerrar-panel" aria-label="Cerrar"><kbd>Esc</kbd>' + I.x(14, null, 2.4) + '</button></div>' +
      '<div style="display:flex;flex-direction:column;gap:10px"><h2 id="tema-titulo">' + esc(t.nombre) + '</h2><span class="chip-estado ' + x.estado + '">' + (x.estado === 'oxidandose' ? I.ciclo(12) : x.estado === 'porAbrir' ? I.candado(12) : '') + NOMBRE_ESTADO[x.estado] + '</span><p style="font-size:15px;line-height:1.5;color:#3B3F3A">' + esc(t.desc) + '</p></div>' +
      caja + (m.mapa === 'grupos' ? (t.grupo ? '<p class="suave" style="font-size:13px">' + esc(t.grupo) + (t.fuente ? ' · ' + esc(t.fuente) : '') + '</p>' : '') : '<div class="pide-abre"><div><span class="rotulo" style="font-size:12px;margin:0">Pide</span>' + pide + '</div><div><span class="rotulo" style="font-size:12px;margin:0">Abre</span>' + abre + '</div></div>') +
      '<div style="display:flex;flex-direction:column;gap:4px"><div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px"><span class="rotulo" style="font-size:12px;margin:0">Tarjetas · ' + x.total + '</span><span class="suave" style="font-size:12px">Qué tan firme está</span></div>' + filas + '</div>' +
      '</div><div class="panel-pie">' + pie + '</div></aside>';
  }

  /* ════════ Sesión: 4 opción múltiple · 5 escribir · 6 reverso · 7 explícalo ════════ */
  function fotoTemas() {
    var d = M.calcular(), f = {};
    Object.keys(d.temas).forEach(function (k) { var x = d.temas[k]; f[k] = { estado: x.estado, vistas: x.vistas, total: x.total }; });
    return f;
  }

  function iniciarSesion(op) {
    var cola = M.armarSesion(op);
    if (op.tema && !cola.length) {
      // tema al día: repaso libre de sus tarjetas, de la más floja a la más firme
      var d = M.calcular();
      cola = M.mazo(op.mazo).tarjetas.filter(function (c) { return c.tema === op.tema; }).map(function (c) { return c.clave; })
        .sort(function (a, b) { return d.tarjetas[a].R - d.tarjetas[b].R; });
    }
    if (!cola.length) { avisoVacio(op); return; }
    ses = { op: op, cola: cola, i: 0, inicio: Date.now(), antes: fotoTemas(), primera: {}, otraVez: {}, hechas: 0 };
    prepararTarjeta();
    if (location.hash === '#/sesion') vistaSesion(); else location.hash = '#/sesion';
  }

  function avisoVacio(op) {
    var m = op.mazo ? M.mazo(op.mazo) : null;
    alertaSuave('No hay tarjetas para estudiar ahora' + (m ? ' en ' + (m.corto || m.nombre) : '') + '. Vuelve más tarde o pide 10 nuevas más.');
  }
  function alertaSuave(txt) {
    var d = document.createElement('div');
    d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#1F2421;color:#fff;padding:12px 18px;border-radius:10px;font-size:14px;z-index:40;max-width:90vw';
    d.textContent = txt; document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 3500);
  }

  function prepararTarjeta() {
    var clave = ses.cola[ses.i];
    var s = M.tarjeta(clave);
    ses.actual = clave;
    ses.def = s.def;
    ses.nueva = !s.card;
    ses.modo = s.def.tipo ? (s.def.tipo === 'mapa' ? 'mapa' : 'mc') : (s.card ? 'es' : 'mc');
    ses.zonaTocada = null;
    if (s.def.audio !== audioSrc) pararAudio();
    ses.fase = 'pregunta';
    ses.resp = '';
    ses.elegida = null;
    ses.t0 = Date.now();
    ses.calificada = false;
    ses.exp = { texto: '', enviada: false };
    if (ses.modo === 'mc') ses.opciones = barajar(s.def.o.map(function (txt, i) { return { txt: txt, ok: i === 0 }; }));
  }

  function barraSesion() {
    var n = ses.cola.length, k = Math.min(ses.i + 1, n);
    return '<div class="ses-barra"><button type="button" class="salir" id="salir" aria-label="Salir de la sesión" title="Salir de la sesión">' + I.x(18, null, 2.2) + '</button>' +
      '<div class="progreso" role="progressbar" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + k + '" aria-label="Progreso de la sesión"><div style="width:' + Math.round(ses.i / n * 100) + '%"></div></div>' +
      '<span class="cuenta">' + k + ' de ' + n + '</span></div>';
  }
  function chipsTarjeta(c) {
    var m = M.mazo(c.mazo), t = m.temas.find(function (x) { return x.id === c.tema; });
    return '<div class="chips"><span class="chip">' + esc(t.nombre) + '</span>' + (ses.modo === 'mc' ? '<span class="chip nueva">Nueva</span>' : '<span class="chip repaso">Repaso</span>') + '</div>';
  }

  function vistaSesion() {
    if (!ses) { location.hash = '#/'; return; }
    var c = ses.def;
    if (c.tipo) {
      var tt = (M.mazo(c.mazo).corto || '') + ' · ' + (ses.i + 1) + ' de ' + ses.cola.length;
      return c.tipo === 'mapa' ? vistaUbicar(tt) : vistaMedio(tt);
    }
    var titulo = (M.mazo(c.mazo).corto || '') + ' · ' + (ses.i + 1) + ' de ' + ses.cola.length;
    if (ses.fase === 'explica') return vistaExplica(titulo);
    if (ses.fase === 'reverso') return vistaReverso(titulo);
    if (ses.modo === 'mc') return vistaOpcion(titulo);
    return vistaEscribir(titulo);
  }

  function enlazarSalir() { var b = document.getElementById('salir'); if (b) b.onclick = salirSesion; }
  function salirSesion() { pararAudio(); if (ses && ses.hechas) return terminar(); ses = null; location.hash = '#/'; }

  /* 4 · opción múltiple */
  function vistaOpcion(titulo) {
    var c = ses.def, resp = ses.elegida != null;
    var ops = ses.opciones.map(function (o, i) {
      var cls = '', marca = '';
      if (resp) {
        if (o.ok) { cls = 'correcta'; marca = '<span class="marca">' + I.check(16) + 'Correcta</span>'; }
        else if (i === ses.elegida) { cls = 'incorrecta'; marca = '<span class="marca">' + I.x(15) + 'Tu respuesta</span>'; }
        else cls = 'apagada';
      }
      return '<button type="button" class="op ' + cls + '" data-op="' + i + '"' + (resp ? ' disabled' : '') + '><kbd>' + (i + 1) + '</kbd><span class="tx">' + esc(o.txt) + '</span>' + marca + '</button>';
    }).join('');
    var acierto = resp && ses.opciones[ses.elegida].ok;
    var html = barraSesion() + '<main class="ses">' + chipsTarjeta(c) + '<h1 class="pregunta">' + esc(c.p) + '</h1>' +
      '<div class="opciones" role="group" aria-label="Opciones">' + ops + '</div>' +
      (resp ? '<div class="retro" role="status"><b>' + (acierto ? 'Correcto.' : 'No era esa.') + '</b><span>' + esc(c.r) + '</span></div>' +
        '<div class="acciones"><button type="button" class="btn-sec" id="ver-exp">Ver explicación <kbd>E</kbd></button><button type="button" class="btn on" id="siguiente">Siguiente <kbd>Enter</kbd></button></div>' : '') +
      '</main>';
    pintar(html, 'sesion', function (e) {
      if (!resp && /^[1-9]$/.test(e.key) && +e.key <= ses.opciones.length) { e.preventDefault(); elegir(+e.key - 1); }
      else if (resp && e.key === 'Enter') { e.preventDefault(); siguiente(); }
      else if (resp && (e.key === 'e' || e.key === 'E')) { e.preventDefault(); ses.fase = 'reverso'; vistaSesion(); }
      else if (e.key === 'Escape' && !resp) { /* nada: en opción múltiple no hay "no me acuerdo" */ }
    }, titulo);
    enlazarSalir();
    app.querySelectorAll('[data-op]').forEach(function (b) { b.onclick = function () { elegir(+b.dataset.op); }; });
    if (resp) {
      document.getElementById('ver-exp').onclick = function () { ses.fase = 'reverso'; vistaSesion(); };
      document.getElementById('siguiente').onclick = siguiente;
      document.getElementById('siguiente').focus();
    }
  }
  function elegir(i) {
    if (ses.elegida != null) return;
    ses.elegida = i;
    var g = ses.opciones[i].ok ? 3 : 1;
    calificar(g);
    vistaSesion();
  }

  /* ════════ Tarjetas de imagen, audio y mapa ════════ */
  var CORTO_TIPO = { bandera: 'Banderas', 'bandera-opciones': 'Banderas', texto: 'Capitales', mapa: 'Países' };
  function chipMedio(c) {
    var t = M.mazo(c.mazo).temas.find(function (x) { return x.id === c.tema; });
    var izq = t.grupo === 'Países y banderas' ? CORTO_TIPO[c.tipo] + ' · ' + t.nombre : t.grupo + ' · ' + (t.corto || t.nombre);
    return '<div class="chips"><span class="chip">' + esc(izq) + '</span>' + (c.tipo === 'mapa' ? '<span class="chip">Ubicar</span>' : '') +
      (ses.nueva ? '<span class="chip nueva">Nueva</span>' : '<span class="chip repaso">Repaso</span>') + '</div>';
  }
  var nombresIso = null;
  function nombreIso(iso) {
    if (!nombresIso) { nombresIso = {}; R.mazos.forEach(function (m) { m.tarjetas.forEach(function (c) { if (c.tipo === 'bandera') nombresIso[c.img.replace(/^.*\/|\.svg$/g, '')] = c.r; }); }); }
    return nombresIso[iso] || iso;
  }
  function creditoDe(ruta) {
    var cr = R.creditos || {}, arch = ruta.replace(/^.*\//, ''), sec = /\/arte\//.test(ruta) ? 'arte' : /\/musica\//.test(ruta) ? 'musica' : 'motos';
    var x = (cr[sec] || []).find(function (y) { return y.archivo === arch; });
    if (!x) return '';
    var que = sec === 'arte' ? 'Cuadro' : sec === 'musica' ? 'Grabación' : 'Foto';
    var quien = sec === 'motos' ? x.autor : sec === 'musica' ? (x.interprete && x.interprete !== x.autor ? x.interprete : 'Wikimedia Commons') : x.autor;
    return '<p class="credito">' + que + ': ' + esc(x.obra) + ' · ' + esc(quien) + ' · ' + esc(licenciaEs(x.licencia)) + ' · <a href="' + esc(x.fuente) + '" target="_blank" rel="noopener">ver original</a></p>';
  }
  function licenciaEs(l) { return /public domain|^pd/i.test(l) ? 'Dominio público' : l; }

  /* Reproductor: un solo objeto de audio que sobrevive a los repintados de la misma tarjeta. */
  var audio = null, audioSrc = '';
  function pararAudio() { if (audio) { audio.pause(); audio = null; audioSrc = ''; } }
  function onda(semilla) {
    var h = 0; for (var i = 0; i < semilla.length; i++) h = (h * 31 + semilla.charCodeAt(i)) >>> 0;
    var out = []; for (var k = 0; k < 64; k++) { h = (h * 1103515245 + 12345) >>> 0; out.push(30 + (h >>> 16) % 70); }
    return out;
  }
  function mmss(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function reproductor(c) {
    var barras = onda(c.audio).map(function (v, i) { return '<i data-b="' + i + '" style="height:' + v + '%"></i>'; }).join('');
    return '<div class="repro caja" id="repro"><button type="button" class="repro-play" id="r-play" aria-label="Reproducir">' + I.play + '</button>' +
      '<div class="repro-centro"><div class="onda" id="r-onda" aria-hidden="true">' + barras + '</div><div class="repro-barra"><div id="r-prog"></div></div>' +
      '<div class="repro-pie"><span id="r-tiempo">Cargando…</span><span class="suave"><kbd>P</kbd> <span id="r-ptxt">reproducir</span> <kbd>R</kbd> repetir</span></div></div>' +
      '<button type="button" class="repro-rep" id="r-rep" aria-label="Repetir desde el inicio">' + I.ciclo(18) + '</button></div>';
  }
  function enlazarAudio(c) {
    if (audioSrc !== c.audio) {
      pararAudio(); audio = new Audio(c.audio); audioSrc = c.audio; audio.preload = 'auto';
      var p = audio.play(); if (p && p.catch) p.catch(function () { pintarAudio(); });
      ['timeupdate', 'play', 'pause', 'ended', 'loadedmetadata', 'canplay', 'waiting', 'error'].forEach(function (ev) { audio.addEventListener(ev, pintarAudio); });
    }
    document.getElementById('r-play').onclick = alternarAudio;
    document.getElementById('r-rep').onclick = repetirAudio;
    document.getElementById('r-onda').onclick = function (e) { var r = this.getBoundingClientRect(); if (audio && audio.duration) audio.currentTime = audio.duration * (e.clientX - r.left) / r.width; };
    pintarAudio();
  }
  function alternarAudio() { if (!audio) return; if (audio.paused) audio.play(); else audio.pause(); }
  function repetirAudio() { if (!audio) return; audio.currentTime = 0; audio.play(); }
  function pintarAudio() {
    var t = document.getElementById('r-tiempo'); if (!t || !audio) return;
    var dur = audio.duration || 25, cur = audio.currentTime || 0, f = Math.min(1, cur / dur);
    var listo = audio.readyState >= 2;
    t.textContent = audio.error ? 'No se pudo cargar el audio' : listo || cur ? mmss(cur) + ' / ' + mmss(dur) : 'Cargando…';
    document.getElementById('r-prog').style.width = (f * 100).toFixed(1) + '%';
    var n = Math.round(f * 64);
    document.querySelectorAll('#r-onda i').forEach(function (b, i) { b.className = i < n ? 'on' : ''; });
    var b = document.getElementById('r-play'); b.innerHTML = audio.paused ? I.play : I.pausa; b.setAttribute('aria-label', audio.paused ? 'Reproducir' : 'Pausar');
    document.getElementById('r-ptxt').textContent = audio.paused ? 'reproducir' : 'pausar';
    document.getElementById('repro').classList.toggle('cargando', !listo && !audio.error);
  }

  /* Bandera, capital, cuadro, audio y moto: siempre opción múltiple. */
  function vistaMedio(titulo) {
    var c = ses.def, resp = ses.elegida != null, tipo = c.tipo;
    var acierto = resp && ses.opciones[ses.elegida].ok;
    var conReverso = resp && (tipo === 'imagen' || tipo === 'audio');
    var media = '';
    if (tipo === 'bandera') media = '<img class="m-bandera" src="' + esc(c.img) + '" alt="Bandera para adivinar">';
    else if (tipo === 'imagen') media = '<figure class="m-img' + (conReverso ? ' chica' : '') + '"><img src="' + esc(c.img) + '" alt="' + (c.tema === 'mft' ? 'Moto para clasificar' : 'Obra para adivinar') + '"></figure>';
    else if (tipo === 'audio') media = reproductor(c);
    var ops = '';
    if (!conReverso) {
      ops = '<div class="opciones' + (tipo === 'bandera-opciones' ? ' banderas' : ' dos') + '" role="group" aria-label="Opciones">' + ses.opciones.map(function (o, i) {
        var cls = '', marca = '';
        if (resp) {
          if (o.ok) { cls = 'correcta'; marca = '<span class="marca">' + I.check(16) + 'Correcta</span>'; }
          else if (i === ses.elegida) { cls = 'incorrecta'; marca = '<span class="marca">' + I.x(15) + 'Tu respuesta</span>'; }
          else cls = 'apagada';
        }
        if (tipo === 'bandera-opciones') {
          return '<button type="button" class="op op-bandera ' + cls + '" data-op="' + i + '"' + (resp ? ' disabled' : '') + ' aria-label="Opción ' + (i + 1) + (resp ? ', ' + esc(nombreIso(o.txt)) : '') + '"><kbd>' + (i + 1) + '</kbd>' +
            '<img src="medios/banderas/' + esc(o.txt) + '.svg" alt="">' + (resp ? '<span class="pie-b"><b>' + esc(nombreIso(o.txt)) + '</b>' + marca + '</span>' : '') + '</button>';
        }
        return '<button type="button" class="op ' + cls + '" data-op="' + i + '"' + (resp ? ' disabled' : '') + '><kbd>' + (i + 1) + '</kbd><span class="tx">' + esc(o.txt) + '</span>' + marca + '</button>';
      }).join('') + '</div>';
    }
    var retro = '';
    if (resp) {
      var tuya = ses.opciones[ses.elegida].txt;
      if (tipo === 'bandera-opciones') tuya = nombreIso(tuya);
      var txt;
      if (tipo === 'bandera') txt = acierto ? 'Es la bandera de ' + c.r + '.' : 'Es la bandera de ' + c.r + ', no la de ' + tuya + '.';
      else if (tipo === 'bandera-opciones') txt = acierto ? 'Esa es la bandera de ' + c.r + '.' : 'Elegiste la de ' + tuya + '. La de ' + c.r + ' es la ' + (ses.opciones.findIndex(function (o) { return o.ok; }) + 1) + '.';
      else txt = acierto ? c.r + '.' : 'Era ' + c.r + '. Elegiste ' + tuya + '.';
      retro = '<div class="retro ' + (acierto ? 'bien' : 'mal') + '" role="status"><b>' + (acierto ? I.check(16) + 'Correcto' : I.x(15) + 'Incorrecto') + '</b><span>' + esc(txt) + '</span></div>';
    }
    var detalle = '';
    if (resp && (c.x || (c.v && c.v.length))) {
      var partes = (c.x || '').split(' · ');
      detalle = '<div class="detalle">' + (conReverso && c.x ? '<h2 class="det-tit"><em>' + esc(partes[0]) + '</em></h2><p class="suave det-meta">' + esc(partes.slice(1).concat(c.f ? [c.f] : []).join(' · ')) + '</p>'
        : (c.x && tipo !== 'texto' && tipo !== 'bandera' && tipo !== 'bandera-opciones' ? '<p class="suave det-meta">' + esc(c.x) + '</p>' : '')) +
        (c.v && c.v.length ? '<ul>' + c.v.map(function (v) { return '<li>' + negrita(v) + '</li>'; }).join('') + '</ul>' : '') +
        (c.img && tipo === 'imagen' ? creditoDe(c.img) : c.audio ? creditoDe(c.audio) : '') + '</div>';
    }
    var cuerpo;
    if (conReverso && tipo === 'imagen') {
      cuerpo = '<div class="rev-medio">' + media + '<div class="rev-txt"><p class="preg-chica">' + esc(c.p) + '</p>' + retro + detalle + accionesMedio() + '</div></div>';
    } else if (conReverso) {
      cuerpo = media + '<p class="preg-chica">' + esc(c.p) + '</p>' + retro + detalle + accionesMedio();
    } else {
      cuerpo = chipMedio(c) + media + '<h1 class="pregunta">' + esc(c.p) + '</h1>' + ops + (resp ? retro + detalle + accionesMedio() : '<p class="suave atajo">Elige con <kbd>1</kbd> a <kbd>4</kbd></p>');
    }
    var html = barraSesion() + '<main class="ses medio t-' + tipo + (conReverso ? ' respondida' : '') + '">' + cuerpo + '</main>';
    pintar(html, 'sesion', function (e) {
      if (tipo === 'audio' && (e.key === 'p' || e.key === 'P' || e.key === ' ')) { e.preventDefault(); alternarAudio(); return; }
      if (tipo === 'audio' && (e.key === 'r' || e.key === 'R')) { e.preventDefault(); repetirAudio(); return; }
      if (!resp && /^[1-4]$/.test(e.key)) { e.preventDefault(); elegirMedio(+e.key - 1); }
      else if (resp && e.key === 'Enter') { e.preventDefault(); siguiente(); }
    }, titulo);
    enlazarSalir();
    if (tipo === 'audio') enlazarAudio(c);
    app.querySelectorAll('[data-op]').forEach(function (b) { b.onclick = function () { elegirMedio(+b.dataset.op); }; });
    if (resp) { var sg = document.getElementById('siguiente'); sg.onclick = siguiente; sg.focus({ preventScroll: true }); }
  }
  function accionesMedio() { return '<div class="acciones" style="justify-content:flex-end"><button type="button" class="btn on" id="siguiente">Siguiente <kbd>Enter</kbd></button></div>'; }
  function elegirMedio(i) {
    if (ses.elegida != null) return;
    ses.elegida = i;
    calificar(ses.opciones[i].ok ? 3 : 1);
    vistaSesion();
  }

  /* ── Mapa para tocar ── */
  var MAPAS = {}, CARGANDO = {};
  var VISTA_REGION = { 'Europa': [880, 50, 420, 270], 'África': [830, 270, 580, 580], 'Asia': [1120, 120, 660, 480], 'América': [360, 20, 580, 880], 'Oceanía': [1580, 460, 420, 380], 'Antártida': [0, 0, 2000, 1040] };
  function cargarMapa(nombre, listo) {
    if (MAPAS[nombre]) return listo();
    if (CARGANDO[nombre]) return;
    CARGANDO[nombre] = 1;
    fetch('medios/mapas/' + nombre + '.json').then(function (r) { return r.json(); }).then(function (j) {
      j.zonas = j.paises || j.deptos;
      Object.keys(j.zonas).forEach(function (k) { var z = j.zonas[k]; ['c', 'b'].forEach(function (p) { if (typeof z[p] === 'string') z[p] = JSON.parse(z[p]); }); z.a = +z.a; });
      MAPAS[nombre] = j; CARGANDO[nombre] = 0; listo();
    }).catch(function () { CARGANDO[nombre] = 0; var e = document.getElementById('mapa-estado'); if (e) e.textContent = 'No se pudo cargar el mapa. Revisa la conexión y vuelve a intentar.'; });
  }
  var mv = null; // estado de la vista del mapa: viewBox actual y arrastre
  function vistaUbicar(titulo) {
    var c = ses.def, nombre = c.mapa;
    var resp = ses.zonaTocada != null, acierto = resp && ses.zonaTocada === c.zona;
    var esCol = nombre === 'colombia';
    var mapa = MAPAS[nombre];
    var html = barraSesion() + '<main class="ses ubicar' + (esCol ? ' col' : '') + '">' +
      '<div class="ub-cab"><div>' + chipMedio(c) + '<h1 class="pregunta">Toca <strong>' + esc(c.r) + '</strong></h1></div><p class="suave ub-nota">' +
      (esCol ? 'San Andrés va en su recuadro y Bogotá tiene un círculo para tocarla.' : 'Los países diminutos tienen un círculo para tocarlos.') + '</p></div>' +
      '<div class="mapa-caja" id="mapa-caja">' + (mapa ? svgMapa(mapa, esCol) : '<p class="suave" id="mapa-estado" style="padding:24px">Cargando el mapa…</p>') +
      '<div class="mapa-etqs" id="mapa-etqs"></div>' +
      '<div class="mapa-ctrl"><div class="zoom"><button type="button" id="z-mas" aria-label="Acercar">+</button><button type="button" id="z-menos" aria-label="Alejar">−</button></div>' +
      '<button type="button" class="ver-todo" id="z-todo">Ver todo el mapa</button></div></div>' +
      (resp ? '<div class="retro ' + (acierto ? 'bien' : 'mal') + '" role="status"><b>' + (acierto ? I.check(16) + 'Correcto' : I.x(15) + 'Incorrecto') + '</b><span>' +
        esc(acierto ? 'Esa es ' + c.r + '.' : 'Tocaste ' + nombreZona(c, ses.zonaTocada) + '. ' + c.r + ' es la que quedó en verde.') + '</span></div>' + accionesMedio()
        : '<p class="suave atajo">Arrastra para moverte. Rueda del ratón, pellizco o los botones para acercar.</p>') + '</main>';
    pintar(html, 'sesion', function (e) {
      if (resp && e.key === 'Enter') { e.preventDefault(); siguiente(); }
      else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomMapa(1 / 1.5); }
      else if (e.key === '-') { e.preventDefault(); zoomMapa(1.5); }
    }, titulo);
    enlazarSalir();
    if (!mapa) { cargarMapa(nombre, function () { if (ses && ses.def === c) vistaSesion(); }); return; }
    if (!mv || mv.clave !== ses.actual) mv = { clave: ses.actual, vb: vistaInicial(c, mapa) };
    if (resp && !acierto) incluirEnVista(mapa.zonas[c.zona].b);
    enlazarMapa(c, mapa, resp);
    if (resp) { var sg = document.getElementById('siguiente'); sg.onclick = siguiente; sg.focus({ preventScroll: true }); }
  }
  function nombreZona(c, z) {
    if (c.mapa === 'colombia') { var m = M.mazo(c.mazo).tarjetas.find(function (x) { return x.zona === z; }); return m ? m.r : z; }
    return nombreIso(z);
  }
  function svgMapa(mapa, esCol) {
    var umbral = esCol ? 460 : 60, zs = mapa.zonas, ks = Object.keys(zs);
    var paths = ks.map(function (k) { return '<path class="zona" data-z="' + k + '" d="' + zs[k].d + '"/>'; }).join('');
    var circ = ks.filter(function (k) { return zs[k].a < umbral; }).map(function (k) {
      return '<circle class="punto" data-z="' + k + '" cx="' + zs[k].c[0] + '" cy="' + zs[k].c[1] + '" r="7"/>';
    }).join('');
    var rec = esCol && mapa.recuadro ? '<rect class="recuadro" x="' + mapa.recuadro[0] + '" y="' + mapa.recuadro[1] + '" width="' + (mapa.recuadro[2] - mapa.recuadro[0]) + '" height="' + (mapa.recuadro[3] - mapa.recuadro[1]) + '" rx="6"/>' : '';
    return '<svg id="mapa-svg" role="img" aria-label="Mapa sin nombres para tocar" viewBox="0 0 ' + mapa.w + ' ' + mapa.h + '" preserveAspectRatio="xMidYMid meet">' + rec + '<g id="g-zonas">' + paths + '</g><g id="g-puntos">' + circ + '</g></svg>';
  }
  function vistaInicial(c, mapa) {
    if (c.mapa === 'colombia') return [0, 0, mapa.w, mapa.h];
    var v = VISTA_REGION[c.region] || [0, 0, mapa.w, mapa.h];
    return v.slice();
  }
  function incluirEnVista(b) {
    var v = mv.vb, x0 = Math.min(v[0], b[0] - 20), y0 = Math.min(v[1], b[1] - 20), x1 = Math.max(v[0] + v[2], b[2] + 20), y1 = Math.max(v[1] + v[3], b[3] + 20);
    mv.vb = [x0, y0, x1 - x0, y1 - y0];
  }
  function aplicarVista() {
    var svg = document.getElementById('mapa-svg'); if (!svg || !mv) return;
    svg.setAttribute('viewBox', mv.vb.map(function (n) { return n.toFixed(1); }).join(' '));
    var r = svg.getBoundingClientRect(); if (!r.width) return;
    var esc_ = Math.max(mv.vb[2] / r.width, mv.vb[3] / r.height);
    svg.querySelectorAll('circle.punto').forEach(function (p) { p.setAttribute('r', (7 * esc_).toFixed(2)); p.style.strokeWidth = (1.3 * esc_).toFixed(2); });
    posicionarEtiquetas();
  }
  function zoomMapa(f, cx, cy) {
    var svg = document.getElementById('mapa-svg'); if (!svg || !mv) return;
    var v = mv.vb, map = MAPAS[ses.def.mapa];
    if (cx == null) { cx = v[0] + v[2] / 2; cy = v[1] + v[3] / 2; }
    var w = Math.min(map.w * 1.2, Math.max(map.w / 40, v[2] * f)), k = w / v[2], h = v[3] * k;
    mv.vb = [cx - (cx - v[0]) * k, cy - (cy - v[1]) * k, w, h];
    aplicarVista();
  }
  function puntoSvg(svg, x, y) { var p = svg.createSVGPoint(); p.x = x; p.y = y; return p.matrixTransform(svg.getScreenCTM().inverse()); }
  function enlazarMapa(c, mapa, resp) {
    var svg = document.getElementById('mapa-svg');
    if (resp) {
      var bien = svg.querySelectorAll('[data-z="' + c.zona + '"]');
      bien.forEach(function (n) { n.classList.add('ok'); if (ses.zonaTocada !== c.zona) n.classList.add('parpadeo'); });
      if (ses.zonaTocada !== c.zona) svg.querySelectorAll('[data-z="' + ses.zonaTocada + '"]').forEach(function (n) { n.classList.add('error'); });
      svg.classList.add('fin');
    }
    aplicarVista();
    window.onresize = aplicarVista;
    document.getElementById('z-mas').onclick = function () { zoomMapa(1 / 1.5); };
    document.getElementById('z-menos').onclick = function () { zoomMapa(1.5); };
    document.getElementById('z-todo').onclick = function () { mv.vb = [0, 0, mapa.w, mapa.h]; aplicarVista(); };
    svg.addEventListener('wheel', function (e) { e.preventDefault(); var p = puntoSvg(svg, e.clientX, e.clientY); zoomMapa(e.deltaY > 0 ? 1.25 : 0.8, p.x, p.y); }, { passive: false });
    // arrastre y pellizco con eventos de puntero
    var ptrs = {}, inicio = null, movido = false, pinch = null;
    svg.addEventListener('pointerdown', function (e) {
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(ptrs);
      if (ids.length === 1) { inicio = { x: e.clientX, y: e.clientY, vb: mv.vb.slice() }; movido = false; }
      if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), vb: mv.vb.slice() }; movido = true; }
    });
    svg.addEventListener('pointermove', function (e) {
      if (!ptrs[e.pointerId]) return;
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(ptrs), r = svg.getBoundingClientRect(), esc_ = Math.max(mv.vb[2] / r.width, mv.vb[3] / r.height);
      if (ids.length === 2 && pinch) {
        var a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
        mv.vb = pinch.vb.slice(); var p = puntoSvg(svg, (a.x + b.x) / 2, (a.y + b.y) / 2); zoomMapa(pinch.d / d, p.x, p.y); return;
      }
      if (!inicio) return;
      var dx = e.clientX - inicio.x, dy = e.clientY - inicio.y;
      if (!movido && Math.hypot(dx, dy) < 6) return;
      if (!movido) { movido = true; try { svg.setPointerCapture(e.pointerId); } catch (er) {} }
      mv.vb = [inicio.vb[0] - dx * esc_, inicio.vb[1] - dy * esc_, inicio.vb[2], inicio.vb[3]];
      aplicarVista();
    });
    function soltar(e) {
      var z = !movido && !resp && e.type === 'pointerup' && e.target.getAttribute && e.target.getAttribute('data-z');
      delete ptrs[e.pointerId];
      if (Object.keys(ptrs).length < 2) pinch = null;
      if (!Object.keys(ptrs).length) inicio = null;
      if (z) tocarZona(z);
    }
    svg.addEventListener('pointerup', soltar);
    svg.addEventListener('pointercancel', soltar);
  }
  function tocarZona(z) {
    if (ses.zonaTocada != null) return;
    ses.zonaTocada = z;
    calificar(z === ses.def.zona ? 3 : 1);
    vistaSesion();
  }
  function posicionarEtiquetas() {
    var cont = document.getElementById('mapa-etqs'), svg = document.getElementById('mapa-svg');
    if (!cont || !svg || ses.zonaTocada == null) return;
    var c = ses.def, map = MAPAS[c.mapa], caja = document.getElementById('mapa-caja').getBoundingClientRect(), m = svg.getScreenCTM();
    var lista = [[c.zona, 'ok', c.r]];
    if (ses.zonaTocada !== c.zona) lista.push([ses.zonaTocada, 'error', nombreZona(c, ses.zonaTocada)]);
    cont.innerHTML = lista.map(function (x) {
      var z = map.zonas[x[0]]; if (!z) return '';
      var p = svg.createSVGPoint(); p.x = z.c[0]; p.y = z.c[1]; p = p.matrixTransform(m);
      return '<span class="etq ' + x[1] + '" style="left:' + (p.x - caja.left).toFixed(0) + 'px;top:' + (p.y - caja.top).toFixed(0) + 'px">' + esc(x[2]) + '</span>';
    }).join('');
  }

  /* ════════ Créditos ════════ */
  function vistaCreditos() {
    var cr = R.creditos || { arte: [], musica: [], motos: [] };
    var filas = [];
    var banderas = [];
    R.mazos.forEach(function (m) { m.tarjetas.forEach(function (c) { if (c.tipo === 'bandera') banderas.push(c); }); });
    banderas.sort(function (a, b) { return a.r.localeCompare(b.r, 'es'); }).forEach(function (c) {
      var iso = c.img.replace(/^.*\/|\.svg$/g, '');
      filas.push({ cat: 'Banderas', tit: 'Bandera de ' + c.r, sub: 'flagcdn · Wikimedia Commons', lic: 'Dominio público', url: 'https://flagcdn.com/' + iso + '.svg', mini: '<img src="' + esc(c.img) + '" alt="" loading="lazy">' });
    });
    filas.push({ cat: 'Mapas', tit: 'Países del mundo, escala 1:10 millones', sub: 'Natural Earth', lic: 'Dominio público', url: 'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/', mini: I.globo });
    filas.push({ cat: 'Mapas', tit: 'Departamentos de Colombia, escala 1:10 millones', sub: 'Natural Earth', lic: 'Dominio público', url: 'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/', mini: I.globo });
    cr.arte.forEach(function (x) { filas.push({ cat: 'Cuadros', tit: x.obra, sub: x.autor + ' · ' + x.anio, lic: licenciaEs(x.licencia) + (x.libre ? '' : ' · con derechos'), url: x.fuente, mini: '<img src="medios/arte/' + esc(x.archivo) + '" alt="" loading="lazy">' }); });
    cr.musica.forEach(function (x) { filas.push({ cat: 'Música', tit: x.obra, sub: x.autor + (x.interprete && x.interprete !== x.autor ? ' · grabación de ' + x.interprete : ''), lic: licenciaEs(x.licencia), url: x.fuente, mini: I.nota }); });
    cr.motos.forEach(function (x) { filas.push({ cat: 'Motos', tit: x.obra, sub: x.autor || 'Wikimedia Commons', lic: licenciaEs(x.licencia), url: x.fuente, mini: '<img src="medios/motos/' + esc(x.archivo) + '" alt="" loading="lazy">' }); });
    var cats = ['Banderas', 'Mapas', 'Cuadros', 'Música', 'Motos'];
    var html = '<header class="cab"><div class="cab-in cred-cab"><button type="button" class="enlace gris" id="volver" style="text-decoration:none">' + I.atras + 'Volver</button><a class="logo" href="#/">Repaso</a></div></header>' +
      '<main class="pagina creditos"><div><h1 class="titulo-pag">Créditos</h1><p class="suave" style="font-size:16px;margin-top:8px">Imágenes, mapas y grabaciones que usan las tarjetas, con su autor y su licencia.</p></div>' +
      '<div class="campo"><label for="cr-q">Buscar en los créditos</label><input id="cr-q" type="search" class="buscar" placeholder="Título, autor o licencia" autocomplete="off"></div>' +
      '<div class="filtros" role="group" aria-label="Filtrar por tipo"><button type="button" class="filtro on" data-cat="">Todos ' + filas.length + '</button>' +
      cats.map(function (k) { return '<button type="button" class="filtro" data-cat="' + k + '">' + k + ' ' + filas.filter(function (f) { return f.cat === k; }).length + '</button>'; }).join('') + '</div>' +
      '<ul class="cred-lista" id="cr-lista">' + filas.map(function (f) {
        return '<li data-cat="' + f.cat + '" data-q="' + esc(norm(f.tit + ' ' + f.sub + ' ' + f.lic)) + '"><span class="mini">' + f.mini + '</span><span class="cr-t"><b>' + esc(f.tit) + '</b><span>' + esc(f.sub) + '</span></span>' +
          '<span class="cr-l">' + esc(f.lic) + '</span><span class="cr-c">' + f.cat + '</span><a href="' + esc(f.url) + '" target="_blank" rel="noopener">ver original</a></li>';
      }).join('') + '</ul></main>';
    pintar(html, 'creditos', function (e) { if (e.key === 'Escape') { e.preventDefault(); history.back(); } }, 'Créditos');
    document.getElementById('volver').onclick = function () { if (history.length > 1) history.back(); else location.hash = '#/'; };
    var cat = '', q = document.getElementById('cr-q');
    function filtrar() {
      var t = norm(q.value.trim());
      app.querySelectorAll('#cr-lista li').forEach(function (li) { li.hidden = !((!cat || li.dataset.cat === cat) && (!t || li.dataset.q.indexOf(t) >= 0)); });
    }
    q.oninput = filtrar;
    app.querySelectorAll('.filtro').forEach(function (b) { b.onclick = function () { cat = b.dataset.cat; app.querySelectorAll('.filtro').forEach(function (x) { x.classList.toggle('on', x === b); }); filtrar(); }; });
  }

  /* 5 · escribir */
  function vistaEscribir(titulo) {
    var c = ses.def;
    var html = barraSesion() + '<main class="ses">' + chipsTarjeta(c) + '<h1 class="pregunta">' + esc(c.p) + '</h1>' +
      '<div class="campo"><label for="resp">Tu respuesta</label><textarea id="resp" class="resp" placeholder="Escribe tu respuesta corta…">' + esc(ses.resp) + '</textarea></div>' +
      '<div class="acciones"><button type="button" class="enlace gris" id="no-me-acuerdo">No me acuerdo <kbd>Esc</kbd></button><button type="button" class="btn on" id="comprobar">Comprobar <kbd>Ctrl + Enter</kbd></button></div></main>';
    pintar(html, 'sesion', function (e) {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); comprobar(); }
      else if (e.key === 'Escape') { e.preventDefault(); ses.resp = ''; ses.fase = 'reverso'; vistaSesion(); }
    }, titulo);
    enlazarSalir();
    var ta = document.getElementById('resp');
    ta.focus();
    ta.oninput = function () { ses.resp = ta.value; };
    document.getElementById('comprobar').onclick = comprobar;
    document.getElementById('no-me-acuerdo').onclick = function () { ses.resp = ''; ses.fase = 'reverso'; vistaSesion(); };
  }
  function comprobar() { ses.resp = document.getElementById('resp').value.trim(); ses.fase = 'reverso'; vistaSesion(); }

  /* 6 · reverso */
  function vistaReverso(titulo) {
    var c = ses.def, mc = ses.modo === 'mc';
    var t = M.mazo(c.mazo).temas.find(function (x) { return x.id === c.tema; });
    var tuya = mc
      ? '<div class="tu-resp"><b>Tu respuesta</b><span>' + esc(ses.opciones[ses.elegida].txt) + (ses.opciones[ses.elegida].ok ? ' · correcta' : ' · no era esa') + '</span></div>'
      : '<div class="tu-resp"><b>Tu respuesta</b><span>' + (ses.resp ? esc(ses.resp) : '<em>No me acordé</em>') + '</span></div>';
    var botones;
    if (mc || ses.calificada) {
      botones = '<div class="acciones" style="justify-content:flex-end"><button type="button" class="btn on" id="siguiente">Siguiente <kbd>Enter</kbd></button></div>';
    } else {
      var pv = M.vistaPrevia(ses.actual);
      var def = [[1, 'Otra vez'], [3, 'Bien'], [4, 'Fácil']];
      botones = '<div class="notas" role="group" aria-label="¿Qué tan bien la recordaste?">' + def.map(function (x, i) {
        return '<button type="button" class="nota-btn' + (x[0] === 3 ? ' on' : '') + '" data-g="' + x[0] + '"><span class="a">' + x[1] + ' <kbd>' + (i + 1) + '</kbd></span><span class="b">Vuelve en ' + M.formatoIntervalo(pv[x[0]]) + '</span></button>';
      }).join('') + '</div>';
    }
    var html = barraSesion() + '<main class="ses rev">' +
      '<div style="display:flex;flex-direction:column;gap:10px"><span class="chip" style="align-self:flex-start">' + esc(t.nombre) + '</span><p class="preg-chica">' + esc(c.p) + '</p></div>' + tuya +
      '<article class="caja reverso"><h1>' + esc(c.r) + '</h1><ul>' + c.v.map(function (v) { return '<li>' + negrita(v) + '</li>'; }).join('') + '</ul>' +
      '<div class="error-comun"><b>Error común</b><span>' + esc(c.e) + '</span></div><span class="fuente">' + esc(c.f) + '</span></article>' +
      botones + '<button type="button" class="enlace centro" id="explicalo">Explícalo con tus palabras <kbd>E</kbd></button></main>';
    pintar(html, 'sesion', function (e) {
      if (e.key === 'e' || e.key === 'E') { e.preventDefault(); ses.fase = 'explica'; vistaSesion(); return; }
      if (mc || ses.calificada) { if (e.key === 'Enter') { e.preventDefault(); siguiente(); } return; }
      var mapa = { '1': 1, '2': 3, '3': 4 };
      if (mapa[e.key]) { e.preventDefault(); notaYSeguir(mapa[e.key]); }
    }, titulo);
    enlazarSalir();
    document.getElementById('explicalo').onclick = function () { ses.fase = 'explica'; vistaSesion(); };
    var sg = document.getElementById('siguiente'); if (sg) { sg.onclick = siguiente; }
    app.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { notaYSeguir(+b.dataset.g); }; });
    window.scrollTo(0, 0);
  }

  function calificar(g) {
    var clave = ses.actual;
    M.responder(clave, g, ses.modo, Date.now() - ses.t0);
    ses.calificada = true;
    ses.hechas++;
    if (!(clave in ses.primera)) ses.primera[clave] = g;
    if (g === 1) {
      ses.otraVez[clave] = (ses.otraVez[clave] || 0) + 1;
      // vuelve dentro de la misma sesión, unas tarjetas más adelante
      if (ses.otraVez[clave] <= 3) ses.cola.splice(Math.min(ses.i + 4, ses.cola.length), 0, clave);
    }
  }
  function notaYSeguir(g) { calificar(g); siguiente(); }

  function siguiente() {
    ses.i++;
    if (ses.i >= ses.cola.length) {
      // si al responder se abrió un tema y queda cupo de nuevas, la sesión sigue con él
      var mas = M.armarSesion(ses.op).filter(function (k) { return !M.tarjeta(k).card && ses.cola.indexOf(k) < 0; });
      if (!mas.length) return terminar();
      ses.cola = ses.cola.concat(mas);
    }
    prepararTarjeta();
    vistaSesion();
    window.scrollTo(0, 0);
  }

  /* 7 · explícalo con tus palabras */
  var dictado = null;
  function revisarIdeas(texto, ideas) {
    var n = norm(texto);
    return ideas.map(function (idea) {
      // cada raíz debe aparecer al inicio de una palabra; las que empiezan con ! descartan la idea
      var raices = idea[1].split('|').map(norm).filter(Boolean);
      // una raíz que termina en espacio pide la palabra completa: 'gas ' acepta "gas" y "gas." pero no "gasolina"
      var hay = function (r) { var entera = / $/.test(r); r = r.trim(); return new RegExp('(^|[^a-z0-9])' + r.replace(/[.*+?^${}()[\]\\]/g, '\\$&') + (entera ? '(?![a-z0-9])' : '')).test(n); };
      var si = raices.filter(function (r) { return r[0] !== '!'; }), no = raices.filter(function (r) { return r[0] === '!'; }).map(function (r) { return r.slice(1); });
      return { nombre: idea[0], ok: si.some(hay) && !no.some(hay) };
    });
  }
  function vistaExplica(titulo) {
    var c = ses.def, ex = ses.exp;
    var ideas = ex.enviada ? revisarIdeas(ex.texto, c.i) : null;
    var nInc = ideas ? ideas.filter(function (x) { return x.ok; }).length : 0;
    var tarjetasIdeas = (ideas || c.i.map(function (x) { return { nombre: x[0], ok: null }; })).map(function (x) {
      var cls = x.ok === null ? 'pend' : x.ok ? 'si' : 'no';
      var ico = x.ok === null ? '' : x.ok ? I.check(18, '#22603A') : I.x(18, '#8A2F27');
      var txt = x.ok === null ? 'Sin revisar' : x.ok ? 'Incluida' : 'Te faltó';
      return '<div class="idea ' + cls + '">' + ico + '<div><b>' + esc(x.nombre) + '</b><span>' + txt + '</span></div></div>';
    }).join('');
    var dice = c.v.slice(0, 2).map(plano).join(' ');
    var reconoce = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    var html = '<div class="exp-barra"><button type="button" class="enlace gris" id="volver" style="text-decoration:none">' + I.atras + 'Volver a la tarjeta <kbd>Esc</kbd></button><span class="cuenta" style="margin-left:auto">' + (ses.i + 1) + ' de ' + ses.cola.length + '</span></div>' +
      '<main class="exp"><div style="display:flex;flex-direction:column;gap:8px"><h1>Explícalo con tus palabras</h1><p style="font-size:16px;color:#3B3F3A">Explícaselo a alguien que no sabe contabilidad. 2 o 3 frases.</p></div>' +
      '<div class="dos"><section><label class="rot" for="exp">Tu explicación</label><div class="exp-campo"><textarea id="exp" placeholder="Escribe o dicta tu explicación…">' + esc(ex.texto) + '</textarea>' +
      '<div class="pie">' + (reconoce ? '<button type="button" class="dictar" id="dictar" aria-label="Dictar con el micrófono">' + I.micro + '<span id="txt-dictar">Dictar</span> <kbd>M</kbd></button>' : '<span></span>') + '<span class="suave" style="font-size:12px">' + (ex.enviada ? 'Enviada' : '') + '</span></div></div></section>' +
      '<section><span class="rot">Lo que dice la tarjeta</span><div class="dice">' + (ex.enviada ? '<span class="r">' + esc(c.r) + '</span><span class="v">' + esc(dice) + '</span>' : '<span class="v">Aparece cuando envíes tu explicación, para que no la copies.</span>') + '</div></section></div>' +
      '<section class="caja ideas" aria-labelledby="ideas"><div class="ideas-cab"><h2 id="ideas">Ideas clave</h2><span class="suave" style="font-size:13px">' + (ideas ? 'Incluiste ' + nInc + ' de ' + ideas.length : 'Se revisan al enviar') + '</span></div><div class="ideas-grid">' + tarjetasIdeas + '</div></section>' +
      '<div style="display:flex;justify-content:flex-end">' + (ex.enviada
        ? '<button type="button" class="btn on" id="listo">Listo, seguir <kbd>Enter</kbd></button>'
        : '<button type="button" class="btn on" id="enviar">Revisar mi explicación <kbd>Ctrl + Enter</kbd></button>') + '</div></main>';
    pintar(html, 'sesion', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); pararDictado(); ses.fase = 'reverso'; vistaSesion(); return; }
      var enTexto = e.target && e.target.tagName === 'TEXTAREA';
      if (!ex.enviada && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); enviarExp(); return; }
      if (ex.enviada && e.key === 'Enter' && !enTexto) { e.preventDefault(); listoExp(); return; }
      if (!enTexto && (e.key === 'm' || e.key === 'M') && reconoce) { e.preventDefault(); alternarDictado(); }
    }, 'Explícalo · ' + titulo);
    var ta = document.getElementById('exp');
    ta.oninput = function () { ex.texto = ta.value; };
    if (!ex.enviada) ta.focus();
    document.getElementById('volver').onclick = function () { pararDictado(); ses.fase = 'reverso'; vistaSesion(); };
    var en = document.getElementById('enviar'); if (en) en.onclick = enviarExp;
    var li = document.getElementById('listo'); if (li) { li.onclick = listoExp; li.focus(); }
    var dc = document.getElementById('dictar'); if (dc) dc.onclick = alternarDictado;
  }
  function enviarExp() { pararDictado(); ses.exp.texto = document.getElementById('exp').value; ses.exp.enviada = true; vistaSesion(); }
  function listoExp() { ses.fase = 'reverso'; if (ses.modo === 'mc' || ses.calificada) siguiente(); else vistaSesion(); }
  function alternarDictado() {
    if (dictado) return pararDictado();
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    dictado = new SR(); dictado.lang = 'es-CO'; dictado.continuous = true; dictado.interimResults = false;
    dictado.onresult = function (ev) {
      var ta = document.getElementById('exp'); if (!ta) return;
      for (var i = ev.resultIndex; i < ev.results.length; i++) if (ev.results[i].isFinal) ta.value = (ta.value ? ta.value.replace(/\s*$/, ' ') : '') + ev.results[i][0].transcript.trim();
      ses.exp.texto = ta.value;
    };
    dictado.onend = function () { dictado = null; marcarDictado(false); };
    dictado.onerror = function () { dictado = null; marcarDictado(false); };
    try { dictado.start(); marcarDictado(true); } catch (e) { dictado = null; }
  }
  function pararDictado() { if (dictado) { try { dictado.stop(); } catch (e) {} dictado = null; } marcarDictado(false); }
  function marcarDictado(on) {
    var b = document.getElementById('dictar'), t = document.getElementById('txt-dictar');
    if (b) b.classList.toggle('grabando', on); if (t) t.textContent = on ? 'Escuchando…' : 'Dictar';
  }

  /* ════════ 8. Cierre de sesión ════════ */
  var cierre = null;
  function terminar() {
    var despues = fotoTemas(), d = M.calcular();
    var claves = Object.keys(ses.primera);
    var cambios = [];
    Object.keys(despues).forEach(function (k) {
      var a = ses.antes[k], b = despues[k];
      if (!a) return;
      if (a.estado !== b.estado || a.vistas !== b.vistas) cambios.push({ clave: k, a: a, b: b, nombre: d.temas[k].tema.nombre });
    });
    var revisar = [];
    Object.keys(d.temas).forEach(function (k) {
      var x = d.temas[k];
      if (ses.op.mazo && x.mazo.id !== ses.op.mazo) return;
      var otra = claves.filter(function (c) { return ses.otraVez[c] && (d.tarjetas[c].def.mazo + ':' + d.tarjetas[c].def.tema) === k; }).length;
      if (x.estado === 'oxidandose') revisar.push({ x: x, txt: 'Se está oxidando · probabilidad de recordarlo ' + pct(x.recuerdo), chip: 'Repásalo' });
      else if (otra) revisar.push({ x: x, txt: plural(otra, 'tarjeta', 'tarjetas') + ' en Otra vez hoy', chip: '' });
    });
    cierre = {
      op: ses.op, n: claves.length,
      min: Math.max(1, Math.round((Date.now() - ses.inicio) / 60000)),
      bien: claves.filter(function (c) { return ses.primera[c] >= 3; }).length,
      cambios: cambios, revisar: revisar
    };
    ses = null;
    location.hash = '#/cierre';
  }

  function estadoChip(e) { return '<span class="est ' + e + '">' + NOMBRE_ESTADO[e].replace(' · repásalo', '') + '</span>'; }
  function vistaCierre() {
    if (!cierre) { location.hash = '#/'; return; }
    var c = cierre, m = c.op.mazo ? M.mazo(c.op.mazo) : null;
    var flecha = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5E625C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
    var filas = c.cambios.map(function (x) {
      var der;
      if (x.a.estado !== x.b.estado) der = estadoChip(x.a.estado) + flecha + estadoChip(x.b.estado);
      else der = '<span style="display:inline-flex;align-items:center;gap:6px;color:#5E625C">' + aro(x.a.vistas / x.a.total, '#8DB4B7', 16) + x.a.vistas + '/' + x.a.total + '</span>' + flecha +
        '<span style="display:inline-flex;align-items:center;gap:6px;font-weight:600;color:#1F5C66">' + aro(x.b.vistas / x.b.total, null, 16) + x.b.vistas + '/' + x.b.total + '</span>';
      return '<div class="avance-fila"><span class="n">' + esc(x.nombre) + '</span><span class="c">' + der + '</span></div>';
    }).join('');
    if (!filas) filas = '<div class="avance-fila"><span class="n" style="font-weight:400;color:#3B3F3A">Ningún tema cambió de estado esta vez. Los repasos de hoy sostienen lo que ya tenías.</span></div>';
    var rev = c.revisar.length ? '<section aria-labelledby="h-rev" style="display:flex;flex-direction:column;gap:14px"><h2 class="rotulo" id="h-rev" style="margin:0">Conviene revisar</h2><div style="display:flex;flex-direction:column;gap:10px">' +
      c.revisar.map(function (r) {
        return '<a class="revisar" href="#/mazo/' + r.x.mazo.id + '/tema/' + r.x.tema.id + '"><span class="x"><b>' + esc(r.x.tema.nombre) + '</b><small>' + esc(r.txt) + '</small></span>' +
          (r.chip ? '<span style="padding:3px 8px;border-radius:999px;background:#F3E2C2;color:#6E4A0E;font-size:12px;font-weight:600">' + r.chip + '</span>' : '<span style="font-size:13px;color:#1F5C66;font-weight:500">Ver tarjetas</span>') + '</a>';
      }).join('') + '</div></section>' : '';
    var html = '<main class="cierre"><div style="display:flex;flex-direction:column;gap:10px"><span class="suave" style="font-size:14px">' + esc(m ? m.nombre : 'Todos los mazos') + '</span><h1>Sesión terminada</h1>' +
      '<p class="res">' + plural(c.n, 'tarjeta', 'tarjetas') + ' · ' + c.min + ' min · ' + c.bien + ' bien a la primera</p></div>' +
      '<section aria-labelledby="h-av" style="display:flex;flex-direction:column;gap:14px"><h2 class="rotulo" id="h-av" style="margin:0">Qué avanzó en el mapa</h2><div class="caja avance">' + filas + '</div></section>' + rev +
      '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><a class="btn on" href="#/" id="volver-inicio">Volver al inicio <kbd>Enter</kbd></a><button type="button" class="enlace gris" id="diez-mas" style="text-decoration:none;padding:0 20px">Seguir con 10 más</button></div></main>';
    pintar(html, 'cierre', function (e) { if (e.key === 'Enter' && !(e.target && e.target.closest && e.target.closest('button,a'))) { e.preventDefault(); location.hash = '#/'; } }, 'Sesión terminada');
    document.getElementById('diez-mas').onclick = function () { var op = c.op; M.darMas(op.mazo); iniciarSesion({ mazo: op.mazo }); };
    document.getElementById('volver-inicio').focus();
  }

  /* ════════ Diálogos ════════ */
  function cerrarDialogo() { document.querySelectorAll('.dialogo, .velo.alto').forEach(function (n) { n.remove(); }); dialogoAbierto = false; }
  var dialogoAbierto = false;
  function abrirDialogo(html) {
    cerrarDialogo();
    var v = document.createElement('div'); v.className = 'velo alto'; v.onclick = cerrarDialogo;
    var d = document.createElement('div'); d.className = 'dialogo'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.innerHTML = html;
    document.body.appendChild(v); document.body.appendChild(d);
    dialogoAbierto = true;
    return d;
  }
  function dialogoAgregar(id) {
    var m = M.mazo(id);
    var d = abrirDialogo('<h2>Agregar tarjetas a ' + esc(m.nombre) + '</h2><p>Las tarjetas viven en el archivo <code>mazos/' + esc(id) + '.js</code>, con el mismo formato del mazo SENA: temas con sus prerrequisitos y tarjetas con pregunta, opciones, respuesta, viñetas, error común, fuente e ideas clave.</p><p>Lo más fácil es pedirle a Claude que las escriba desde tu guía o tus apuntes. El motor no cambia: al guardar el archivo y recargar, aparece el mapa.</p><div class="fila"><button type="button" class="btn on" id="d-ok">Entendido <kbd>Esc</kbd></button></div>');
    d.querySelector('#d-ok').onclick = cerrarDialogo; d.querySelector('#d-ok').focus();
  }
  function dialogoSync() {
    var a = R.almacen.ajustes();
    var d = abrirDialogo('<h2>Ajustes</h2>' +
      '<label>Tu nombre, para el saludo<input id="d-nom" placeholder="Opcional" value="' + esc(a.nombre || '') + '"></label>' +
      '<p>Tu progreso se guarda en este navegador. Para verlo también en el celular, pon la dirección de tu Worker de Cloudflare y el mismo código personal en los dos dispositivos. Si los dejas vacíos, todo queda solo en este equipo.</p>' +
      '<label>Dirección del Worker<input id="d-url" placeholder="https://repaso-sync.tu-cuenta.workers.dev" value="' + esc(a.syncUrl || '') + '"></label>' +
      '<label>Código personal<input id="d-cod" placeholder="Mínimo 12 caracteres" value="' + esc(a.syncCodigo || '') + '"></label>' +
      '<p id="d-msg" role="status" style="min-height:22px"></p>' +
      '<div class="fila"><button type="button" class="enlace gris" id="d-gen">Generar código</button>' + (a.syncUrl ? '<button type="button" class="enlace gris" id="d-quitar">Desconectar</button>' : '') +
      '<button type="button" class="btn-sec" id="d-cancelar">Cancelar</button><button type="button" class="btn on" id="d-guardar">Guardar</button></div>');
    var msg = d.querySelector('#d-msg');
    d.querySelector('#d-cancelar').onclick = cerrarDialogo;
    d.querySelector('#d-gen').onclick = function () {
      var abc = 'abcdefghjkmnpqrstuvwxyz23456789', s = '', rnd = new Uint32Array(20);
      crypto.getRandomValues(rnd); for (var i = 0; i < 20; i++) { s += abc[rnd[i] % abc.length]; if (i % 5 === 4 && i < 19) s += '-'; }
      d.querySelector('#d-cod').value = s;
      msg.textContent = 'Anótalo: es lo que pones en el otro dispositivo.';
    };
    var q = d.querySelector('#d-quitar'); if (q) q.onclick = function () { var b = R.almacen.ajustes(); delete b.syncUrl; delete b.syncCodigo; delete b.syncCursor; delete b.syncUltima; R.almacen.guardarAjustes(b); R.sync.estado = 'local'; cerrarDialogo(); router(); };
    d.querySelector('#d-guardar').onclick = function () {
      var url = d.querySelector('#d-url').value.trim(), cod = d.querySelector('#d-cod').value.trim();
      var c = R.almacen.ajustes(); c.nombre = d.querySelector('#d-nom').value.trim(); R.almacen.guardarAjustes(c);
      if (!url && !cod) { cerrarDialogo(); router(); return; }
      if (!/^https:\/\//.test(url)) { msg.textContent = 'La dirección debe empezar por https://'; return; }
      if (cod.length < 12) { msg.textContent = 'El código debe tener al menos 12 caracteres.'; return; }
      msg.textContent = 'Probando la conexión…';
      R.sync.probar(url, cod).then(function () {
        var b = R.almacen.ajustes();
        if (b.syncCodigo !== cod || b.syncUrl !== url) { b.syncCursor = 0; R.almacen.eventos().forEach(function (e) { e.pend = 1; }); R.almacen.marcarSubidos([]); }
        b.syncUrl = url; b.syncCodigo = cod; R.almacen.guardarAjustes(b);
        cerrarDialogo(); router(); R.sync.sincronizar();
      }).catch(function (e) { msg.textContent = 'No se pudo conectar. Revisa la dirección. (' + e.message + ')'; });
    };
    d.querySelector('#d-nom').focus();
  }

  /* ════════ Enrutador y teclado ════════ */
  function router() {
    cerrarDialogo();
    var h = location.hash.replace(/^#\/?/, '').split('/');
    if (h[0] === 'mazo' && h[1]) return vistaMapa(h[1], h[2] === 'tema' ? h[3] : null);
    if (h[0] !== 'sesion') { pararAudio(); window.onresize = null; }
    if (h[0] === 'sesion') return vistaSesion();
    if (h[0] === 'creditos') return vistaCreditos();
    if (h[0] === 'cierre') return vistaCierre();
    if (ses && h[0] === '') ses = null;
    return vistaInicio();
  }

  document.addEventListener('keydown', function (e) {
    if (dialogoAbierto) { if (e.key === 'Escape') { e.preventDefault(); cerrarDialogo(); } return; }
    if (e.altKey) return;
    var t = e.target, escribiendo = t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT');
    if (escribiendo && !(e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey)))) return;
    if ((e.ctrlKey || e.metaKey) && e.key !== 'Enter') return;
    if (teclas) teclas(e);
  });
  window.addEventListener('hashchange', router);

  R.vistas = {
    syncCambio: function (hayNuevos) {
      var t = document.getElementById('txt-sync'); if (t) t.textContent = R.sync.texto();
      if (hayNuevos && (vista === 'inicio' || vista === 'mapa')) router();
    },
    _probar: {
      revisarIdeas: revisarIdeas,
      // abre una sesión con tarjetas elegidas, para las pruebas de pantalla
      sesion: function (claves) { ses = { op: {}, cola: claves, i: 0, inicio: Date.now(), antes: fotoTemas(), primera: {}, otraVez: {}, hechas: 0 }; prepararTarjeta(); if (location.hash === '#/sesion') vistaSesion(); else location.hash = '#/sesion'; }
    }
  };

  router();
  R.sync.sincronizar();
})();
