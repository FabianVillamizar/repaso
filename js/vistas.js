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
  var EJ = { variable: 'Mover una variable', cadena: 'Cadena de porqués', figura: 'Leer la figura', calculo: 'Cálculo por pasos', diagnostico: 'Diagnóstico', clasificar: 'Clasificar', orden: 'Ordenar pasos', tablero: 'Tablero' };   // ejercicios de varios pasos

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
      cuerpo + (m.tarjetas.some(function (c) { return c.tipo && !EJ[c.tipo]; }) ? '<footer class="pie-mazo"><span class="suave">Repaso · uso personal</span><a href="#/creditos">Créditos de imágenes y grabaciones</a></footer>' : '') + '</main>' +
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
    ses.modo = EJ[s.def.tipo] ? 'ej' : s.def.tipo ? (s.def.tipo === 'mapa' ? 'mapa' : 'mc') : (s.card ? 'es' : 'mc');
    ses.zonaTocada = null;
    if (s.def.audio !== audioSrc) pararAudio();
    soltarTablero();
    ses.fase = 'pregunta';
    ses.resp = '';
    ses.elegida = null; ses.verOps = false;
    ses.t0 = Date.now();
    ses.calificada = false;
    ses.exp = { texto: '', enviada: false };
    ses.ej = ses.modo === 'ej' ? (s.def.tipo === 'tablero' ? prepararTablero(s.def, s) : prepararEjercicio(s.def, s.n)) : null;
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
    if (ses.modo === 'ej' && ses.fase === 'pregunta') {
      var te = (M.mazo(c.mazo).corto || '') + ' · ' + (ses.i + 1) + ' de ' + ses.cola.length;
      return { variable: vistaVariable, cadena: vistaCadena, figura: vistaFigura, calculo: vistaCalculo, diagnostico: vistaDiagnostico, clasificar: vistaClasificar, orden: vistaOrden, tablero: vistaTablero }[c.tipo](te);
    }
    if (c.tipo && ses.modo !== 'ej') {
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
  function salirSesion() { pararAudio(); soltarTablero(); if (ses && ses.hechas) return terminar(); ses = null; location.hash = '#/'; }

  /* 4 · opción múltiple */
  function vistaOpcion(titulo) {
    var c = ses.def, resp = ses.elegida != null;
    if (M.mazo(c.mazo).abierta && !resp && !ses.verOps) return vistaPrimero(titulo);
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
      (ses.verOps && ses.resp ? '<div class="tu-resp"><b>Lo que respondiste</b><span>' + esc(ses.resp) + '</span></div>' : '') +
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
  /* 4b · en los mazos con `abierta`, la pregunta sale primero sola para responder de memoria */
  function vistaPrimero(titulo) {
    var c = ses.def;
    var html = barraSesion() + '<main class="ses">' + chipsTarjeta(c) + '<h1 class="pregunta">' + esc(c.p) + '</h1>' +
      '<div class="campo"><label for="resp">Respóndela en voz alta o escríbela antes de ver las opciones</label><textarea id="resp" class="resp" placeholder="Escribir es opcional…">' + esc(ses.resp || '') + '</textarea></div>' +
      '<div class="acciones" style="justify-content:flex-end"><button type="button" class="btn on" id="ver-ops">Ver opciones <kbd>Enter</kbd></button></div></main>';
    pintar(html, 'sesion', function (e) {
      if (e.key === 'Enter' && !e.shiftKey && !e.repeat && !(e.target && e.target.id === 'salir')) { e.preventDefault(); verOpciones(); }
    }, titulo);
    enlazarSalir();
    var ta = document.getElementById('resp');
    ta.oninput = function () { ses.resp = ta.value; };
    document.getElementById('ver-ops').onclick = verOpciones;
  }
  function verOpciones() {
    ses.resp = document.getElementById('resp').value.trim(); ses.verOps = true; vistaSesion();
    // el foco va al grupo y no a una opción, para que un Enter sostenido no responda solo
    var g = app.querySelector('.opciones'); if (g) { g.tabIndex = -1; g.style.outline = 'none'; g.focus({ preventScroll: true }); }
  }
  function elegir(i) {
    if (ses.elegida != null) return;
    ses.elegida = i;
    var g = ses.opciones[i].ok ? 3 : 1;
    calificar(g);
    vistaSesion();
  }

  /* ════════ Ejercicios de varios pasos ════════
     El ejercicio cambia en cada repaso: la variante, el eslabón de arranque y la forma de preguntar
     salen del número de veces que se ha respondido la tarjeta. */
  function opcionesDe(lista) { return barajar(lista.map(function (t, i) { return { txt: t, ok: i === 0 }; })); }
  function prepararEjercicio(c, veces) {
    if (c.tipo === 'variable') {
      var mod = R.modelos[c.modelo](c.variantes[veces % c.variantes.length]);
      return { mod: mod, paso: 'predice', x: mod.desde, a: null, c: null, opsA: opcionesDe(mod.predice.o), opsC: opcionesDe(mod.comprueba.o), resumen: '' };
    }
    if (c.tipo === 'figura') return { mod: R.modelos[c.modelo](c.variantes[veces % c.variantes.length]), s: { sel: null, zoom: false, fin: false }, resumen: '' };
    if (c.tipo === 'calculo') {
      var mc = R.modelos[c.modelo](c.variantes[veces % c.variantes.length]);
      return { mod: mc, i: 0, val: [], uni: [], res: [], pista: false, unidades: mc.pasos.map(function (p) { return barajar(p.u); }), resumen: '' };
    }
    if (c.tipo === 'diagnostico') {
      var vd = c.variantes[veces % c.variantes.length];
      return { v: vd, causas: barajar(Object.keys(vd.causas)), mide: barajar(vd.mide.map(function (x, i) { return i; })), usadas: [], tachadas: [], modo: 'mide', causa: null, prueba: null, resumen: '' };
    }
    if (c.tipo === 'clasificar') {
      var vc = c.variantes[veces % c.variantes.length];
      return { v: vc, fichas: barajar(vc.fichas), en: {}, sel: null, fin: false, resumen: '' };
    }
    if (c.tipo === 'orden') {
      var fila = c.orden.map(function (x, i) { return i; }), mezcla;
      do { mezcla = barajar(fila); } while (mezcla.join() === fila.join());
      return { lista: mezcla, orden: [], fin: false, resumen: '' };
    }
    var n = c.pasos.length, repaso = veces > 0;
    // en los repasos a veces arranca más adelante, y lo anterior queda a la vista como dato
    var ini = repaso ? Math.min([0, 0, 1, 0, 2][veces % 5], n - 2) : 0;
    return {
      repaso: repaso, ini: ini, i: ini, fin: false, visto: false, texto: '', res: {}, eleg: {}, resumen: '',
      preg: c.pasos.map(function (p) { return repaso && p.contraste && veces % 2 === 0 ? p.contraste : p.q; }),
      ops: c.pasos.map(function (p) { return opcionesDe(p.o); })
    };
  }
  function chipsEjercicio(c) {
    var t = M.mazo(c.mazo).temas.find(function (x) { return x.id === c.tema; });
    return '<div class="chips"><span class="chip">' + esc(t.nombre) + '</span><span class="chip ' + (ses.nueva ? 'nueva' : 'repaso') + '">' + EJ[c.tipo] + '</span></div>';
  }
  function botonesOpcion(ops, elegida) {
    var resp = elegida != null;
    return '<div class="opciones" role="group" aria-label="Opciones">' + ops.map(function (o, i) {
      var cls = '', marca = '';
      if (resp) {
        if (o.ok) { cls = 'correcta'; marca = '<span class="marca">' + I.check(16) + 'Correcta</span>'; }
        else if (i === elegida) { cls = 'incorrecta'; marca = '<span class="marca">' + I.x(15) + 'Tu respuesta</span>'; }
        else cls = 'apagada';
      }
      return '<button type="button" class="op ' + cls + '" data-op="' + i + '"' + (resp ? ' disabled' : '') + '><kbd>' + (i + 1) + '</kbd><span class="tx">' + esc(o.txt) + '</span>' + marca + '</button>';
    }).join('') + '</div>';
  }
  function moverFoco(e) {
    var bs = [].slice.call(app.querySelectorAll('[data-op]:not([disabled])'));
    if (!bs.length) return;
    e.preventDefault();
    var k = bs.indexOf(document.activeElement);
    bs[k < 0 ? 0 : (k + (e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length].focus();
  }
  function cierreEjercicio(ok, linea) {
    return '<div class="retro ' + (ok ? 'bien' : 'mal') + '" role="status"><b>' + (ok ? I.check(16) + 'Correcto' : I.x(15) + 'Incorrecto') + '</b><span>' + esc(linea) + '</span></div>';
  }
  function accionesEjercicio() {
    return '<div class="acciones"><button type="button" class="btn-sec" id="ver-exp">Ver explicación <kbd>E</kbd></button><button type="button" class="btn on" id="siguiente">Siguiente <kbd>Enter</kbd></button></div>';
  }
  function verReverso() { ses.fase = 'reverso'; vistaSesion(); }
  function enfocar(id) {
    var b = document.getElementById(id); if (!b) return;
    b.focus({ preventScroll: true });
    if (b.getBoundingClientRect().bottom > innerHeight) b.scrollIntoView({ block: 'end' });
  }

  /* 9 · mover una variable: predecir, mover y comprobar */
  function vistaVariable(titulo) {
    var c = ses.def, ej = ses.ej, m = ej.mod, paso = ej.paso, fin = paso === 'fin';
    var numPaso = paso === 'predice' ? 1 : paso === 'mueve' ? 2 : 3;
    var frac = function (x) { return (x - m.min) / (m.max - m.min); };
    var fmt = function (x) { return x.toFixed(1).replace('.', ','); };
    var cuerpo, boton = '';
    if (paso === 'predice') {
      cuerpo = '<h1 class="pregunta">' + esc(m.predice.p) + '</h1>' + botonesOpcion(ej.opsA, ej.a);
      if (ej.a != null) { cuerpo += '<p class="ej-fb" role="status"><b>' + (ej.opsA[ej.a].ok ? 'Correcto.' : 'No era esa.') + '</b> ' + esc(m.predice.r) + '</p>'; boton = 'Mover el ' + m.variable; }
    } else if (paso === 'mueve') {
      cuerpo = '<p class="ej-fb">' + esc(m.instruccion) + '</p>'; boton = 'Seguir';
    } else {
      cuerpo = '<h1 class="pregunta">' + esc(m.comprueba.p) + '</h1>' + botonesOpcion(ej.opsC, ej.c);
      if (fin) {
        var okA = ej.opsA[ej.a].ok, okC = ej.opsC[ej.c].ok;
        cuerpo += cierreEjercicio(okA && okC, okA && okC ? m.bien : okC ? 'Aquí acertaste, pero fallaste la predicción. ' + m.predice.r : m.comprueba.r) + accionesEjercicio();
      }
    }
    var marcas = paso === 'predice' ? '' : m.marcas.map(function (k, i) {
      var p = frac(k.x), tf = p < 0.15 ? '-10px' : p > 0.8 ? 'calc(-100% + 10px)' : '-50%', izq = 'left:calc(10px + (100% - 20px) * ' + p.toFixed(4) + ')';
      return '<i style="' + izq + '"></i><span class="mt' + (i ? ' abajo' : '') + '" style="' + izq + ';transform:translateX(' + tf + ')">' + esc(k.t) + '</span>';
    }).join('');
    var html = barraSesion() + '<main class="ses ej-var">' + chipsEjercicio(c) + '<div class="ej-dos"><section class="ej-escena" aria-label="Modelo">' +
      '<div class="escena" id="escena" role="img">' + m.escena() + '</div><p class="ej-nota">' + esc(m.nota) + '</p>' +
      (paso === 'predice' ? '' : '<div class="lecturas" id="lecturas"></div>') +
      '<div class="desliza"><div class="desliza-cab"><label for="var">' + esc(m.variable) + '</label><output for="var" id="var-n"></output></div>' +
      '<div class="riel">' + marcas + '<input id="var" type="range" min="' + m.min + '" max="' + m.max + '" step="' + m.paso + '" value="' + ej.x + '"' + (paso === 'mueve' ? '' : ' disabled') + '></div>' +
      '<div class="escala" aria-hidden="true">' + m.escala.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>' +
      (paso === 'predice' ? '<span class="ej-nota">El deslizador se desbloquea cuando respondas.</span>' : '') + '</div></section>' +
      '<section class="ej-pregunta"><span class="rotulo">Paso ' + numPaso + ' de 3 · ' + (numPaso === 1 ? 'Predice' : numPaso === 2 ? 'Mueve el ' + esc(m.variable) : 'Comprueba') + '</span>' + cuerpo +
      (boton ? '<button type="button" class="btn on ej-btn" id="seguir">' + esc(boton) + ' <kbd>Enter</kbd></button>' : '') + '</section></div></main>';
    pintar(html, 'sesion', function (e) {
      var pide = paso === 'predice' ? ej.a == null : paso === 'comprueba';
      if (pide && /^[1-9]$/.test(e.key) && +e.key <= 3) { e.preventDefault(); elegirPaso(+e.key - 1); }
      else if (pide && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) moverFoco(e);
      else if (e.key === 'Enter' && fin) { e.preventDefault(); siguiente(); }
      else if (e.key === 'Enter' && boton) { e.preventDefault(); seguir(); }
      else if (fin && (e.key === 'e' || e.key === 'E')) { e.preventDefault(); verReverso(); }
    }, titulo);
    enlazarSalir();
    var escena = document.getElementById('escena'), inp = document.getElementById('var');
    function mostrar(x) {
      m.mover(escena, x);
      document.getElementById('var-n').textContent = fmt(x);
      inp.setAttribute('aria-valuetext', m.variable + ' ' + fmt(x));
      var l = document.getElementById('lecturas');
      if (l) l.innerHTML = m.lecturas(x).map(function (k) { return '<div><span class="lt">' + esc(k.t) + '</span><b>' + (k.s ? '<i aria-hidden="true">' + k.s + '</i>' : '') + esc(k.v) + '</b>' + (k.n ? '<span class="ln">' + esc(k.n) + '</span>' : '') + '</div>'; }).join('');
    }
    mostrar(ej.x);
    inp.oninput = function () { ej.x = +inp.value; mostrar(ej.x); };
    function seguir() {
      if (paso === 'predice') ej.paso = 'mueve'; else { ej.paso = 'comprueba'; ej.x = m.comprobar; }
      vistaSesion();
      if (ej.paso === 'mueve' && innerWidth > 760) document.getElementById('var').focus({ preventScroll: true });
      if (innerWidth <= 760) window.scrollTo(0, 0);
    }
    function elegirPaso(i) {
      if (paso === 'predice') { if (ej.a != null) return; ej.a = i; vistaSesion(); enfocar('seguir'); return; }
      ej.c = i; ej.paso = 'fin';
      var okA = ej.opsA[ej.a].ok, okC = ej.opsC[i].ok;
      ej.resumen = 'Predicción ' + (okA ? 'correcta' : 'fallada') + ' · comprobación ' + (okC ? 'correcta' : 'fallada');
      calificar(okA && okC ? 3 : 1);
      vistaSesion(); enfocar('siguiente');
    }
    app.querySelectorAll('[data-op]').forEach(function (b) { b.onclick = function () { elegirPaso(+b.dataset.op); }; });
    var sg = document.getElementById('seguir'); if (sg) sg.onclick = seguir;
    if (fin) { document.getElementById('ver-exp').onclick = verReverso; document.getElementById('siguiente').onclick = siguiente; }
  }

  /* 10 · cadena de porqués */
  function vistaCadena(titulo) {
    var c = ses.def, ej = ses.ej, n = c.pasos.length, i = ej.i, p = c.pasos[i];
    var hechos = '';
    for (var k = 0; k < (ej.fin ? n : i); k++) {
      var dado = k < ej.ini, ok = ej.res[k], q = c.pasos[k];
      var palabra = dado ? 'Dado' : ej.repaso ? (ok ? 'La sabías' : 'No la sabías') : ok ? 'Acertado' : 'Fallado';
      hechos += '<li class="' + (dado ? 'dado' : ok ? 'si' : 'no') + '"><span class="bola">' + (dado ? k + 1 : ok ? I.check(13) : I.x(12)) + '</span><div><span class="cq">' + (k + 1) + ' · ' + esc(ej.preg[k]) + '</span><b>' + esc(q.o[0]) + '</b>' +
        '<span class="cp">' + palabra + (!dado && !ok && ej.eleg[k] != null ? ' <em>Elegiste ' + esc(ej.ops[k][ej.eleg[k]].txt) + '</em>' : '') + '</span></div></li>';
    }
    var actual = '', faltan = n - i - 1;
    if (!ej.fin) {
      var dentro;
      if (!ej.repaso) {
        var el = ej.eleg[i];
        dentro = botonesOpcion(ej.ops[i], el);
        if (el != null) dentro += '<p class="ej-fb" role="status"><b>' + (ej.res[i] ? 'Correcto.' : 'No era esa.') + '</b> ' + esc(p.por) + '</p><button type="button" class="btn on ej-btn" id="seguir">' + (faltan ? 'Siguiente eslabón' : 'Ver la cadena completa') + ' <kbd>Enter</kbd></button>';
      } else if (!ej.visto) {
        dentro = '<div class="campo"><label for="resp">Tu respuesta, en una frase</label><textarea id="resp" class="resp corta" placeholder="Escribe tu respuesta…">' + esc(ej.texto) + '</textarea></div><button type="button" class="btn on ej-btn" id="seguir">Ver respuesta <kbd>Enter</kbd></button>';
      } else {
        dentro = '<div class="tu-resp"><b>Tu respuesta</b><span>' + (ej.texto.trim() ? esc(ej.texto) : 'No escribiste nada.') + '</span></div><div class="ej-resp"><b>Respuesta</b><strong>' + esc(p.o[0]) + '</strong><span>' + esc(p.por) + '</span></div>' +
          '<div class="ej-par"><button type="button" class="btn-sec" data-sabia="0">No la sabía <kbd>1</kbd></button><button type="button" class="btn on" data-sabia="1">La sabía <kbd>2</kbd></button></div>';
      }
      actual = '<section class="eslabon" aria-label="Eslabón actual"><span class="rotulo">Eslabón ' + (i + 1) + ' de ' + n + '</span><h2>' + esc(ej.preg[i]) + '</h2>' + dentro + '</section>' +
        (faltan ? '<div class="faltan"><span aria-hidden="true">' + Array(faltan + 1).join('<i></i>') + '</span>' + (faltan === 1 ? 'Falta 1 eslabón' : 'Faltan ' + faltan + ' eslabones') + '</div>' : '');
    } else {
      actual = cierreEjercicio(ej.bien === ej.de, ej.bien === ej.de ? 'Armaste la cadena sin fallar.' : 'Acertaste ' + ej.bien + ' de ' + ej.de + ' eslabones. ' + (ej.de - ej.bien > 1 ? 'Repasa los que quedaron marcados.' : 'Repasa el que quedó marcado.')) +
        '<button type="button" class="btn-borde ej-completo" id="decirlo">Decirlo completo</button>' + accionesEjercicio();
    }
    var html = barraSesion() + '<main class="ses ej-cad">' + chipsEjercicio(c) + '<div class="jurado"><span class="rotulo">Pregunta del jurado</span><h1>' + esc(c.p) + '</h1></div>' +
      (hechos ? '<ol class="cadena' + (ej.fin ? ' completa' : '') + '">' + hechos + '</ol>' : '') + actual + '</main>';
    pintar(html, 'sesion', function (e) {
      var num = /^[1-9]$/.test(e.key) ? +e.key - 1 : -1;
      if (ej.fin) { if (e.key === 'Enter') { e.preventDefault(); siguiente(); } else if (e.key === 'e' || e.key === 'E') { e.preventDefault(); verReverso(); } return; }
      if (ej.repaso) {
        if (!ej.visto && e.key === 'Enter') { e.preventDefault(); revelar(); }
        else if (ej.visto && (num === 0 || num === 1)) { e.preventDefault(); anotar(num === 1); }
        return;
      }
      if (ej.eleg[i] == null) { if (num >= 0 && num < ej.ops[i].length) { e.preventDefault(); elegirEslabon(num); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') moverFoco(e); }
      else if (e.key === 'Enter') { e.preventDefault(); avanzar(); }
    }, titulo);
    enlazarSalir();
    function elegirEslabon(j) { if (ej.eleg[i] != null) return; ej.eleg[i] = j; ej.res[i] = ej.ops[i][j].ok; vistaSesion(); enfocar('seguir'); }
    function revelar() { ej.visto = true; vistaSesion(); }
    function anotar(si) { ej.res[i] = si; avanzar(); }
    function avanzar() {
      if (i + 1 < n) { ej.i++; ej.visto = false; ej.texto = ''; vistaSesion(); }
      else {
        ej.fin = true; ej.de = n - ej.ini; ej.bien = 0;
        for (var j = ej.ini; j < n; j++) if (ej.res[j]) ej.bien++;
        ej.resumen = ej.bien + ' de ' + ej.de + ' eslabones';
        calificar(ej.bien === ej.de ? 3 : 1);
        vistaSesion();
      }
      var s = app.querySelector(ej.fin ? '.jurado' : '.eslabon'); if (s) s.scrollIntoView({ block: ej.fin ? 'start' : 'nearest' });
    }
    app.querySelectorAll('[data-op]').forEach(function (b) { b.onclick = function () { elegirEslabon(+b.dataset.op); }; });
    app.querySelectorAll('[data-sabia]').forEach(function (b) { b.onclick = function () { anotar(b.dataset.sabia === '1'); }; });
    var sg = document.getElementById('seguir'); if (sg) sg.onclick = ej.repaso ? revelar : avanzar;
    var ta = document.getElementById('resp');
    if (ta) {
      ta.focus({ preventScroll: true });
      ta.oninput = function () { ej.texto = ta.value; };
      ta.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.stopPropagation(); revelar(); } };
    }
    if (ej.fin) {
      document.getElementById('decirlo').onclick = function () { ses.fase = 'explica'; vistaSesion(); window.scrollTo(0, 0); };
      document.getElementById('ver-exp').onclick = verReverso; document.getElementById('siguiente').onclick = siguiente;
    }
  }

  /* 11 · leer una figura: tocar, corregir y confirmar */
  function vistaFigura(titulo) {
    var c = ses.def, ej = ses.ej, m = ej.mod, s = ej.s, T = innerWidth > 760 ? { w: 620, h: 400 } : { w: 358, h: 270 };
    var hay = s.sel != null, ok = s.fin && m.ok(s.sel);
    var html = barraSesion() + '<main class="ses ej-var ej-fig">' + chipsEjercicio(c) + '<div class="ej-dos"><section class="ej-escena">' +
      '<div class="figura' + (s.fin ? ' fija' : '') + '" id="figura" role="img" aria-label="' + esc(m.aria) + '" style="aspect-ratio:' + T.w + '/' + T.h + '">' + m.dibujar(T, s) + '</div><p class="ej-nota">' + esc(m.nota) + '</p></section>' +
      '<section class="ej-pregunta"><h1 class="pregunta">' + esc(m.p) + '</h1><p class="ej-ctx">' + esc(m.ctx) + '</p>' +
      '<div class="fig-ctl"><span class="ficha' + (hay && !s.fin ? ' on' : '') + '" role="status">' + esc(hay ? m.ficha(s.sel) : m.vacio) + '</span><span class="fig-bts">' +
      (s.fin ? '' : '<button type="button" class="btn-suave cuad" id="ant" aria-label="Señal anterior">‹</button><button type="button" class="btn-suave cuad" id="sig" aria-label="Señal siguiente">›</button>') +
      (m.zoom ? '<button type="button" class="btn-suave" id="zoom">' + m.zoom[s.zoom ? 1 : 0] + '</button>' : '') + '</span></div>' +
      (s.fin ? cierreEjercicio(ok, m.linea(s.sel)) + accionesEjercicio()
        : hay ? '<button type="button" class="btn on ej-btn" id="seguir">Confirmar <kbd>Enter</kbd></button>' : '<p class="ej-nota">Toca la figura. Puedes corregir antes de confirmar.</p>') +
      '</section></div></main>';
    pintar(html, 'sesion', function (e) {
      if (!s.fin && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); mover(e.key === 'ArrowLeft' ? -1 : 1); }
      else if (e.key === 'Enter' && s.fin) { e.preventDefault(); siguiente(); }
      else if (e.key === 'Enter' && hay && !(e.target && /^(ant|sig|zoom)$/.test(e.target.id))) { e.preventDefault(); confirmar(); }
      else if (s.fin && (e.key === 'e' || e.key === 'E')) { e.preventDefault(); verReverso(); }
    }, titulo);
    enlazarSalir();
    function mover(n, foco) { s.sel = m.vecino(s, n); vistaSesion(); if (foco) document.getElementById(foco).focus({ preventScroll: true }); }
    function confirmar() {
      s.fin = true; var bien = m.ok(s.sel);
      ej.resumen = m.ficha(s.sel) + (bien ? ' · correcta' : ' · no era esa');
      calificar(bien ? 3 : 1); vistaSesion(); enfocar('siguiente');
    }
    if (!s.fin) {
      document.getElementById('figura').onclick = function (e) {
        var q = this.getBoundingClientRect(); s.sel = m.tocar(T, s, (e.clientX - q.left) / q.width * T.w, (e.clientY - q.top) / q.height * T.h); vistaSesion(); enfocar('seguir');
      };
      document.getElementById('ant').onclick = function () { mover(-1, 'ant'); };
      document.getElementById('sig').onclick = function () { mover(1, 'sig'); };
      var sg = document.getElementById('seguir'); if (sg) sg.onclick = confirmar;
    } else { document.getElementById('ver-exp').onclick = verReverso; document.getElementById('siguiente').onclick = siguiente; }
    var z = document.getElementById('zoom'); if (z) z.onclick = function () { s.zoom = !s.zoom; if (!s.fin && !m.cabe(s)) s.sel = null; vistaSesion(); };
  }

  /* 12 · cálculo por pasos: cada paso se revisa y el siguiente sigue con el valor correcto */
  function numero(t) {
    t = String(t == null ? '' : t).replace(/\s/g, '').replace('−', '-');
    if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.');
    return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? parseFloat(t) : NaN;
  }
  function revisarPaso(p, texto, unidad) {
    var v = numero(texto), u = p.u.find(function (x) { return x[0] === unidad; }), igual = function (a, b) {
      if (Math.abs(a - b) <= Math.abs(b) * 0.012) return true;
      /* También vale el valor bien redondeado a dos cifras, como 1,5 en vez de 1,47. */
      return a > 0 && Number(a.toPrecision(2)) === a && Math.abs(a - b) <= Math.pow(10, Math.floor(Math.log10(b)) - 1) * 0.5001;
    };
    if (u[1] && igual(v, p.x * u[1])) return { ok: true };
    if (igual(v, p.x)) return { ok: false, msg: 'El número está bien, pero la unidad es ' + p.u[0][0] + '.' };
    return { ok: false, msg: p.error(v) || 'Revisa la cuenta. Se usa ' + p.pista + '.' };
  }
  function vistaCalculo(titulo) {
    var c = ses.def, ej = ses.ej, m = ej.mod, n = m.pasos.length, i = ej.i, fin = i >= n;
    var bienDe = function (p) { return p.x.toFixed(p.d).replace('.', ',') + ' ' + p.u[0][0]; };
    var pasos = m.pasos.map(function (p, k) {
      var h = '<h2><span>Paso ' + (k + 1) + '</span> ' + esc(p.q) + '</h2>';
      if (k > i) h += '<p class="ej-nota">Se abre al terminar el paso ' + k + '</p>';
      else if (k < i) {
        var r = ej.res[k], mio = esc(ej.val[k] + ' ' + ej.uni[k]);
        h += '<div class="vals"><span class="val ' + (r.ok ? 'si' : 'no') + '">' + (r.ok ? I.check(15) : I.x(14)) + mio + '</span>' + (r.ok ? '' : '<span class="val era">' + I.check(14) + bienDe(p) + '</span>') + '</div>' +
          (r.ok ? '' : '<p class="calc-msg">' + esc(r.msg) + '</p>' + (k < n - 1 ? '<p class="ej-nota">El paso ' + (k + 2) + ' sigue con ' + bienDe(p) + '.</p>' : ''));
      } else {
        h += '<label for="num">Número</label><input id="num" type="text" inputmode="decimal" autocomplete="off" placeholder="Escribe el número" value="' + esc(ej.val[k] || '') + '">' +
          '<div class="unis" role="group" aria-label="Unidad">' + ej.unidades[k].map(function (u) { return '<button type="button" data-u="' + esc(u[0]) + '" aria-pressed="' + (ej.uni[k] === u[0]) + '">' + esc(u[0]) + '</button>'; }).join('') + '</div>' +
          '<p class="calc-pista" id="pista"' + (ej.pista ? '' : ' hidden') + '>' + esc(mayus(p.pista)) + '</p><div class="calc-bts"><button type="button" class="btn-sec" id="ver-pista">' + (ej.pista ? 'Ocultar pista' : 'Pista') + '</button><button type="button" class="btn on" id="seguir">Comprobar paso <kbd>Enter</kbd></button></div>';
      }
      return '<section class="paso' + (k === i ? ' actual' : '') + '" aria-label="Paso ' + (k + 1) + '">' + h + '</section>';
    }).join('');
    var bien = ej.res.filter(function (r) { return r.ok; }).length, malo = -1;
    ej.res.forEach(function (r, k) { if (!r.ok && malo < 0) malo = k; });
    var html = barraSesion() + '<main class="ses ej-calc">' + chipsEjercicio(c) + '<h1 class="problema">' + esc(m.p) + '</h1>' +
      '<dl class="datos">' + m.datos.map(function (d) { return '<div><dt>' + esc(d[0]) + '</dt><dd>' + esc(d[1]) + '</dd></div>'; }).join('') + '</dl>' + pasos +
      (fin ? cierreEjercicio(bien === n, bien === n ? m.bien : bien + ' de ' + n + ' pasos bien. En el paso ' + (malo + 1) + ', ' + ej.res[malo].msg.charAt(0).toLowerCase() + ej.res[malo].msg.slice(1) + ' El resultado es ' + m.final + '.') + accionesEjercicio() : '') + '</main>';
    pintar(html, 'sesion', function (e) {
      if (fin) { if (e.key === 'Enter') { e.preventDefault(); siguiente(); } else if (e.key === 'e' || e.key === 'E') { e.preventDefault(); verReverso(); } }
    }, titulo);
    enlazarSalir();
    if (fin) { document.getElementById('ver-exp').onclick = verReverso; document.getElementById('siguiente').onclick = siguiente; return; }
    var inp = document.getElementById('num'), bt = document.getElementById('seguir');
    function listo() { bt.disabled = isNaN(numero(inp.value)) || !ej.uni[i]; }
    function comprobarPaso() {
      if (bt.disabled) { var u = app.querySelector('[data-u]'); if (!isNaN(numero(inp.value)) && u) u.focus(); return; }
      ej.val[i] = inp.value.trim(); ej.res[i] = revisarPaso(m.pasos[i], ej.val[i], ej.uni[i]); ej.i++; ej.pista = false;
      var acaba = ej.i >= n;
      if (acaba) { var b = ej.res.filter(function (r) { return r.ok; }).length; ej.resumen = b + ' de ' + n + ' pasos bien'; calificar(b === n ? 3 : 1); }
      vistaSesion();
      if (acaba) { enfocar('siguiente'); return; }
      if (innerWidth > 760) enfocar('num'); else { var s = app.querySelectorAll('.paso')[ej.i - 1]; window.scrollTo(0, s.getBoundingClientRect().top + scrollY - 80); }
    }
    inp.oninput = function () { ej.val[i] = inp.value; listo(); };
    inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); comprobarPaso(); } };
    app.querySelectorAll('[data-u]').forEach(function (b) { b.onclick = function () { ej.uni[i] = b.dataset.u; app.querySelectorAll('[data-u]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); listo(); }; });
    document.getElementById('ver-pista').onclick = function () { ej.pista = !ej.pista; document.getElementById('pista').hidden = !ej.pista; this.textContent = ej.pista ? 'Ocultar pista' : 'Pista'; };
    bt.onclick = comprobarPaso; listo();
    if (i === 0 && innerWidth > 760) inp.focus({ preventScroll: true });
  }

  /* 16 · tablero: responder en papel o en pantalla, contestarle al jurado y compararse con la solución.
     Mientras se responde no se ve el tema. La variante cambia solo después de acertar. */
  var IT = {
    lapiz: '<path d="M4 20l1.2-4.6L16.4 4.2a1.7 1.7 0 0 1 2.4 0l1 1a1.7 1.7 0 0 1 0 2.4L8.6 18.8 4 20z"/><path d="M14.5 6.2l3.3 3.3"/>',
    borrador: '<path d="M8.5 20H20"/><path d="M4.6 14.2l9.6-9.6a1.9 1.9 0 0 1 2.7 0l2.9 2.9a1.9 1.9 0 0 1 0 2.7L10.6 19.4a2 2 0 0 1-2.8 0l-3.2-3.2a1.4 1.4 0 0 1 0-2z"/><path d="M9.8 9l5.4 5.4"/>',
    deshacer: '<path d="M8 5L4 9l4 4"/><path d="M4.5 9H14a5.5 5.5 0 0 1 0 11H9"/>',
    limpiar: '<path d="M5 7h14"/><path d="M9.5 7V4.8h5V7"/><path d="M7 7l.8 12.2h8.4L17 7"/>',
    reloj: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.6 1.8"/><path d="M9.5 2.8h5"/>'
  };
  function icoT(k, w) { return '<svg aria-hidden="true" width="' + w + '" height="' + w + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + IT[k] + '</svg>'; }
  var JURADO_CARA = '<svg class="tb-cara" aria-hidden="true" width="112" height="112" viewBox="0 0 120 120" fill="none" stroke="#1F2421" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="60" r="58" fill="#FBF9F4" stroke="#D9D1C2" stroke-width="1.5"/><path d="M22 103c3-16 15-22 28-25 3 6 17 6 20 0 13 3 25 9 28 25" fill="#E3ECEC"/><path d="M50 78l10 13 10-13"/><path d="M60 91v20"/><path d="M51 70v8M69 70v8"/><path d="M41 46c0 17 8 28 19 28s19-11 19-28" fill="#FFFDF8"/><path d="M41 48c-2-19 7-27 19-27s21 8 19 27c-3-6-5-11-6-14-9 3-19 2-26-1-2 4-4 9-6 15z" fill="#3B3F3A" stroke="#3B3F3A"/><rect x="44.5" y="46" width="13" height="9" rx="3"/><rect x="62.5" y="46" width="13" height="9" rx="3"/><path d="M57.5 49.5h5"/><path d="M46 42.5h9M65 42.5h9" stroke-width="1.8"/><path d="M60 54v6.5h-2.5" stroke-width="1.6"/><path d="M54.5 66.5h11"/></svg>';

  /* s es el estado de la tarjeta. Tras un fallo repite la variante y el jurado pregunta por lo que faltó. */
  function prepararTablero(c, s) {
    var v = c.variantes[s.bien % c.variantes.length], falla = s.ultG === 1 && s.ultX || [];
    var ins = falla.map(function (i) { return v.criterios[i]; }).find(function (x) { return x && x.jurado; });
    return { v: v, jur: ins ? ins.jurado : v.jurado, insiste: !!ins, fase: 'pregunta', t0: Date.now(), t: null, trazos: [], hist: [], her: 'lapiz', limpio: false,
      rec: 'off', recT0: 0, rt: 0, audio: null, resp: {}, activo: null, grande: 'sol', masAbierto: false, resumen: '' };
  }
  var tb = { flujo: null, mr: null, son: null, url: null, tic: null, luz: null, ocultarT: false };
  function soltarMicro() { if (tb.flujo) { tb.flujo.getTracks().forEach(function (t) { t.stop(); }); tb.flujo = null; } }
  function soltarLuz() { if (tb.luz) { tb.luz.then(function (l) { if (l) l.release().catch(function () {}); }); tb.luz = null; } }
  /* Apaga micrófono, audio y cronómetro. Se llama al salir y al cambiar de tarjeta. La grabación se pierde a propósito. */
  function soltarTablero() {
    if (tb.mr) { tb.mr.onstop = null; if (tb.mr.state !== 'inactive') tb.mr.stop(); tb.mr = null; }
    soltarMicro(); soltarLuz();
    if (tb.son) { tb.son.pause(); tb.son = null; }
    if (tb.url) { URL.revokeObjectURL(tb.url); tb.url = null; }
    clearInterval(tb.tic); tb.tic = null;
  }
  function pararVoz(ej) {
    if (ej.rec !== 'on') return;
    ej.rt = Math.max(1, (Date.now() - ej.recT0) / 1000); ej.rec = 'ok';
    if (tb.mr && tb.mr.state !== 'inactive') tb.mr.stop();
  }
  function grabarVoz(ej) {
    var md = navigator.mediaDevices;
    if (ej.rec === 'pide') return;
    if (!md || !md.getUserMedia || typeof MediaRecorder === 'undefined') { ej.rec = 'no'; repintar(); return; }
    ej.rec = 'pide'; repintar();
    var aqui = function () { return ses && ses.ej === ej && (ej.fase === 'pregunta' || ej.fase === 'dibujar'); };
    md.getUserMedia({ audio: true }).then(function (fl) {
      if (!aqui()) { fl.getTracks().forEach(function (t) { t.stop(); }); ej.rec = 'off'; return; }
      var mr = new MediaRecorder(fl), ped = [];
      tb.flujo = fl; tb.mr = mr;
      mr.ondataavailable = function (e) { if (e.data && e.data.size) ped.push(e.data); };
      mr.onstop = function () {
        soltarMicro(); tb.mr = null;
        if (ej.rec === 'on') { ej.rt = Math.max(1, (Date.now() - ej.recT0) / 1000); ej.rec = 'ok'; }   // el sistema cortó el micrófono
        if (tb.url) URL.revokeObjectURL(tb.url);
        tb.son = null; tb.url = ej.audio = ped.length ? URL.createObjectURL(new Blob(ped, { type: mr.mimeType || 'audio/webm' })) : null;
        if (ses && ses.ej === ej && !tb.trazando) repintar();
      };
      ej.audio = null; ej.recT0 = Date.now(); ej.rec = 'on'; mr.start(500);
      if (!tb.trazando) repintar();
    }).catch(function () { soltarMicro(); ej.rec = 'no'; if (aqui() && !tb.trazando) repintar(); });
  }
  function segundosT(ej) { return ej.t != null ? ej.t : (Date.now() - ej.t0) / 1000; }

  function vistaTablero(titulo) {
    var c = ses.def, ej = ses.ej, v = ej.v, T = R.tablero, rico = T.rico, fase = ej.fase, m = M.mazo(c.mazo);
    var criterios = v.criterios.concat([{ q: '¿Le respondiste bien al jurado?', jur: true, corrige: '' }]), n = criterios.length;
    var hechos = criterios.filter(function (x, i) { return ej.resp[i]; }).length, nos = criterios.filter(function (x, i) { return ej.resp[i] === 'no'; }).length;
    var listo = hechos === n, grabando = ej.rec === 'on', meta = ses.nueva ? 0 : v.meta;   // la primera vez va sin meta de tiempo
    clearInterval(tb.tic);
    function btn(id, cls, ico, tx) { return '<button type="button" class="' + cls + '" id="' + id + '" data-f="' + id + '">' + ico + tx + '</button>'; }
    function tiempo() {
      return '<button type="button" class="tb-reloj" id="tb-t" data-f="tb-t">' + icoT('reloj', 16) + (tb.ocultarT ? 'Ver tiempo' : '<span id="tb-seg">' + T.reloj(segundosT(ej)) + '</span>' + (meta ? '<i>· meta ' + T.reloj(meta) + '</i>' : '') + '<span class="sr">Tocar para ocultar</span>') + '</button>';
    }
    var latido = '<span class="tb-late" aria-hidden="true"></span>', cinta = grabando ? '<span class="tb-grabando" role="status">' + latido + 'Grabando <span id="tb-rec">' + T.reloj((Date.now() - ej.recT0) / 1000) + '</span></span>' : '';
    var html, principal = null;

    if (fase === 'pregunta') {
      var voz = grabando ? '<button type="button" class="btn-sec tb-on" id="tb-parar" data-f="tb-voz">' + latido + 'Parar <span id="tb-rec">' + T.reloj((Date.now() - ej.recT0) / 1000) + '</span></button>'
        : '<button type="button" class="btn-sec" id="tb-grabar" data-f="tb-voz">' + I.micro + (ej.rec === 'pide' ? 'Pidiendo permiso' : ej.rec === 'ok' ? 'Grabar de nuevo' : 'Grabar mi voz') + '</button>';
      html = barraSesion() + '<main class="ses tb tb-preg"><div class="tb-cab"><div class="chips"><span class="chip">' + esc(m.corto || m.nombre) + '</span><span class="chip ' + (ses.nueva ? 'nueva' : 'repaso') + '">Tablero</span></div>' + tiempo() + '</div>' +
        '<section class="tb-hoja"><h1 class="pregunta">' + rico(v.p) + '</h1><p>' + icoT('lapiz', 20) + 'Toma papel y lápiz. Habla como si el jurado estuviera al frente.</p></section>' +
        '<div class="tb-pie"><div class="tb-extra">' + voz + btn('tb-dib', 'btn-sec', icoT('lapiz', 18), ej.trazos.length ? 'Seguir el dibujo' : 'Dibujar aquí') + '</div>' +
        '<span class="ej-nota">' + (ej.rec === 'no' ? 'El micrófono no está disponible aquí. Puedes seguir sin grabar.' : 'El audio se queda en este dispositivo.') + '</span>' +
        '<button type="button" class="btn on" id="tb-listo">Ya terminé <kbd>Enter</kbd></button></div></main>';
      principal = 'tb-listo';
    } else if (fase === 'dibujar') {
      var her = function (id, ico, tx, attr) { return '<button type="button" id="' + id + '" data-f="' + id + '"' + attr + '>' + icoT(ico, 20) + tx + '</button>'; };
      html = '<main class="ses tb tb-dib"><div class="tb-cab"><button type="button" class="tb-volver" id="tb-volver">' + I.atras + 'Pregunta</button>' + cinta + tiempo() + '</div>' +
        '<p class="tb-corta">' + rico(v.corta || v.p) + '</p><div class="tb-lienzo"><span id="tb-aviso">' + (ej.trazos.length ? '' : ej.limpio ? 'Página limpia. Deshacer trae tu dibujo de vuelta.' : 'Dibuja con el dedo o con el mouse.') + '</span>' +
        '<svg id="tb-zona" role="img" aria-label="Zona de dibujo" fill="none" stroke="#1F2421" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><g id="tb-mios">' + T.trazosSvg(ej.trazos) + '</g><path id="tb-vivo"/><circle id="tb-goma" r="13" fill="#F7F3EA" stroke="#5E625C" stroke-width="1.5" visibility="hidden"/></svg></div>' +
        '<div class="tb-pie"><div class="tb-her" role="toolbar" aria-label="Herramientas de dibujo">' + her('tb-lapiz', 'lapiz', 'Lápiz', ' aria-pressed="' + (ej.her === 'lapiz') + '"') + her('tb-borra', 'borrador', 'Borrador', ' aria-pressed="' + (ej.her === 'borrador') + '"') + '<i></i>' +
        her('tb-des', 'deshacer', 'Deshacer', ej.hist.length ? '' : ' disabled') + her('tb-lim', 'limpiar', 'Limpiar', ej.trazos.length ? '' : ' disabled') + '</div><button type="button" class="btn on" id="tb-listo">Ya terminé <kbd>Enter</kbd></button></div></main>';
      principal = 'tb-listo';
    } else if (fase === 'jurado') {
      html = barraSesion() + '<main class="ses tb tb-jur"><div class="tb-cab">' + cinta + '</div><section>' + JURADO_CARA + '<div><b>' + (ej.insiste ? 'El jurado insiste en lo que faltó' : 'El jurado pregunta') + '</b><h1 class="pregunta">' + rico(ej.jur.q) + '</h1><p>Responde en voz alta. Después comparas las dos respuestas.</p></div></section>' +
        '<button type="button" class="btn on" id="tb-respondi">Ya respondí <kbd>Enter</kbd></button></main>';
      principal = 'tb-respondi';
    } else {
      var act = ej.activo == null ? null : criterios[ej.activo], hayDib = ej.trazos.length > 0, mio = ej.grande === 'mio' && hayDib;
      var sol = T.escena(v.dibujo, act && act.parte), dib = hayDib ? T.miDibujo(ej.trazos) : '';
      var t = m.temas.find(function (x) { return x.id === c.tema; });
      var lista = criterios.map(function (x, i) {
        var r = ej.resp[i], on = ej.activo === i, par = function (k, tx, ico) { return '<button type="button" class="tb-' + k + '" data-r="' + i + ',' + k + '" data-f="r' + i + k + '" aria-pressed="' + (r === k) + '">' + (r === k ? ico : '') + tx + '</button>'; };
        var tx = '<span class="tb-num" aria-hidden="true">' + (i + 1) + '</span><span>' + rico(x.q) + '</span>';
        return '<li class="' + (on ? 'on' : '') + '"><div>' + (x.jur ? '<span class="tb-q">' + tx + '</span>' : '<button type="button" class="tb-q" data-c="' + i + '" data-f="c' + i + '" aria-pressed="' + on + '">' + tx + '</button>') +
          '<span class="tb-sn">' + par('si', 'Sí', I.check(13)) + par('no', 'No', I.x(12)) + '</span></div>' +
          (x.jur ? '<p class="tb-jr"><span>' + rico(ej.jur.q) + '</span><b>' + rico(ej.jur.a) + '</b></p>' : r === 'no' ? '<p class="tb-fix">' + I.x(13) + '<span>' + rico(x.corrige) + '</span></p>' : '') + '</li>';
      }).join('');
      var notas = '';
      if (listo) {
        var pv = M.vistaPrevia(ses.actual), rec = nos ? 1 : 3;
        notas = '<div class="tb-notas"><span>' + (nos ? (nos === 1 ? 'Te faltó un criterio.' : 'Te faltaron ' + nos + ' criterios.') + ' Tú decides entre Otra vez y Bien.' : 'Cumpliste los ' + n + ' criterios.') + '</span><div class="notas" role="group" aria-label="¿Qué tan bien la recordaste?">' +
          [[1, 'Otra vez'], [3, 'Bien'], [4, 'Fácil']].map(function (x, i) {
            var no = x[0] === 4 && nos;
            return '<button type="button" class="nota-btn' + (x[0] === rec ? ' on' : '') + '" data-g="' + x[0] + '" data-f="g' + x[0] + '"' + (no ? ' disabled' : '') + '><span class="a">' + x[1] + ' <kbd>' + (i + 1) + '</kbd></span><span class="b">' + (no ? 'Con todo en sí' : 'Vuelve en ' + M.formatoIntervalo(pv[x[0]])) + '</span></button>';
          }).join('') + '</div></div>';
      }
      html = barraSesion() + '<main class="ses tb tb-com"><div class="tb-dos"><section class="tb-izq"><figure class="tb-fig"><span class="tb-rot">' + (mio ? 'Tu dibujo' : 'Solución') + '</span><div>' + (mio ? dib : sol) + '</div><figcaption>' +
        (mio ? 'Compara la química, no qué tan bonito quedó.' : act && act.mira ? '<b>Mira aquí.</b> ' + rico(act.mira) : rico(v.noImporta)) + '</figcaption></figure>' +
        (hayDib || ej.audio ? '<div class="tb-tuyo">' + (hayDib ? '<button type="button" class="tb-chica" id="tb-cambia" data-f="tb-cambia"><span>' + (mio ? sol : dib) + '</span><span><b>' + (mio ? 'Solución' : 'Tu dibujo') + '</b>Ver en grande</span></button>' : '') +
          (ej.audio ? '<div class="tb-voz"><button type="button" id="tb-son" data-f="tb-son" aria-label="Escuchar o pausar tu voz">' + (tb.son && !tb.son.paused ? I.pausa : I.play) + '</button><span>Tu voz<i><u id="tb-av"></u></i><small id="tb-at">0:00 / ' + T.reloj(ej.rt) + '</small></span></div>' : '') + '</div>' : '') + '</section>' +
        '<section class="tb-der"><div class="tb-tit"><h1>Revisa tu respuesta</h1><span>' + hechos + ' de ' + n + '</span></div><ol>' + lista + '</ol>' +
        '<span class="ej-nota">' + esc(t.nombre) + ' · Tardaste ' + T.reloj(ej.t) + (meta ? ', con meta de ' + T.reloj(meta) : '') + '</span>' +
        '<details class="tb-mas" id="tb-mas"' + (ej.masAbierto ? ' open' : '') + '><summary data-f="tb-mas">Ver explicación</summary><p><strong>' + rico(c.r) + '</strong></p><ul>' + c.v.map(function (x) { return '<li>' + negrita(x) + '</li>'; }).join('') + '</ul><div class="error-comun"><b>Error común</b><span>' + esc(c.e) + '</span></div><span class="fuente">' + esc(c.f) + '</span></details></section></div>' + notas + '</main>';
    }

    pintar(html, 'sesion', function (e) {
      var foco = e.target && e.target.closest && e.target.closest('button, summary');
      if (e.key === 'Enter') { if (principal && !(foco && foco.id !== principal)) { e.preventDefault(); document.getElementById(principal).click(); } return; }
      if (fase === 'dibujar' && /^z$/i.test(e.key)) { document.getElementById('tb-des').click(); return; }
      if (fase !== 'comparar') return;
      if (/^[sn]$/i.test(e.key)) {
        var k = ej.activo != null ? ej.activo : criterios.findIndex(function (x, i) { return !ej.resp[i]; });
        if (k >= 0) responderCriterio(k, /s/i.test(e.key) ? 'si' : 'no', true);
      } else if (listo && /^[123]$/.test(e.key)) { var b = app.querySelectorAll('[data-g]')[+e.key - 1]; if (!b.disabled) b.click(); }
    }, titulo);
    enlazarSalir();

    function ir(f) { ej.fase = f; vistaSesion(); window.scrollTo(0, 0); }
    function al(id, fn) { var b = document.getElementById(id); if (b) b.onclick = fn; }
    function responderCriterio(i, r, avanza) {
      ej.resp[i] = r; ej.grande = 'sol';
      var sig = criterios.findIndex(function (x, k) { return !ej.resp[k]; });
      ej.activo = avanza && r === 'si' && sig >= 0 ? sig : i;
      repintar('r' + i + r);
    }
    al('tb-t', function () { tb.ocultarT = !tb.ocultarT; repintar('tb-t'); });
    al('tb-grabar', function () { grabarVoz(ej); });
    al('tb-parar', function () { pararVoz(ej); repintar('tb-voz'); });
    al('tb-dib', function () { ir('dibujar'); });
    al('tb-volver', function () { ir('pregunta'); });
    al('tb-listo', function () { ej.t = segundosT(ej); ir('jurado'); });
    al('tb-respondi', function () { pararVoz(ej); soltarLuz(); ir('comparar'); });
    al('tb-cambia', function () { ej.grande = ej.grande === 'mio' ? 'sol' : 'mio'; repintar('tb-cambia'); });

    if (fase !== 'comparar') {
      if (!tb.luz && navigator.wakeLock) tb.luz = navigator.wakeLock.request('screen').catch(function () { return null; });   // que no se apague mientras se escribe en papel
      tb.tic = setInterval(function () {
        var a = document.getElementById('tb-seg'), b = document.getElementById('tb-rec');
        if (a) a.textContent = T.reloj(segundosT(ej));
        if (b) b.textContent = T.reloj((Date.now() - ej.recT0) / 1000);
      }, 500);
    }
    if (fase === 'dibujar') enlazarLienzo(ej);
    if (fase === 'comparar') {
      app.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { var i = +b.dataset.c; ej.activo = ej.activo === i ? null : i; ej.grande = 'sol'; repintar('c' + i); }; });
      app.querySelectorAll('[data-r]').forEach(function (b) { b.onclick = function () { var x = b.dataset.r.split(','); responderCriterio(+x[0], x[1]); }; });
      app.querySelectorAll('[data-g]').forEach(function (b) {
        b.onclick = function () {
          var x = []; criterios.forEach(function (q, i) { if (ej.resp[i] === 'no') x.push(i); });
          calificar(+b.dataset.g, { x: x, s: Math.round(ej.t) }); siguiente();
        };
      });
      document.getElementById('tb-mas').ontoggle = function () { ej.masAbierto = this.open; };
      if (ej.audio) enlazarVoz(ej);
    }
  }
  function enlazarVoz(ej) {
    var T = R.tablero, b = document.getElementById('tb-son');
    if (!tb.son) tb.son = new Audio(ej.audio);
    var s = tb.son, ver = function () {
      var av = document.getElementById('tb-av'), at = document.getElementById('tb-at'), bt = document.getElementById('tb-son'); if (!av) return;
      av.style.width = Math.min(100, 100 * s.currentTime / ej.rt) + '%'; at.textContent = T.reloj(s.currentTime) + ' / ' + T.reloj(ej.rt); bt.innerHTML = s.paused ? I.play : I.pausa;
    };
    s.ontimeupdate = s.onplay = s.onpause = ver; s.onended = function () { s.currentTime = 0; ver(); };
    b.onclick = function () { if (s.paused) s.play().catch(ver); else s.pause(); };
    ver();
  }
  /* El lienzo se actualiza sin volver a pintar la pantalla, para no cortar el trazo. */
  function enlazarLienzo(ej) {
    var T = R.tablero, z = document.getElementById('tb-zona'), vivo = document.getElementById('tb-vivo'), goma = document.getElementById('tb-goma'), dedo = null, pts = null, antes = null;
    var des = document.getElementById('tb-des'), lim = document.getElementById('tb-lim'), aviso = document.getElementById('tb-aviso');
    function pos(e) { var q = z.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; }
    function ver() {
      document.getElementById('tb-mios').innerHTML = T.trazosSvg(ej.trazos);
      des.disabled = !ej.hist.length; lim.disabled = !ej.trazos.length;
      aviso.textContent = ej.trazos.length ? '' : ej.limpio ? 'Página limpia. Deshacer trae tu dibujo de vuelta.' : 'Dibuja con el dedo o con el mouse.';
    }
    function guarda(viejo) { ej.hist = ej.hist.concat([viejo]).slice(-60); }
    function borra(p) { ej.trazos = T.borrar(ej.trazos, p, 13); goma.setAttribute('cx', p[0]); goma.setAttribute('cy', p[1]); goma.setAttribute('visibility', 'visible'); ver(); }
    z.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
    z.onpointerdown = function (e) {
      if (dedo != null || e.button > 0) return;
      dedo = e.pointerId; tb.trazando = true; try { z.setPointerCapture(dedo); } catch (x) {}
      if (ej.her === 'lapiz') { pts = [pos(e)]; aviso.textContent = ''; vivo.setAttribute('d', T.suave(pts)); } else { antes = ej.trazos; borra(pos(e)); }
    };
    z.onpointermove = function (e) {
      if (e.pointerId !== dedo) return;
      var l = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      (l.length ? l : [e]).forEach(function (q) { var p = pos(q); if (pts) { var u = pts[pts.length - 1]; if (Math.hypot(p[0] - u[0], p[1] - u[1]) > 1.2) pts.push(p); } else borra(p); });
      if (pts) vivo.setAttribute('d', T.suave(pts));
    };
    z.onpointerup = z.onpointercancel = function (e) {
      if (e.pointerId !== dedo) return;
      dedo = null; tb.trazando = false;
      if (pts) { guarda(ej.trazos); ej.trazos = ej.trazos.concat([pts]); pts = null; ej.limpio = false; vivo.setAttribute('d', ''); }
      else if (antes !== ej.trazos) guarda(antes);
      goma.setAttribute('visibility', 'hidden'); ver();
    };
    function herr(h) { return function () { ej.her = h; document.getElementById('tb-lapiz').setAttribute('aria-pressed', h === 'lapiz'); document.getElementById('tb-borra').setAttribute('aria-pressed', h !== 'lapiz'); }; }
    document.getElementById('tb-lapiz').onclick = herr('lapiz'); document.getElementById('tb-borra').onclick = herr('borrador');
    des.onclick = function () { if (ej.hist.length) { ej.trazos = ej.hist.pop(); ej.limpio = false; ver(); } };
    lim.onclick = function () { if (ej.trazos.length) { guarda(ej.trazos); ej.trazos = []; ej.limpio = true; herr('lapiz')(); ver(); } };
  }

  /* Vuelve a dibujar sin perder el foco del teclado. Cada control lleva una clave en data-f. */
  function repintar(clave) {
    vistaSesion();
    var el = clave && app.querySelector('[data-f="' + clave + '"]:not([disabled])');
    if (el) el.focus({ preventScroll: true });
  }
  function terminarEjercicio(bien, resumen) {
    ses.ej.resumen = resumen; calificar(bien ? 3 : 1); vistaSesion(); window.scrollTo(0, 0);
    document.getElementById('siguiente').focus({ preventScroll: true });
  }
  function enlazarCierre() { document.getElementById('ver-exp').onclick = verReverso; document.getElementById('siguiente').onclick = siguiente; }
  function teclasCierre(e) {
    if (e.key === 'Enter') { e.preventDefault(); siguiente(); } else if (e.key === 'e' || e.key === 'E') { e.preventDefault(); verReverso(); }
  }
  function minus(t) { return t.charAt(0).toLowerCase() + t.slice(1); }

  /* 13 · diagnóstico: medir, tachar causas y defender una con su prueba */
  var MEDICIONES = 3;
  function juzgarPrueba(v, usadas, causa, prueba) {
    var bien = causa === v.verdad, m = v.mide[prueba];
    if (prueba === 'descarte') {
      var fuera = usadas.map(function (i) { return v.mide[i]; }).filter(function (x) { return x[2] === 'descarta'; }).map(function (x) { return x[3]; });
      var todas = Object.keys(v.causas).every(function (k) { return k === causa || fuera.indexOf(k) >= 0; });
      return { ok: bien && todas, t: todas ? 'Descartaste las otras causas con mediciones.' : 'Todavía queda una causa sin descartar con una medición.' };
    }
    var senala = m[2] === 'señala' && m[3] === causa;
    return { ok: bien && senala, t: senala ? m[0] + ' la respalda. ' + m[1] + '.' : m[2] === 'descarta' ? m[0] + ' no prueba tu causa. Solo descarta «' + v.causas[m[3]] + '».' : m[0] + ' señala otra causa, «' + v.causas[m[3]] + '».' };
  }
  function vistaDiagnostico(titulo) {
    var c = ses.def, ej = ses.ej, v = ej.v, fin = ej.modo === 'fin', quedan = MEDICIONES - ej.usadas.length, i, puntos = '';
    for (i = 0; i < MEDICIONES; i++) puntos += '<i class="' + (i < ej.usadas.length ? 'on' : '') + '"></i>';
    var caso = '<div class="dg-caso"><div><span class="rotulo">Caso</span><h1>' + esc(v.caso) + '</h1><p><span aria-hidden="true">' + puntos + '</span>' +
      (quedan === 0 ? 'Ya usaste las ' + MEDICIONES + ' mediciones' : quedan === 1 ? 'Te queda 1 medición' : 'Te quedan ' + quedan + ' mediciones') + '</p></div></div>';
    var medido = function (signif) {
      return '<section><h2>' + (signif ? 'Lo que mostró cada medición' : 'Lo que mediste') + '</h2>' + ej.usadas.map(function (k) {
        var m = v.mide[k];
        return '<div class="dg-dato"><b>' + esc(m[0]) + '</b><span>' + esc(m[1]) + '</span>' + (signif ? '<em class="' + (m[2] === 'señala' ? 'si' : '') + '">' + mayus(m[2]) + ' «' + esc(v.causas[m[3]]) + '»</em>' : '') + '</div>';
      }).join('') + '</section>';
    };
    var opcion = function (grupo, id, t, sub, on) {
      return '<button type="button" class="dg-op" data-' + grupo + '="' + id + '" data-f="' + grupo + id + '" aria-pressed="' + on + '"><i aria-hidden="true"></i><span>' + esc(t) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></button>';
    };
    var cuerpo, bien = false, jp;
    if (ej.modo === 'mide') {
      cuerpo = '<section><h2>Mide para averiguar</h2>' + ej.mide.map(function (k) {
        var m = v.mide[k];
        if (ej.usadas.indexOf(k) >= 0) return '<div class="dg-dato usada" tabindex="-1" data-f="m' + k + '"><b>' + I.check(13) + esc(m[0]) + '</b><span>' + esc(m[1]) + '</span></div>';
        return '<button type="button" class="dg-medir" data-mide="' + k + '"' + (quedan ? '' : ' disabled') + '><span>' + esc(m[0]) + '</span><b>' + (quedan ? 'Medir' : 'Sin mediciones') + '</b></button>';
      }).join('') + '</section><section><h2>Causas posibles</h2>' + ej.causas.map(function (k) {
        var t = ej.tachadas.indexOf(k) >= 0;
        return '<div class="dg-causa' + (t ? ' tachada' : '') + '"><span>' + esc(v.causas[k]) + '</span>' + (t ? '<small>Descartada</small>' : '') + '<button type="button" data-tacha="' + k + '" data-f="t' + k + '" aria-label="' + (t ? 'Recuperar ' : 'Descartar ') + esc(v.causas[k]) + '">' + (t ? 'Recuperar' : 'Descartar') + '</button></div>';
      }).join('') + '<button type="button" class="btn on" id="dar" data-f="dar"' + (ej.usadas.length ? '' : ' disabled') + '>Dar diagnóstico</button><p class="ej-nota">' + (ej.usadas.length ? 'Elige una causa y la medición que la prueba.' : 'Mide al menos una vez para dar el diagnóstico.') + '</p></section>';
    } else if (ej.modo === 'elige') {
      cuerpo = medido(false) + '<section><h2>1 · ¿Cuál es la causa?</h2><div class="dg-ops" role="group" aria-label="Causa">' + ej.causas.filter(function (k) { return ej.tachadas.indexOf(k) < 0; }).map(function (k) { return opcion('causa', k, v.causas[k], '', ej.causa === k); }).join('') + '</div>' +
        (ej.tachadas.length ? '<p class="ej-nota">Las causas que tachaste no aparecen. Vuelve para recuperarlas.</p>' : '') +
        '<h2>2 · ¿Qué medición la prueba?</h2><div class="dg-ops" role="group" aria-label="Medición que la prueba">' + ej.usadas.map(function (k) { return opcion('prueba', k, v.mide[k][0], v.mide[k][1], ej.prueba === k); }).join('') + opcion('prueba', 'descarte', 'Las otras causas quedaron descartadas', 'Por descarte', ej.prueba === 'descarte') + '</div>' +
        '<div class="calc-bts"><button type="button" class="btn-sec" id="volver">Volver</button><button type="button" class="btn on" id="confirmar" data-f="conf"' + (ej.causa != null && ej.prueba != null ? '' : ' disabled') + '>Confirmar diagnóstico</button></div></section>';
    } else {
      bien = ej.causa === v.verdad; jp = juzgarPrueba(v, ej.usadas, ej.causa, ej.prueba);
      var nota = function (ok, r, t) { return '<div class="dg-nota ' + (ok ? 'si' : 'no') + '">' + (ok ? I.check(16) : I.x(15)) + '<div><span class="rotulo">' + r + '</span><p>' + esc(t) + '</p></div></div>'; };
      cuerpo = '<section class="dg-fin">' + nota(bien, 'Causa', bien ? v.causas[v.verdad] : 'Elegiste «' + v.causas[ej.causa] + '». La causa es «' + v.causas[v.verdad] + '».') + nota(jp.ok, 'Prueba', jp.t) +
        cierreEjercicio(bien && jp.ok, (bien && !jp.ok ? 'La causa es correcta, pero eso no la prueba. ' : '') + v.por) + accionesEjercicio() + '</section>' + medido(true);
    }
    pintar(barraSesion() + '<main class="ses ej-diag m-' + ej.modo + '">' + chipsEjercicio(c) + caso + '<div class="dg-dos">' + cuerpo + '</div></main>', 'sesion', function (e) { if (fin) teclasCierre(e); }, titulo);
    enlazarSalir();
    if (fin) { enlazarCierre(); return; }
    var cada = function (sel, fn) { app.querySelectorAll('[data-' + sel + ']').forEach(function (x) { x.onclick = function () { fn(x.dataset[sel]); }; }); };
    cada('mide', function (k) { ej.usadas.push(+k); repintar('m' + k); });
    cada('tacha', function (k) {
      var j = ej.tachadas.indexOf(k); if (j >= 0) ej.tachadas.splice(j, 1); else { ej.tachadas.push(k); if (ej.causa === k) ej.causa = null; }
      repintar('t' + k);
    });
    cada('causa', function (k) { ej.causa = k; repintar('causa' + k); });
    cada('prueba', function (k) { ej.prueba = k === 'descarte' ? k : +k; repintar('prueba' + k); });
    var clic = function (id, fn) { var x = document.getElementById(id); if (x) x.onclick = fn; };
    clic('dar', function () { ej.modo = 'elige'; vistaSesion(); window.scrollTo(0, 0); });
    clic('volver', function () { ej.modo = 'mide'; vistaSesion(); window.scrollTo(0, 0); });
    clic('confirmar', function () {
      var a = ej.causa === v.verdad, q = juzgarPrueba(v, ej.usadas, ej.causa, ej.prueba).ok;
      ej.modo = 'fin'; terminarEjercicio(a && q, a && q ? 'Causa y prueba correctas' : a ? 'Causa correcta, pero la prueba no' : 'No era esa causa');
    });
  }

  /* 14 · clasificar: tocar una ficha y luego su caja. En PC también se arrastra. */
  function vistaClasificar(titulo) {
    var c = ses.def, ej = ses.ej, v = ej.v, fin = ej.fin, total = ej.fichas.length;
    var puestas = Object.keys(ej.en).length, marcada = ej.sel != null && !fin, bien = 0;
    ej.fichas.forEach(function (x, k) { if (ej.en[k] === x[1]) bien++; });
    var cajas = '<div class="cl-cajas n' + v.cajas.length + '">' + v.cajas.map(function (n, q) {
      var partes = /^(\d+) (.*)$/.exec(n);
      var dentro = ej.fichas.map(function (x, k) {
        if (ej.en[k] !== q) return '';
        if (!fin) return '<button type="button" class="cl-en" data-saca="' + k + '" data-f="s' + k + '" draggable="true" aria-label="Sacar ' + esc(x[0]) + '">' + esc(x[0]) + '</button>';
        return x[1] === q ? '<span class="cl-en si">' + I.check(13) + '<span>' + esc(x[0]) + '</span></span>' : '<span class="cl-en no">' + I.x(12) + '<span>' + esc(x[0]) + '<small>va en ' + esc(v.cajas[x[1]].replace(/^\d+ /, '')) + '</small></span></span>';
      }).join('');
      return '<div class="cl-caja" data-caja="' + q + '"><button type="button" class="cl-cab" data-pon="' + q + '" data-f="c' + q + '"' + (marcada ? '' : ' disabled') + '><b>' + (partes ? '<i>' + partes[1] + '</i> ' + esc(partes[2]) : esc(n)) + '</b>' + (fin ? '' : '<small>' + (marcada ? 'Toca aquí' : dentro ? '' : 'Vacía') + '</small>') + '</button><div>' + dentro + '</div></div>';
    }).join('') + '</div>';
    var estado = marcada ? 'Elegiste ' + ej.fichas[ej.sel][0] + '. Ahora toca su caja.' : puestas === total ? 'Todas ubicadas. Toca una ficha de una caja para sacarla.' : 'Toca una ficha y luego su caja.';
    var malas = ej.fichas.filter(function (x, k) { return ej.en[k] !== x[1]; });
    var linea = (malas.length ? bien + ' de ' + total + ' bien. ' : '') + v.por;
    var html = barraSesion() + '<main class="ses ej-clas' + (fin ? ' fin' : marcada ? ' marcada' : '') + '">' + chipsEjercicio(c) + '<h1 class="pregunta">' + esc(v.p) + '</h1>' +
      (fin ? cajas + cierreEjercicio(!malas.length, linea) + accionesEjercicio()
        : '<div class="cl-est"><span role="status">' + esc(estado) + '</span><span>' + puestas + ' de ' + total + '</span></div><div class="cl-fichas">' + ej.fichas.map(function (x, k) {
            return ej.en[k] != null ? '' : '<button type="button" class="cl-ficha" data-ficha="' + k + '" data-f="f' + k + '" draggable="true" aria-pressed="' + (ej.sel === k) + '">' + esc(x[0]) + '</button>';
          }).join('') + '</div><div class="cl-pie">' + cajas + (puestas === total ? '<button type="button" class="btn on" id="seguir" data-f="cal">Calificar</button>' : '') + '</div>') + '</main>';
    pintar(html, 'sesion', function (e) {
      if (fin) return teclasCierre(e);
      if (marcada && /^[1-9]$/.test(e.key) && +e.key <= v.cajas.length) { e.preventDefault(); poner(ej.sel, +e.key - 1); }
      else if (e.key === 'Escape' && marcada) { e.preventDefault(); ej.sel = null; repintar(); }
    }, titulo);
    enlazarSalir();
    if (fin) { enlazarCierre(); return; }
    function poner(k, q) {
      ej.en[k] = q; ej.sel = null;
      var sig = ej.fichas.findIndex(function (x, j) { return ej.en[j] == null; });
      repintar(sig >= 0 ? 'f' + sig : 'cal');
    }
    app.querySelectorAll('[data-ficha]').forEach(function (x) { x.onclick = function () { var k = +x.dataset.ficha; ej.sel = ej.sel === k ? null : k; repintar('f' + k); }; });
    app.querySelectorAll('[data-saca]').forEach(function (x) { x.onclick = function () { var k = +x.dataset.saca; if (marcada) return poner(ej.sel, ej.en[k]); delete ej.en[k]; ej.sel = k; repintar('f' + k); }; });
    app.querySelectorAll('[draggable]').forEach(function (x) { x.ondragstart = function (e) { e.dataTransfer.setData('text/plain', x.dataset.ficha || x.dataset.saca); }; });
    app.querySelectorAll('[data-caja]').forEach(function (x) {
      // toda la caja recibe el toque, no solo su título
      x.onclick = function (e) { if (marcada && !e.target.closest('[data-saca]')) poner(ej.sel, +x.dataset.caja); };
      x.ondragover = function (e) { e.preventDefault(); };
      x.ondrop = function (e) { e.preventDefault(); var k = parseInt(e.dataTransfer.getData('text/plain'), 10); if (ej.fichas[k]) poner(k, +x.dataset.caja); };
    });
    var sg = document.getElementById('seguir');
    if (sg) sg.onclick = function () { ej.fin = true; terminarEjercicio(!malas.length, bien + ' de ' + total + ' en su caja'); };
  }

  /* 15 · ordenar pasos: se tocan en orden. En PC también se arrastran o se mueven con flechas. */
  function vistaOrden(titulo) {
    var c = ses.def, ej = ses.ej, o = ej.orden, n = c.orden.length, fin = ej.fin;
    var mal = o.filter(function (x, k) { return x !== k; }).length, cuerpo;
    if (fin) {
      var linea = c.porque;
      if (mal) {
        // la primera pareja vecina que quedó al revés
        var k = 0; while (k < n - 1 && o[k] < o[k + 1]) k++;
        linea = (n - mal) + ' de ' + n + ' en su lugar. «' + c.orden[o[k + 1]] + '» va antes de «' + minus(c.orden[o[k]]) + '». ' + c.porque;
      }
      cuerpo = '<section><ol class="or-lista" aria-label="Tu orden calificado">' + o.map(function (x, k) {
        return '<li><i>' + (k + 1) + '</i><span>' + esc(c.orden[x]) + '</span>' + (x === k ? '<b class="si">' + I.check(13) + 'Bien</b>' : '<b class="no">' + I.x(12) + 'Va en el lugar ' + (x + 1) + '</b>') + '</li>';
      }).join('') + '</ol></section><section>' + cierreEjercicio(!mal, linea) + accionesEjercicio() + '</section>';
    } else {
      cuerpo = '<section><p class="or-est" role="status">' + (o.length === n ? 'Los ' + n + ' pasos tienen número.' : 'Toca los pasos en el orden en que se hacen. Llevas ' + o.length + ' de ' + n + '.') + '</p><div class="or-lista">' + ej.lista.map(function (x) {
        var k = o.indexOf(x);
        return '<button type="button" data-paso="' + x + '" data-f="p' + x + '" class="' + (k >= 0 ? 'on' : '') + '" aria-label="' + esc(c.orden[x]) + (k >= 0 ? ', lugar ' + (k + 1) + '. Tocar para quitarlo' : ', sin número') + '"><i>' + (k >= 0 ? k + 1 : '') + '</i><span>' + esc(c.orden[x]) + '</span></button>';
      }).join('') + '</div><div class="calc-bts">' + (o.length ? '<button type="button" class="btn-sec" id="reinicia">Empezar de nuevo</button>' : '') + (o.length === n ? '<button type="button" class="btn on" id="seguir" data-f="cal">Comprobar orden</button>' : '') + '</div></section>' +
        '<section class="or-tuyo"><h2>Tu orden</h2><ol>' + c.orden.map(function (y, k) {
          var x = o[k];
          return '<li data-lugar="' + k + '"><i>' + (k + 1) + '</i>' + (x == null ? '<span class="vacio">Vacío</span>' : '<div draggable="true" data-arr="' + k + '"><span>' + esc(c.orden[x]) + '</span>' +
            '<button type="button" data-mueve="' + k + ',-1" data-f="u' + x + '" aria-label="Subir ' + esc(c.orden[x]) + '"' + (k ? '' : ' disabled') + '>↑</button><button type="button" data-mueve="' + k + ',1" data-f="d' + x + '" aria-label="Bajar ' + esc(c.orden[x]) + '"' + (k < o.length - 1 ? '' : ' disabled') + '>↓</button></div>') + '</li>';
        }).join('') + '</ol></section>';
    }
    pintar(barraSesion() + '<main class="ses ej-orden' + (fin ? ' fin' : '') + '">' + chipsEjercicio(c) + '<h1 class="pregunta">' + esc(c.p) + '</h1><div class="dg-dos">' + cuerpo + '</div></main>', 'sesion', function (e) { if (fin) teclasCierre(e); }, titulo);
    enlazarSalir();
    if (fin) { enlazarCierre(); return; }
    app.querySelectorAll('[data-paso]').forEach(function (x) { x.onclick = function () {
      var p = +x.dataset.paso, k = o.indexOf(p); if (k >= 0) o.splice(k, 1); else o.push(p);
      repintar(o.length === n && innerWidth > 760 ? 'cal' : 'p' + p);
    }; });
    app.querySelectorAll('[data-mueve]').forEach(function (x) { x.onclick = function () {
      var q = x.dataset.mueve.split(','), k = +q[0], d = +q[1], p = o[k]; o[k] = o[k + d]; o[k + d] = p; repintar((d < 0 ? 'u' : 'd') + p);
    }; });
    app.querySelectorAll('[data-arr]').forEach(function (x) { x.ondragstart = function (e) { e.dataTransfer.setData('text/plain', x.dataset.arr); }; });
    app.querySelectorAll('[data-lugar]').forEach(function (x) {
      x.ondragover = function (e) { e.preventDefault(); };
      x.ondrop = function (e) { e.preventDefault(); var de = parseInt(e.dataTransfer.getData('text/plain'), 10); if (o[de] == null) return; var p = o.splice(de, 1)[0]; o.splice(Math.min(+x.dataset.lugar, o.length), 0, p); repintar(); };
    });
    var re = document.getElementById('reinicia'); if (re) re.onclick = function () { ej.orden = []; repintar('p' + ej.lista[0]); };
    var sg = document.getElementById('seguir'); if (sg) sg.onclick = function () { ej.fin = true; terminarEjercicio(!mal, (n - mal) + ' de ' + n + ' pasos en su lugar'); };
  }

  /* Figura por pasos, dentro del reverso */
  function figuraPasos(id, k) {
    var g = R.figuras[id], p = g.pasos[k], n = g.pasos.length;
    return '<b class="fp-t">' + esc(g.titulo) + '</b><div class="fp-dib" id="fp-dib">' + g.dibujar(k) + '</div><div class="fp-cab"><span><span class="rotulo">' + esc(g.contador) + '</span> <strong>' + p[0] + '</strong></span><span class="ej-nota">Paso ' + (k + 1) + ' de ' + n + '</span></div>' +
      '<p role="status">' + esc(p[1]) + '</p><div class="ej-par"><button type="button" class="btn-sec" id="fp-a"' + (k ? '' : ' disabled') + '>Atrás</button><button type="button" class="btn-sec" id="fp-s"' + (k < n - 1 ? '' : ' disabled') + '>Siguiente paso</button></div><p class="ej-nota">' + esc(g.nota) + '</p>';
  }
  function enlazarFigura(id) {
    var caja = document.getElementById('fig-pasos'); if (!caja) return;
    var k = 0, n = R.figuras[id].pasos.length;
    function ir(x, foco) {
      k = Math.max(0, Math.min(n - 1, x)); caja.innerHTML = figuraPasos(id, k);
      document.getElementById('fp-a').onclick = function () { ir(k - 1, 'fp-a'); }; document.getElementById('fp-s').onclick = function () { ir(k + 1, 'fp-s'); };
      document.getElementById('fp-dib').onclick = function () { ir(k + 1); };
      if (foco) { var b = document.getElementById(foco); (b.disabled ? document.getElementById(foco === 'fp-a' ? 'fp-s' : 'fp-a') : b).focus({ preventScroll: true }); }
    }
    ir(0);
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
    var tuya = ses.modo === 'ej'
      ? '<div class="tu-resp"><b>Tu resultado</b><span>' + esc(ses.ej.resumen) + '</span></div>'
      : mc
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
      '<article class="caja reverso"><h1>' + esc(c.r) + '</h1>' + (c.fig ? '<div class="fig-pasos" id="fig-pasos"></div>' : '') + '<ul>' + c.v.map(function (v) { return '<li>' + negrita(v) + '</li>'; }).join('') + '</ul>' +
      '<div class="error-comun"><b>Error común</b><span>' + esc(c.e) + '</span></div><span class="fuente">' + esc(c.f) + '</span></article>' +
      botones + '<button type="button" class="enlace centro" id="explicalo">Explícalo con tus palabras <kbd>E</kbd></button></main>';
    pintar(html, 'sesion', function (e) {
      if (e.key === 'e' || e.key === 'E') { e.preventDefault(); ses.fase = 'explica'; vistaSesion(); return; }
      if (e.target && /^fp-/.test(e.target.id) && e.key === 'Enter') return;
      if (mc || ses.calificada) { if (e.key === 'Enter') { e.preventDefault(); siguiente(); } return; }
      var mapa = { '1': 1, '2': 3, '3': 4 };
      if (mapa[e.key]) { e.preventDefault(); notaYSeguir(mapa[e.key]); }
    }, titulo);
    enlazarSalir();
    document.getElementById('explicalo').onclick = function () { ses.fase = 'explica'; vistaSesion(); };
    var sg = document.getElementById('siguiente'); if (sg) { sg.onclick = siguiente; }
    if (c.fig) enlazarFigura(c.fig);
    app.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { notaYSeguir(+b.dataset.g); }; });
    window.scrollTo(0, 0);
  }

  function calificar(g, extra) {
    var clave = ses.actual;
    M.responder(clave, g, ses.modo, Date.now() - ses.t0, extra);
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
      '<main class="exp"><div style="display:flex;flex-direction:column;gap:8px"><h1>Explícalo con tus palabras</h1><p style="font-size:16px;color:#3B3F3A">Explícaselo a alguien que no sabe del tema. 2 o 3 frases.</p></div>' +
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
    if (h[0] !== 'sesion') { pararAudio(); soltarTablero(); window.onresize = null; }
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
    if (escribiendo && !(t.type === 'range' && !/^Arrow|^Home$|^End$|^Page/.test(e.key)) && !(e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey)))) return;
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
