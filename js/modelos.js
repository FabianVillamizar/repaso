/* Repaso · modelos de los ejercicios interactivos: mover una variable, leer una figura, calcular por pasos,
   y las figuras por pasos que salen en el reverso.
   Cada modelo recibe una variante de la tarjeta y devuelve sus textos, su dibujo y cómo se califica.
   La vista no sabe de química: un modelo nuevo, de temperatura o concentración, se agrega aquí. */
(function () {
  var MASA_CD = 112414;           // mg por mol
  var KSP = 5.9e-15;              // Cd(OH)2, OpenStax Chemistry 2e, apéndice J

  function fijo(x, d) { return x.toFixed(d).replace('.', ','); }
  function corto(x) { return Math.abs(x - Math.round(x)) < 0.05 ? String(Math.round(x)) : fijo(x, 1); }
  /* Cd²⁺ en mg/L que admite el agua antes de formar hidróxido. Solo hidróxido, sin carbonato. */
  function admite(pH) { var oh = Math.pow(10, pH - 14); return KSP / (oh * oh) * MASA_CD; }
  function pHSatura(c) { return 14 + Math.log(Math.sqrt(KSP / (c / MASA_CD))) / Math.LN10; }

  /* variante: { pzc, c0, desde, hasta, comp } */
  function superficie(k) {
    var pp = pHSatura(k.c0), sube = k.hasta > k.desde, precipita = k.comp > pp;
    var N = 8, n = k.c0 >= 50 ? 8 : 4, tope = n / 2;

    function estado(x) {
      var d = x - k.pzc, cero = Math.abs(d) <= 0.15;
      var conc = Math.min(k.c0, admite(x));
      var mas = cero ? 4 : d < 0 ? Math.max(5, Math.min(8, 4 + Math.round(-d * 1.2))) : Math.min(3, Math.max(0, 4 - Math.round(d * 1.2)));
      var peg = d > 0.15 ? Math.min(tope, Math.max(1, Math.round(d * 3))) : 0;
      var pre = Math.round((n - peg) * (1 - conc / k.c0));
      return { d: d, cero: cero, conc: conc, mas: mas, peg: peg, pre: pre, libre: n - peg - pre, carga: cero ? 'Cero' : d < 0 ? 'Positiva' : 'Negativa' };
    }
    function concTxt(c) { return c >= 10 ? String(Math.round(c)) : c >= 1 ? fijo(c, 1) : c >= 0.01 ? fijo(c, 2) : 'menos de 0,01'; }

    return {
      variable: 'pH', min: 3, max: 11, paso: 0.1, desde: k.desde, comprobar: k.comp, escala: ['3', '5', '7', '9', '11'],
      nota: 'Modelo simplificado · material de ejemplo · solo carga e hidróxido, sin enlaces ni carbonato',
      marcas: [{ x: k.pzc, t: 'carga cero · ' + corto(k.pzc) }, { x: pp, t: 'empieza a precipitar · ' + corto(pp) }],
      instruccion: 'Mueve el deslizador de punta a punta y mira la superficie, el Cd²⁺ y las dos lecturas.',
      predice: {
        p: (sube ? 'Subes' : 'Bajas') + ' el pH de ' + corto(k.desde) + ' a ' + corto(k.hasta) + '. ¿Qué le pasa al Cd²⁺ cerca de la superficie?',
        o: sube ? ['La superficie lo atrae más', 'La superficie lo repele más', 'Nada cambia'] : ['La superficie lo repele más', 'La superficie lo atrae más', 'Nada cambia'],
        r: sube ? 'Al subir el pH la superficie pierde H⁺, se vuelve más negativa y atrae al Cd²⁺.' : 'Al bajar el pH la superficie recibe H⁺, se vuelve más positiva y repele al Cd²⁺.'
      },
      comprueba: precipita ? {
        p: 'A pH ' + corto(k.comp) + ' casi no queda Cd²⁺ en el agua. ¿Puedes asegurar que se pegó al material?',
        o: ['No, una parte pudo precipitar', 'Sí, todo se pegó al material', 'Sí, a ese pH la superficie atrae más'],
        r: 'Por encima de pH ' + corto(pp) + ' una parte precipita como Cd(OH)₂ y también sale del agua.'
      } : {
        p: 'A pH ' + corto(k.comp) + ' bajó el Cd²⁺ del agua. ¿Pudo ser porque se formó hidróxido de cadmio?',
        o: ['No, a ese pH todavía cabe disuelto', 'Sí, el hidróxido se forma a cualquier pH', 'Sí, porque la superficie ya es negativa'],
        r: 'Con ' + k.c0 + ' mg/L, el hidróxido aparece desde pH ' + corto(pp) + '. Antes de ese pH hay que buscar otra causa.'
      },
      bien: precipita ? 'Predijiste bien y viste que a pH alto el Cd²⁺ también precipita.' : 'Predijiste bien y ubicaste desde qué pH puede precipitar.',
      lecturas: function (x) {
        var e = estado(x);
        return [
          { t: 'Carga de la superficie', s: e.cero ? '0' : e.d < 0 ? '+' : '−', v: e.carga },
          { t: 'Cd disuelto', v: concTxt(e.conc) + ' mg/L', n: 'sin contar lo que se pega' }
        ];
      },
      escena: function () {
        var h = '<span class="et" style="left:10px;top:8px">Agua</span><div class="solido"></div><div class="fondo"></div><span class="et" style="left:10px;bottom:8px">Superficie del material</span>', i;
        for (i = 0; i < 8; i++) h += '<span class="carga" style="left:' + (5 + i * 8.5) + '%"></span>';
        for (i = 0; i < N; i++) h += '<span class="ion">Cd²⁺</span>';
        for (i = 0; i < N; i++) h += '<span class="grano" style="left:' + (73 + (i % 4) * 6.2) + '%;bottom:' + (8 + Math.floor(i / 4) * 14) + 'px"></span>';
        return h + '<span class="et caja-et">Cd(OH)₂ sólido</span>';
      },
      /* Mueve lo que ya está dibujado, para que el deslizador no salte. */
      mover: function (el, x) {
        var e = estado(x), i;
        var cargas = el.querySelectorAll('.carga'), iones = el.querySelectorAll('.ion'), granos = el.querySelectorAll('.grano');
        for (i = 0; i < 8; i++) cargas[i].textContent = (i * e.mas) % 8 < e.mas ? '+' : '−';
        var pegX = tope === 4 ? [10, 27, 44, 61] : [20, 50], libreX = n === 8 ? [10, 21, 32, 44, 56, 68, 80, 91] : [15, 40, 62, 86];
        var ys = e.d < -0.15 ? [22, 34, 24, 36, 22, 34, 24, 36] : e.cero ? [24, 52, 32, 60, 24, 46, 36, 56] : [32, 44, 34, 46, 32, 44, 34, 46];
        for (i = 0; i < N; i++) {
          var peg = i < e.peg, j = i - e.peg, libre = !peg && j < e.libre;
          iones[i].style.opacity = peg || libre ? 1 : 0;
          if (peg) { iones[i].style.left = pegX[i] + '%'; iones[i].style.top = 'calc(72% - 21px)'; }
          else if (libre) { iones[i].style.left = libreX[j] + '%'; iones[i].style.top = ys[j] + '%'; }
          granos[i].style.opacity = i < e.pre ? 1 : 0;
        }
        el.querySelector('.caja-et').style.opacity = e.pre ? 1 : 0;
        el.setAttribute('aria-label', 'pH ' + fijo(x, 1) + '. Superficie con carga ' + e.carga.toLowerCase() + '. De ' + n + ' iones dibujados, ' + e.peg + ' pegados, ' + e.pre + ' precipitados y ' + e.libre + ' en el agua.');
      },
      _estado: estado, _pp: pp
    };
  }

  /* ════════ Figuras para leer ════════
     caja(ancho, alto) devuelve las escalas. Las posiciones salen en % para que el texto no se encoja en el celular. */
  function ejes(T, xmin, xmax, ymax) {
    var ML = 46, MR = 16, MT = 16, MB = 44, pw = T.w - ML - MR, ph = T.h - MT - MB;
    var e = {
      x: function (v) { return ML + (v - xmin) / (xmax - xmin) * pw; }, y: function (v) { return MT + (1 - v / ymax) * ph; },
      vx: function (px) { return xmin + (px - ML) / pw * (xmax - xmin); }, vy: function (py) { return (1 - (py - MT) / ph) * ymax; },
      base: MT + ph, izq: ML, der: T.w - MR, arriba: MT
    };
    e.px = function (x) { return (x / T.w * 100).toFixed(2) + '%'; }; e.py = function (y) { return (y / T.h * 100).toFixed(2) + '%'; };
    e.lineas = '<path d="M' + ML + ' ' + MT + 'V' + e.base + 'H' + e.der + '" fill="none" stroke="#8A7F6C" stroke-width="1.2"/>';
    e.tx = function (vals) { return vals.map(function (v) { return '<span class="fx" style="left:' + e.px(e.x(v)) + ';top:' + e.py(e.base + 6) + '">' + v + '</span>'; }).join(''); };
    e.ty = function (vals) { return vals.map(function (v) { return '<span class="fy" style="left:' + e.px(ML - 6) + ';top:' + e.py(e.y(v)) + '">' + v + '</span>'; }).join(''); };
    return e;
  }
  function svgFig(T, dentro) { return '<svg aria-hidden="true" viewBox="0 0 ' + T.w + ' ' + T.h + '">' + dentro + '</svg>'; }
  /* La etiqueta se abre hacia el lado donde hay espacio. */
  function etiqueta(e, T, x, y, txt, cls, abajo) {
    var der = x > T.w * (abajo ? 0.7 : 0.4);
    return '<span class="fe ' + cls + '" style="left:' + e.px(x) + ';top:' + e.py(y) + ';transform:translate(' + (der ? 'calc(-100% - 14px)' : '14px') + ',' + (abajo ? '35%' : '-125%') + ')">' + txt + '</span>';
  }

  /* variante: { max, media, c: [concentraciones], pide: 'mitad' | 'tercios' | 'casi', cerca } */
  function isoterma(k) {
    var P = k.c.map(function (c) { return [c, k.max * c / (k.media + c)]; });
    var frac = { mitad: 1 / 2, tercios: 2 / 3, casi: 0.9 }[k.pide];
    var ok = -1; P.forEach(function (p, i) { var f = p[1] / k.max; if (ok < 0 && (k.pide === 'casi' ? f >= 0.9 : Math.abs(f - frac) < 0.01)) ok = i; });
    var xTodo = k.c[k.c.length - 1], q = function (i) { return fijo(P[i][1], 2); };
    var quePide = { mitad: 'está ocupada la mitad de los sitios', tercios: 'están ocupados dos de cada tres sitios' }[k.pide];
    function vis(z) { var m = z ? k.cerca : xTodo; return P.map(function (p, i) { return i; }).filter(function (i) { return P[i][0] <= m; }); }
    return {
      p: k.pide === 'casi' ? 'Toca el primer punto donde está ocupado más del 90 % de los sitios.' : 'Toca el punto donde ' + quePide + '.',
      ctx: 'Cada punto es un ensayo con el mismo material y distinta cantidad de cadmio.',
      nota: 'Datos de ejemplo sobre una curva de Langmuir', vacio: 'Toca un punto de la curva',
      zoom: ['Acercar el inicio', 'Ver toda la curva'],
      aria: 'Gráfica de Cd retenido contra Cd que queda en el agua. Sube rápido y se aplana cerca de ' + k.max + ' mg/g.',
      dibujar: function (T, s) {
        var xm = s.zoom ? k.cerca : xTodo, e = ejes(T, 0, xm, k.max * 1.1), d = '', i;
        for (i = 0; i <= 160; i++) { var c = xm * i / 160; d += (i ? 'L' : 'M') + e.x(c).toFixed(1) + ' ' + e.y(k.max * c / (k.media + c)).toFixed(1); }
        var bien = s.sel === ok, puntos = '', etq = '';
        vis(s.zoom).forEach(function (j) {
          var x = e.x(P[j][0]), y = e.y(P[j][1]), col = '#1F5C66', anillo = j === s.sel;
          if (s.fin && j === ok) { col = '#2F7A4A'; anillo = true; } else if (s.fin && j === s.sel) col = '#A23B32';
          if (anillo) puntos += '<circle cx="' + x + '" cy="' + y + '" r="12.5" fill="#FBF9F4" stroke="' + col + '" stroke-width="3"/>';
          puntos += '<circle cx="' + x + '" cy="' + y + '" r="' + (anillo ? 7 : 5) + '" fill="' + col + '"/>';
        });
        if (s.fin) {
          if (!bien && P[s.sel][0] <= xm) etq += etiqueta(e, T, e.x(P[s.sel][0]), e.y(P[s.sel][1]), 'Tu toque', 'mal', s.sel < ok || s.sel > ok + 2);
          if (P[ok][0] <= xm) etq += etiqueta(e, T, e.x(P[ok][0]), e.y(P[ok][1]), q(ok) + ' de ' + k.max, 'bien', !bien && s.sel > ok);
        }
        var pasoX = xm > 100 ? 50 : 10, xs = [], ys = []; for (i = 0; i <= xm; i += pasoX) xs.push(i); for (i = 0; i <= k.max; i += 2) ys.push(i);
        return svgFig(T, e.lineas + '<path d="' + d + '" fill="none" stroke="#8DB4B7" stroke-width="2"/><path d="M' + e.izq + ' ' + e.y(k.max) + 'H' + e.der + '" stroke="#5E625C" stroke-width="1.5" stroke-dasharray="4 4"/>' + puntos) +
          e.tx(xs) + e.ty(ys) + '<span class="ft" style="right:18px;top:' + e.py(e.y(k.max)) + ';transform:translateY(-115%)">máximo</span><span class="ft ejex">Cd que queda en el agua, mg/L</span><span class="ft ejey">Cd retenido, mg/g</span>' + etq;
      },
      tocar: function (T, s, x, y) {
        var e = ejes(T, 0, s.zoom ? k.cerca : xTodo, k.max * 1.1), mejor = null, dm = 1e9;
        vis(s.zoom).forEach(function (i) { var d = Math.hypot(e.x(P[i][0]) - x, e.y(P[i][1]) - y); if (d < dm) { dm = d; mejor = i; } });
        return mejor;
      },
      vecino: function (s, n) { var v = vis(s.zoom), i = v.indexOf(s.sel); return v[i < 0 ? 0 : Math.max(0, Math.min(v.length - 1, i + n))]; },
      cabe: function (s) { return s.sel == null || vis(s.zoom).indexOf(s.sel) >= 0; },
      ficha: function (i) { return 'Elegiste (' + P[i][0] + '; ' + q(i) + ')'; },
      ok: function (i) { return i === ok; },
      linea: function (i) {
        var meta = k.pide === 'casi' ? 'El 90 % de ' + k.max + ' es ' + corto(k.max * 0.9) + ' mg/g. El primer punto que lo pasa retiene ' + q(ok) + ' mg/g, con ' + P[ok][0] + ' mg/L en el agua.'
          : (k.pide === 'mitad' ? 'La mitad' : 'Dos tercios') + ' de ' + k.max + ' ' + (k.pide === 'mitad' ? 'es ' : 'son ') + q(ok) + ' mg/g. Se alcanza con ' + P[ok][0] + ' mg/L en el agua.';
        return i === ok ? meta : meta + ' Tocaste ' + q(i) + ' mg/g.';
      },
      _p: P, _ok: ok
    };
  }

  /* variante: { joroba: [desde, hasta], picos: [[ángulo, alto]…], pide: 'amorfo' | 'cristal' }. La selección es { x, y, z } en grados e intensidad. */
  function difractograma(k) {
    var centro = (k.joroba[0] + k.joroba[1]) / 2, sd = (k.joroba[1] - k.joroba[0]) / 3.1, MAXY = 220;
    function base(t) { return 22 + 58 * Math.exp(-Math.pow((t - centro) / sd, 2)); }
    function pico(t) { return k.picos.reduce(function (a, p) { return a + p[1] * Math.exp(-Math.pow((t - p[0]) / 0.17, 2)); }, 0); }
    function curva(t) { return base(t) + pico(t) + 3 * Math.sin(t * 7.3) * Math.cos(t * 3.1); }
    function cercano(t) { return k.picos.slice().sort(function (a, b) { return Math.abs(a[0] - t) - Math.abs(b[0] - t); })[0]; }
    /* El margen se mide desde cada pico, así que sirve si cambian de sitio. */
    function zona(t, v, margen) {
      var p = cercano(t);
      if (Math.abs(p[0] - t) <= margen && v > base(t) + Math.min(14, p[1] * 0.35) && v < base(p[0]) + p[1] + 22) return 'pico';
      if (t >= k.joroba[0] && t <= k.joroba[1] && v < base(t) + 40) return 'joroba';
      return 'fuera';
    }
    var am = k.pide === 'amorfo', rango = k.joroba[0] + ' a ' + k.joroba[1] + '°';
    return {
      p: am ? 'Toca la señal del material sin orden cristalino.' : 'Toca una señal de un mineral cristalino.',
      ctx: 'Un difractograma muestra cuánto desvía un sólido los rayos X en cada ángulo.',
      nota: 'Patrón dibujado de ejemplo, con los ángulos del cuarzo para radiación de cobre', vacio: 'Toca una señal del patrón',
      aria: 'Difractograma de 10 a 60 grados, con una zona ancha elevada y ' + (k.picos.length > 1 ? 'picos finos.' : 'un pico fino.'),
      dibujar: function (T, s) {
        var e = ejes(T, 10, 60, MAXY), d = '', i, t, h = '', etq = '', marca = '';
        for (i = 0; i <= 1200; i++) { t = 10 + i / 24; d += (i ? 'L' : 'M') + e.x(t).toFixed(1) + ' ' + e.y(curva(t)).toFixed(1); }
        if (s.fin && am) {
          h = '<rect x="' + e.x(k.joroba[0]) + '" y="' + e.arriba + '" width="' + (e.x(k.joroba[1]) - e.x(k.joroba[0])) + '" height="' + (e.base - e.arriba) + '" fill="#2F7A4A" fill-opacity=".12" stroke="#2F7A4A" stroke-width="1.2" stroke-dasharray="4 4"/>';
          etq += '<span class="fe bien" style="right:12px;top:10px">Joroba de ' + rango + '</span>';
        }
        if (s.fin && !am) {
          k.picos.forEach(function (p) { h += '<rect x="' + (e.x(p[0]) - 9) + '" y="' + (e.y(curva(p[0])) - 8) + '" width="18" height="' + (e.y(base(p[0])) - e.y(curva(p[0])) + 12) + '" rx="6" fill="#2F7A4A" fill-opacity=".16" stroke="#2F7A4A" stroke-width="1.2"/>'; });
          etq += '<span class="fe bien" style="right:12px;top:10px">' + (k.picos.length > 1 ? 'Picos finos, cuarzo' : 'Pico fino, cuarzo') + '</span>';
        }
        if (s.sel) {
          var col = !s.fin ? '#1F5C66' : this.ok(s.sel) ? '#2F7A4A' : '#A23B32';
          marca = '<circle cx="' + e.x(s.sel.x) + '" cy="' + e.y(s.sel.y) + '" r="11" fill="#FBF9F4" fill-opacity=".55" stroke="' + col + '" stroke-width="3"/>';
          if (s.fin && !this.ok(s.sel)) etq += etiqueta(e, T, e.x(s.sel.x), e.y(s.sel.y), 'Tu toque', 'mal', true);
        }
        return svgFig(T, h + e.lineas + '<path d="' + d + '" fill="none" stroke="#1F5C66" stroke-width="1.6" stroke-linejoin="round"/>' + marca) +
          e.tx([10, 20, 30, 40, 50, 60]) + '<span class="ft ejex">2θ, grados</span><span class="ft ejey">Intensidad</span>' + etq;
      },
      tocar: function (T, s, x, y) {
        var e = ejes(T, 10, 60, MAXY), t = Math.max(10, Math.min(60, e.vx(x))), v = Math.max(0, Math.min(MAXY, e.vy(y)));
        return { x: t, y: v, z: zona(t, v, Math.max(1, 50 * 13 / (T.w - 62))) };
      },
      /* Con las flechas la marca camina sobre la curva y se detiene en cada pico. */
      vecino: function (s, n) {
        var t = s.sel ? Math.max(10, Math.min(60, s.sel.x + n)) : 10, de = s.sel ? s.sel.x : 10;
        k.picos.forEach(function (p) { if ((p[0] > de + 0.01 && p[0] <= t) || (p[0] < de - 0.01 && p[0] >= t)) t = p[0]; });
        return { x: t, y: curva(t), z: zona(t, curva(t), 0.2) };
      },
      cabe: function () { return true; },
      ficha: function (z) { return 'Elegiste ' + { pico: 'un pico fino', joroba: 'la joroba ancha', fuera: 'una zona sin señal' }[z.z]; },
      ok: function (z) { return z.z === (am ? 'joroba' : 'pico'); },
      linea: function (z) {
        var uno = k.picos.length === 1;
        var r = am ? 'La joroba ancha de ' + rango + ' es la parte sin orden, o amorfa.' : (uno ? 'El pico fino es cuarzo, un mineral ordenado.' : 'Los picos finos son cuarzo, un mineral ordenado.');
        if (this.ok(z)) return r;
        return { pico: 'Tocaste un pico fino, que es cuarzo y sí tiene orden. ', joroba: 'Tocaste la joroba, que es la parte sin orden. ', fuera: 'Ahí no hay una señal clara. ' }[z.z] + r;
      },
      _zona: zona
    };
  }

  /* ════════ Cálculo por pasos ════════
     Cada paso trae su valor, sus unidades con el factor que las convierte y los errores que sabe reconocer. */
  function cerca(v, x) { return Math.abs(v - x) <= Math.abs(x) * 0.012; }
  /* variante: { m: gramos, V: mL, c0, cf en mg/L } */
  function retencion(k) {
    var dC = k.c0 - k.cf, mg = dC * k.V / 1000, q = mg / k.m;
    return {
      p: 'Pones ' + fijo(k.m, 4) + ' g de material en ' + fijo(k.V, 1) + ' mL de agua con ' + fijo(k.c0, 1) + ' mg/L de cadmio. Al final quedan ' + fijo(k.cf, 1) + ' mg/L. ¿Cuánto cadmio retuvo cada gramo?',
      datos: [['Material', fijo(k.m, 4) + ' g'], ['Volumen', fijo(k.V, 1) + ' mL'], ['Cd inicial', fijo(k.c0, 1) + ' mg/L'], ['Cd final', fijo(k.cf, 1) + ' mg/L']],
      pasos: [
        { q: '¿Cuánto bajó la concentración?', x: dC, d: 1, u: [['mg/L', 1], ['g/L', 0.001], ['mg', 0]], pista: 'cambio = concentración inicial − concentración final',
          error: function (v) { return cerca(v, k.c0 + k.cf) ? 'Es una resta, porque la concentración bajó.' : cerca(v, -dC) ? 'Restaste al revés. Va la inicial menos la final.' : cerca(v, k.c0) || cerca(v, k.cf) ? 'Falta restar las dos concentraciones.' : ''; } },
        { q: '¿Cuántos miligramos son?', x: mg, d: 3, u: [['mg', 1], ['g', 0.001], ['mg/L', 0], ['mL', 0]], pista: 'masa de Cd = cambio de concentración × volumen en litros',
          error: function (v) { return cerca(v, dC * k.V) ? 'Faltó pasar ' + fijo(k.V, 1) + ' mL a litros.' : cerca(v, dC / k.V * 1000) || cerca(v, dC / k.V) ? 'El volumen multiplica, no divide.' : cerca(v, k.c0 * k.V / 1000) ? 'Esa es la masa inicial. Usa el cambio de concentración.' : cerca(v, k.cf * k.V / 1000) ? 'Esa es la masa que quedó en el agua. Usa el cambio de concentración.' : cerca(v, dC) ? 'Falta multiplicar por el volumen en litros.' : ''; } },
        { q: '¿Cuánto retuvo cada gramo?', x: q, d: 2, u: [['mg/g', 1], ['g/mg', 0.000001], ['mg', 0], ['mg/L', 0]], pista: 'retenido por gramo = masa de Cd ÷ masa de material',
          error: function (v) { return cerca(v, mg * k.m) ? 'La masa de material divide, no multiplica.' : cerca(v, k.m / mg) ? 'Va al revés. Son miligramos entre gramos.' : cerca(v, q * 1000) || cerca(v, q / 1000) ? 'Hay un factor de mil de diferencia. La masa ya está en gramos.' : cerca(v, dC / k.m) ? 'Usa los miligramos del paso 2, no la concentración.' : cerca(v, mg) ? 'Falta dividir entre los gramos de material.' : ''; } }
      ],
      bien: 'Retuvo ' + fijo(q, 2) + ' mg de cadmio por gramo de material.', final: fijo(q, 2) + ' mg/g'
    };
  }

  /* ════════ Figuras por pasos, para el reverso ════════ */
  function tetraedros(paso) {
    var h = '', i, cx, al;
    for (i = 0; i < 4; i++) { cx = 60 + i * 80; al = i === 2 && paso > 0;
      h += '<path d="M' + (cx - 40) + ' 170H' + (cx + 40) + 'L' + cx + ' 78Z" fill="' + (al ? '#D3E2E3' : '#E3ECEC') + '" stroke="#1F5C66" stroke-width="1.6" stroke-linejoin="round"' + (al ? ' stroke-dasharray="5 4"' : '') + '/>'; }
    for (i = 0; i < 4; i++) { cx = 60 + i * 80; al = i === 2 && paso > 0;
      h += '<circle cx="' + cx + '" cy="136" r="22" fill="' + (al ? '#FBF9F4' : '#1F5C66') + '" stroke="#1F5C66" stroke-width="2.5"/><text x="' + cx + '" y="142" font-size="16" font-weight="600" fill="' + (al ? '#174850' : '#fff') + '">' + (al ? 'Al³⁺' : 'Si⁴⁺') + '</text>'; }
    function oxi(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="11" fill="#FBF9F4" stroke="#8A7F6C" stroke-width="1.4"/><text x="' + x + '" y="' + (y + 5.5) + '" font-size="15" fill="#3B3F3A">O</text>'; }
    for (i = 0; i < 5; i++) h += oxi(20 + i * 80, 170);
    for (i = 0; i < 4; i++) h += oxi(60 + i * 80, 78);
    if (paso > 0) h += '<circle cx="246" cy="112" r="11" fill="#FBF9F4" stroke="#174850" stroke-width="1.8"/><text x="246" y="118" font-size="18" font-weight="700" fill="#174850">−</text>';
    if (paso > 1) h += '<path d="M253 101L262 58" stroke="#3B3F3A" stroke-width="1.4" stroke-dasharray="3 3"/><circle cx="266" cy="34" r="22" fill="#FBF9F4" stroke="#3B3F3A" stroke-width="2"/><text x="266" y="40" font-size="16" font-weight="600" fill="#1F2421">Na⁺</text>';
    return '<svg role="img" aria-label="Cuatro tetraedros unidos por oxígenos, paso ' + (paso + 1) + '" viewBox="0 0 360 190" text-anchor="middle" font-family="Inter, sans-serif">' + h + '</svg>';
  }
  Repaso.figuras = {
    'carga-aluminio': {
      titulo: 'Por qué el aluminio deja una carga negativa', contador: 'Carga neta', dibujar: tetraedros,
      nota: 'Dibujo plano y simplificado. A cada tetraedro le falta un oxígeno que no se ve, y la red sigue hacia los lados. La carga neta cuenta cada oxígeno compartido entre dos.',
      pasos: [
        ['0', 'Una red de cuatro tetraedros unidos por oxígenos. Todos tienen Si⁴⁺ en el centro.'],
        ['1−', 'Un Al³⁺ toma el puesto de un Si⁴⁺. Los oxígenos siguen iguales, así que falta una carga positiva.'],
        ['0', 'Un Na⁺ se acomoda cerca de ese tetraedro, sin ocupar un puesto en la red.']
      ]
    }
  };

  Repaso.modelos = { superficie: superficie, isoterma: isoterma, difractograma: difractograma, retencion: retencion };
})();
