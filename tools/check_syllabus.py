#!/usr/bin/env python3
"""Comprobador reutilizable de cobertura estructural y enlaces rotos (Maths).

Comprueba, sin dependencias (solo la biblioteca estándar de Python 3):

1. Enlaces locales rotos en todo el HTML del sitio (atributos href/src
   relativos). Se ignoran los enlaces externos o especiales (http:, https:,
   mailto:, javascript:, data:, cualquier otro esquema, //host), las anclas
   (#...) y los href/src que aparezcan dentro de <code> o <pre> (ejemplos de
   código, no enlaces reales; el contenido de <script>/<style> tampoco se
   interpreta como etiquetas). La query (?...) y el fragmento (#...) se
   quitan, las secuencias %xx se decodifican y un enlace a un directorio se
   resuelve a su index.html.
2. Cobertura estructural contra tools/syllabus-reference.json: cada tema de
   la lista de referencia existe en el sitio (carpeta con index.html), cada
   tema del sitio está contabilizado en la referencia y con una
   clasificación válida (obligatorio/opcional/ampliación/adelanto/repaso;
   si falta o es «sin clasificar», es un hallazgo), y la clasificación
   coincide con el aviso «Adelanto:» / «Tema opcional:» / «Repaso:» del
   index.html del tema cuando ese aviso consta.

Uso, desde la raíz del repositorio:

    python3 tools/check_syllabus.py
    python3 tools/check_syllabus.py --report                # tools/informe-AAAA-MM-DD.md
    python3 tools/check_syllabus.py --report ruta/informe.md --date 2026-12-31

Código de salida: 0 si no hay hallazgos, 1 si los hay.

Limitación: es una comprobación estructural contra una lista de referencia
editable. No re-audita el texto de los syllabus oficiales ni afirma que el
contenido de cada tema cubra todo lo que el syllabus pide; eso sigue
requiriendo leer el syllabus oficial.
"""

import argparse
import datetime
import json
import os
import re
import sys
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote

CLASIFICACIONES_VALIDAS = {"obligatorio", "opcional", "ampliación", "adelanto", "repaso"}
# Aviso visible en el index.html del tema -> clasificación que debe constar.
AVISOS = {"Adelanto": "adelanto", "Tema opcional": "opcional", "Repaso": "repaso"}
ESQUEMA = re.compile(r"^[a-zA-Z][a-zA-Z0-9+.-]*:")
RE_AVISO = re.compile(r"<strong>(Adelanto|Tema opcional|Repaso):</strong>")


