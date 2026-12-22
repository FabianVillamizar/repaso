/* Mazo Química · tarjetas de Tablero. Se dibuja y se explica en voz alta, y después se compara con la solución.
   8 tarjetas con 3 variantes cada una, 2026-12-22. La variante cambia después de acertar.
   Cada variante: p pregunta, corta, meta en segundos, jurado, noImporta, dibujo y 4 criterios.
   Cada criterio: q, parte que resalta, mira, corrige y jurado, la pregunta con la que insiste si se falla. */
(function () {
  /* ── piezas de dibujo, sobre un lienzo de 340 × 212 ── */
  function T(t, x, y, s, p, an) { return { k: 'txt', t: t, x: x, y: y, s: s, p: p, an: an }; }
  function R(t, x, y, p, an, s) { return { k: 'txt', t: t, x: x, y: y, s: s || 13, r: 1, p: p, an: an }; }
  function A(t, x, y, p, s) { s = s || 24; return T(t, x, y + s * 0.35, s, p); }                       // átomo centrado en x, y
  function lin(a, b, p, w) { return { k: 'lin', a: a, b: b, p: p, w: w }; }
  function gui(a, b, p) { return { k: 'gui', a: a, b: b, p: p }; }
  function cur(pts, p) { return { k: 'cur', pts: pts, p: p }; }
  function fle(a, b, p, x) { return Object.assign({ k: 'fle', a: a, b: b, p: p }, x || {}); }
  function r1(n) { return Math.round(n * 10) / 10; }
  /* Enlace entre los centros de dos átomos. n es 1 o 2, w el grosor. */
  function enl(a, b, p, n, w, m) {
    var L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; m = m || 16;
    return (n === 2 ? [-3.2, 3.2] : [0]).map(function (d) {
      return lin([r1(a[0] + u[0] * m - u[1] * d), r1(a[1] + u[1] * m + u[0] * d)], [r1(b[0] - u[0] * m - u[1] * d), r1(b[1] - u[1] * m + u[0] * d)], p, w);
    });
  }
  /* Par libre, o un solo electrón, a cierta distancia del átomo. El ángulo va en grados, 90 hacia arriba. */
  function el(c, ang, p, n, d) {
    var g = ang * Math.PI / 180, x = c[0] + (d || 21) * Math.cos(g), y = c[1] - (d || 21) * Math.sin(g), e = n === 1 ? 0 : 5.5;
    return { k: 'pto', p: p, pts: n === 1 ? [[r1(x), r1(y)]] : [[r1(x - e * Math.sin(g)), r1(y - e * Math.cos(g))], [r1(x + e * Math.sin(g)), r1(y + e * Math.cos(g))]] };
  }
  function plano(x) { return Array.isArray(x) ? x.reduce(function (o, y) { return o.concat(plano(y)); }, []) : [x]; }
  function dib(alt, items) { return { w: 340, h: 212, alt: alt, items: plano(items) }; }
  function J(q, a) { return { q: q, a: a }; }
  function C(q, parte, mira, corrige, jq, ja) { return { q: q, parte: parte, mira: mira, corrige: corrige, jurado: J(jq, ja) }; }

  /* ── 1 · Lewis ── */
  function nh3(x) { var n = [x, 90]; return [A('N', n[0], n[1], ['octeto', 'par'], 30), el(n, 90, ['octeto', 'par']), enl(n, [x - 46, 134], ['octeto', 'enlaces']), enl(n, [x + 46, 134], ['octeto', 'enlaces']), enl(n, [x, 146], ['octeto', 'enlaces']),
    A('H', x - 46, 134, ['enlaces']), A('H', x + 46, 134, ['enlaces']), A('H', x, 146, ['enlaces']), R('par libre', x, 50, ['par'])]; }
  var lewis = [
    { p: 'Dibuja la estructura de Lewis del NH₃ y explica en voz alta por qué es estable y el CH₃ no.', corta: 'Lewis del NH₃. ¿Por qué es estable y el CH₃ no?', meta: 90,
      jurado: J('¿Qué carga formal tendría el N si le quitas un H⁺ al NH₃?', 'Uno negativo. Queda NH₂⁻, con dos pares libres.'), noImporta: 'Da igual hacia dónde apunten los enlaces.',
      dibujo: dib('NH₃ con tres enlaces y un par libre, junto al CH₃ con un electrón sin pareja', [nh3(100), R('NH₃, 8 electrones', 100, 199, ['octeto']),
        A('C', 256, 96, ['radical'], 26), el([256, 96], 90, ['radical'], 1), enl([256, 96], [216, 134], ['radical']), enl([256, 96], [296, 134], ['radical']), enl([256, 96], [256, 146], ['radical']), A('H', 216, 134, [], 20), A('H', 296, 134, [], 20), A('H', 256, 146, [], 20),
        R('uno solo', 256, 56, ['radical']), R('CH₃, 7 electrones', 256, 199, ['radical'])]),
      criterios: [
        C('¿Dijiste que el N completa ocho electrones?', 'octeto', '3 enlaces de 2 electrones y 1 par libre. Son 8.', 'El N pone 5 y cada H pone 1. Son 8, todos alrededor del N.', '¿Cuántos electrones de valencia tiene el NH₃ y de dónde salen?', 'Ocho. Cinco del N y uno de cada H.'),
        C('¿Hay tres enlaces sencillos N-H?', 'enlaces', 'Cada línea es un enlace sencillo, con dos electrones.', 'Van tres enlaces sencillos, uno por cada H.', '¿Por qué el H no puede tener dos enlaces en el NH₃?', 'Porque su capa se llena con dos electrones.'),
        C('¿Pusiste un par libre en el N?', 'par', 'Los dos puntos sobre el N son el par libre.', 'Al N le quedan 2 electrones sin compartir. Van como par libre.', '¿Qué parte del NH₃ se une a un H⁺?', 'El par libre del N. Así se forma NH₄⁺.'),
        C('¿Dijiste que al CH₃ le falta un electrón para completar ocho?', 'radical', 'El C tiene 7 electrones a su alrededor.', 'El C queda con 7 electrones. Por eso el CH₃ reacciona con facilidad.', '¿Qué se forma si se unen dos radicales CH₃?', 'Etano, C₂H₆. Cada C completa ocho electrones.')] },
    { p: 'Dibuja la estructura de Lewis del H₂O y explica en voz alta por qué es estable y el radical OH no.', corta: 'Lewis del H₂O. ¿Por qué es estable y el radical OH no?', meta: 90,
      jurado: J('¿Qué queda si al H₂O le quitas un H⁺, en vez de un átomo de H?', 'El ion OH⁻, con tres pares libres y carga formal uno negativo en el O.'), noImporta: 'Da igual en qué lados pongas los pares libres.',
      dibujo: dib('H₂O con dos enlaces y dos pares libres, junto al radical OH con dos pares libres y un electrón solo', [
        A('O', 100, 92, ['octeto', 'par'], 30), el([100, 92], 125, ['octeto', 'par'], 2, 23), el([100, 92], 55, ['octeto', 'par'], 2, 23), enl([100, 92], [58, 136], ['octeto', 'enlaces']), enl([100, 92], [142, 136], ['octeto', 'enlaces']), A('H', 58, 136, ['enlaces']), A('H', 142, 136, ['enlaces']),
        R('dos pares libres', 100, 50, ['par']), R('H₂O, 8 electrones', 100, 199, ['octeto']),
        A('O', 236, 102, ['radical'], 28), el([236, 102], 90, ['radical'], 1), el([236, 102], 180, ['radical']), el([236, 102], 270, ['radical']), enl([236, 102], [294, 102], ['radical']), A('H', 294, 102, []), R('uno solo', 236, 62, ['radical']), R('OH, 7 electrones', 258, 199, ['radical'])]),
      criterios: [
        C('¿Dijiste que el O del agua completa ocho electrones?', 'octeto', '2 enlaces de 2 electrones y 2 pares libres. Son 8.', 'El O pone 6 y cada H pone 1. Son 8, todos alrededor del O.', '¿Cuántos electrones de valencia tiene el H₂O y de dónde salen?', 'Ocho. Seis del O y uno de cada H.'),
        C('¿Hay dos enlaces sencillos O-H?', 'enlaces', 'Cada línea es un enlace sencillo, con dos electrones.', 'Van dos enlaces sencillos, uno por cada H.', '¿Cuántos electrones comparte el O en el H₂O?', 'Cuatro, en dos enlaces.'),
        C('¿Pusiste dos pares libres en el O?', 'par', 'Son los cuatro puntos sobre el O.', 'Al O le quedan 4 electrones sin compartir. Van como dos pares libres.', '¿Cuántos electrones del O no están en enlaces en el H₂O?', 'Cuatro. Forman dos pares libres.'),
        C('¿Dijiste que al O del radical OH le falta un electrón?', 'radical', 'El O tiene 7 electrones y uno está solo.', 'El O queda con 7 electrones. Por eso le arranca un H a otras moléculas.', '¿En qué se diferencian OH y OH⁻?', 'OH⁻ tiene un electrón más. Completa ocho y tiene carga.')] },
    { p: 'Dibuja la estructura de Lewis del CH₄ y explica en voz alta por qué es estable y el CH₃⁺ no.', corta: 'Lewis del CH₄. ¿Por qué es estable y el CH₃⁺ no?', meta: 90,
      jurado: J('¿Qué se forma si el CH₃⁺ recibe un H⁻?', 'CH₄. El H⁻ trae los dos electrones que le faltan al C.'), noImporta: 'Da igual hacia dónde apunten los enlaces.',
      dibujo: dib('CH₄ con cuatro enlaces, junto al CH₃⁺ con tres enlaces y sin pares libres', [
        A('C', 96, 104, ['octeto', 'sinpar'], 30), enl([96, 104], [96, 50], ['octeto', 'enlaces']), enl([96, 104], [96, 158], ['octeto', 'enlaces']), enl([96, 104], [42, 104], ['octeto', 'enlaces']), enl([96, 104], [150, 104], ['octeto', 'enlaces']),
        A('H', 96, 50, ['enlaces']), A('H', 96, 158, ['enlaces']), A('H', 42, 104, ['enlaces']), A('H', 150, 104, ['enlaces']), R('CH₄, 8 electrones', 96, 199, ['octeto']),
        A('C', 252, 104, ['cation', 'sinpar'], 28), enl([252, 104], [252, 56], ['cation']), enl([252, 104], [210, 134], ['cation']), enl([252, 104], [294, 134], ['cation']), A('H', 252, 56, [], 21), A('H', 210, 134, [], 21), A('H', 294, 134, [], 21), T('+', 274, 96, 20, ['cation']), R('CH₃⁺, 6 electrones', 252, 199, ['cation'])]),
      criterios: [
        C('¿Dijiste que el C del CH₄ completa ocho electrones?', 'octeto', '4 enlaces de 2 electrones. Son 8.', 'El C pone 4 y cada H pone 1. Son 8.', '¿Cuántos electrones de valencia tiene el CH₄ y de dónde salen?', 'Ocho. Cuatro del C y uno de cada H.'),
        C('¿Hay cuatro enlaces sencillos C-H?', 'enlaces', 'Cada línea es un enlace sencillo, con dos electrones.', 'Van cuatro enlaces sencillos, uno por cada H.', '¿Cuál es la carga formal del C en el CH₄?', 'Cero. Tiene 4 electrones propios, los mismos que el átomo libre.'),
        C('¿Dejaste el C sin pares libres en los dos?', 'sinpar', 'Todos los electrones están en enlaces.', 'En el CH₄ los ocho están en enlaces, y en el CH₃⁺ los seis también.', '¿Qué especie resulta si al CH₃⁺ le pones un par libre en el C?', 'El CH₃⁻, con ocho electrones y carga negativa.'),
        C('¿Dijiste que el C del CH₃⁺ tiene solo seis electrones y carga +1?', 'cation', '3 enlaces de 2 electrones. Son 6, y la carga está en el C.', 'Le faltan dos para completar ocho. Por eso busca un par de electrones.', '¿El CH₃⁺ es ácido o base de Lewis?', 'Ácido de Lewis. Acepta un par de electrones.')] }
  ];

  /* ── 2 · Geometría ── */
  function agua(x, y, p1, p2) { return [A('O', x, y, ['angular', 'pares', 'polar'], 28), el([x, y], 125, ['pares'], 2, 22), el([x, y], 55, ['pares'], 2, 22), enl([x, y], [x - 45, y + 35], ['angular']), enl([x, y], [x + 45, y + 35], ['angular']), A('H', x - 45, y + 35, ['angular']), A('H', x + 45, y + 35, ['angular'])]; }
  var forma = [
    { p: 'Dibuja la forma del CH₄ y del H₂O y explica en voz alta por qué sus ángulos son distintos.', corta: 'Forma del CH₄ y del H₂O. ¿Por qué cambian los ángulos?', meta: 100,
      jurado: J('¿Cuál de las dos moléculas es polar y por qué?', 'El H₂O. Es angular y sus dipolos no se cancelan. En el CH₄ sí se cancelan.'), noImporta: 'La línea gruesa sale hacia ti y la punteada se aleja.',
      dibujo: dib('CH₄ tetraédrico con ángulo de 109,5 grados y H₂O angular con 104,5 grados', [
        A('C', 92, 94, ['tetra'], 28), enl([92, 94], [92, 42], ['tetra']), enl([92, 94], [42, 122], ['tetra']), enl([92, 94], [104, 150], ['tetra'], 1, 6), gui([108, 102], [132, 114], ['tetra']), A('H', 92, 42, ['tetra']), A('H', 42, 122, ['tetra']), A('H', 104, 150, ['tetra']), A('H', 145, 121, ['tetra']),
        R('109,5°', 132, 72, ['tetra']), R('tetraédrica', 92, 199, ['tetra']), agua(252, 88), R('104,5°', 252, 134, ['angular']), R('dos pares libres', 252, 46, ['pares']), R('angular', 252, 199, ['angular'])]),
      criterios: [
        C('¿El CH₄ es tetraédrico, con 109,5°?', 'tetra', 'Cuatro grupos iguales quedan lo más lejos posible.', 'Con cuatro enlaces y sin pares libres, el CH₄ es tetraédrico, con 109,5°.', '¿Por qué el CH₄ no es un cuadrado plano?', 'Porque a 90° los enlaces quedarían más cerca que a 109,5°.'),
        C('¿El H₂O es angular, con cerca de 104,5°?', 'angular', 'La forma se nombra solo con los átomos.', 'El H₂O es angular, con 104,5°. Los pares libres no se nombran en la forma.', '¿Cuántos grupos de electrones rodean al O del agua?', 'Cuatro. Dos enlaces y dos pares libres.'),
        C('¿Dibujaste dos pares libres en el O?', 'pares', 'Están arriba, lejos de los enlaces.', 'El O tiene dos enlaces y dos pares libres.', '¿Qué forma tendría el H₂O si el O no tuviera pares libres?', 'Lineal, porque solo quedarían dos grupos.'),
        C('¿Dijiste que los pares libres empujan más que los enlaces?', 'pares', 'Ocupan más espacio y cierran el ángulo de los H.', 'El par libre ocupa más espacio y cierra el ángulo, de 109,5° a 104,5°.', 'Entre CH₄, NH₃ y H₂O, ¿cómo cambia el ángulo?', 'Baja con cada par libre. 109,5°, 107° y 104,5°.')] },
    { p: 'Dibuja la forma del NH₃ y del BF₃ y explica en voz alta por qué no son iguales.', corta: 'Forma del NH₃ y del BF₃. ¿Por qué no son iguales?', meta: 100,
      jurado: J('¿Cuál de las dos moléculas es polar y por qué?', 'El NH₃. En el BF₃ los tres dipolos se cancelan por simetría.'), noImporta: 'La línea gruesa sale hacia ti y la punteada se aleja.',
      dibujo: dib('NH₃ piramidal con 107 grados y un par libre, y BF₃ plano con 120 grados', [
        A('N', 88, 84, ['piramide', 'par'], 28), el([88, 84], 90, ['par', 'empuja']), enl([88, 84], [38, 112], ['piramide', 'empuja']), enl([88, 84], [98, 140], ['piramide', 'empuja'], 1, 6), gui([103, 93], [126, 106], ['piramide', 'empuja']), A('H', 38, 112, ['piramide']), A('H', 98, 140, ['piramide']), A('H', 140, 113, ['piramide']),
        R('par libre', 88, 44, ['par', 'empuja']), R('107°', 56, 146, ['piramide', 'empuja']), R('pirámide trigonal', 88, 199, ['piramide']),
        A('B', 252, 106, ['plana'], 28), enl([252, 106], [252, 54], ['plana']), enl([252, 106], [206, 134], ['plana']), enl([252, 106], [298, 134], ['plana']), A('F', 252, 54, ['plana']), A('F', 206, 134, ['plana']), A('F', 298, 134, ['plana']), R('120°', 286, 92, ['plana']), R('trigonal plana', 252, 199, ['plana'])]),
      criterios: [
        C('¿El NH₃ es una pirámide, con cerca de 107°?', 'piramide', 'El N queda en la punta y los tres H en la base.', 'El NH₃ es una pirámide trigonal, con 107°.', '¿Cuántos grupos de electrones rodean al N del NH₃?', 'Cuatro. Tres enlaces y un par libre.'),
        C('¿El BF₃ es plano, con 120°?', 'plana', 'Tres grupos se alejan hasta 120° en un plano.', 'El BF₃ es trigonal plano, con 120°.', '¿Cuántos electrones tiene el B a su alrededor en el BF₃?', 'Seis. Es una excepción a la regla del octeto.'),
        C('¿Pusiste un par libre en el N y ninguno en el B?', 'par', 'El par libre está sobre el N. El B no tiene.', 'El N tiene un par libre. El B solo tiene tres enlaces.', '¿Qué pasa si el NH₃ se encuentra con el BF₃?', 'El N le da su par al B. Se forma un enlace nuevo.'),
        C('¿Dijiste que el par libre empuja los enlaces hacia abajo?', 'empuja', 'Ocupa el cuarto lugar y cierra el ángulo a 107°.', 'El par libre ocupa un cuarto lugar. Por eso el NH₃ no queda plano.', '¿Por qué el ángulo del NH₃ es menor de 109,5°?', 'Porque el par libre ocupa más espacio que un enlace.')] },
    { p: 'Dibuja la forma del CO₂ y del SO₂ y explica en voz alta por qué una es recta y la otra no.', corta: 'Forma del CO₂ y del SO₂. ¿Por qué una es recta y la otra no?', meta: 100,
      jurado: J('¿Cuál de las dos moléculas es polar y por qué?', 'El SO₂. Es angular y sus dipolos no se cancelan. En el CO₂ quedan opuestos y se cancelan.'), noImporta: 'También vale el SO₂ con un enlace doble y uno sencillo. Los pares libres de los O no se dibujan aquí.',
      dibujo: dib('CO₂ lineal con dos enlaces dobles y SO₂ angular con un par libre en el S', [
        A('C', 90, 104, ['lineal', 'grupos'], 28), A('O', 32, 104, ['lineal'], 26), A('O', 148, 104, ['lineal'], 26), enl([90, 104], [32, 104], ['lineal', 'grupos'], 2), enl([90, 104], [148, 104], ['lineal', 'grupos'], 2), R('180°', 90, 82, ['lineal']), R('lineal', 90, 199, ['lineal']),
        A('S', 256, 88, ['angular', 'par', 'grupos'], 28), el([256, 88], 90, ['par', 'grupos']), A('O', 208, 124, ['angular'], 26), A('O', 304, 124, ['angular'], 26), enl([256, 88], [208, 124], ['angular', 'grupos'], 2), enl([256, 88], [304, 124], ['angular', 'grupos'], 2), R('par libre', 256, 48, ['par']), R('menos de 120°', 256, 158, ['angular']), R('angular', 256, 199, ['angular'])]),
      criterios: [
        C('¿El CO₂ es lineal, con 180°?', 'lineal', 'Dos grupos se alejan hasta quedar opuestos.', 'El C tiene dos grupos y ningún par libre. Queda lineal, con 180°.', '¿Cuántos pares libres tiene el C del CO₂?', 'Ninguno. Sus ocho electrones están en los dos enlaces dobles.'),
        C('¿El SO₂ es angular, con un poco menos de 120°?', 'angular', 'Son tres grupos, y uno es un par libre.', 'El S tiene tres grupos. El par libre no se nombra y la forma queda angular.', '¿Qué forma tendría el SO₂ si el S no tuviera el par libre?', 'Lineal, como el CO₂.'),
        C('¿Pusiste un par libre en el S?', 'par', 'Está sobre el S y dobla la molécula.', 'Al S le queda un par libre. Es la razón de que se doble.', '¿Cuántos electrones de valencia tiene el SO₂?', 'Dieciocho. Seis del S y seis de cada O.'),
        C('¿Dijiste que un enlace doble cuenta como un solo grupo?', 'grupos', 'El C tiene dos grupos y el S tiene tres.', 'Para la forma, cada enlace doble cuenta una vez. El C tiene dos grupos y el S tres.', '¿Cuántos grupos rodean al C del CO₂ y cuántos al S del SO₂?', 'Dos al C y tres al S, contando su par libre.')] }
  ];

  /* ── 3 · Resonancia ── */
  /* Un ion plano con tres O. d es el O del enlace doble, 0 arriba, 1 izquierda, 2 derecha. */
  function trio(centro, x, d, carga) {
    var c = [x, 96], o = [[x, 52], [x - 30, 122], [x + 30, 122]];
    return [A(centro, c[0], c[1], ['total'].concat(carga ? ['cargas'] : []), 21), carga ? R('+', x + 13, 87, ['cargas']) : []].concat(o.map(function (q, i) {
      return [A('O', q[0], q[1], i === d ? [] : ['cargas'], 21), enl(c, q, i === d ? ['formas'] : [], i === d ? 2 : 1, 0, 12), i === d ? [] : R('−', q[0] + (i === 1 ? -14 : 14), q[1] - 7, ['cargas'], null, 15)].reduce(function (a, b) { return a.concat(b); }, []);
    })).reduce(function (a, b) { return a.concat(b); }, []);
  }
  function dobles(y, xs) { return xs.map(function (x) { return fle([x - 10, y], [x + 10, y], ['hibrido'], { dos: 1, w: 1.6, h: 6 }); }); }
  var reso = [
    { p: 'Dibuja las estructuras de resonancia del ion carbonato, CO₃²⁻, y explica en voz alta qué significan.', corta: 'Estructuras de resonancia del CO₃²⁻. ¿Qué significan?', meta: 120,
      jurado: J('¿Por qué los tres enlaces C-O miden lo mismo?', 'Porque el ion real es el promedio de las tres. Cada enlace vale cuatro tercios.'), noImporta: 'Aquí no se dibujan los pares libres para que se lea. En tu hoja sí van.',
      dibujo: dib('Tres estructuras del carbonato, cada una con el enlace doble en un O distinto', [trio('C', 58, 0), trio('C', 170, 1), trio('C', 282, 2), dobles(96, [114, 226]), R('24 electrones de valencia', 170, 172, ['total']), R('el ion real es un promedio de las tres', 170, 196, ['hibrido'])]),
      criterios: [
        C('¿Contaste 24 electrones de valencia?', 'total', '4 del C, 18 de los tres O y 2 de la carga.', 'Son 4 del C, 18 de los tres O y 2 por la carga. Suman 24.', '¿De dónde salen los dos últimos electrones del CO₃²⁻?', 'De la carga dos negativo del ion.'),
        C('¿Dibujaste tres estructuras y solo se mueve el doble enlace?', 'formas', 'El doble enlace pasa por cada O. Los átomos no se mueven.', 'Son tres, una por cada O. Se mueven electrones, nunca átomos.', '¿Qué no puede cambiar entre dos estructuras de resonancia?', 'La posición de los átomos ni el total de electrones.'),
        C('¿Pusiste carga −1 en los dos O de enlace sencillo?', 'cargas', 'Cada O sencillo tiene tres pares libres y carga −1.', 'Los dos O con enlace sencillo llevan −1. Suman la carga 2− del ion.', '¿Qué carga formal tiene el O del enlace doble en el CO₃²⁻?', 'Cero. Tiene dos pares libres y dos enlaces.'),
        C('¿Dijiste que el ion real es un promedio y no salta entre formas?', 'hibrido', 'La flecha doble indica resonancia. No es un equilibrio.', 'Existe una sola estructura real, mezcla de las tres. No cambia de una a otra.', '¿En qué se diferencian la flecha de resonancia y la de equilibrio?', 'La de resonancia une dibujos de un mismo ion. La de equilibrio une especies distintas.')] },
    { p: 'Dibuja las estructuras de resonancia del ion nitrato, NO₃⁻, y explica en voz alta qué significan.', corta: 'Estructuras de resonancia del NO₃⁻. ¿Qué significan?', meta: 120,
      jurado: J('¿Qué orden tiene cada enlace N-O?', 'Cuatro tercios. Son cuatro enlaces repartidos en tres posiciones.'), noImporta: 'Aquí no se dibujan los pares libres para que se lea. En tu hoja sí van.',
      dibujo: dib('Tres estructuras del nitrato, cada una con el enlace doble en un O distinto', [trio('N', 58, 0, 1), trio('N', 170, 1, 1), trio('N', 282, 2, 1), dobles(96, [114, 226]), R('24 electrones de valencia', 170, 172, ['total']), R('el ion real es un promedio de las tres', 170, 196, ['hibrido'])]),
      criterios: [
        C('¿Contaste 24 electrones de valencia?', 'total', '5 del N, 18 de los tres O y 1 de la carga.', 'Son 5 del N, 18 de los tres O y 1 por la carga. Suman 24.', '¿Por qué el NO₃⁻ y el CO₃²⁻ tienen los mismos electrones?', 'El N trae uno más que el C, y el carbonato tiene una carga negativa más.'),
        C('¿Dibujaste tres estructuras y solo se mueve el doble enlace?', 'formas', 'El doble enlace pasa por cada O. Los átomos no se mueven.', 'Son tres, una por cada O. Se mueven electrones, nunca átomos.', '¿Por qué el N no puede tener dos enlaces dobles en el NO₃⁻?', 'Tendría diez electrones, y en el segundo período el máximo es ocho.'),
        C('¿Pusiste +1 en el N y −1 en los dos O sencillos?', 'cargas', 'Más uno y dos veces menos uno suman −1.', 'El N lleva +1 y los dos O sencillos −1. Suman la carga del ion.', '¿Por qué el N del nitrato tiene carga formal +1?', 'Tiene cuatro enlaces y cuenta 4 electrones propios. El átomo libre tiene 5.'),
        C('¿Dijiste que el ion real es un promedio y no salta entre formas?', 'hibrido', 'La flecha doble indica resonancia. No es un equilibrio.', 'Existe una sola estructura real, mezcla de las tres. No cambia de una a otra.', '¿Cómo se comparan las longitudes de los tres enlaces N-O?', 'Son iguales, entre un enlace sencillo y uno doble.')] },
    { p: 'Dibuja las estructuras de resonancia del ion acetato, CH₃COO⁻, y explica en voz alta qué significan.', corta: 'Estructuras de resonancia del CH₃COO⁻. ¿Qué significan?', meta: 120,
      jurado: J('¿Por qué los dos enlaces C-O del acetato miden lo mismo?', 'Porque el ion real es el promedio de las dos. Cada enlace vale uno y medio.'), noImporta: 'Aquí no se dibujan los pares libres para que se lea. En tu hoja sí van.',
      dibujo: dib('Dos estructuras del acetato, con el enlace doble y la carga intercambiados entre los dos O', [
        [[74, 0], [248, 1]].map(function (z) {
          var x = z[0], c = [x + 14, 92], o = [[x + 50, 56], [x + 50, 128]], s = z[1];
          return [T('H₃C', x - 36, 100, 22, ['total']), enl([x - 20, 92], c, ['total'], 1, 0, 12), A('C', c[0], c[1], ['total'], 22)].concat(o.map(function (q, i) {
            return [A('O', q[0], q[1], i === s ? [] : ['cargas'], 22), enl(c, q, i === s ? ['formas'] : [], i === s ? 2 : 1, 0, 13), i === s ? [] : R('−', q[0] + 15, q[1] - 8, ['cargas'], null, 15)].reduce(function (a, b) { return a.concat(b); }, []);
          })).reduce(function (a, b) { return a.concat(b); }, []);
        }).reduce(function (a, b) { return a.concat(b); }, []),
        fle([152, 92], [180, 92], ['hibrido'], { dos: 1, w: 1.8, h: 7 }), R('24 electrones de valencia', 170, 172, ['total']), R('el ion real es un promedio de las dos', 170, 196, ['hibrido'])]),
      criterios: [
        C('¿Contaste 24 electrones de valencia?', 'total', '8 de los dos C, 3 de los H, 12 de los O y 1 de la carga.', 'Son 8 de los dos C, 3 de los H, 12 de los O y 1 por la carga. Suman 24.', '¿Cuántos electrones de valencia ponen los dos O del acetato?', 'Doce, seis cada uno.'),
        C('¿Dibujaste dos estructuras y solo se mueve el doble enlace?', 'formas', 'El doble enlace pasa de un O al otro.', 'Son dos, una por cada O. El CH₃ no participa.', '¿Por qué el CH₃ del acetato no participa en la resonancia?', 'Su C ya tiene cuatro enlaces sencillos y ningún par libre.'),
        C('¿Pusiste la carga −1 en el O de enlace sencillo?', 'cargas', 'La carga cambia de O junto con el enlace.', 'El O con enlace sencillo lleva −1. El del doble enlace queda en cero.', '¿Cuántos pares libres tiene el O con carga −1 en el acetato?', 'Tres. El otro O tiene dos.'),
        C('¿Dijiste que el ion real es un promedio y no salta entre formas?', 'hibrido', 'La flecha doble indica resonancia. No es un equilibrio.', 'Existe una sola estructura real, mezcla de las dos. No cambia de una a otra.', '¿Dónde está la carga negativa en el acetato real?', 'Repartida por igual entre los dos O.')] }
  ];

  /* ── 4 · Diagramas de energía ── */
  function ejes(x, y) { return [fle([30, 188], [30, 12]), fle([30, 188], [332, 188]), { k: 'txt', t: y, x: 18, y: 100, s: 13, r: 1, giro: -90 }, R(x, 181, 205)]; }
  var INTER = '¿Qué diferencia hay entre un intermedio y un estado de transición?', INTERA = 'El intermedio está en un valle y a veces se aísla. El estado de transición está en la cima y nunca se aísla.';
  var energia = [
    { p: 'Dibuja el diagrama de energía de una reacción exotérmica de dos pasos, con el primero como paso lento.', corta: 'Diagrama de energía, exotérmica, dos pasos, el primero lento.', meta: 120,
      jurado: J('¿Qué cambia en el diagrama si agregas un catalizador?', 'La ruta. La nueva tiene una Eₐ menor. Los reactivos, los productos y ΔH no cambian.'), noImporta: 'Da igual la altura exacta. Importa qué queda más arriba y qué más abajo.',
      dibujo: dib('Diagrama de energía con dos máximos, el primero más alto, un intermedio en el valle y los productos más abajo que los reactivos', [ejes('Avance de la reacción', 'Energía'),
        gui([92, 124], [144, 124], ['ea']), gui([256, 124], [326, 124], ['niveles']),
        cur([[42, 124], [66, 123], [86, 121], [103, 98], [118, 54], [131, 36], [145, 55], [160, 88], [176, 100], [192, 90], [206, 69], [219, 62], [232, 80], [247, 122], [262, 150], [280, 156], [322, 157]], ['niveles', 'valle', 'pico']),
        fle([131, 122], [131, 42], ['ea', 'pico'], { dos: 1 }), fle([312, 126], [312, 153], ['niveles']), R('Reactivos', 66, 143, ['niveles', 'ea']), R('Productos', 290, 175, ['niveles']), R('Intermedio', 186, 119, ['valle']), T('‡', 131, 27, 17, ['valle', 'pico']), T('‡', 219, 53, 17, ['valle']), T('Eₐ', 112, 52, 17, ['ea'], 'end'), R('ΔH negativo', 326, 115, ['niveles'], 'end')]),
      criterios: [
        C('¿Los productos quedan más abajo que los reactivos?', 'niveles', 'La reacción libera energía, por eso ΔH es negativo.', 'Es exotérmica. Los productos terminan más abajo que los reactivos.', '¿Una reacción exotérmica siempre es rápida?', 'No. La rapidez depende de Eₐ, no de ΔH.'),
        C('¿Hay dos máximos con un intermedio entre ellos?', 'valle', 'Cada paso tiene su máximo. En el valle está el intermedio.', 'Dos pasos dan dos máximos, con el intermedio en el valle.', INTER, INTERA),
        C('¿El primer máximo es el más alto?', 'pico', 'El primer paso tiene la barrera más grande.', 'El paso lento es el primero, así que su barrera es la mayor.', '¿Por qué el paso lento fija la velocidad total?', 'Porque la reacción no puede avanzar más rápido que su paso más lento.'),
        C('¿Marcaste la Eₐ desde los reactivos?', 'ea', 'Va desde los reactivos hasta el primer máximo.', 'La Eₐ se mide desde los reactivos hasta el primer máximo.', '¿Qué le pasa a la velocidad si la Eₐ es mayor?', 'Baja, porque menos moléculas tienen la energía necesaria.')] },
    { p: 'Dibuja el diagrama de energía de una reacción exotérmica de dos pasos, con el segundo como paso lento.', corta: 'Diagrama de energía, exotérmica, dos pasos, el segundo lento.', meta: 120,
      jurado: J('¿Qué especie está en el valle y qué hay en cada cima?', 'En el valle, el intermedio. En cada cima, un estado de transición, que no se puede aislar.'), noImporta: 'Da igual la altura exacta. Importa qué queda más arriba y qué más abajo.',
      dibujo: dib('Diagrama de energía con dos máximos, el segundo más alto, un intermedio en el valle y los productos más abajo que los reactivos', [ejes('Avance de la reacción', 'Energía'),
        gui([168, 104], [222, 104], ['barrera']), gui([262, 128], [326, 128], ['niveles']),
        cur([[42, 128], [62, 127], [78, 122], [94, 98], [108, 78], [122, 82], [138, 99], [154, 104], [170, 101], [184, 76], [197, 46], [210, 34], [224, 52], [240, 104], [254, 146], [272, 157], [322, 158]], ['niveles', 'valle', 'pico']),
        fle([210, 102], [210, 40], ['barrera', 'pico'], { dos: 1 }), fle([312, 130], [312, 154], ['niveles']), R('Reactivos', 66, 147, ['niveles']), R('Productos', 290, 175, ['niveles']), R('Intermedio', 152, 123, ['valle', 'barrera']), T('‡', 108, 69, 17, ['valle']), T('‡', 210, 25, 17, ['valle', 'pico']), R('barrera del paso 2', 186, 50, ['barrera'], 'end'), R('ΔH negativo', 326, 118, ['niveles'], 'end')]),
      criterios: [
        C('¿Los productos quedan más abajo que los reactivos?', 'niveles', 'La reacción libera energía, por eso ΔH es negativo.', 'Es exotérmica. Los productos terminan más abajo que los reactivos.', '¿Qué signo tiene ΔH y cómo se lee en el diagrama?', 'Negativo. Es la altura de los productos menos la de los reactivos.'),
        C('¿Hay dos máximos con un intermedio entre ellos?', 'valle', 'Cada paso tiene su máximo. En el valle está el intermedio.', 'Dos pasos dan dos máximos, con el intermedio en el valle.', INTER, INTERA),
        C('¿El segundo máximo es el más alto?', 'pico', 'Aquí el segundo estado de transición es el de mayor energía.', 'El segundo paso es el lento. Su máximo va más arriba que el primero.', '¿Qué hace el intermedio mientras espera el paso lento?', 'Casi siempre vuelve a reactivos, porque esa barrera es más baja.'),
        C('¿Mediste la barrera del segundo paso desde el intermedio?', 'barrera', 'Va desde el valle hasta el segundo máximo.', 'Cada barrera se mide desde donde empieza su paso. El segundo empieza en el intermedio.', '¿Desde dónde se mide la Eₐ de toda la reacción?', 'Desde los reactivos hasta la cima más alta, porque el primer paso es rápido y reversible.')] },
    { p: 'Dibuja el diagrama de energía de una reacción endotérmica de un solo paso y marca Eₐ y ΔH.', corta: 'Diagrama de energía, endotérmica, un solo paso. Marca Eₐ y ΔH.', meta: 90,
      jurado: J('¿Cuánto vale la barrera de la reacción inversa?', 'Eₐ menos ΔH. Va desde los productos hasta el mismo máximo.'), noImporta: 'Da igual la altura exacta. Importa qué queda más arriba y qué más abajo.',
      dibujo: dib('Diagrama de energía con un solo máximo y los productos más arriba que los reactivos', [ejes('Avance de la reacción', 'Energía'),
        gui([98, 156], [322, 156], ['ea', 'dh']), cur([[42, 156], [76, 155], [100, 148], [124, 112], [146, 62], [166, 40], [186, 54], [206, 84], [228, 100], [256, 104], [322, 104]], ['niveles', 'uno']),
        fle([166, 154], [166, 46], ['ea'], { dos: 1 }), fle([300, 154], [300, 109], ['dh']), R('Reactivos', 70, 175, ['niveles']), R('Productos', 286, 95, ['niveles']), T('‡', 166, 31, 17, ['uno']), T('Eₐ', 158, 118, 17, ['ea'], 'end'), R('ΔH positivo', 292, 136, ['dh'], 'end')]),
      criterios: [
        C('¿Los productos quedan más arriba que los reactivos?', 'niveles', 'La reacción absorbe energía.', 'Es endotérmica. Los productos terminan más arriba que los reactivos.', '¿Qué signo tiene ΔH en una reacción endotérmica?', 'Positivo, porque absorbe calor.'),
        C('¿Hay un solo máximo y ningún valle?', 'uno', 'Un paso, un estado de transición y ningún intermedio.', 'Un solo paso tiene un solo máximo. Sin valle no hay intermedio.', '¿Cómo se vería el diagrama si hubiera un intermedio?', 'Con dos máximos y un valle entre ellos.'),
        C('¿Marcaste la Eₐ desde los reactivos hasta el máximo?', 'ea', 'Empieza en los reactivos, no en el eje.', 'La Eₐ se mide desde los reactivos hasta el máximo.', '¿Puede la Eₐ ser menor que ΔH en este paso endotérmico?', 'No. El máximo está por encima de los productos.'),
        C('¿Marcaste ΔH de reactivos a productos?', 'dh', 'La flecha sube, por eso ΔH es positivo.', 'ΔH va del nivel de los reactivos al de los productos. No llega al máximo.', '¿Cambia ΔH si agregas un catalizador?', 'No. Cambia la Eₐ, no los reactivos ni los productos.')] }
  ];

  /* ── 5 · Titulaciones. 50,0 mL de 0,100 M con 0,100 M, calculadas a 25 °C ── */
  var KW = 1e-14;
  /* pH con balance de cargas exacto. tipo: 'ad' ácido débil, 'af' ácido fuerte, 'bd' base débil. */
  function pH(tipo, K, v) {
    var V = 50 + v, a = 5 / V, b = 0.1 * v / V, lo = 0, hi = 14;
    for (var i = 0; i < 60; i++) {
      var m = (lo + hi) / 2, h = Math.pow(10, -m), oh = KW / h;
      var q = tipo === 'ad' ? h + b - oh - a * K / (K + h) : tipo === 'af' ? h + b - oh - a : h + a * h / (h + KW / K) - oh - b;
      if (q > 0) lo = m; else hi = m;
    }
    return (lo + hi) / 2;
  }
  function vx(v) { return r1(44 + v * 3.4); } function py(p) { return r1(180 - p * 11.6); }
  function curva(tipo, K) { return [0, 1, 2.5, 5, 10, 17, 25, 33, 40, 45, 48, 49.2, 49.8, 50, 50.2, 50.8, 52, 55, 60, 70, 80].map(function (v) { return [vx(v), py(pH(tipo, K, v))]; }); }
  function marco(titulante) {
    return [fle([44, 180], [44, 10]), fle([44, 180], [334, 180]), { k: 'txt', t: 'pH', x: 26, y: 22, s: 14, r: 1 }].concat([2, 7, 12].map(function (n) { return R(String(n), 36, py(n) + 4, null, 'end', 12); }), [25, 50, 75].map(function (n) { return R(String(n), vx(n), 194, null, null, 12); }), [R('mL de ' + titulante, 189, 209)]);
  }
  function punto(v, p, parte) { return { k: 'pto', pts: [[vx(v), py(p)]], p: parte }; }
  var titula = [
    { p: 'Dibuja la curva de titulación del ácido acético 0,1 M con NaOH 0,1 M y explica en voz alta sus puntos clave.', corta: 'Titulación de CH₃COOH con NaOH. Explica sus puntos clave.', meta: 150,
      jurado: J('¿Qué indicador usarías y por qué?', 'Fenolftaleína. Cambia entre pH 8,3 y 10,0, cerca del punto de equivalencia.'), noImporta: 'Son 50 mL de ácido. Importa la forma y dónde caen los puntos, no cada valor.',
      dibujo: dib('Curva que empieza cerca de pH 3, sube despacio, y salta en 50 mL con equivalencia en pH 8,7', [marco('NaOH'), gui([vx(0), py(4.74)], [vx(25), py(4.74)], ['media']), gui([vx(25), 180], [vx(25), py(4.74)], ['media']), gui([vx(50), 180], [vx(50), py(8.72)], ['equi']),
        cur(curva('ad', 1.8e-5), []), punto(0, 2.87, ['inicio']), punto(25, 4.74, ['media']), punto(50, 8.72, ['equi', 'sal']), R('pH 2,9', 54, 163, ['inicio'], 'start'), R('pH = pKa, 4,74', vx(25), 112, ['media']), R('equivalencia, 8,7', 204, 74, ['equi'], 'end'), R('queda acetato', 224, 98, ['sal'], 'start')]),
      criterios: [
        C('¿Empieza cerca de pH 3 y no en pH 1?', 'inicio', 'El ácido débil se ioniza poco.', 'El ácido acético 0,1 M empieza en pH 2,9, porque es débil y se ioniza poco.', '¿Por qué el HCl 0,1 M empieza en pH 1 y el acético en 2,9?', 'El HCl se ioniza por completo y el acético solo un poco.'),
        C('¿Marcaste que en la mitad el pH es igual al pKa?', 'media', 'En 25 mL hay igual cantidad de ácido y de acetato.', 'En la mitad del volumen de equivalencia el pH vale 4,74, el pKa.', '¿Por qué el pH casi no cambia alrededor de los 25 mL?', 'Porque ahí hay un amortiguador de ácido acético y acetato.'),
        C('¿La equivalencia queda por encima de pH 7?', 'equi', 'Está en 50 mL y pH 8,7.', 'En la equivalencia el pH es 8,7. Con ácido y base fuertes daría 7.', '¿Qué se iguala en el punto de equivalencia?', 'Los moles de base agregada y los de ácido inicial.'),
        C('¿Dijiste que ahí queda acetato, que es una base débil?', 'sal', 'El acetato toma H⁺ del agua y deja OH⁻.', 'En la equivalencia queda acetato. Reacciona con el agua y deja OH⁻.', '¿Qué especies del ácido quedan en la equivalencia?', 'Casi solo acetato, CH₃COO⁻.')] },
    { p: 'Dibuja la curva de titulación del HCl 0,1 M con NaOH 0,1 M y explica en voz alta sus puntos clave.', corta: 'Titulación de HCl con NaOH. Explica sus puntos clave.', meta: 120,
      jurado: J('¿Qué indicador usarías y por qué?', 'Fenolftaleína o rojo de metilo. Los dos cambian dentro del salto.'), noImporta: 'Son 50 mL de ácido. Importa la forma y dónde caen los puntos, no cada valor.',
      dibujo: dib('Curva que empieza en pH 1, salta entre pH 3 y 11 y tiene la equivalencia en pH 7', [marco('NaOH'), gui([vx(50), 180], [vx(50), py(7)], ['equi']), cur(curva('af'), []), punto(0, 1, ['inicio']), punto(50, 7, ['equi']),
        R('pH 1', 56, 160, ['inicio'], 'start'), R('equivalencia, pH 7', 204, py(7) + 4, ['equi'], 'end'), fle([228, py(3)], [228, py(11)], ['salto'], { dos: 1, w: 1.6 }), R('salto de 3 a 11', 236, 104, ['salto'], 'start'), R('sobra OH⁻', 250, 62, ['exceso'], 'start')]),
      criterios: [
        C('¿Empieza en pH 1?', 'inicio', 'El HCl se ioniza por completo, así que hay 0,1 M de H⁺.', 'Con HCl 0,1 M el pH inicial es 1.', '¿Qué pH inicial tendría un HCl diez veces más diluido?', 'Cerca de 2. Diez veces menos H⁺ sube el pH en uno.'),
        C('¿La equivalencia queda en pH 7?', 'equi', 'Está en 50 mL. Solo quedan agua, Na⁺ y Cl⁻.', 'En la equivalencia el pH es 7, porque ni el Na⁺ ni el Cl⁻ cambian el pH.', '¿Por qué el Cl⁻ no cambia el pH?', 'Es la base conjugada de un ácido fuerte y casi no toma H⁺.'),
        C('¿Dibujaste un salto casi vertical, de 3 a 11?', 'salto', 'Entre 49 y 51 mL el pH sube ocho unidades.', 'Cerca de los 50 mL la curva es casi vertical, de pH 3 a 11.', '¿El salto es mayor con un ácido fuerte o con uno débil?', 'Con uno fuerte. El débil empieza el salto desde un pH más alto.'),
        C('¿Dijiste que después manda el OH⁻ que sobra?', 'exceso', 'Ya no hay ácido. La curva se aplana arriba.', 'Pasada la equivalencia, el pH lo fija el NaOH que sobra.', 'Pasada la equivalencia, ¿se parece esta curva a la de un ácido débil?', 'Sí, son casi iguales. En las dos manda el NaOH que sobra.')] },
    { p: 'Dibuja la curva de titulación del NH₃ 0,1 M con HCl 0,1 M y explica en voz alta sus puntos clave.', corta: 'Titulación de NH₃ con HCl. Explica sus puntos clave.', meta: 150,
      jurado: J('¿Qué indicador usarías y por qué?', 'Rojo de metilo. Cambia entre pH 4,2 y 6,0, y la equivalencia está en 5,3.'), noImporta: 'Son 50 mL de NH₃. Importa la forma y dónde caen los puntos, no cada valor.',
      dibujo: dib('Curva que empieza en pH 11, baja despacio y cae en 50 mL con equivalencia en pH 5,3', [marco('HCl'), gui([vx(0), py(9.26)], [vx(25), py(9.26)], ['media']), gui([vx(25), 180], [vx(25), py(9.26)], ['media']), gui([vx(50), 180], [vx(50), py(5.28)], ['equi']),
        cur(curva('bd', 1.8e-5), []), punto(0, 11.13, ['inicio']), punto(25, 9.26, ['media']), punto(50, 5.28, ['equi', 'sal']), R('pH 11,1', 54, 40, ['inicio'], 'start'), R('pH = pKa, 9,26', vx(25) + 6, 58, ['media'], 'start'), R('equivalencia, 5,3', 224, 106, ['equi'], 'start'), R('queda NH₄⁺', 224, 124, ['sal'], 'start')]),
      criterios: [
        C('¿Empieza en pH básico, cerca de 11?', 'inicio', 'El NH₃ es una base débil. No llega a 13.', 'El NH₃ 0,1 M empieza en pH 11,1. Una base fuerte empezaría en 13.', '¿Por qué el NH₃ 0,1 M no empieza en pH 13?', 'Porque es una base débil y forma poco OH⁻.'),
        C('¿Marcaste que en la mitad el pH es igual al pKa del NH₄⁺?', 'media', 'En 25 mL hay igual cantidad de NH₃ y de NH₄⁺.', 'En la mitad el pH vale 9,26, el pKa del NH₄⁺.', '¿De qué ácido es el pKa que se lee en la mitad de esta curva?', 'Del NH₄⁺, el ácido conjugado del NH₃.'),
        C('¿La equivalencia queda por debajo de pH 7?', 'equi', 'Está en 50 mL y pH 5,3.', 'En la equivalencia el pH es 5,3. Con ácido y base fuertes daría 7.', '¿Por qué la fenolftaleína no sirve para titular NH₃ con HCl?', 'Cambia entre 10,0 y 8,3, antes de la equivalencia.'),
        C('¿Dijiste que ahí queda NH₄⁺, que es un ácido débil?', 'sal', 'El NH₄⁺ le cede H⁺ al agua.', 'En la equivalencia queda NH₄⁺. Le cede H⁺ al agua y el pH baja de 7.', '¿Qué reacción baja el pH en la equivalencia?', 'NH₄⁺ más H₂O da NH₃ más H₃O⁺.')] }
  ];

  /* ── 6 · Fases ── */
  var fases = [
    { p: 'Dibuja el diagrama de fases del agua y explica en voz alta qué tiene de raro.', corta: 'Diagrama de fases del agua. ¿Qué tiene de raro?', meta: 120,
      jurado: J('¿Por qué el hielo flota en el agua?', 'Porque es menos denso. Los puentes de hidrógeno dejan canales vacíos en el cristal.'), noImporta: 'No está a escala. Importa hacia dónde se inclina cada línea.',
      dibujo: dib('Diagrama de fases del agua, con la línea entre sólido y líquido inclinada a la izquierda', [fle([30, 188], [30, 12]), fle([30, 188], [332, 188]), { k: 'txt', t: 'Presión', x: 18, y: 100, s: 13, r: 1, giro: -90 }, R('Temperatura', 181, 205),
        cur([[34, 184], [66, 174], [98, 158], [122, 138]], ['regiones']), cur([[122, 138], [172, 124], [222, 98], [262, 62]], ['regiones', 'critico']), cur([[122, 138], [116, 100], [109, 60], [102, 18]], ['regiones', 'fusion']),
        { k: 'pto', pts: [[122, 138]], p: ['triple'] }, { k: 'pto', pts: [[262, 62]], p: ['critico'] }, R('Sólido', 68, 96, ['regiones'], null, 15), R('Líquido', 168, 74, ['regiones'], null, 15), R('Gas', 252, 140, ['regiones'], null, 15), R('punto triple', 130, 157, ['triple'], 'start'), R('0,01 °C', 130, 172, ['triple'], 'start'), R('punto crítico', 262, 50, ['critico']), R('374 °C', 270, 78, ['critico'], 'start'), R('se inclina a la izquierda', 114, 28, ['fusion'], 'start')]),
      criterios: [
        C('¿Pusiste sólido, líquido y gas en su lugar?', 'regiones', 'Sólido en lo frío, gas a baja presión y líquido entre los dos.', 'El sólido va a la izquierda, el gas abajo a la derecha y el líquido arriba en el centro.', '¿Qué pasa sobre una línea del diagrama de fases?', 'Las dos fases que separa están en equilibrio.'),
        C('¿La línea entre sólido y líquido se inclina a la izquierda?', 'fusion', 'Al subir la presión, el hielo funde a menor temperatura.', 'En el agua se inclina a la izquierda. En casi todas las sustancias va a la derecha.', '¿Qué le hace la presión al punto de fusión del hielo?', 'Lo baja, porque favorece al líquido, que ocupa menos espacio.'),
        C('¿Marcaste el punto triple donde se juntan las tres líneas?', 'triple', 'Ahí están en equilibrio las tres fases.', 'El punto triple es el cruce de las tres líneas. En el agua está a 0,01 °C y 0,006 atm.', '¿Qué le pasa al hielo si lo calientas por debajo de 0,006 atm?', 'Se sublima. Pasa a vapor sin fundirse.'),
        C('¿La línea entre líquido y gas termina en un punto crítico?', 'critico', 'Más allá no se distinguen líquido y gas.', 'La línea se corta en el punto crítico, a 374 °C y 218 atm.', '¿Qué hay más allá del punto crítico?', 'Un fluido supercrítico. Ya no se distinguen líquido y gas.')] },
    { p: 'Dibuja el diagrama de fases del CO₂ y explica en voz alta por qué el hielo seco no se derrite a 1 atm.', corta: 'Diagrama de fases del CO₂. ¿Por qué no se derrite a 1 atm?', meta: 120,
      jurado: J('¿Cómo podrías tener CO₂ líquido?', 'Entre −56 y 31 °C, con una presión mayor que la de vapor. Nunca con menos de 5,1 atm.'), noImporta: 'No está a escala. Importa que la línea de 1 atm pase por debajo del punto triple.',
      dibujo: dib('Diagrama de fases del CO₂, con la línea de 1 atm por debajo del punto triple', [fle([30, 188], [30, 12]), fle([30, 188], [332, 188]), { k: 'txt', t: 'Presión', x: 18, y: 100, s: 13, r: 1, giro: -90 }, R('Temperatura', 181, 205),
        cur([[36, 182], [72, 166], [108, 140], [134, 108]], ['sublima']), cur([[134, 108], [174, 96], [212, 78], [246, 52]], ['critico']), cur([[134, 108], [140, 80], [147, 48], [154, 18]], ['fusion']), gui([32, 154], [326, 154], ['sublima']),
        { k: 'pto', pts: [[134, 108]], p: ['triple'] }, { k: 'pto', pts: [[246, 52]], p: ['critico'] }, { k: 'pto', pts: [[91, 154]], p: ['sublima'] }, R('Sólido', 78, 78, ['fusion'], null, 15), R('Líquido', 186, 62, ['fusion'], null, 15), R('Gas', 300, 100, [], null, 15), R('punto triple, 5,1 atm', 144, 124, ['triple'], 'start'), R('punto crítico, 31 °C', 252, 40, ['critico']), R('1 atm', 324, 149, ['sublima'], 'end'), R('se sublima a −78,5 °C', 98, 172, ['sublima'], 'start')]),
      criterios: [
        C('¿El punto triple queda por encima de 1 atm?', 'triple', 'Está a 5,1 atm y −56,4 °C.', 'El punto triple del CO₂ está a 5,1 atm. Por debajo no hay líquido estable.', '¿Dónde queda el punto triple del agua frente a 1 atm?', 'Muy por debajo, a 0,006 atm. Por eso el agua sí se ve líquida.'),
        C('¿La línea de 1 atm pasa de sólido a gas sin tocar el líquido?', 'sublima', 'Al calentar cruza una sola línea, a −78,5 °C.', 'A 1 atm se pasa directo de sólido a gas, a −78,5 °C.', '¿Cómo se llama el paso directo de sólido a gas?', 'Sublimación. Al revés es deposición.'),
        C('¿La línea entre sólido y líquido se inclina a la derecha?', 'fusion', 'Es lo normal. El sólido es más denso que el líquido.', 'En el CO₂ se inclina a la derecha. Más presión sube el punto de fusión.', '¿Qué te dice la inclinación a la derecha sobre las densidades?', 'Que el sólido es más denso que el líquido.'),
        C('¿Marcaste el punto crítico al final de la línea entre líquido y gas?', 'critico', 'Está a 31,1 °C y 73 atm.', 'La línea termina en el punto crítico, a 31,1 °C y 73 atm.', '¿Se puede licuar CO₂ a 40 °C subiendo la presión?', 'No. Está por encima de su temperatura crítica.')] },
    { p: 'Dibuja la curva de calentamiento del agua a 1 atm, de −25 °C a 125 °C, y explica en voz alta sus tramos.', corta: 'Curva de calentamiento del agua, de −25 °C a 125 °C.', meta: 120,
      jurado: J('¿A dónde va el calor mientras la temperatura no sube?', 'A vencer las fuerzas entre las moléculas. No aumenta su energía cinética media.'), noImporta: 'Los tramos inclinados no están a escala. El segundo escalón debe ser mucho más largo.',
      dibujo: dib('Curva de temperatura contra calor agregado, con un escalón corto a 0 °C y uno largo a 100 °C', [fle([44, 188], [44, 12]), fle([44, 188], [332, 188]), { k: 'txt', t: 'Temperatura', x: 14, y: 100, s: 13, r: 1, giro: -90 }, R('Calor agregado', 188, 205),
        lin([54, 172], [62, 142], ['subidas']), lin([62, 142], [92, 142], ['fusion']), lin([92, 142], [130, 64], ['subidas']), lin([130, 64], [292, 64], ['largo', 'ebulle']), lin([292, 64], [299, 38], ['subidas']), gui([44, 142], [60, 142], ['fusion']), gui([44, 64], [128, 64], ['ebulle']),
        R('0', 38, 146, ['fusion'], 'end', 12), R('100', 40, 68, ['ebulle'], 'end', 12), R('funde, 6,01 kJ/mol', 98, 158, ['fusion', 'largo'], 'start'), R('hierve, 40,7 kJ/mol', 212, 54, ['ebulle', 'largo']), R('hielo', 70, 178, ['subidas'], 'start'), R('líquido', 120, 108, ['subidas'], 'start'), R('vapor', 306, 84, ['subidas'])]),
      criterios: [
        C('¿Hay un escalón plano a 0 °C, donde funde?', 'fusion', 'La temperatura no sube hasta que se acaba el hielo.', 'A 0 °C la temperatura se queda fija mientras el hielo se funde.', '¿Qué fases hay en el escalón de 0 °C?', 'Hielo y agua líquida en equilibrio.'),
        C('¿Hay otro escalón plano a 100 °C, donde hierve?', 'ebulle', 'La temperatura no sube hasta que se acaba el líquido.', 'A 100 °C y 1 atm la temperatura se queda fija mientras hierve.', '¿A qué temperatura quedaría ese escalón si baja la presión?', 'A menos de 100 °C. Hierve cuando su presión de vapor iguala la externa.'),
        C('¿El escalón de ebullición es mucho más largo?', 'largo', 'Hervir pide casi siete veces más calor que fundir.', 'Vaporizar pide 40,7 kJ/mol y fundir solo 6,01 kJ/mol.', '¿Por qué hervir pide más calor que fundir?', 'Porque en el vapor las moléculas quedan casi separadas del todo.'),
        C('¿Dijiste que la temperatura solo sube cuando hay una sola fase?', 'subidas', 'Son los tres tramos inclinados.', 'En los tramos inclinados hay una sola fase y el calor sube la temperatura.', '¿Por qué el tramo del líquido sube más despacio que el del hielo?', 'Porque el calor específico del agua líquida es mayor.')] }
  ];

  /* ── 7 · Celdas galvánicas ── */
  function celda(a, b, E) {   // a es el ánodo, b el cátodo
    function vaso(x) { return [lin([x, 112], [x, 176]), lin([x, 176], [x + 92, 176]), lin([x + 92, 176], [x + 92, 112]), gui([x + 3, 124], [x + 89, 124])]; }
    return dib('Celda con ánodo de ' + a[0] + ' y cátodo de ' + b[0] + ', unidos por un cable y un puente salino', [vaso(24), vaso(224),
      lin([54, 84], [54, 162], ['anodo'], 9), lin([286, 84], [286, 162], ['catodo'], 9), lin([54, 80], [54, 34], ['cable']), lin([54, 34], [286, 34], ['cable']), lin([286, 34], [286, 80], ['cable']), fle([128, 24], [212, 24], ['cable']), T('e⁻', 112, 29, 16, ['cable']),
      cur([[94, 152], [94, 100], [104, 84], [170, 80], [236, 84], [246, 100], [246, 152]], ['puente']), R('puente salino', 170, 72, ['puente']), fle([160, 92], [118, 92], ['puente'], { w: 1.6, h: 6 }), R('aniones', 140, 107, ['puente'], null, 12), fle([180, 92], [222, 92], ['puente'], { w: 1.6, h: 6 }), R('cationes', 200, 107, ['puente'], null, 12),
      T(a[0], 32, 78, 19, ['anodo']), T(b[0], 312, 78, 19, ['catodo']), R(a[1], 74, 171, ['anodo'], null, 12), R(b[1], 262, 171, ['catodo'], null, 12), R('ánodo, se oxida', 70, 199, ['anodo']), R('cátodo, se reduce', 270, 199, ['catodo']), R('E° = ' + E, 170, 148, ['volt'], null, 14)]);
  }
  function criCelda(an, ca, cuenta, mira, c1, c2, c3, c4) {
    return [
      C('¿El ' + an + ' es el ánodo y se oxida?', 'anodo', c1[0], c1[1], c1[2], c1[3]),
      C('¿Los electrones van por el cable, del ' + an + ' ' + ca + '?', 'cable', 'Salen del ánodo y llegan al cátodo por el metal, no por la solución.', 'Los electrones salen de donde hay oxidación y viajan por el cable hasta el cátodo.', c2[0], c2[1]),
      C('¿El puente lleva aniones al ánodo y cationes al cátodo?', 'puente', 'Así compensa la carga que aparece en cada vaso.', 'Los aniones van hacia el ánodo y los cationes hacia el cátodo.', c3[0], c3[1]),
      C('¿Calculaste E° = ' + cuenta + '?', 'volt', mira, 'Se resta cátodo menos ánodo, con los dos potenciales de reducción. Da ' + cuenta + '.', c4[0], c4[1])];
  }
  var celdas = [
    { p: 'Dibuja una celda galvánica de Zn y Cu y explica en voz alta por dónde van los electrones y los iones.', corta: 'Celda galvánica de Zn y Cu. ¿Por dónde van electrones e iones?', meta: 150,
      jurado: J('¿Qué pasa si quitas el puente salino?', 'La corriente se detiene casi enseguida. Las cargas de cada vaso ya no se compensan.'), noImporta: 'Da igual qué metal quede a la izquierda. Los E° de reducción son −0,76 V y +0,34 V.',
      dibujo: celda(['Zn', 'Zn²⁺'], ['Cu', 'Cu²⁺'], '1,10 V'),
      criterios: criCelda('Zn', 'al Cu', '1,10 V', '0,34 menos −0,76 da 1,10 V.',
        ['Tiene el potencial de reducción más bajo, −0,76 V.', 'El Zn pierde electrones y pasa a Zn²⁺. Es el ánodo.', '¿Qué electrodo pierde masa mientras la celda trabaja?', 'El de Zn, porque pasa a la solución como Zn²⁺.'],
        ['¿Qué signo tiene cada electrodo en una celda galvánica?', 'El ánodo es negativo y el cátodo positivo.'], ['¿Por qué hacen falta aniones en el vaso del Zn?', 'Porque ahí aparece Zn²⁺ y sobra carga positiva.'], ['¿Qué te dice que E° sea positivo?', 'Que la reacción es espontánea en condiciones estándar.']) },
    { p: 'Dibuja una celda galvánica de Zn y Ag y explica en voz alta cómo se calcula su potencial.', corta: 'Celda galvánica de Zn y Ag. ¿Cómo se calcula su potencial?', meta: 150,
      jurado: J('Se reducen dos Ag⁺ por cada Zn. ¿Multiplicas por dos el potencial de la plata?', 'No. E° es una propiedad intensiva y no depende de la cantidad.'), noImporta: 'Da igual qué metal quede a la izquierda. Los E° de reducción son −0,76 V y +0,80 V.',
      dibujo: celda(['Zn', 'Zn²⁺'], ['Ag', 'Ag⁺'], '1,56 V'),
      criterios: criCelda('Zn', 'a la Ag', '1,56 V', '0,80 menos −0,76 da 1,56 V.',
        ['Tiene el potencial de reducción más bajo, −0,76 V.', 'El Zn pierde electrones y pasa a Zn²⁺. Es el ánodo.', '¿Cómo sabes cuál metal se oxida sin hacer el experimento?', 'En condiciones estándar se oxida el de menor potencial de reducción.'],
        ['¿Cuántos electrones pasan por cada átomo de Zn que se oxida?', 'Dos. Alcanzan para reducir dos Ag⁺.'], ['¿Qué ion disminuye en el vaso de la plata?', 'El Ag⁺, porque se deposita como plata metálica.'], ['¿Cuál es la reacción global de la celda de Zn y Ag?', 'Zn más 2 Ag⁺ da Zn²⁺ más 2 Ag.']) },
    { p: 'Dibuja una celda galvánica de Fe y Cu y explica en voz alta cuál metal se oxida y por qué.', corta: 'Celda galvánica de Fe y Cu. ¿Cuál se oxida y por qué?', meta: 150,
      jurado: J('Si cambias el Cu por Zn, ¿el Fe sigue siendo el ánodo?', 'No. El Zn tiene un potencial menor, −0,76 V, y se oxida en su lugar. Así protege al hierro.'), noImporta: 'Da igual qué metal quede a la izquierda. Los E° de reducción son −0,44 V y +0,34 V.',
      dibujo: celda(['Fe', 'Fe²⁺'], ['Cu', 'Cu²⁺'], '0,78 V'),
      criterios: criCelda('Fe', 'al Cu', '0,78 V', '0,34 menos −0,44 da 0,78 V.',
        ['Su potencial de reducción, −0,44 V, es menor que el del Cu.', 'El Fe pierde electrones y pasa a Fe²⁺. Es el ánodo.', '¿Qué semirreacción ocurre en el hierro?', 'Fe pasa a Fe²⁺ y suelta dos electrones.'],
        ['¿Qué le pasa a la masa del electrodo de Cu?', 'Aumenta, porque el Cu²⁺ se deposita como cobre.'], ['¿Por qué los electrones no cruzan por el puente salino?', 'Porque en la solución la carga la llevan los iones.'], ['¿Qué daría E° si pones los metales al revés en la resta?', '−0,78 V. El signo dice que esa dirección no es espontánea.']) }
  ];

  /* ── 8 · Campo cristalino ── */
  function niveles(x, bajo, alto, yb, ya, parte) {
    var o = [], w = 26, p3 = ['orbitales', parte];
    function caja(cx, y, n) {
      o.push(lin([cx - 11, y], [cx + 11, y], ['orbitales']));
      if (n > 0) o.push(fle([cx - (n > 1 ? 4 : 0), y - 3], [cx - (n > 1 ? 4 : 0), y - 23], [parte], { w: 1.8, h: 6 }));
      if (n > 1) o.push(fle([cx + 4, y - 23], [cx + 4, y - 3], [parte], { w: 1.8, h: 6 }));
    }
    bajo.forEach(function (n, i) { caja(x + (i - 1) * w, yb, n); }); alto.forEach(function (n, i) { caja(x + (i - 0.5) * w, ya, n); });
    return o;
  }
  function campo(alt, hs, ls, nh, nl, ch, cl) {
    return dib(alt, [niveles(92, hs[0], hs[1], 136, 88, 'alto'), niveles(254, ls[0], ls[1], 148, 76, 'bajo'),
      T('t₂g', 38, 140, 15, ['orbitales']), T('eg', 48, 92, 15, ['orbitales']), T('t₂g', 200, 152, 15, ['orbitales']), T('eg', 212, 80, 15, ['orbitales']),
      fle([146, 134], [146, 90], ['delta'], { dos: 1, w: 1.6, h: 6 }), R('Δ', 158, 117, ['delta'], null, 15), fle([308, 146], [308, 78], ['delta'], { dos: 1, w: 1.6, h: 6 }), R('Δ', 321, 117, ['delta'], null, 15),
      R('alto espín', 92, 44, ['alto'], null, 14), R('bajo espín', 254, 40, ['bajo'], null, 14), R(nh, 92, 172, ['alto']), R(nl, 254, 172, ['bajo']), R(ch, 92, 196, ['delta']), R(cl, 254, 196, ['delta'])]);
  }
  function criCampo(orb, ab, bb, j1, j2, j3) {
    return [
      C('¿Pusiste tres orbitales abajo y dos arriba?', 'orbitales', 'Los eg apuntan a los ligandos, por eso suben.', 'En un octaedro quedan tres t₂g abajo y dos eg arriba.', '¿Por qué los orbitales eg quedan arriba en un octaedro?', 'Porque apuntan directo a los ligandos y se repelen más.'),
      C(ab[0], 'alto', ab[1], ab[2], j1[0], j1[1]), C(bb[0], 'bajo', bb[1], bb[2], j2[0], j2[1]),
      C('¿Dijiste que se compara Δ con la energía de apareamiento?', 'delta', 'Si Δ es menor que P, alto espín. Si es mayor, bajo espín.', 'Con Δ pequeño cuesta menos subir que aparearse. Con Δ grande es al revés.', j3[0], j3[1])];
  }
  var cristal = [
    { p: 'Dibuja el desdoblamiento octaédrico del Fe³⁺ en alto y en bajo espín y explica en voz alta la diferencia.', corta: 'Fe³⁺ octaédrico, alto y bajo espín. ¿Cuál es la diferencia?', meta: 150,
      jurado: J('¿Cuál de los dos es más paramagnético?', 'El de alto espín. Tiene cinco electrones desapareados y el de bajo espín tiene uno.'), noImporta: 'Da igual en qué t₂g quede el electrón solo.',
      dibujo: campo('Fe³⁺ con cinco electrones solos en alto espín y uno solo en bajo espín', [[1, 1, 1], [1, 1]], [[2, 2, 1], [0, 0]], '5 desapareados', '1 desapareado', 'como [Fe(H₂O)₆]³⁺', 'como [Fe(CN)₆]³⁻'),
      criterios: criCampo(5, ['En alto espín, ¿pusiste cinco electrones solos?', 'Uno en cada orbital, tres abajo y dos arriba.', 'El Fe³⁺ es d⁵. En alto espín queda uno en cada orbital.'], ['En bajo espín, ¿quedó un solo electrón desapareado?', 'Los cinco están abajo, dos pares y uno solo.', 'Los cinco electrones van abajo. Quedan dos pares y uno solo.'],
        ['¿Por qué el Fe³⁺ es d⁵?', 'El Fe tiene configuración 4s²3d⁶. Pierde los dos 4s y uno 3d.'], ['¿Qué ligando lleva al Fe³⁺ a bajo espín?', 'Uno de campo fuerte, como el CN⁻.'], ['¿Cuánto vale la energía de estabilización del Fe³⁺ en alto espín?', 'Cero. Tres electrones bajan y dos suben, y se cancelan.']) },
    { p: 'Dibuja el desdoblamiento octaédrico del Fe²⁺ en alto y en bajo espín y explica en voz alta la diferencia.', corta: 'Fe²⁺ octaédrico, alto y bajo espín. ¿Cuál es la diferencia?', meta: 150,
      jurado: J('¿Cuál de los dos es más paramagnético?', 'El de alto espín, con cuatro electrones desapareados. El de bajo espín es diamagnético.'), noImporta: 'Da igual cuál t₂g quede con el par en alto espín.',
      dibujo: campo('Fe²⁺ con cuatro electrones solos en alto espín y ninguno en bajo espín', [[2, 1, 1], [1, 1]], [[2, 2, 2], [0, 0]], '4 desapareados', 'ninguno desapareado', 'como [Fe(H₂O)₆]²⁺', 'como [Fe(CN)₆]⁴⁻'),
      criterios: criCampo(6, ['En alto espín, ¿quedaron cuatro electrones solos?', 'Cuatro abajo, con un par, y dos arriba.', 'El Fe²⁺ es d⁶. En alto espín hay un par abajo y cuatro electrones solos.'], ['En bajo espín, ¿quedaron todos apareados abajo?', 'Tres pares en los t₂g y nada arriba.', 'Los seis van abajo, en tres pares. No queda ninguno solo.'],
        ['¿Qué momento magnético esperas para cuatro electrones desapareados?', 'Cerca de 4,90 magnetones de Bohr, contando solo el espín.'], ['¿Cómo sabrías con un experimento si un Fe²⁺ es de bajo espín?', 'Midiendo su magnetismo. El de bajo espín es diamagnético.'], ['Con el mismo ligando, ¿Δ es mayor en Fe²⁺ o en Fe³⁺?', 'En Fe³⁺. Δ sube con el estado de oxidación.']) },
    { p: 'Dibuja el desdoblamiento octaédrico del Co³⁺ en alto y en bajo espín y explica en voz alta cuál es más común.', corta: 'Co³⁺ octaédrico, alto y bajo espín. ¿Cuál es más común?', meta: 150,
      jurado: J('¿Cuál de los dos es más paramagnético?', 'El de alto espín, con cuatro electrones desapareados. El de bajo espín es diamagnético.'), noImporta: 'Da igual cuál t₂g quede con el par en alto espín.',
      dibujo: campo('Co³⁺ con cuatro electrones solos en alto espín y ninguno en bajo espín', [[2, 1, 1], [1, 1]], [[2, 2, 2], [0, 0]], '4 desapareados', 'ninguno desapareado', 'raro, [CoF₆]³⁻', 'común, [Co(NH₃)₆]³⁺'),
      criterios: criCampo(6, ['En alto espín, ¿quedaron cuatro electrones solos?', 'Cuatro abajo, con un par, y dos arriba.', 'El Co³⁺ es d⁶. En alto espín hay un par abajo y cuatro electrones solos.'], ['¿Dijiste que casi siempre es de bajo espín, con todos apareados?', 'Tres pares abajo. Es lo normal en Co³⁺.', 'Los seis van abajo, en tres pares. Casi todos los complejos de Co³⁺ son así.'],
        ['¿Cuál es el complejo común de Co³⁺ que sí es de alto espín?', 'El [CoF₆]³⁻. El F⁻ es un ligando de campo débil.'], ['¿Qué otro ion conoces con la misma configuración d⁶?', 'El Fe²⁺. También tiene seis electrones d.'], ['Si [Co(H₂O)₆]³⁺ ya es de bajo espín, ¿qué esperas con CN⁻?', 'También bajo espín, porque el CN⁻ da un Δ mayor que el agua.']) }
  ];

  function tar(id, p, r, v, e, f, i, variantes) { return { id: id, tema: 'tab', tipo: 'tablero', p: p, r: r, v: v, e: e, f: f, i: i, variantes: variantes }; }
  Repaso.ampliar('quimica', {
    temas: [{ id: 'tab', nombre: 'Al tablero', c: 'el tablero', desc: 'Dibujar y explicar en voz alta, como en un examen oral.', pide: [] }],
    tarjetas: [
      tar('tab1', 'Dibuja estructuras de Lewis y explica por qué unas especies son estables.', 'Suele ser más estable la especie cuyos átomos completan su capa.',
        ['Primero se **cuentan** los electrones de valencia, sumando o restando la carga.', 'Un **radical** tiene un electrón solo. Un **catión** como CH₃⁺ tiene un hueco para un par.', 'La **carga formal** compara los electrones que cuenta un átomo con los del átomo libre.'],
        'Olvidar los pares libres. Sin ellos la cuenta de electrones no cierra.', 'Brown 2019, pp. 338, 355 y 361', [['Contar electrones de valencia', 'valencia'], ['Octeto completo', 'octeto|ocho'], ['Electrón solo o hueco', 'radical|falta']], lewis),
      tar('tab2', 'Dibuja la forma de dos moléculas y explica sus ángulos.', 'Los grupos de electrones se alejan, y los pares libres ocupan más espacio.',
        ['Se cuentan **grupos**. Un enlace sencillo, doble o triple vale un grupo, y un par libre también.', 'La **forma** se nombra solo con los átomos, sin los pares libres.', 'Una molécula simétrica puede ser **no polar** aunque sus enlaces sean polares.'],
        'Decir que el agua es tetraédrica. Sus grupos lo son, pero la molécula es angular.', 'Brown 2019, pp. 362, 383 a 390 y 395', [['Se repelen los grupos', 'repel|alej'], ['El par libre empuja más', 'par libre|pares'], ['Nombrar solo átomos', 'forma|angular']], forma),
      tar('tab3', 'Dibuja las estructuras de resonancia de un ion y explica qué significan.', 'La estructura real es una sola, un promedio de las que se dibujan.',
        ['Entre estructuras se mueven **electrones**, nunca átomos.', 'Los enlaces equivalentes miden **lo mismo**, entre uno sencillo y uno doble.', 'El **orden de enlace** se saca repartiendo los enlaces entre las posiciones.'],
        'Decir que el ion cambia rápido de una forma a otra. No salta, es una mezcla fija.', 'Brown 2019, pp. 358 y 359 · conteos propios', [['Promedio', 'promedio|mezcla|hibrido'], ['Solo se mueven electrones', 'electron'], ['Enlaces iguales', 'iguales|mismo']], reso),
      tar('tab4', 'Dibuja un diagrama de energía y marca lo que decide la velocidad.', 'La velocidad depende de las barreras, no de cuánto calor libera la reacción.',
        ['Cada **paso** tiene su máximo. Entre dos pasos hay un **intermedio**.', '**ΔH** compara reactivos con productos. **Eₐ** compara reactivos con el máximo.', 'Un **catalizador** abre otra ruta con menor Eₐ y no cambia ΔH.'],
        'Llamar intermedio al estado de transición. El intermedio está en un valle.', 'Brown 2019, pp. 633, 638, 640, 643 y 646', [['Eₐ y velocidad', 'activacion|barrera'], ['Intermedio en el valle', 'intermedio|valle'], ['ΔH entre reactivos y productos', 'dh|entalpia|calor']], energia),
      tar('tab5', 'Dibuja una curva de titulación y explica sus puntos clave.', 'El pH de equivalencia depende de la sal que queda.',
        ['Con ácido y base **fuertes** da 7. Con ácido débil da más de 7, y con base débil, menos.', 'En la **mitad**, el pH es igual al pKa del ácido débil, o al del ácido conjugado de la base débil.', 'El **indicador** debe cambiar dentro del salto.'],
        'Creer que en la equivalencia el pH siempre es 7.', 'Brown 2019, pp. 777 a 784 · curvas calculadas con K de 1,8 × 10⁻⁵', [['Equivalencia', 'equivalencia'], ['pH igual a pKa', 'pka|mitad'], ['Sal que queda', 'sal|acetato|amonio']], titula),
      tar('tab6', 'Dibuja un diagrama de fases o una curva de calentamiento y explícalos.', 'Cada zona es una fase, y sobre las líneas conviven dos.',
        ['En el **punto triple** conviven las tres fases.', 'Después del **punto crítico** no se distinguen líquido y gas.', 'Mientras una sustancia pura **cambia de fase** a presión constante, la temperatura no sube.'],
        'Inclinar la línea del agua a la derecha. El hielo es menos denso y la inclina a la izquierda.', 'Brown 2019, pp. 489, 497, 498, 503 y 504', [['Punto triple', 'triple'], ['Punto crítico', 'critico'], ['Pendiente de fusión', 'inclina|densidad']], fases),
      tar('tab7', 'Dibuja una celda galvánica y explica hacia dónde va cada carga.', 'Los electrones van por el cable y los iones por el puente.',
        ['En el **ánodo** hay oxidación y en el **cátodo**, reducción.', 'En condiciones estándar se oxida el metal con **menor** potencial de reducción.', 'E° de la celda es el del **cátodo menos el del ánodo**.'],
        'Multiplicar E° al balancear los electrones. No depende de la cantidad.', 'Brown 2019, pp. 904, 905, 909 a 913 y 930', [['Oxidación en el ánodo', 'anodo|oxida'], ['Puente salino', 'puente|iones'], ['Cátodo menos ánodo', 'catodo|resta']], celdas),
      tar('tab8', 'Dibuja un desdoblamiento octaédrico en alto y en bajo espín.', 'Decide si cuesta más subir a eg o aparear los electrones.',
        ['Con **Δ menor que P** resulta alto espín. Con Δ mayor, bajo espín.', 'Los ligandos de **campo fuerte**, como CN⁻, dan un Δ grande.', 'Δ también crece con la **carga** del metal.'],
        'Contar los electrones 4s. El metal los pierde primero al volverse ion.', 'Housecroft 5.ª ed., pp. 690 a 693, 722, 772 a 777', [['t₂g y eg', 't2g|t₂g|eg'], ['Δ contra apareamiento', 'delta|aparea'], ['Electrones desapareados', 'desaparead|paramagn']], cristal)
    ]
  });
})();
