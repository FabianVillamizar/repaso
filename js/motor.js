/* Repaso · motor.
   Los intervalos salen de ts-fsrs (FSRS-6). Aquí no hay algoritmo propio de repaso:
   solo se reproducen los eventos guardados a través de la librería y se derivan
   los estados de tema, la sesión del día y las cifras del inicio. */
(function () {
  var R = Repaso;
  var f = FSRS.fsrs({ request_retention: 0.9, enable_fuzz: false });
  var DIA = 86400000;
  var UMBRAL_DOMINIO = 21;      // días de estabilidad para dar una tarjeta por dominada
  var UMBRAL_OXIDO = 0.85;      // recuerdo promedio por debajo del cual un tema firme se oxida
  var FRACCION_FIRME = 0.8;     // parte de las tarjetas que debe ir bien para que un tema abra los siguientes
  var MIN_REPASO = 0.4, MIN_NUEVA = 0.8;

  function diaDe(t) { var d = new Date(t); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function hoy() { return diaDe(Date.now()); }

  var cache = { firma: '', datos: null };

  /* Reproduce todos los eventos y devuelve el estado de cada tarjeta. */
  function calcular() {
    var ev = R.almacen.eventos();
    var ahora = Date.now();
    var firma = ev.length + ':' + Math.floor(ahora / 60000);
    if (cache.firma === firma) return cache.datos;

    var porClave = {}, abiertos = {};
    R.mazos.forEach(function (m) { m.tarjetas.forEach(function (c) { porClave[c.clave] = { def: c, card: null, n: 0, dias: {}, ultG: 0, firme: false, fueFirme: false, firmeEn: 0, primerT: 0, ultT: 0, bien: 0, ultX: null }; }); });
    var orden = ev.slice().sort(function (a, b) { return a.t - b.t; });
    orden.forEach(function (e) {
      if (e.k === 'a') { abiertos[e.tema] = 1; return; }
      if (e.k !== 'r') return;
      var s = porClave[e.c];
      if (!s) return; // tarjeta borrada del mazo
      var fecha = new Date(e.t);
      if (!s.card) { s.card = FSRS.createEmptyCard(fecha); s.primerT = e.t; }
      s.card = f.next(s.card, fecha, e.g).card;
      s.n++; s.ultG = e.g; s.ultT = e.t; s.ultX = e.x || null;
      if (e.g >= 3) s.bien++;
      if (e.g >= 3) s.dias[diaDe(e.t)] = 1;
      var firme = Object.keys(s.dias).length >= 2 && e.g !== 1;
      if (firme && !s.firme) s.firmeEn = e.t;
      s.firme = firme;
      if (firme) s.fueFirme = true;
    });
    var fechaAhora = new Date(ahora);
    Object.keys(porClave).forEach(function (k) {
      var s = porClave[k];
      if (s.card) {
        s.S = s.card.stability;
        s.R = f.retrievability(s.card, fechaAhora);
        s.vence = s.card.due.getTime();
      } else { s.S = 0; s.R = 0; s.vence = Infinity; }
    });
    var datos = { tarjetas: porClave, abiertos: abiertos, ahora: ahora };
    datos.temas = calcularTemas(datos);
    cache = { firma: firma, datos: datos };
    return datos;
  }

  function calcularTemas(datos) {
    var res = {};
    R.mazos.forEach(function (m) {
      // primero lo que no depende de otros temas
      m.temas.forEach(function (t) {
        var cs = m.tarjetas.filter(function (c) { return c.tema === t.id; }).map(function (c) { return datos.tarjetas[c.clave]; });
        var vistas = cs.filter(function (s) { return s.card; });
        // para abrir lo siguiente basta con haber respondido bien el 80 %; la firmeza de 2 días se usa para detectar el óxido
        var nBien = cs.filter(function (s) { return s.card && s.ultG >= 3; }).length;
        var nFue = cs.filter(function (s) { return s.fueFirme; }).length;
        var necesarias = Math.ceil(cs.length * FRACCION_FIRME);
        var fechas = cs.filter(function (s) { return s.firmeEn; }).map(function (s) { return s.firmeEn; }).sort();
        var recuerdo = vistas.length ? vistas.reduce(function (a, s) { return a + s.R; }, 0) / vistas.length : 0;
        res[m.id + ':' + t.id] = {
          tema: t, mazo: m, tarjetas: cs, total: cs.length, vistas: vistas.length,
          firme: cs.length > 0 && nBien >= necesarias,
          fueFirme: cs.length > 0 && nFue >= necesarias,
          firmeDesde: fechas.length >= necesarias ? fechas[necesarias - 1] : 0,
          recuerdo: recuerdo,
          dominio: cs.length ? cs.reduce(function (a, s) { return a + Math.min(s.S / UMBRAL_DOMINIO, 1); }, 0) / cs.length : 0,
          sinDominar: cs.filter(function (s) { return s.S < UMBRAL_DOMINIO; }).length,
          vencidas: vistas.filter(function (s) { return s.vence <= datos.ahora; }).length
        };
      });
      // después el estado, que mira los prerrequisitos
      m.temas.forEach(function (t) {
        var x = res[m.id + ':' + t.id];
        x.pide = t.pide.map(function (p) { return res[m.id + ':' + p]; }).filter(Boolean);
        x.prereqOk = x.pide.every(function (p) { return p.firme; });
        x.abiertoAMano = !!datos.abiertos[m.id + ':' + t.id];
        if (x.vistas === 0) x.estado = (x.prereqOk || x.abiertoAMano) ? 'listo' : 'porAbrir';
        else if (x.fueFirme && x.recuerdo < UMBRAL_OXIDO) x.estado = 'oxidandose';
        else if (x.vistas === x.total && x.sinDominar === 0) x.estado = 'dominado';
        else x.estado = 'aprendiendo';
      });
      m.temas.forEach(function (t) {
        res[m.id + ':' + t.id].abre = m.temas.filter(function (o) { return o.pide.indexOf(t.id) >= 0; }).map(function (o) { return res[m.id + ':' + o.id]; });
      });
    });
    return res;
  }

  /* Nivel de cada tema en el camino: 1 + el mayor nivel de lo que pide. */
  function niveles(m) {
    var niv = {};
    function n(id) {
      if (niv[id]) return niv[id];
      var t = m.temas.find(function (x) { return x.id === id; });
      niv[id] = 1 + (t.pide.length ? Math.max.apply(null, t.pide.map(n)) : 0);
      return niv[id];
    }
    m.temas.forEach(function (t) { n(t.id); });
    return niv;
  }

  function extraHoy(mazoId) {
    var a = R.almacen.ajustes();
    return (a.extra && a.extra[hoy()] && a.extra[hoy()][mazoId]) || 0;
  }
  function cupoNuevas(m, d) {
    var dia = hoy();
    var hechas = m.tarjetas.filter(function (c) { var s = d.tarjetas[c.clave]; return s.card && diaDe(s.primerT) === dia; }).length;
    return Math.max(0, (R.almacen.ajustes().nuevasDia || 10) + extraHoy(m.id) - hechas);
  }

  /* Tarjetas nuevas que tocan, en orden de camino: nivel, tema y tarjeta. */
  function nuevasDe(m, d, soloTema) {
    var niv = niveles(m);
    var temas = m.temas.filter(function (t) {
      if (soloTema) return t.id === soloTema;
      var e = d.temas[m.id + ':' + t.id].estado;
      return e === 'listo' || e === 'aprendiendo';
    }).sort(function (a, b) { return (niv[a.id] - niv[b.id]) || (a.orden - b.orden); });
    var out = [];
    if (m.mapa === 'grupos') {
      // en un mapa por grupos se respeta el orden del archivo, que ya alterna continentes y tipos de tarjeta
      var vale = {}; temas.forEach(function (t) { vale[t.id] = 1; });
      m.tarjetas.forEach(function (c) { if (vale[c.tema] && !d.tarjetas[c.clave].card) out.push(c.clave); });
    } else {
      temas.forEach(function (t) {
        m.tarjetas.forEach(function (c) { if (c.tema === t.id && !d.tarjetas[c.clave].card) out.push(c.clave); });
      });
    }
    if (m.mapa !== 'grupos' || soloTema) return out;
    /* En un mapa por grupos las líneas de estudio, como motos y el libro, avanzan a la vez: se alternan tarjeta a tarjeta. */
    var lineaDe = {}; m.temas.forEach(function (t) { lineaDe[t.id] = t.linea || t.grupo || ''; });
    var temaDe = {}; m.tarjetas.forEach(function (c) { temaDe[c.clave] = c.tema; });
    var filas = [], por = {};
    out.forEach(function (k) { var l = lineaDe[temaDe[k]]; if (!por[l]) { por[l] = []; filas.push(por[l]); } por[l].push(k); });
    var mezcla = [];
    for (var i = 0; mezcla.length < out.length; i++) filas.forEach(function (f) { if (i < f.length) mezcla.push(f[i]); });
    return mezcla;
  }

  function vencidasDe(mazos, d, soloTema) {
    var out = [];
    mazos.forEach(function (m) {
      m.tarjetas.forEach(function (c) {
        var s = d.tarjetas[c.clave];
        if (soloTema && c.tema !== soloTema) return;
        if (s.card && s.vence <= d.ahora) out.push(c.clave);
      });
    });
    // primero lo que más se está olvidando, y sin dos seguidas del mismo tema cuando se pueda
    out.sort(function (a, b) { return d.tarjetas[a].R - d.tarjetas[b].R; });
    return intercalar(out, function (k) { var c = d.tarjetas[k].def; return c.mazo + ':' + c.tema; });
  }

  function intercalar(lista, grupo) {
    var res = [], resto = lista.slice();
    while (resto.length) {
      var prev = res.length ? grupo(res[res.length - 1]) : null;
      var i = resto.findIndex(function (k) { return grupo(k) !== prev; });
      if (i < 0) i = 0;
      res.push(resto.splice(i, 1)[0]);
    }
    return res;
  }

  function mazoPorId(id) { return R.mazos.find(function (m) { return m.id === id; }); }

  R.motor = {
    calcular: calcular,
    niveles: niveles,
    diaDe: diaDe,
    hoy: hoy,
    UMBRAL_DOMINIO: UMBRAL_DOMINIO,
    mazo: mazoPorId,
    tarjeta: function (clave) { return calcular().tarjetas[clave]; },

    /* Resumen de un mazo para el inicio y el mapa. */
    resumen: function (m) {
      var d = calcular();
      var temas = m.temas.map(function (t) { return d.temas[m.id + ':' + t.id]; });
      var nTar = m.tarjetas.length;
      var dom = nTar ? m.tarjetas.reduce(function (a, c) { return a + Math.min(d.tarjetas[c.clave].S / UMBRAL_DOMINIO, 1); }, 0) / nTar : 0;
      var venc = vencidasDe([m], d).length;
      var nuevas = Math.min(cupoNuevas(m, d), nuevasDe(m, d).length);
      var niv = niveles(m);
      var sig = temas.filter(function (x) { return x.estado === 'listo' || x.estado === 'aprendiendo'; })
        .sort(function (a, b) { return (a.estado === 'aprendiendo' ? 0 : 1) - (b.estado === 'aprendiendo' ? 0 : 1) || (niv[a.tema.id] - niv[b.tema.id]) || (a.tema.orden - b.tema.orden); })[0];
      return {
        mazo: m, temas: temas, dominio: dom, vencidas: venc, nuevas: nuevas,
        minutos: Math.round(venc * MIN_REPASO + nuevas * MIN_NUEVA),
        dominados: temas.filter(function (x) { return x.estado === 'dominado'; }).length,
        oxidandose: temas.filter(function (x) { return x.estado === 'oxidandose'; }),
        siguiente: sig || null
      };
    },

    /* Arma la cola de una sesión: repasos vencidos primero, luego nuevas de la frontera. */
    armarSesion: function (op) {
      op = op || {};
      var d = calcular();
      var mazos = op.mazo ? [mazoPorId(op.mazo)] : R.mazos.filter(function (m) { return m.tarjetas.length; });
      var cola = vencidasDe(mazos, d, op.tema);
      mazos.forEach(function (m) {
        var cupo = cupoNuevas(m, d);
        cola = cola.concat(nuevasDe(m, d, op.tema).slice(0, cupo));
      });
      return cola;
    },

    /* Suma 10 nuevas extra hoy para un mazo, o para todos. */
    darMas: function (mazoId) {
      var a = R.almacen.ajustes();
      var dia = hoy();
      a.extra = {}; a.extra[dia] = (R.almacen.ajustes().extra || {})[dia] || {};
      (mazoId ? [mazoId] : R.mazos.map(function (m) { return m.id; })).forEach(function (id) { a.extra[dia][id] = (a.extra[dia][id] || 0) + 10; });
      R.almacen.guardarAjustes(a);
      cache.firma = '';
    },

    /* Para cada nota, cuándo volvería la tarjeta. */
    vistaPrevia: function (clave) {
      var s = calcular().tarjetas[clave];
      var ahora = new Date();
      var card = s.card || FSRS.createEmptyCard(ahora);
      var r = f.repeat(card, ahora);
      var out = {};
      [1, 3, 4].forEach(function (g) { out[g] = r[g].card.due.getTime() - ahora.getTime(); });
      return out;
    },

    /* extra, solo en Tablero: x, los criterios fallados, y s, los segundos que tardó en responder. */
    responder: function (clave, g, modo, ms, extra) {
      var ev = { k: 'r', c: clave, g: g, m: modo, d: Math.min(ms || 0, extra ? 600000 : 120000) };
      if (extra) { ev.x = extra.x; ev.s = extra.s; }
      R.almacen.agregar(ev);
      cache.firma = '';
    },

    abrirTema: function (claveTema) {
      R.almacen.agregar({ k: 'a', tema: claveTema });
      cache.firma = '';
    },

    /* Días estudiados y tiempo, para el heatmap y la constancia. */
    actividad: function () {
      var dias = {};
      R.almacen.eventos().forEach(function (e) {
        if (e.k !== 'r') return;
        var k = diaDe(e.t);
        dias[k] = dias[k] || { n: 0, ms: 0 };
        dias[k].n++; dias[k].ms += (e.d || 20000);
      });
      return dias;
    },

    formatoIntervalo: function (ms) {
      var min = Math.round(ms / 60000);
      if (min < 60) return Math.max(1, min) + ' min';
      var h = Math.round(min / 60);
      if (h < 24) return h + (h === 1 ? ' hora' : ' horas');
      var dd = Math.round(ms / DIA);
      if (dd < 31) return dd + (dd === 1 ? ' día' : ' días');
      var mm = Math.round(dd / 30);
      if (mm < 12) return mm + (mm === 1 ? ' mes' : ' meses');
      var a = Math.round(dd / 365 * 10) / 10;
      return String(a).replace('.', ',') + (a === 1 ? ' año' : ' años');
    }
  };
})();