class RecolectorEnlaces(HTMLParser):
    """Recoge href/src reales; los de dentro de <code>/<pre> se cuentan aparte."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.enlaces = []
        self.en_codigo = 0
        self._profundidad_codigo = 0

    def handle_starttag(self, tag, attrs):
        if tag in ("code", "pre"):
            self._profundidad_codigo += 1
        for nombre, valor in attrs:
            if nombre in ("href", "src") and valor is not None:
                if self._profundidad_codigo:
                    self.en_codigo += 1
                else:
                    self.enlaces.append(valor)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag in ("code", "pre") and self._profundidad_codigo:
            self._profundidad_codigo -= 1

    def handle_endtag(self, tag):
        if tag in ("code", "pre") and self._profundidad_codigo:
            self._profundidad_codigo -= 1


def comprobar_enlaces(raiz):
    """Devuelve (estadísticas, hallazgos) revisando todo el HTML del sitio."""
    stats = Counter()
    hallazgos = []
    paginas = sorted(
        p for p in raiz.rglob("*.html")
        if "tools" not in p.relative_to(raiz).parts
    )
    for pagina in paginas:
        stats["paginas_html"] += 1
        recolector = RecolectorEnlaces()
        recolector.feed(pagina.read_text(encoding="utf-8", errors="ignore"))
        stats["en_codigo"] += recolector.en_codigo
        for destino in recolector.enlaces:
            stats["enlaces_totales"] += 1
            limpio = destino.strip()
            if not limpio or limpio.startswith("#") or limpio.startswith("//") \
                    or ESQUEMA.match(limpio):
                stats["ignorados"] += 1
                continue
            ruta = unquote(limpio.split("#", 1)[0].split("?", 1)[0])
            if not ruta:
                stats["ignorados"] += 1
                continue
            stats["enlaces_locales"] += 1
            if ruta.startswith("/"):
                objetivo = raiz / ruta.lstrip("/")
            else:
                objetivo = pagina.parent / ruta
            objetivo = Path(os.path.normpath(objetivo))
            try:
                objetivo.relative_to(raiz)
            except ValueError:
                hallazgos.append(
                    f"Enlace fuera del sitio: {pagina.relative_to(raiz)} -> {destino}")
                continue
            if objetivo.is_dir():
                objetivo = objetivo / "index.html"
            if not objetivo.is_file():
                hallazgos.append(
                    f"Enlace roto: {pagina.relative_to(raiz)} -> {destino} "
                    f"(no existe {objetivo.relative_to(raiz)})")
    return stats, hallazgos


def temas_del_sitio(raiz):
    """Temas presentes: s1-s3/<tema> y s4-s7/<opción>/<tema> (sin images/),
    más el tema de ampliación de cada año, s<n>/maths-olympics."""
    temas = set()
    for anio in ("s1", "s2", "s3"):
        base = raiz / anio
        if base.is_dir():
            temas.update(f"{anio}/{d.name}" for d in base.iterdir()
                         if d.is_dir() and d.name != "images")
    for anio in ("s4", "s5", "s6", "s7"):
        base = raiz / anio
        if not base.is_dir():
            continue
        if (base / "maths-olympics").is_dir():
            temas.add(f"{anio}/maths-olympics")
        for opcion in base.iterdir():
            if opcion.is_dir() and opcion.name not in ("images", "maths-olympics"):
                temas.update(f"{anio}/{opcion.name}/{d.name}"
                             for d in opcion.iterdir()
                             if d.is_dir() and d.name != "images")
    return temas


def comprobar_cobertura(raiz, referencia):
    """Devuelve (estadísticas, hallazgos, filas por grupo) contra la referencia."""
    stats = Counter()
    hallazgos = []
    filas = []
    en_referencia = {}
    for grupo in referencia.get("grupos", []):
        nombre_grupo = grupo.get("nombre", grupo.get("id", "?"))
        prefijo = grupo.get("prefijo", "")
        temas = grupo.get("temas", [])
        filas.append((nombre_grupo, grupo.get("syllabus", "sin referencia"), len(temas)))
        for tema in temas:
            ruta = (tema.get("ruta") or "").strip("/")
            stats["temas_referencia"] += 1
            if ruta in en_referencia:
                hallazgos.append(f"Tema duplicado en la referencia: {ruta}")
            en_referencia[ruta] = tema
            if prefijo and not ruta.startswith(prefijo + "/"):
                hallazgos.append(
                    f"Tema fuera de su grupo ({nombre_grupo}, prefijo {prefijo}/): {ruta}")
            clasificacion = (tema.get("clasificacion") or "").strip()
            if clasificacion not in CLASIFICACIONES_VALIDAS:
                stats["sin_clasificar"] += 1
                hallazgos.append(
                    f"Tema sin clasificar en la referencia: {ruta} "
                    f"(clasificación: {clasificacion or 'ausente'})")
            else:
                stats[f"clasificacion_{clasificacion}"] += 1
            carpeta = raiz / ruta
            if not carpeta.is_dir():
                hallazgos.append(
                    f"Tema de la referencia ausente en el sitio: {ruta} "
                    f"({tema.get('nombre', '')}, {nombre_grupo})")
                continue
            indice = carpeta / "index.html"
            if not indice.is_file():
                hallazgos.append(f"Tema sin index.html: {ruta}/index.html")
                continue
            aviso = RE_AVISO.search(indice.read_text(encoding="utf-8", errors="ignore"))
            esperada = AVISOS[aviso.group(1)] if aviso else None
            if esperada and clasificacion != esperada:
                hallazgos.append(
                    f"Clasificación en desacuerdo con el aviso del tema: {ruta} "
                    f"consta «{clasificacion or 'ausente'}» y su index.html "
                    f"dice «{aviso.group(1)}:» ({esperada})")
            if not esperada and clasificacion in ("adelanto", "opcional", "repaso"):
                hallazgos.append(
                    f"Clasificación sin aviso en el tema: {ruta} consta "
                    f"«{clasificacion}» pero su index.html no lleva el aviso "
                    f"correspondiente")
    presentes = temas_del_sitio(raiz)
    stats["temas_sitio"] = len(presentes)
    for ruta in sorted(presentes - set(en_referencia)):
        hallazgos.append(f"Tema del sitio no contabilizado en la referencia: {ruta}")
    stats["temas_contabilizados"] = len(presentes & set(en_referencia))
    return stats, hallazgos, filas


def informe_markdown(fecha, stats_enlaces, hallazgos_enlaces,
                     stats_cobertura, hallazgos_cobertura, filas):
    hallazgos = hallazgos_enlaces + hallazgos_cobertura
    lineas = [
        f"# Informe del comprobador de syllabus y enlaces — Maths ({fecha})",
        "",
        "## Alcance",
        "",
        "Comprobación estructural del sitio Maths en local: enlaces locales de "
        "todo el HTML y cobertura de temas contra la lista de referencia "
        "editable `tools/syllabus-reference.json` (por año/opción, con la "
        "referencia del syllabus oficial que aplica a cada grupo). No se ha "
        "modificado ningún contenido para alumnos.",
        "",
        "## Método",
        "",
        "- Enlaces: se recorren todas las páginas `.html` del sitio (fuera de "
        "`tools/`) y se resuelven los atributos `href`/`src` relativos, "
        "quitando query y fragmento, decodificando `%xx` y resolviendo los "
        "directorios a su `index.html`. Se ignoran enlaces externos o "
        "especiales (`http:`, `https:`, `mailto:`, `javascript:`, `data:`, "
        "`//host`), anclas (`#...`) y los `href`/`src` dentro de `<code>` o "
        "`<pre>` (ejemplos de código, no enlaces reales).",
        "- Cobertura: cada tema de la referencia debe existir en el sitio "
        "(carpeta con `index.html`), cada tema del sitio debe estar "
        "contabilizado en la referencia con una clasificación válida "
        "(obligatorio/opcional/ampliación/adelanto/repaso; «sin clasificar» "
        "es un hallazgo) y la clasificación debe coincidir con el aviso "
        "«Adelanto:» / «Tema opcional:» / «Repaso:» del `index.html` del tema "
        "cuando ese aviso consta.",
        "- La lista de referencia se derivó del sitio actual y de la tabla de "
        "temas del README; la clasificación es la que consta en el sitio "
        "(aviso en el tema, u «obligatorio» si no hay aviso, porque el README "
        "indica que se marcaron los temas no obligatorios de cada año/opción).",
        "",
        "## Resultados",
        "",
        f"- Páginas HTML revisadas: {stats_enlaces['paginas_html']}",
        f"- Enlaces `href`/`src` encontrados: {stats_enlaces['enlaces_totales']} "
        f"(locales comprobados: {stats_enlaces['enlaces_locales']}; "
        f"externos/anclas ignorados: {stats_enlaces['ignorados']}; "
        f"dentro de `<code>`/`<pre>`: {stats_enlaces['en_codigo']})",
        f"- Enlaces locales rotos: {len(hallazgos_enlaces)}",
        f"- Temas en la referencia: {stats_cobertura['temas_referencia']}; "
        f"temas en el sitio: {stats_cobertura['temas_sitio']}; "
        f"contabilizados: {stats_cobertura['temas_contabilizados']}",
    ]
    for clasificacion in ("obligatorio", "adelanto", "opcional", "ampliación", "repaso"):
        n = stats_cobertura[f"clasificacion_{clasificacion}"]
        if n:
            lineas.append(f"- Temas clasificados «{clasificacion}»: {n}")
    lineas.append(f"- Temas sin clasificar: {stats_cobertura['sin_clasificar']}")
    lineas += ["", "| Año / opción | Syllabus de referencia | Temas en la lista |",
               "| --- | --- | --- |"]
    lineas += [f"| {nombre} | {syllabus} | {n} |" for nombre, syllabus, n in filas]
    lineas += ["", "## Hallazgos", ""]
    if hallazgos:
        lineas += [f"- {h}" for h in hallazgos]
    else:
        lineas.append("Sin hallazgos en esta ejecución: ningún enlace local "
                      "roto y todos los temas del sitio contabilizados en la "
                      "referencia con su clasificación.")
    lineas += [
        "",
        "## Conclusión",
        "",
        "Con este recorrido estructural no se han encontrado huecos entre el "
        "sitio y la lista de referencia ni enlaces locales rotos (salvo los "
        "hallazgos listados arriba, si los hay). Esto no afirma completitud "
        "absoluta frente a los syllabus oficiales: el comprobador no re-audita "
        "el texto oficial ni el contenido interno de cada tema, solo que los "
        "temas esperados existen, están contabilizados y clasificados, y que "
        "los enlaces locales resuelven. La cobertura de contenido sigue "
        "dependiendo de las auditorías contra los syllabus oficiales y de "
        "mantener actualizada `tools/syllabus-reference.json` cuando se "
        "añadan, quiten o reclasifiquen temas.",
        "",
    ]
    return "\n".join(lineas)


def main(argv=None):
    parser = argparse.ArgumentParser(
        description="Comprueba enlaces locales rotos y cobertura estructural "
                    "de temas contra tools/syllabus-reference.json.")
    parser.add_argument("--root", type=Path, default=None,
                        help="raíz del sitio (por defecto, la carpeta padre de tools/)")
    parser.add_argument("--reference", type=Path, default=None,
                        help="lista de referencia (por defecto, "
                             "tools/syllabus-reference.json junto a este script)")
    parser.add_argument("--report", nargs="?", const="", default=None, metavar="RUTA",
                        help="escribe el informe Markdown (sin ruta: "
                             "tools/informe-AAAA-MM-DD.md)")
    parser.add_argument("--date", default=None, metavar="AAAA-MM-DD",
                        help="fecha del informe (por defecto, hoy)")
    args = parser.parse_args(argv)

    raiz = (args.root or Path(__file__).resolve().parent.parent).resolve()
    ruta_referencia = args.reference or Path(__file__).resolve().parent / "syllabus-reference.json"
    fecha = args.date or datetime.date.today().isoformat()

    referencia = json.loads(ruta_referencia.read_text(encoding="utf-8"))
    stats_enlaces, hallazgos_enlaces = comprobar_enlaces(raiz)
    stats_cobertura, hallazgos_cobertura, filas = comprobar_cobertura(raiz, referencia)
    hallazgos = hallazgos_enlaces + hallazgos_cobertura

    print(f"Comprobador Maths — {fecha} — raíz: {raiz}")
    print(f"Páginas HTML revisadas: {stats_enlaces['paginas_html']}")
    print(f"Enlaces href/src: {stats_enlaces['enlaces_totales']} en total, "
          f"{stats_enlaces['enlaces_locales']} locales comprobados, "
          f"{stats_enlaces['ignorados']} externos/anclas ignorados, "
          f"{stats_enlaces['en_codigo']} dentro de <code>/<pre> (ejemplos)")
    print(f"Enlaces locales rotos: {len(hallazgos_enlaces)}")
    print(f"Temas: {stats_cobertura['temas_referencia']} en la referencia, "
          f"{stats_cobertura['temas_sitio']} en el sitio, "
          f"{stats_cobertura['temas_contabilizados']} contabilizados, "
          f"{stats_cobertura['sin_clasificar']} sin clasificar")
    for clasificacion in ("obligatorio", "adelanto", "opcional", "ampliación", "repaso"):
        n = stats_cobertura[f"clasificacion_{clasificacion}"]
        if n:
            print(f"  clasificados «{clasificacion}»: {n}")
    if hallazgos:
        print(f"\nHallazgos ({len(hallazgos)}):")
        for hallazgo in hallazgos:
            print(f"  - {hallazgo}")
    else:
        print("\nSin hallazgos.")

    if args.report is not None:
        destino = Path(args.report) if args.report else \
            Path(__file__).resolve().parent / f"informe-{fecha}.md"
        if not destino.is_absolute():
            destino = Path.cwd() / destino
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(
            informe_markdown(fecha, stats_enlaces, hallazgos_enlaces,
                             stats_cobertura, hallazgos_cobertura, filas),
            encoding="utf-8")
        print(f"\nInforme escrito en {destino}")

    return 1 if hallazgos else 0


if __name__ == "__main__":
    sys.exit(main())
