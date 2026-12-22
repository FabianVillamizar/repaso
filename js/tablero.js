/* Repaso · piezas de la vista Tablero: texto con subíndices, la solución en trazo sencillo y el dibujo a mano.
   Una solución es { w, h, alt, items }. Cada item lleva en p las partes que resalta cada criterio:
     { k:'txt', t, x, y, s: tamaño, r: 1 en letra de rótulo, an, giro }   { k:'lin'|'gui', a:[x,y], b:[x,y], w }
     { k:'cur', pts }   { k:'fle', a, b, w, h: punta, dos: 1 con dos puntas }   { k:'pto', pts }  electrones
   No toca la pantalla, así se puede probar con node. */
(function () {
  var SUBS = '₀₁₂₃₄₅₆₇₈₉₊₋ₐ', SUBN = '0123456789+−a', SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻', SUPN = '0123456789+−';
  var TINTA = '#1F2421', ACENTO = '#1F5C66', HALO = '#CBDEDE';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function f1(n) { return Math.round(n * 10) / 10; }
  /* Parte "MnO₄⁻" en tramos normales, de subíndice y de superíndice. */
  function tramos(txt) {
    var out = [];
    String(txt == null ? '' : txt).split('').forEach(function (ch) {
      var k = 'n', c = ch, a = SUBS.indexOf(ch), b = SUPS.indexOf(ch);
      if (a >= 0) { k = 'd'; c = SUBN[a]; } else if (b >= 0) { k = 'u'; c = SUPN[b]; }
      var u = out[out.length - 1];
      if (u && u.k === k) u.t += c; else out.push({ k: k, t: c });
    });
    return out;
  }
  function rico(txt) { return tramos(txt).map(function (r) { return r.k === 'n' ? esc(r.t) : r.k === 'd' ? '<sub>' + esc(r.t) + '</sub>' : '<sup>' + esc(r.t) + '</sup>'; }).join(''); }

  /* ── líneas con un temblor leve, siempre el mismo ── */
  function azar(i) { var x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; }
  function porPuntos(p) {
    var d = 'M' + p[0][0] + ' ' + p[0][1], k = 0.17;
    for (var i = 0; i < p.length - 1; i++) {
      var a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      d += 'C' + f1(b[0] + (c[0] - a[0]) * k) + ' ' + f1(b[1] + (c[1] - a[1]) * k) + ' ' + f1(c[0] - (e[0] - b[0]) * k) + ' ' + f1(c[1] - (e[1] - b[1]) * k) + ' ' + c[0] + ' ' + c[1];
    }
    return d;
  }
  function mano(a, b, sem) {
    var L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, n = Math.max(2, Math.round(L / 34)), p = [];
    for (var i = 0; i <= n; i++) { var t = i / n, w = (i === 0 || i === n ? 0.5 : 1.1) * azar(sem * 13 + i); p.push([f1(a[0] + (b[0] - a[0]) * t + nx * w), f1(a[1] + (b[1] - a[1]) * t + ny * w)]); }
    return porPuntos(p);
  }

  /* La solución como SVG. Con parte, resalta esa parte y apaga lo demás. */
  function escena(dib, parte) {
    var halos = '', lineas = '', puntos = '', textos = '';
    dib.items.forEach(function (it, i) {
      var on = !!parte && (it.p || []).indexOf(parte) >= 0, col = on ? ACENTO : TINTA, op = parte && !on ? ' opacity=".34"' : '';
      function halo(d, w, giro) { if (on) halos += '<path d="' + d + '" stroke="' + HALO + '" stroke-width="' + w + '"' + (giro || '') + '/>'; }
      function linea(d, w, extra) { lineas += '<path d="' + d + '" stroke="' + col + '" stroke-width="' + (on ? w + 0.8 : w) + '"' + op + (extra || '') + '/>'; }
      if (it.k === 'lin' || it.k === 'gui') { var d = mano(it.a, it.b, i + 1); halo(d, 15); linea(d, it.k === 'lin' ? it.w || 2.4 : 1.4, it.k === 'gui' ? ' stroke-dasharray="5 5"' : ''); }
      else if (it.k === 'cur') { var c = porPuntos(it.pts); halo(c, 15); linea(c, 2.8); }
      else if (it.k === 'fle') {
        var w = it.w || 2, h = it.h || 8, ang = Math.atan2(it.b[1] - it.a[1], it.b[0] - it.a[0]), r = mano(it.a, it.b, i + 1);
        var punta = function (q, g) { return 'M' + f1(q[0] - h * Math.cos(g - 0.5)) + ' ' + f1(q[1] - h * Math.sin(g - 0.5)) + 'L' + q[0] + ' ' + q[1] + 'L' + f1(q[0] - h * Math.cos(g + 0.5)) + ' ' + f1(q[1] - h * Math.sin(g + 0.5)); };
        halo(r, 15); linea(r, w); linea(punta(it.b, ang), w); if (it.dos) linea(punta(it.a, ang + Math.PI), w);
      } else if (it.k === 'pto') it.pts.forEach(function (q) { halo('M' + q[0] + ' ' + q[1] + 'l0.01 0', 21); puntos += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="3.6" fill="' + col + '"' + op + '/>'; });
      else if (it.k === 'txt') {
        var s = it.s || 14, an = it.an || 'middle', ancho = String(it.t).length * s * 0.5, x0 = an === 'middle' ? it.x - ancho / 2 : an === 'end' ? it.x - ancho : it.x, prev = 0;
        var giro = it.giro ? ' transform="rotate(' + it.giro + ' ' + it.x + ' ' + it.y + ')"' : '';
        halo('M' + f1(x0 + 2) + ' ' + f1(it.y - s * 0.34) + 'L' + f1(x0 + Math.max(2.1, ancho - 2)) + ' ' + f1(it.y - s * 0.34), f1(s * 1.25), giro);
        textos += '<text x="' + it.x + '" y="' + it.y + '" text-anchor="' + an + '" fill="' + col + '"' + op + ' font-family="' + (it.r ? 'Inter, system-ui, sans-serif' : 'Fraunces, Georgia, serif') + '" font-weight="500"' + giro + '>' +
          tramos(it.t).map(function (q) { var y = q.k === 'd' ? s * 0.24 : q.k === 'u' ? -s * 0.4 : 0, dy = f1(y - prev); prev = y; return '<tspan dy="' + dy + '" font-size="' + (q.k === 'n' ? s : f1(s * 0.68)) + '">' + esc(q.t) + '</tspan>'; }).join('') + '</text>';
      }
    });
    return '<svg role="img" aria-label="' + esc(dib.alt) + '" viewBox="0 0 ' + dib.w + ' ' + dib.h + '" fill="none" stroke-linecap="round" stroke-linejoin="round">' + halos + lineas + puntos + textos + '</svg>';
  }

  /* ── dibujo a mano: cada trazo es una lista de puntos [x, y] ── */
  function suave(p) {
    if (!p.length) return '';
    var d = 'M' + f1(p[0][0]) + ' ' + f1(p[0][1]), u = p[p.length - 1];
    if (p.length === 1) return d + 'l0.01 0';
    for (var i = 1; i < p.length - 1; i++) d += 'Q' + f1(p[i][0]) + ' ' + f1(p[i][1]) + ' ' + f1((p[i][0] + p[i + 1][0]) / 2) + ' ' + f1((p[i][1] + p[i + 1][1]) / 2);
    return d + 'L' + f1(u[0]) + ' ' + f1(u[1]);
  }
  function denso(t) {
    var o = [t[0]];
    for (var i = 1; i < t.length; i++) { var a = t[i - 1], b = t[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4) || 1; for (var j = 1; j <= n; j++) o.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); }
    return o;
  }
  /* Borra lo que quede a menos de r del punto. Devuelve la misma lista si no tocó nada. */
  function borrar(trazos, p, r) {
    var toco = false, out = [];
    function cerca(q) { return Math.hypot(q[0] - p[0], q[1] - p[1]) < r; }
    trazos.forEach(function (t) {
      var d = denso(t);
      if (!d.some(cerca)) { out.push(t); return; }
      toco = true; var c = [];
      d.forEach(function (q) { if (cerca(q)) { if (c.length > 1) out.push(c); c = []; } else c.push(q); });
      if (c.length > 1) out.push(c);
    });
    return toco ? out : trazos;
  }
  function trazosSvg(trazos) { return trazos.map(function (t) { return '<path d="' + suave(t) + '"/>'; }).join(''); }
  /* El dibujo recortado a su tamaño, para verlo al lado de la solución. */
  function miDibujo(trazos) {
    var a = 1e9, b = 1e9, c = -1e9, d = -1e9, m = 22;
    trazos.forEach(function (t) { t.forEach(function (p) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }); });
    var an = Math.max(60, c - a + 2 * m), al = Math.max(60, d - b + 2 * m), w = f1(Math.max(3.4, an / 100));
    return '<svg role="img" aria-label="Tu dibujo" viewBox="' + [f1(a - m), f1(b - m), f1(an), f1(al)].join(' ') + '" fill="none" stroke="' + TINTA + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round">' + trazosSvg(trazos) + '</svg>';
  }
  function reloj(s) { s = Math.max(0, Math.min(5999, Math.floor(s || 0))); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }

  Repaso.tablero = { rico: rico, escena: escena, suave: suave, borrar: borrar, trazosSvg: trazosSvg, miDibujo: miDibujo, reloj: reloj };
})();
