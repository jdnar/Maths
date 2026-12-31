# Comprobador de syllabus y enlaces (Maths)

Herramienta local, fuera de las páginas de alumnos, para detectar regresiones
estructurales del sitio: enlaces locales rotos y temas que desaparecen, se
añaden o se reclasifican sin actualizar la lista de referencia.

## Qué comprueba

`check_syllabus.py` (Python 3, sin dependencias) hace dos comprobaciones:

1. **Enlaces locales rotos** en todo el HTML del sitio: resuelve los atributos
   `href`/`src` relativos quitando la query (`?...`) y el fragmento (`#...`),
   decodificando `%xx` y resolviendo los enlaces a directorios a su
   `index.html`. Ignora enlaces externos o especiales (`http:`, `https:`,
   `mailto:`, `javascript:`, `data:`, `//host`), anclas (`#...`) y los
   `href`/`src` dentro de `<code>` o `<pre>`, que son ejemplos de código y no
   enlaces reales.
2. **Cobertura estructural** contra `syllabus-reference.json`: cada tema de la
   lista de referencia existe en el sitio (carpeta con `index.html`), cada
   tema del sitio (`s1`–`s3/<tema>`, `s4`–`s7/<opción>/<tema>`, sin `images/`)
   está contabilizado en la referencia con una clasificación válida
   (`obligatorio`, `opcional`, `ampliación`, `adelanto` o `repaso`; si falta o
   es «sin clasificar», es un hallazgo), y la clasificación coincide con el
   aviso «Adelanto:» / «Tema opcional:» / «Repaso:» del `index.html` del tema
   cuando ese aviso consta.

Imprime un resumen con totales y cada hallazgo con su ruta concreta, y sale
con código `0` si no hay hallazgos y `1` si los hay (útil en scripts).

## Cómo ejecutarlo

Desde la raíz del repositorio:

```sh
python3 tools/check_syllabus.py
python3 tools/check_syllabus.py --report                  # escribe tools/informe-AAAA-MM-DD.md
python3 tools/check_syllabus.py --report ruta/informe.md --date 2026-12-31
```

## Cómo actualizar la lista de referencia

`syllabus-reference.json` lista, por año/opción, los temas esperados con su
nombre, su ruta relativa a la raíz del sitio, su clasificación, una nota
(opcional) y la referencia del syllabus oficial que aplica al grupo
(S1–S3 `2019-01-D-47-en-2`; S4–S5 4 periodos `2019-01-D-48-en-4` y 6 periodos
`2019-01-D-49-en-4`; S6–S7 3 periodos `2021-01-D-52-en-3`, 5 periodos
`2021-01-D-53-en-3` y Matemáticas avanzadas `2021-01-D-54-en-3`).

Cuando se añada, quite, mueva o reclasifique un tema, actualiza la lista en el
mismo cambio: añade o retira su entrada en el grupo correspondiente y, si el
tema lleva aviso de adelanto/opcional/repaso en su `index.html`, refleja esa
clasificación (y el texto del aviso en `nota` si quieres dejar constancia).
Si no se actualiza, el comprobador lo señalará como hallazgo, que es justo su
función.

La clasificación inicial (2026-12-31) se derivó del sitio y del README:
«adelanto»/«opcional»/«repaso» donde el tema lleva ese aviso, y «obligatorio»
donde no lleva ninguno, porque el README indica que se marcaron como adelanto
u opcionales los temas que en su año/opción no son obligatorios. Las partes
opcionales dentro de un tema («Extra (opcional)») no cambian la clasificación
del tema.

## Limitaciones

Es una comprobación **estructural** contra una lista editable: no re-audita el
texto de los syllabus oficiales ni el contenido interno de cada tema, y no
sustituye la lectura del syllabus oficial. Que no haya hallazgos significa
«sin huecos conocidos con este recorrido» (los temas esperados existen, están
contabilizados y clasificados, y los enlaces locales resuelven), no una
garantía de completitud absoluta del contenido.
