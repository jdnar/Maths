(function () {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  if (saved) root.setAttribute('data-theme', saved);

  var themeBtn = document.getElementById('themebtn');
  function currentTheme() {
    var t = root.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function paint() { if (themeBtn) themeBtn.textContent = currentTheme() === 'dark' ? '\u2600 Claro' : '\u263E Oscuro'; }
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    paint();
  });
  paint();

  var menuBtn = document.getElementById('menubtn');
  if (menuBtn) menuBtn.addEventListener('click', function () { document.body.classList.toggle('menu-open'); });
  document.addEventListener('click', function (e) {
    if (document.body.classList.contains('menu-open') && !e.target.closest('.sidebar') && e.target.id !== 'menubtn') document.body.classList.remove('menu-open');
  });

  document.querySelectorAll('.codeblock').forEach(function (block) {
    var pre = block.querySelector('pre');
    if (!pre) return;
    var btn = document.createElement('button');
    btn.className = 'iconbtn copy'; btn.type = 'button'; btn.textContent = 'Copy';
    btn.addEventListener('click', function () {
      var text = pre.innerText.replace(/^>>> ?/gm, '');
      function done() { btn.textContent = 'Copied!'; setTimeout(function () { btn.textContent = 'Copy'; }, 1400); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done);
      else { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} document.body.removeChild(ta); }
    });
    block.appendChild(btn);
  });

  var active = document.querySelector('.sidebar a.active');
  if (active && active.scrollIntoView) active.scrollIntoView({ block: 'center' });

  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || /input|textarea/i.test((e.target.tagName || ''))) return;
    var sel = e.key === 'ArrowRight' ? 'a.next' : e.key === 'ArrowLeft' ? 'a.prev' : null;
    if (!sel) return;
    var a = document.querySelector('.pager ' + sel);
    if (a) window.location.href = a.href;
  });
})();

/* mejoras:inicio — tamaño de letra y «continuar donde lo dejé» (make_mejoras.py) */
(function () {
  var root = document.documentElement;

  /* Tamaño de letra A− / A+ en la cabecera de todas las páginas */
  var PASOS = [14, 15, 16, 17, 18, 20, 22];
  var px = 16;
  try {
    var guardado = parseInt(localStorage.getItem('maths-font-px'), 10);
    if (PASOS.indexOf(guardado) !== -1) px = guardado;
  } catch (e) {}
  var btnMenos = null, btnMas = null;
  function aplicarLetra() {
    root.style.fontSize = px + 'px';
    root.style.setProperty('--font-scale', String(px / 16));
    if (btnMenos) btnMenos.disabled = px === PASOS[0];
    if (btnMas) btnMas.disabled = px === PASOS[PASOS.length - 1];
  }
  function cambiarLetra(delta) {
    var i = PASOS.indexOf(px) + delta;
    if (i < 0 || i >= PASOS.length) return;
    px = PASOS[i];
    try { localStorage.setItem('maths-font-px', String(px)); } catch (e) {}
    aplicarLetra();
  }
  var topbar = document.querySelector('.topbar');
  if (topbar && !document.getElementById('font-menos')) {
    var grupo = document.createElement('span');
    grupo.className = 'font-controls';
    grupo.setAttribute('role', 'group');
    grupo.setAttribute('aria-label', 'Tamaño de letra');
    btnMenos = document.createElement('button');
    btnMenos.id = 'font-menos';
    btnMenos.className = 'iconbtn fontbtn';
    btnMenos.type = 'button';
    btnMenos.textContent = 'A\u2212';
    btnMenos.setAttribute('aria-label', 'Reducir el tamaño de letra');
    btnMenos.addEventListener('click', function () { cambiarLetra(-1); });
    btnMas = document.createElement('button');
    btnMas.id = 'font-mas';
    btnMas.className = 'iconbtn fontbtn';
    btnMas.type = 'button';
    btnMas.textContent = 'A+';
    btnMas.setAttribute('aria-label', 'Aumentar el tamaño de letra');
    btnMas.addEventListener('click', function () { cambiarLetra(1); });
    grupo.appendChild(btnMenos);
    grupo.appendChild(btnMas);
    var themeBtn = document.getElementById('themebtn');
    if (themeBtn && themeBtn.parentNode === topbar) topbar.insertBefore(grupo, themeBtn);
    else topbar.appendChild(grupo);
  }
  aplicarLetra();

  /* «Continuar donde lo dejé»: guardar la última página de tema visitada.
     La ruta se guarda relativa a la raíz del sitio (derivada del enlace de
     la marca), así funciona en GitHub Pages bajo /Maths/ y en local. */
  var curso = document.querySelector('.sidebar .course-name');
  var marca = document.querySelector('.topbar .brand');
  if (curso && marca) {
    try {
      var raiz = new URL(marca.getAttribute('href'), window.location.href);
      var dir = raiz.pathname.slice(0, raiz.pathname.lastIndexOf('/') + 1);
      if (window.location.pathname.indexOf(dir) === 0) {
        var ruta = window.location.pathname.slice(dir.length);
        var crumb = document.querySelector('.crumb');
        var partes = crumb ? crumb.textContent.split('\u00B7').map(function (s) { return s.trim(); }) : [];
        var anio = partes.length >= 3 ? partes[0] + ' \u00B7 ' + partes[1] : (partes[0] || '');
        if (/^s[1-7]\//.test(ruta)) {
          localStorage.setItem('maths-continuar', JSON.stringify({
            ruta: ruta, tema: curso.textContent.trim(), anio: anio
          }));
        }
      }
    } catch (e) {}
  }

  /* En la portada, enlace discreto solo si hay algo guardado */
  var cont = document.getElementById('continuar');
  if (cont) {
    try {
      var datos = JSON.parse(localStorage.getItem('maths-continuar') || 'null');
      if (datos && typeof datos.ruta === 'string' && typeof datos.tema === 'string'
          && /^s[1-7]\/[A-Za-z0-9._\/-]+\.html$/.test(datos.ruta)
          && datos.ruta.indexOf('..') === -1) {
        var a = document.createElement('a');
        a.href = datos.ruta;
        a.textContent = 'Continuar: ' + datos.tema
          + (datos.anio ? ' (' + datos.anio + ')' : '') + ' \u2192';
        cont.appendChild(a);
        cont.hidden = false;
      }
    } catch (e) {}
  }
})();
/* mejoras:fin */

