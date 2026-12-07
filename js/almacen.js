/* Repaso · almacén.
   El progreso se guarda como una lista de eventos, nunca como el estado final:
     { id, k:'r', c:'sena:bdo1', t: milisegundos, g: 1|3|4, m:'mc'|'es', d: milisegundos que tardó }  un repaso
     { id, k:'a', tema:'sena:nif', t }                                                                  abrir un tema de todos modos
   Con la lista se recalcula todo, y dos dispositivos se unen juntando eventos por id. */
var Repaso = window.Repaso = { mazos: [] };

Repaso.mazo = function (m) {
  m.temas.forEach(function (t, i) { t.orden = i; t.mazo = m.id; });
  m.tarjetas.forEach(function (c) { c.mazo = m.id; c.clave = m.id + ':' + c.id; });
  Repaso.mazos.push(m);
};
/* Suma temas y tarjetas a un mazo ya registrado, como las de imagen, audio y mapa de Cultura general. */
Repaso.ampliar = function (id, extra) {
  var m = Repaso.mazos.find(function (x) { return x.id === id; });
  var n = m.temas.length;
  extra.temas.forEach(function (t, i) { t.orden = n + i; t.mazo = id; m.temas.push(t); });
  extra.tarjetas.forEach(function (c) { c.mazo = id; c.clave = id + ':' + c.id; m.tarjetas.push(c); });
};

(function () {
  var CLAVE_EV = 'repaso.eventos', CLAVE_AJ = 'repaso.ajustes';
  var cacheEv = null;

  function leer(clave, porDefecto) {
    try { var v = localStorage.getItem(clave); return v ? JSON.parse(v) : porDefecto; }
    catch (e) { return porDefecto; }
  }
  function escribir(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) { console.warn('No se pudo guardar', e); }
  }
  function nuevoId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  Repaso.almacen = {
    eventos: function () {
      if (!cacheEv) cacheEv = leer(CLAVE_EV, []);
      return cacheEv;
    },
    agregar: function (ev) {
      ev.id = ev.id || nuevoId();
      ev.t = ev.t || Date.now();
      ev.pend = 1; // falta subirlo al servidor
      this.eventos().push(ev);
      escribir(CLAVE_EV, cacheEv);
      if (Repaso.sync) Repaso.sync.pronto();
      return ev;
    },
    /* Une eventos que llegan de otro dispositivo. Devuelve cuántos eran nuevos. */
    unir: function (lista) {
      var ev = this.eventos(), ids = {};
      ev.forEach(function (e) { ids[e.id] = 1; });
      var n = 0;
      lista.forEach(function (e) { if (e && e.id && !ids[e.id]) { delete e.pend; ev.push(e); ids[e.id] = 1; n++; } });
      if (n) { ev.sort(function (a, b) { return a.t - b.t; }); escribir(CLAVE_EV, ev); }
      return n;
    },
    pendientes: function () { return this.eventos().filter(function (e) { return e.pend; }); },
    marcarSubidos: function (ids) {
      var s = {}; ids.forEach(function (i) { s[i] = 1; });
      this.eventos().forEach(function (e) { if (s[e.id]) delete e.pend; });
      escribir(CLAVE_EV, cacheEv);
    },
    ajustes: function () { return leer(CLAVE_AJ, { nombre: '', nuevasDia: 10 }); },
    guardarAjustes: function (a) { escribir(CLAVE_AJ, a); },
    nuevoId: nuevoId
  };
})();
