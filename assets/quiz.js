// Maths — ejercicios tipo test interactivos (4 opciones).
// Estructura esperada:
// <div class="quiz" data-quiz>
//   <p class="quiz-q"><strong>1.</strong> Enunciado…</p>
//   <div class="quiz-options">
//     <button type="button" class="quiz-opt">Opción A</button>
//     <button type="button" class="quiz-opt" data-correct="true">Opción B</button>
//     … (exactamente 4 botones, 1 con data-correct="true")
//   </div>
//   <p class="quiz-feedback" aria-live="polite"></p>
//   <div class="quiz-explain" hidden><strong>Explicación:</strong> …</div>
// </div>
(function () {
  'use strict';
  function initQuiz(quiz) {
    var options = Array.prototype.slice.call(quiz.querySelectorAll('.quiz-opt'));
    var feedback = quiz.querySelector('.quiz-feedback');
    var explain = quiz.querySelector('.quiz-explain');
    var solved = false;
    options.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (solved || btn.disabled) return;
        if (btn.getAttribute('data-correct') === 'true') {
          solved = true;
          btn.classList.add('correct');
          btn.setAttribute('aria-pressed', 'true');
          options.forEach(function (b) { b.disabled = true; });
          if (feedback) feedback.textContent = '¡Correcto! Muy bien.';
          if (explain) explain.hidden = false;
          quiz.classList.add('solved');
        } else {
          btn.classList.add('incorrect');
          btn.disabled = true;
          btn.setAttribute('aria-pressed', 'true');
          if (feedback) feedback.textContent = 'No es esa, inténtalo otra vez.';
        }
      });
    });
  }
  function init() {
    document.querySelectorAll('[data-quiz]').forEach(initQuiz);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* progreso:inicio — guardar ejercicios acertados (make_progreso_examen.py) */
(function () {
  function init() {
    if (!window.MathsProgreso) return;
    var ruta = window.MathsProgreso.rutaActual();
    if (!ruta) return;
    Array.prototype.slice.call(document.querySelectorAll('[data-quiz]'))
      .forEach(function (quiz, i) {
        var clave = ruta + '#' + i;
        function marcarHecho() {
          quiz.classList.add('hecho');
          if (quiz.querySelector('.quiz-hecho')) return;
          var badge = document.createElement('span');
          badge.className = 'quiz-hecho';
          badge.textContent = 'Hecho \u2713';
          var q = quiz.querySelector('.quiz-q');
          if (q) {
            q.appendChild(document.createTextNode(' '));
            q.appendChild(badge);
          } else {
            quiz.insertBefore(badge, quiz.firstChild);
          }
        }
        if (window.MathsProgreso.hecho(clave)) marcarHecho();
        Array.prototype.slice.call(quiz.querySelectorAll('.quiz-opt'))
          .forEach(function (btn) {
            btn.addEventListener('click', function () {
              if (btn.getAttribute('data-correct') === 'true') {
                window.MathsProgreso.marcar(clave);
                marcarHecho();
              }
            });
          });
      });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
/* progreso:fin */

/* repaso:inicio — guardar fallos y retirarlos al acertar (make_repaso_fallos.py) */
(function () {
  function init() {
    if (!window.MathsFallos || !window.MathsProgreso) return;
    var ruta = window.MathsProgreso.rutaActual();
    if (!ruta) return;
    Array.prototype.slice.call(document.querySelectorAll('[data-quiz]'))
      .forEach(function (quiz, i) {
        var clave = ruta + '#' + i;
        var contado = false, resuelto = false, pulsados = [];
        Array.prototype.slice.call(quiz.querySelectorAll('.quiz-opt'))
          .forEach(function (btn) {
            btn.addEventListener('click', function () {
              if (resuelto || pulsados.indexOf(btn) !== -1) return;
              pulsados.push(btn);
              if (btn.getAttribute('data-correct') === 'true') {
                resuelto = true;
                window.MathsFallos.retirar(clave);
              } else if (!contado) {
                contado = true;
                window.MathsFallos.registrar(clave);
              }
            });
          });
      });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
/* repaso:fin */

/* bacmath:inicio — pista y «otra parecida» (make_bacmath.py) */
(function () {
  var PISTAS = [
    [/maths-olympics/, 'Pista de concurso: prueba con casos pequeños, dibuja la situación y descarta las opciones imposibles.'],
    [/fraccion/, 'Pista: pasa todo a un denominador común o simplifica primero; dibuja la fracción si te ayuda.'],
    [/probabilidad|combinatoria|distribuciones|normal/, 'Pista: escribe qué casos son favorables y cuántos hay en total; si hay condición, reduce el espacio muestral.'],
    [/estadistica|datos|muestreo|inferencia|encuestas|bidimensional/, 'Pista: ordena los datos y decide qué mide cada número (centro, dispersión o relación) antes de calcular.'],
    [/derivada|aplicaciones/, 'Pista: deriva término a término y estudia el signo de la derivada; los extremos están donde se anula.'],
    [/integral|integracion/, 'Pista: busca una primitiva y aplica la regla de Barrow: valor en el extremo superior menos el inferior.'],
    [/trigonometria|triangulos|semejanza|circulo/, 'Pista: dibuja la figura, marca los datos y elige la razón trigonométrica o el teorema que los relaciona.'],
    [/geometria|construcciones|cuerpos|areas|medidas|conicas/, 'Pista: dibuja y etiqueta la figura; escribe la fórmula del área o volumen antes de sustituir.'],
    [/funciones|modelos|modelizacion|limites|exponencial|logaritmo|potencias/, 'Pista: mira el vértice, las asíntotas o los cortes con los ejes; suelen dar los parámetros.'],
    [/sucesiones|series|finanzas/, 'Pista: calcula dos o tres términos y busca el patrón: ¿suma siempre lo mismo o multiplica?'],
    [/complejos/, 'Pista: pasa a forma polar si hay potencias o raíces; a forma binómica si hay sumas.'],
    [/vectores|rectas|planos|espacios/, 'Pista: escribe punto y vector director; casi todo sale de esas dos piezas.'],
    [/matrices|aplicaciones-lineales/, 'Pista: comprueba las dimensiones antes de operar y haz las operaciones fila a fila.'],
    [/algebra|ecuaciones|polinomios|sistemas|identidades/, 'Pista: despeja paso a paso deshaciendo operaciones en orden inverso, y comprueba sustituyendo.'],
    [/conjuntos|logica|induccion|aritmetica/, 'Pista: prueba con un ejemplo pequeño y luego generaliza el patrón que veas.'],
    [/porcentajes|proporcionalidad|razones|enteros|numeros|raices/, 'Pista: estima primero el tamaño del resultado; si tu respuesta se aleja mucho, revisa el planteamiento.']
  ];
  function pistaPara(ruta) {
    for (var i = 0; i < PISTAS.length; i++) {
      if (PISTAS[i][0].test(ruta)) return PISTAS[i][1];
    }
    return 'Pista: subraya los datos, escribe qué te piden y busca la fórmula o idea del tema que los conecta.';
  }
  function init() {
    if (!window.MathsProgreso) return;
    var ruta = window.MathsProgreso.rutaActual() || '';
    var quizzes = Array.prototype.slice.call(
      document.querySelectorAll('[data-quiz]'));
    quizzes.forEach(function (quiz, i) {
      if (quiz.querySelector('.quiz-pista-btn')) return;
      quiz.id = quiz.id || ('ejercicio-' + i);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-pista-btn';
      btn.textContent = 'Pista';
      btn.setAttribute('aria-expanded', 'false');
      var pista = document.createElement('p');
      pista.className = 'quiz-pista';
      pista.hidden = true;
      pista.textContent = pistaPara(ruta);
      btn.addEventListener('click', function () {
        pista.hidden = !pista.hidden;
        btn.setAttribute('aria-expanded', String(!pista.hidden));
      });
      var feedback = quiz.querySelector('.quiz-feedback');
      if (feedback) {
        quiz.insertBefore(btn, feedback);
        quiz.insertBefore(pista, feedback);
      } else {
        quiz.appendChild(btn);
        quiz.appendChild(pista);
      }
      if (quizzes.length > 1) {
        var destino = quizzes[(i + 1) % quizzes.length];
        destino.id = destino.id || ('ejercicio-' + ((i + 1) % quizzes.length));
        var enlace = document.createElement('a');
        enlace.className = 'otra-parecida';
        enlace.href = '#' + destino.id;
        enlace.textContent = 'Otra parecida \u2192';
        enlace.hidden = true;
        quiz.appendChild(enlace);
        Array.prototype.slice.call(quiz.querySelectorAll('.quiz-opt'))
          .forEach(function (opt) {
            opt.addEventListener('click', function () {
              if (opt.getAttribute('data-correct') === 'true') {
                enlace.hidden = false;
              }
            });
          });
      }
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
/* bacmath:fin */