/* progreso:inicio — progreso guardado en localStorage (make_progreso_examen.py) */
(function () {
  var TOTALES = {"s1/numeros-operaciones":51,"s1/fracciones-decimales":41,"s1/geometria-basica":51,"s1/medidas-areas":51,"s1/proporcionalidad":31,"s1/datos-graficos":31,"s1/enteros-coordenadas":32,"s1/sucesiones-algebra":37,"s1/cuerpos-3d":37,"s1/construcciones-orientacion":27,"s1/conjuntos-venn":29,"s2/enteros-racionales":47,"s2/potencias-raices":46,"s2/algebra-ecuaciones":51,"s2/triangulos-pitagoras":41,"s2/porcentajes":41,"s2/probabilidad":36,"s2/graficas-relaciones":37,"s2/razones-escalas":37,"s2/construcciones-simetria":52,"s2/areas-volumenes":32,"s2/estadistica-datos":32,"s3/numeros-potencias-raices":45,"s3/algebra-identidades":52,"s3/ecuaciones-sistemas":30,"s3/funciones-lineales":33,"s3/semejanza-tales":38,"s3/geometria-transformaciones":58,"s3/trigonometria":23,"s3/estadistica":28,"s3/probabilidad-combinatoria":33,"s4/4-periodos/funciones":35,"s4/4-periodos/trigonometria-basica":34,"s4/4-periodos/rectas":24,"s4/4-periodos/estadistica":39,"s4/4-periodos/probabilidad":39,"s4/4-periodos/sucesiones":24,"s4/4-periodos/numeros-raices-proporcionalidad":43,"s4/4-periodos/polinomios-sistemas":33,"s4/4-periodos/semejanza-ampliaciones":33,"s4/4-periodos/datos-frecuencias-graficos":39,"s4/6-periodos/funciones-polinomicas":31,"s4/6-periodos/exponenciales-logaritmos":24,"s4/6-periodos/trigonometria":29,"s4/6-periodos/vectores-rectas":49,"s4/6-periodos/estadistica-descriptiva":30,"s4/6-periodos/probabilidad-condicionada":39,"s4/6-periodos/numeros-reales-radicales":49,"s4/6-periodos/modelos-lineales-sistemas":29,"s4/6-periodos/polinomios-funcion-potencia":33,"s4/6-periodos/circulo-semejanza-transformaciones":49,"s4/6-periodos/datos-frecuencias-graficos":35,"s5/4-periodos/funciones":20,"s5/4-periodos/derivadas":20,"s5/4-periodos/aplicaciones-derivada":20,"s5/4-periodos/sucesiones-finanzas":20,"s5/4-periodos/trigonometria-aplicada":20,"s5/4-periodos/distribuciones":20,"s5/4-periodos/potencias-modelos-exponenciales":48,"s5/4-periodos/modelos-cuadraticos":39,"s5/4-periodos/modelos-periodicos-radianes":38,"s5/4-periodos/geometria-espacio-solidos":33,"s5/4-periodos/probabilidad-condicionada-independencia":29,"s5/4-periodos/encuestas-muestreo-inferencia":43,"s5/4-periodos/programacion-algoritmos":23,"s5/6-periodos/funciones":20,"s5/6-periodos/limites-continuidad":20,"s5/6-periodos/derivadas":20,"s5/6-periodos/sucesiones-series":20,"s5/6-periodos/trigonometria-vectores":40,"s5/6-periodos/distribuciones":20,"s5/6-periodos/potencias-exponenciales-logaritmos":33,"s5/6-periodos/modelos-cuadraticos":41,"s5/6-periodos/modelos-periodicos-trigonometria":40,"s5/6-periodos/geometria-espacio":28,"s5/6-periodos/probabilidad-condicionada-independencia":43,"s5/6-periodos/muestreo-inferencia-dispersion":38,"s5/6-periodos/programacion-algoritmos":23,"s6/3-periodos/funciones":34,"s6/3-periodos/derivadas":41,"s6/3-periodos/sucesiones-finanzas":20,"s6/3-periodos/probabilidad-distribuciones":36,"s6/3-periodos/estadistica":30,"s6/3-periodos/trigonometria-aplicada":20,"s6/3-periodos/combinatoria-probabilidad":37,"s6/3-periodos/modelos-periodicos":27,"s6/5-periodos/limites-continuidad":25,"s6/5-periodos/derivadas":43,"s6/5-periodos/integrales":23,"s6/5-periodos/complejos":27,"s6/5-periodos/vectores-espacio":20,"s6/5-periodos/distribuciones":46,"s6/5-periodos/sucesiones":32,"s6/5-periodos/funciones-exponenciales-logaritmos":37,"s6/5-periodos/geometria-vectorial-plano":32,"s6/5-periodos/combinatoria-probabilidad":51,"s6/matematicas-profundas/matrices":56,"s6/matematicas-profundas/induccion":25,"s6/matematicas-profundas/complejos-polar":35,"s6/matematicas-profundas/series":20,"s6/matematicas-profundas/conicas":20,"s6/matematicas-profundas/ecuaciones-diferenciales":20,"s6/matematicas-profundas/fundamentos-logica-demostracion":42,"s6/matematicas-profundas/aritmetica-congruencias":62,"s6/matematicas-profundas/espacios-vectoriales":37,"s6/matematicas-profundas/teoremas-analisis":42,"s7/3-periodos/exponenciales-logaritmos":36,"s7/3-periodos/derivadas-optimizacion":26,"s7/3-periodos/integrales-areas":41,"s7/3-periodos/probabilidad-normal":34,"s7/3-periodos/estadistica-inferencia":36,"s7/3-periodos/modelizacion":20,"s7/3-periodos/estadistica-bidimensional":22,"s7/5-periodos/integrales":49,"s7/5-periodos/ecuaciones-diferenciales":20,"s7/5-periodos/complejos":42,"s7/5-periodos/rectas-planos":45,"s7/5-periodos/probabilidad-continua":53,"s7/5-periodos/sucesiones-series":29,"s7/5-periodos/estadistica-bidimensional":32,"s7/5-periodos/estudio-funciones-limites":27,"s7/matematicas-profundas/matrices-determinantes":55,"s7/matematicas-profundas/espacios-vectoriales":30,"s7/matematicas-profundas/series-convergencia":35,"s7/matematicas-profundas/ecuaciones-diferenciales":46,"s7/matematicas-profundas/conicas":46,"s7/matematicas-profundas/combinatoria-probabilidad":40,"s7/matematicas-profundas/aplicaciones-lineales":42,"s7/matematicas-profundas/taylor-maclaurin":37,"s7/matematicas-profundas/integracion-avanzada":46,"s1/maths-olympics":18,"s2/maths-olympics":18,"s3/maths-olympics":18,"s4/maths-olympics":18,"s5/maths-olympics":18,"s6/maths-olympics":18,"s7/maths-olympics":18};
  var TOTAL_GENERAL = 4664;
  var CLAVE = 'maths-progreso';

  function leer() {
    try {
      var d = JSON.parse(localStorage.getItem(CLAVE) || '{}');
      return (d && typeof d === 'object' && !Array.isArray(d)) ? d : {};
    } catch (e) { return {}; }
  }
  function guardar(d) {
    try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (e) {}
  }
  /* Ruta de la página relativa a la raíz del sitio, derivada del enlace de
     la marca: la misma clave sirve en local y bajo /Maths/ en GitHub Pages. */
  var marca = document.querySelector('.topbar .brand');
  var raizDir = null;
  if (marca) {
    try {
      var raiz = new URL(marca.getAttribute('href'), window.location.href);
      raizDir = raiz.pathname.slice(0, raiz.pathname.lastIndexOf('/') + 1);
    } catch (e) {}
  }
  function rutaDe(pathname) {
    if (!raizDir || pathname.indexOf(raizDir) !== 0) return null;
    return pathname.slice(raizDir.length);
  }
  var ruta = rutaDe(window.location.pathname);

  function contarPrefijo(prefijo) {
    var d = leer(), n = 0, k;
    for (k in d) {
      if (Object.prototype.hasOwnProperty.call(d, k) && k.indexOf(prefijo) === 0) n++;
    }
    return n;
  }
  function totalHechos() { return contarPrefijo('s'); }

  function pintarBarra(barra, x, y) {
    barra.setAttribute('aria-valuenow', String(x));
    barra.setAttribute('aria-valuemax', String(y));
    var relleno = barra.querySelector('.progreso-relleno');
    if (relleno) relleno.style.width = (y ? Math.round(100 * x / y) : 0) + '%';
  }
  function crearBarra(etiqueta) {
    var barra = document.createElement('span');
    barra.className = 'progreso-barra';
    barra.setAttribute('role', 'progressbar');
    barra.setAttribute('aria-label', etiqueta);
    barra.setAttribute('aria-valuemin', '0');
    var relleno = document.createElement('span');
    relleno.className = 'progreso-relleno';
    barra.appendChild(relleno);
    return barra;
  }

  function actualizar() {
    var ind = document.getElementById('progreso-tema');
    if (ind) {
      var tema = ind.getAttribute('data-tema');
      var y = TOTALES[tema] || 0;
      var x = contarPrefijo(tema + '/');
      var texto = ind.querySelector('.progreso-texto');
      if (texto) texto.textContent = 'Progreso: ' + x + '/' + y + ' ejercicios';
      var barra = ind.querySelector('.progreso-barra');
      if (barra) pintarBarra(barra, x, y);
    }
    Array.prototype.slice.call(document.querySelectorAll('.progreso-card'))
      .forEach(function (card) {
        var t = card.getAttribute('data-tema');
        var total = TOTALES[t] || 0;
        var hechos = contarPrefijo(t + '/');
        card.hidden = hechos === 0;
        var texto = card.querySelector('.progreso-texto');
        if (texto) texto.textContent = hechos + '/' + total + ' ejercicios';
        var barra = card.querySelector('.progreso-barra');
        if (barra) pintarBarra(barra, hechos, total);
      });
    var resumen = document.getElementById('progreso-resumen');
    if (resumen) {
      var n = totalHechos();
      if (n === 0) {
        resumen.hidden = true;
        resumen.innerHTML = '';
      } else {
        if (!resumen.querySelector('.progreso-texto')) {
          resumen.innerHTML = '';
          var span = document.createElement('span');
          span.className = 'progreso-texto';
          resumen.appendChild(span);
          resumen.appendChild(document.createTextNode(' '));
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'progreso-reiniciar';
          btn.textContent = 'Reiniciar progreso';
          btn.addEventListener('click', function () {
            if (window.confirm('¿Reiniciar tu progreso? Se borrarán los '
                + 'ejercicios marcados como hechos en este navegador.')) {
              window.MathsProgreso.reiniciar();
            }
          });
          resumen.appendChild(btn);
        }
        resumen.querySelector('.progreso-texto').textContent =
          'Progreso: ' + n + ' de ' + TOTAL_GENERAL + ' ejercicios hechos.';
        resumen.hidden = false;
      }
    }
  }

  window.MathsProgreso = {
    rutaActual: function () { return ruta; },
    hecho: function (clave) { return !!leer()[clave]; },
    marcar: function (clave) {
      if (!clave) return;
      var d = leer();
      if (!d[clave]) { d[clave] = 1; guardar(d); }
      actualizar();
    },
    reiniciar: function () {
      try { localStorage.removeItem(CLAVE); } catch (e) {}
      actualizar();
    },
    totalHechos: totalHechos,
    actualizar: actualizar
  };

  /* Indicador discreto en la sidebar de cada tema */
  var curso = document.querySelector('.sidebar .course-name');
  if (ruta && curso && !document.getElementById('progreso-tema')) {
    var temaDir = ruta.split('/').slice(0, -1).join('/');
    if (TOTALES[temaDir]) {
      var ind = document.createElement('div');
      ind.id = 'progreso-tema';
      ind.className = 'progreso-tema';
      ind.setAttribute('data-tema', temaDir);
      var texto = document.createElement('span');
      texto.className = 'progreso-texto';
      ind.appendChild(texto);
      ind.appendChild(crearBarra('Ejercicios hechos en este tema'));
      if (curso.nextSibling) curso.parentNode.insertBefore(ind, curso.nextSibling);
      else curso.parentNode.appendChild(ind);
    }
  }

  /* Contador discreto en las tarjetas del index de año/opción (solo se
     muestra si ya hay ejercicios hechos de ese tema) */
  Array.prototype.slice.call(document.querySelectorAll('.subject-card'))
    .forEach(function (card) {
      if (card.querySelector('.progreso-card')) return;
      var href = card.getAttribute('href');
      if (!href) return;
      var destino = null;
      try { destino = rutaDe(new URL(href, window.location.href).pathname); }
      catch (e) {}
      if (!destino) return;
      var t = destino.replace(/\/index\.html$/, '');
      if (!TOTALES[t]) return;
      var small = document.createElement('small');
      small.className = 'progreso-card';
      small.setAttribute('data-tema', t);
      var texto = document.createElement('span');
      texto.className = 'progreso-texto';
      small.appendChild(texto);
      small.appendChild(crearBarra('Ejercicios hechos en este tema'));
      card.appendChild(small);
    });

  actualizar();
})();
/* progreso:fin */

