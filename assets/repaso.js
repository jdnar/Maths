/* Generado por make_repaso_fallos.py: repaso de fallos. No editar a mano.
   Reutiliza el banco del examen (assets/examen-banco.js: EXAMEN_TEMAS /
   EXAMEN_PREGUNTAS) y la mezcla de opciones de assets/examen.js
   (window.ModoExamen.mezclarOpciones). Los fallos viven en localStorage
   (window.MathsFallos, en assets/app.js) con la misma clave página+índice
   que el progreso. Orden: primero los más repetidos, luego los más
   antiguos. Sesiones de hasta 10, sin repetir en la misma visita los ya
   presentados y no acertados hasta agotar los demás. */
(function () {
  'use strict';
  var POR_SESION = 10;

  function claveDe(pregunta) {
    return EXAMEN_TEMAS[pregunta[0]][0] + '/' + pregunta[1]
      + '#' + pregunta[2];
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
  function mezclarOpciones(pregunta, rng) {
    if (window.ModoExamen && window.ModoExamen.mezclarOpciones && !rng) {
      return window.ModoExamen.mezclarOpciones(pregunta);
    }
    return barajar(pregunta[4].map(function (texto, i) {
      return { texto: texto, correcta: i === pregunta[5] };
    }), rng);
  }
  /* Hasta n entradas de la lista ordenada que no estén en vistas. */
  function seleccionar(ordenadas, vistas, n) {
    var elegidas = [];
    for (var i = 0; i < ordenadas.length && elegidas.length < n; i++) {
      if (!vistas[ordenadas[i].clave]) elegidas.push(ordenadas[i]);
    }
    return elegidas;
  }

  window.RepasoFallos = {
    POR_SESION: POR_SESION, claveDe: claveDe, barajar: barajar,
    mezclarOpciones: mezclarOpciones, seleccionar: seleccionar
  };

  var intro = document.getElementById('repaso-intro');
  if (!intro || !window.MathsFallos) return;
  var resumen = document.getElementById('repaso-resumen');
  var btnEmpezar = document.getElementById('btn-empezar-repaso');
  var btnVaciar = document.getElementById('btn-vaciar-repaso');
  var juego = document.getElementById('repaso-juego');
  var estado = document.getElementById('repaso-estado');
  var barra = document.getElementById('repaso-barra');
  var relleno = document.getElementById('repaso-relleno');
  var enunciadoEl = document.getElementById('repaso-enunciado');
  var opcionesEl = document.getElementById('repaso-opciones');
  var feedbackEl = document.getElementById('repaso-feedback');
  var explicacionEl = document.getElementById('repaso-explicacion');
  var temaEnlace = document.getElementById('repaso-tema-enlace');
  var btnSiguiente = document.getElementById('btn-siguiente-repaso');
  var btnSaltar = document.getElementById('btn-saltar-repaso');
  var finalSeccion = document.getElementById('repaso-final');
  var finalDetalle = document.getElementById('repaso-final-detalle');
  var btnSeguir = document.getElementById('btn-seguir-repaso');
  var btnVaciarFinal = document.getElementById('btn-vaciar-repaso-final');

  /* Índice clave -> pregunta del banco. Una clave guardada que ya no esté
     en el banco (ejercicio retirado) se limpia al abrir el repaso, para
     que el contador de la portada no quede desfasado. */
  var porClave = {};
  EXAMEN_PREGUNTAS.forEach(function (p) { porClave[claveDe(p)] = p; });
  function fallosConPregunta() {
    return window.MathsFallos.lista().filter(function (entrada) {
      if (porClave[entrada.clave]) return true;
      window.MathsFallos.retirar(entrada.clave);
      return false;
    });
  }

  var vistas = {};
  var sesion = null;

  function pintarIntro() {
    var n = fallosConPregunta().length;
    if (n === 0) {
      resumen.textContent = 'No tienes fallos guardados. '
        + 'Cuando falles un ejercicio en un tema o en el modo examen, '
        + 'aparecerá aquí para repasarlo.';
      btnEmpezar.hidden = true;
      btnVaciar.hidden = true;
    } else {
      resumen.textContent = 'Tienes ' + n
        + (n === 1 ? ' ejercicio' : ' ejercicios')
        + ' para repasar. Cada sesión trae hasta ' + POR_SESION
        + ', primero los que más veces has fallado.';
      btnEmpezar.textContent = 'Empezar repaso (hasta '
        + Math.min(POR_SESION, n) + ')';
      btnEmpezar.hidden = false;
      btnVaciar.hidden = false;
    }
    return n;
  }

  function mostrarPregunta() {
    var item = sesion.items[sesion.actual];
    var tema = EXAMEN_TEMAS[item.pregunta[0]];
    estado.textContent = 'Pregunta ' + (sesion.actual + 1) + ' de '
      + sesion.items.length + ' \u00B7 ' + tema[1]
      + (item.pregunta[7]
        ? ' \u00B7 Part ' + item.pregunta[7]
          + (item.pregunta[7] === 'A' ? ' (sin calculadora)'
             : ' (con calculadora)')
        : '')
      + ' \u00B7 fallado '
      + item.fallos + (item.fallos === 1 ? ' vez' : ' veces');
    barra.setAttribute('aria-valuemax', String(sesion.items.length));
    barra.setAttribute('aria-valuenow', String(sesion.actual));
    relleno.style.width = Math.round(100 * sesion.actual
      / sesion.items.length) + '%';
    enunciadoEl.innerHTML = '<strong>' + (sesion.actual + 1) + '.</strong> '
      + item.pregunta[3];
    feedbackEl.textContent = '';
    explicacionEl.innerHTML = '';
    explicacionEl.hidden = true;
    var otraOculta = document.getElementById('repaso-otra-parecida');
    if (otraOculta) otraOculta.hidden = true;
    temaEnlace.href = tema[2];
    temaEnlace.textContent = 'Ir al tema: ' + tema[1] + ' \u2192';
    opcionesEl.innerHTML = '';
    item.opciones.forEach(function (opcion, j) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt';
      btn.innerHTML = opcion.texto;
      btn.addEventListener('click', function () { responder(j, btn); });
      opcionesEl.appendChild(btn);
    });
    btnSiguiente.hidden = true;
    btnSaltar.hidden = false;
    enunciadoEl.focus();
  }

  function responder(j, btn) {
    var item = sesion.items[sesion.actual];
    if (item.resuelta || item.pulsados.indexOf(j) !== -1) return;
    item.pulsados.push(j);
    if (item.opciones[j].correcta) {
      item.resuelta = true;
      sesion.acertadas++;
      Array.prototype.slice.call(opcionesEl.querySelectorAll('.quiz-opt'))
        .forEach(function (b, k) {
          b.disabled = true;
          if (item.opciones[k].correcta) {
            b.classList.add('correct');
            b.setAttribute('aria-pressed', 'true');
          }
        });
      feedbackEl.textContent = '\u00A1Correcto! Sale de tu lista de fallos.';
      explicacionEl.innerHTML = '<strong>Explicación:</strong> '
        + item.pregunta[6];
      explicacionEl.hidden = false;
      var otraParecida = document.getElementById('repaso-otra-parecida');
      if (otraParecida) {
        otraParecida.href = EXAMEN_TEMAS[item.pregunta[0]][0] + '/'
          + item.pregunta[1];
        otraParecida.hidden = false;
      }
      window.MathsFallos.retirar(item.clave);
      if (window.MathsProgreso) window.MathsProgreso.marcar(item.clave);
      barra.setAttribute('aria-valuenow', String(sesion.actual + 1));
      relleno.style.width = Math.round(100 * (sesion.actual + 1)
        / sesion.items.length) + '%';
      btnSiguiente.textContent = sesion.actual + 1 < sesion.items.length
        ? 'Siguiente pregunta' : 'Ver resultado';
      btnSiguiente.hidden = false;
      btnSaltar.hidden = true;
      btnSiguiente.focus();
    } else {
      btn.classList.add('incorrect');
      btn.disabled = true;
      btn.setAttribute('aria-pressed', 'true');
      if (!item.falloContado) {
        item.falloContado = true;
        window.MathsFallos.registrar(item.clave);
      }
      feedbackEl.textContent = 'No es esa, inténtalo otra vez. '
        + 'Si quieres, repasa la teoría en el enlace al tema.';
      feedbackEl.focus();
    }
  }

  function avanzar() {
    if (sesion.actual + 1 < sesion.items.length) {
      sesion.actual++;
      mostrarPregunta();
    } else {
      finalizar();
    }
  }

  function finalizar() {
    var quedan = fallosConPregunta();
    var sinVer = seleccionar(quedan, vistas, 1).length > 0;
    var detalle = 'Has acertado ' + sesion.acertadas + ' de '
      + sesion.items.length + '. ';
    if (quedan.length === 0) {
      detalle += 'Ya no te quedan fallos guardados. \u00A1Muy bien!';
    } else {
      detalle += 'Te quedan ' + quedan.length
        + (quedan.length === 1 ? ' fallo guardado.' : ' fallos guardados.');
    }
    finalDetalle.textContent = detalle;
    btnSeguir.hidden = quedan.length === 0;
    if (quedan.length > 0) {
      btnSeguir.textContent = sinVer
        ? 'Seguir repasando (hasta ' + POR_SESION + ' más)'
        : 'Repasar otra vez los que quedan';
    }
    btnVaciarFinal.hidden = quedan.length === 0;
    juego.hidden = true;
    finalSeccion.hidden = false;
    document.getElementById('repaso-final-titulo').focus();
  }

  function empezarSesion() {
    var elegidas = seleccionar(fallosConPregunta(), vistas, POR_SESION);
    if (elegidas.length === 0) {
      juego.hidden = true;
      finalSeccion.hidden = true;
      intro.hidden = false;
      pintarIntro();
      return;
    }
    elegidas.forEach(function (entrada) { vistas[entrada.clave] = true; });
    sesion = {
      items: elegidas.map(function (entrada) {
        var pregunta = porClave[entrada.clave];
        return {
          clave: entrada.clave, fallos: entrada.fallos,
          pregunta: pregunta, opciones: mezclarOpciones(pregunta),
          resuelta: false, falloContado: false, pulsados: []
        };
      }),
      actual: 0, acertadas: 0
    };
    intro.hidden = true;
    finalSeccion.hidden = true;
    juego.hidden = false;
    mostrarPregunta();
  }

  function vaciar() {
    if (!window.confirm('¿Vaciar tu lista de fallos? Se borrarán los '
        + 'ejercicios guardados para repasar en este navegador. '
        + 'Tu progreso no se toca.')) return;
    window.MathsFallos.vaciar();
    vistas = {};
    sesion = null;
    juego.hidden = true;
    finalSeccion.hidden = true;
    intro.hidden = false;
    pintarIntro();
    document.getElementById('repaso-intro-titulo').focus();
  }

  btnEmpezar.addEventListener('click', empezarSesion);
  btnVaciar.addEventListener('click', vaciar);
  btnVaciarFinal.addEventListener('click', vaciar);
  btnSiguiente.addEventListener('click', avanzar);
  btnSaltar.addEventListener('click', function () {
    if (sesion && !sesion.items[sesion.actual].resuelta) avanzar();
  });
  btnSeguir.addEventListener('click', function () {
    if (seleccionar(fallosConPregunta(), vistas, 1).length === 0) {
      vistas = {};
    }
    empezarSesion();
  });

  pintarIntro();
})();
