/* Generado por make_progreso_examen.py: modo examen. No editar a mano.
   Banco en assets/examen-banco.js (EXAMEN_TEMAS / EXAMEN_PREGUNTAS):
   tema = [id, etiqueta, url del tema];
   pregunta = [índice de tema, archivo de la página, índice en la página,
               enunciado, [4 opciones], índice de la correcta,
               explicación sin el prefijo «Explicación:»]. */
(function () {
  'use strict';
  var OPCIONES = {
    s4: [['4-periodos', '4 periodos'], ['6-periodos', '6 periodos']],
    s5: [['4-periodos', '4 periodos'], ['6-periodos', '6 periodos']],
    s6: [['3-periodos', '3 periodos'], ['5-periodos', '5 periodos'],
         ['matematicas-profundas', 'Matemáticas avanzadas']],
    s7: [['3-periodos', '3 periodos'], ['5-periodos', '5 periodos'],
         ['matematicas-profundas', 'Matemáticas avanzadas']]
  };

  function ambitoDe(anio, opcion) { return opcion ? anio + '/' + opcion : anio; }
  function temasDe(ambito) {
    /* Maths Olympics vive en el año (s<n>/maths-olympics), sin opción:
       se ofrece como tema en cualquier opción de su año. */
    var olympics = ambito.split('/')[0] + '/maths-olympics';
    return EXAMEN_TEMAS.filter(function (t) {
      return t[0].indexOf(ambito + '/') === 0 || t[0] === olympics;
    });
  }
  function poolPara(ambito, temaId) {
    /* bacmath: filtro Part A/B (S4-S7) */
    var parte = '';
    var radiosParte = document.querySelectorAll(
      'input[name="parte-examen"]');
    Array.prototype.forEach.call(radiosParte, function (r) {
      if (r.checked) parte = r.value;
    });
    var anioAmbito = ambito.split('/')[0];
    if (anioAmbito === 's1' || anioAmbito === 's2'
        || anioAmbito === 's3') parte = '';
    return EXAMEN_PREGUNTAS.filter(function (p) {
      var id = EXAMEN_TEMAS[p[0]][0];
      var enAmbito = temaId ? id === temaId
        : id.indexOf(ambito + '/') === 0 &&
          id.split('/').pop() !== 'maths-olympics';
      return enAmbito && (!parte || p[7] === parte);
    });
  }
  function barajar(lista, rng) {
    var a = lista.slice();
    rng = rng || Math.random;
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }
  /* Sin repetir pregunta (ni el mismo enunciado con las mismas opciones). */
  function seleccionar(pool, n, rng) {
    var mezcladas = barajar(pool, rng);
    var vistas = {}, elegidas = [];
    for (var i = 0; i < mezcladas.length && elegidas.length < n; i++) {
      var p = mezcladas[i];
      var clave = p[3] + '\n' + p[4].slice().sort().join('\n');
      if (vistas[clave]) continue;
      vistas[clave] = true;
      elegidas.push(p);
    }
    return elegidas;
  }
  function mezclarOpciones(pregunta, rng) {
    return barajar(pregunta[4].map(function (texto, i) {
      return { texto: texto, correcta: i === pregunta[5] };
    }), rng);
  }

  window.ModoExamen = {
    ambitoDe: ambitoDe, temasDe: temasDe, poolPara: poolPara,
    barajar: barajar, seleccionar: seleccionar,
    mezclarOpciones: mezclarOpciones
  };

  var config = document.getElementById('examen-config');
  if (!config) return;
  var selAnio = document.getElementById('sel-anio');
  var campoOpcion = document.getElementById('campo-opcion');
  var selOpcion = document.getElementById('sel-opcion');
  var selTema = document.getElementById('sel-tema');
  var disponibles = document.getElementById('examen-disponibles');
  var chkTemporizador = document.getElementById('chk-temporizador');
  var selMinutos = document.getElementById('sel-minutos');
  var juego = document.getElementById('examen-juego');
  var resultado = document.getElementById('examen-resultado');
  var estado = document.getElementById('examen-estado');
  var barra = document.getElementById('examen-barra');
  var relleno = document.getElementById('examen-relleno');
  var tiempoEl = document.getElementById('examen-tiempo');
  var tiempoAviso = document.getElementById('examen-tiempo-aviso');
  var enunciadoEl = document.getElementById('examen-enunciado');
  var opcionesEl = document.getElementById('examen-opciones');
  var feedbackEl = document.getElementById('examen-feedback');
  var btnSiguiente = document.getElementById('btn-siguiente');

  function ambitoActual() {
    var opciones = OPCIONES[selAnio.value];
    return ambitoDe(selAnio.value, opciones ? selOpcion.value : null);
  }
  function rellenarOpciones() {
    var opciones = OPCIONES[selAnio.value];
    selOpcion.innerHTML = '';
    if (!opciones) { campoOpcion.hidden = true; return; }
    campoOpcion.hidden = false;
    opciones.forEach(function (par) {
      var o = document.createElement('option');
      o.value = par[0];
      o.textContent = par[1];
      selOpcion.appendChild(o);
    });
    selOpcion.value = opciones[0][0];
  }
  function rellenarTemas() {
    var ambito = ambitoActual();
    selTema.innerHTML = '';
    var todos = document.createElement('option');
    todos.value = '';
    todos.textContent = 'Todos los temas';
    selTema.appendChild(todos);
    temasDe(ambito).forEach(function (t) {
      var o = document.createElement('option');
      o.value = t[0];
      o.textContent = t[1].split(' \u00B7 ').slice(-1)[0];
      selTema.appendChild(o);
    });
    selTema.value = '';
    actualizarDisponibles();
  }
  function actualizarDisponibles() {
    var n = poolPara(ambitoActual(), selTema.value || null).length;
    disponibles.textContent = n + ' preguntas disponibles en este ámbito.';
  }

  selAnio.addEventListener('change', function () {
    rellenarOpciones();
    rellenarTemas();
  });
  selOpcion.addEventListener('change', rellenarTemas);
  selTema.addEventListener('change', actualizarDisponibles);
  chkTemporizador.addEventListener('change', function () {
    selMinutos.disabled = !chkTemporizador.checked;
  });
  rellenarOpciones();
  rellenarTemas();
/* bacmath:examen-inicio — filtro Part A/B y serie corta de 5 */
  Array.prototype.forEach.call(
    document.querySelectorAll('input[name="parte-examen"]'),
    function (r) { r.addEventListener('change', actualizarDisponibles); });
  var btnSerie5 = document.getElementById('btn-serie5');
  if (btnSerie5) {
    btnSerie5.addEventListener('click', function () {
      if (!selTema.value) {
        disponibles.textContent = 'Elige primero un tema para la serie '
          + 'corta de 5 preguntas.';
        selTema.focus();
        return;
      }
      Array.prototype.forEach.call(
        document.querySelectorAll('input[name="num-preguntas"]'),
        function (r) { r.checked = r.value === '5'; });
      empezar();
    });
  }
/* bacmath:examen-fin */
  /* prebac:inicio — Pre-Bac/BAC S7 (make_prebac.py): con ?prebac=1 o ?bac=1
     el examen queda limitado a S7: sin selector de año ni de tema (nada
     de S1–S6), solo opción S7 (3p/5p/avanzadas/todas), nº de preguntas,
     Part A/B y temporizador de 30 minutos; se oculta la sección del
     otro modo y la serie corta. Sin el parámetro no cambia nada. */
  (function () {
    var params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (e) { return; }
    var modo = params.get('bac') === '1' ? 'bac'
      : (params.get('prebac') === '1' ? 'prebac' : null);
    if (!modo) return;
    var opcion = params.get('opcion') || 'todas';
    var nombres = {
      '3-periodos': '3 periodos',
      '5-periodos': '5 periodos',
      'matematicas-profundas': 'Matemáticas avanzadas',
      'todas': 'todas las opciones'
    };
    if (!nombres[opcion]) opcion = 'todas';
    selAnio.value = 's7';
    rellenarOpciones();
    /* «Todas» siempre disponible; valor vacío: ambitoActual() queda
       «s7» y el pool es todo S7. */
    var todas = document.createElement('option');
    todas.value = '';
    todas.textContent = 'Todas las opciones S7';
    selOpcion.appendChild(todas);
    selOpcion.value = opcion === 'todas' ? '' : opcion;
    rellenarTemas();
    selTema.value = '';
    /* Solo S7: fuera selectores de año y de tema, la sección del otro
       modo y la serie corta (necesita un tema). Quedan opción S7,
       Part A/B, nº de preguntas y temporizador. */
    [selAnio, selTema].forEach(function (sel) {
      var campo = sel.closest ? sel.closest('.examen-campo') : null;
      if (campo) campo.hidden = true;
      sel.disabled = true;
    });
    var otraSeccion = document.getElementById(
      (modo === 'bac' ? 'prebac' : 'bac') + '-seccion');
    if (otraSeccion) otraSeccion.hidden = true;
    var btnSerie = document.getElementById('btn-serie5');
    if (btnSerie) btnSerie.hidden = true;
    var leyenda = document.querySelector('#examen-config legend');
    if (leyenda) leyenda.textContent = 'Ámbito S7';
    var radios = document.querySelectorAll('input[name="num-preguntas"]');
    Array.prototype.forEach.call(radios, function (r) {
      r.checked = r.value === '20';
    });
    chkTemporizador.checked = true;
    selMinutos.disabled = false;
    selMinutos.value = '30';
    var titulo = document.querySelector('.examen-wrap h1');
    var estadoPrebac = document.getElementById(modo + '-estado');
    var nombreModo = modo === 'bac' ? 'BAC S7 — Examen final'
      : 'Repaso Pre-Bac S7';
    function etiquetar() {
      if (titulo) titulo.textContent = nombreModo;
      document.title = nombreModo + ' — Maths';
      if (estadoPrebac) {
        estadoPrebac.textContent = 'Ámbito: S7 · '
          + (nombres[selOpcion.value || 'todas'] || selOpcion.value)
          + '. Solo preguntas S7; temporizador activado '
          + '(30 minutos, editable). Pulsa «Empezar examen».';
      }
      var enlaces = document.querySelectorAll(
        '[data-' + modo + '-opcion]');
      Array.prototype.forEach.call(enlaces, function (a) {
        var activa = a.getAttribute('data-' + modo + '-opcion')
            === (selOpcion.value || 'todas');
        a.classList.toggle('prebac-activa', activa);
        if (activa) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }
    selOpcion.addEventListener('change', etiquetar);
    etiquetar();
  })();
  /* prebac:fin */

  /* index-examen:inicio — preselección por tema (make_index_examen.py):
     con ?tema=<id> (botón «Modo examen» al final de cada tema)
     preselecciona año, opción y tema; sin el parámetro, o con
     ?prebac=1 / ?bac=1, no cambia nada. */
  (function () {
    var params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (e) { return; }
    var temaId = params.get('tema');
    if (!temaId || params.get('prebac') === '1'
        || params.get('bac') === '1') return;
    var existe = EXAMEN_TEMAS.some(function (t) { return t[0] === temaId; });
    if (!existe) return;
    var partes = temaId.split('/');
    selAnio.value = partes[0];
    rellenarOpciones();
    if (partes.length === 3) selOpcion.value = partes[1];
    rellenarTemas();
    selTema.value = temaId;
    actualizarDisponibles();
  })();
  /* index-examen:fin */
  var examen = null;

  function formatoTiempo(segundos) {
    segundos = Math.max(0, Math.round(segundos));
    var m = Math.floor(segundos / 60), s = segundos % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function pararTemporizador() {
    if (examen && examen.intervalo) {
      clearInterval(examen.intervalo);
      examen.intervalo = null;
    }
  }
  function pintarTiempo() {
    var restante = (examen.limite - (Date.now() - examen.inicio)) / 1000;
    if (restante <= 0) {
      pararTemporizador();
      examen.tiempoCumplido = true;
      tiempoEl.textContent = 'Tiempo cumplido. Puedes seguir respondiendo, sin prisa.';
      tiempoAviso.textContent = 'Se acabó el tiempo. Puedes seguir '
        + 'respondiendo: el temporizador solo avisa.';
      return;
    }
    tiempoEl.textContent = 'Tiempo restante: ' + formatoTiempo(restante);
  }

  function mostrarPregunta() {
    var item = examen.preguntas[examen.actual];
    var tema = EXAMEN_TEMAS[item.pregunta[0]];
    estado.textContent = 'Pregunta ' + (examen.actual + 1) + ' de '
      + examen.preguntas.length + ' \u00B7 ' + tema[1]
      + (item.pregunta[7]
        ? ' \u00B7 Part ' + item.pregunta[7]
          + (item.pregunta[7] === 'A' ? ' (sin calculadora)'
             : ' (con calculadora)')
        : '');
    barra.setAttribute('aria-valuemax', String(examen.preguntas.length));
    barra.setAttribute('aria-valuenow', String(examen.actual));
    relleno.style.width = Math.round(100 * examen.actual
      / examen.preguntas.length) + '%';
    enunciadoEl.innerHTML = '<strong>' + (examen.actual + 1) + '.</strong> '
      + item.pregunta[3];
    feedbackEl.textContent = '';
    opcionesEl.innerHTML = '';
    item.opciones.forEach(function (opcion, j) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt';
      btn.innerHTML = opcion.texto;
      btn.addEventListener('click', function () { responder(j); });
      opcionesEl.appendChild(btn);
    });
    btnSiguiente.hidden = true;
    enunciadoEl.focus();
  }

  function responder(j) {
    var item = examen.preguntas[examen.actual];
    if (item.elegida !== null) return;
    item.elegida = j;
    /* repaso:examen-inicio */
    if (window.MathsFallos) {
      var claveRepaso = EXAMEN_TEMAS[item.pregunta[0]][0] + '/'
        + item.pregunta[1] + '#' + item.pregunta[2];
      if (item.opciones[j].correcta) window.MathsFallos.retirar(claveRepaso);
      else window.MathsFallos.registrar(claveRepaso);
    }
    /* repaso:examen-fin */
    var botones = Array.prototype.slice.call(
      opcionesEl.querySelectorAll('.quiz-opt'));
    botones.forEach(function (btn, k) {
      btn.disabled = true;
      if (item.opciones[k].correcta) btn.classList.add('correct');
      else if (k === j) btn.classList.add('incorrect');
    });
    if (item.opciones[j].correcta) {
      examen.aciertos++;
      feedbackEl.textContent = '\u00A1Correcto!';
      if (window.MathsProgreso) {
        window.MathsProgreso.marcar(EXAMEN_TEMAS[item.pregunta[0]][0] + '/'
          + item.pregunta[1] + '#' + item.pregunta[2]);
      }
    } else {
      feedbackEl.textContent = 'Incorrecto. La respuesta correcta está marcada en verde.';
    }
    barra.setAttribute('aria-valuenow', String(examen.actual + 1));
    relleno.style.width = Math.round(100 * (examen.actual + 1)
      / examen.preguntas.length) + '%';
    btnSiguiente.textContent = examen.actual + 1 < examen.preguntas.length
      ? 'Siguiente pregunta' : 'Ver resultado';
    btnSiguiente.hidden = false;
    btnSiguiente.focus();
  }

  function empezar() {
    var radios = Array.prototype.slice.call(
      document.querySelectorAll('input[name="num-preguntas"]'));
    var n = 10;
    radios.forEach(function (r) { if (r.checked) n = parseInt(r.value, 10); });
    var pool = poolPara(ambitoActual(), selTema.value || null);
    var elegidas = seleccionar(pool, n);
    examen = {
      preguntas: elegidas.map(function (p) {
        return { pregunta: p, opciones: mezclarOpciones(p), elegida: null };
      }),
      actual: 0,
      aciertos: 0,
      inicio: Date.now(),
      limite: chkTemporizador.checked
        ? parseFloat(selMinutos.value) * 60 * 1000 : null,
      intervalo: null,
      tiempoCumplido: false
    };
    config.hidden = true;
    resultado.hidden = true;
    juego.hidden = false;
    tiempoAviso.textContent = '';
    if (examen.limite) {
      tiempoEl.hidden = false;
      pintarTiempo();
      examen.intervalo = setInterval(pintarTiempo, 250);
    } else {
      tiempoEl.hidden = true;
      tiempoEl.textContent = '';
    }
    mostrarPregunta();
  }

  function finalizar() {
    pararTemporizador();
    var total = examen.preguntas.length;
    var porcentaje = total ? Math.round(100 * examen.aciertos / total) : 0;
    var segundos = (Date.now() - examen.inicio) / 1000;
    var mensaje = porcentaje >= 90 ? 'Excelente.'
      : porcentaje >= 70 ? 'Muy bien.'
      : porcentaje >= 50 ? 'Bien. Repasa la revisión y lo bordas.'
      : 'Sigue practicando: la revisión te ayuda a ver los fallos.';
    document.getElementById('resultado-nota').textContent =
      examen.aciertos + '/' + total + ' \u00B7 ' + porcentaje + ' %';
    var detalle = mensaje + ' Tiempo empleado: ' + formatoTiempo(segundos) + '.';
    if (examen.limite) {
      detalle += examen.tiempoCumplido
        ? ' El temporizador llegó a cero antes de terminar (sin penalización).'
        : ' Terminaste dentro del tiempo del temporizador.';
    }
    document.getElementById('resultado-detalle').textContent = detalle;

    var revision = document.getElementById('revision');
    revision.innerHTML = '';
    examen.preguntas.forEach(function (item, i) {
      var tema = EXAMEN_TEMAS[item.pregunta[0]];
      var div = document.createElement('div');
      div.className = 'revision-item';
      var h = document.createElement('h3');
      h.textContent = 'Pregunta ' + (i + 1) + ' \u00B7 ' + tema[1];
      div.appendChild(h);
      var p = document.createElement('p');
      p.innerHTML = item.pregunta[3];
      div.appendChild(p);
      var correcta = item.opciones.filter(function (o) { return o.correcta; })[0];
      var elegida = item.elegida === null ? null : item.opciones[item.elegida];
      var tu = document.createElement('p');
      function respuesta(etiqueta, clase, texto, marca) {
        tu.appendChild(document.createTextNode(etiqueta));
        var span = document.createElement('span');
        span.className = clase;
        span.innerHTML = texto;
        tu.appendChild(span);
        if (marca) tu.appendChild(document.createTextNode(' ' + marca));
      }
      if (elegida && elegida.correcta) {
        respuesta('Tu respuesta: ', 'respuesta-bien', elegida.texto, '\u2713');
      } else {
        respuesta('Tu respuesta: ', 'respuesta-mal',
          elegida ? elegida.texto : 'sin responder', '\u2717');
        tu.appendChild(document.createElement('br'));
        respuesta('Respuesta correcta: ', 'respuesta-bien', correcta.texto, '');
      }
      div.appendChild(tu);
      var expl = document.createElement('div');
      expl.className = 'quiz-explain';
      expl.innerHTML = '<strong>Explicación:</strong> ' + item.pregunta[6];
      div.appendChild(expl);
      var enlaceP = document.createElement('p');
      var a = document.createElement('a');
      a.href = tema[2];
      a.textContent = 'Ir al tema: ' + tema[1] + ' \u2192';
      enlaceP.appendChild(a);
      enlaceP.appendChild(document.createTextNode(' '));
      var otra = document.createElement('a');
      otra.className = 'otra-parecida';
      otra.href = tema[0] + '/' + item.pregunta[1];
      otra.textContent = 'Otra parecida \u2192';
      enlaceP.appendChild(otra);
      div.appendChild(enlaceP);
      revision.appendChild(div);
    });

    juego.hidden = true;
    resultado.hidden = false;
    document.getElementById('resultado-titulo').focus();
  }

  document.getElementById('btn-empezar').addEventListener('click', empezar);
  btnSiguiente.addEventListener('click', function () {
    if (examen.actual + 1 < examen.preguntas.length) {
      examen.actual++;
      mostrarPregunta();
    } else {
      finalizar();
    }
  });
  document.getElementById('btn-abandonar').addEventListener('click', function () {
    var respondidas = examen.preguntas.filter(function (item) {
      return item.elegida !== null;
    }).length;
    if (respondidas && !window.confirm('¿Abandonar el examen? Los aciertos '
        + 'ya cuentan para tu progreso.')) return;
    pararTemporizador();
    juego.hidden = true;
    config.hidden = false;
    document.getElementById('config-titulo').focus();
  });
  document.getElementById('btn-otro').addEventListener('click', function () {
    resultado.hidden = true;
    config.hidden = false;
    document.getElementById('config-titulo').focus();
  });
})();