/* repaso:inicio — repaso de fallos en localStorage (make_repaso_fallos.py) */
(function () {
  var CLAVE = 'maths-fallos';
  var CLAVE_RE = /^s[1-7]\/[A-Za-z0-9._\/-]+\.html#\d+$/;

  function valida(clave) {
    return typeof clave === 'string' && CLAVE_RE.test(clave)
      && clave.indexOf('..') === -1;
  }
  function leer() {
    try {
      var d = JSON.parse(localStorage.getItem(CLAVE) || '{}');
      return (d && typeof d === 'object' && !Array.isArray(d)) ? d : {};
    } catch (e) { return {}; }
  }
  function guardar(d) {
    try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (e) {}
  }
  function normalizar(valor) {
    var v = (valor && typeof valor === 'object') ? valor : {};
    var fallos = parseInt(v.fallos, 10);
    return {
      fecha: typeof v.fecha === 'string' ? v.fecha : '',
      ultimo: typeof v.ultimo === 'string' ? v.ultimo : (v.fecha || ''),
      fallos: (fallos >= 1) ? fallos : 1
    };
  }
  /* Primero los más repetidos; a igual número, los más antiguos
     (fecha del primer fallo) y, en último término, por clave. */
  function lista() {
    var d = leer(), salida = [], k;
    for (k in d) {
      if (Object.prototype.hasOwnProperty.call(d, k) && valida(k)) {
        var v = normalizar(d[k]);
        salida.push({ clave: k, fecha: v.fecha, ultimo: v.ultimo,
                      fallos: v.fallos });
      }
    }
    salida.sort(function (a, b) {
      if (b.fallos !== a.fallos) return b.fallos - a.fallos;
      if (a.fecha !== b.fecha) return a.fecha < b.fecha ? -1 : 1;
      return a.clave < b.clave ? -1 : (a.clave > b.clave ? 1 : 0);
    });
    return salida;
  }
  function actualizar() {
    var enlace = document.getElementById('repaso-enlace');
    if (!enlace) return;
    var n = lista().length;
    if (n === 0) {
      enlace.hidden = true;
      return;
    }
    var a = enlace.querySelector('a');
    if (a) a.textContent = 'Repaso de fallos (' + n + ')';
    enlace.hidden = false;
  }

  window.MathsFallos = {
    registrar: function (clave, cuando) {
      if (!valida(clave)) return;
      var ahora = cuando ? new Date(cuando).toISOString()
                         : new Date().toISOString();
      var d = leer();
      if (d[clave]) {
        var v = normalizar(d[clave]);
        v.fallos += 1;
        v.ultimo = ahora;
        if (!v.fecha) v.fecha = ahora;
        d[clave] = v;
      } else {
        d[clave] = { fecha: ahora, ultimo: ahora, fallos: 1 };
      }
      guardar(d);
      actualizar();
    },
    retirar: function (clave) {
      if (!valida(clave)) return;
      var d = leer();
      if (Object.prototype.hasOwnProperty.call(d, clave)) {
        delete d[clave];
        guardar(d);
      }
      actualizar();
    },
    contiene: function (clave) {
      return valida(clave)
        && Object.prototype.hasOwnProperty.call(leer(), clave);
    },
    total: function () { return lista().length; },
    lista: lista,
    vaciar: function () {
      try { localStorage.removeItem(CLAVE); } catch (e) {}
      actualizar();
    },
    actualizar: actualizar
  };

  actualizar();
})();
/* repaso:fin */

