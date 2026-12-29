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
