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