/* bacmath:inicio — dominio por tema y siguiente paso (make_bacmath.py) */
(function () {
  var DATOS = {"temas":[["s1/numeros-operaciones","S1 · Números y operaciones"],["s1/fracciones-decimales","S1 · Fracciones y decimales"],["s1/geometria-basica","S1 · Geometría básica"],["s1/medidas-areas","S1 · Medidas, perímetros y áreas"],["s1/proporcionalidad","S1 · Proporcionalidad"],["s1/datos-graficos","S1 · Datos y gráficos"],["s1/enteros-coordenadas","S1 · Números enteros y coordenadas"],["s1/sucesiones-algebra","S1 · Sucesiones y primeras ecuaciones"],["s1/cuerpos-3d","S1 · Cuerpos 3D: vistas y desarrollos"],["s1/construcciones-orientacion","S1 · Construcciones geométricas y orientación"],["s1/conjuntos-venn","S1 · Conjuntos y diagramas de Venn"],["s2/enteros-racionales","S2 · Números enteros y racionales"],["s2/potencias-raices","S2 · Potencias y raíces"],["s2/algebra-ecuaciones","S2 · Álgebra y ecuaciones"],["s2/triangulos-pitagoras","S2 · Triángulos y Pitágoras"],["s2/porcentajes","S2 · Porcentajes"],["s2/probabilidad","S2 · Probabilidad"],["s2/graficas-relaciones","S2 · Gráficas, tablas y relaciones"],["s2/razones-escalas","S2 · Razones, escalas y proporciones"],["s2/construcciones-simetria","S2 · Construcciones con regla y compás y simetría"],["s2/areas-volumenes","S2 · Áreas de cuadriláteros y unidades"],["s2/estadistica-datos","S2 · Estadística: recoger y comparar datos"],["s3/numeros-potencias-raices","S3 · Números y potencias"],["s3/algebra-identidades","S3 · Álgebra e identidades"],["s3/ecuaciones-sistemas","S3 · Ecuaciones y sistemas"],["s3/funciones-lineales","S3 · Funciones lineales"],["s3/semejanza-tales","S3 · Semejanza y Tales"],["s3/geometria-transformaciones","S3 · Geometría y volúmenes"],["s3/trigonometria","S3 · Trigonometría"],["s3/estadistica","S3 · Estadística"],["s3/probabilidad-combinatoria","S3 · Probabilidad y combinatoria"],["s4/4-periodos/funciones","S4 · 4 periodos · Funciones lineales y cuadráticas"],["s4/4-periodos/trigonometria-basica","S4 · 4 periodos · Trigonometría básica"],["s4/4-periodos/rectas","S4 · 4 periodos · Rectas y geometría analítica"],["s4/4-periodos/estadistica","S4 · 4 periodos · Estadística descriptiva"],["s4/4-periodos/probabilidad","S4 · 4 periodos · Probabilidad"],["s4/4-periodos/sucesiones","S4 · 4 periodos · Sucesiones y crecimiento"],["s4/4-periodos/numeros-raices-proporcionalidad","S4 · 4 periodos · Números, raíces y proporcionalidad"],["s4/4-periodos/polinomios-sistemas","S4 · 4 periodos · Polinomios y sistemas"],["s4/4-periodos/semejanza-ampliaciones","S4 · 4 periodos · Semejanza y ampliaciones"],["s4/4-periodos/datos-frecuencias-graficos","S4 · 4 periodos · Datos, frecuencias y gráficos"],["s4/6-periodos/funciones-polinomicas","S4 · 6 periodos · Funciones cuadráticas y polinómicas"],["s4/6-periodos/exponenciales-logaritmos","S4 · 6 periodos · Exponenciales y logaritmos"],["s4/6-periodos/trigonometria","S4 · 6 periodos · Trigonometría"],["s4/6-periodos/vectores-rectas","S4 · 6 periodos · Vectores y rectas"],["s4/6-periodos/estadistica-descriptiva","S4 · 6 periodos · Estadística descriptiva"],["s4/6-periodos/probabilidad-condicionada","S4 · 6 periodos · Probabilidad condicionada"],["s4/6-periodos/numeros-reales-radicales","S4 · 6 periodos · Números reales y radicales"],["s4/6-periodos/modelos-lineales-sistemas","S4 · 6 periodos · Modelos lineales y sistemas"],["s4/6-periodos/polinomios-funcion-potencia","S4 · 6 periodos · Polinomios y función potencia"],["s4/6-periodos/circulo-semejanza-transformaciones","S4 · 6 periodos · Círculo, semejanza y transformaciones"],["s4/6-periodos/datos-frecuencias-graficos","S4 · 6 periodos · Datos, frecuencias y gráficos"],["s5/4-periodos/funciones","S5 · 4 periodos · Funciones y gráficas"],["s5/4-periodos/derivadas","S5 · 4 periodos · Derivadas básicas"],["s5/4-periodos/aplicaciones-derivada","S5 · 4 periodos · Aplicaciones de la derivada"],["s5/4-periodos/sucesiones-finanzas","S5 · 4 periodos · Sucesiones y finanzas"],["s5/4-periodos/trigonometria-aplicada","S5 · 4 periodos · Trigonometría aplicada"],["s5/4-periodos/distribuciones","S5 · 4 periodos · Probabilidad y distribuciones"],["s5/4-periodos/potencias-modelos-exponenciales","S5 · 4 periodos · Potencias y modelos exponenciales"],["s5/4-periodos/modelos-cuadraticos","S5 · 4 periodos · Modelos cuadráticos"],["s5/4-periodos/modelos-periodicos-radianes","S5 · 4 periodos · Modelos periódicos y radianes"],["s5/4-periodos/geometria-espacio-solidos","S5 · 4 periodos · Geometría del espacio y sólidos"],["s5/4-periodos/probabilidad-condicionada-independencia","S5 · 4 periodos · Probabilidad condicionada e independencia"],["s5/4-periodos/encuestas-muestreo-inferencia","S5 · 4 periodos · Encuestas, muestreo e inferencia"],["s5/4-periodos/programacion-algoritmos","S5 · 4 periodos · Programación y algoritmos"],["s5/6-periodos/funciones","S5 · 6 periodos · Funciones"],["s5/6-periodos/limites-continuidad","S5 · 6 periodos · Límites y continuidad"],["s5/6-periodos/derivadas","S5 · 6 periodos · Derivadas y optimización"],["s5/6-periodos/sucesiones-series","S5 · 6 periodos · Sucesiones y series"],["s5/6-periodos/trigonometria-vectores","S5 · 6 periodos · Trigonometría y vectores"],["s5/6-periodos/distribuciones","S5 · 6 periodos · Distribuciones"],["s5/6-periodos/potencias-exponenciales-logaritmos","S5 · 6 periodos · Potencias, exponenciales y logaritmos"],["s5/6-periodos/modelos-cuadraticos","S5 · 6 periodos · Modelos cuadráticos"],["s5/6-periodos/modelos-periodicos-trigonometria","S5 · 6 periodos · Modelos periódicos y trigonometría"],["s5/6-periodos/geometria-espacio","S5 · 6 periodos · Geometría del espacio"],["s5/6-periodos/probabilidad-condicionada-independencia","S5 · 6 periodos · Probabilidad condicionada e independencia"],["s5/6-periodos/muestreo-inferencia-dispersion","S5 · 6 periodos · Muestreo, inferencia y dispersión"],["s5/6-periodos/programacion-algoritmos","S5 · 6 periodos · Programación y algoritmos"],["s6/3-periodos/funciones","S6 · 3 periodos · Funciones y gráficas"],["s6/3-periodos/derivadas","S6 · 3 periodos · Derivadas y aplicaciones"],["s6/3-periodos/sucesiones-finanzas","S6 · 3 periodos · Sucesiones y finanzas"],["s6/3-periodos/probabilidad-distribuciones","S6 · 3 periodos · Probabilidad: binomial y normal"],["s6/3-periodos/estadistica","S6 · 3 periodos · Estadística y datos"],["s6/3-periodos/trigonometria-aplicada","S6 · 3 periodos · Trigonometría aplicada"],["s6/3-periodos/combinatoria-probabilidad","S6 · 3 periodos · Combinatoria y probabilidad"],["s6/3-periodos/modelos-periodicos","S6 · 3 periodos · Modelos periódicos"],["s6/5-periodos/limites-continuidad","S6 · 5 periodos · Límites y continuidad"],["s6/5-periodos/derivadas","S6 · 5 periodos · Derivadas"],["s6/5-periodos/integrales","S6 · 5 periodos · Integrales: área y primitiva"],["s6/5-periodos/complejos","S6 · 5 periodos · Números complejos"],["s6/5-periodos/vectores-espacio","S6 · 5 periodos · Vectores en el espacio"],["s6/5-periodos/distribuciones","S6 · 5 periodos · Probabilidad y distribuciones"],["s6/5-periodos/sucesiones","S6 · 5 periodos · Sucesiones"],["s6/5-periodos/funciones-exponenciales-logaritmos","S6 · 5 periodos · Funciones exponenciales y logarítmicas"],["s6/5-periodos/geometria-vectorial-plano","S6 · 5 periodos · Geometría vectorial del plano"],["s6/5-periodos/combinatoria-probabilidad","S6 · 5 periodos · Combinatoria y probabilidad"],["s6/matematicas-profundas/matrices","S6 · Matemáticas avanzadas · Matrices y sistemas"],["s6/matematicas-profundas/induccion","S6 · Matemáticas avanzadas · Inducción matemática"],["s6/matematicas-profundas/complejos-polar","S6 · Matemáticas avanzadas · Complejos en forma polar"],["s6/matematicas-profundas/series","S6 · Matemáticas avanzadas · Series y convergencia"],["s6/matematicas-profundas/conicas","S6 · Matemáticas avanzadas · Cónicas"],["s6/matematicas-profundas/ecuaciones-diferenciales","S6 · Matemáticas avanzadas · Ecuaciones diferenciales"],["s6/matematicas-profundas/fundamentos-logica-demostracion","S6 · Matemáticas avanzadas · Fundamentos: lógica y demostración"],["s6/matematicas-profundas/aritmetica-congruencias","S6 · Matemáticas avanzadas · Aritmética y congruencias"],["s6/matematicas-profundas/espacios-vectoriales","S6 · Matemáticas avanzadas · Espacios vectoriales"],["s6/matematicas-profundas/teoremas-analisis","S6 · Matemáticas avanzadas · Teoremas del análisis"],["s7/3-periodos/exponenciales-logaritmos","S7 · 3 periodos · Exponenciales y logaritmos"],["s7/3-periodos/derivadas-optimizacion","S7 · 3 periodos · Derivadas y optimización"],["s7/3-periodos/integrales-areas","S7 · 3 periodos · Integrales y áreas"],["s7/3-periodos/probabilidad-normal","S7 · 3 periodos · Probabilidad y distribución normal"],["s7/3-periodos/estadistica-inferencia","S7 · 3 periodos · Estadística e inferencia"],["s7/3-periodos/modelizacion","S7 · 3 periodos · Modelización matemática"],["s7/3-periodos/estadistica-bidimensional","S7 · 3 periodos · Estadística bidimensional"],["s7/5-periodos/integrales","S7 · 5 periodos · Integrales: técnicas y aplicaciones"],["s7/5-periodos/ecuaciones-diferenciales","S7 · 5 periodos · Ecuaciones diferenciales"],["s7/5-periodos/complejos","S7 · 5 periodos · Complejos: forma polar y De Moivre"],["s7/5-periodos/rectas-planos","S7 · 5 periodos · Rectas y planos en el espacio"],["s7/5-periodos/probabilidad-continua","S7 · 5 periodos · Probabilidad continua"],["s7/5-periodos/sucesiones-series","S7 · 5 periodos · Sucesiones, series y límites"],["s7/5-periodos/estadistica-bidimensional","S7 · 5 periodos · Estadística bidimensional"],["s7/5-periodos/estudio-funciones-limites","S7 · 5 periodos · Estudio de funciones y límites"],["s7/matematicas-profundas/matrices-determinantes","S7 · Matemáticas avanzadas · Matrices y determinantes"],["s7/matematicas-profundas/espacios-vectoriales","S7 · Matemáticas avanzadas · Espacios vectoriales"],["s7/matematicas-profundas/series-convergencia","S7 · Matemáticas avanzadas · Series: criterios de convergencia"],["s7/matematicas-profundas/ecuaciones-diferenciales","S7 · Matemáticas avanzadas · Ecuaciones diferenciales avanzadas"],["s7/matematicas-profundas/conicas","S7 · Matemáticas avanzadas · Geometría: cónicas y lugares"],["s7/matematicas-profundas/combinatoria-probabilidad","S7 · Matemáticas avanzadas · Combinatoria y probabilidad avanzada"],["s7/matematicas-profundas/aplicaciones-lineales","S7 · Matemáticas avanzadas · Aplicaciones lineales"],["s7/matematicas-profundas/taylor-maclaurin","S7 · Matemáticas avanzadas · Taylor y Maclaurin"],["s7/matematicas-profundas/integracion-avanzada","S7 · Matemáticas avanzadas · Integración avanzada"],["s1/maths-olympics","S1 · Maths Olympics"],["s2/maths-olympics","S2 · Maths Olympics"],["s3/maths-olympics","S3 · Maths Olympics"],["s4/maths-olympics","S4 · Maths Olympics"],["s5/maths-olympics","S5 · Maths Olympics"],["s6/maths-olympics","S6 · Maths Olympics"],["s7/maths-olympics","S7 · Maths Olympics"]],"totales":{"s1/numeros-operaciones":51,"s1/fracciones-decimales":41,"s1/geometria-basica":51,"s1/medidas-areas":51,"s1/proporcionalidad":31,"s1/datos-graficos":31,"s1/enteros-coordenadas":32,"s1/sucesiones-algebra":37,"s1/cuerpos-3d":37,"s1/construcciones-orientacion":27,"s1/conjuntos-venn":29,"s2/enteros-racionales":47,"s2/potencias-raices":46,"s2/algebra-ecuaciones":51,"s2/triangulos-pitagoras":41,"s2/porcentajes":41,"s2/probabilidad":36,"s2/graficas-relaciones":37,"s2/razones-escalas":37,"s2/construcciones-simetria":52,"s2/areas-volumenes":32,"s2/estadistica-datos":32,"s3/numeros-potencias-raices":45,"s3/algebra-identidades":52,"s3/ecuaciones-sistemas":30,"s3/funciones-lineales":33,"s3/semejanza-tales":38,"s3/geometria-transformaciones":58,"s3/trigonometria":23,"s3/estadistica":28,"s3/probabilidad-combinatoria":33,"s4/4-periodos/funciones":35,"s4/4-periodos/trigonometria-basica":34,"s4/4-periodos/rectas":24,"s4/4-periodos/estadistica":39,"s4/4-periodos/probabilidad":39,"s4/4-periodos/sucesiones":24,"s4/4-periodos/numeros-raices-proporcionalidad":43,"s4/4-periodos/polinomios-sistemas":33,"s4/4-periodos/semejanza-ampliaciones":33,"s4/4-periodos/datos-frecuencias-graficos":39,"s4/6-periodos/funciones-polinomicas":31,"s4/6-periodos/exponenciales-logaritmos":24,"s4/6-periodos/trigonometria":29,"s4/6-periodos/vectores-rectas":49,"s4/6-periodos/estadistica-descriptiva":30,"s4/6-periodos/probabilidad-condicionada":39,"s4/6-periodos/numeros-reales-radicales":49,"s4/6-periodos/modelos-lineales-sistemas":29,"s4/6-periodos/polinomios-funcion-potencia":33,"s4/6-periodos/circulo-semejanza-transformaciones":49,"s4/6-periodos/datos-frecuencias-graficos":35,"s5/4-periodos/funciones":20,"s5/4-periodos/derivadas":20,"s5/4-periodos/aplicaciones-derivada":20,"s5/4-periodos/sucesiones-finanzas":20,"s5/4-periodos/trigonometria-aplicada":20,"s5/4-periodos/distribuciones":20,"s5/4-periodos/potencias-modelos-exponenciales":48,"s5/4-periodos/modelos-cuadraticos":39,"s5/4-periodos/modelos-periodicos-radianes":38,"s5/4-periodos/geometria-espacio-solidos":33,"s5/4-periodos/probabilidad-condicionada-independencia":29,"s5/4-periodos/encuestas-muestreo-inferencia":43,"s5/4-periodos/programacion-algoritmos":23,"s5/6-periodos/funciones":20,"s5/6-periodos/limites-continuidad":20,"s5/6-periodos/derivadas":20,"s5/6-periodos/sucesiones-series":20,"s5/6-periodos/trigonometria-vectores":40,"s5/6-periodos/distribuciones":20,"s5/6-periodos/potencias-exponenciales-logaritmos":33,"s5/6-periodos/modelos-cuadraticos":41,"s5/6-periodos/modelos-periodicos-trigonometria":40,"s5/6-periodos/geometria-espacio":28,"s5/6-periodos/probabilidad-condicionada-independencia":43,"s5/6-periodos/muestreo-inferencia-dispersion":38,"s5/6-periodos/programacion-algoritmos":23,"s6/3-periodos/funciones":34,"s6/3-periodos/derivadas":41,"s6/3-periodos/sucesiones-finanzas":20,"s6/3-periodos/probabilidad-distribuciones":36,"s6/3-periodos/estadistica":30,"s6/3-periodos/trigonometria-aplicada":20,"s6/3-periodos/combinatoria-probabilidad":37,"s6/3-periodos/modelos-periodicos":27,"s6/5-periodos/limites-continuidad":25,"s6/5-periodos/derivadas":43,"s6/5-periodos/integrales":23,"s6/5-periodos/complejos":27,"s6/5-periodos/vectores-espacio":20,"s6/5-periodos/distribuciones":46,"s6/5-periodos/sucesiones":32,"s6/5-periodos/funciones-exponenciales-logaritmos":37,"s6/5-periodos/geometria-vectorial-plano":32,"s6/5-periodos/combinatoria-probabilidad":51,"s6/matematicas-profundas/matrices":56,"s6/matematicas-profundas/induccion":25,"s6/matematicas-profundas/complejos-polar":35,"s6/matematicas-profundas/series":20,"s6/matematicas-profundas/conicas":20,"s6/matematicas-profundas/ecuaciones-diferenciales":20,"s6/matematicas-profundas/fundamentos-logica-demostracion":42,"s6/matematicas-profundas/aritmetica-congruencias":62,"s6/matematicas-profundas/espacios-vectoriales":37,"s6/matematicas-profundas/teoremas-analisis":42,"s7/3-periodos/exponenciales-logaritmos":36,"s7/3-periodos/derivadas-optimizacion":26,"s7/3-periodos/integrales-areas":41,"s7/3-periodos/probabilidad-normal":34,"s7/3-periodos/estadistica-inferencia":36,"s7/3-periodos/modelizacion":20,"s7/3-periodos/estadistica-bidimensional":22,"s7/5-periodos/integrales":49,"s7/5-periodos/ecuaciones-diferenciales":20,"s7/5-periodos/complejos":42,"s7/5-periodos/rectas-planos":45,"s7/5-periodos/probabilidad-continua":53,"s7/5-periodos/sucesiones-series":29,"s7/5-periodos/estadistica-bidimensional":32,"s7/5-periodos/estudio-funciones-limites":27,"s7/matematicas-profundas/matrices-determinantes":55,"s7/matematicas-profundas/espacios-vectoriales":30,"s7/matematicas-profundas/series-convergencia":35,"s7/matematicas-profundas/ecuaciones-diferenciales":46,"s7/matematicas-profundas/conicas":46,"s7/matematicas-profundas/combinatoria-probabilidad":40,"s7/matematicas-profundas/aplicaciones-lineales":42,"s7/matematicas-profundas/taylor-maclaurin":37,"s7/matematicas-profundas/integracion-avanzada":46,"s1/maths-olympics":18,"s2/maths-olympics":18,"s3/maths-olympics":18,"s4/maths-olympics":18,"s5/maths-olympics":18,"s6/maths-olympics":18,"s7/maths-olympics":18}};
  function estado(hechos, total) {
    if (!hechos) return 'Sin empezar';
    var p = total ? hechos / total : 0;
    if (p < 0.4) return 'Intentado';
    if (p < 0.7) return 'Familiar';
    if (p < 0.9) return 'Competente';
    return 'Dominado';
  }
  function leerProgreso() {
    try {
      var d = JSON.parse(localStorage.getItem('maths-progreso') || '{}');
      return (d && typeof d === 'object' && !Array.isArray(d)) ? d : {};
    } catch (e) { return {}; }
  }
  function hechosDe(tema, progreso) {
    var n = 0, k;
    for (k in progreso) {
      if (Object.prototype.hasOwnProperty.call(progreso, k)
          && k.indexOf(tema + '/') === 0) n++;
    }
    return n;
  }
  function pintarDominio() {
    var progreso = leerProgreso();
    Array.prototype.slice.call(document.querySelectorAll('.progreso-card'))
      .forEach(function (card) {
        if (card.hidden) return;
        var tema = card.getAttribute('data-tema');
        var total = DATOS.totales[tema] || 0;
        var hechos = hechosDe(tema, progreso);
        var span = card.querySelector('.dominio-estado');
        if (!span) {
          span = document.createElement('span');
          span.className = 'dominio-estado';
          card.appendChild(span);
        }
        span.textContent = ' \u00B7 ' + estado(hechos, total);
      });
    var ind = document.getElementById('progreso-tema');
    if (ind) {
      var temaInd = ind.getAttribute('data-tema');
      var totalInd = DATOS.totales[temaInd] || 0;
      var hechosInd = hechosDe(temaInd, progreso);
      var spanInd = ind.querySelector('.dominio-estado');
      if (!spanInd) {
        spanInd = document.createElement('span');
        spanInd.className = 'dominio-estado';
        ind.appendChild(spanInd);
      }
      spanInd.textContent = hechosInd
        ? ' \u00B7 ' + estado(hechosInd, totalInd) : '';
    }
    var sig = document.getElementById('siguiente-paso');
    if (!sig) return;
    var empezados = DATOS.temas.map(function (t) {
      var total = DATOS.totales[t[0]] || 0;
      var hechos = hechosDe(t[0], progreso);
      return { id: t[0], etiqueta: t[1], total: total, hechos: hechos,
               prop: total ? hechos / total : 0 };
    }).filter(function (t) { return t.hechos > 0; });
    var elegido = null;
    var noDominados = empezados.filter(function (t) { return t.prop < 0.9; });
    if (noDominados.length) {
      noDominados.sort(function (a, b) {
        return a.prop - b.prop || a.hechos - b.hechos;
      });
      elegido = noDominados[0];
    } else if (empezados.length) {
      var ultimo = null;
      try {
        ultimo = JSON.parse(localStorage.getItem('maths-continuar') || 'null');
      } catch (e) {}
      var ambito = null;
      if (ultimo && typeof ultimo.ruta === 'string') {
        var partes = ultimo.ruta.split('/');
        ambito = partes.slice(0, partes.length - 2).join('/');
      }
      var candidatos = DATOS.temas.filter(function (t) {
        return hechosDe(t[0], progreso) === 0
          && (!ambito || t[0].indexOf(ambito + '/') === 0);
      });
      if (candidatos.length) {
        elegido = { id: candidatos[0][0], etiqueta: candidatos[0][1],
                    total: DATOS.totales[candidatos[0][0]] || 0, hechos: 0,
                    prop: 0 };
      }
    }
    sig.innerHTML = '';
    if (!elegido) { sig.hidden = true; return; }
    var a = document.createElement('a');
    a.href = elegido.id + '/index.html';
    a.textContent = 'Siguiente paso: ' + elegido.etiqueta
      + ' (' + estado(elegido.hechos, elegido.total) + ') \u2192';
    sig.appendChild(a);
    sig.hidden = false;
  }
  if (window.MathsProgreso) {
    var actualizarOrig = window.MathsProgreso.actualizar;
    window.MathsProgreso.actualizar = function () {
      actualizarOrig();
      pintarDominio();
    };
  }
  pintarDominio();
})();
/* bacmath:fin */
