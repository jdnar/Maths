/* Maths Olympics: 9 mini juegos de matemáticas estilo concurso
   (Canguro / olimpiada matemática), originales.
   Fuente: ~/workspace/maths-site-inspect/maths_olympics.js
   Copiado a assets/maths-olympics.js por make_maths_olympics.py.
   La puntuación se guarda solo en el navegador del alumno. */
(function () {
  'use strict';

  var CLAVE = 'maths-olympics-v1';
  var PUNTOS_NIVEL = 10;
  var TOTAL = 9 * 2 * PUNTOS_NIVEL; /* 180 */

  function leer() {
    try { return JSON.parse(localStorage.getItem(CLAVE) || '{}'); }
    catch (e) { return {}; }
  }
  function guardar(datos) {
    try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) {}
  }
  function puntos() {
    var datos = leer(), total = 0, k;
    for (k in datos) { if (datos[k]) total += PUNTOS_NIVEL; }
    return total;
  }
  function pintarPuntuacion() {
    var total = puntos();
    var els = document.querySelectorAll('.olym-score');
    for (var i = 0; i < els.length; i++) {
      els[i].innerHTML = '';
      var medalla = document.createElement('img');
      medalla.src = 'images/medalla.svg';
      medalla.alt = '';
      medalla.className = 'olym-medal-img';
      var texto = document.createElement('span');
      texto.textContent = 'Tu puntuación en Maths Olympics: ' + total +
        ' de ' + TOTAL + ' puntos';
      var barra = document.createElement('span');
      barra.className = 'olym-progress';
      barra.setAttribute('role', 'progressbar');
      barra.setAttribute('aria-valuemin', '0');
      barra.setAttribute('aria-valuemax', String(TOTAL));
      barra.setAttribute('aria-valuenow', String(total));
      barra.setAttribute('aria-label', 'Puntos de Maths Olympics');
      var relleno = document.createElement('span');
      relleno.className = 'olym-progress-fill';
      relleno.style.width = Math.round(100 * total / TOTAL) + '%';
      barra.appendChild(relleno);
      els[i].appendChild(medalla);
      els[i].appendChild(texto);
      els[i].appendChild(barra);
    }
    /* Tarjetas de reto de la página inicial: marca de hecho. */
    var datos = leer();
    var tarjetas = document.querySelectorAll('[data-olym-card]');
    for (var j = 0; j < tarjetas.length; j++) {
      var id = tarjetas[j].getAttribute('data-olym-card');
      var hechos = (datos[id + '-1'] ? 1 : 0) + (datos[id + '-2'] ? 1 : 0);
      var marca = tarjetas[j].querySelector('.olym-card-done');
      if (marca) {
        marca.textContent = hechos === 2 ? '🏅 ¡Completado!'
          : hechos === 1 ? '★ Nivel 1 hecho' : '';
      }
      tarjetas[j].classList.toggle('olym-done', hechos === 2);
    }
  }

  function el(tag, clase, texto) {
    var n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto != null) n.textContent = texto;
    return n;
  }
  function boton(texto, clase, alPulsar) {
    var b = el('button', clase || 'olym-btn', texto);
    b.type = 'button';
    b.addEventListener('click', alPulsar);
    return b;
  }

  /* ---------- Juegos de rondas con opciones ---------- */
  /* Cada ronda: {q: pregunta, visual: HTML propio, opts: [..], ok: índice,
     why: explicación}. Las soluciones están verificadas en el generador. */
  function barraFraccion(num, den, color) {
    var s = '<span class="olym-fracbar" role="img" aria-label="' + num +
      ' de ' + den + ' partes">';
    for (var i = 0; i < den; i++) {
      s += '<span class="olym-fracseg' + (i < num ? ' on' : '') +
        '" style="--seg:' + color + '"></span>';
    }
    return s + '</span>';
  }
  function dado(n) {
    var puntos = {1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],
      6:[0,2,3,5,6,8]}[n];
    var s = '<span class="olym-die" role="img" aria-label="Dado con ' + n + '">';
    for (var i = 0; i < 9; i++) {
      s += '<span class="olym-pip' + (puntos.indexOf(i) >= 0 ? ' on' : '') +
        '"></span>';
    }
    return s + '</span>';
  }
  function triangulos(lineas) {
    /* Triángulo con `lineas` segmentos desde el vértice a la base. */
    var s = '<svg class="olym-fig" viewBox="0 0 220 150" role="img" ' +
      'aria-label="Triángulo dividido desde el vértice superior">';
    s += '<polygon points="110,12 14,138 206,138" fill="#fde68a" ' +
      'stroke="#92400e" stroke-width="4" stroke-linejoin="round"/>';
    for (var i = 1; i <= lineas; i++) {
      var x = 14 + 192 * i / (lineas + 1);
      s += '<line x1="110" y1="12" x2="' + x + '" y2="138" ' +
        'stroke="#92400e" stroke-width="3"/>';
    }
    return s + '</svg>';
  }
  function cuadradoDiagonales() {
    return '<svg class="olym-fig" viewBox="0 0 170 150" role="img" ' +
      'aria-label="Cuadrado con sus dos diagonales">' +
      '<rect x="25" y="10" width="120" height="120" fill="#bfdbfe" ' +
      'stroke="#1e40af" stroke-width="4"/>' +
      '<line x1="25" y1="10" x2="145" y2="130" stroke="#1e40af" stroke-width="3"/>' +
      '<line x1="145" y1="10" x2="25" y2="130" stroke="#1e40af" stroke-width="3"/></svg>';
  }
  function rejillaArea(celdas, cols, filas, etiqueta) {
    var s = '<svg class="olym-fig" viewBox="0 0 ' + (cols * 34 + 4) + ' ' +
      (filas * 34 + 4) + '" role="img" aria-label="' + etiqueta + '">';
    for (var r = 0; r < filas; r++) {
      for (var c = 0; c < cols; c++) {
        var dentro = celdas.indexOf(r * cols + c) >= 0;
        s += '<rect x="' + (2 + c * 34) + '" y="' + (2 + r * 34) +
          '" width="34" height="34" fill="' + (dentro ? '#86efac' : '#ffffff') +
          '" stroke="#64748b" stroke-width="2"/>';
      }
    }
    return s + '</svg>';
  }
  function balanzaVisual(izquierda, derecha) {
    return '<span class="olym-balance" role="img" aria-label="Balanza en equilibrio">' +
      '<span class="olym-pan">' + izquierda + '</span>' +
      '<span class="olym-beam">⚖️</span>' +
      '<span class="olym-pan">' + derecha + '</span></span>';
  }
  function bolsa() { return '<span class="olym-bag">x</span>'; }
  function pesa(n) { return '<span class="olym-weight">' + n + '</span>'; }

  var RONDAS = {
    secuencias: {
      pista: 'Mira cuánto cambia de un término al siguiente: ¿suma siempre lo mismo, multiplica, o el salto crece?',
      solucion: 'Nivel 1: +3, ×2 y −3. Reto: los saltos crecen +3, +5, +7, +9, +11; cada término es el doble del anterior menos 1; y son los cuadrados 1, 4, 9, 16, 25, 36.',
      niveles: [
        [
          {q: '¿Qué número sigue? 2, 5, 8, 11, …', opts: ['12', '14', '15', '13'], ok: 1,
           why: 'Cada vez sumas 3: 11 + 3 = 14.'},
          {q: '¿Qué número sigue? 1, 2, 4, 8, …', opts: ['10', '12', '16', '9'], ok: 2,
           why: 'Cada vez multiplicas por 2: 8 × 2 = 16.'},
          {q: '¿Qué número sigue? 20, 17, 14, 11, …', opts: ['8', '9', '7', '10'], ok: 0,
           why: 'Cada vez restas 3: 11 − 3 = 8.'}
        ],
        [
          {q: '¿Qué número sigue? 3, 6, 11, 18, 27, …', opts: ['36', '38', '40', '35'], ok: 1,
           why: 'Los saltos son +3, +5, +7, +9 y el siguiente es +11: 27 + 11 = 38.'},
          {q: '¿Qué número sigue? 2, 3, 5, 9, 17, …', opts: ['25', '31', '33', '34'], ok: 2,
           why: 'Cada término es el doble del anterior menos 1: 17 × 2 − 1 = 33.'},
          {q: '¿Qué número sigue? 1, 4, 9, 16, 25, …', opts: ['30', '32', '35', '36'], ok: 3,
           why: 'Son los cuadrados: 1², 2², 3², 4², 5² y sigue 6² = 36.'}
        ]
      ]
    },
    balanza: {
      pista: 'Quita lo mismo de los dos platillos hasta dejar una sola bolsa x.',
      solucion: 'Nivel 1: x = 4, x = 8 y x = 6. Reto: x = 7, x = 6 y x = 14.',
      niveles: [
        [
          {q: 'La balanza está en equilibrio. ¿Cuánto vale x?',
           visual: balanzaVisual(bolsa() + bolsa() + pesa(3), pesa(11)),
           opts: ['3', '4', '5', '7'], ok: 1,
           why: '2x + 3 = 11, así que 2x = 8 y x = 4.'},
          {q: 'La balanza está en equilibrio. ¿Cuánto vale x?',
           visual: balanzaVisual(bolsa() + pesa(7), pesa(15)),
           opts: ['6', '7', '8', '9'], ok: 2,
           why: 'x + 7 = 15, así que x = 15 − 7 = 8.'},
          {q: 'La balanza está en equilibrio. ¿Cuánto vale x?',
           visual: balanzaVisual(bolsa() + bolsa() + bolsa(), pesa(18)),
           opts: ['6', '9', '5', '7'], ok: 0,
           why: '3x = 18, así que x = 18 ÷ 3 = 6.'}
        ],
        [
          {q: 'La balanza está en equilibrio. ¿Cuánto vale x?',
           visual: balanzaVisual(bolsa() + bolsa() + pesa(5), bolsa() + bolsa() + bolsa() + ' − ' + pesa(2)),
           opts: ['5', '6', '7', '8'], ok: 2,
           why: '2x + 5 = 3x − 2. Quita 2x de los dos lados: 5 = x − 2, así que x = 7.'},
          {q: 'La balanza está en equilibrio. ¿Cuánto vale x?',
           visual: balanzaVisual(bolsa() + bolsa() + bolsa() + bolsa() + ' − ' + pesa(3), bolsa() + bolsa() + pesa(9)),
           opts: ['4', '6', '8', '12'], ok: 1,
           why: '4x − 3 = 2x + 9. Quita 2x: 2x − 3 = 9, luego 2x = 12 y x = 6.'},
          {q: 'La mitad de una bolsa más 4 equilibra 9. ¿Cuánto vale x?',
           visual: balanzaVisual('( ' + bolsa() + ' + ' + pesa(4) + ' ) ÷ 2', pesa(9)),
           opts: ['10', '12', '13', '14'], ok: 3,
           why: '(x + 4) ÷ 2 = 9, así que x + 4 = 18 y x = 14.'}
        ]
      ]
    },
    fracciones: {
      pista: 'Dibuja la fracción o pasa a un denominador común antes de comparar.',
      solucion: 'Nivel 1: 4/6, 3/4 es mayor y 9. Reto: 1/2, 5/8 y 21.',
      niveles: [
        [
          {q: '¿Qué fracción es igual a 2/3?',
           visual: barraFraccion(2, 3, '#f59e0b'),
           opts: ['3/4', '4/6', '2/6', '5/8'], ok: 1,
           why: 'Multiplica arriba y abajo por 2: 2/3 = 4/6.'},
          {q: '¿Qué fracción es mayor?',
           visual: barraFraccion(3, 4, '#2563eb') + barraFraccion(5, 8, '#dc2626'),
           opts: ['5/8', 'Son iguales', '3/4', 'No se puede saber'], ok: 2,
           why: '3/4 = 6/8, y 6/8 es mayor que 5/8.'},
          {q: '¿Cuánto es 1/2 de 18?',
           visual: barraFraccion(1, 2, '#16a34a'),
           opts: ['6', '8', '9', '12'], ok: 2,
           why: 'La mitad de 18 es 18 ÷ 2 = 9.'}
        ],
        [
          {q: '¿Cuánto es 5/6 − 1/3?',
           visual: barraFraccion(5, 6, '#7c3aed'),
           opts: ['4/3', '1/2', '2/3', '4/6'], ok: 1,
           why: '1/3 = 2/6, así que 5/6 − 2/6 = 3/6 = 1/2.'},
          {q: '¿Qué fracción está entre 1/2 y 3/4?',
           visual: barraFraccion(1, 2, '#2563eb') + barraFraccion(3, 4, '#dc2626'),
           opts: ['3/8', '7/8', '5/8', '1/4'], ok: 2,
           why: 'Con denominador 8: 1/2 = 4/8 y 3/4 = 6/8. Entre ellas está 5/8.'},
          {q: '¿Cuánto es 3/4 de 28?',
           visual: barraFraccion(3, 4, '#f59e0b'),
           opts: ['18', '20', '21', '24'], ok: 2,
           why: '28 ÷ 4 = 7 y 7 × 3 = 21.'}
        ]
      ]
    },
    criptaritmo: {
      pista: 'Cada letra es una cifra distinta. Prueba posibilidades pequeñas y descarta las que no encajen.',
      solucion: 'Nivel 1: A = 6, X = 8 y P = 10. Reto: AB = 74, A = 4 y AB = 73.',
      niveles: [
        [
          {q: 'A + B = 9 y A − B = 3, con A mayor que B. ¿Cuánto vale A?',
           opts: ['5', '6', '7', '4'], ok: 1,
           why: 'Sumando las dos igualdades: 2A = 12, así que A = 6 (y B = 3).'},
          {q: 'X + Y = 12 y X − Y = 4. ¿Cuánto vale X?',
           opts: ['7', '8', '9', '10'], ok: 1,
           why: '2X = 12 + 4 = 16, así que X = 8 (e Y = 4).'},
          {q: 'P + Q = 15 y P es el doble de Q. ¿Cuánto vale P?',
           opts: ['9', '10', '12', '5'], ok: 1,
           why: 'P = 2Q, así que 3Q = 15, Q = 5 y P = 10.'}
        ],
        [
          {q: 'AB + BA = 121 y A − B = 3. ¿Qué número es AB?',
           opts: ['63', '74', '85', '52'], ok: 1,
           why: 'AB + BA = 11 × (A + B) = 121, así que A + B = 11. Con A − B = 3 sale A = 7 y B = 4: AB = 74.'},
          {q: 'AA + AA + AA = 132. ¿Qué cifra es A?',
           opts: ['3', '4', '5', '6'], ok: 1,
           why: 'Tres veces AA es 132, así que AA = 44 y A = 4.'},
          {q: 'AB − BA = 36 y A + B = 10. ¿Qué número es AB?',
           opts: ['64', '73', '82', '91'], ok: 1,
           why: 'AB − BA = 9 × (A − B) = 36, así que A − B = 4. Con A + B = 10 sale A = 7 y B = 3: AB = 73.'}
        ]
      ]
    },
    triangulos: {
      pista: 'Cuenta primero los triángulos pequeños y luego los formados por dos, tres… piezas.',
      solucion: 'Nivel 1: 3 y 6 triángulos. Reto: 10 y 8 triángulos.',
      niveles: [
        [
          {q: '¿Cuántos triángulos hay en la figura?',
           visual: triangulos(1),
           opts: ['2', '3', '4', '5'], ok: 1,
           why: 'Los dos pequeños y el grande completo: 3 en total.'},
          {q: '¿Cuántos triángulos hay en la figura?',
           visual: triangulos(2),
           opts: ['4', '5', '6', '7'], ok: 2,
           why: '3 pequeños, 2 formados por dos piezas y el completo: 3 + 2 + 1 = 6.'}
        ],
        [
          {q: '¿Cuántos triángulos hay en la figura?',
           visual: triangulos(3),
           opts: ['8', '9', '10', '12'], ok: 2,
           why: '4 pequeños, 3 de dos piezas, 2 de tres piezas y el completo: 4 + 3 + 2 + 1 = 10.'},
          {q: '¿Cuántos triángulos hay en el cuadrado con sus diagonales?',
           visual: cuadradoDiagonales(),
           opts: ['4', '6', '8', '10'], ok: 2,
           why: '4 pequeños en el centro y 4 grandes formados por dos pequeños: 8 en total.'}
        ]
      ]
    },
    area: {
      pista: 'Cuenta cuadraditos enteros; dos medios cuadraditos hacen uno entero.',
      solucion: 'Nivel 1: 7 y 12 cuadraditos. Reto: 10 y 9 cuadraditos.',
      niveles: [
        [
          {q: '¿Cuál es el área de la figura verde, en cuadraditos?',
           visual: rejillaArea([0, 1, 4, 8, 9, 10, 11], 4, 3, 'Figura en forma de L'),
           opts: ['6', '7', '8', '9'], ok: 1,
           why: 'Cuenta las casillas verdes: hay 7 cuadraditos.'},
          {q: 'Un rectángulo de 4 por 3 está sombreado justo por la mitad. ¿Cuál es el área sombreada?',
           visual: rejillaArea([0, 1, 2, 3, 4, 5], 4, 3, 'Rectángulo mitad sombreado'),
           opts: ['6', '7', '12', '24'], ok: 0,
           why: 'El rectángulo entero tiene 4 × 3 = 12 cuadraditos; la mitad es 6.'}
        ],
        [
          {q: '¿Cuál es el área de la figura verde, en cuadraditos?',
           visual: rejillaArea([1, 2, 5, 6, 7, 10, 11, 12, 15, 16], 5, 4, 'Figura escalonada'),
           opts: ['8', '9', '10', '11'], ok: 2,
           why: 'Por filas: 2 + 3 + 3 + 2 = 10 cuadraditos.'},
          {q: 'Un trapecio tiene bases de 6 y 3, y altura 2. ¿Cuál es su área?',
           visual: rejillaArea([1, 2, 3, 6, 7, 8, 9, 10, 11], 6, 2, 'Trapecio en rejilla'),
           opts: ['8', '9', '12', '18'], ok: 1,
           why: 'Área del trapecio: (6 + 3) ÷ 2 × 2 = 9 cuadraditos.'}
        ]
      ]
    },
    dados: {
      pista: 'Escribe todas las parejas posibles antes de contar las que te sirven.',
      solucion: 'Nivel 1: 7, 1/6 y 5. Reto: 5/36, 1/6 y 11/36.',
      niveles: [
        [
          {q: 'Al tirar dos dados, ¿qué suma sale más a menudo?',
           visual: dado(3) + dado(4),
           opts: ['6', '7', '8', '12'], ok: 1,
           why: 'La suma 7 tiene más parejas que ninguna: 1+6, 2+5, 3+4, 4+3, 5+2 y 6+1.'},
          {q: '¿Cuál es la probabilidad de sacar un 6 con un dado?',
           visual: dado(6),
           opts: ['1/2', '1/3', '1/6', '6/6'], ok: 2,
           why: 'Hay 1 cara favorable de 6 posibles: 1/6.'},
          {q: 'En un dado, las caras opuestas suman 7. Si arriba hay un 2, ¿qué hay debajo?',
           visual: dado(2),
           opts: ['4', '5', '6', '3'], ok: 1,
           why: 'Debajo hay 7 − 2 = 5.'}
        ],
        [
          {q: 'Con dos dados, ¿cuál es la probabilidad de que la suma sea 8?',
           visual: dado(2) + dado(6),
           opts: ['4/36', '5/36', '6/36', '8/36'], ok: 1,
           why: 'Las parejas que suman 8 son 2+6, 3+5, 4+4, 5+3 y 6+2: 5 de 36.'},
          {q: 'Con dos dados, ¿cuál es la probabilidad de sacar un doble (1-1, 2-2…)?',
           visual: dado(4) + dado(4),
           opts: ['1/36', '1/12', '1/6', '1/3'], ok: 2,
           why: 'Hay 6 dobles de 36 parejas: 6/36 = 1/6.'},
          {q: 'Con dos dados, ¿cuál es la probabilidad de que salga al menos un 6?',
           visual: dado(6) + dado(1),
           opts: ['6/36', '10/36', '11/36', '12/36'], ok: 2,
           why: 'Sin ningún 6 hay 5 × 5 = 25 parejas. Con al menos un 6: 36 − 25 = 11 de 36.'}
        ]
      ]
    }
  };

  /* ---------- Cuadrado mágico y camino de la suma ---------- */
  var MAGICO = {
    pista: 'Todas las filas, columnas y diagonales suman lo mismo. Empieza por la fila o columna con un solo hueco.',
    solucion: 'Nivel 1 (suma 15): 8 1 6 / 3 5 7 / 4 9 2. Reto (suma 24): 11 4 9 / 6 8 10 / 7 12 5.',
    niveles: [
      {suma: 15, fijo: [8, null, 6, null, 5, null, 4, null, 2],
       sol: [8, 1, 6, 3, 5, 7, 4, 9, 2]},
      {suma: 24, fijo: [11, null, 9, 6, 8, null, 7, null, null],
       sol: [11, 4, 9, 6, 8, 10, 7, 12, 5]}
    ]
  };
  var CAMINO = {
    pista: 'Solo puedes moverte a la derecha o hacia abajo. Piensa qué casillas grandes necesitas para llegar justo al total.',
    solucion: 'Nivel 1: un camino que suma 21 es 2 → 3 → 5 → 2 → 4 → 2 → 3. Reto: un camino que suma 30 es 3 → 2 → 6 → 2 → 4 → 5 → 3 → 4 → 1.',
    niveles: [
      {objetivo: 21, rejilla: [[2, 3, 1, 4], [1, 5, 2, 1], [3, 1, 4, 2], [2, 2, 1, 3]]},
      {objetivo: 30, rejilla: [[3, 2, 5, 1, 4], [1, 6, 2, 3, 2], [4, 1, 4, 5, 1],
                                [2, 3, 1, 3, 6], [5, 2, 4, 4, 1]]}
    ]
  };

  /* ---------- Armazón común de cada juego ---------- */
  function montar(section) {
    var id = section.getAttribute('data-game');
    var board = section.querySelector('.olym-board');
    var feedback = section.querySelector('.olym-feedback');
    var pistaEl = section.querySelector('.olym-hint');
    var solucionEl = section.querySelector('.olym-solution');
    var datos = RONDAS[id] || (id === 'magico' ? MAGICO : CAMINO);
    var nivel = 1;

    var controles = el('div', 'olym-controls');
    var btnNivel = boton('Nivel 1', 'olym-btn', function () { empezar(1); });
    var btnReto = boton('★ Reto', 'olym-btn olym-challenge', function () { empezar(2); });
    var btnPista = boton('Pista', 'olym-btn olym-ghost', function () {
      pistaEl.hidden = !pistaEl.hidden;
      btnPista.setAttribute('aria-expanded', String(!pistaEl.hidden));
    });
    btnPista.setAttribute('aria-expanded', 'false');
    var btnSolucion = boton('Ver solución', 'olym-btn olym-ghost', function () {
      solucionEl.hidden = !solucionEl.hidden;
      btnSolucion.setAttribute('aria-expanded', String(!solucionEl.hidden));
    });
    btnSolucion.setAttribute('aria-expanded', 'false');
    controles.appendChild(btnNivel);
    controles.appendChild(btnReto);
    controles.appendChild(btnPista);
    controles.appendChild(btnSolucion);
    section.insertBefore(controles, board);
    pistaEl.textContent = 'Pista: ' + datos.pista;
    solucionEl.textContent = 'Solución: ' + datos.solucion;

    function marcarNivel() {
      btnNivel.classList.toggle('olym-active', nivel === 1);
      btnReto.classList.toggle('olym-active', nivel === 2);
      btnNivel.setAttribute('aria-pressed', String(nivel === 1));
      btnReto.setAttribute('aria-pressed', String(nivel === 2));
    }
    function decir(texto, bien) {
      feedback.textContent = texto;
      feedback.classList.toggle('olym-ok', !!bien);
    }
    function completar() {
      var guardado = leer();
      var clave = id + '-' + nivel;
      var nuevo = !guardado[clave];
      guardado[clave] = true;
      guardar(guardado);
      section.classList.add('olym-done');
      decir('🏅 ¡Resuelto! ' + (nuevo
        ? '+' + PUNTOS_NIVEL + ' puntos. '
        : 'Ya tenías estos puntos. ') +
        (nivel === 1 ? 'Prueba el ★ Reto.' : '¡Nivel de concurso!'), true);
      pintarPuntuacion();
    }
    function empezar(n) {
      nivel = n;
      marcarNivel();
      decir('', false);
      pistaEl.hidden = true;
      solucionEl.hidden = true;
      board.innerHTML = '';
      if (id === 'magico') jugarMagico();
      else if (id === 'camino') jugarCamino();
      else jugarRondas();
    }

    function jugarRondas() {
      var rondas = datos.niveles[nivel - 1];
      var ronda = 0;
      function pintar() {
        board.innerHTML = '';
        var r = rondas[ronda];
        board.appendChild(el('p', 'olym-round',
          'Ronda ' + (ronda + 1) + ' de ' + rondas.length));
        if (r.visual) {
          var v = el('div', 'olym-visual');
          v.innerHTML = r.visual;
          board.appendChild(v);
        }
        board.appendChild(el('p', 'olym-question', r.q));
        var opciones = el('div', 'olym-options');
        r.opts.forEach(function (texto, i) {
          opciones.appendChild(boton(texto, 'olym-btn olym-option', function () {
            if (i === r.ok) {
              decir('✓ ' + r.why, true);
              ronda++;
              if (ronda < rondas.length) {
                board.appendChild(boton('Siguiente ronda →',
                  'olym-btn olym-next', pintar));
                opciones.querySelectorAll('button').forEach(function (b) {
                  b.disabled = true;
                });
              } else {
                completar();
              }
            } else {
              decir('Todavía no: inténtalo otra vez.', false);
            }
          }));
        });
        board.appendChild(opciones);
      }
      pintar();
    }

    function jugarMagico() {
      var cfg = datos.niveles[nivel - 1];
      var estado = cfg.fijo.slice();
      var disponibles = cfg.sol.filter(function (n) {
        return cfg.fijo.indexOf(n) < 0;
      });
      board.appendChild(el('p', 'olym-question',
        'Completa el cuadrado: cada fila, columna y diagonal suma ' +
        cfg.suma + '. Toca una casilla vacía para cambiar su número.'));
      var rejilla = el('div', 'olym-magic');
      var botones = [];
      estado.forEach(function (valor, i) {
        var b = boton(valor == null ? '·' : String(valor),
          'olym-cell' + (valor == null ? ' olym-empty' : ' olym-fixed'),
          function () {
            if (cfg.fijo[i] != null) return;
            var usados = estado.filter(function (v, j) {
              return j !== i && v != null;
            });
            var libres = disponibles.filter(function (n) {
              return usados.indexOf(n) < 0;
            });
            var actual = estado[i];
            var siguiente = null;
            for (var k = 0; k < libres.length; k++) {
              if (actual == null || libres[k] > actual) {
                siguiente = libres[k];
                break;
              }
            }
            estado[i] = siguiente;
            b.textContent = siguiente == null ? '·' : String(siguiente);
            b.classList.toggle('olym-filled', siguiente != null);
            decir('', false);
          });
        b.setAttribute('aria-label', valor == null
          ? 'Casilla vacía, toca para poner un número'
          : 'Casilla fija con ' + valor);
        botones.push(b);
        rejilla.appendChild(b);
      });
      board.appendChild(rejilla);
      var fila = el('div', 'olym-controls');
      fila.appendChild(boton('Comprobar', 'olym-btn', function () {
        if (estado.indexOf(null) >= 0) {
          decir('Faltan casillas por rellenar.', false);
          return;
        }
        var bien = estado.every(function (v, i) { return v === cfg.sol[i]; });
        if (bien) completar();
        else decir('Todavía no: alguna fila, columna o diagonal no suma ' +
          cfg.suma + '.', false);
      }));
      fila.appendChild(boton('Reiniciar', 'olym-btn olym-ghost',
        function () { empezar(nivel); }));
      board.appendChild(fila);
    }

    function jugarCamino() {
      var cfg = datos.niveles[nivel - 1];
      var filas = cfg.rejilla.length, cols = cfg.rejilla[0].length;
      var camino = [[0, 0]];
      board.appendChild(el('p', 'olym-question',
        'Llega de la esquina superior izquierda a la meta ★ moviéndote ' +
        'solo a la derecha o hacia abajo, sumando exactamente ' +
        cfg.objetivo + '.'));
      var estadoEl = el('p', 'olym-round', '');
      board.appendChild(estadoEl);
      var rejilla = el('div', 'olym-path');
      rejilla.style.setProperty('--cols', cols);
      var botones = [];
      cfg.rejilla.forEach(function (filaVals, r) {
        filaVals.forEach(function (valor, c) {
          var esMeta = r === filas - 1 && c === cols - 1;
          var b = boton(String(valor) + (esMeta ? ' ★' : ''), 'olym-cell',
            function () { mover(r, c); });
          b.setAttribute('aria-label', 'Casilla con ' + valor +
            (esMeta ? ', la meta' : ''));
          botones.push(b);
          rejilla.appendChild(b);
        });
      });
      board.appendChild(rejilla);
      var fila = el('div', 'olym-controls');
      fila.appendChild(boton('Deshacer', 'olym-btn olym-ghost', function () {
        if (camino.length > 1) { camino.pop(); pintar(); }
      }));
      fila.appendChild(boton('Reiniciar', 'olym-btn olym-ghost',
        function () { empezar(nivel); }));
      board.appendChild(fila);

      function suma() {
        return camino.reduce(function (t, p) {
          return t + cfg.rejilla[p[0]][p[1]];
        }, 0);
      }
      function pintar() {
        botones.forEach(function (b, i) {
          var r = Math.floor(i / cols), c = i % cols;
          var enCamino = camino.some(function (p) {
            return p[0] === r && p[1] === c;
          });
          var ultimo = camino[camino.length - 1];
          b.classList.toggle('olym-inpath', enCamino);
          b.classList.toggle('olym-current',
            ultimo[0] === r && ultimo[1] === c);
        });
        estadoEl.textContent = 'Suma del camino: ' + suma() +
          ' de ' + cfg.objetivo;
      }
      function mover(r, c) {
        var ultimo = camino[camino.length - 1];
        var valido = (r === ultimo[0] && c === ultimo[1] + 1) ||
          (r === ultimo[0] + 1 && c === ultimo[1]);
        if (!valido) {
          decir('Solo puedes moverte a la derecha o hacia abajo.', false);
          return;
        }
        camino.push([r, c]);
        pintar();
        if (r === filas - 1 && c === cols - 1) {
          if (suma() === cfg.objetivo) completar();
          else decir('Has llegado a la meta con ' + suma() + ', pero el ' +
            'objetivo es ' + cfg.objetivo + '. Deshaz o reinicia.', false);
        } else if (suma() > cfg.objetivo) {
          decir('Ya te has pasado de ' + cfg.objetivo +
            ': deshaz el último paso.', false);
        } else {
          decir('', false);
        }
      }
      pintar();
    }

    empezar(1);
  }

  document.addEventListener('DOMContentLoaded', function () {
    pintarPuntuacion();
    document.querySelectorAll('.olym-game[data-game]').forEach(montar);
  });
})();
