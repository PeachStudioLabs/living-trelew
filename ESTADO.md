# Estado

**Spec en curso:** [Textos que solo prometan el transporte que la ciudad tiene](specs/2027-01-01-textos-de-transporte.md) (aprobada el 2027-01-01)

| Tramo | Qué es | Estado |
|---|---|---|
| 1 | El motor acepta los textos de cada ciudad (`text.live` y `text.welcome`) | commit `6b1adb4`, aprobado por la persona responsable; va en el mismo PR que el tramo 2 |
| 2 | Textos de Trelew y cierre de la etapa 1 | en PR |

**Siguiente paso:** spec terminada cuando se mergee el PR. La persona responsable aprobó las capturas, el commit y el PR del tramo 2 el 2027-01-01. El PR es uno solo, con los dos commits, y se mergea sin "squash". La spec fue aprobada el 2027-01-01 con las propuestas de las cuatro preguntas de su sección 9: opción A, los dos textos, la pista del buscador y merge sin "squash".

**Vuelta de revisión:** 1 (tramo 2; cerró en la 1). El tramo 1 cerró en la 1.

**Ruta:** `PR`

## Tramo 1 de textos de transporte: el motor acepta los textos de cada ciudad (2027-01-01, rama `mejora/textos-de-transporte`)
**Estado:** commit `6b1adb4` en la rama, aprobado por la persona responsable el 2027-01-01 después de ver el diff del motor. Va en el mismo PR que el tramo 2.

**Escenarios:** 3 a 6 de la [spec](specs/2027-01-01-textos-de-transporte.md).

**Archivos (4, más este):**
- `shared/city.ts` (3 agregadas): `text.live` y `text.welcome`, opcionales; se rechazan si no son texto o están vacíos.
- `web/src/ui/app.ts` (2 cambiadas): "About" y la bienvenida usan el texto de la ciudad; si falta, el de siempre.
- `docs/NEW_CITY.md` (3 agregadas).
- `tests/city.test.ts` (9 agregadas).

**Escenario 6, medido con `git diff --numstat`:** en el motor, 5 líneas agregadas y 2 quitadas, en 2 archivos, sin nombres de ciudades. No tiene test automático: se revisa en el diff.

**Tests agregados** (en inglés, como el resto del archivo, para poder ofrecer el commit al proyecto original):
- "Scenario 3: keeps the engine's own sentences for a city that writes none of its own: About and the welcome card". Comprueba los textos por defecto en `app.ts`.
- "Scenarios 4 and 5: takes either sentence on its own, and refuses one that is empty, blank or not text, naming the field".

Los dos primeros casos fallaron antes del cambio: faltaba `TEXT.live` y se aceptaba un texto vacío.

**Resultados** (con `TILES_DIR` en una carpeta vacía): tipos bien; Boston 66 pasan y 4 se saltan; Seattle 56 y 2; Trelew 137 y 191 (los que piden el mapa); build de las tres ciudades bien.

**Antes del commit:** hecho. La persona responsable vio el diff del motor el 2027-01-01. Este archivo entra en el commit del tramo 2, no en ese.

**Revisiones manuales:** ninguna en este tramo. La prueba en navegador es del tramo 2.

**Propuesta de commit**
```
Mejora: cada ciudad puede escribir sus frases sobre el transporte

Por qué: "About" y la bienvenida prometen trenes, colectivos y ferris, y
"About" también marea. No todas las ciudades los tienen. Con text.live y
text.welcome en city.json cada una dice lo suyo. Sin ellos, el texto no
cambia.
Zonas: shared/city.ts, web/src/ui/app.ts, docs/NEW_CITY.md y
tests/city.test.ts.
Cómo se probó: tipos, tests y build con Boston, Seattle y Trelew.
```

## Correcciones del tramo 1, vuelta 1 de checks (2027-01-01)
Los dos títulos de `tests/city.test.ts` llevan ahora el número del escenario: "Scenario 3: ..." y "Scenarios 4 and 5: ...". Van en inglés porque `CLAUDE.md` pide el código en inglés y el commit tiene que poder ofrecerse al proyecto original. No cambia nada más del código.

Con `TILES_DIR` en una carpeta vacía: Boston 66 pasan y 4 se saltan; Seattle 56 y 2; Trelew 137 y 191.

## Checks del tramo 1, vuelta 1 (2027-01-01)
Resultado: **fallo** (1 fallo, 0 avisos). Corridos con los comandos de la sección "Checks" de `CLAUDE.md`, sin `scripts/check.sh` (autorizado por la persona responsable). Betterleaks 2.0.3 instalado desde npm fuera del repo. Sin `npm ci`: el diff no toca dependencias.

**Fallos**
- **Cobertura, escenarios 3, 4 y 5:** los tests existen y cubren el contenido (`tests/city.test.ts`: "keeps the engine's own sentences for a city that writes none of its own..." para el 3, y "takes either sentence on its own..." para el 4 y el 5), pero ningún título lleva el número ni el nombre del escenario. Ajuste: anteponer "Escenario 3:", "Escenario 4 y 5:" a cada título. El escenario 6 se mide con el diff y no lleva test.

**Verificado**
- Typecheck con `CITY=trelew`, `CITY=boston` y `CITY=seattle`: ok.
- Tests con `TILES_DIR` apuntando a una carpeta vacía fuera del repo: boston 66 pasan y 4 saltados; seattle 56 pasan y 2 saltados; trelew 137 pasan y 191 saltados (los que piden el mapa). Los dos tests nuevos corren en las tres ciudades (`tests/city.test.ts`, vista detallada).
- Build con `CITY=boston`, `CITY=seattle` y `CITY=trelew`: ok.
- Escenario 6: `git diff main --numstat` en `shared/`, `server/`, `web/src/` y `tools/`: 5 líneas agregadas y 2 quitadas, en `shared/city.ts` y `web/src/ui/app.ts`. Ninguna línea agregada nombra una ciudad.
- Tests existentes: `tests/city.test.ts` solo tiene líneas agregadas (9), ninguna quitada. Sin `.skip`, `.only` ni `.todo` en lo agregado.
- Claves: Betterleaks 2.0.3 sobre el diff contra `main` más los archivos sin seguimiento (la spec): sin hallazgos. El control con una clave sintética sí da hallazgo. No hay `.env` en el repo más que `.env.example`, que no cambia. Sin valores escritos a mano en líneas agregadas con nombres `password`, `pass`, `secret` o `token`.
- Alcance: 6 archivos (4 del motor y de `docs/`, la spec y `ESTADO.md`), todos de la spec. Ruta `PR`: no toca la lista de riesgo, salvo lo que la spec ya marca.
- Propuesta de commit: primera línea "Mejora: cada ciudad puede escribir sus frases sobre el transporte", 65 caracteres, tipo válido.

## Checks del tramo 1, vuelta 2 (2027-01-01)
Resultado: **ok**. Fallos: 0. Avisos: 0. Sobre el estado actual del código, con las mismas condiciones de la vuelta 1: comandos de la sección "Checks" de `CLAUDE.md`, sin `scripts/check.sh`; Betterleaks 2.0.3 fuera del repo; sin `npm ci` (el diff no toca dependencias).

- Títulos: los tests de escenarios 3, 4 y 5 ahora llevan número y nombre en inglés: "Scenario 3: ..." y "Scenarios 4 and 5: ..." (`tests/city.test.ts`). Se verificó en la salida detallada de Boston y Trelew.
- Typecheck con `CITY=trelew`, `CITY=boston` y `CITY=seattle`: ok.
- Tests con `TILES_DIR` en carpeta vacía fuera del repo: boston 66 pasan y 4 saltados; seattle 56 y 2; trelew 137 y 191 (los que piden mapa). Sin `.skip`, `.only` ni `.todo` en lo agregado.
- Build con `CITY=boston`, `CITY=seattle` y `CITY=trelew`: ok.
- Escenario 6 (diff): `shared/city.ts` +3, `web/src/ui/app.ts` +2 y −2; ningún otro archivo del motor. Ninguna línea agregada nombra una ciudad.
- Claves: Betterleaks 2.0.3 sobre `git diff main` más los archivos sin seguimiento (la spec): sin hallazgos. El control de la vuelta 1 con clave sintética sí dio hallazgo. Sin `.env` en el repo (solo `.env.example`, sin cambios). Sin valores escritos a mano en líneas agregadas.
- Alcance: 6 archivos, todos de la spec. Ruta `PR`, sin tocar la lista de riesgo salvo lo que la spec marca.
- Propuesta de commit: primera línea de 65 caracteres, tipo `Mejora`; vale como está.

## Revisión del tramo 1 de textos de transporte, vuelta 1 (2027-01-01)
Decisión: **aprobado**, sin bloqueantes. Código y UX aprobaron. Bloqueantes descartados: ninguno.

**Ruta:** `PR`. El tramo toca 4 archivos, más la spec y este. De la lista de riesgo, solo lo que la spec ya marca: cambios visibles en la home.

**Propuesta de commit:** ajustada en la sección del tramo 1 (la marea solo la nombra "About"). Agregar por nombre `shared/city.ts`, `web/src/ui/app.ts`, `docs/NEW_CITY.md` y `tests/city.test.ts`. No entran `ESTADO.md` ni la spec (van en el commit del tramo 2), ni `revisiones/`.

**Antes del commit:** la persona responsable ve el diff del motor. Hecho el 2027-01-01 (commit `6b1adb4`).

**Revisiones manuales pendientes**, también para la descripción del PR: ninguna de este tramo. La prueba en navegador es del tramo 2: bienvenida y "About" en 375, 768 y 1280 px, con "Click" y con "Tap".

**A "Pendientes"** (pasados hoy): las aclaraciones de la guía que piden Código y UX, y una observación de UX sobre "Street cars are simulated.".

## Tramo 2 de textos de transporte: textos de Trelew y cierre de la etapa 1 (2027-01-01, rama `mejora/textos-de-transporte`)
**Estado:** en PR, con las capturas aprobadas por la persona responsable el 2027-01-01 (ver "Revisión del tramo 2 de textos de transporte, vuelta 1").

**Escenarios:** 1, 2 y 7 a 9 de la [spec](specs/2027-01-01-textos-de-transporte.md).

**Archivos (4):**
- `cities/trelew/city.json` (3 agregadas): `text.live`, `text.welcome` y `text.searchHint`, con los textos aprobados.
- `cities/trelew/tests/textos.test.ts` (nuevo).
- La spec (sin cambios en este tramo; entra en el commit) y este archivo.

**Tests agregados:** escenarios 1, 2, 3, 7 y 8. Los del 1, 2 y 8 fallaron antes del cambio porque faltaban los campos. Los del 3 y 7 son guardas que ya se cumplían; el del 7 se comprobó agregando por un momento una carpeta `adapters` y un `transit`, y falló en los dos casos (revertido).

**Mapa:** generado completo con `CITY=trelew npm run bake` desde el recorte de OpenStreetMap, sin fallos de descarga. `.geo/trelew/` y `web/public/` quedan en la copia de trabajo y no se suben.

**Resultados:** tipos bien en las tres ciudades; Trelew con el mapa 327 pasan y 6 se saltan; Boston 66 y 4, Seattle 56 y 2 (con `TILES_DIR` en una carpeta vacía); build de las tres bien. Betterleaks 2.0.3 sobre el diff y los archivos nuevos: sin hallazgos.

**Navegador (escenarios 1, 2, 8 y 9):** Chrome sin tarjeta gráfica (WebGL por software), en 375 y 768 px con pantalla táctil ("Tap") y 1280 px con mouse ("Click"). Textos iguales a los aprobados, completos y sin desplazamiento horizontal; sin errores de página. Capturas fuera del repo.

**Revisiones manuales pendientes**
- La persona responsable mira las capturas antes del commit.
- No se probó en un teléfono real: abrir Trelew, mirar la bienvenida, "About" y el buscador.

**Visto en las capturas, ya anotado en "Pendientes":** el campo del buscador sigue nombrando recorridos y barcos, y en 375 px la línea de estado queda encima de "About".

**Propuesta de commit**
```
Contenido: los textos de Trelew solo prometen aviones, sol y clima

Por qué: "About", la bienvenida y la pista del buscador hablaban de trenes,
colectivos, ferris, recorridos y marea que Trelew no tiene. De paso queda
anotado el cierre de la etapa 1.
Zonas: cities/trelew/city.json, cities/trelew/tests/textos.test.ts, specs/ y
ESTADO.md. No toca el motor.
Cómo se probó: mapa generado; tipos, tests y build con Boston, Seattle y
Trelew; bienvenida, "About" y buscador en 375, 768 y 1280 px.
```

## Checks del tramo 2, vuelta 1 (2027-01-01)
Resultado: **fallo** (1 fallo, 0 avisos). Corridos con los comandos de la sección "Checks" de `CLAUDE.md`, sin `scripts/check.sh` (indicación de la persona responsable). Betterleaks 2.0.3 instalado desde npm fuera del repo. Sin `npm ci`: el diff no toca dependencias.

**Fallos**
- **Rutas de la sesión en lo que se sube:** `ESTADO.md`, línea 116 (párrafo "Navegador"), tiene la ruta de la carpeta de capturas de la sesión. `ESTADO.md` entra en el commit del tramo 2 y el repo es público. Ajuste: dejar solo "capturas fuera del repo", sin la ruta.

**Verificado**
- Typecheck con `CITY=trelew`, `CITY=boston` y `CITY=seattle`: ok.
- Tests con el mapa de Trelew ya generado: 8 archivos, 327 pasan y 6 se saltan. Incluye `cities/trelew/tests/textos.test.ts` (5 tests, escenarios 1, 2, 3, 7 y 8; todos pasan).
- Tests de Boston y Seattle con `TILES_DIR` en una carpeta vacía fuera del repo: Boston 66 pasan y 4 saltados; Seattle 56 pasan y 2 saltados.
- Build con `CITY=boston`, `CITY=seattle` y `CITY=trelew`: ok. El título de `dist/index.html` es "Living Trelew".
- Cobertura: escenario 1, 2, 7 y 8 con tests en `cities/trelew/tests/textos.test.ts`; escenarios 3, 4 y 5 en `tests/city.test.ts` ("Scenario 3: ...", "Scenarios 4 and 5: ..."). Escenario 9 es revisión manual en el navegador y no cuenta como faltante. Escenario 6 lo mide el diff del tramo 1.
- Escenario 6 (diff de `shared/`, `server/`, `web/src/`, `tools/`): 5 líneas agregadas y 2 quitadas, en `shared/city.ts` y `web/src/ui/app.ts`. Ninguna línea agregada nombra Boston, Seattle, Trelew ni Chubut.
- Tests existentes: `tests/city.test.ts` solo tiene líneas agregadas (9). Sin `.skip`, `.only` ni `.todo` en lo agregado.
- Claves: Betterleaks 2.0.3 sobre `git diff main` más los archivos sin seguimiento (spec, `textos.test.ts`): sin hallazgos. Control con un token sintético: sí detecta. Sin `.env` en el diff ni sin ignorar (`.env` está en `.gitignore`). Sin valores escritos a mano en líneas agregadas con nombres `password`, `pass`, `secret` o `token`.
- Sin rutas de la sesión en el código, los tests ni el diff del motor. No se subió el recorte (`.pbf`) ni el mapa (`.geo/`, `web/public/` y `dist/` están ignorados). Sí hay rutas de la sesión en `ESTADO.md` (el fallo de arriba).
- Alcance: 8 archivos, todos del tramo o de la spec. Ruta `PR`: no toca la lista de riesgo, salvo "cambios visibles en la home", que la spec ya marca.
- Propuesta de commit: primera línea "Contenido: los textos de Trelew solo prometen aviones, sol y clima", 66 caracteres, tipo válido.

## Checks del tramo 2, vuelta 2 (2027-01-01)
Resultado: **ok** (0 fallos, 0 avisos). Mismas condiciones que la vuelta 1: comandos de la sección "Checks" de `CLAUDE.md`, sin `scripts/check.sh`; Betterleaks 2.0.3 instalado desde npm fuera del repo; sin `npm ci` (el diff no toca dependencias).

- Ruta de la sesión: corregida. En `ESTADO.md`, la spec, `cities/trelew/tests/textos.test.ts` y el diff (`git diff main` y los archivos sin seguimiento) no queda ninguna ruta de la sesión (carpetas temporales ni del usuario del entorno). Lo que sí queda, como ruta del repo, es `.geo/trelew/osm/region.osm.pbf` en el paso 1 de la spec: es el lugar donde va el recorte, no el recorte.
- Claves: Betterleaks 2.0.3 sobre `git diff main` más los archivos sin seguimiento, con el estado actual: sin hallazgos. Sin `.env` en el diff. Sin valores escritos a mano en líneas agregadas con `password`, `pass`, `secret` o `token`.
- Typecheck con `CITY=trelew`, `CITY=boston` y `CITY=seattle`: ok.
- Tests con el mapa de Trelew ya generado: 8 archivos, 327 pasan y 6 se saltan.
- Tests de Boston y Seattle con `TILES_DIR` en una carpeta vacía fuera del repo: Boston 66 pasan y 4 saltados; Seattle 56 pasan y 2 saltados.
- Build con `CITY=boston`, `CITY=seattle` y `CITY=trelew`: ok. El título de `dist/index.html` es "Living Trelew".
- Escenario 6 (diff de `shared/`, `server/`, `web/src/`, `tools/`): 5 líneas agregadas y 2 quitadas, en `shared/city.ts` y `web/src/ui/app.ts`.
- Alcance: 8 archivos, todos de la spec o del tramo. Ruta `PR`: la única marca de la lista de riesgo es "cambios visibles en la home", que la spec ya marca.
- Propuesta de commit: la primera línea tiene 66 caracteres y tipo válido, como en la vuelta 1.

## Revisión del tramo 2 de textos de transporte, vuelta 1 (2027-01-01)
Decisión: **aprobado**, sin bloqueantes. Código y UX aprobaron. Bloqueantes descartados: ninguno.

**Ruta:** `PR`. El PR entero toca 8 archivos. De la lista de riesgo, solo lo que la spec ya marca: cambios visibles en la home.

**Propuesta de commit:** ajustada en la sección del tramo 2 (lo que cambia es la pista del buscador, no el campo). Agregar por nombre `cities/trelew/city.json`, `cities/trelew/tests/textos.test.ts`, `specs/2027-01-01-textos-de-transporte.md` y `ESTADO.md`. No entra `revisiones/`.

**Antes del commit:** la persona responsable ve las capturas de la bienvenida y de "About".

**Revisiones manuales pendientes**, también para la descripción del PR:
- En un teléfono real: la bienvenida, "About" y el buscador de Trelew.
- Con lector de pantalla: la bienvenida y "About".

**A "Pendientes"** (pasados hoy): la bienvenida cuando no hay aviones, el cierre automático de la tarjeta y el foco al abrir "About" desde ella.

## Etapa 1: terminada (2027-01-01)
Cerrada por decisión de la persona responsable, con el PR #21 (tramo 14) mergeado. El tramo 18 sale de la etapa y queda en "Pendientes" hasta tener las fotos de fachada.

**Spec:** [Etapa 1: que se reconozca Trelew](specs/2026-12-22-trelew-reconocible.md) (aprobada, con los cuatro ajustes del 2026-12-23 y los del tramo 9 del 2026-12-25 y el 2026-12-26, y los del 2026-12-27: el del tramo 11 y el de los tramos 12, 16, 17 y 18; y los tres del tramo 17 del 2026-12-28). Ajuste del tramo 19, aprobado el 2026-12-28, y del tramo 20, aprobado el 2026-12-29

| Tramo | Qué es | Estado |
|---|---|---|
| 1 | Comparar con las imágenes de referencia y sumar árboles | mergeado (PR #3) |
| 2 | Edificios que sobran, canchas y cementerio | mergeado (PR #4) |
| 3 | Líneas y arcos de tres canchas de fútbol, sin terreno que las tape | mergeado (PR #5) |
| 4 | Salón San David con forma propia | mergeado (PR #6) |
| 5 | Capilla Tabernacl y Municipalidad con forma propia | mergeado (PR #7) |
| 6 | Colores de techo en el motor (empieza midiendo; más de 5 líneas, se para) | mergeado (PR #8) |
| 7 | Banco de la Nación con forma propia | mergeado (PR #9) |
| 8 | Glorieta de la Plaza Independencia | mergeado (PR #10) |
| 9 | Museo Municipal de Artes Visuales, Museo Regional, Dirección de Turismo y árboles de su predio | mergeado (PR #11) |
| 15 | Catedral María Auxiliadora: va aquí, después del 9 y antes del 10 (ajuste aprobado el 2026-12-23) | mergeado (PR #12) |
| 10 | Techos turquesas (depende del 6) | mergeado (PR #13) |
| 11 | Barrios con nombre | mergeado |
| 12 | Estadios de Huracán y de Racing: gradas blancas con detalles rojos | mergeado (PR #15) |
| 16 | Centro Astronómico con forma propia: va después del 12 | mergeado (PR #16) |
| 17 | Centro de Encuentro Trelew Laguna y tres colores de pared en el motor: va después del 16 y empieza midiendo | mergeado (PR #17) |
| 19 | Escultura de dinosaurio junto a la laguna Chiquichano y un color óxido en el motor: va antes del 13 | mergeado (PR #18) |
| 13 | Vistas, créditos y aeropuerto | mergeado (PR #19) |
| 20 | Calles, rutas, veredas y senderos sin cortes, en toda la ciudad: va antes del 14 | mergeado (PR #20) |
| 14 | Descripción en inglés, con texto a aprobar al final | mergeado (PR #21) |
| 18 | Materiales de otros edificios conocidos, antes el 12 | fuera de la etapa, en "Pendientes" (espera fotos de fachada) |

**Ajuste del tramo 20, aprobado por la persona responsable el 2026-12-29:** arreglo C, senderos incluidos, tope de peso del 25 % y el escalón de los puentes fuera. Se acepta por toda la ciudad, de cerca y de lejos: las zonas nombradas son ejemplos. El arreglo se construyó ese día (ver "Tramo 20 de la etapa 1"); las tablas de la medición previa están en "Resultados" de la spec. Los autos con volumen salen de la etapa (ver "Pendientes").

**Tramo 13, cerrado y mergeado (PR #19):** las decisiones están en "Decisiones sobre el tramo 13 (2026-12-29)". El tramo 19 se mergeó (PR #18) y sus chequeos manuales salieron bien.

**Tramo 17, cerrado y mergeado (PR #17):** el 2026-12-28 la persona responsable aprobó las capturas del tramo 17 (escenario 32), el diff del motor (escenario 44, 2 líneas) y el commit, sin pedir más cambios.

**Tercer ajuste del tramo 17, aprobado el 2026-12-28:** la persona responsable vio las primeras capturas. No es una vuelta de revisión: los revisores todavía no corrieron. Los cambios del tramo siguen en la rama, sin commit. El detalle está en la spec.
- Techo casi negro en el cuerpo curvo y en el disco del cilindro rosa. Se mide primero: 5 líneas en total en `buildings.ts` (hoy 1) y ningún otro archivo del motor. Si no entra, se para y se avisa.
- Piedra de la base y del muro sur más cálida y marrón, con lo que el motor ya tiene.
- Anillo que se lea crema también en sombra, con los colores que ya hay; si no alcanza, se deja y se anota.
- Aceptados como están: la curva, que se aparta unos 6 m de la cuerda, y el rosa final, `vec3(1.6,.39,.42)`.
- Los checks de la vuelta 1 son anteriores a este ajuste: se corren de nuevo.

**Segundo ajuste del tramo 17, aprobado el 2026-12-28:** la persona responsable vio el diff del motor (1 línea), los tonos y el plano del contorno, y aprobó la línea con tres ajustes. El detalle está en la spec.
- Rosa más claro y hacia el coral, en la misma línea. Vuelve a ver el diff antes del commit.
- Cuerpo curvo pegado al lado este del bloque azul, desde unos 20 m más al norte.
- Se quita la detección `428a8d52…` (27 m²): no hay nada construido ahí.

**Ajuste del tramo 17, aprobado el 2026-12-28:** se suma el anillo bajo color crema al este del cuerpo curvo, estimado a ojo y con colores que el motor ya tiene. Siguen el tope de 5 líneas y los tres tonos nuevos.

**Tramo 16, cerrado:** el 2026-12-28 la persona responsable aprobó las capturas (escenario 32) y el commit, sin pedir cambios.

**A confirmar en las capturas del tramo 12:** el lugar de la franja roja en las gradas sin techo (interpretación nuestra), que la grada del noreste de Racing es blanca, que la grada blanca de Huracán mira a la cancha del estadio y que la otra cancha se vea verde y sin líneas.

**Junto a Racing no hay nada nuevo que quitar:** por coordenadas y superficie, la detección al noroeste de sus gradas es la "cancha del sudeste" que se quitó en el tramo 2. El tramo 12 lo comprueba sobre el mapa.

**Tramo 11, cerrado:** el 2026-12-27 la persona responsable aprobó las capturas, la lista y los contornos del tramo 11, y aceptó el contraste de las etiquetas de barrio de día como incumplimiento conocido.

**Ramas:** el tramo 9 va en `nuevo/museos`; el código de la catedral, en `nuevo/catedral`, después del tramo 9.

**Ubicaciones decididas por la persona responsable (2026-12-23):** Banco, OpenStreetMap 821951845; museos, 823661331 y 187760864; glorieta, en el centro de la plaza, con la posición calculada sobre los senderos de OpenStreetMap (way 823661326 y vecinos). El detalle está en la spec ("Ubicación de los edificios de los tramos 7 a 9").

**Capturas:** los tramos 2 a 10, 12 y 15 a 17 no se commitean hasta que la persona responsable apruebe capturas propias del resultado. No se suben al repo. Las de los tramos 2 a 8 están aprobadas. Las del 9 se aprobaron el 2026-12-26 (tercera tanda).

**Tramo 2, decisiones de la persona responsable:** el 2026-12-22 no aprobó cerrarlo sin código, y se rehízo con el alcance nuevo. El 2026-12-23 aprobó las capturas y confirmó que la construcción de 40 m² en la esquina de la cancha noroeste existe: se queda. **Corregido el mismo día, con las capturas del tramo 3: no existe y se quita.**

**Medido para el tramo 2 (2026-12-22, Overture 2026-12-16.0):** el detalle, con identificadores, está en la spec ("Zona del cementerio").
- Las dos canchas junto a Victoriano Ayuso se dibujan como edificios (detecciones de Google de 2.031 y 2.245 m²) y no están en OpenStreetMap. Entre las dos hay otra detección de 513 m². La persona responsable confirmó que son canchas al aire libre y que entre ellas no hay nada: los tres edificios se quitan.
- Sobre una cancha del sudeste, que sí está en OpenStreetMap, hay un edificio de 4.276 m². También confirmó que es al aire libre: se quita.
- Edificios con la mitad o más dentro del polígono: 71 en el Cementerio Municipal (78 en todos los cementerios), 15 en canchas y 48 en pistas, casi todos en el hipódromo. Muchos pueden ser reales: no se quita nada por regla automática, solo lo que confirme la persona responsable.
- Sin revisar: 43 edificios de 1.500 m² o más que no vienen de OpenStreetMap (medidos antes de quitar los de las canchas). No se quita ninguno más en esta etapa sin confirmación.

**Numeración:** la tabla y "Pendientes" usan la actual. En las secciones del tramo 1 de la etapa 1, el "tramo 5" (vistas, créditos y aeropuerto) es ahora el 13. Las secciones de la spec anterior tienen su propia numeración. El 15 (catedral) se hace entre el 9 y el 10: lleva ese número para no renumerar los demás. Por lo mismo, el 16 y el 17 van entre el 12 y el 13. El 12 anterior (materiales) es ahora el 18.

**Vuelta de checks:** 2 (tramo 15; la 1 pasó y la revisión lo devolvió al Builder). El tramo 9 cerró en la 3.

**Vuelta de revisión:** 1 (tramo 14; cerró en la 1). El tramo 13 cerró en la 2. El tramo 19 cerró en la 2. El tramo 17 cerró en la 3. El tramo 16 cerró en la 2. El tramo 12 cerró en la 3. El tramo 11 cerró en la 2. El tramo 10 cerró en la 3. El tramo 15 cerró en la 2, el tramo 9 cerró en la 3, el tramo 8 cerró en la 3, el tramo 7 cerró en la 2, el tramo 6 cerró en la 2, el tramo 5 cerró en la 3, el tramo 4 cerró en la 2 y el tramo 3 cerró en la 4, con una corrección extra autorizada por la persona responsable.

**Imágenes de referencia:** solo para comparar. No se suben ni se deriva de ellas ninguna geometría (sección 2 de la spec).

**Ruta:** `PR`

## Tramo 14 de la etapa 1: descripción en inglés (2026-12-31, rama `contenido/descripcion-trelew`)
**Estado:** mergeado (PR #21).

**Texto elegido y aprobado por la persona responsable el 2026-12-31**
> Trelew is a city in Argentine Patagonia, in Chubut, with Welsh roots and a dinosaur sculpture by the lake. Here it is in miniature, for you to explore.

**Escenarios:** 19 (tres tests) y 20 (la rama ya estaba en su lista).

**Archivos (3):** `cities/trelew/city.json` (solo `description`), `cities/trelew/tests/reconocible.test.ts` y `ESTADO.md`. El motor no cambia.

**Cómo se lee en "About":** el motor agrega detrás de la descripción "The trains, buses, ferries and planes are real and moving where they were last reported, a few seconds behind. The sun, tide and weather follow the real ones." Nombra trenes, colectivos y ferris: está en `web/src/ui/app.ts`, fuera de esta etapa (spec, "No incluye").

**Comprobado:** typecheck y build ok en las tres ciudades; `dist/index.html` de Trelew lleva el texto en "description", "og:description", "twitter:description" y los datos para buscadores. Tests: trelew sin mapa (`TILES_DIR` vacío) 262 pasan y 64 saltados; boston 64 pasan y 4 saltados; seattle 54 pasan y 2 saltados. No hay linter. Sin `scripts/check.sh`.

**Aviso de tests (resuelto en la repetición de checks, 2026-12-31):** la causa de los 48 fallos era que faltaban los datos intermedios del bake en `.geo/trelew`. Con el mapa y esos datos, `CITY=trelew npm test` da 322 pasan, 4 saltados y 0 fallos. Para la próxima: el zip del tramo 20 no alcanza, hace falta generar el mapa desde el recorte de OpenStreetMap.

**Propuesta de commit**
```
Contenido: descripción propia de Trelew en inglés

Por qué: la descripción genérica no decía qué es Trelew. Se usa en buscadores, al compartir el enlace y en "About".
Zonas: description en cities/trelew/city.json, tests y ESTADO.md. El motor no cambia.
Cómo se probó: typecheck, tests (trelew sin mapa) y build de las tres ciudades; etiquetas revisadas en dist/index.html; "About" abierto en 1280, 768 y 375 px.
```

## Checks del tramo 14 de la etapa 1, vuelta 1 (2026-12-31)
Resultado: **ok**. Fallos: 0. Avisos: 3. Corridos con los comandos de la sección "Checks" de `CLAUDE.md`, sin `scripts/check.sh` (autorizado por la persona responsable). Betterleaks 2.0.3, instalado fuera del repo. Sin `npm ci`: el diff no toca dependencias.

- Typecheck (`CITY=trelew`, `CITY=boston` y `CITY=seattle`): ok.
- Tests sin mapa (`TILES_DIR` apuntando a una carpeta vacía fuera del repo, como en el CI, que no tiene mapa): trelew 262 pasan y 64 saltados; boston 64 pasan y 4 saltados; seattle 54 pasan y 2 saltados.
- Build: ok con `CITY=trelew`, `CITY=boston` y `CITY=seattle`. En el `dist/index.html` de Trelew, el título es "Living Trelew", no quedan `%CITY_` y las etiquetas description, og:description y twitter:description llevan el texto aprobado.
- Claves: Betterleaks sobre el diff contra `main`: sin hallazgos. Se verificó que el escáner detecta una clave de prueba sintética. No hay `.env` en el repo más que `.env.example`, que no cambia. Sin valores escritos a mano en líneas agregadas con nombres `password`, `pass`, `secret` o `token`.
- Alcance: 3 archivos (`cities/trelew/city.json`, `cities/trelew/tests/reconocible.test.ts`, `ESTADO.md`). Ningún archivo del motor ni de otra ciudad. Sin variables de entorno nuevas. Ruta `PR`: el diff tiene 3 archivos y no toca nada de la lista de riesgo.
- Tests existentes: `cities/trelew/tests/reconocible.test.ts` ya estaba en `main`; solo tiene líneas agregadas (27), ninguna quitada. Ningún test nuevo salta ni aísla tests.
- Cobertura: escenario 19 con tres tests bajo "Escenario 19: descripción propia" (texto aprobado, etiquetas, y sin otras ciudades del repo ni trenes, colectivos o ferris). Escenario 20: la rama ya estaba en su lista, así que el test de alcance corre en esta rama.

**Avisos**
- **Tests con el mapa puesto (resuelto en la repetición, 2026-12-31):** en la vuelta 1, sin los datos intermedios de `.geo/trelew`, fallaban 48 tests de "en el mapa generado", los mismos 48 que en `main` sin cambios (lista comparada test por test). Las causas eran archivos que faltaban (parquet de edificios, PBF de OpenStreetMap, `layers.pkl` y `canopy/*.json`), no el código del tramo. Con el mapa y sus datos intermedios presentes, `CITY=trelew npm test` da 322 pasan, 4 saltados y 0 fallos (exit 0). Los 4 saltados son los escenarios 29, 44, 49 y 55, sobre diffs del motor. El CI no tiene mapa y no los corre.
- **Repetición (2026-12-31, sin cambios en el código):** typecheck ok con `CITY=trelew`; Betterleaks 2.0.3 sobre el diff final contra `main`, por entrada estándar, sin hallazgos (el control de entrada estándar detecta una clave sintética).
- **Conteo con el mapa puesto (vuelta 1, sin datos intermedios):** en la rama, 270 pasan, 48 fallan y 8 saltados (326 tests); en `main`, 265 pasan, 48 fallan y 10 saltados (323). La diferencia son los 3 tests nuevos y 2 del alcance del escenario 20, que solo corren en las ramas listadas.
- **Captura pendiente:** falta mostrar a la persona responsable "About" en computadora y en ancho de teléfono, antes del commit. Lo pidió ella. Detrás de la descripción, el motor agrega la frase sobre trenes, colectivos y ferris (`web/src/ui/app.ts`, fuera de esta etapa).

**Propuesta de commit:** revisada, vale como está (51 caracteres en la primera línea, tipo `Contenido`).

## Revisión del tramo 14 de la etapa 1, vuelta 1 (2026-12-31)
Decisión: **aprobado**, sin bloqueantes. Código, Seguridad, UX y UI aprobaron. Bloqueantes descartados: ninguno.

**Ruta:** `PR`, 3 archivos, ninguno del motor. De la lista de riesgo toca solo lo que la spec ya marca: un cambio visible en la home.

**Propuesta de commit:** en la sección "Tramo 14 de la etapa 1". Se sumó a "Cómo se probó" que "About" se abrió en tres anchos. Agregar los 3 archivos por nombre: `revisiones/` no entra.

**Prueba en navegador** (posterior al informe de UX, con el mapa generado y dibujo por software): en 1280, 768 y 375 px, el texto de "About" sale completo y sin desplazamiento horizontal, y Escape cierra el panel. En consola, solo 404 y el aviso del motor por falta de tarjeta gráfica, causado por el entorno.

**A ver por la persona responsable antes del commit:** las capturas de "About" en computadora y en ancho de teléfono. Detrás del texto aprobado, el motor afirma que hay trenes, colectivos y ferris reales en movimiento, y en Trelew no hay ninguno cargado. La descripción cumple el escenario 19; la frase del motor queda fuera de esta etapa y ya está en "Pendientes".

**Revisiones manuales pendientes**, también para la descripción del PR
- "About" con el texto al 200 %.
- Abrir "About" solo con teclado (botón y tecla ?), con el foco visible.
- "About" en un navegador con tarjeta gráfica.

**A "Pendientes"** (pasados hoy): una sugerencia de Código y una observación de UI.

## Tramo 20 de la etapa 1: calles sin cortes (2026-12-29, rama `arreglo/calles-sin-cortes`)
**Estado:** mergeado (PR #20). Capturas aprobadas el 2026-12-30.

**Escenarios:** 5, 20 y 51 a 55 con tests. El 32 (capturas) es de revisión manual.

**Hecho:** paso nuevo `cities/trelew/bake/paving.py`, después de `roofs.py`. Apoya el pavimento 9 cm sobre el suelo (25 cm de lejos), corta solo lo que sigue tapado o flota más de 0,3 m (1 m de lejos) y cada tile dibuja lo que el pavimento de sus vecinos mete en él, hasta 1 m del borde. Sin cambios en el motor.

**Más allá de lo simulado en la spec**
- Un triángulo entero que toca a uno cortado recibe sus puntos del borde. Sin esto se veían líneas punteadas de suelo sobre el asfalto.
- Del pavimento de un vecino no se repite lo que el propio del mismo material ya tapa, para no pasar el tope de peso.
- Las calles peatonales (material de plaza, con ancho) también se apoyan.

**Archivos (5):** `cities/trelew/bake/paving.py` (nuevo), `cities/trelew/bake.sh`, `cities/trelew/tests/reconocible.test.ts`, la spec y `ESTADO.md`.

**Tests agregados:** escenarios 51 (altura, rendijas, orden en `bake.sh` y mapa entero), 52, 53 y 54.

**Medido sobre el mapa generado (escenario 51)**

| | Pavimento sobre el suelo | Debajo del suelo |
|---|---|---|
| De cerca, todos sus puntos | entre 0 y 0,30 m | nada |
| De lejos, todos sus puntos | entre 0 y 1,00 m | nada |

- Con puntos cada 2 m (11,57 millones de m²) y cada 0,5 m en las cuatro zonas: 0 % tapado. Antes: 49,4 % debajo y 22,5 % por más de 6 cm.
- Uniones entre tiles (52): puntos cada 25 cm en todos los bordes. Los 2.023 que difieren están a 7 cm o menos de un borde de calle. Antes había 42.088 m² disputados; ahora, 664 m² según la medición por muestreo.
- Solo cambia el pavimento (53): suelo, lo que no es pavimento, `height`, `shapes`, `places` y los tiles `b`, `m` y `t`, iguales al mapa de antes. Contorno del pavimento: 0 m² perdidos o sumados con 0,1 m de tolerancia. `shore` cambia solo la cabecera de gzip y 4 tiles `l` difieren, como al repetir el bake. Dos bakes seguidos dan los mismos tiles `g` y `f`.

**Peso (escenario 54)**

| | Antes | Después |
|---|---|---|
| Tiles comprimidos (bytes) | 7.621.229 | 9.419.675 (+23,6 %; tope 9.526.536) |
| Carpeta del mapa completa (bytes) | 7.934.426 | 9.732.892 |
| Tiles `g` comprimidos | 3.372.655 | 5.126.818 |
| Tiles `f` comprimidos | 267.837 | 312.126 |
| Triángulos de los tiles de cerca | 1.058.936 | 1.276.691 |
| Memoria de los tiles de cerca (bytes) | 28.593.720 | 29.712.594 |

- Sube más que el 18 % simulado y queda a 107 KB del tope.
- El bake tarda unos 2 min 40 s (antes, menos de 2).

**Capturas** (fuera del repo): los 11 encuadres de la spec, antes y después. Como las primeras salieron con distinto clima (datos en vivo), hay un segundo juego sin datos en vivo, con el mismo cielo en las dos.
- Teatro Español, Salón San David, canchas, rotonda, Ruta 3, barrios y vista de lejos: sin bordes mordidos ni pedazos que falten; no se ve suelo entre triángulos.
- Puente Hendre: sin cambios, el tablero no se toca. Su escalón queda como estaba.
- Las manchas punteadas sobre algunos autos ya estaban antes: son del motor.

**Posibles rendijas:** al redondear a 6 cm puede quedar una de unos milímetros entre dos triángulos, o de pocos centímetros en lados de menos de 1 m. No se ven en las capturas.

**Revisión manual pendiente** (escenario 32)
- Recorrer la ciudad de cerca y girando la cámara, en un equipo con tarjeta gráfica y en un teléfono real: las capturas son una muestra y se hicieron con dibujo por software, sin versión de 375 px.
- Que el mapa no se sienta más lento en el teléfono.

**Comprobado:** typecheck ok; trelew 316 pasan y 5 saltados, boston 64 (4 saltados) y seattle 54 (2 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Sin `scripts/check.sh`.

**Propuesta de commit**
```
Arreglo: calles, veredas y senderos sin cortes en toda la ciudad

Por qué: el terreno tapaba parte del pavimento y las calles se veían mordidas. Ahora se apoya en el suelo real.
Zonas: paso nuevo cities/trelew/bake/paving.py, bake.sh y tests. El motor no cambia. El mapa pasa de 7,6 a 9,4 MB de tiles.
Cómo se probó: typecheck, tests y build de las tres ciudades; medición en toda la ciudad y capturas antes y después. Falta un teléfono real.
```

## Revisión del tramo 20 de la etapa 1, vuelta 1 (2026-12-29)
Decisión: **aprobado**, sin bloqueantes. Código y UI aprobaron. Bloqueantes descartados: ninguno.

**Resuelto en la revisión:** se quitó de los checks de la vuelta 1 la ruta local que avisaron los checks y Código. No queda otra en el diff.

**Ruta:** `PR`, 5 archivos, ninguno del motor.

**Propuesta de commit:** revisada, vale como está (en la sección "Tramo 20 de la etapa 1"). Agregar los 5 archivos por nombre: `revisiones/` no entra.

**Revisiones manuales pendientes**, también para la descripción del PR
- Escenario 32: que la persona responsable apruebe las capturas de antes y después.
- Recorrer la ciudad de cerca y girando la cámara, en un equipo con tarjeta gráfica y en un teléfono real (375 px), y que el mapa no se sienta más lento.
- Escenario 51, rendijas: el máximo de 0,22 m entre triángulos que se tocan se comprobó en tiles inventados, no en el mapa generado. En el mapa sí se midió que todo el pavimento queda entre 0 y 0,30 m sobre el suelo, así que ese desnivel no puede pasar de 0,30 m. En las capturas no se ven rendijas.

**A "Pendientes"** (pasados hoy): cuatro sugerencias de Código y una observación de UI.

## Correcciones del tramo 20 de la etapa 1, para la vuelta 2 de checks (2026-12-29)
- Escenario 55 con dos tests: el tablero de un puente queda igual y el hueco entre dos calles sigue abierto; el motor no cambia.
- La rama `arreglo/calles-sin-cortes` entra en la lista del escenario 20, que ya no se salta.
- Sin cambios en la receta ni en el mapa. Solo `cities/trelew/tests/reconocible.test.ts` y `ESTADO.md`.
- Verificado: typecheck ok; trelew 320 pasan y 3 saltados, boston 64 (4 saltados) y seattle 54 (2 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. La propuesta de commit no cambia.

## Checks del tramo 20 de la etapa 1, vuelta 2 (2026-12-29)
Resultado: **ok**. Fallos: 0. Avisos: 3. Corridos con los comandos de la sección "Checks" de `CLAUDE.md`, sin `scripts/check.sh` (autorizado por la persona responsable). Betterleaks 2.0.3, instalado fuera del repo. Sin `npm ci`: el diff no toca dependencias.

- Typecheck (`CITY=trelew`, `CITY=boston` y `CITY=seattle`): ok.
- Tests: trelew 320 pasan y 3 saltados (escenarios 29, 44 y 49, que solo corren en su rama); boston 64 pasan y 4 saltados; seattle 54 pasan y 2 saltados (los dos últimos con `TILES_DIR` apuntando a una carpeta vacía fuera del repo). Los de medición del escenario 51 corrieron, porque el mapa y el entorno Python están presentes.
- Build: ok con `CITY=trelew`, `CITY=boston` y `CITY=seattle`.
- Claves: Betterleaks sobre el diff contra `main` más `paving.py`: sin hallazgos. Se verificó que el escáner detecta una clave de prueba. No hay `.env` en el diff ni en la carpeta del repo. Sin valores escritos a mano en líneas agregadas con nombres `password`, `pass`, `secret` o `token`.
- Alcance: 5 archivos (`cities/trelew/bake.sh`, `cities/trelew/bake/paving.py`, `cities/trelew/tests/reconocible.test.ts`, la spec y `ESTADO.md`). Ningún archivo del motor ni de otra ciudad. Sin variables de entorno nuevas. Ruta `PR`, como marca la spec.
- Tests existentes: `cities/trelew/tests/reconocible.test.ts` ya estaba en `main`: 280 líneas agregadas y 1 quitada. La quitada es la lista `branches` del escenario 20, que ahora incluye `arreglo/calles-sin-cortes`; la spec no lo detalla. Ningún test nuevo salta ni aísla tests, salvo los `skipIf` que dependen del mapa o del entorno Python.
- Cobertura: escenarios 5, 20 y 51 a 55 con test por nombre. El 55 tiene un solo test, con sus dos afirmaciones (puente y hueco), dentro de su bloque "Escenario 55". El 32 es de revisión manual.
- Revisores de la spec: Código y UI.

**Avisos**
- `ESTADO.md`, sección "Checks del tramo 20 de la etapa 1, vuelta 1", línea "Resultado": tiene una ruta local del entorno de trabajo. El repo es público y el diff no debe llevar información privada: conviene quitarla, como se hizo en el tramo 13. Quitada en la revisión, vuelta 1.
- La tabla decía "checks fallidos, vuelve al Builder" para el tramo 20; ya se actualizó.
- La propuesta de commit no cambia y su primera línea tiene 64 caracteres (tipo `Arreglo`).

## Checks del tramo 20 de la etapa 1, vuelta 1 (2026-12-29)
Resultado: **fallo** (1 fallo, 1 aviso). Corridos con los comandos de la sección "Checks" de `CLAUDE.md`, sin `scripts/check.sh` (autorizado por la persona responsable). Betterleaks 2.0.3, instalado fuera del repo. Sin `npm ci`: el diff no toca dependencias.

**Fallos**
- **Cobertura.** El escenario 55 de la spec no tiene test con su nombre en el título (`grep "Escenario 55"` no encuentra nada en `cities/trelew/tests/reconocible.test.ts`). No está anotado como revisión manual; ESTADO solo dice que "no hizo falta aplicarlo". Opciones para el Builder: agregar un test con su nombre, o anotarlo en la spec como revisión manual si la persona responsable lo decide.

**Avisos**
- El test de alcance del escenario 20 (`cities/trelew/tests/reconocible.test.ts`, describe "Escenario 20", línea 2892) se saltó en esta rama: la lista `branches` no incluye `arreglo/calles-sin-cortes`. El alcance se verificó a mano: los cinco archivos están en `cities/trelew/`, `specs/` o `ESTADO.md`, y no hay `.env`, mapas, descargas, imágenes ni claves. Conviene agregar la rama a esa lista.
- La propuesta de commit de este tramo se revisó y vale como está (64 caracteres, tipo `Arreglo`). Los revisores de Código y UI corren con la vuelta 2 si el Builder cambia algo.

**Verificado**
- Typecheck (npm y `CITY=trelew`, `CITY=boston`): ok.
- Tests: trelew 316 pasan y 5 saltados (sin `TILES_DIR`; los saltados son los del escenario 20 y los de otras ciudades, ya descritos); boston 64 pasan y 4 saltados; seattle 54 pasan y 2 saltados (los dos con `TILES_DIR` vacío). Con `.geo/venv-world` presente, corren los tests de medición del escenario 51.
- Build: ok con `CITY=trelew`, `CITY=boston` y `CITY=seattle`.
- Claves: Betterleaks 2.0.3 sobre el diff contra `main` más el archivo nuevo: sin hallazgos. No hay `.env` en el diff; `.env.example` no cambia. Sin valores escritos a mano en líneas agregadas con nombres `password`, `pass`, `secret` o `token`.
- Alcance: 5 archivos (`cities/trelew/bake.sh`, `cities/trelew/bake/paving.py`, `cities/trelew/tests/reconocible.test.ts`, la spec y `ESTADO.md`). Ningún archivo del motor. Ninguna variable de entorno nueva. Ruta `PR`, como marca la spec.
- Tests existentes: `cities/trelew/tests/reconocible.test.ts` ya estaba en `main`; solo tiene líneas agregadas (246), ninguna quitada, y ningún test nuevo salta ni aísla tests.
- Cobertura: escenarios 5, 20 y 51 a 54 con tests por nombre. El 32 es de revisión manual. El 55, ver fallo.

## Decisiones sobre el tramo 13 (2026-12-29)
De la persona responsable. Cierran lo que las secciones siguientes dan por abierto, salvo adsb.fi.
- Aprobó las 13 capturas y los textos en inglés.
- Los nombres de los botones quedan como estaban aprobados. Las diferencias, incluida la errata "Eugidio", vienen de OpenStreetMap.
- Aceptó el contraste de "by The Peach Studio" como incumplimiento conocido.
- La vista del Cementerio Municipal se queda. Su mejora puede ir en otro tramo.
- Sigue abierta la duda sobre adsb.fi.

## Revisión del tramo 13 de la etapa 1, vuelta 2 (2026-12-29)
Decisión: **aprobado**, sin bloqueantes. Código y Seguridad confirmaron resueltos los cuatro de la vuelta 1. UX y UI valen de la vuelta 1: según el Builder y Código, después solo cambiaron los dos textos pedidos. Bloqueantes descartados en las dos vueltas: ninguno.

**Ruta:** `PR`, 4 archivos.

**Propuesta de commit:** en la sección "Tramo 13 de la etapa 1". Se ajustó "Cómo se probó", como avisaron los checks: las vistas solo se miraron en 1280 px. Agregar los 4 archivos por nombre: `revisiones/` y `shots/` no entran.

**A decidir por la persona responsable antes del commit:** la lista de la vuelta 1, más abajo, sigue abierta entera. Si se queda la vista del Cementerio Municipal, el Builder quita "(pendiente a confirmar)" del comentario de `cities/trelew/tests/reconocible.test.ts:4571`; si no, saca la vista y su entrada en `PLACES`. En los dos casos se repiten los checks.

**Revisiones manuales pendientes:** las de la vuelta 1, más abajo, y el panel "All sources". Van también en la descripción del PR.

## Correcciones del tramo 13 de la etapa 1, vuelta 2 (2026-12-29)
Hechos los siete puntos de la revisión de la vuelta 1. Sin cambios en vistas, datos, registro, receta ni motor.
1. El test de grafía busca `neighbourhood` sin exclusión.
2. La frase de contorno y nombre queda atada al Centro Astronómico.
3. El test se llama "la ficha habla de modelos simplificados sin dar ejemplos".
4 y 5. En los checks de la vuelta 1: "la persona responsable" y sin la ruta local.
6. "Each of these outlines comes from OpenStreetMap". Además del test citado, se actualizó la expectativa del escenario del tramo 4 ('"About" lo dice en inglés'), que exigía la frase anterior ("outline comes from"): ahora pide la nueva completa.
7. "when you select it".

La lista de textos con traducción quedó al día, con las dos URL de licencia que faltaban.

**Verificación:** typecheck ok; trelew 311 pasan y 3 saltados, boston 64 (4 saltados) y seattle 54 (2 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres; Betterleaks 2.0.3 sobre el diff contra `main`, sin hallazgos. No hay linter. Sin `scripts/check.sh`. Mapa sin regenerar. Mismos 4 archivos; la propuesta de commit no cambia.

## Revisión del tramo 13 de la etapa 1, vuelta 1 (2026-12-29)
Decisión: **vuelve al Builder**. Cuatro bloqueantes, tres de Código y uno de Seguridad, los cuatro comprobados. UX y UI aprobaron. Ninguno descartado.

**A corregir**
1. **Bloqueante** (Código). `cities/trelew/tests/reconocible.test.ts:4656`: `neighbourhood[^.s]` deja pasar "neighbourhoods" y "neighbourhood.", así que no prueba que quede una sola grafía. Buscar `neighbourhood` sin exclusión: el id del registro no entra en `shown`.
2. **Bloqueante** (Código). `cities/trelew/tests/reconocible.test.ts:3752`: `/Its outline and name come from OpenStreetMap/` la puede cumplir cualquier otro párrafo o modelo. Atarla al Centro Astronómico, como se hizo con el Centro de Encuentro (`:4112`).
3. **Bloqueante** (Código). `cities/trelew/tests/reconocible.test.ts:1442`: el nombre del test ("pone a los tres como ejemplo") dice lo contrario de lo que comprueba. Que diga que la ficha habla de modelos simplificados sin dar ejemplos.
4. **Bloqueante** (Seguridad). `ESTADO.md`, sección "Checks del tramo 13 de la etapa 1, vuelta 1", línea "Resultado": nombra a la persona responsable por su nombre de pila, que no figura en `main` ni en el historial. Poner "la persona responsable" y buscar que no quede en ningún otro archivo del tramo.
5. Sugerencia (Seguridad). `ESTADO.md`, misma sección, línea "Revisores": quitar la ruta local del archivo de textos.
6. Sugerencia (Código). `cities/trelew/city.json:101`: "Each outline" quedó como párrafo aparte y se lee como regla de todo el mapa. Usar "Each of these outlines comes from OpenStreetMap" y ajustar el test (`:4638` y `:4640`).
7. Sugerencia (UX). `cities/trelew/city.json:107`: "when you click it" por "when you select it", que vale también para el teléfono.

Los cambios de texto 6 y 7 van también a la lista de textos con traducción que ve la persona responsable. Ningún otro cambio de textos, vistas ni datos.

**Revisores de la vuelta 2:** Código y Seguridad. UX y UI valen de la vuelta 1, mientras solo cambien esos dos textos.

**Ruta:** `PR`, 4 archivos.

**Propuesta de commit:** revisada, vale como está (en la sección "Tramo 13 de la etapa 1"). Agregar los 4 archivos por nombre: `revisiones/` no entra.

**A decidir por la persona responsable antes del commit**
- Contraste de "by The Peach Studio" bajo el título: medido por UI en 1,9:1 a 6,0:1 según la vista, por debajo de 4,5:1 (AA) en 12 de las 13. El estilo es del motor, que este tramo no toca, y la spec pide el crédito. Aceptarlo como incumplimiento conocido, o abrir una spec para el motor.
- Vista del Cementerio Municipal, que no estaba en la lista aprobada: dejarla o sacarla. Si se queda, actualizar el comentario "(pendiente a confirmar)" del test.
- Si reconoce el Teatro Español y el Museo Paleontológico en sus capturas (escenario 14): no tienen forma propia ni etiqueta. Si no, probar otra vista o esperar al tramo 18.
- Los nombres que no coinciden con OpenStreetMap y los textos en inglés, ya anotados en la sección del tramo.
- Antes de publicar el sitio: adsb.fi es solo para uso personal y no comercial, según `CLAUDE.md`. Confirmar que sigue siendo compatible con mostrar el crédito de una agencia (Seguridad).

**Revisiones manuales pendientes**, también para la descripción del PR
- Las 13 vistas en un teléfono real en vertical y en 768 px. Según el cálculo de UX, Laguna Chiquichano, Cementerio Municipal y Shopping quedarían cortados, y Aeropuerto y la plaza, al límite.
- En 375 px, qué se ve después de tocar un lugar, con el panel todavía abierto.
- "Places", "About" y "All sources" solo con teclado, con foco visible, y texto al 200 %.
- Modo ambiente (M) con las vistas nuevas, y consola sin errores nuevos al saltar entre lugares lejanos.
- Bloqueantes descartados: ninguno.

**A "Pendientes" cuando se apruebe** (pasados el 2026-12-29)
- Motor (UI): contraste de la línea de crédito, si se acepta como incumplimiento conocido.
- Motor (UX): al elegir un lugar en móvil, el panel "Places" queda abierto y tapa el mapa (`web/src/ui/app.ts:214`); al cerrarlo, el foco no vuelve a su botón (`:174`). Sumarlo a la línea parecida del tramo 11.
- UX: las URL de licencia que siguen como texto suelto en "About", si la atribución alcanza sin ellas.

## Tramo 13 de la etapa 1: vistas, créditos y aeropuerto (2026-12-29, rama `contenido/vistas-y-creditos`)
**Estado:** en PR. **Vuelta de revisión:** 2 (tramo 13). Lo corregido está en "Correcciones del tramo 13 de la etapa 1, vuelta 2".

**Escenarios:** 13, 16, 17 y 20 con tests. El 14 es de revisión manual. El 15 no se aplicó: todos los lugares se ubicaron en OpenStreetMap. El 18 no se aplicó: el geoide se calculó con otra fuente.

**Hecho**
- 13 vistas en "Places": los 10 lugares aprobados, la escultura (220 m, de perfil), "Whole city" y el Cementerio Municipal. Se quita "Centre", que se confundía con el barrio Centro.
- Créditos (`by`, `text.credits`, `text.form`) y pendientes de textos marcados para el tramo 13.
- `airport.geoidM` = 13. EGM96 con `egm96-universal` 1.2.1, instalado fuera del repo (geographiclib responde 403). El mismo método da -28 en Boston (-28,47) y -22 en Seattle (-22,18). En SAVT, 13,24.
- "Documentation" de la escultura y de los techos apunta a `bake/models.json` y `bake/roofs.json` en `main`.

**Archivos (4):** `cities/trelew/city.json`, `cities/trelew/registry/map.json`, `cities/trelew/tests/reconocible.test.ts` y `ESTADO.md`. Sin cambios en el motor ni en la receta: no hace falta generar el mapa.

**Tests agregados:** escenarios 13, 16 y 17, la vista de la escultura y los pendientes de textos.

**Tests existentes que cambian porque cambia el texto pedido en "Pendientes"** (para el revisor de Código): la ficha ya no da ejemplos; "Banco Nación" en "About"; escalera de la glorieta como conocimiento local; "roof slopes on all four sides" en lugar de "hipped"; "Its outline / Its name" en el Centro Astronómico y el Centro de Encuentro; la frase sobre las detecciones; "neighborhood".

**No se hizo tal como estaba escrito:** el pendiente pedía nombrar cementerios entre los lugares donde el motor esparce árboles. En el mapa de Trelew no los esparce (la receta cambia su suelo desde el tramo 2), así que el texto nombra parques, bosques y la cancha de golf.

**A confirmar por la persona responsable** (opción provisional puesta)
- Nombres que no coinciden con OpenStreetMap: "Capilla Moria" (figura "Capilla Moriah"), "Shopping Portal Trelew" ("Portal Trelew"), "Museo Paleontológico Egidio Feruglio" ("Museo Paleontologico Eugidio Feruglio") y "Laguna Chiquichano" ("Laguna Cacique Chiquichano"). Las vistas usan el nombre aprobado; las etiquetas del mapa, el de OpenStreetMap.
- La vista del Cementerio Municipal, que no estaba en la lista aprobada.
- La ficha sin ejemplos de modelos.
- Textos en inglés y capturas (`shots/t13-*.png`, sin seguimiento).

**Revisión manual pendiente** (escenario 14)
- Reconocer cada lugar en su captura y en el panel "Places". Teatro Español, Capilla Moria, Museo Paleontológico y Shopping no tienen forma propia (tramo 18).
- Se miraron en el navegador, con dibujo por software: las 13 vistas en 1280 px, y "Places" y "About" en 375, 768 y 1280 px, sin desplazamiento horizontal. Los 404 de la consola son capas opcionales que Trelew no tiene.
- Falta: vistas en un teléfono real, texto al 200 %, teclado y el panel "All sources".

**Comprobado:** typecheck ok; trelew 311 pasan y 3 saltados, boston 64 (4 saltados) y seattle 54 (2 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Sin `scripts/check.sh`.

**Propuesta de commit**
```
Contenido: vistas de lugares, créditos y altura del aeropuerto

Por qué: para recorrer los lugares conocidos de Trelew, decir de dónde sale cada dato y dibujar los aviones a la altura correcta.
Zonas: cities/trelew/city.json (vistas, créditos, textos y geoide), registro de fuentes y tests.
Cómo se probó: typecheck, tests y build de las tres ciudades; las 13 vistas, miradas en el navegador en 1280 px. Falta un teléfono real.
```

## Repetición de checks del tramo 13 de la etapa 1 (2026-12-29, rama `contenido/vistas-y-creditos`)
Resultado: **ok**. Fallos: 0. Avisos: 1. Hecha después del cierre del Approver, por el retoque de un comentario de test y de esta sección. Sin revisores: el estado sigue en "aprobado, esperando a la persona responsable".
- Typecheck (`CITY=trelew` y `CITY=boston`): ok.
- Tests: trelew 311 pasan y 3 saltados; boston 64 pasan y 4 saltados, seattle 54 pasan y 2 saltados (los dos últimos con `TILES_DIR` vacío).
- Build: ok con `CITY=trelew`, `CITY=boston` y `CITY=seattle`.
- Claves: Betterleaks 2.0.3 sobre el diff contra `main` (4 archivos): sin hallazgos. Se verificó que detecta una clave de prueba. No hay `.env` en el diff.
- Alcance: mismos 4 archivos; `web/public/city` sin cambios.
- Aviso: `cities/trelew/tests/reconocible.test.ts` ya estaba en `main` (116 líneas agregadas y 12 quitadas). Lo decide el revisor de Código.

## Checks del tramo 13 de la etapa 1, vuelta 2 (2026-12-29)
Resultado: **ok**. Fallos: 0. Avisos: 4. Corridos con los comandos de la sección "Checks" de `CLAUDE.md`, sin `scripts/check.sh`. Betterleaks 2.0.3 corrido desde fuera del repo. Sin `npm ci`: el diff no toca dependencias.

- Typecheck (`CITY=trelew` y `CITY=boston`): ok.
- Tests: trelew 311 pasan y 3 saltados (sin `TILES_DIR`); boston 64 pasan y 4 saltados, seattle 54 pasan y 2 saltados (los dos con `TILES_DIR` apuntando a una carpeta vacía fuera del repo).
- Build: ok con `CITY=trelew`, `CITY=boston` y `CITY=seattle`. Con `CITY=trelew`, el `<title>` de `dist/index.html` coincide con el de `city.json` y no queda ningún `%CITY_`.
- Claves: Betterleaks sobre el diff contra `main` (4 archivos): sin hallazgos. Se verificó que el escáner sí detecta una clave de prueba. No hay `.env` en el diff. Sin valores escritos a mano en líneas agregadas con nombres `password`, `pass`, `secret` o `token`.
- Privacidad: en las líneas agregadas no hay rutas locales ni nombres de personas.
- Tests existentes: `cities/trelew/tests/reconocible.test.ts` ya estaba en `main`, aunque la spec lo llama nuevo. Tiene 116 líneas agregadas y 12 quitadas; las quitadas son expectativas de texto que cambian por los pendientes de textos del tramo 13 (ver "Tests existentes que cambian" en la sección del tramo). Ningún test nuevo salta ni aísla tests.
- Cobertura: escenarios 13, 16, 17 y 20 tienen tests con su nombre en el título (`describe` de "Escenario 13", "16", "17" y "20"). El 14 es de revisión manual. El 15 y el 18 no se aplicaron, según lo anotado en la sección del tramo.
- Ruta: 4 archivos, sin dependencias, variables de entorno, migraciones ni formularios. Ruta `PR`.
- Alcance: solo `cities/trelew/` y `ESTADO.md`, como pide el escenario 20. Sin cambios en el motor.
- Propuesta de commit: primera línea "Contenido: vistas de lugares, créditos y altura del aeropuerto" (63 caracteres, tipo válido).

**Avisos**
- `cities/trelew/tests/reconocible.test.ts`: test que ya estaba en `main` y cambia en 116 líneas agregadas y 12 quitadas. Lo decide el revisor de Código.
- La propuesta de commit dice en "Cómo se probó" que "las vistas [fueron] revisadas en el navegador", pero las revisiones manuales de la sección del tramo siguen pendientes. Corregir ese texto antes del commit.
- El CI también corre pasos de sintaxis y empaquetado sobre `tools/` y `cities/*/bake*`, que este diff no toca. No se corrieron.
- Los pendientes de textos marcados para el tramo 13 aparecen aplicados en `city.json` y `registry/map.json`. Los revisan UX y Código; esta vuelta solo cambian textos de Código y Seguridad.

## Checks del tramo 13 de la etapa 1, vuelta 1 (2026-12-29)
Resultado: **ok**. Fallos: 0. Avisos: 3. Corridos con los comandos de la sección "Checks" de `CLAUDE.md`, sin `scripts/check.sh` (decisión de la persona responsable para este repo). Betterleaks 2.0.3 corrido desde fuera del repo.

- Typecheck: ok.
- Tests: trelew 311 pasan y 3 saltados (sin `TILES_DIR`); boston 64 pasan y 4 saltados, seattle 54 pasan y 2 saltados (los dos con `TILES_DIR` vacío).
- Build: ok con `CITY=trelew`, `CITY=boston` y `CITY=seattle`.
- Claves: Betterleaks sobre el diff contra `main` (4 archivos): sin hallazgos. No hay `.env` en el diff. Los archivos del repo con ese nombre son `.env.example` y `cities/boston/tiles.env`, que ya estaba en `main`.
- Claves a ojo: sin valores escritos a mano en líneas agregadas. Las URL de `github.com/PeachStudioLabs/living-trelew` y de `the-peach-studio.com` son públicas y exigidas por la spec (créditos y "docs").
- Cobertura: escenarios 13, 16, 17 y 20 con tests (`cities/trelew/tests/reconocible.test.ts`). El 14, 15 y 18 son de revisión manual o no se aplicaron, según lo anotado.
- Ruta: 4 archivos, sin dependencias, variables de entorno ni migraciones. Ruta `PR`, como marca la spec para cambios visibles en la home.
- Alcance: solo `cities/trelew/` y `ESTADO.md`, como pide el escenario 20. Sin cambios en el motor.
- Propuesta de commit: primera línea "Contenido: vistas de lugares, créditos y altura del aeropuerto" (63 caracteres, tipo válido).

**Avisos**
- `cities/trelew/tests/reconocible.test.ts`: 114 líneas agregadas y 10 quitadas en un test que ya estaba en `main`. Las quitadas son expectativas de texto que cambian por los pendientes de textos del tramo 13 (listado en "Tests existentes que cambian" de la sección del tramo). La spec no lo prevé de forma explícita. Lo decide el revisor de Código.
- Los pendientes de textos marcados para el tramo 13 aparecen aplicados en `city.json` y `registry/map.json`, con un cambio de redacción en "Some buildings and landmarks" (`city.json`, `buildingRest`). Lo revisan UX y Código.
- `specs/`: la spec tiene 148 KB y `ESTADO.md` pesa 332 KB. No es un fallo, pero conviene dividir `ESTADO.md` antes de que siga creciendo.

**Revisores (spec, sección 6):** Código, Seguridad, UX y UI. Pendiente de la persona responsable: textos en inglés con traducción, captura de cada vista antes del commit (escenario 32) y el zip del mapa. Ninguno lo generó el agente de checks.

## Revisión del tramo 19 de la etapa 1, vuelta 2 (2026-12-28)
Decisión: **aprobado**, sin bloqueantes. Código confirmó resueltos los dos de la vuelta 1 y las sugerencias. Seguridad, UX y UI valen de la vuelta 1: el Builder informa los mismos triángulos y árboles, y no cambiaron el motor, los textos ni `models.json`. Bloqueantes descartados en las dos vueltas: ninguno.

**Ruta:** `PR`, 8 archivos. Toca el motor (1 línea, tope de 5), como marca la spec.

**Propuesta de commit:** revisada, vale como está (en la sección "Tramo 19 de la etapa 1"). Agregar los 8 archivos por nombre: `revisiones/` no entra. Repetir antes la búsqueda de claves, porque `ESTADO.md` cambió después de los checks.

**Antes del commit** (persona responsable)
- Ya aprobado: la primera ronda de capturas (perfiles, de frente, tres cuartos y media distancia) y la línea del motor (escenario 49). La spec ya dice que la cara de arriba de la base es gris.
- **Falta su respuesta** sobre las capturas que ya recibió (escenario 32): desde arriba, ficha abierta, de noche y 375 px. A confirmar en ellas:
  - de noche la figura casi no se distingue del fondo (1,2:1), porque la spec pide que no tenga luz propia;
  - desde arriba se lee como una línea fina;
  - la ficha dice "Height 4 m", que suma base y figura;
  - en 375 px, "Reconnecting…" y "City activity" pisan el texto de la ficha: es del motor, no del tramo.

**Revisiones manuales pendientes** (lista completa, para la descripción del PR; no se abrió el navegador en la revisión)
- Tocar la figura (cabeza, cola) y la base: siempre el mismo nombre. Tocar el agua y el sendero cercanos: no aparece la ficha. En un teléfono real, también a media distancia.
- Ficha y "About" en 375, 768 y 1280 px y con texto al 200 %: sin cortes ni desplazamiento horizontal, y ficha que se pueda cerrar.
- "About" y "Data sources" solo con teclado: abrir, leer, cerrar con Escape, foco visible. Consola sin errores al acercarse.
- De frente, la base muestra una muesca curva que puede leerse como un hueco.
- Los tests que necesitan `.geo/` o el mapa generado no corren en el CI. No se corrieron los pasos de Docker en local.

**A "Pendientes":** nada nuevo. Las sugerencias de UX y lo del motor ya estaban anotados.

## Correcciones del tramo 19 de la etapa 1, vuelta 2 (2026-12-28)
Hechos los cuatro puntos de la revisión de la vuelta 1. No se tocan la figura, la base, el color, el motor, los textos ni `models.json`.
1. `_prism` sin `hubs` usa `_loft([back, front])`, y `_loft` pasa los vértices a coma flotante. Comparado con el `_prism` anterior sobre prismas al azar: mismos vértices y triángulos, en el mismo orden.
2. El escenario 48 mide la distancia del medio de la figura al punto en los dos ejes. Probado en una copia fuera del repo: con la figura corrida 0,8 m de costado, falla.
3. La comprobación de `draw()` es ahora `ground_blockers`, y un test la prueba con capas inventadas: agua, un sendero y ambos lejos.
4. La etiqueta es "ground the map already uses".

**Verificación:** typecheck ok; trelew 297 pasan y 2 saltados (un test se partió en dos), boston 64 (4 saltados) y seattle 54 (2 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres; `sh -n` y `py_compile` ok; Betterleaks sin hallazgos. No hay linter. Sin `scripts/check.sh` (autorizado). Mapa generado de nuevo: los mismos triángulos y árboles, también en los modelos anteriores. Cambia el orden en que quedan guardados cinco tiles lejanos (`l`) y la versión en `meta.json`; `shore.bin.gz` difiere solo en la cabecera de gzip, con el mismo contenido. Las capturas aprobadas valen. Mismos 8 archivos; la propuesta de commit no cambia.

## Revisión del tramo 19 de la etapa 1, vuelta 1 (2026-12-28)
Decisión: **vuelve al Builder**. Dos bloqueantes de Código, los dos comprobados. Seguridad, UX y UI aprobaron. Ninguno descartado.

**A corregir**
1. **Bloqueante** (Código). `cities/trelew/bake/models.py:322-333` (`_loft`) repite las caras laterales y las tapas que `_prism` (`:302-313`) arma sin `hubs`. Que `_prism` use `_loft([back, front])` en ese caso. `_prism` lo usan modelos aprobados: mantener el mismo orden de vértices y triángulos, y los números en coma flotante.
2. **Bloqueante** (Código). `cities/trelew/tests/reconocible.test.ts:4370-4377` (y `:4381`): `off` mide el centro solo sobre el eje de la cabeza, y una figura corrida de costado pasa igual. El escenario 48 pide el centro a menos de 0,5 m del punto: medir también el eje lateral.
3. Sugerencia (Código). `cities/trelew/tests/reconocible.test.ts:4373`: el bloqueador está inventado en el test, así que no prueba que el agua o un sendero detengan el bake. Usar la misma comprobación que `draw()` (`models.py:1939-1940`), con capas inventadas: un caso con agua y otro con un sendero.
4. Sugerencia (Código). `cities/trelew/bake/models.py:1940`: la etiqueta "water, a street or a path" no nombra todo lo que mira `green.blockers` (también césped, juegos, estacionamientos, canchas y vías). Una más general, con el test de `:4386` al día.

**Después:** generar el mapa de nuevo y comprobar que no cambia ningún triángulo ni ningún árbol, tampoco en los modelos anteriores. Si es igual, las capturas aprobadas valen. Sin tocar la figura, la base, el color, el motor, los textos (`city.json`, `registry/map.json`) ni `models.json`.

**Revisores de la vuelta 2:** Código. Seguridad, UX y UI valen de la vuelta 1, mientras no cambien el mapa, los textos ni el motor.

**Ruta:** `PR`, 8 archivos. Toca el motor (1 línea), como marca la spec.

**Propuesta de commit:** revisada, vale como está (en la sección "Tramo 19 de la etapa 1"). Agregar los 8 archivos por nombre: `revisiones/` no entra.

**Para la spec, antes del commit** (Código; no es del Builder): la tabla del tramo 19 dice base "marrón y liso" y se aprobó con la cara de arriba gris. Falta una línea que lo diga.

**Revisiones manuales pendientes**, también para la descripción del PR (no se abrió el navegador en la revisión)
- Ver las capturas nuevas (escenario 32), con lo anotado en la sección "Tramo 19 de la etapa 1". De noche la figura casi no se distingue del fondo; de frente, la base muestra una muesca curva que puede leerse como un hueco.
- Tocar la figura (cabeza, cola) y la base: siempre el mismo nombre. Tocar el agua y el sendero cercanos: no aparece la ficha. En un teléfono real, también a media distancia.
- Ficha y "About" en 375, 768 y 1280 px y con texto al 200 %: sin cortes ni desplazamiento horizontal, y ficha que se pueda cerrar.
- "About" y "Data sources" solo con teclado: abrir, leer, cerrar con Escape, foco visible. Consola sin errores al acercarse.
- Los tests que necesitan `.geo/` o el mapa generado no corren en el CI. No se corrieron los pasos de Docker en local.
- Bloqueantes descartados: ninguno.

## Tramo 19 de la etapa 1: escultura de dinosaurio (2026-12-28, rama `nuevo/escultura-dinosaurio`)
**Estado:** aprobado, esperando a la persona responsable. **Vuelta de revisión:** 2. Sin commit. Lo corregido está en "Correcciones del tramo 19 de la etapa 1, vuelta 2".

**Aprobado por la persona responsable el 2026-12-28, sobre la primera ronda de capturas y el diff del motor (1 línea):** está perfecto así. Forma, pose, tono óxido, orientación al sur y la cara superior gris de la base quedan como están. La spec decía base marrón: la cara de arriba gris (el color de techo que el motor da a esa piedra) fue aceptada. No se cambia el modelo, la base, el color ni el motor.

**Escenarios:** 20 y 46 a 50. El 32 (capturas finales) y la parte visual del 46 son de revisión manual.

**Hecho**
- Figura y base en `bake/models.py`, con sus proporciones en `bake/models.json` (origen `anatomy`). 464 triángulos de cerca y 380 a media distancia; de lejos no se dibuja. No quita ningún árbol.
- Motor: 1 línea en `web/src/engine/buildings.ts` (tinte 17, óxido), tope de 5.
- `registry/map.json`: registro propio `dinosaur-sculpture`, de clase `simulated`.
- `city.json`: un párrafo en `text.more` y, en `text.buildingRest`, "estimated for some landmarks" junto a la fuente de los contornos.
- Sin cambio de comportamiento: el bake lee las capas de calles y agua con el ayudante que ya había en `pitches.py`.

**Archivos (8):** `bake/models.py`, `bake/models.json`, `city.json`, `registry/map.json`, `tests/reconocible.test.ts` (en `cities/trelew/`), `web/src/engine/buildings.ts`, la spec y `ESTADO.md`. `revisiones/` no entra.

**Tests agregados:** escenarios 46 a 50. El 48 suma un bake sobre tiles inventados (no quita nada, no va en el nivel lejano y repetir da lo mismo) y la medida exacta de la base; el 49 exige el tono aprobado; el 50, el texto de la ficha, del registro y de "About", y al tocar, con cajas de 1 m. En los que ya había: la rama nueva en el 20, y `dinosaurio` con el origen `anatomy` (solo ahí) en la lista de valores de los modelos.

**Comprobado:** typecheck ok; trelew 296 pasan y 2 saltados, boston 64 (4 saltados) y seattle 54 (2 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres, con "Living Trelew" y sin `%CITY_`; `sh -n` y `py_compile` ok; Betterleaks sin hallazgos. No hay linter. Sin `scripts/check.sh` (autorizado). Mapa generado de nuevo: los mismos triángulos; solo cambian el orden de seis tiles lejanos y la versión en `meta.json`. Las capturas aprobadas valen.

### Checks del tramo 19, vuelta 1 (2026-12-28)
Resultado: **checks ok, esperando revisores**. Corridos con los comandos de la sección "Checks" de `CLAUDE.md`, sin `scripts/check.sh` (el fork no lo tiene; autorizado por la persona responsable). `npm run typecheck` ok. `CITY=trelew npm test`: 296 pasan y 2 saltados. `CITY=boston npm test` (64 pasan, 4 saltados) y `CITY=seattle npm test` (54 pasan, 2 saltados), con `TILES_DIR` apuntando a una carpeta vacía fuera del repo. `npm run build` ok con `CITY=trelew`, `boston` y `seattle`; en cada `dist/index.html` el `<title>` es el de la ciudad y no queda `%CITY_`. Sintaxis del bake: `models.py` compila. Betterleaks 2.0.3 sobre el diff contra `main` y `revisiones/`: sin hallazgos. Ningún `.env` en el diff. Búsqueda de contraseñas, `token`, `secret` y similares escritos a mano en las líneas agregadas: sin hallazgos.

Cobertura: los escenarios 20 y 46 a 50 tienen tests dentro de bloques cuyo título lleva su nombre; el 32 es revisión manual. Los tests de bake corrieron con el Python del `.geo/venv-world` y el mapa generado, no se saltaron.

**Avisos:**
- `cities/trelew/tests/reconocible.test.ts`: 7 líneas quitadas (lista de ramas, `ENGINE_BRANCHES`, la comprobación de origen de los valores y el título del escenario 20). La spec prevé estos cambios; lo decide el revisor de Código.
- `revisiones/` (revisiones de los tramos 12, 16 y 17) está sin seguimiento en el árbol: no entra en el commit.
- Ruta: 8 archivos, `PR`. Toca `web/src/engine/buildings.ts`, como la spec prevé.
- No se corrieron los pasos de Docker del CI (`docker build`, `docker compose config`): el diff no toca archivos de Docker.

**Revisión manual pendiente** (capturas fuera del repo, antes y después con el mismo encuadre)
- Las aprobadas: perfil por ambos lados, de frente, tres cuartos y media distancia.
- Las nuevas: desde arriba, ficha abierta, de noche y 375 px de ancho (con y sin ficha). La ficha se tomó con la luz de la hora real y las demás con la luz fijada.
- De noche la figura casi no se ve: queda oscura, sin luz propia, como pide el escenario 49.
- Desde arriba la figura se lee como una línea fina.
- En la ficha, la frase general dice que la altura no registrada se estima "from the kind of building": en la escultura sale de la anatomía. "About" lo explica. Cambiarlo afecta el texto de todos los edificios.
- No se probaron "About" en el navegador, 768 px, texto al 200 % ni teclado.

**Propuesta de commit**
```
Nuevo: escultura de dinosaurio junto a la laguna

Por qué: es uno de los lugares que se reconocen junto a la laguna Chiquichano.
Zonas: modelo propio en cities/trelew/bake, registro de fuentes, ficha y "About", tests y una línea en web/src/engine/buildings.ts (color óxido).
Cómo se probó: typecheck, tests y build de las tres ciudades; mapa regenerado y capturas antes y después.
```

### Checks del tramo 19, vuelta 2 (2026-12-28)
Resultado: **checks ok, esperando revisores**. Corridos con los comandos de la sección "Checks" de `CLAUDE.md`, sin `scripts/check.sh` (autorizado por la persona responsable). Sin cambios en `package.json`, lock ni `.npmrc`: no hizo falta `npm ci`. Node 22.24.0 en la sesión.

Comprobado: `npm run typecheck` ok. `CITY=trelew npm test`: 297 pasan y 2 saltados. `CITY=boston npm test`: 64 pasan y 4 saltados; `CITY=seattle npm test`: 54 pasan y 2 saltados; los dos últimos con `TILES_DIR` apuntando a una carpeta vacía fuera del repo. Los conteos son los mismos de la vuelta 1. `npm run build` ok con `CITY=trelew`, `boston` y `seattle`: en cada `dist/index.html` el `<title>` es el de la ciudad y no queda `%CITY_`. Betterleaks 2.0.3 (modo `fs`) sobre el diff contra `main` y sobre `revisiones/`: sin hallazgos. Ningún `.env` en el diff. Búsqueda de `password`, `pass`, `secret` o `token` escritos a mano en las líneas agregadas de `cities/` y `web/`: sin hallazgos.

Cobertura: los escenarios 20 y 46 a 50 tienen tests con su nombre en el título; el 32 es revisión manual. No hay tests nuevos con `.skip`, `.only`, `.todo`, `xit` ni `xdescribe`; los `skipIf` nuevos dependen de `.geo/` o del mapa generado (ya anotado en la revisión manual).

**Avisos:**
- `cities/trelew/tests/reconocible.test.ts`: 370 líneas agregadas y 7 quitadas (lista de ramas, `ENGINE_BRANCHES`, la comprobación de origen de los valores y el título del escenario 20). La spec prevé estos cambios (una rama más por tramo, el origen `anatomy` y el tramo 19 en la lista de `buildings.ts`); lo decide el revisor de Código.
- `revisiones/` (revisiones de los tramos 12, 16 y 17) está sin seguimiento en el árbol: no entra en el commit.
- Ruta: 8 archivos, `PR`. Toca `web/src/engine/buildings.ts` (1 línea), como la spec prevé.
- Las revisiones manuales de la sección anterior siguen pendientes.

## Revisión del tramo 17 de la etapa 1, vuelta 3 (2026-12-28)
Decisión: **aprobado**, sin bloqueantes. Código confirmó resuelto el de la vuelta 2 (el rosa exacto en el test del escenario 44). Seguridad, UX y UI valen de la vuelta 1, que ya incluía el tercer ajuste: después cambiaron `models.py`, los tests y `ESTADO.md`, y el Builder informa los mismos triángulos y árboles. Bloqueantes descartados en las tres vueltas: ninguno.

**Ruta:** `PR`, 9 archivos. Toca el motor (2 líneas agregadas, tope de 5), como marca la spec.

**Propuesta de commit:** revisada, vale como está (en la sección "Tramo 17 de la etapa 1"). Agregar los 9 archivos por nombre: `revisiones/` no entra. Repetir antes la búsqueda de claves, porque `ESTADO.md` cambió después de los checks.

**Antes del commit** (persona responsable, que ya recibió las dos cosas):
- Aprobar el diff del motor (escenario 44): los tres tintes de pared y el techo casi negro.
- Aprobar las capturas de `capturas-tramo-17/` (escenario 32). A confirmar en ellas:
  - los tonos, y que el casi negro se ve gris muy oscuro y algo cálido de día;
  - el lugar, el tamaño y el techo claro del anillo, que en sombra se lee gris claro y no crema;
  - la punta sur, que sobresale unos metros del cilindro rosa, y la piedra, marrón y lisa;
  - de cerca, la línea gris azulada en el canto de la base del cilindro rosa y el borde blanco escalonado bajo el alero del cuerpo curvo;
  - el cuadrado algo más oscuro sobre el techo curvo (variación del motor);
  - que de noche no hay ventanas encendidas, y el cuerpo curvo y el disco del cilindro rosa se ven negros, casi sin volumen.

**Revisiones manuales pendientes** (lista completa, para la descripción del PR; no se abrió el navegador en la revisión)
- Tocar cada pieza (bloque azul, cuerpo curvo al norte y al sur, tramo verde, los dos cilindros, anillo y muro sur): siempre el mismo nombre. El muro, de 1 m de grosor, en particular. En un teléfono real, también las piezas chicas a media distancia.
- Tocar donde estaba la detección de 27 m² y el suelo junto a la curva: no aparece otro edificio.
- La altura de la ficha cambia según la pieza, de 4 a 10 m; en el extremo sur del cuerpo curvo dice 8 m y no 6,5.
- Ficha y "About" en 375, 768 y 1280 px y con texto al 200 %: nombre largo sin cortes, sin desplazamiento horizontal y ficha que se pueda cerrar.
- "About" solo con teclado: abrir, leer, cerrar con Escape, foco visible. Consola sin errores.
- Los tests que necesitan `.geo/` o el mapa generado no corren en el CI. No se corrieron en local `docker build` ni `boston` con Node 20.19.

**A "Pendientes":** las comparaciones que sobran en el test del escenario 44 (Código). Lo demás de Código, UX y UI ya estaba anotado. El de `highestGround`, previsto para este tramo, no se hizo: queda sin tramo.

## Correcciones del tramo 17 de la etapa 1, vuelta 3 (2026-12-28)
Hecho el único punto de la revisión de la vuelta 2: el test del escenario 44 exige el valor exacto de los tres tonos, rosa `vec3(1.6,.39,.42)` incluido, y se quitaron las comparaciones con el primer rosa. Probado en una copia fuera del repo: pasa sin cambios y falla con `vec3(1.5,.35,.36)`. Solo cambian `reconocible.test.ts` y `ESTADO.md`; el motor, el modelo, los textos y el mapa no se tocan.

**Verificación:** typecheck ok; trelew 279 pasan y 1 saltado, boston 64 (4 saltados) y seattle 54 (2 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Sin `scripts/check.sh` (autorizado). La propuesta de commit no cambia.

## Revisión del tramo 17 de la etapa 1, vuelta 2 (2026-12-28)
Decisión: **vuelve al Builder**, vuelta 3. Un bloqueante de Código, comprobado. Los cinco de la vuelta 1 quedaron resueltos, según Código. Ninguno descartado.

**A corregir**
1. **Bloqueante** (Código). `cities/trelew/tests/reconocible.test.ts:2936-2940`: el escenario 44 fija el rosa aprobado, `vec3(1.6,.39,.42)`, y el test solo lo compara con el primer rosa descartado (`first`): otro rosa parecido también pasaría. Exigir el valor exacto, como ya se hace con el azul y el verde en la línea 2940. Con eso, las comparaciones con `first` sobran y se pueden quitar. Comprobar que el test falla con otro rosa, por ejemplo `vec3(1.5,.35,.36)`, sin dejar ese cambio en el motor.

Nada más: sin tocar el motor, el modelo ni los textos. No hace falta generar el mapa ni rehacer las capturas.

**Revisores de la vuelta 3:** Código. Seguridad, UX y UI valen de la vuelta 1. El aviso 4 de los checks de la vuelta 3 no se aplica: el tercer ajuste se construyó antes de que corrieran esos revisores (`buildings.ts`, `models.json` y los textos no cambiaron después, y el informe de UI ya describe el techo casi negro). Después solo cambiaron `models.py`, los tests y `ESTADO.md`, y el Builder informa los mismos triángulos y árboles.

**Ruta:** `PR`, 9 archivos. Toca el motor (2 líneas), como marca la spec.

**Propuesta de commit:** revisada, vale como está (en la sección "Tramo 17 de la etapa 1"). Agregar los 9 archivos por nombre: `revisiones/` no entra.

**Revisiones manuales pendientes:** las mismas de la vuelta 1, en la sección siguiente a las correcciones. Bloqueantes descartados: ninguno.

## Correcciones del tramo 17 de la etapa 1, vuelta 2 (2026-12-28)
Hechos los ocho puntos de la revisión de la vuelta 1. No se toca el motor, `city.json`, `registry/map.json` ni `models.json`.
1. La curva se exige entre 5,5 y 6,5 m, en el contorno inventado (6,17) y en el real (5,99). No hizo falta ajustar `meetingFixture`.
2. `blockers` (calles, veredas y otros edificios) es común al salón y al Centro de Encuentro. `obstacles` conserva su firma y suma la torre.
3. `detection` es común a `find` y `detected`, con el mismo mensaje.
4. Sin `east`. En vez de `spot`, un test sobre el mapa generado: en el lugar real de la detección quitada (leído de los datos originales de Overture) no hay ningún triángulo de edificio. Contra el mapa de antes del tramo encuentra 2; ahora, 0.
5 y 6. `ring_shape`, `ring_diameter` y `cylinder_diameter`.
7. El 43 comprueba las ventanas del cilindro rosa y del tramo verde, el vidrio y los parantes del cuerpo curvo, en los dos contornos. Probado: falla si `_sheet` descarta las piezas. Al oeste quedan solo 2 parantes: el bloque azul, el tramo verde y el cilindro rosa tapan el resto.
8. `'clear'` no quitaba ningún árbol (0 de 963 en los tiles de la zona): se sacó.

**Verificación:** typecheck ok; trelew 279 pasan y 1 saltado, boston 64 (4 saltados) y seattle 54 (2 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres; `sh -n` ok; Betterleaks sin hallazgos. No hay linter. Mapa generado de nuevo: los mismos triángulos y árboles. Solo cambia el orden en que quedan guardados siete tiles lejanos (`l`), lejos del edificio, y la versión en `meta.json`. Las capturas valen como están. Mismos 9 archivos; la propuesta de commit no cambia.

## Revisión del tramo 17 de la etapa 1, vuelta 1 (2026-12-28)
Decisión: **vuelve al Builder**. Cinco bloqueantes de Código, los cinco comprobados. Seguridad, UX y UI aprobaron. Ninguno descartado.

**A corregir**
1. **Bloqueante** (Código). `cities/trelew/tests/reconocible.test.ts:3909`: el escenario 43 pide que la curva se aparte unos 6 m de la cuerda, con 0,5 m de tolerancia, y el test solo exige más de 5. Acotar entre 5,5 y 6,5, para el contorno inventado y el real. Si el inventado no entra, se ajusta ese contorno (`meetingFixture`), no la tolerancia ni el modelo.
2. **Bloqueante** (Código). `cities/trelew/bake/models.py:1820-1821`: la búsqueda de otros edificios (12 m², 1 m) y el diccionario de calles y edificios repiten `obstacles` (`:198-199`). Un ayudante común para los dos; el salón conserva su comprobación de la torre.
3. **Bloqueante** (Código). `cities/trelew/bake/models.py:315-316`: `detected` repite la comprobación y el mensaje de `find` (`:142-143`). Un solo ayudante, con el mismo mensaje.
4. **Bloqueante** (Código). `cities/trelew/tests/reconocible.test.ts:3885` (`east`) y `:4119` (`spot`): se calculan y no se usan. Quitar `east`. Con `spot`, comprobar que en el lugar de la detección quitada no hay ningún edificio en el mapa generado, como pide el escenario 43, tomando el punto del lugar real de la detección; si no aporta nada sobre lo que ya se comprueba, quitarla y decir por qué en el informe.
5. **Bloqueante** (Código). `cities/trelew/bake/models.py:370`, y sus usos en `:375` y `:377`: el identificador `anillo` está en castellano y el código va en inglés; por ejemplo, `ring_shape`.
6. Sugerencia (Código). `cities/trelew/bake/models.py:366`: `tall` guarda el diámetro del anillo, no el alto. Un nombre que lo diga.
7. Sugerencia (Código). `cities/trelew/tests/reconocible.test.ts`, escenario 43: comprobar que existen las ventanas del cilindro rosa, las del tramo verde y el vidrio y los parantes del cuerpo curvo. `_sheet` descarta sin aviso las piezas tapadas.
8. Sugerencia (Código). `cities/trelew/bake/models.py:380`: medir si `'clear'` quita algún árbol. Si no quita ninguno, sacarlo. Si quita, dejarlo y anotar cuántos en el informe, sin tocar textos.

**Después:** generar el mapa de nuevo y comprobar que no cambia ningún triángulo ni ningún árbol respecto del actual. Si es igual, las capturas valen como están. Sin tocar el motor, los textos (`city.json`, `registry/map.json`) ni `models.json`.

**Revisores de la vuelta 2:** Código. Seguridad, UX y UI valen de la vuelta 1, mientras no cambien el mapa, los textos ni el motor.

**Ruta:** `PR`, 9 archivos. Toca el motor (2 líneas), como marca la spec.

**Propuesta de commit:** revisada, vale como está (en la sección "Tramo 17 de la etapa 1"). Agregar los 9 archivos por nombre: `revisiones/` no entra.

**Se suma a lo que confirma la persona responsable en las capturas** (UI y UX)
- El canto de arriba de la base de piedra del cilindro rosa se ve de cerca como una línea gris azulada, entre el rosa y el marrón.
- El borde blanco bajo el alero del cuerpo curvo queda escalonado, de cerca.
- Sobre el techo curvo aparece un cuadrado algo más oscuro: es la variación que el motor pone en los techos.
- De noche no hay ventanas encendidas, y el cuerpo curvo y el disco del cilindro rosa se ven negros, casi sin volumen.

**Revisiones manuales pendientes**, también para la descripción del PR (no se abrió el navegador en la revisión)
- Ver el diff del motor (escenario 44) y aprobar las capturas (escenario 32), con lo anotado en la sección "Tramo 17 de la etapa 1".
- Tocar cada pieza (bloque azul, cuerpo curvo al norte y al sur, tramo verde, los dos cilindros, anillo y muro sur): siempre el mismo nombre. El muro, de 1 m de grosor, en particular. En un teléfono real, también las piezas chicas a media distancia.
- Tocar donde estaba la detección de 27 m² y el suelo junto a la curva: no aparece otro edificio.
- La altura de la ficha cambia según la pieza, de 4 a 10 m; en el extremo sur del cuerpo curvo dice 8 m y no 6,5.
- Ficha y "About" en 375, 768 y 1280 px y con texto al 200 %: nombre largo sin cortes, sin desplazamiento horizontal y ficha que se pueda cerrar.
- "About" solo con teclado: abrir, leer, cerrar con Escape, foco visible. Consola sin errores.
- Los tests que necesitan `.geo/` o el mapa generado no corren en el CI. No se corrieron en local `docker build` ni `boston` con Node 20.19.
- Bloqueantes descartados: ninguno.

## Tramo 17 de la etapa 1: Centro de Encuentro Trelew Laguna (2026-12-28, rama `nuevo/centro-de-encuentro`)
**Escenarios:** 20, 22, 23, 43, 44 y 45. El 32 (capturas) espera aprobación.

**Archivos (9):** `bake/models.py`, `bake/models.json`, `bake/exceptions.json`, `registry/map.json`, `city.json`, `tests/reconocible.test.ts` (todos en `cities/trelew/`), `web/src/engine/buildings.ts`, la spec y `ESTADO.md`.

**Modelo:** reemplaza las cinco detecciones. Bloque azul, cuerpo curvo vidriado con parantes, tramo verde con ventanas, cilindro rosa sobre base de piedra, cilindro verde suelto, anillo crema y muro de piedra en la punta sur. Se quita `428a8d52-49a0-4c12-a2be-d20b4da3d148` (27 m²).

**La curva, recalculada con las coordenadas originales:** cuerda 77,6 m, eje 78,9 m, se aparta 6,0 m de la cuerda y termina rumbo sudeste (135°). Un arco de círculo daba unos 4 m: se marcó más porque así se parece más a las fotos, y las condiciones del escenario 43 se cumplen. Aceptada el 2026-12-28; la spec ya anota 6 m.

**Motor:** 2 líneas agregadas en total, ninguna cambiada ni quitada, en un solo archivo (medido antes de tocar el modelo; el tope es 5). La de paredes: rosa `vec3(1.6,.39,.42)`, azul y verde. La nueva: `if(tint==16) roof=vec3(.022);`, solo techo.

**Tercer ajuste, hecho el 2026-12-28**
- Techo casi negro por la vía A (tinte 16, propio): solo suma una línea y no ata el techo a ningún tono de pared. La vía B pedía tocar la línea de paredes igual y dejaba el borde del cilindro rosa expuesto a oscurecerse. Lo llevan la bóveda y el disco del cilindro rosa, también en los niveles `m` y `l`.
- Piedra de la base y del muro sur: estilo 2 con byte 150, marrón `vec3(.52,.36,.28)`. Se probó el marrón del estilo 6, que se seguía viendo grisáceo.
- Anillo: estilo 3 con byte 150, el crema `vec3(.76,.72,.65)`. **No alcanza: en sombra se sigue leyendo gris claro, no crema.** Se probó también el crema amarillento del estilo 0, que en sombra se ve verdoso. Queda como dice la spec: se deja y se anota.
- Las piezas de piedra y del anillo llevan su propio byte de color; el resto del modelo conserva el 28 y ningún otro modelo cambia.

**Tests:** el 43 suma el techo casi negro (solo bóveda y disco, mirando hacia arriba), la piedra marrón común y el anillo en crema; el 44 suma el tinte 16 (neutro, más oscuro que cualquier otro techo del motor, solo techo) y la comprobación de que ninguna otra ciudad lo usa. Fallaron antes del cambio. Los que ya estaban del tramo siguen, con los selectores ajustados al tinte nuevo.

**Comprobado:** typecheck ok; trelew 277 pasan y 1 saltado, boston 64 (4 saltados) y seattle 54 (2 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres; `sh -n` y `py_compile` ok; Betterleaks sin hallazgos. No hay linter. Mapa generado de nuevo: contra el de las primeras capturas solo cambian triángulos de este edificio, en `b`, `m` y `l`; `g`, `t` y `f` son iguales.

**Revisión manual**
- Ver el diff del motor, con las 2 líneas, antes del commit (escenario 44).
- Aprobar las capturas de `capturas-tramo-17/` (`encuentro-*-antes.png` y `-despues.png`; todas las "-despues" son nuevas). Confirmar en ellas los tonos, el lugar, tamaño y techo claro del anillo, y la punta sur, que sobresale unos metros del cilindro rosa.
- El casi negro se ve gris muy oscuro y algo cálido de día, por la luz del sol del motor, y negro de noche.
- La piedra se ve marrón y lisa: la textura de las fotos no se imita.
- El anillo se lee gris claro en sombra, no crema.
- `tonos-dia.png` y `tonos-noche.png`, en la misma carpeta, son de la primera pasada: no muestran el resultado actual.

**Propuesta de commit**
```
Nuevo: Centro de Encuentro Trelew Laguna, con sus colores

Por qué: eran cinco bloques sueltos y no se reconocía. Además se quita una detección de 27 m² donde no hay nada construido.
Zonas: receta de Trelew (cities/trelew/bake), registro de fuentes, "About", tests y, en web/src/engine/buildings.ts, tres tintes de pared y uno de techo.
Cómo se probó: typecheck, tests y build de las tres ciudades; mapa regenerado y capturas antes y después.
```

## Checks del tramo 17 de la etapa 1, vuelta 4 (2026-12-28, rama `nuevo/centro-de-encuentro`)
Vuelta de checks: 4, después de la corrección de la vuelta 3 de revisión (solo el test del escenario 44, rosa exacto). Resultado: **checks ok, esperando revisores** (solo Código, vuelta 3 de revisión). Sin `scripts/check.sh` (no existe en este repo): se corrieron los checks de la sección "Checks" de CLAUDE.md, como pidió la persona responsable. Node 22.24.0; `package.json`, lock y `.npmrc` sin cambios, así que no hizo falta `npm ci`.

Corridos y en verde: typecheck; trelew 279 pasan y 1 saltado; boston 64 pasan y 4 saltados; seattle 54 pasan y 2 saltados (los dos últimos con `TILES_DIR` vacío); build ok en las tres ciudades, con "Living Trelew" en `dist/index.html` (última corrida: trelew) y sin `%CITY_`. Betterleaks 2.0.3 sin hallazgos en el diff contra `main` y en `revisiones/`. Sin `.env` en el diff ni sin ignorar. Sin valores escritos a mano en las líneas agregadas. Sin lecturas nuevas de variables de entorno. El motor suma 2 líneas (ninguna cambiada ni quitada), dentro del tope de 5. Escenarios 20, 22, 23, 43, 44 y 45 tienen tests con su nombre; el 32 es revisión manual.

**Avisos**
1. `cities/trelew/tests/reconocible.test.ts`: 428 líneas agregadas y 30 quitadas contra `main`. La spec prevé el cambio de los edificios; lo decide el revisor de Código.
2. Tests condicionales (`skipIf(!existsSync(PY))`, `describe.skipIf(!baked)`): no corren en el CI porque no hay `.geo/`; aquí corrieron y pasaron. No hay `.only` ni `.skip` fijos.
3. Revisores: el tercer ajuste (techo casi negro, mapa y motor) cambió después de la vuelta 1 de Seguridad, UX y UI. Lo que dice ESTADO sobre que esos informes valen "mientras no cambien el mapa, los textos ni el motor" ya no se cumple: decidir si se vuelven a correr es de la persona responsable o del orquestador.
4. Ruta: 9 archivos (límite 10). Toca el motor en 2 líneas, como marca la spec. Sin cambios en dependencias, variables de entorno, migraciones, la home ni formularios.
5. `revisiones/` (13 archivos sin seguimiento) queda fuera del commit: agregar los 9 archivos por nombre.
6. Propuesta de commit sin cambios: "Nuevo: Centro de Encuentro Trelew Laguna, con sus colores" (57 caracteres, tipo válido).

## Checks del tramo 17 de la etapa 1, vuelta 3 (2026-12-28, rama `nuevo/centro-de-encuentro`)
Vuelta de checks: 3, sobre el árbol actual (con el tercer ajuste y las correcciones de la revisión). Resultado: **checks ok, esperando revisores**. Las vueltas 1 y 2 ya figuraban ok más abajo; esta corrida las repite sobre los cambios vigentes. Sin `scripts/check.sh` (no existe en este repo): se corrieron los checks de la sección "Checks" de CLAUDE.md. Node 22.24.0; `package.json`, lock y `.npmrc` sin cambios, así que no hizo falta `npm ci`.

Corridos y en verde: typecheck; trelew 279 pasan y 1 saltado; boston 64 pasan y 4 saltados; seattle 54 pasan y 2 saltados (los dos últimos con `TILES_DIR` vacío); build ok en las tres ciudades, con el título "Living Trelew" en `dist/index.html` y sin `%CITY_`. Betterleaks 2.0.3 sin hallazgos en el diff contra `main`, en `cities/trelew/` y en `buildings.ts`. Sin `.env` en el diff ni en sin seguimiento. Sin valores escritos a mano en las líneas agregadas (solo se revisó el patrón, no se copió nada). Escenarios 20, 22, 23, 43, 44 y 45 tienen tests con su nombre; el 32 es revisión manual.

**Avisos**
1. `cities/trelew/tests/reconocible.test.ts`: 431 líneas agregadas y 30 quitadas (de `main`). La spec prevé el cambio de los edificios; el resto son reescrituras a funciones comunes. Lo decide el revisor de Código.
2. Saltos condicionales en los tests (`it.skipIf(!existsSync(PY))` y `describe.skipIf(!baked)`): no corren en el CI porque no hay `.geo/`; aquí corrieron y pasaron. No hay `.only` ni `.skip` fijos.
3. El conteo de tests de trelew es 279 pasan; la corrida anterior de ESTADO decía 277. Se anota por si hay un test nuevo o una mezcla de corridas.
4. **Revisores:** el tercer ajuste cambió el mapa y el motor después de la vuelta 1 de Seguridad, UX y UI. Lo que ESTADO dice de esas vueltas ("valen mientras no cambien el mapa, los textos ni el motor") ya no se cumple: la decisión de volver a correrlos es de la persona responsable o del orquestador.
5. Ruta: 9 archivos (límite 10). Toca el motor en 2 líneas agregadas, dentro del tope de 5 que fija la spec. Sin cambios en dependencias, variables de entorno, migraciones, la home ni formularios. Hay una URL de licencia CC BY en el texto de atribución: no es una lectura de datos ni un cambio de código.
6. Alcance: todos los archivos son de `cities/trelew/`, `web/src/engine/buildings.ts`, la spec o `ESTADO.md`.
7. `revisiones/` (13 archivos sin seguimiento) queda fuera del commit: agregar los 9 archivos por nombre.
8. Propuesta de commit: "Nuevo: Centro de Encuentro Trelew Laguna, con sus colores" tiene 57 caracteres y tipo válido.
9. No corrieron aquí: `docker build` (el daemon no está levantado) y `boston` con Node 20.19 (matriz del CI). Con Node 22.24 sí.

## Checks del tramo 17 de la etapa 1, vuelta 2 (2026-12-28, rama `nuevo/centro-de-encuentro`)
Vuelta de checks: 2, después del tercer ajuste. Resultado: **checks ok**. Sin `scripts/check.sh` (no existe en este repo): se corrieron los checks de la sección "Checks" de CLAUDE.md, como pidió la persona responsable. Node 22.24.0; `package.json`, lock y `.npmrc` sin cambios, así que no hizo falta `npm ci`.

Corridos y en verde: typecheck; trelew 277 pasan y 1 saltado (el de siempre, escenario 29, de otro tramo); boston 64 pasan y 4 saltados; seattle 54 pasan y 2 saltados (los dos últimos con `TILES_DIR` vacío); build ok en las tres ciudades, y en Trelew el título es "Living Trelew" y no quedan `%CITY_` en `dist/index.html`; pasos del CI `sh -n`, `compileall`, `node --check` y `docker compose config -q` ok. Betterleaks 2.0.3 sin hallazgos en el diff contra `main`, en los archivos de `cities/trelew/` y en `buildings.ts`. Sin contraseñas escritas a mano en las líneas agregadas; sin `.env` en el diff. Escenarios 20, 22, 23, 43, 44 y 45 tienen tests que pasan (filtro por nombre: 2, 6, 3, 18, 4 y 3 tests). El 32 es revisión manual.

**Avisos**
1. `cities/trelew/tests/reconocible.test.ts`: 388 líneas agregadas y 30 quitadas (de `main`). La spec prevé el cambio de seis a siete edificios (dos líneas). El resto son reescrituras a funciones comunes (el test de "solo cambian archivos" y el de "suma 5 líneas o menos", también para el 17; la lista de ramas; el de "ninguna otra ciudad"). La spec no las nombra: lo decide el revisor de Código.
2. Saltos condicionales en los tests: `it.skipIf(!existsSync(PY))` (unos 12) y `describe.skipIf(!baked)` ("Tramo 17 en el mapa generado"). No corren en el CI, porque no hay `.geo/`; aquí corrieron y pasaron. No hay `.only` ni `.skip` fijos.
3. Los escenarios 20, 23, 44 y 45 tienen el número en el título del `describe`, no en cada `it`. Los tests pasan.
4. `revisiones/` (sin seguimiento) queda fuera del commit: agregar los 9 archivos por nombre.
5. Ruta: 9 archivos (límite 10), `PR`. Toca el motor (2 líneas en `buildings.ts`, autorizadas por la spec). Sin cambios en dependencias, variables de entorno, migraciones, la home ni formularios.
6. Alcance: todos los archivos son de `cities/trelew/`, `web/src/engine/buildings.ts`, la spec o `ESTADO.md`.
7. No corrieron aquí: `docker build` (el daemon no está levantado) y `boston` con Node 20.19 (la matriz del CI). Con Node 22.24 sí.
8. Propuesta de commit: "Nuevo: Centro de Encuentro Trelew Laguna, con sus colores" tiene 57 caracteres y tipo válido.
9. Para la revisión manual (escenario 32): el anillo crema se lee gris claro en sombra, como ya se anotó. Es lo que dice la spec, no es un fallo de checks.

## Checks del tramo 17 de la etapa 1, vuelta 1 (2026-12-28, rama `nuevo/centro-de-encuentro`)
Vuelta de checks: 1, anterior al tercer ajuste: hay que repetirlos. Resultado: **checks ok**. Sin `scripts/check.sh` (no existe en este repo): se corrieron los checks de CLAUDE.md, como pidió la persona responsable. Node 22.24.0; no cambian dependencias (`package.json` y lock sin cambios), así que no hizo falta `npm ci`.

Corridos y en verde: typecheck; trelew 273 pasan y 1 saltado (el saltado es el escenario 29, de otro tramo, ya estaba en `main`); boston 64 pasan y 4 saltados; seattle 54 pasan y 2 saltados (los dos últimos con `TILES_DIR` vacío); build ok en las tres ciudades, y el título de la página de Trelew está y no quedan `%CITY_` en `dist/index.html`; pasos del CI `sh -n`, `compileall`, `node --check` y `docker compose config -q` ok; Betterleaks 2.0.3 sin hallazgos en el diff contra `main` (la herramienta detecta un valor de prueba, así que el escaneo funciona); sin contraseñas escritas a mano en las líneas agregadas; sin `.env` en el diff. Escenarios 20, 22, 23, 43, 44 y 45 tienen tests con su nombre; el 32 es revisión manual.

**Avisos**
1. `cities/trelew/tests/reconocible.test.ts` quita 27 líneas de tests que ya estaban en `main`. La spec prevé el cambio del 22 (de seis a siete edificios) y de la lista de "cada valor es estimado". El resto son reescrituras: el test de "solo cambian archivos" y el de "suma 5 líneas o menos" del tramo 6 pasan a una función común (ahora también para el tramo 17), y la lista de ramas y el test de "ninguna otra ciudad" pasan a ayudantes. La spec no nombra esas reescrituras: lo decide el revisor de Código.
2. Los tests con `it.skipIf(!existsSync(PY))` y el bloque "Tramo 17 en el mapa generado" (`describe.skipIf(!baked)`) no corren en el CI, porque no hay `.geo/`. Aquí corrieron y pasaron. Son saltos condicionales, no `.only` ni `.skip` fijos.
3. Escenario 32 (capturas) es revisión manual y no cuenta como faltante. Los puntos a confirmar son los de la sección del tramo 17 (color del techo curvo y del disco, muro gris y liso).
4. El paso `docker build` del CI no se corrió: el daemon de Docker no está levantado en este equipo. Tampoco se corrió `boston` con Node 20.19 (la matriz del CI): aquí se usó Node 22.24.
5. Ruta: 9 archivos (límite 10). Toca el motor (`web/src/engine/buildings.ts`, 1 línea), que la spec autoriza para este tramo. Sin cambios en dependencias, variables de entorno, migraciones, la home ni formularios.
6. Alcance: todos los archivos son de `cities/trelew/`, `web/src/engine/buildings.ts`, la spec o `ESTADO.md`. `revisiones/` (sin seguimiento) queda fuera del commit: agregar los 9 archivos por nombre.
7. Propuesta de commit: "Nuevo: Centro de Encuentro Trelew Laguna, con sus colores" tiene 57 caracteres y tipo válido.

## Revisión del tramo 16 de la etapa 1, vuelta 2 (2026-12-28)
Decisión: **aprobado**, sin bloqueantes. UI confirmó resuelto el ala izquierda y Código, los tres suyos; también revisó las líneas quitadas de tests anteriores: pasaron a ayudantes comunes o son listas que se amplían. UX vale de la vuelta 1: los textos no cambiaron. Bloqueantes descartados en las dos vueltas: ninguno.

**Ruta:** `PR`, 6 archivos, sin cambios en el motor ni riesgos que la spec no marque.

**Propuesta de commit:** revisada, vale como está (en la sección "Tramo 16 de la etapa 1, construido"). Agregar los 6 archivos por nombre: `revisiones/` no entra. Repetir antes la búsqueda de claves, porque `ESTADO.md` cambió después de los checks.

**Antes del commit** (persona responsable): aprobar las capturas de `capturas-tramo-16/`. A confirmar en ellas:
- el parecido con la foto (escenario 42) y lo estimado: curva, pilares, ventanas, cúpula y tambor;
- que desde arriba y desde atrás los pilares se ven como cuatro barras grises con borde marrón sobre el techo, porque entran 4 m (UI). Acortarlos pide generar el mapa y rehacer las capturas;
- que la cúpula se ve gris clara arriba y gris azulada abajo, con anillos y sin brillo metálico, y que de cerca, desde el sudeste, una cara sale en dos tonos;
- que desde arriba el tambor casi se confunde con el techo;
- que los costados y el fondo quedan lisos, y que las alas salen hasta 1,5 m del contorno;
- que de noche queda sin ventanas encendidas;
- que la ficha pasa de "Ground 19 m" a "Ground 22 m" (la esquina más alta, no la entrada) y dice 8 m de alto en el cuerpo y 13 m en la cúpula.

**Revisiones manuales pendientes** (lista completa, para la descripción del PR; no se abrió el navegador en la revisión)
- Tocar el centro, la cúpula, las dos alas y el tambor: siempre el mismo nombre. En un teléfono real, que se pueda tocar la cúpula a media distancia.
- Ficha y "About" en 375, 768 y 1280 px y con texto al 200 %: nombre largo sin cortes, sin desplazamiento horizontal y ficha que se pueda cerrar.
- "About" solo con teclado: abrir, leer, cerrar con Escape, foco visible. Consola sin errores.
- Los tests que necesitan `.geo/` o el mapa generado no corren en el CI. El paso `docker build` del CI no se corrió en local.

**A "Pendientes":** los pilares sobre el techo y la cara partida de la cúpula (UI), y el lugar de `highestGround` (Código).

## Correcciones del tramo 16 de la etapa 1, vuelta 2 (2026-12-28)
Hechos los seis puntos de la revisión de la vuelta 1. No se toca el motor, ni `city.json` ni `registry/map.json`.
1. El frente de cada ala sale de su lado del contorno (`bake/models.py`, `_wall`): cada una sigue a su muro, que no es paralelo al frente. En `models.json`, `wing` queda en 13,8 (sin el 9,8) y el avance de la pilastra junto a la curva pasa de 1,6 m sobre el frente común a 0,9 m sobre su muro, para no salir más de 1,5 m del contorno. Test nuevo sobre el contorno real (vidrio y pilastras por fuera del muro); con el modelo de la vuelta 1 falla en las dos alas (izquierda: 2 vidrios y 1 pilastra tapados; derecha: 2 vidrios en parte).
2. Un solo tipo (`ModelPiece`) y ayudante (`extent`, `top`) para las piezas, y una sola función de Python que las arma.
3. `highest_ground`, común a los tramos 12 y 16.
4. `_normals` y `_take`, comunes a `_block` y `_Pieces.shell`, con sus límites de 0,7 y 0,3.
5 y 6. `BROWNSTONE` y `disc`.

**Verificación:** typecheck ok; trelew 253 pasan y 1 saltado, boston 64 (4 saltados) y seattle 54 (2 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres; `sh -n`, `compileall` y `node --check` ok. No hay linter. Mapa generado de nuevo: contra el de la vuelta 1 solo cambia el Centro Astronómico, y contra el de antes del tramo, solo su bloque y su ficha. Rehechas las 10 capturas "después" con el mismo encuadre; las "antes" no cambian. Mismos 6 archivos; la propuesta de commit no cambia.

## Checks del tramo 16 de la etapa 1, vuelta 2 (2026-12-28, rama `nuevo/centro-astronomico`)
Vuelta de checks: 2 (después de las correcciones de la vuelta 2 de revisión). Resultado: **checks ok, esperando revisores** (Código y UI). Sin `scripts/check.sh` (no existe en este repo): se corrieron los checks de CLAUDE.md, como pidió la persona responsable. Node 22.24.0; no cambian dependencias, así que no hizo falta `npm ci`.

Corridos y en verde: typecheck; trelew 253 pasan y 1 saltado (el saltado es el escenario 29, de otro tramo, ya estaba en `main`); boston 64 pasan y 4 saltados; seattle 54 pasan y 2 saltados (los dos últimos con `TILES_DIR` vacío); build ok en las tres ciudades; los pasos del CI `sh -n`, `compileall`, `node --check` y `docker compose config -q` ok; el título de la página de Trelew está y no quedan `%CITY_` en `dist/index.html`; Betterleaks 2.0.3 sin hallazgos en el diff contra `main`; sin contraseñas escritas a mano en las líneas agregadas; sin `.env` en el diff; sin enlaces a las imágenes de referencia en las líneas agregadas.

**Avisos**
1. `cities/trelew/tests/reconocible.test.ts` quita 17 líneas de tests que ya estaban en `main`. Son tests de tramos 12 y 15 que se reescribieron con los ayudantes comunes que pidió la revisión (la función `standFixture`, la cuenta de normales, el suelo más alto bajo el contorno) y dos listas que se extendieron (la rama `nuevo/centro-astronomico` en el escenario 20 y las claves de `models.json`). La spec no prevé quitar nada: lo decide el revisor de Código.
2. Once tests nuevos del tramo usan `it.skipIf(!existsSync(PY))` y el bloque "Tramo 16 en el mapa generado" usa `describe.skipIf(!baked)`: no corren en el CI porque no hay `.geo/`. Aquí corrieron y pasaron. Son saltos condicionales, no `.only` ni `.skip` fijos.
3. Escenario 32 (capturas) es revisión manual y no cuenta como faltante.
4. El paso `docker build` del CI no se corrió: el daemon de Docker no está levantado en este equipo.
5. Ruta: 6 archivos, sin cambios en dependencias, variables de entorno, migraciones, la home ni formularios; sin cambios en el motor.
6. Alcance: todos los archivos son de `cities/trelew/` o `ESTADO.md`. `revisiones/` (sin seguimiento) queda fuera del commit: agregar los 6 archivos por nombre.
7. Propuesta de commit: la primera línea, "Nuevo: Centro Astronómico con forma propia", tiene 43 caracteres y tipo válido.

## Revisión del tramo 16 de la etapa 1, vuelta 1 (2026-12-28)
Decisión: **vuelve al Builder**. Cuatro bloqueantes comprobados: uno de UI y tres de Código. UX aprobó. Ninguno descartado.

**A corregir**
1. **Bloqueante** (UI). `cities/trelew/bake/models.py:626-637` y `wing` en `cities/trelew/bake/models.json:305`: vista de frente, el ala izquierda no muestra ventanas, porque quedan dentro del muro, y la pilastra de su punta queda casi tapada. Las dos alas usan el mismo frente (9,8 m), pero el contorno no es simétrico: UI midió el muro izquierdo entre 10,20 y 10,35 m y el vidrio hasta 9,95. Se ve en `centro-de-frente-despues.png` y `centro-como-la-foto-despues.png`.
   - Tomar el frente de cada ala de su contorno, sin que ningún vértice salga más de 1,5 m (escenario 42).
   - Sumar un test, sobre el contorno real, de que el vidrio y las pilastras de las dos alas quedan por fuera del muro. Tiene que fallar sin el arreglo: probarlo y decirlo en el informe.
2. **Bloqueante** (Código). `cities/trelew/tests/reconocible.test.ts:3552` y `:3567`: `AstroPiece` repite `StandPiece` (`:3264`) sin `normals`, y `ext` es igual a `extent` (`:3269`). Dejar un solo tipo y un solo ayudante.
3. **Bloqueante** (Código). `cities/trelew/tests/reconocible.test.ts:3729-3733`: el suelo más alto bajo el contorno se calcula igual que en el tramo 12 (`:3464-3468`). Un ayudante común de Python para los dos, sin aflojar lo que comprueba el del tramo 12.
4. **Bloqueante** (Código). `cities/trelew/bake/models.py:581-585`: `_block` repite el recorte de vértices de `take` y el cálculo de normales de `split`, los dos en `_Pieces.shell` (`:692-701`). Sacar lo repetido a un ayudante común. Los límites para separar caras son distintos (0,7 y 0,3) y se conservan: los modelos aprobados no pueden cambiar ningún triángulo.
5. Sugerencia (Código). `cities/trelew/bake/models.py:633-634`: las pilastras de ladrillo usan `WOOD`. Un nombre propio para ese uso, por ejemplo `BROWNSTONE`, con el mismo valor.
6. Sugerencia (Código). `cities/trelew/bake/models.py:640`: `round_` no dice qué devuelve; por ejemplo, `disc`.

**Después:** generar el mapa de nuevo, comprobar otra vez que ningún otro edificio cambia y rehacer todas las capturas "después" con el mismo encuadre. Sin tocar textos (`city.json`, `registry/map.json`) ni el motor.

**Revisores de la vuelta 2:** Código y UI. UX vale de la vuelta 1, mientras no cambien los textos ni la ficha.

**Ruta:** `PR`, 6 archivos, sin cambios en el motor ni riesgos que la spec no marque.

**Propuesta de commit:** revisada, vale como está (en la sección siguiente). Agregar los archivos por nombre: `revisiones/` no entra.

**Se suma a lo que confirma la persona responsable en las capturas** (UI y UX)
- La cúpula se ve gris clara arriba y gris azulada abajo, con anillos y sin brillo metálico. En la banda baja, desde el sudeste, una cara sale partida en dos tonos.
- Desde arriba, el tambor casi se confunde con el techo.
- La ficha pasa de "Ground 19 m" a "Ground 22 m": es la cota de la esquina más alta, no la de la entrada.

**Revisiones manuales pendientes**, también para la descripción del PR (no se abrió el navegador en la revisión)
- Parecido con la foto (escenario 42).
- Tocar el centro, la cúpula (13 m), las dos alas y el tambor: siempre el mismo nombre. En un teléfono real, que se pueda tocar la cúpula a media distancia.
- Ficha y "About" en 375, 768 y 1280 px y con texto al 200 %: nombre largo sin cortes, sin desplazamiento horizontal y ficha que se pueda cerrar.
- "About" solo con teclado: abrir, leer, cerrar con Escape, foco visible. Consola sin errores.
- Los tests que necesitan `.geo/` o el mapa generado no corren en el CI. El paso Docker del CI no se corrió en local.
- Bloqueantes descartados: ninguno.

## Tramo 16 de la etapa 1, construido (2026-12-28, rama `nuevo/centro-astronomico`)
El Centro Astronómico (way 524691617) tiene forma propia: frente blanco y curvo al norte, del lado opuesto a la laguna, con dos bandas de ventanas; pilares rojizos; entrada vidriada bajo un alero; techo gris claro a 8 m; cúpula gris azulada de 9 m a 13 m, a la derecha visto de frente; tambor claro a 9 m del otro lado. El nombre de la ficha es el que el mapa ya leyó de OpenStreetMap: no está escrito en el repositorio. La cúpula de 9 m entra sin ajustar.

**Escenarios:** 20, 42 y 45; el 32 (capturas) es revisión manual.

**Archivos (6):** `bake/models.py`, `bake/models.json`, `registry/map.json`, `city.json` (`text.more`), `tests/reconocible.test.ts` y `ESTADO.md`. La spec no cambió. Sin cambios en el motor.

**Tests agregados:** escenario 42 (13), 45 (1) y "Tramo 16 en el mapa generado" (3). **Ajustes a tests que ya estaban:** la rama nueva en la lista del escenario 20 y `centro` en la lista de claves de `models.json`.

**Comprobado:** typecheck ok; trelew 252 pasan y 1 saltado (`npm test`, motor incluido), boston 64 (4 saltados) y seattle 54 (2 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres; `sh -n`, `compileall` y `node --check` ok. No hay linter. Contra la copia de antes: ningún otro edificio cambia en `b`, `m` ni `l` (en otros seis tiles `l` cambia solo el orden de los triángulos) y `g`, `t` y `f` son iguales. El tile `b` 0_0 pasa de 85 a 95 kB y el `m`, de 51 a 52 kB.

**A confirmar en las capturas** (`capturas-tramo-16/`, fuera del repo)
- Radio de la curva, ancho de pilares y ventanas, y lugar y tamaño de la cúpula y del tambor: estimados.
- La cúpula sale gris azulada (estilo vidriado del motor): no hay un material metálico.
- Los costados y el fondo quedan lisos, sin ventanas ("lo que no muestra la foto queda simple").
- Las alas con pilares salen hasta 1,5 m del contorno de OpenStreetMap, el máximo de la spec.
- De noche queda oscuro, sin ventanas encendidas, como los demás modelos.
- Se apoya en el punto más alto del terreno bajo su contorno (hay unos 3 m de desnivel).
- Al tocar el centro del edificio la ficha dice 8 m de alto; sobre la cúpula, 13 m.

**Propuesta de commit**
```
Nuevo: Centro Astronómico con forma propia

Por qué: era un bloque con ventanas como cualquier otro y no se reconocía.
Zonas: receta de Trelew (cities/trelew/bake), registro de fuentes, "About" y tests. Sin cambios en el motor.
Cómo se probó: typecheck, tests y build de las tres ciudades; mapa regenerado y capturas antes y después.
```

## Checks del tramo 16 de la etapa 1 (2026-12-28, rama `nuevo/centro-astronomico`)
Vuelta de checks: 1. Resultado: **checks ok, esperando revisores** (Código, UX y UI). Sin `scripts/check.sh`: se corrieron los checks de CLAUDE.md, como pidió la persona responsable.

Corridos y en verde: typecheck; trelew 252 pasan y 1 saltado (el saltado es el escenario 29, de otro tramo, ya estaba en `main`); boston 64 pasan y 4 saltados; seattle 54 pasan y 2 saltados (los dos últimos con `TILES_DIR` vacío); build ok en las tres ciudades; `sh -n`, `compileall`, `node --check` y `docker compose config -q` ok; Betterleaks 2.0.3 sin hallazgos en el diff contra `main`; sin contraseñas escritas a mano en las líneas agregadas; sin `.env` en el diff. No hizo falta `npm ci`: no cambian dependencias.

**Avisos**
1. `cities/trelew/tests/reconocible.test.ts` quita 2 líneas de tests que ya estaban en `main`. Son listas de nombres que se extendieron: la rama nueva (escenario 20) y las claves de `models.json` (`centro`). La spec nombra el 20 pero no la lista de claves: lo decide el revisor de Código.
2. Los 11 tests con `it.skipIf(!existsSync(PY))` y el bloque "Tramo 16 en el mapa generado" (`describe.skipIf(!baked)`) no corren en el CI, porque no hay `.geo/`. Aquí corrieron y pasaron.
3. Escenario 32 (capturas) es revisión manual y no cuenta como faltante. Las capturas van a `capturas-tramo-16/`, fuera del repo.
4. El paso `docker build` del CI no se corrió: el daemon de Docker no está levantado en este equipo. CLAUDE.md no lo lista entre los checks, pero el CI sí lo corre.
5. Ruta: 6 archivos, sin cambios en dependencias, variables de entorno, migraciones, la home ni formularios; sin cambios en el motor.
6. Alcance: todos los archivos son de `cities/trelew/` o `ESTADO.md`. `revisiones/` (sin seguimiento) queda fuera del commit.
7. Propuesta de commit: la primera línea, "Nuevo: Centro Astronómico con forma propia", tiene 43 caracteres y tipo válido.

## Revisión del tramo 12 de la etapa 1, vuelta 3 (2026-12-27)
Decisión: **aprobado**, sin bloqueantes. Código confirmó resuelto el de la vuelta 2 y que las 22 líneas quitadas de tests anteriores pasaron a los ayudantes comunes, sin aflojar ninguna comprobación. UI vale de la vuelta 2 y UX de la 1: después de UI solo cambiaron los tests, y los textos no cambian desde antes de UX. Bloqueantes descartados en las tres vueltas: ninguno.

**Ruta:** `PR`, 8 archivos, sin cambios en el motor ni riesgos que la spec no marque.

**Propuesta de commit:** revisada, vale como está (en la sección "Tramo 12 de la etapa 1, construido"). Agregar los 8 archivos por nombre: `revisiones/` no entra. Repetir antes la búsqueda de claves, porque `ESTADO.md` cambió después de los checks.

**Antes del commit** (persona responsable): aprobar las capturas de `capturas-tramo-12/`. A confirmar en ellas:
- el lugar de la franja roja en las seis gradas sin techo (interpretación nuestra) y las cinco franjas de los dos techos;
- que la grada del noreste de Racing es blanca y que la grada blanca de Huracán mira a la cancha del estadio;
- que las canchas se vean bien, y la otra de Huracán, verde y sin líneas;
- que los escalones bajo techo se ven gris azulado y casi negros desde la cancha (sombra del motor);
- que el escalón de abajo de las gradas largas queda como un zócalo gris, más alto y desparejo, aunque la spec pide escalones iguales de punta a punta;
- que el saliente de la grada central de Racing parece una losa suelta (sale del contorno de OpenStreetMap);
- que de noche las gradas quedan oscuras y el rojo casi no se distingue (luz del motor);
- que la franja roja no se ve desde atrás de la grada.

**Revisiones manuales pendientes** (lista completa, para la descripción del PR)
- No se abrió el navegador en la revisión. Tocar las seis gradas sin techo: nombre correcto, y que la cancha de al lado no dé el nombre de una grada. En un teléfono real, que se puedan tocar.
- Ficha y "About" en 375, 768 y 1280 px y con texto al 200 %: sin texto cortado ni desplazamiento horizontal.
- "About" solo con teclado: abrir, leer, cerrar con Escape, foco visible. Consola sin errores.
- Con tarjeta gráfica y en un teléfono real: sin línea clara en la cancha de Huracán y con la franja roja legible a media distancia.
- Parecido de las ocho gradas (escenario 40).
- Los tests que necesitan `.geo/` o el mapa generado no corren en el CI. El paso Docker del CI no se corrió en local.

**A "Pendientes":** las tres sugerencias de Código y el zócalo de las gradas largas (UI).

## Checks del tramo 12 de la etapa 1 (2026-12-27, rama `nuevo/estadios`)
Resultado: **checks ok, esperando revisores** (vuelta 3 de revisión, solo Código). Sin scripts/check.sh: se corrieron los checks de CLAUDE.md, como pidió la persona responsable.

Corridos y en verde: typecheck; trelew 236 pasan y 1 saltado; boston 64 pasan y 4 saltados, y seattle 54 pasan y 2 saltados (los dos últimos con `TILES_DIR` vacío); build ok en las tres ciudades; Betterleaks 2.0.3 sin hallazgos en el diff; sin contraseñas escritas a mano en las líneas agregadas; sin `.env` en el diff; pasos del CI `sh -n`, `compileall` y `node --check` ok.

**Avisos**
1. `cities/trelew/tests/reconocible.test.ts` quita 22 líneas de tests que ya estaban en `main` (el bucle de `p.bars`, el recuento de `stray`/`painted`, y las listas de `specs` y de ramas). La spec no prevé quitar nada. Puede venir del ayudante de la vuelta 2: lo decide el revisor de Código.
2. Los tests nuevos con `skipIf(!existsSync(PY))` y `describe.skipIf(!baked)` no corren en el CI, porque no hay `.geo/`. Aquí sí corrieron.
3. Escenario 32 (capturas) es revisión manual y no cuenta como faltante.
4. Ruta: 8 archivos, sin cambios en dependencias, env, migraciones, home ni formularios.
5. `revisiones/` sin seguimiento, fuera del commit.
6. El paso Docker del CI no se corrió (requiere Docker).

## Correcciones del tramo 12 de la etapa 1, vuelta 3 (2026-12-27)
Hechos los dos puntos de la revisión de la vuelta 2, solo en `cities/trelew/tests/reconocible.test.ts`. Sin bake ni capturas.
1. Ayudantes comunes `lineVertices` (y `inBounds`) para los vértices de línea, y `expectGoalHeights` para la altura de los arcos. Los usan los tests de los tramos 3 y 12.
2. El test del escenario 41 comprueba sobre el mapa que las siete líneas de la 261755891 están dibujadas (puntos cada metro), además de pintadas (180) y con sus dos arcos.

**Fallan sin el arreglo (probado sobre una copia fuera del repo):** sin `line_p[:, 3] = ALONG` falla el escenario 31; con los tiles sin la posición a lo largo (en todas las canchas o solo en la 261755891) falla el del escenario 41; con una sola línea en la 261755891 falla también (y el 34). En los tiles el fallo se simuló cambiando la copia, sin bake.

**Verificación:** typecheck ok; trelew 236 pasan y 1 saltado, seattle 54 (2 saltados) y boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Betterleaks sin hallazgos en los 8 archivos. La propuesta de commit no cambia (sección del tramo 12).

## Revisión del tramo 12 de la etapa 1, vuelta 2 (2026-12-27)
Decisión: **vuelve al Builder**. Un bloqueante, de Código y comprobado. Los dos de la vuelta 1 están resueltos. UI aprobó en esta vuelta y UX en la 1. Ninguno descartado.

**A corregir** (todo en `cities/trelew/tests/reconocible.test.ts`)
1. **Bloqueante** (Código). `:3530-3551`: el test nuevo de la 261755891 repite código del archivo.
   - El recorrido de vértices de línea (`:3533-3540`) repite el de `:833-843` y el filtro de `lineAlong` (`:625`): material 33, ancho 1 y conversión a metros locales.
   - La altura de los arcos (`:3544-3549`) repite la de `:822-829`.
   - Dejar un ayudante común para cada cosa y usarlo en todos esos lugares.
2. Sugerencia (Código), en el mismo arreglo. `:3541`: `lines` = 7 sale de `pitches.plan`, no del mapa, y con una sola línea pintada el test pasaría igual. Comprobar sobre el mapa que están las siete, o mirar la posición a lo largo (180) de las tres canchas en el recorrido de `:833` y reducir este test. El escenario 41 tiene que seguir comprobando que la 261755891 conserva líneas pintadas y arcos.

**Cuidado:** los tests tienen que seguir fallando sin `line_p[:, 3] = ALONG`. Probarlo sobre una copia fuera del repo y decirlo en el informe.

**Nada más cambia:** sin bake ni capturas, y sin tocar receta, modelos ni textos. Después, los checks de siempre.

**Revisores de la vuelta 3:** solo Código. UI vale de la vuelta 2 y UX de la 1, mientras no cambie nada fuera de los tests.

**Ruta:** `PR`, 8 archivos, sin cambios en el motor ni riesgos que la spec no marque.

**Propuesta de commit:** revisada, vale como está (en la sección "Tramo 12 de la etapa 1, construido"). Agregar los 8 archivos por nombre: `revisiones/` no entra.

**Se suma a lo que confirma la persona responsable en las capturas** (UI), además de lo de la vuelta 1
- De noche las gradas quedan oscuras y sin luces, y el rojo casi no se distingue. Es la luz del motor; la spec no pide el rojo de noche.
- La franja roja mira a la cancha: desde atrás de la grada no se ve. Cumple el escenario 40.

**Revisiones manuales:** siguen las de la vuelta 1 y las de la sección del tramo construido. Bloqueantes descartados: ninguno.

## Correcciones del tramo 12 de la etapa 1, vuelta 2 (2026-12-27)
Hechos los cinco puntos de la revisión de la vuelta 1. No se toca el motor.
1. Repuesto `line_p[:, 3] = ALONG` en `bake/pitches.py`; mapa generado de nuevo. Las líneas de las tres canchas vuelven a verse blancas.
2. Tests: la posición a lo largo (180) se comprueba sobre el tile inventado (escenario 31, sin mapa) y, en el escenario 41, un test nuevo mira que la 261755891 conserve sus 7 líneas, pintadas, y sus 2 arcos. Los dos fallaban sin el arreglo (daban 0).
3. Capturas: sumadas la noche de cada estadio y las dos canchas junto a Victoriano Ayuso, antes y después. Rehechas todas las "después".
4. Franja roja: 0,9 m en las seis gradas sin techo; se lee mejor. El test del escenario 40 esperaba 0,6 m escrito a mano y ahora espera 0,9: cambió el valor de diseño, no lo que comprueba. La spec dice 0,6 m "de partida, se ajusta sobre las capturas".
5. `ring` se calcula una sola vez en `bake/models.py`.

**Verificación:** typecheck ok; trelew 236 pasan y 1 saltado, seattle 54 (2 saltados) y boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Mismos 8 archivos. La propuesta de commit no cambia (sección del tramo 12).

**Capturas, en `capturas-tramo-12/`:** 23 vistas, `-antes` y `-despues`. Nuevas: `huracan-estadio-de-noche`, `racing-estadio-de-noche` (luz a las 23:00) y `canchas-victoriano-ayuso-desde-arriba`. De noche las gradas quedan oscuras y sin luces (los bloques de antes tenían ventanas encendidas) y el rojo casi no se distingue: es la luz del motor, a confirmar.

## Revisión del tramo 12 de la etapa 1, vuelta 1 (2026-12-27)
Decisión: **vuelve al Builder**. Dos bloqueantes, los dos de Código y comprobados. UX y UI aprobaron sin bloqueantes. Ninguno descartado.

**A corregir**
1. **Bloqueante** (Código). `cities/trelew/bake/pitches.py:201`: después de `line_p, line_t = _drape(lines, ...)` falta `line_p[:, 3] = ALONG`, que estaba en `main`. Sin eso el motor no pinta de blanco las líneas (`web/src/engine/ground.ts:48`) y las tres canchas del tramo 3 las pierden. Se ve en `racing-estadio-desde-arriba`: blancas en `-antes`, gris oscuro en `-despues`. Reponer la línea y generar el mapa de nuevo.
2. **Bloqueante** (Código). `cities/trelew/tests/reconocible.test.ts:3514`: ningún test comprueba que las líneas se pinten, y por eso el punto 1 pasó en verde. `badHeights` solo mira altura y material, y el recuento de `:830` no mira la posición a lo largo. Agregar una aserción sobre ese valor (cuarta componente de `op`, 180) en los vértices de las líneas, y que el escenario 41 compruebe que la 261755891 conserva líneas y arcos. Tiene que fallar sin el arreglo del punto 1.
3. **Falta de la spec** (la anotaron UX y UI fuera de su área). No hay capturas de noche de cada estadio, que pide el tramo 12 de la spec (escenario 32). Sumarlas, antes y después. Rehacer también las que cambian con los puntos 1 y 4, y agregar una de las dos canchas junto a Victoriano Ayuso, que usan las mismas líneas y no salen en ninguna.
4. Sugerencia (UI). `cities/trelew/bake/models.json:221`, `:246`, `:257`, `:268`, `:279` y `:290`: con 0,6 m la franja roja casi se pierde desde arriba y a media distancia. Probar 0,9 m. Si queda peor o rompe el escenario 40, dejar 0,6 y decirlo.
5. Sugerencia (Código). `cities/trelew/bake/models.py:1436-1437`: `shapely.segmentize(...)` se calcula dos veces. Calcular `ring` primero y usarlo en las dos líneas.

**Revisores de la vuelta 2:** Código y UI (cambian la franja y las capturas, y faltaba revisar la noche). UX vale de la vuelta 1, mientras no cambien los textos.

**Ruta:** `PR`, 8 archivos, sin cambios en el motor ni riesgos que la spec no marque.

**Propuesta de commit:** revisada, vale como está (en la sección siguiente). Agregar los 8 archivos por nombre: `revisiones/` no entra.

**Se suma a lo que confirma la persona responsable en las capturas** (UI)
- Los escalones bajo techo se ven gris azulado y casi negros desde la cancha: es la sombra del motor.
- El escalón de abajo de las gradas largas queda como un zócalo alto y desparejo.
- El saliente de la grada central de Racing parece una losa suelta: sale del contorno de OpenStreetMap.

**Revisiones manuales que se suman**, también para la descripción del PR (no se abrió el navegador en la revisión)
- Tocar las seis gradas sin techo: nombre correcto, y que la cancha de al lado no dé el nombre de una grada. En un teléfono real, que se puedan tocar.
- Ficha y "About" en 375, 768 y 1280 px y con texto al 200 %: sin texto cortado ni desplazamiento horizontal.
- "About" solo con teclado: abrir, leer, cerrar con Escape, foco visible. Consola sin errores.
- Bloqueantes descartados: ninguno.

## Tramo 12 de la etapa 1, construido (2026-12-27, rama `nuevo/estadios`)

**Qué se ve:** las ocho gradas con forma propia, blancas y escalonadas, con nombre al tocarlas. La del sudoeste de Huracán y la central de Racing llevan techo a franjas rojas y blancas sobre columnas; las otras seis, una franja roja inclinada en el borde superior. Las canchas de los estadios y la vecina de Huracán se ven enteras.

**Cómo:** una entrada por grada en `bake/models.json` (way de la grada y de la cancha a la que mira). Cada una se apoya en el punto más alto del suelo bajo su contorno. No se toca el motor.

**Medido antes de construir**
- El suelo base tapaba cerca de la mitad de las dos canchas de Huracán (hasta 0,57 m) y parte de la principal de Racing: se apoyan de nuevo en `bake/pitches.py`, sin líneas ni arcos. La del noroeste de Racing ya estaba bien.
- La cancha de Huracán cruza dos tiles y en la junta se veía una línea clara en vista oblicua. Cada tile la dibuja ahora 1 m más allá de su borde.
- La grada central de Racing tiene en OpenStreetMap un saliente hacia la cancha: se dibuja como el primer escalón, sin techo encima.
- El nivel `m` del motor simplifica ese bloque a su rectángulo envolvente; al quitarlo no se toca ningún vecino.
- La detección `5240c007` sigue sin dibujarse y la cancha del noroeste de Racing conserva líneas y arcos.

**Archivos (8):** `bake/models.py`, `bake/models.json`, `bake/pitches.py`, `registry/map.json`, `city.json`, `tests/reconocible.test.ts` (en `cities/trelew/`), la spec (ajuste aprobado) y `ESTADO.md`.

**Tests:** escenarios 40 (seis), 41 (tres) y 45 (uno). En dos tests existentes solo se amplió una lista: la rama `nuevo/estadios` en el 20 y las ocho entradas nuevas en el de valores de `models.json`.

**Verificación:** typecheck ok; trelew 235 pasan y 1 saltado, seattle 54 (2 saltados) y boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Betterleaks sin hallazgos (correr de nuevo en los checks). Repetir el bake da los mismos triángulos.

### Capturas (escenario 32): pendientes de aprobación
En `capturas-tramo-12/`, fuera del repo: 20 vistas, cada una `-antes` y `-despues` con el mismo encuadre (cada grada de cerca; cuatro también de frente desde la cancha; cada estadio desde arriba, a media distancia y desde el nordeste; y la ficha al tocar). Luz fijada a las 13:00, render por software, 1280 x 800.

**A confirmar en ellas:** el lugar de la franja roja, que la grada del noreste de Racing es blanca, que la grada blanca de Huracán mira a la cancha del estadio, la cantidad de franjas del techo (cinco) y que las canchas se vean bien. Desde la cancha, los escalones en sombra se ven gris oscuro: es la luz del motor.

### Revisiones manuales pendientes
- Parecido de las ocho gradas (escenario 40).
- Con tarjeta gráfica y en un teléfono real: que no se vea línea en la cancha de Huracán y que la franja roja se lea a media distancia.
- Ficha al tocar y "About" en 375, 768 y 1280 px.

### Propuesta de commit
```
Nuevo: gradas de los estadios de Huracán y de Racing

Por qué: eran bloques grises con ventanas, y el suelo tapaba parte de las canchas. Ahora son gradas blancas con detalles rojos y las canchas se ven enteras.
Zonas: cities/trelew/ (bake/models.py, bake/models.json, bake/pitches.py, registry/, city.json, tests/), la spec y ESTADO.md. No se toca el motor.
Cómo se probó: typecheck, tests y build de Trelew, Boston y Seattle; bake completo; capturas de antes y después.
```

## Revisión del tramo 11 de la etapa 1, vuelta 2 (2026-12-27)
Decisión: **aprobado**, sin bloqueantes. Código confirmó resueltos los tres de la vuelta 1 y las dos sugerencias. Seguridad, UX y UI habían aprobado en la 1 y siguen valiendo: después de sus informes, del código solo cambió `tests/reconocible.test.ts`. Bloqueantes descartados en las dos vueltas: ninguno.

**Ruta:** `PR`, 8 archivos, sin cambios en el motor ni riesgos que la spec no marque.

**Propuesta de commit:** revisada, vale como está (en la sección del tramo 11). Agregar los 8 archivos por nombre: `revisiones/` no entra. Repetir antes la búsqueda de claves, porque `ESTADO.md` cambió después de los checks.

**Antes del commit** (persona responsable)
- Aprobar las capturas `t11-` (escenario 32) y, sobre el plano, la lista y los contornos (escenario 8).
- Decidir sobre el contraste de las etiquetas de barrio de día: 2,8:1 a 4,1:1 y AA pide 4,5:1. El estilo es del motor. Se propone aceptarlo como incumplimiento conocido, como el de la ficha en el tramo 4; la alternativa es una spec para cambiar el motor.

**Revisiones manuales pendientes** (lista completa, para la descripción del PR)
- No se abrió el navegador en la revisión. En 375, 768 y 1280 px: elegir Centro, Santa Mónica y Balcones del Valle en "Places"; que vuele al barrio, dibuje el contorno y "Leave ..." lo quite.
- Que la lista se recorra entera sin desplazamiento horizontal, en 768 px (no hay captura) y en un teléfono de poca altura.
- "About" y la entrada del registro en los tres anchos, sin desplazamiento horizontal.
- Buscar un barrio con y sin tilde.
- Solo con teclado: `P`, Tab hasta un barrio, Enter, dónde queda el foco, Escape.
- Con tarjeta gráfica y en un teléfono real: etiquetas al acercar, alejar y girar. Consola sin errores.
- Si "Chacra N" y "Comercio" se confunden con barrios.
- Incumplimientos conocidos, del motor: contraste de las etiquetas de día; línea del contorno, que casi no se ve de día; botón del barrio elegido, casi ilegible con el puntero encima; y falta de `aria-pressed` con pérdida del foco al elegir un barrio.
- Los tests que comparan los contornos con OpenStreetMap no corren en el CI: necesitan los datos descargados.

**A "Pendientes":** nada nuevo. Lo de los revisores se anotó en la vuelta 1.

## Correcciones del tramo 11 de la etapa 1, vuelta 2 (2026-12-27)
Hechos los cinco puntos de la revisión de la vuelta 1, todos en `cities/trelew/tests/reconocible.test.ts`.
1. `inHood` y `polygonsOf` se quitaron: se usa `outside` sobre el único anillo de cada barrio. El escenario 6 sigue exigiendo un `Polygon` con un solo anillo.
2. El script de Python recibe las relaciones de `RELATIONS`.
3. Queda solo `EXTRACT`.
4. El escenario 7 comprueba lo que cambia de barrio: 9,9 ha a San David y 24,2 ha a Sarmiento, con 0,1 ha de tolerancia. Pasa sin ajustar números ni contornos.
5. Quitada la aserción repetida de "San David" y su comentario.

**Verificación:** typecheck ok; trelew 225 pasan y 1 saltado, seattle 54 (2 saltados) y boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks). Sin bake ni capturas.

**Archivos:** los mismos 8. Sin tests nuevos. La propuesta de commit no cambia (sección del tramo 11).

## Revisión del tramo 11 de la etapa 1, vuelta 1 (2026-12-27)
Decisión: **vuelve al Builder**. Tres bloqueantes, los tres de Código (lógica o datos repetidos en los tests) y comprobados. Seguridad, UX y UI aprobaron sin bloqueantes. Ninguno descartado.

**A corregir** (todo en `cities/trelew/tests/reconocible.test.ts`)
1. **Bloqueante** (Código). `:3077-3084`: `inHood` repite el punto en polígono de `outside` (`:2937`). Usar `outside(lon, lat, anillo) === 0` sobre el único anillo de cada barrio. La rama `MultiPolygon` de `polygonsOf` (`:3075`) sobra: simplificar también sus otros usos (`:3096` y `:3116`) y el tipo `Hood`. El escenario 6 tiene que seguir comprobando que cada barrio es un `Polygon` con un solo anillo.
2. **Bloqueante** (Código). `:3135-3136`: el diccionario `ids` del script de Python repite a mano las relaciones de `RELATIONS` (`:3043`). Pasar `RELATIONS` con `JSON.stringify`. La relación repetida en un par no molesta: `union_all` la une una sola vez.
3. **Bloqueante** (Código). `:3059`: `PBF` es la misma ruta que `EXTRACT` (`:2728`). Dejar solo `EXTRACT` y usarla en `:3067`, `:3131`, `:3148` y `:3174`.
4. Sugerencia (Código). `:3131`: el test compara la unión de cada par, así que pasaría igual si los cortes no estuvieran. Comprobar también que la parte de 4675878 que pasa a San David mide 9,9 ha y la de 4673995 que pasa a Sarmiento, 24,2 ha, con 0,1 ha de tolerancia. Si no dan, parar y avisar: no ajustar el número ni el contorno.
5. Sugerencia (Código). `:3228-3229`: quitar la última aserción ("San David" una vez en `hoods`) y su comentario. Ya la cubre la comparación con los 36 nombres.

**Nada más cambia:** sin bake ni capturas, y sin tocar contornos, receta ni textos. Después, los checks de siempre.

**Revisores de la vuelta 2:** solo Código. Seguridad, UX y UI valen de la vuelta 1, mientras no cambie nada fuera de los tests.

**Ruta:** `PR`, 8 archivos, sin cambios en el motor ni riesgos que la spec no marque.

**Propuesta de commit:** revisada, vale como está (en la sección del tramo 11). Agregar los 8 archivos por nombre: `revisiones/` no entra.

**A decidir por la persona responsable, antes del commit: contraste de las etiquetas de barrio (AA).** De día, UI midió sobre las capturas entre 2,8:1 y 4,1:1; AA pide 4,5:1. De noche cumple (14,4:1). UI no lo marcó bloqueante: el estilo es del motor, ya se veía en `main` y la spec deja sus componentes sin cambios. Aun así, no cumple AA y ahora son 36 etiquetas. Opciones:
- aceptarlo como incumplimiento conocido, como el de la ficha en el tramo 4 (propuesta);
- pedir una spec para cambiar el estilo en el motor.

**Revisiones manuales que se suman** a las de la sección del tramo 11, también para la descripción del PR (no se abrió el navegador en la revisión)
- En 375, 768 y 1280 px: elegir Centro, Santa Mónica y Balcones del Valle en "Places"; que vuele al barrio, dibuje el contorno y "Leave ..." lo quite. Que la lista se recorra entera, también en un teléfono de poca altura.
- "About" y la entrada del registro en los tres anchos, sin desplazamiento horizontal.
- Buscar un barrio con y sin tilde.
- Solo con teclado: `P`, Tab hasta un barrio, Enter, dónde queda el foco, Escape.
- Etiquetas al acercar, alejar y girar en un teléfono real. Consola sin errores.
- En las capturas: si "Chacra N" y "Comercio" se confunden con barrios (ya en "Pendientes").
- Bloqueantes descartados: ninguno.

## Ajuste del tramo 11 de la etapa 1, aprobado (2026-12-27)
**Lista:** 36 barrios, todos con límites de OpenStreetMap. El detalle, con identificadores, está en la spec ("Barrios: lista, límites y zona urbana").
- **Fuera, para ahorrar peso (5):** Las Margaritas, Los Paraísos, Los Mimbres, Los Pinos y Los Teros.
- **Con su relación entera (30):** entre ellos Norte y La Laguna. Nueve ya están construidos.
- **Armados uniendo o cortando relaciones (6):** Centro, San David, Sarmiento, Santa Mónica, Juan Manuel de Rosas y Villa Italia.
- **Quedan dentro de otros (4):** Los Olmos, San José, Los Sauces y 12 de Octubre. Lo confirmó la persona responsable por conocer la ciudad.
- **Plano aportado por la persona responsable:** no se conoce su origen. No se copia, no se calca y no se sube.

**Medido (2026-12-27):** 2.129 ha y 47.570 edificios en zona urbana con los 36 contornos finales, frente a los 37.625 del círculo y los 20.249 de los 12. Quedan fuera 382 del círculo.

**Cortes aprobados:** Soberanía Nacional (9,9 ha pasan del Centro a San David) y Centenario (24,2 ha pasan de Santa Mónica a Sarmiento).

**A mirar en las capturas:** etiquetas amontonadas y lista larga en 375 px.

**Lo construido con los 12 se conserva** en la rama, sin commit. La sección siguiente lo describe: su lista, sus números y su propuesta de commit los rehace el Builder.

## Tramo 11 de la etapa 1, construido (2026-12-27, rama `nuevo/barrios-trelew`)

**Qué se ve:** 36 barrios con etiqueta, lista "Neighborhoods" en "Places" y en la búsqueda, y el contorno de cada uno al elegirlo. Reemplaza lo construido el 2026-12-26 con 12.

**Contornos:** los 36 son aproximados (`"approximate": true`), no son límites oficiales y no se consultó ninguna fuente oficial. Todos los trazos son de OpenStreetMap (ODbL); 30 van enteros y 6 unidos o cortados por conocimiento local. Cada ficha de `areas.geojson` dice sus relaciones y, si cambió, cómo.

| Barrio | Relación de OpenStreetMap | Contorno |
|---|---|---|
| 22 de Agosto | 5385512 | entera |
| Alberdi | 4675877 | entera |
| Amaya | 4673972 | entera |
| Arturo Illia | 4673944 | entera |
| Balcones del Valle | 6386704 | entera |
| Belgrano | 4673911 | entera |
| Centro | 4675878 | sin la cuña al sur de Soberanía Nacional |
| Constitución | 4673973 | entera |
| Corradi | 4673974 | entera |
| Democracia | 4673975 | entera |
| Don Bosco | 4673976 | entera |
| Etchepare | 4673945 | entera |
| Guayra | 4673977 | entera |
| INTA | 4673978 | entera |
| Juan Manuel de Rosas | 4673946, 4673949 | más el San David de OpenStreetMap |
| Juan Moreira | 4673979 | entera |
| La Laguna | 4673980 | entera |
| Los Aromos | 4673982 | entera |
| Malvinas Argentinas | 4673984 | entera |
| Menfa | 4673985 | entera |
| Norte | 4673986 | entera |
| Oeste | 4673987 | entera |
| Padre Juan Muzzio | 4673988 | entera |
| Perón | 4673991 | entera |
| Planta de Gas | 4673990 | entera |
| Primera Junta | 4673992 | entera |
| Progreso | 4673993 | entera |
| San Benito | 4673948 | entera |
| San David | 4673983, 4675878 | Los Olmos más la cuña del Centro (Soberanía Nacional) |
| San Martín | 4673994 | entera |
| Santa Catalina | 4673950 | entera |
| Santa Mónica | 4673995, 4675879, 4673947 | parte al sur de Centenario, más San José y Los Sauces |
| Sarmiento | 4673996, 4673995 | más la parte de 4673995 al norte de Centenario |
| Tiro Federal | 4673997 | entera |
| Unión | 4673981 | entera |
| Villa Italia | 4673951, 4673943 | más 12 de Octubre |

**Medidas contra la spec:** 2.129 ha y 47.570 edificios en zona urbana (antes, con el círculo: 1.960 ha y 37.625). Quedan fuera 382 edificios que estaban en el círculo y entran 10.327. La cuña mide 9,9 ha y pasan 24,2 ha a Sarmiento. Sin solapes de más de 50 m². Las farolas estimadas pasan de 6.500 a 8.378.

**Peso de los tiles** (archivos que se sirven): de 7.812.074 a 7.832.246 bytes (+20.172, 0,26 %).

**Etiquetas:** `bake/fixes.py` quita los puntos "Presidente Dr. Raúl Ricardo Alfonsín", "Padre Juan", "Los Olmos", "San José", "Los Sauces", "12 de Octubre", el "San David" de OpenStreetMap (que caía en Juan Manuel de Rosas) y el segundo "Villa Italia".

**Verificación:** typecheck ok; trelew 225 pasan y 1 saltado, seattle 54 (2 saltados) y boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks).

**Archivos (8):** `areas.geojson` (nuevo), `bake/fixes.py`, `registry/map.json`, `city.json`, `tests/reconocible.test.ts`, `tests/trelew.test.ts` (en `cities/trelew/`), la spec (ajuste aprobado) y `ESTADO.md`.

**Tests:** escenarios 6 (uno), 7 (cuatro), 8 (tres) y 9 (cuatro, dos sobre el mapa generado). Cinco usan el Python de `.geo/` y el recorte o los edificios descargados: fuera de una máquina con el mapa generado se saltan.

### Capturas: pendientes de aprobación
En `shots/` (no se suben), con prefijo `t11-`: nombres (general, toda la ciudad, norte, sur, este, oeste), plano de contornos, lista en 1280 y 375 px, etiquetas en 768 y 375 px (y toda la ciudad en 375), contorno del Centro de noche, edificios (plaza; salón y banco), techos turquesas y noche antes y después (entera y Amaya). Las de día son con la luz fijada a las 13:00.

### Revisiones manuales pendientes
- Aprobar lista y contornos sobre el plano (escenario 8).
- Con tarjeta gráfica y en un teléfono real: las capturas son con render por software.
- La lista en 768 px, y "About" y la entrada del registro en los tres anchos.
- La línea del contorno (1 px, clara) casi no se ve de día. Es del motor.

### Propuesta de commit
```
Nuevo: 36 barrios de Trelew con nombre y contorno

Por qué: para ubicarse por barrio y que las farolas y los materiales de ciudad lleguen a toda la zona edificada. Contornos de OpenStreetMap, seis unidos o cortados por conocimiento local; son aproximados, no oficiales.
Zonas: cities/trelew/ (areas.geojson, bake/fixes.py, registry/, city.json, tests/), la spec y ESTADO.md. No se toca el motor.
Cómo se probó: typecheck, tests y build de Trelew, Boston y Seattle; bake completo antes y después; capturas de día y de noche. El test del techo turquesa, que a veces pasaba el límite de 15 s, se aceleró sin cambiar lo que comprueba.
```

## Correcciones del tramo 11 de la etapa 1, vuelta 1 de checks (2026-12-27)
Corregido el único fallo: el test del escenario 30 en el mapa generado superaba a veces los 15 s. Casi todo el tiempo (unos 7,2 de 8,2 s) se iba en medir cada vértice contra cada lado de las casas con su mismo byte de color. Ahora descarta antes, por la caja envolvente, las que no pueden contenerlo. Las aserciones, el límite y lo que recorre son los mismos. Sin bake ni capturas.

**Tiempos:** solo, antes 8,2, 7,7 y 9,8 s; después 1,1, 1,0 y 1,0 s. Dentro de la suite completa (dos corridas): 0,94 y 0,89 s.

**Sigue fallando cuando debe:** sobre una copia del mapa fuera del repo, con un vértice turquesa fuera del sector, un vértice de una casa sin pintar y una casa entera ausente. El test anterior y el nuevo fallan con el mismo mensaje en los tres casos.

**Verificación:** typecheck ok; suite completa de Trelew dos veces, 225 pasan y 1 saltado en las dos. Seattle, Boston y los build no se repitieron: solo cambian ese test y `ESTADO.md`.

## Checks del tramo 11 de la etapa 1, vuelta 1 (2026-12-27)
Resultado: **fallido**. Fallos: 1. Avisos: 2.

Corridos con los comandos de la sección "Checks" de `CLAUDE.md`, sobre el árbol de trabajo de `nuevo/barrios-trelew` (8 archivos). El repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, por la decisión ya tomada. El tramo no cambia `package.json`, el lock ni `.npmrc`, así que no hizo falta `npm ci`. El mapa no se regeneró.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: **fallo**. Escenario 30 del tramo 10 (`cities/trelew/tests/reconocible.test.ts`, "Tramo 10 en el mapa generado"): "Test timed out in 15000ms" (15.028 ms). No es una aserción. Esa corrida: 224 pasan, 1 saltado. Una segunda corrida de la suite completa pasó: 225 pasan, 1 saltado. Es el mismo test que en la vuelta 3 del tramo 10 superó el límite en una corrida (16,0 s). No se tocó el límite ni el test. No se sabe si el tramo influye en el tiempo.
- `TILES_DIR` vacío: seattle 54 pasan y 2 saltados; boston 64 pasan y 4 saltados.
- `CITY=trelew`, `CITY=seattle` y `CITY=boston npm run build`: ok en las tres.
- Claves: Betterleaks 2.0.3 instalado con npm fuera del repo (sin scripts de instalación; binario de `@betterleaks/cli-linux-x64`). Prueba sintética antes: detectada (salida 1). Después, copia fuera del repo de los 8 archivos del diff: sin hallazgos (salida 0). Búsqueda manual en las líneas agregadas de `password`, `pass`, `secret`, `token`, `clave` y `api key`: solo prosa y los tests que buscan esas palabras, sin valores escritos a mano. Sin `.env` en el diff. Sin rutas de `/tmp`, ni nombres de archivos subidos, ni el plano en `areas.geojson`. Las 36 fichas tienen `approximate` y `source`.
- Tests existentes: `reconocible.test.ts` quita 1 línea de `main` (el comentario de cabecera con la lista de tramos). `trelew.test.ts` cambia 3 líneas (la prueba que lista los archivos de `cities/trelew/`, que ahora suma `areas.geojson`). La spec prevé ambos cambios. Lo decide el revisor de Código.
- Cobertura: escenarios 6, 7, 8, 9 y 20 con describe y título con su número. Escenario 8, la revisión de la lista y los contornos: manual, no cuenta como faltante.
- Tests nuevos con `skipIf`: 6 en `reconocible.test.ts` (escenarios 7 a 9). Cinco dependen del Python de `.geo/` y del recorte de OpenStreetMap, y el del mapa generado. Fuera de esa máquina se saltan y no corren en el CI. Aviso.
- Ruta: 8 archivos, por debajo del límite de 10. Ninguno de la lista de riesgo que la spec no marque. Sin cambios en el motor. Se mantiene `PR`.
- Alcance: los 8 archivos están en la lista de commit del tramo 11 de la spec.
- Propuesta de commit: primera línea `Nuevo: 36 barrios de Trelew con nombre y contorno`, 49 caracteres, tipo válido.

Fallo a resolver (vuelta 1): el timeout del escenario 30 del tramo 10. Para volver a correr la suite, decide la persona responsable: si lo trata como intermitente o si cambia el límite del test. Ni el Builder ni el check lo tocan sin decisión.

Avisos:
- Seis `skipIf` nuevos en `reconocible.test.ts` (ver arriba): fuera de la máquina con `.geo/` y el mapa generado, estos tests no corren.
- Tres líneas quitadas de `trelew.test.ts` y una de `reconocible.test.ts`, previstas por la spec. Lo decide el revisor de Código.

## Checks del tramo 11 de la etapa 1, vuelta 2 (2026-12-27)
Resultado: **ok**. Fallos: 0. Avisos: 2.

Corridos de nuevo, después de la corrección de la vuelta 1, con los comandos de la sección "Checks" de `CLAUDE.md`, sobre el árbol de trabajo de `nuevo/barrios-trelew` (8 archivos). El repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, por la decisión ya tomada. El tramo no cambia `package.json`, el lock ni `.npmrc`, así que no hizo falta `npm ci`. El mapa no se regeneró.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: ok, 225 pasan y 1 saltado. El escenario 30 del tramo 10, que en la vuelta 1 superó el límite de 15 s, pasa.
- `TILES_DIR` vacío: seattle 54 pasan y 2 saltados; boston 64 pasan y 4 saltados.
- `CITY=trelew`, `CITY=seattle` y `CITY=boston npm run build`: ok en las tres.
- Claves: Betterleaks 2.0.3 (fuera del repo, binario de `@betterleaks/cli-linux-x64`). Prueba sintética antes: detectada (salida 1). Después, copia fuera del repo del diff completo (8 archivos): sin hallazgos (salida 0). Búsqueda manual en las líneas agregadas de `password`, `pass`, `secret`, `token`, `clave` y `api key`: solo prosa y los tests que buscan esas palabras, sin valores escritos a mano. Sin `.env`. Sin rutas de `/tmp` ni nombres de archivos subidos en el diff.
- Tests existentes: `reconocible.test.ts` quita 2 líneas de `main`: el comentario de cabecera (lista de tramos) y la línea `const house = same?.find(...)` del escenario 30 del tramo 10, que pasa a usar la nueva función `holds`. `trelew.test.ts` cambia 3 líneas (la prueba de archivos de `cities/trelew/`, que ahora suma `areas.geojson`, previsto en la spec). Lo decide el revisor de Código.
- Cobertura: escenarios 6, 7, 8, 9 y 20 con describe y título con su número. Escenario 8, la revisión de la lista y los contornos: manual, no cuenta como faltante.
- Ruta: 8 archivos, por debajo del límite de 10. Ninguno de la lista de riesgo que la spec no marque. Sin cambios en el motor. Se mantiene `PR`.
- Alcance: los 8 archivos están en la lista de commit del tramo 11 de la spec.
- Propuesta de commit: primera línea `Nuevo: 36 barrios de Trelew con nombre y contorno`, 49 caracteres, tipo válido.

Avisos:
- Seis `skipIf` nuevos en `reconocible.test.ts` (escenarios 7 a 9): fuera de la máquina con `.geo/` y el mapa generado, estos tests se saltan y no corren en el CI.
- Las líneas quitadas de tests existentes (arriba), para Código.

## Checks del tramo 11 de la etapa 1, vuelta 3 (2026-12-27, tras las correcciones de la vuelta 2 de revisión)
Resultado: **ok**. Fallos: 0. Avisos: 3.

Corridos de nuevo con los comandos de la sección "Checks" de `CLAUDE.md`, sobre el árbol de trabajo de `nuevo/barrios-trelew` (8 archivos y `revisiones/`). El repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, por la decisión ya tomada. El tramo no cambia `package.json`, el lock ni `.npmrc`, así que no hizo falta `npm ci`. El mapa no se regeneró.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: ok, 225 pasan y 1 saltado.
- `TILES_DIR` vacío: seattle 54 pasan y 2 saltados; boston 64 pasan y 4 saltados.
- `CITY=trelew`, `CITY=seattle` y `CITY=boston npm run build`: ok en las tres.
- Claves: Betterleaks 2.0.3 (fuera del repo). Prueba sintética antes: detectada (salida 1). Después, copia fuera del repo del diff completo (8 archivos) más `revisiones/` (5 archivos): sin hallazgos (salida 0). Búsqueda manual en las líneas agregadas y en `revisiones/` de password, pass, secret, token, clave y api key: solo prosa, sin valores escritos a mano. Sin correos, URLs ni IP en `revisiones/`. Sin `.env` en el diff. Sin rutas de `/tmp` ni nombres de archivos subidos en el diff.
- Tests existentes: `reconocible.test.ts` quita 2 líneas de `main` (el comentario de cabecera con la lista de tramos, y la línea `const house = same?.find(...)` del escenario 30 del tramo 10, que pasa a `holds`). `trelew.test.ts` cambia 3 líneas (la prueba de archivos de `cities/trelew/`, que ahora suma `areas.geojson`, previsto en la spec). Lo decide el revisor de Código.
- Cobertura: escenarios 6, 7, 8, 9 y 20 con describe y título con su número. Escenario 8, la revisión de la lista y los contornos: manual, no cuenta como faltante.
- Ruta: 8 archivos, por debajo del límite de 10. Ninguno de la lista de riesgo que la spec no marque. Sin cambios en el motor. Se mantiene `PR`.
- Alcance: los 8 archivos están en la lista de commit del tramo 11 de la spec.
- Propuesta de commit: la primera línea `Nuevo: 36 barrios de Trelew con nombre y contorno` (49 caracteres, tipo válido) no cambia.

Avisos:
- Seis `skipIf` nuevos en `reconocible.test.ts` (escenarios 7 a 9): fuera de la máquina con `.geo/` y el mapa generado se saltan y no corren en el CI.
- Las líneas quitadas de tests existentes (arriba), para Código.
- `revisiones/` tiene 5 archivos sin seguimiento y no figura en `.gitignore`. No entran en el commit: agregar los 8 archivos del tramo por nombre.

## Correcciones del tramo 10 de la etapa 1, vuelta 3 (2026-12-26)
Hecho el único punto de la revisión de la vuelta 2: el script del test del mapa generado importa solo `json, models, roofs`. Sin bake ni capturas.

**Verificación:** typecheck ok; trelew 213 pasan y 1 saltado, seattle 54 (2 saltados) y boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks).

**Aviso:** en la primera corrida de Trelew, "todas las casas del sector tienen techo turquesa" superó el límite de 15 s (16,0 s). Solo tarda 10,5 s (dos corridas) y la suite completa repetida pasó. No se tocó el límite ni el test.

## Correcciones del tramo 10 de la etapa 1, vuelta 2 (2026-12-26)
Hechos los cinco puntos de la revisión de la vuelta 1.
1. `bake/models.py` tiene una sola vez la tabla de niveles (`LEVELS`) y el reconocimiento de vértices (`vertices_of`); los usan `_strip`, `build` y `roofs.paint`.
2. El test del escenario 30 usa `outside` y `vertices`, que ahora devuelve también el tinte. Comprueba lo mismo que antes.
3. a 5. Textos del registro ("Tested") y de "About" (tono estimado y "in some neighbouring blocks"), como los propuso UX. La frase de "Tested" estaba repetida en otra entrada del registro: solo cambió la de los techos.

**Tiles:** `world.sh` una vez y, sobre dos copias, los pasos propios y `codec.py` con la receta de antes y con la nueva: salidas idénticas byte a byte, modelos aprobados incluidos. Contra el mapa de las capturas, `b`, `m`, `g`, `t` y `f` son iguales; cambian 5 tiles `l`, como en cualquier bake nuevo (ya anotado en "Pendientes"). Las capturas siguen valiendo.

**Verificación:** typecheck ok; trelew 213 pasan y 1 saltado, seattle 54 (2 saltados) y boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks).

**Archivos (8):** los 7 de la construcción más `cities/trelew/bake/models.py`. Sin tests nuevos.

## Tramo 10 de la etapa 1, construido (2026-12-26, rama `mejora/techos-turquesa`)

**Qué se ve:** 300 casas con techo turquesa. Solo cambia el tinte: forma, altura y paredes, iguales. El sector se lee como un bloque de color, de cerca y a media distancia, también en la vista a 3 km.

**Cómo:** paso nuevo `bake/roofs.py`, después de `models.py`, con el sector en `bake/roofs.json` (vías de OpenStreetMap, `approximate`). No se toca el motor y no hay dependencias, variables ni fuentes nuevas.

**Límites del sector, a confirmar en las capturas:** al noroeste, Donald Borsella; al sur, San David; al noreste, la calle sin nombre junto a Victoriano Ayuso. Del otro lado de Mario Abel Amaya entran las manzanas pegadas a ella: hasta Cacique Nahuelpan, y la de José Mármol hasta Ramón Molina y Las Heras. Al suroeste entra la punta entre Camaruco, Pucará y San David. Las de Manuel Porcel de Peralta quedan adentro. Ningún edificio de 500 m² o más cae en el sector.

**De lejos:** la versión lejana del motor (`l`) no guarda casas de este tamaño (la mayor tiene 311 m²), así que ahí no cambia ningún tile; a media distancia (`m`) sí van en turquesa.

**Verificación:** typecheck ok; trelew 213 pasan y 1 saltado, seattle 54 (2 saltados) y boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Búsqueda de claves hecha (ver abajo).

**Checks del tramo 10 (2026-12-26, después de las correcciones de la vuelta 2 de revisión, 8 archivos): ok.** Vuelta de checks sin contar: no hubo fallo del tramo.
- Corridos de nuevo, uno detrás de otro, con los comandos de `CLAUDE.md`: typecheck exit 0 (2 s); trelew 213 pasan y 1 saltado (exit 0, 73 s, sin fallos ni tests con límite de tiempo excedido en esta corrida, sin reintentos); boston 64 pasan y 4 saltados (exit 0, 2 s); seattle 54 pasan y 2 saltados (exit 0, 2 s), los dos últimos con `TILES_DIR` vacío; build ok en las tres (1 a 2 s cada una).
- Claves con Betterleaks 2.0.3, instalado con npm fuera del repo (sin scripts de instalación; el binario nativo, `@betterleaks/cli-linux-x64`, se usó directo). Prueba sintética antes: un token de GitHub inventado en un archivo aparte, detectado (salida 1). Después, una copia fuera del repo de los 8 archivos del diff más `revisiones/` (13 archivos, 518 KB): sin hallazgos (salida 0).
- Búsqueda manual en las líneas agregadas (`password`, `pass`, `secret`, `token`, `clave`, claves con formato conocido, URLs e IP): sin hallazgos. Las menciones de esas palabras en `revisiones/` son prosa, no valores. Sin `.env` en el diff.
- Tests existentes: `reconocible.test.ts` quita 3 líneas de `main` (la lista de ramas, que la spec prevé; el comentario de cabecera; y la línea del `execFileSync` que ahora sube `maxBuffer`). Lo decide el revisor de Código.
- Tres tests nuevos con `skipIf` dependen del Python de `.geo/` y del mapa generado. Aquí corren; fuera de esa máquina se saltan.
- Escenarios 20, 28 y 30 con tests; el 32 (capturas) es revisión manual y el commit espera la aprobación.

**Mapa:** generado de nuevo en esta sesión (Overture 2026-12-16.0). Contra el mismo bake sin este paso, cambian solo `b` y `m` `1_0` y `1_1`, y en ellos solo el tinte; `l`, `g`, `t` y `f`, iguales.

**Archivos (7):** `bake.sh`, `bake/roofs.py` y `bake/roofs.json` (nuevos), `registry/map.json`, `city.json` y `tests/reconocible.test.ts` (todos en `cities/trelew/`) y `ESTADO.md`. La spec no cambia.

**Tests agregados:** escenario 28 (registro y "About"), cuatro del escenario 30 (receta, límites del sector, tinte en un sector inventado y mapa generado). En el ayudante `python()` se subió `maxBuffer`, porque la lista de casas no entraba. La rama se sumó al escenario 20.

### Capturas (escenario 32): pendientes de aprobación
Fuera del repo: antes y después, desde arriba, a media distancia, de cerca y de lejos, de día y de noche, y un plano con los límites del sector.

### Revisiones manuales pendientes
- Confirmar los límites del sector (escenario 30) y el tono.
- De noche el turquesa se ve azul muy oscuro (ya visto en el tramo 6).
- Con tarjeta gráfica y en 375 y 768 px: las capturas son de escritorio (1280 x 800), con render por software.
- "About" en los tres anchos, con el párrafo nuevo.

### Propuesta de commit
```
Mejora: techos turquesas en las casas del sector norte

Por qué: es un rasgo por el que se reconoce ese sector. Se aplica al sector entero por conocimiento local, no casa por casa; los límites y el tono son aproximados.
Zonas: cities/trelew/ (bake.sh, bake/roofs.py, bake/roofs.json, bake/models.py, registry/, city.json, tests/) y ESTADO.md. No se toca el motor.
Cómo se probó: typecheck, tests y build de Trelew, Boston y Seattle; bake completo y comparación de tiles sin el paso nuevo; capturas de día y de noche.
```

## Revisión del tramo 10 de la etapa 1, vuelta 3 (2026-12-26)
Decisión: **aprobado**, sin bloqueantes. Código confirmó resuelto el de la vuelta 2. Seguridad y UI habían aprobado en la 1 y UX en la 2, y nada visible cambió desde entonces. Bloqueantes descartados en las tres vueltas: ninguno.

**Ruta:** `PR`, 8 archivos, sin cambios en el motor ni riesgos que la spec no marque.

**Propuesta de commit:** revisada, vale como está (en la sección del tramo 10). Agregar los 8 archivos por nombre: `revisiones/` no entra.

**Antes del commit** (persona responsable)
- Aprobar las capturas (escenario 32) y confirmar los límites del sector y el tono, estimado sin foto (escenario 30).
- Confirmar que alcanza con el turquesa de cerca y a media distancia: el escenario 30 pide también "de lejos", pero en los tiles lejanos (`l`) el motor no guarda casas de este tamaño y no hay nada que pintar.

**Revisiones manuales pendientes** (lista completa, para la descripción del PR)
- De noche el turquesa se ve azul muy oscuro y el sector casi no se distingue, sobre todo de lejos. Aclararlo pide tocar el motor.
- No se abrió el navegador en la revisión. En 375, 768 y 1280 px: el párrafo nuevo de "About" y la entrada "Turquoise roofs in one sector" en las fuentes (que aparezca con el filtro, se abra y se lea entera), sin desplazamiento horizontal, con texto al 200 % y solo con teclado.
- El sector en 375 y 768 px y con tarjeta gráfica: que se reconozca, que las etiquetas de calles se lean sobre los techos y que el color no salte al acercar y alejar. Consola sin errores.

**A "Pendientes":** nada nuevo. La sugerencia de Código, el enlace "Documentation" y el tiempo del test del escenario 30 ya estaban anotados.

## Revisión del tramo 10 de la etapa 1, vuelta 2 (2026-12-26)
Decisión: **vuelve al Builder**. Un bloqueante, de Código y comprobado. Los dos de la vuelta 1 están resueltos, según Código. UX aprobó; Seguridad y UI habían aprobado en la 1. Ninguno descartado.

**A corregir**
1. **Bloqueante** (Código). `cities/trelew/tests/reconocible.test.ts:2806`: el script de Python importa `os` y `shapely` y no los usa. Dejar `import json, models, roofs`. Los otros dos scripts del tramo (`:2758` y `:2768`) sí usan esos módulos: no se tocan.

**Nada más cambia:** sin bake ni capturas. No sumar otros cambios. Después, los checks de siempre.

**Capturas (escenario 32):** la persona responsable puede verlas mientras tanto. Si pide cambios de límites o de tono antes de cerrar esta vuelta, entran aquí, y UX y UI vuelven a correr.

**Revisores de la vuelta 3:** solo Código. Seguridad y UI valen de la vuelta 1 y UX de la 2, mientras no cambie nada visible.

**Ruta:** `PR`, 8 archivos, sin cambios en el motor ni riesgos que la spec no marque.

**Propuesta de commit:** revisada, vale como está (en la sección del tramo 10). Agregar los 8 archivos por nombre: `revisiones/` no entra.

**Revisiones manuales:** las de la sección del tramo 10 y las de la revisión de la vuelta 1, sin cambios. Bloqueantes descartados: ninguno.

**A "Pendientes":** el enlace "Documentation" de los techos (UX) y el aviso que falta en los tiles lejanos (Código).

## Revisión del tramo 10 de la etapa 1, vuelta 1 (2026-12-26)
Decisión: **vuelve al Builder**. Dos bloqueantes, los dos de Código (lógica duplicada) y comprobados. Seguridad, UX y UI aprobaron sin bloqueantes. Ninguno descartado.

**A corregir** (rutas dentro de `cities/trelew/`)
1. **Bloqueante** (Código). `bake/roofs.py:48` y `:60-61`: repite la tabla de niveles, tamaños y márgenes de `models.build` (`bake/models.py:1354`) y la forma de reconocer los vértices de un edificio de `models._strip` (`bake/models.py:1327`). Dejar las dos cosas una sola vez en `models.py` y usarlas desde `roofs.py`. Es solo mover código: los tiles tienen que salir iguales, también los de los modelos aprobados. Compararlos partiendo de los mismos tiles de `world.sh`, porque los `l` cambian de un bake a otro. Si cambia algo, parar y avisar.
2. **Bloqueante** (Código). `tests/reconocible.test.ts:2817-2820` y `:2826-2831`: `holds` repite el punto en polígono de `outside` (`:2935`), y el recorrido, la conversión a metros de `vertices` (`:2947`). Usar los dos ayudantes, sumando el tinte a lo que devuelve `vertices`. Sin aflojar lo que comprueba: ningún turquesa fuera, ningún vértice sin pintar y todas las casas pintadas en `b` y `m`.
3. Sugerencia (UX). `registry/map.json:136`: "Tested" nombra los tiles "far", donde no cambia nada. Propuesta: "Written on the near and middle building tiles and read back with the engine's decoder. The far tiles leave out houses this small."
4. Sugerencia (UX). `city.json:49`: "About" no dice que el tono es estimado. Terminar la frase con "its limits are approximate, and the shade is estimated without a photo."
5. Sugerencia (UX). `city.json:49`: cambiar "in the blocks beside them", que no se entiende, por "in some neighbouring blocks".

**Capturas:** no hay que rehacerlas si los tiles salen iguales. Si la persona responsable pide cambios de límites o de tono antes de cerrar esta vuelta, entran aquí.

**Revisores de la vuelta 2:** Código y UX (cambia el texto de "About" y del registro). Seguridad y UI valen de la vuelta 1, mientras no cambie nada visible en el mapa.

**Ruta:** `PR`. Hoy son 7 archivos y con `bake/models.py` serán 8, dentro de lo que la spec prevé para el tramo. Sin cambios en el motor ni riesgos que la spec no marque.

**Propuesta de commit:** la primera línea vale. Al corregir, sumar `bake/models.py` a "Zonas".

**Revisiones manuales que se suman** a las de la sección del tramo 10, también para la descripción del PR:
- El escenario 30 pide el techo turquesa "de cerca y de lejos": en los tiles lejanos (`l`) el motor no guarda casas de este tamaño, así que ahí no hay nada que pintar. Confirmarlo al aprobar las capturas.
- De noche el sector casi no se distingue, sobre todo de lejos (UI y UX). Aclararlo pide tocar el motor.
- No se abrió el navegador en la revisión. En 375, 768 y 1280 px: el párrafo nuevo de "About" y la entrada "Turquoise roofs in one sector" en las fuentes, sin desplazamiento horizontal, con texto al 200 % y solo con teclado (UX).
- Que el color no salte al acercar y alejar, que las etiquetas de calles se lean sobre los techos y que la consola quede sin errores (UX).
- Bloqueantes descartados: ninguno.

## Revisión del tramo 15 de la etapa 1, vuelta 2 (2026-12-26)
Decisión: **aprobado**, sin bloqueantes. Código confirmó resueltos los tres de la vuelta 1; Seguridad, UX y UI habían aprobado en la 1 y nada visible cambió. Bloqueantes descartados en las dos vueltas: ninguno.

**Ruta:** `PR`, 6 archivos, sin cambios en el motor ni riesgos que la spec no marque.

**Propuesta de commit:** revisada, vale como está (en la sección del tramo 15). Agregar los 6 archivos por nombre: `revisiones/` no entra.

**Revisiones manuales pendientes** (lista completa, para la descripción del PR)
- No se abrió el navegador en la revisión. En 375, 768 y 1280 px: tocar la nave, la torre, el resto del bloque y los bordes del ala (frente, pórtico y costados), donde podría salir la ficha del resto o ninguna; que la ficha se lea entera y se cierre. Consola sin errores al cargar, girar y alejarse.
- "About" en los tres anchos, con texto al 200 % y solo con teclado, sin desplazamiento horizontal.
- Con tarjeta gráfica: la mancha oscura del techo junto a la torre, las manchas alrededor de las puertas del pórtico, el borde de sus arcos, los gajos de distinto tono del rosetón, y que cruces, rosetón y ventanas no parpadeen.
- Parecido con la foto (escenario 26).
- De noche queda sin ventanas encendidas; el resto del bloque sí las tiene.

**Sin respuesta todavía:** los dos textos en inglés de la revisión de la vuelta 1 (registro y "About"). No frenan el tramo: quedan en "Pendientes" (tramo 13).

**A "Pendientes":** nada nuevo. La sugerencia de Código (el círculo del rosetón) ya estaba anotada.

## Correcciones del tramo 15 de la etapa 1, vuelta 2 (2026-12-26)
Hechos los cuatro puntos de la revisión de la vuelta 1. Nada visible cambia: el modelo es el aprobado, sin bake ni capturas. Las comprobaciones nuevas pasan con él sin ajustar nada.
1. Sobre las piezas de la catedral: alero a 8 m, paredes de la nave blancas, puertas y dos pares de ventanas en arco de medio punto, y pórtico de 4 m (el borde del frente, a 4,1 m).
2. "Nada sale del ala más de 1,5 m" mira ahora todos los lados contra el contorno del ala.
3. Quitados `'rest'` de `facts()` y `top` de las piezas de la catedral.
4. La función que dibuja la cruz pasa a llamarse `draw_cross`.

**Comprobado que fallan:** con cambios temporales en `bake/models.py`, ya restaurados: puertas con `rise=0`, ventanas en punta, paredes altas sin blanco, techo del pórtico 10 cm más bajo y cuerpo este corrido 2 m.

**Verificación:** typecheck ok; trelew 208 pasan y 1 saltado, seattle 54 (2 saltados) y boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter.

**Archivos:** `bake/models.py` y `tests/reconocible.test.ts` (en `cities/trelew/`) y `ESTADO.md`. No hay tests nuevos: se suman aserciones a tres existentes. Los dos textos en inglés que esperan decisión no se tocaron.

## Tramo 15 de la etapa 1, construido (2026-12-26, rama `nuevo/catedral`)

**Medido antes de modelar:** el bloque medía 9,75 m, no 19 m: el motor no lo tomaba por iglesia, así que no hubo que parar.

**Separación (escenario 37):** frente de 12,5 m y costado oeste de 45 m. El ala queda en 634 m² y el resto en 913 m², que suman los 1.548 m² del bloque. Ningún solape con los vecinos, las veredas ni las calzadas.

**Qué se ve:** nave blanca de 8 a 11 m con techo rojo, hastial con borde marrón claro y cruz (13 m), rosetón, dos pares de ventanas en arco, pórtico de 4 m con tres puertas, torre de 3 x 3 m al este (17 m, octógono a 20 m, cruz a 22 m) con ranura al frente y a los costados, y los dos cuerpos bajos claros. Todo en `bake/models.json`, estimado.

**El resto del bloque:** conserva altura (9,8 m), material y color, sin nombre. Dos diferencias a la vista:
- A media distancia y de lejos el motor rellenaba el patio; ahora tiene el mismo contorno que de cerca.
- El suelo del patio, que antes se veía en sombra, ahora se ve claro. La causa probable es ese relleno (lectura, sin comprobar).

**Ficha:** el ala dice "Catedral María Auxiliadora", 11 m, y 20 m en la torre. El resto dice "Building", 10 m.

**Verificación:** typecheck ok; trelew 208 pasan y 1 saltado, seattle 54 (2 saltados) y boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks).

**Mapa:** tiles de 7.872.890 a unos 7.876.000 bytes. De cerca y a media distancia solo cambian `b` y `m` `0_-1`, y ahí solo los triángulos del bloque: los otros modelos salen iguales. `g`, `f` y `t`, iguales. Los `l` y `shore.bin` cambian de una corrida a otra (ver "Pendientes").

**Archivos (6):** `bake/models.py`, `bake/models.json`, `registry/map.json`, `city.json` y `tests/reconocible.test.ts` (todos en `cities/trelew/`) y `ESTADO.md`. La spec no cambia.

### Capturas (escenario 32): aprobadas el 2026-12-26
Fuera del repo: antes y después, de frente, de cerca, a media distancia, desde arriba, de lejos, de tarde, de noche y al tocarla; y una tanda "sin cuerpo".

**Decisión de la persona responsable (2026-12-26), opción A:** el cuerpo junto a la torre queda como está en los datos, así que la pregunta C queda cerrada: al mirar desde el este tapa parte del frente y la base de la torre, y se acepta. Se avanza con el modelo tal como se mostró. Las aberturas en arco del octógono de la torre y las ventanas chicas de la torre y de los cuerpos bajos laterales van a "Pendientes".

### Revisiones manuales pendientes
- Parecido con la foto (escenario 26).
- Con tarjeta gráfica: la mancha oscura del techo junto a la torre, el borde de los arcos de las puertas, que sale algo en punta por el redondeo de los tiles, y que cruces, rosetón y ventanas no parpadeen.
- Tocar la catedral y el resto en 375 y 768 px (probado solo en 1280) y "About" en los tres anchos.
- De noche queda sin ventanas encendidas; el resto del bloque sí las tiene.

### Propuesta de commit
```
Nuevo: catedral María Auxiliadora con forma propia

Por qué: era parte de un bloque liso y sin nombre; se la reconoce por su torre, su techo rojo y su frente. Qué parte del bloque es la catedral, los cortes y la torre son estimados.
Zonas: cities/trelew/ (modelo, valores, registro, "About" y tests) y ESTADO.md. No se toca el motor.
Cómo se probó: typecheck, tests y build de Trelew, Boston y Seattle; bake completo y comparación de tiles con la versión anterior; capturas.
```

## Checks del tramo 15 de la etapa 1, vuelta 2 (2026-12-26)
Resultado: **ok**. Fallos: 0. Avisos: 3.

Corridos con los comandos de la sección "Checks" de `CLAUDE.md`, contra `origin/main` (a505029). El tramo no cambia `package.json`, el lock ni `.npmrc`, así que no hizo falta `npm ci`. El diff sigue en 6 archivos.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 208 pasan y 1 saltado.
- `CITY=seattle` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan y 2 saltados; boston 64 pasan y 4 saltados.
- `CITY=trelew`, `CITY=seattle` y `CITY=boston npm run build`: ok en las tres.
- Claves con Betterleaks 2.0.3 (fuera del repo, subcomando `auto`), sobre una copia de los 6 archivos del diff y de `revisiones/`: sin hallazgos. Antes se comprobó con una clave sintética de prueba, que sí se detectó. Búsqueda de `password`, `pass`, `secret`, `token`, `api key` y `clave` en las líneas agregadas: ningún valor escrito a mano. Sin `.env` en el diff. Sin lecturas nuevas de variables de entorno.
- Cobertura: escenarios 26, 28 y 37 con tests (los bloques de la catedral, con su número en el título), y el de no encontrar el punto de la catedral ("el bake se detiene y la nombra"). Escenario 20: sus tests siguen. Escenario 32: revisión manual, no cuenta como faltante.
- Ruta: 6 archivos, por debajo del límite de 10. Ninguno de la lista de riesgo de la spec. Sin cambios en el motor. Se mantiene `PR`.
- Alcance: los 6 archivos están en la lista del tramo 15 de la spec.
- Propuesta de commit: primera línea `Nuevo: catedral María Auxiliadora con forma propia`, 51 caracteres, tipo válido.

Avisos:
- Ocho líneas nuevas con `skipIf` en `cities/trelew/tests/reconocible.test.ts`: siete dependen del Python local de `.geo/` y una del mapa generado. Fuera de esa máquina, esos tests se saltan sin fallar, y en el CI no corren. El patrón ya se usa en `main` (82 veces). Lo decide el revisor de Código.
- Tres líneas quitadas de un test que ya estaba en `main` (`cities/trelew/tests/reconocible.test.ts`): la lista de edificios con forma propia, la de ramas y el comentario de cabecera. Se cambian para incluir la catedral, lo que prevén los escenarios 11, 26, 28 y 32 de la spec.
- Del repo: `main` local está en 5e66d61 y `origin/main` en a505029. `revisiones/` sigue sin seguimiento y no figura en `.gitignore`: agregar los 6 archivos del tramo por nombre.

## Checks del tramo 15 de la etapa 1, vuelta 1 (2026-12-26)
Resultado: **ok**. Fallos: 0. Avisos: 4.

Corridos con los comandos de la sección "Checks" de `CLAUDE.md`. El repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, por la decisión ya en `main`. La comparación se hace contra `origin/main` (a505029), que tiene el tramo 9 mergeado. El tramo no cambia `package.json`, el lock ni `.npmrc`, así que no hizo falta `npm ci`.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 208 pasan y 1 saltado.
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `CITY=seattle` y `CITY=boston npm run build`: ok en las tres.
- Claves con Betterleaks 2.0.3 (fuera del repo, subcomando `auto`), sobre una copia de los 6 archivos del diff y de `revisiones/`: sin hallazgos. Antes se comprobó con una clave sintética de prueba, que sí se detectó. Búsqueda de `password`, `pass`, `secret`, `token`, `api key` y `clave` en las líneas agregadas: ningún valor escrito a mano. Sin `.env` en el diff. Sin lecturas nuevas de variables de entorno ni descargas.
- Cobertura: escenarios 20, 26, 28 y 37 con test (título con su número). Escenario 32: revisión manual, no cuenta como faltante.
- Ruta: 6 archivos, por debajo del límite de 10. Ninguno de la lista de riesgo de la spec. Sin cambios en el motor. Se mantiene `PR`.
- Alcance: los 6 archivos están en la lista de commit del tramo 15 de la spec.
- Propuesta de commit: `Nuevo: catedral María Auxiliadora con forma propia`, tipo válido, menos de 72 caracteres.

Avisos:
- `main` local está atrás: apunta a 5e66d61, y `origin/main` a a505029 (tramo 9 mergeado). No se tocó. Con `git diff main` salen 10 archivos y cambios del tramo 9; el tramo en sí son 6.
- Escenario 27 (y la última línea del 37, "si el punto falta, el bake se detiene y nombra la catedral"): no hay test nuevo con esos títulos para la catedral. El "Escenario 27" que existe viene de tramos anteriores. Lo decide el revisor de Código.
- `cities/trelew/tests/reconocible.test.ts` ya estaba en `main`: 272 líneas agregadas y ninguna quitada contra `origin/main`. Hay un bloque nuevo con `describe.skipIf(!baked)` ("Tramo 15 en el mapa generado"), que corrió aquí con el mapa generado.
- `revisiones/` sigue sin seguimiento y no figura en `.gitignore`. No entra en el commit: agregar los 6 archivos por nombre.

## Revisión del tramo 15 de la etapa 1, vuelta 1 (2026-12-26)
Decisión: **vuelve al Builder**. Tres bloqueantes, los tres de Código, comprobados y solo de tests. Seguridad, UX y UI aprobaron sin bloqueantes. Ninguno descartado.

**A corregir** (rutas dentro de `cities/trelew/`)
1. **Bloqueante** (Código). `tests/reconocible.test.ts:2577` y `:2614`: los títulos prometen rasgos del escenario 26 que ninguna aserción mira en las piezas. Comprobar sobre las piezas, no sobre `h`:
   - que el techo de la nave arranca en el alero de 8 m y que sus paredes son blancas;
   - que las tres puertas y los dos pares de ventanas terminan en arco;
   - que el pórtico mide 4 m (el borde del frente sube 0,1 m más, a propósito).

   Ver que el test falla con `rise=0` en las puertas (`bake/models.py:1209`) y dejar el modelo como estaba.
2. **Bloqueante** (Código). `tests/reconocible.test.ts:2639-2644`: "nada sale del ala más de 1,5 m" mira solo el oeste y el frente. Comprobar todos los lados contra el contorno de `plan['whole']`, con `within` (`:2044`) y las dos cosas en las mismas coordenadas.
3. **Bloqueante** (Código). Datos que ningún test lee: `'rest'` en `facts()` (`:2677`) y `top` en las piezas de la catedral (`:2463` y `:2466`). Quitarlos. El `out.rest` de `:2568` es otro y se queda.
4. Sugerencia (Código). `bake/models.py:1213`: llamar `draw_cross` a la función que dibuja la cruz, y en sus dos llamadas, para no confundirla con el producto vectorial de `:461`. Solo el nombre.

**Nada visible cambia:** el modelo se aprobó tal como se mostró. Sin bake ni capturas. Si una comprobación nueva se pone roja con el modelo de ahora, parar y avisar con los números: no aflojar el test ni tocar el modelo.

**Para decidir por la persona responsable** (textos en inglés que se ven en la aplicación; no frenan el tramo). Si da el ok antes de cerrar esta vuelta, entran aquí y UX vuelve a correr; si no, quedan en "Pendientes":
- `registry/map.json`, `limitations` de `modelled-buildings`: dice que el nombre sale de un punto de OpenStreetMap, pero el punto se llama "Maria Auxiliadora". Propuesta: "the point of OpenStreetMap inside it is called Maria Auxiliadora, and that it is the cathedral is local knowledge" (Seguridad).
- `city.json`, "About": la frase de la catedral no dice que es un modelo simplificado y se lee trabada. Propuesta: "The Catedral María Auxiliadora is a simplified model of one part of a larger block. Which part of the block is the cathedral, where it ends and its tower are estimated, and so are its heights, shape and colours." (UX). Obliga a ajustar el test del escenario 28, que busca la frase de ahora.

**Revisores de la vuelta 2:** solo Código. Seguridad, UX y UI valen de la vuelta 1, mientras no cambie nada visible.

**Ruta:** `PR`, 6 archivos, sin cambios en el motor ni riesgos que la spec no marque.

**Propuesta de commit:** revisada, vale como está (en la sección del tramo 15).

**Revisiones manuales que se suman** a las de la sección del tramo 15, también para la descripción del PR:
- En 375, 768 y 1280 px: tocar también la torre y los bordes del ala (frente, pórtico y costados), donde podría salir la ficha del resto o ninguna; que la ficha se lea entera y se cierre. Consola sin errores al girar y alejarse (UX; no se abrió el navegador).
- "About" con texto al 200 % y solo con teclado, sin desplazamiento horizontal (UX).
- Con tarjeta gráfica: las manchas oscuras alrededor de las puertas del pórtico y los gajos de distinto tono del rosetón (UI).
- Bloqueantes descartados: ninguno.

## Revisión del tramo 9 de la etapa 1, vuelta 3 (2026-12-26)
Decisión: **aprobado**, sin bloqueantes. Código confirmó resueltos los dos de la vuelta 2; Seguridad, UX y UI habían aprobado en la 1. Bloqueantes descartados en las tres vueltas: ninguno.

**Ruta:** `PR`, 10 archivos (en el límite), sin cambios en el motor ni riesgos que la spec no marque.

**Propuesta de commit:** revisada, vale como está (en la sección del tramo 9). Agregar los 10 archivos por nombre: `revisiones/` no entra.

**Revisiones manuales pendientes** (lista completa, para la descripción del PR)
- No se abrió el navegador en la revisión. En 375, 768 y 1280 px: tocar Artes Visuales, Turismo y el Regional; ver nombre, altura y que la ficha se lea entera y se cierre. Girar alrededor, con los árboles nuevos. Consola sin errores.
- "About" en los tres anchos, con texto al 200 % y solo con teclado.
- Con tarjeta gráfica: que la puerta de Turismo se distinga de la pared; las manchas oscuras bajo las galerías; el blanco del Regional y el marco de sus ventanas; que postes, riostras, baranda, mástil y ventanas no parpadeen.
- Parecido con las fotos (escenario 26). Turismo se modeló sin foto.
- De noche, los tres edificios quedan casi negros y sin ventanas encendidas, a diferencia de los vecinos.
- El árbol delante del cuerpo retirado de Artes Visuales tapa parte de esa galería (lo admite la spec).

**A "Pendientes":** la lámina del pórtico del Regional. Las tres sugerencias de Código y las de UX y UI ya estaban anotadas.

## Correcciones del tramo 9 de la etapa 1, vuelta 3 (2026-12-26)
**Hecho** (puntos de la revisión de abajo; no cambia nada visible)
- 1 y 2. `within` usa `outside` y cierra el contorno solo si llega abierto. Test nuevo, "within cuenta el margen igual con el contorno abierto o cerrado": con el `within` anterior falla con el contorno cerrado. Con el arreglo, las comprobaciones del mapa generado siguen en verde, sin tocar márgenes, `bake/`, modelos ni árboles.
- 3. Quitados del título el "cuenta solo los que quedan", el comentario y las aserciones `<= 100` y `> 50`, con el dato `drawn` que ya nadie leía.

**Revisores de la vuelta 3:** solo Código.

**Archivos:** `cities/trelew/tests/reconocible.test.ts` y `ESTADO.md`. El tramo sigue en 10.

**Verificación:** typecheck ok; trelew 198 pasan y 1 saltado, seattle 54 (2 saltados) y boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Sin bake ni capturas. Falta la búsqueda de claves (checks).

**Propuesta de commit:** sin cambios (en la sección del tramo 9).

**Revisiones manuales:** las mismas de antes.

## Revisión del tramo 9 de la etapa 1, vuelta 2 (2026-12-26)
Decisión: **vuelve al Builder**. Los dos bloqueantes de la vuelta 1 están resueltos. Hay dos nuevos en la misma función del test: uno de Código, comprobado, y uno del Approver. Ninguno descartado.

**A corregir** (solo `cities/trelew/tests/reconocible.test.ts`)
1. **Bloqueante** (Código). `:2047-2059`: `within` vuelve a escribir el punto en polígono y la distancia al contorno que ya hace `outside` (`:2533`). Dejar la cuenta solo en `outside` y que `within` la use.
2. **Bloqueante** (Approver, visto al comprobar el 1; leído, no corrido). Con un contorno cerrado (primer punto igual al último), `within` divide 0 por 0 en la primera vuelta del bucle, la distancia queda en `NaN` y el margen no cuenta: solo da verdadero para los puntos de adentro. Los contornos del mapa generado vienen cerrados (`exterior.coords`), así que hay comprobaciones que no pueden fallar:
   - `:2439`: no detecta un árbol fuera de la franja cuya copa entra en ella.
   - `:2403` y `:2406`: `close` ya descarta todo lo que está fuera del contorno, y "dentro de su contorno" pasa siempre.

   Al resolver el 1, cerrar el anillo solo si llega abierto (`:2095`, `:2135` y `:2295` lo pasan abierto): cerrar uno ya cerrado repite el `NaN` en `outside`. Sumar una comprobación corta con el mismo contorno abierto y cerrado, y un punto afuera, dentro del margen y pasado el margen; ver que falla con el `within` de ahora.
3. Sugerencia (Código). `:314` y `:326-328`: quitar del título "y cuenta solo los que quedan", el comentario y las aserciones `<= 100` y `> 50`. Ya lo prueba el test de `:333`.

**Parar y avisar si** al arreglarlo se pone rojo un test del mapa generado: no aflojar márgenes ni tocar `bake/`, los modelos o los árboles. Las capturas están aprobadas y nada visible puede cambiar: lo decide la persona responsable, con los números (qué edificio, cuántos árboles o vértices y por cuánto).

**Sin bake ni capturas.** El tramo sigue en 10 archivos.

**Revisores de la vuelta 3:** solo Código. Seguridad, UX y UI valen de la vuelta 1.

**Ruta:** `PR`, 10 archivos, sin cambios en el motor.

**Propuesta de commit:** vale como está (en la sección del tramo 9).

**Revisiones manuales:** las de la sección del tramo 9 y las de la revisión de la vuelta 1, sin cambios. Bloqueantes descartados: ninguno.

## Correcciones del tramo 9 de la etapa 1, vuelta 2 (2026-12-26)
**Decisión de la persona responsable (2026-12-26):** aprobó la tercera tanda de capturas tal como está, con sus valores estimados (escenario 32), después de que se le propusiera subir las ventanas de Turismo y quitar la franja clara de Artes Visuales. No se hace ninguna de las dos y no se rehacen capturas: las dos quedan en "Pendientes". El césped va en un tramo aparte.

**Hecho** (puntos de la revisión de abajo; no cambia nada visible)
- 1. Test nuevo del escenario 38 con el tope al límite: faltan 5 y se quitan 2, así que planta 7 y quedan 100. Sin `need += lost` planta 5 y quedan 98: falla.
- 2. Un solo ayudante, `drawnTrees()`, junto a `each()`, con la altura. Lo usan el predio, los museos y la glorieta.
- 3. Puestas las dos comas en `coverage` de `registry/map.json`.
- 4. No se hace (decisión de arriba).
- 5. Test nuevo del escenario 39: cada vidrio del Regional, con su marco, entra entero en un tramo de pared, y ninguno de los anchos queda detrás de una columna. Se vio que falla con una ventana cruzando una esquina y con columnas más anchas.

**Revisores de la vuelta 2:** solo Código (UI no vuelve a correr porque no cambia nada visible).

**Archivos:** `tests/reconocible.test.ts` y `registry/map.json` (en `cities/trelew/`) y `ESTADO.md`. El tramo sigue en 10.

**Verificación:** typecheck ok; trelew 197 pasan y 1 saltado, seattle 54 (2 saltados) y boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. No se repitió el bake: no cambia nada de `bake/`. Falta la búsqueda de claves (checks).

**Propuesta de commit:** sin cambios (en la sección del tramo 9).

**Revisiones manuales:** las de la sección del tramo 9 y las que suma la revisión de la vuelta 1.

## Revisión del tramo 9 de la etapa 1, vuelta 1 (2026-12-26)
Decisión: **vuelve al Builder**. Dos bloqueantes, los dos de Código y comprobados. Seguridad, UX y UI aprobaron sin bloqueantes. Ninguno descartado.

**A corregir** (rutas dentro de `cities/trelew/`)
1. **Bloqueante** (Código). `tests/reconocible.test.ts:312-343`: el test dice que cuenta para el tope solo los árboles que quedan, pero en el predio inventado nunca se llega al tope de 100: fuera de la franja quedan unos 5.300 m² y a 8 m no entran tantos. Pasaría igual sin `need += lost` (`bake/green.py:173-175`). Sumar un caso donde el tope limite y la cuenta sea exacta; por ejemplo, muchos árboles ya existentes y juntos, dos de ellos en la franja, para que falten pocos. Ver que falla al quitar `need += lost`.
2. **Bloqueante** (Código). `tests/reconocible.test.ts:361-365` y `:2405-2410`: la lectura de los árboles de los tiles `t` en metros locales está escrita dos veces. Dejar un solo ayudante junto a `each()` (`:2556`), que devuelva también la altura, y usarlo en los dos. La misma cuenta está en `:2002-2009` (tramo 8): usarlo también ahí, sin cambiar lo que comprueba.
3. Sugerencia (Código, Seguridad, UX y UI). `registry/map.json:102`: en `coverage` faltan las comas después de "(Banco Nación in OpenStreetMap)" y de "(La Glorieta)".
4. Sugerencia (UI). `bake/models.json`, `window` de `turismo`: el piso y la puerta subieron 0,23 m y las ventanas no, así que la baranda las tapa casi enteras y parecen ranuras. Subirlas lo mismo: `[1.1, 1.03, 2.23]`. Tienen que seguir por debajo del techo de la galería (2,4 m). Si algo no cierra, dejar el valor de antes y anotarlo.
5. Sugerencia (Código). `tests/reconocible.test.ts:2238`, escenario 39: falta comprobar que ninguna ventana del Regional quede cortada por una esquina o por un poste del pórtico. Solo el test: el edificio está aprobado y no se toca.

**Capturas** (UI; lista del tramo 9 en la spec). Rehacer las de Turismo de frente y de cerca, y las del predio donde se note el cambio. Sumar las que faltan en la tercera tanda: Artes Visuales y Turismo a media distancia, de tarde y de noche, y el predio a la altura de la calle, antes y después.

**Bake y comparación:** solo pueden cambiar las ventanas de Turismo (`b`, `m` y los `l` de siempre). El Regional, Artes Visuales, los otros cinco modelos y todos los árboles tienen que salir iguales. Si cambia otra cosa, parar y avisar. No tocar nada fuera de estos puntos ni sumar archivos: el tramo está en el límite de 10.

**Si la persona responsable pide cambios sobre la tercera tanda** antes de cerrar esta vuelta, entran aquí.

**Revisores de la vuelta 2:** Código. Seguridad, UX y UI no vuelven a correr, mientras no cambien descargas, "About", la ficha ni nada visible (actualizado el 2026-12-26, al no tocarse las ventanas de Turismo).

**Ruta:** `PR`, 10 archivos. Nada de la lista de riesgo que la spec no marque; sin cambios en el motor.

**Propuesta de commit:** revisada, vale como está (en la sección del tramo 9).

**Revisiones manuales que se suman** a las de la sección del tramo 9, también para la descripción del PR:
- Con tarjeta gráfica: si la puerta de Turismo se distingue de la pared; en las capturas casi no se separa (UI y UX). Si sigue apagada, aclararla o sumarle un marco claro.
- Tocar Artes Visuales, Turismo y el Regional en 375, 768 y 1280 px: nombre, altura y que la ficha se lea entera y se cierre. Girar alrededor, con los árboles nuevos; consola sin errores (UX; no se abrió el navegador).
- "About" con texto al 200 % y solo con teclado (UX).
- De noche, los tres edificios quedan casi negros y sin ventanas encendidas, a diferencia de los vecinos (UX y UI).
- Bloqueantes descartados: ninguno.

## Segundo ajuste del tramo 9 de la etapa 1 (2026-12-26, rama `nuevo/museos`): hecho, sin el césped
La persona responsable vio la segunda tanda de capturas y aprobó todas las propuestas. El detalle está en la spec ("El predio de Artes Visuales y la Dirección de Turismo", "Notas para construir" y escenarios 21, 26, 28, 38 y 39).

**Decisiones**
- Museo Regional: aprobado tal como está. No se toca.
- Árboles: la opción A y la B juntas. Uno delante de cada edificio primero, y ninguno donde `models.py` quita después. Siguen los 8 m y el tope de 100 por hectárea.
- Césped estimado en el suelo del predio, si entra. Si no, no frena el tramo.
- Turismo: frente a Mitre y techo a cuatro aguas con hastial chico, confirmados (conocimiento local). Alturas, estimadas.
- Una puerta simple color madera al centro, bajo la galería, en Artes Visuales (cuerpo principal) y en Turismo. Estimadas.

**A hacer por el Builder** (rutas dentro de `cities/trelew/`), con los tests primero
- [x] **1. Árboles** (`bake/green.py`). Descontar del lugar donde se sortea la misma zona que despeja `models.py`, sin bajar el tope de 31; plantar primero uno delante de cada edificio; completar. Contar solo los que quedan dibujados. Si no entran 31, dejar el máximo y anotar cuántos. Resuelve el test rojo del escenario 38, sin aflojarlo: la condición de "más de 4" pasa a 31 o al máximo comprobado.
- [x] **2. Puertas** (`bake/models.py`, `bake/models.json`). Sin ventana, poste ni baranda delante. En Turismo, cantidad impar de tramos entre postes.
- [x] **3. Piso de la galería de Turismo.** Buscar la causa y completarlo en todo el largo.
- [ ] **4. Césped** (no entró, ver "Pendientes"; `bake/green.py`, una línea en `bake.sh` entre `canopy.py` y `world.sh`, y la marca en `bake/exceptions.json`). Material `grass`. Comprobar que no cambia ningún árbol y mirar si el terreno lo muerde. Si no entra, sacarlo entero y anotarlo en "Pendientes".
- [x] **5. Textos** (`registry/map.json`, `city.json` y comentario de `bake.sh`). Frente y techo de Turismo, conocimiento local; puertas, estimadas; césped, con registro propio, y en "About" dentro del párrafo de los simulados.
- [x] **6. Tests.** Ajustar 21 (césped del predio), 28 (texto de Turismo), 38 y 39. No aflojar los del Regional.
- [x] **7. Bake y comparación.** Iguales: el Regional, los otros cinco modelos y los árboles a más de 10 m del predio. En los tiles `g`, comparar sin el byte `rnd`.
- [x] **8. Tercera tanda de capturas** (lista en el tramo 9 de la spec) y actualizar la sección "Tramo 9, construido", con los números y la propuesta de commit.

**Parar y avisar si:** no entra ningún árbol delante de uno de los dos edificios, el piso de Turismo tiene que subir más de 0,5 m, hace falta el archivo 11 (salvo por el césped, que se deja afuera) o cambia un modelo ya aprobado.

**Archivos:** los mismos 10.

## Cambios pedidos en el tramo 9 de la etapa 1 (2026-12-25, rama `nuevo/museos`): hechos
La persona responsable vio las capturas, aprobó las propuestas y sumó dos pedidos: la Dirección de Turismo y más árboles en el predio. El detalle está en la spec ("Qué se verá de cada edificio", "El predio de Artes Visuales y la Dirección de Turismo" y escenarios 21, 26, 28, 38 y 39).

**A hacer por el Builder** (rutas dentro de `cities/trelew/`), con los tests primero
- [x] **1. Predio, primero porque es lo más incierto.** Sumar la excepción a `wooded` en `bake/exceptions.json` y armar el polígono en `bake/green.py` con los ways 1460947371, 156538369, 823628708 y 823628714. Comprobar que cierra, que contiene los dos edificios y cuántos árboles admite. Misma regla que las plazas. No tocar `bake/canopy.py`.
- [x] **2. Franjas despejadas.** Artes Visuales: solo el ancho del hastial principal. Turismo: los 8 m centrales. Las dos, de 12 m de fondo. La del Regional no cambia. Tiene que quedar al menos un árbol entre cada uno de los dos edificios y Mitre.
- [x] **3. Dirección de Turismo** (way 187764940) en `bake/models.py` y `bake/models.json`: estilo de Artes Visuales, más chica, techo a cuatro aguas con hastial hacia Mitre. Valores en la spec, todos `local knowledge` y estimados.
- [x] **4. Ventanas propias.** Regional: anchas, bajas y en arco rebajado, y puerta en el pórtico. Artes Visuales: simples y rectangulares, bajo la galería. Ninguna pared de los tres edificios lleva las ventanas del motor.
- [x] **5. Frentes de los museos:** el origen de `frontBearing` pasa a `local knowledge`; `estimated` sigue en `true`, por el ángulo.
- [x] **6. Textos.** `registry/map.json` (`estimated-trees` y `modelled-buildings`) y "About": sumar Turismo y el predio, y dejar de decir que el frente de los museos es estimado. Los árboles del predio van en el párrafo de "About" que ya habla de los simulados. Actualizar el comentario de `bake.sh`.
- [x] **7. Tests:** escenarios 38 y 39 nuevos; ajustar 21, 26, 27 y 28. Cambian a propósito los que esperan ventanas del motor en los museos y el texto del frente estimado.
- [x] **8. Bake y comparación:** los otros cinco modelos, iguales; los árboles a más de 10 m del predio, iguales, salvo los que ya se quitaban junto al Regional.
- [x] **9. Capturas nuevas** (lista en el tramo 9 de la spec), con los seis supuestos de la sección 9 de la spec para confirmar.
- [x] **10. Actualizar** la sección de abajo, que describe la primera versión, y la propuesta de commit con los números finales.

**Parar y avisar si:** el predio no cierra, no queda ningún árbol delante de uno de los dos edificios, hace falta el archivo 11 o cambia un modelo ya aprobado.

**Archivos (10, en el límite):** los 7 de abajo más `bake/green.py`, `bake/exceptions.json` y la spec.

## Tramo 9 de la etapa 1, construido (2026-12-26, rama `nuevo/museos`)

### Segundo ajuste
- **Árboles:** quedan dibujados 31 en el predio (antes, 20): 29 estimados, 1 de la fuente de copas y 1 de OpenStreetMap. Ningún estimado se quita después. Delante de Artes Visuales (cuerpo retirado y segundo hastial) hay 2 y delante de Turismo, 1. No se planta donde `models.py` quita, se planta primero uno delante de cada edificio y solo cuentan los que quedan. No hizo falta rehacer el relleno. El test del escenario 38 pide 31, sin aflojarlo.
- **Puertas:** una color madera al centro del cuerpo principal de Artes Visuales (1,2 x 2,1 m) y otra en Turismo (1,1 x 2,1 m), estimadas, sin ventana, poste ni baranda delante. Turismo pasa de 6 a 7 tramos.
- **Piso de Turismo:** la causa era el desnivel: hacia el extremo izquierdo el terreno sube 0,39 m sobre la altura tomada en el centro, y el piso estaba a 0,25 m. Sube a 0,48 m (0,23 m más). Artes Visuales sigue en 0,25 m.
- **Césped: no entró.** Se probó con un bake: el terreno lo muerde a la vista (un 25 % de la superficie queda por debajo y un 8 % más de 6 cm, hasta 16 cm), con una mancha grande detrás de Turismo y cuñas delante de Artes Visuales. Se quitó entero: código, línea de la receta, marca, registro, "About" y tests.
- **Textos:** registro y "About" dicen que el frente y el techo a cuatro aguas de Turismo son conocimiento local, y que alturas, medidas, aberturas y las dos puertas son estimadas.

### Qué tiene el tramo
- **Predio:** `bake/green.py` arma el polígono con los cuatro ways, retirado de cada calle media calzada más 2 m. Excepción en `bake/exceptions.json`, con los dos edificios que se despejan. Si faltan algunos de los ways o las líneas no cierran, el bake se detiene; un extracto sin ninguno se lee igual.
- **Franjas:** Artes Visuales, el ancho del hastial principal; Turismo, 8 m al centro; Regional, todo el frente.
- **Dirección de Turismo** (way 187764940, se busca por su nombre): techo a cuatro aguas con hastial hacia Mitre, galería, puerta y ventanas.
- **Ventanas propias** en los tres, lisas, sin las del motor. Regional: en arco rebajado y puerta en el pórtico.

**Verificación:** typecheck ok; trelew 195 pasan y 1 saltado, seattle 54 (2 saltados) y boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks).

**Mapa:** 7.872.890 bytes (antes del ajuste, 7.872.712). Contra los tiles de antes: el Regional y los cinco modelos ya mergeados salen iguales en `b`, `m` y `l`; `g` y `f`, iguales; a más de 10 m del predio no cambia ningún árbol, y fuera del predio los simulados y los de la fuente son los mismos. Cambian Artes Visuales (`b`), Turismo (`b` y `m`), los árboles del predio y algunos `l` (ver "Pendientes").

**Archivos (10):** `bake.sh`, `bake/models.py`, `bake/models.json`, `bake/green.py`, `bake/exceptions.json`, `registry/map.json`, `city.json` y `tests/reconocible.test.ts` (todos en `cities/trelew/`), la spec y `ESTADO.md`.

### Capturas (escenario 32): aprobadas el 2026-12-26
La persona responsable aprobó la tercera tanda tal como está, con los valores estimados.

Fuera del repo: el predio a media distancia, desde arriba, de tarde y de noche; Artes Visuales y Turismo de frente y de cerca, con la puerta. El Museo Regional quedó aprobado en la segunda tanda y sale igual.

### Revisiones manuales pendientes
- Parecido con las fotos (escenario 26). Con dibujo por software el blanco del Regional se ve gris y el marco gris de sus ventanas casi no se distingue de la pared.
- Las paredes bajo las galerías se ven oscuras y con manchas de sombra, y la puerta, apagada: mirar con tarjeta gráfica. También que postes, riostras, baranda, mástil y ventanas no parpadeen.
- En la vista de frente de Artes Visuales, el árbol delante del cuerpo retirado tapa parte de esa galería (es el que pide el escenario 38).
- Tocar Artes Visuales y Turismo: no se repitió en esta tanda.
- "About" y la ficha en 375, 768 y 1280 px: no se miraron (la ficha, solo en 1280 y en la primera y la segunda tanda).

### Pendiente menor
- Dentro del pórtico del Regional queda una lámina de 2 cm (viene de la primera versión). Quitarla dejaba sin pared el hastial izquierdo, así que no se cambió.

### Propuesta de commit
```
Nuevo: museos y Dirección de Turismo con forma propia

Por qué: eran bloques lisos; se reconocen por su galería, sus hastiales, sus chimeneas, sus puertas y sus ventanas. La Dirección de Turismo sigue el estilo de Artes Visuales, estimada sin foto. El predio que comparten suma árboles simulados, por conocimiento local.
Zonas: cities/trelew/ (modelos, valores, árboles estimados, excepciones, registro, "About", comentario de la receta y tests), la spec y ESTADO.md. No se toca el motor.
Cómo se probó: typecheck, tests y build de Trelew, Boston y Seattle; bake completo y comparación de tiles con la versión anterior; capturas.
```

## Checks del tramo 9 de la etapa 1, vuelta 3 (2026-12-26)
Resultado: **ok**. Fallos: 0. Avisos: 4.

Corridos con los comandos de la sección "Checks" de `CLAUDE.md`, después de las correcciones de la vuelta 3 de revisión. El repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, por la decisión ya en `main`. El tramo no cambia `package.json`, el lock ni `.npmrc`, así que no hizo falta `npm ci`.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 198 pasan y 1 saltado, el del escenario 29, como en las vueltas anteriores.
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok en las tres.
- Claves con Betterleaks 2.0.3 (fuera del repo, subcomando `auto`), sobre una copia de los 10 archivos del diff y de `revisiones/`: sin hallazgos. Antes se comprobó con una clave sintética de prueba, que sí se detectó. Búsqueda de `password`, `pass`, `secret`, `token` y `api key` en las líneas agregadas de `cities/`: ninguna. Sin `.env` en el diff.
- Cobertura: escenarios 2, 20, 21, 26, 27, 28, 38 y 39 con test (título con su número). Escenario 32: revisión manual, no cuenta como faltante.
- Ruta: 10 archivos, en el límite (no lo pasa). Ninguno de la lista de riesgo que la spec no marque. Se mantiene `PR`.
- Alcance: los 10 archivos están en la lista de commit del tramo 9 de la spec.
- Propuesta de commit: `Nuevo: museos y Dirección de Turismo con forma propia`, 54 caracteres, tipo válido.

Avisos:
- Test existente modificado: `cities/trelew/tests/reconocible.test.ts` ya estaba en `main`: 593 líneas agregadas y 12 quitadas. Las quitadas son la lista de specs y de ramas, comentarios y el bloque `close`, que pasa al ayudante `drawnTrees`. No se borra ningún test. Lo decide el revisor de Código.
- Pruebas nuevas con `skipIf`: 21 bloques, que dependen de que exista Python o del mapa generado. Aquí corrieron.
- CI: la matriz corre con Node 22 y 20.19; aquí se corrió con Node 22.24. No se corrió con 20.19.
- `revisiones/` sigue sin seguimiento y no figura en `.gitignore`. No entra en el commit: agregar los 10 archivos por nombre.

## Checks del tramo 9 de la etapa 1, vuelta 2 (2026-12-26)
Resultado: **ok**. Fallos: 0. Avisos: 3.

Corridos con los comandos de la sección "Checks" de `CLAUDE.md`. El repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, por la decisión ya en `main`. El tramo no cambia `package.json`, el lock ni `.npmrc`, así que no hizo falta `npm ci`.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 197 pasan y 1 saltado.
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `CITY=seattle` y `CITY=boston npm run build`: ok en las tres.
- Claves con Betterleaks 2.0.3 (fuera del repo, subcomando `auto`), sobre una copia de los 10 archivos del diff y de `revisiones/`: sin hallazgos. Antes se comprobó con una clave sintética de prueba, que sí se detectó. Búsqueda de `password`, `pass`, `secret`, `token` y `api key` en las líneas agregadas de `cities/`: ninguna. Sin `.env` en el diff. Sin lecturas nuevas de variables de entorno.
- Cobertura: escenarios 2, 20, 21, 26, 27, 28, 38 y 39 con test (título con su número). Escenario 32: revisión manual, no cuenta como faltante.
- Ruta: 10 archivos, en el límite (no lo pasa). Ninguno de la lista de riesgo que la spec no marque. Se mantiene `PR`.
- Propuesta de commit: `Nuevo: museos y Dirección de Turismo con forma propia`, 54 caracteres, tipo válido.

Avisos:
- Test existente modificado: `cities/trelew/tests/reconocible.test.ts` ya estaba en `main`: 595 líneas agregadas y 12 quitadas. Las quitadas son la lista de specs y de ramas que el tramo amplía, comentarios, y el bloque `close` del tramo 8, que pasa al ayudante `drawnTrees`. No se borra ningún test. Lo decide el revisor de Código.
- Pruebas nuevas con `skipIf`: 21 bloques agregados, que dependen de que exista Python o del mapa generado. Aquí corrieron.
- `revisiones/` sigue sin seguimiento y no figura en `.gitignore`. No entra en el commit: agregar los 10 archivos por nombre.

**Revisores que siguen:** Código. Seguridad, UX y UI no vuelven a correr (spec, sección 6, vuelta 2).

## Checks del tramo 9 de la etapa 1, vuelta 1 (2026-12-26)
Resultado: **ok**. Fallos: 0. Avisos: 4.

Corridos con los comandos de la sección "Checks" de `CLAUDE.md`. El repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, por la decisión ya en `main`. El tramo no cambia `package.json`, el lock ni `.npmrc`, así que no hizo falta `npm ci`.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 195 pasan y 1 saltado, como en el tramo 8.
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok en las tres.
- Claves con Betterleaks 2.0.3 (fuera del repo, subcomando `auto`), sobre una copia de los 10 archivos del diff y de `revisiones/`: sin hallazgos. Antes se comprobó con una clave sintética de prueba, que sí se detectó. Búsqueda de `password`, `pass`, `secret` y `token` en las líneas agregadas: ningún valor escrito a mano. Sin `.env` en el diff. Sin lecturas nuevas de variables de entorno. Sin cambios en el motor, ni en `package.json`, el lock o `.npmrc`.
- Cobertura: escenarios 2, 20, 21, 26, 27, 28, 38 y 39 con test (título con su número). Escenario 32: revisión manual, no cuenta como faltante.
- Ruta: 10 archivos, en el límite (no pasa de 10). Ninguno de la lista de riesgo que la spec no marque. Se mantiene `PR`.
- Alcance: los 10 archivos están en la lista de commit del tramo 9 de la spec.
- Propuesta de commit: `Nuevo: museos y Dirección de Turismo con forma propia`, 54 caracteres, tipo válido.

Avisos:
- Test existente modificado: `cities/trelew/tests/reconocible.test.ts` ya estaba en `main`. Contra `main`: 551 líneas agregadas y 4 quitadas. Las quitadas son listas y comentarios que este tramo amplía (la lista de specs, la de ramas, el comentario de cabecera y el de la glorieta). No se borra ningún test. Lo decide el revisor de Código.
- Pruebas nuevas con `skipIf`: 19 bloques, que dependen de que exista Python o del mapa generado. Los del mapa generado corrieron en la corrida de trelew. Lo decide el revisor de Código.
- Capturas: la tercera tanda (escenario 32) sigue pendiente de aprobación de la persona responsable. El tramo no se commitea hasta que la apruebe.
- `revisiones/` sigue sin seguimiento y no figura en `.gitignore`. No entra en el commit: agregar los 10 archivos por nombre.

**Revisores que siguen:** Código, Seguridad, UX y UI (spec, sección 6; el tramo 9 no tiene excepción).

## Tramo 8 de la etapa 1: glorieta de la Plaza Independencia (2026-12-24, rama `nuevo/glorieta`)
Forma propia en `bake/models.py`. Reemplaza el bloque de OpenStreetMap 823661320 ("La Glorieta"). No se toca el motor y no hay dependencias, variables ni fuentes nuevas.

**Posición, como dice la spec:** el círculo se calcula sobre los senderos (way 823661326): 24 de sus 30 puntos caen en un círculo de 9,88 m de radio (desvío máximo 4 cm). Su centro queda a 0,48 m del centroide de la plaza (way 823661319). Los otros 6 puntos son una panza hacia el este.

**Contorno en OpenStreetMap: corregido en la spec el 2026-12-24.** La spec decía que no existía, y sí: es el way 823661320, con nombre, cinco lados y unos 90 m². Su centro está a unos 4,5 m del de los senderos y sobresale del círculo. De él se usan el nombre y la superficie, como referencia del tamaño.

**Decidido por la persona responsable (2026-12-24)**
- La glorieta va en el centro de los senderos, no sobre ese contorno.
- La escalera mira hacia el lado de Rivadavia: es conocimiento local, ya no un supuesto.
- Aprobadas la regla que quita 5 árboles (los que caen encima y los que la tapan de frente), la forma, los valores estimados y las capturas (escenario 32).

**Origen de `frontBearing`:** es el punto 1 de la revisión de la vuelta 1. `estimated` sigue en `true`, porque el ángulo exacto es estimado. Los textos de `registry/map.json` y "About" no se tocan en esta vuelta.

**Qué se ve:** plataforma gris octogonal de 1 m con escalera de cuatro escalones y dos pilares; ocho postes crema; viga; baranda simple; techo rojo ancho (alero 5 m); frontón claro sobre la entrada; cuerpo octogonal angosto; aguja roja en dos quiebres hasta 10 m y mástil hasta 12 m.

**Estimado y no dicho en la spec** (en `models.json`):
- Planta octogonal. Radios: plataforma 5,65 m (90 m², como el contorno de OpenStreetMap), postes 5 m, techo 5,5 m. Proporciones leídas a ojo de la foto.
- La escalera mira a 64 grados (este-noreste), perpendicular a un lado de la plaza y en línea con un sendero. Ningún dato abierto lo dice: el lado lo confirmó la persona responsable. En `models.json` figura como `"origin": "local knowledge"`, estimado.
- El mástil llega a 12 m, sobre la aguja de 10 m.
- Postes de 0,3 m, más gruesos que los reales, para que no desaparezcan de lejos.

**Árboles:** se quitan 5 de los 455 del tile: ninguna copa queda sobre la glorieta ni sobre una franja despejada de 45 m delante de la escalera (`openFront`), que era necesaria porque un árbol en el eje la tapaba de frente. La regla está en `bake/models.py` y tiene test. Algunos pueden venir de la fuente de copas y no ser estimados.

**Ficha:** dice "La Glorieta" y 10 m. A lo lejos (tiles `l`) el motor ya no guardaba este edificio y sigue igual.

**Tests** (`reconocible.test.ts`): escenarios 26, 27 y 28 con datos inventados y sobre el mapa generado. La rama se sumó a la del escenario 20 y `glorieta` a la lista de modelos del escenario 28.

**Verificación:** typecheck ok; trelew 169 pasan y 1 saltado; seattle 54 (2 saltados) y boston 64 (4 saltados), con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks).

**Mapa:** la carpeta generada pasa de 7.853.329 a 7.855.667 bytes. Salón San David, Capilla, Municipalidad y Banco salen idénticos, triángulo por triángulo, en `b` y `m`. Cambian `b`, `m` y `t` `0_-1`; los `l` cambian entre corridas (ver "Pendientes").

**Archivos (8):** `bake.sh` (solo el comentario de cabecera), `bake/models.py`, `bake/models.json`, `registry/map.json`, `city.json`, `tests/reconocible.test.ts` (todos en `cities/trelew/`), la spec y `ESTADO.md`.

### Capturas (escenario 32): aprobadas el 2026-12-24
Fuera del repo: antes y después, de frente como la foto, de cerca, por debajo del techo, media distancia, lejos, planta, tarde, noche y, del después, al tocarla.

### Revisiones manuales pendientes
- Parecido con la foto (escenario 26), incluido el tono crema, que en sombra se ve apagado.
- De noche el techo se ve borravino oscuro (ya conocido).
- En un equipo con tarjeta gráfica: que postes, baranda y mástil no parpadeen (se miró solo con dibujo por software).
- "About" en 375, 768 y 1280 px, con texto al 200 % y solo con teclado: no se miró.
- La ficha dice "Footprint: OpenStreetMap and Overture", texto general que en la glorieta no es exacto (lo aclara "About").
- Con tarjeta gráfica: si sigue la mancha oscura del faldón rojo junto al frontón (UI; puede ser la sombra del dibujo por software).
- Tocar la glorieta en el techo, entre los postes, en la plataforma, en la escalera y en la aguja, en 375, 768 y 1280 px: nombre, altura y que la ficha se lea entera y se cierre. Girar alrededor y alejarse; consola sin errores (UX; no se abrió el navegador).
- Bloqueantes descartados: ninguno.

### Propuesta de commit
```
Nuevo: glorieta de la Plaza Independencia con forma propia

Por qué: era un bloque liso de ventanas; es uno de los lugares que más se reconocen de Trelew.
Zonas: cities/trelew/ (modelo, valores, registro, "About" y tests), la spec (corrige que la glorieta sí tiene contorno en OpenStreetMap) y ESTADO.md. No se toca el motor. Se quitan 5 árboles que la atravesaban o tapaban su frente. De paso, frontones, bordes y escaleras comparten código con los otros modelos.
Cómo se probó: typecheck, tests y build de trelew, seattle y boston; mapa generado y visto en local; los otros cuatro modelos salen idénticos.
```

## Correcciones del tramo 8 de la etapa 1, vuelta 3 (2026-12-24)
Los tres puntos de la vuelta 2 están hechos. Es orden interno: no cambia nada visible.

1. El bucle de balaustres queda en `range(1, count + 1)`, sin el `if`.
2. La capilla y la municipalidad arman su cara una sola vez y la usan en los dos lugares.
3. El contorno inventado de la prueba de la glorieta tiene un solo nombre, `footprint`.

No hay tests nuevos: ninguno de los tres cambia el comportamiento.

**Comparación contra los tiles de antes:** `b`, `m`, `t`, `g` y `f` salen iguales byte a byte; con eso, los balaustres son los mismos. 5 de los 13 `l` cambian en el archivo, sin cambiar de tamaño, y `shore.bin.gz` y la versión en `meta.json` cambian como en cada bake (ver "Pendientes"). No hay capturas nuevas.

**Archivos:** `bake/models.py` y `tests/reconocible.test.ts` (en `cities/trelew/`) y `ESTADO.md`.

**Verificación:** typecheck ok; trelew 170 pasan y 1 saltado, seattle 54 (2 saltados) y boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks).

## Revisión del tramo 8 de la etapa 1, vuelta 3 (2026-12-24)
Decisión: **aprobado**. La persona responsable autorizó commit, push y PR el 2026-12-25. Sin bloqueantes ni sugerencias. Código aprobó en esta vuelta, con lo de la vuelta 2 resuelto; Seguridad, UX y UI valen de la vuelta 1, porque no cambió nada visible, ni textos ni descargas. Ningún bloqueante descartado en las tres vueltas.

**Ruta:** `PR`, 8 archivos. Nada de la lista de riesgo que la spec no marque; sin cambios en el motor.

**Propuesta de commit:** revisada, vale como está (en la sección del tramo 8). `revisiones/` no entra: agregar los 8 archivos por nombre.

**Revisiones manuales pendientes:** las de la sección del tramo 8. Van también en la descripción del PR.

**Pendientes:** se corrige el de `facade.along`, que ya se probó. No se anota la línea repetida en `_prism` que cita Código fuera del tramo: aparece una sola vez en `models.py`.

## Checks del tramo 8 de la etapa 1, vuelta 3 (2026-12-24)
Resultado: **ok**. Fallos: 0. Avisos: 3.

Corridos con los comandos de la sección "Checks" de `CLAUDE.md`. El repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, por la decisión ya en `main`. El tramo no cambia `package.json`, el lock ni `.npmrc`, así que no hizo falta `npm ci`.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 170 pasan y 1 saltado, el del escenario 29, como en las vueltas anteriores.
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok en las tres.
- Claves con Betterleaks 2.0.3 (fuera del repo, subcomando `auto`), sobre una copia de los 8 archivos del diff y de `revisiones/`: sin hallazgos. Antes se comprobó con una clave sintética de prueba, que sí se detectó. Búsqueda de `password`, `pass`, `secret`, `token`, `api key` y `clave` en las líneas agregadas: ningún valor escrito a mano. Sin `.env` en el diff. Sin lecturas nuevas de variables de entorno.
- Cobertura: escenarios 20, 26, 27 y 28 con test (título con su número). Escenario 32: revisión manual, no cuenta como faltante.
- Ruta: 8 archivos, por debajo del límite de 10. Ninguno de la lista de riesgo de la spec. Sin cambios en el motor. Se mantiene `PR`.
- Alcance: los 8 archivos están en la lista de commit del tramo 8 de la spec. En `city.json` cambia solo `text.more`, y en `bake.sh`, solo el comentario de cabecera.
- Propuesta de commit: `Nuevo: glorieta de la Plaza Independencia con forma propia`, 58 caracteres, tipo válido.

Avisos:
- Test existente modificado: `cities/trelew/tests/reconocible.test.ts` ya estaba en `main` (la spec lo llama nuevo). Contra `main`: 4 líneas quitadas y 244 agregadas. Las quitadas son la lista de ramas del escenario 20, la lista de modelos del escenario 28, la comparación de las claves de `specs` y el bucle de origen de `values`. Las tres primeras vuelven a aparecer con `glorieta`, y el bucle de origen, con la misma comprobación en otra línea. Lo decide el revisor de Código.
- Pruebas nuevas con `skipIf`: 7. Ninguna saltó en esta corrida. Lo decide el revisor de Código.
- `revisiones/` sigue sin seguimiento en la raíz y no figura en `.gitignore`. No entra en el commit, pero un `git add .` lo sumaría.

## Revisión del tramo 8 de la etapa 1, vuelta 2 (2026-12-24)
Decisión: **vuelve al Builder**. Un bloqueante, de Código y comprobado. Lo pedido en la vuelta 1 está resuelto. Seguridad, UX y UI valen de la vuelta 1. Ninguno descartado.

**A corregir** (`models.py` está en `cities/trelew/bake/`; el test, en `cities/trelew/tests/`)
1. **Bloqueante** (Código). `models.py:816-818`: en el lado de la entrada, el bucle de balaustres da una vuelta de más, `+ (1 if k == 0 else 0)`, que cae en `s = a1` y que `if a0 < s < a1` descarta: no hace nada. Dejar `range(1, count + 1)`, sin el `if`. Cuidado: si por redondeo `s` quedara apenas por debajo de `a1`, hoy habría un balaustre de más, en el poste de la entrada o en el de la esquina. Por eso se comparan los tiles.
2. Sugerencia (Código). `models.py:525` y `:564`: la capilla y la municipalidad vuelven a llamar a `_front` con los puntos de `:520` y `:546`. Guardar la cara una vez y usarla en los dos lados.
3. Sugerencia (Código). `reconocible.test.ts:1645` y `:1758`: `block`, `block_outline` y `block_` son el mismo contorno. Dejar un solo nombre, distinto de `block`, que en los otros datos de prueba es una función.

**No cambia nada visible:** la forma, las capturas y los valores están aprobados. Comparar los tiles antes y después: `b`, `m` y `t` tienen que salir iguales. Si cambian, parar y avisar, sin regenerar capturas ni ajustar nada por cuenta propia. No tocar nada fuera de estos tres puntos.

**Revisores de la vuelta 3:** Código. Seguridad, UX y UI no vuelven a correr, mientras no cambien descargas, textos ni nada visible.

**Ruta:** `PR`, 8 archivos. Nada de la lista de riesgo que la spec no marque; sin cambios en el motor.

**Propuesta de commit:** ajustada, para decir que los modelos comparten código.

## Correcciones del tramo 8 de la etapa 1, vuelta 2 (2026-12-24)
Los siete puntos de la vuelta 1 están hechos. Es orden interno: no cambia nada visible.

1. `frontBearing` pasa a `local knowledge`, y el test de origen ahora lo comprueba.
2. `_slopes` hace los dos faldones de un frontón (banco y glorieta; el tercero del banco se suma aparte) y `_verge`, el borde blanco (capilla, banco y glorieta), con alto, salida y estilo a elección. La glorieta usa `_level` para el alto.
3. `_stairs` hace las escaleras de la municipalidad y de la glorieta.
4. Quitado `red` de `bandstand()`.
5. Test nuevo sobre el mapa generado: la escalera mira hacia Rivadavia (65 grados desde el centro, contra 64 de la escalera; margen de 10).
6. `openFront` sale de `values`: es una regla para despejar árboles.
7. El test espera cada mensaje del círculo por separado y suma el caso de senderos que no dibujan un círculo.

Se vio que fallan: la escalera a 244 grados, el origen `assumption` y el mensaje de "no dibujan un círculo" cambiado.

**Un detalle para el revisor de Código:** `_slopes` recibe la dirección del frontón. El banco la sigue calculando como `at(1, 0) - at(0, 0)`: difiere de `facade.along` solo por redondeo, pero con `facade.along` salían 3 triángulos más en `b` y `m` `0_-1`.

**Comparación contra los tiles de antes:** `b`, `m`, `t`, `g` y `f` salen iguales byte a byte. Algunos `l` cambian en el archivo con los mismos triángulos, y `shore.bin.gz` y la versión en `meta.json` cambian como en cada bake (ver "Pendientes"). Las piezas de los cinco modelos, con datos reales, salen iguales. Las capturas aprobadas siguen valiendo: no hay nuevas.

**Archivos:** `bake/models.py`, `bake/models.json` y `tests/reconocible.test.ts` (en `cities/trelew/`) y `ESTADO.md`.

**Verificación:** typecheck ok; trelew 170 pasan y 1 saltado, seattle 54 (2 saltados) y boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks).

## Checks del tramo 8 de la etapa 1, vuelta 2 (2026-12-24)
Resultado: **ok**. Fallos: 0. Avisos: 3.

Corridos con los comandos de la sección "Checks" de `CLAUDE.md`. El repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, por la decisión ya en `main`. El tramo no cambia `package.json`, el lock ni `.npmrc`, así que no hizo falta `npm ci`.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 170 pasan y 1 saltado, el del escenario 29, como en las vueltas anteriores.
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok en las tres.
- Claves con Betterleaks 2.0.3 (fuera del repo), sobre una copia de los 8 archivos del diff y de `revisiones/`: sin hallazgos. Antes se comprobó con una clave sintética de prueba, que sí se detectó. Búsqueda de `password`, `pass`, `secret`, `token`, `api key` y `clave` en las líneas agregadas: ningún valor escrito a mano (solo texto de `ESTADO.md` y la palabra `pass` del código). Sin `.env` en el diff. Sin lecturas nuevas de variables de entorno ni descargas nuevas: la única URL agregada es la de la licencia de Google Open Buildings, que ya estaba en los créditos.
- Cobertura: escenarios 20, 26, 27 y 28 con test (título con su número). Escenario 32: revisión manual, no cuenta como faltante.
- Ruta: 8 archivos, por debajo del límite de 10. Ninguno de la lista de riesgo de la spec. Sin cambios en el motor. Se mantiene `PR`.
- Alcance: los 8 archivos están en la lista de commit del tramo 8 de la spec.
- Propuesta de commit: `Nuevo: glorieta de la Plaza Independencia con forma propia`, 58 caracteres, tipo válido.

Avisos:
- Test existente modificado: `cities/trelew/tests/reconocible.test.ts`, con 4 líneas quitadas y 245 agregadas contra `main`. Se quitan la lista de ramas del escenario 20 y la lista de modelos del escenario 28 (ahora suman `glorieta`), la línea que compara las claves de `specs` y el bucle que comprueba `estimated` y origen de `values` en el escenario 28. La spec prevé cambios en los escenarios 20, 26, 27 y 28. Lo decide el revisor de Código, que debe confirmar que el escenario 28 sigue comprobando el origen de los valores.
- Pruebas nuevas con `skipIf`: seis con `it.skipIf` y un bloque con `describe.skipIf`, todas con `!existsSync(PY)` o `!baked`. En esta corrida ninguna saltó. Lo decide el revisor de Código.
- `revisiones/` sigue sin seguimiento en la raíz y no figura en `.gitignore`. No entra en el commit, pero un `git add .` lo sumaría.

## Checks del tramo 8 de la etapa 1, vuelta 1 (2026-12-24)
Resultado: **ok**. Fallos: 0. Avisos: 3.

Corridos con los comandos de la sección "Checks" de `CLAUDE.md`. El repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, por la decisión ya en `main`. El tramo no cambia `package.json`, el lock ni `.npmrc`, así que no hizo falta `npm ci`.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 169 pasan y 1 saltado, el del escenario 29, como en el tramo 7.
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok en las tres.
- Claves con Betterleaks 2.0.3 (fuera del repo), sobre una copia de los 8 archivos del diff y de `revisiones/`: sin hallazgos. Antes se comprobó con una clave sintética, que sí se detectó. Búsqueda de `password`, `pass`, `secret`, `token`, `api key` y `clave` en las líneas agregadas: solo aparecen en código (`pass` como palabra del bake, `key` en bucles) y en el texto de `ESTADO.md`; ningún valor escrito a mano. Sin `.env` en el diff. Sin lecturas nuevas de variables de entorno ni descargas nuevas.
- Cobertura: escenarios 20, 26, 27 y 28 con test (título con su número). Escenario 32: revisión manual, no cuenta como faltante; las capturas están aprobadas.
- Ruta: 8 archivos, por debajo del límite de 10. Ninguno de la lista de riesgo de la spec. Sin cambios en el motor. Se mantiene `PR`.
- Alcance: los 8 archivos están en la lista de commit del tramo 8 de la spec. `cities/trelew/bake.sh` entra por el comentario de cabecera, como dice el tramo.
- Propuesta de commit: `Nuevo: glorieta de la Plaza Independencia con forma propia`, 58 caracteres, tipo válido.

Avisos:
- Test existente modificado: `cities/trelew/tests/reconocible.test.ts`, con 2 líneas quitadas (la lista de modelos del escenario 28 y la lista de ramas del escenario 20, que ahora suman `glorieta`) y 231 agregadas contra `main`. Lo prevé la spec para esos escenarios. Lo decide el revisor de Código.
- Pruebas nuevas con `skipIf`: 7. Seis saltan si falta el Python del bake y una si falta el mapa generado. En esta corrida ninguna saltó. Lo decide el revisor de Código.
- `revisiones/` sigue sin seguimiento en la raíz y no figura en `.gitignore`. No entra en el commit, pero un `git add .` lo sumaría.

## Revisión del tramo 8 de la etapa 1, vuelta 1 (2026-12-24)
Decisión: **vuelve al Builder**. Cuatro bloqueantes, todos de Código y comprobados. Seguridad, UX y UI aprobaron sin bloqueantes. Ninguno descartado.

**A corregir** (`models.py` y `models.json` están en `cities/trelew/bake/`; el test, en `cities/trelew/tests/`)
1. **Bloqueante** (Código). `models.json:95`: `frontBearing` dice `"origin": "assumption"`; la spec lo da como conocimiento local y solo admite `photo` o `local knowledge`. Pasarlo a `local knowledge`. El test de origen (`reconocible.test.ts:1291`) mira solo `values` y el de `:1804`, solo `estimated`: que alguno compruebe también este origen.
2. **Bloqueante** (Código). `models.py:819-832`: el frontón repite los dos faldones de `_bank` (`:652-653`) y el borde blanco, que está también en `_bank` (`:685-686`) y en la capilla (`:506-507`). Además, `height` (`:827`) rehace `_level(planes)` con los planos de `:822`. Dejar una sola versión del frontón y del borde, y usar `_level`. Cuidado: cambian de un modelo a otro el alto del borde, cuánto sale, el estilo y el tercer faldón del banco; tienen que poder elegirse.
3. **Bloqueante** (Código). `models.py:777-779`: la escalera es el mismo bucle que el de `_hall` (`:548-549`), con otra cantidad de escalones. Dejar una sola versión. Cuidado: la de `_hall` empieza en `start` y la de la glorieta, en 0.
4. **Bloqueante** (Código). `reconocible.test.ts:1655-1656`: `bandstand()` devuelve y tipa `red`, y ningún test lo lee. Quitarlo, o usarlo en lugar del `10` escrito a mano.
5. Sugerencia (Código). Lado de Rivadavia: los tests toman el rumbo de `models.json` como referencia (`reconocible.test.ts:1646` y `:1841`) y pasan con la escalera hacia cualquier lado. Comprobarlo contra la calle en el mapa generado o, si no se puede, fijar el valor 64. Ver que falla con otro rumbo.
6. Sugerencia (Código y UX). `models.json:113`: `openFront` figura con `origin: "photo"` y es una regla para despejar árboles, no algo leído de la foto. Sacarlo de `values`, sin ese origen, y ajustar quién lo lee (`models.py:356` y `reconocible.test.ts:1841`).
7. Sugerencia (Código). `reconocible.test.ts:1681`: `/circle/` coincide con dos mensajes, y el de "the paths do not draw a circle" queda sin probar. Precisar la expresión y sumar ese caso.

**No cambia nada visible:** la forma, las capturas y los valores estimados están aprobados. Comparar los tiles antes y después: los cinco modelos tienen que salir iguales en `b` y `m`, y los árboles, en `t`. Si unir algo cambia uno, parar y avisar. Tampoco se tocan los textos de `city.json` ni de `registry/map.json`.

**Revisores de la vuelta 2:** Código. Seguridad, UX y UI no vuelven a correr: vale su aprobación de la vuelta 1, mientras no cambien descargas, textos ni nada visible.

**Ruta:** `PR`, 8 archivos. Nada de la lista de riesgo que la spec no marque; sin cambios en el motor.

**Propuesta de commit:** revisada, vale como está.

## Tramo 7 de la etapa 1: Banco de la Nación (2026-12-23, rama `nuevo/banco-nacion`)
Forma propia sobre OpenStreetMap 821951845 ("Banco Nación"), en `bake/models.py`. No se toca el motor y no hay dependencias, variables ni fuentes nuevas.

**Reparto aprobado por la persona responsable (2026-12-23),** sobre un plano hecho solo con datos abiertos. Los límites son estimados (conocimiento local), no medidas. El contorno mide unos 47,7 x 30,8 m, y su ochava de 6,4 m ya está en OpenStreetMap.
- A, cuerpo principal en la esquina, techo rojo (867 m²): 22 m de fondo, hasta 33 m al oeste de Fontana; sus 18 m junto a Fontana llegan hasta el fondo.
- B, cuerpo chico, techo rojo (210 m²): los 14 m del extremo oeste sobre 25 de Mayo, con 15 m de fondo.
- C, el fondo (384 m²): 4 m, liso, con techo gris.

**Qué se ve:** paredes blancas; faldones rojos de varias aguas; cuatro frontones con borde y ventana redonda (ochava, uno sobre 25 de Mayo y dos sobre Fontana); puerta con vidrio en arco, dos columnas y dintel; ventanas altas en arco; torre de 24 m con balcón, cuatro relojes, campanario más angosto y dos techitos rojos. A y B, alero 8 m y 7 m, cumbrera 12 m y 9,5 m.

**Estimado y no dicho en la spec:** las alturas de B, la cantidad de ventanas y de frontones y el tamaño de la torre salen a ojo de la foto. Las columnas van en un tono algo más apagado que el muro, para que se lean.

**Cómo se evitan las cuñas:** vidrios, puerta y relojes son una sola cara, sin cantos, apoyada en una recta de la grilla del tile. Puede quedar girada unos grados respecto del muro.

**Pendientes de orden del código:** hechos (tests de "origen y estimado" unidos, cabecera, `vertices`, `styles.wood` y parámetros `plan` y `outline`).

**Tests** (`reconocible.test.ts`): escenarios 26, 27 y 28 con datos inventados y sobre el mapa generado; la rama se sumó a la del escenario 20. La lista de modelos del escenario 28 suma `banco`.

**Verificación:** typecheck ok; trelew 159 pasan y 1 saltado (el diff del motor, solo corre en la rama del tramo 6); seattle 54 (2 saltados) y boston 64 (4 saltados), con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks).

**Mapa:** tiles de 7.783.622 a 7.789.267 bytes. De cerca y a media distancia solo cambian `b` y `m` `0_-1`. Repetir el bake da los mismos `b` y `m`; los `l` y `shore.bin` cambian de una corrida a otra (ver "Pendientes"), y el banco queda igual en `l`.

**Archivos (8):** `bake.sh` (solo el comentario de cabecera), `bake/models.py`, `bake/models.json`, `registry/map.json`, `city.json`, `tests/reconocible.test.ts` (todos en `cities/trelew/`), la spec y `ESTADO.md`.

### Capturas (escenario 32): aprobadas el 2026-12-24
La persona responsable aprobó las capturas del Banco y sus valores estimados tal como están.

Fuera del repo: antes y después, desde la esquina, de cerca, media distancia, lejos, los dos costados, planta, fondo, tarde, noche, al tocarlo y un recorte de la torre.

### Revisiones manuales pendientes
- Parecido con la foto (escenario 26).
- Entre A y B queda una ranura de 1 m (sale del plano aprobado): se ve como una línea oscura.
- De noche los techos rojos se ven casi negros (ya conocido).
- Ficha: dice "Banco Nación" (nombre de OpenStreetMap) y 12 m; sobre la torre, 24 m. Sus ejemplos de modelos siguen nombrando solo a los otros tres. Se probó un clic; falta en los bordes.
- "About" y la ficha en 375, 768 y 1280 px, con texto al 200 % y solo con teclado: no se miró.
- En un equipo con tarjeta gráfica: que aberturas, relojes y bordes no parpadeen (se miró solo con dibujo por software).
- Bloqueantes descartados: ninguno.

## Correcciones del tramo 7 de la etapa 1, vuelta 2 (2026-12-24)
Los seis puntos de la vuelta 1 están hechos. Es orden interno: no cambia nada visible.

1. Una sola `_front` para las caras: da puntos, franjas, dirección, salida y largo. El punto interior se elige: el centro del banco en las fachadas y el de la torre en sus caras.
2. `_hips` arma los faldones del banco y de la torre, y también los de las torres del salón, que eran una tercera copia.
3. `solid` usa `_walls` y `_level` (sin `base`). Las tolerancias quedan como estaban en cada uso: `solid` pasa las suyas.
4. El test comprueba que la puerta y las dos columnas están en la ochava, una a cada lado, y que cada calle tiene sus ventanas en las posiciones de `models.json`. Se vio que falla con la puerta o las columnas sobre 25 de Mayo, con las doce ventanas en una calle y con las de las dos calles cambiadas.
5. Quitadas las opciones que nadie pasaba en las ventanas y en `beam`.
6. `_panel`, `_window` (antes `arch`) y `_disc` pasan al módulo; `_tower` ya no recibe funciones.

**Comparación contra los tiles de antes:** `b`, `m`, `g`, `t` y `f` salen iguales byte a byte. 5 de los 13 `l` cambian en el archivo, con los mismos triángulos en otro orden; `shore.bin.gz` y la versión en `meta.json` cambian como en cada bake (ver "Pendientes"). Las piezas de los cuatro modelos, calculadas con los datos reales, salen idénticas. Las capturas aprobadas siguen valiendo: no hay nuevas.

**Archivos:** `cities/trelew/bake/models.py`, `cities/trelew/tests/reconocible.test.ts` y `ESTADO.md`. No hay tests nuevos; se amplió uno del escenario 26.

**Verificación:** typecheck ok; trelew 159 pasan y 1 saltado, seattle 54 (2 saltados) y boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks).

## Propuesta de commit (etapa 1, tramo 7)
```
Nuevo: Banco de la Nación con forma propia

Por qué: es uno de los edificios que más se reconocen de Trelew y se veía como un bloque de varios pisos. Forma, alturas y colores estimados a partir de fotos; el reparto de sus techos, por conocimiento local. De paso, se ordena el código de los modelos (los otros tres edificios quedan iguales) y la spec suma la catedral María Auxiliadora como tramo 15 y la posición de la glorieta, calculada con OpenStreetMap; de esas dos todavía no hay código.
Zonas: cities/trelew/ (bake/models.py, bake/models.json, bake.sh, registry/, city.json, tests/), la spec y ESTADO.md. No se toca el motor.
Cómo se probó: tests con datos inventados y sobre el mapa generado; comparación de tiles; capturas de antes y después; typecheck, tests y build en trelew, seattle y boston.
```

## Revisión del tramo 7 de la etapa 1, vuelta 2 (2026-12-24)
Decisión: **aprobado**. Código aprobó sin bloqueantes y dio por resueltos los cuatro bloqueantes y las dos sugerencias de la vuelta 1. Seguridad, UX y UI valen de la vuelta 1: según las correcciones, después no cambiaron descargas, textos, ficha ni nada visible. Ninguno descartado en ninguna vuelta.

**Ruta:** `PR`, 8 archivos. Nada de la lista de riesgo que la spec no marque; sin cambios en el motor. `cities/trelew/bake.sh` entra en el commit: solo cambia el comentario de cabecera, que ahora cuenta el banco.

**Propuesta de commit:** ajustada, para decir que la spec suma la catedral y la posición de la glorieta.

**Revisiones manuales, para la descripción del PR:** las de "Revisiones manuales pendientes" de este tramo y las dos que sumó la vuelta 1 (manchas del techo junto a la torre; tocar el banco en todas sus partes, girar alrededor y mirar la consola).

**Antes del commit**
- [x] La persona responsable aprueba las capturas y los valores estimados (escenario 32).
- [x] La persona responsable autoriza commit, push y PR.
- [x] Repetir la búsqueda de claves, porque `ESTADO.md` cambió después de los checks, y revisar el diff completo.
- [x] Agregar los 8 archivos por nombre; `revisiones/` no entra.

## Checks del tramo 7 de la etapa 1, vuelta 2 (2026-12-24)
Resultado: **ok**. Fallos: 0. Avisos: 4.

Corridos con los comandos de la sección "Checks" de `CLAUDE.md`. No hizo falta `npm ci`: el tramo no cambia dependencias. Betterleaks 2.0.3 corrió fuera del repo, sobre una copia de los 8 archivos del diff y de `revisiones/`.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 159 pasan y 1 saltado (el del escenario 29, que solo corre en la rama `mejora/colores-de-techo`).
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok en las tres.
- Claves: Betterleaks sin hallazgos. Con una clave sintética de prueba sí detecta (sale con código 1). Ninguna línea agregada asigna valor a `password`, `pass`, `secret`, `token` o `api key`; las menciones de "clave" son texto de `ESTADO.md`. Sin `.env` en el diff (`.env` y `.env.*` están en `.gitignore`, salvo `.env.example`). Sin direcciones IP en líneas agregadas.
- Cobertura: escenarios 20, 26, 27 y 28 con test (título con su número). Escenario 32: revisión manual, no cuenta como faltante.
- Ruta: 8 archivos, por debajo del límite de 10. Ninguno de la lista de riesgo de la spec. Sin cambios en el motor. Se mantiene `PR`.
- Alcance: 7 de los 8 archivos están en la lista de commit del tramo 7 de la spec. El que no (`cities/trelew/bake.sh`) aparece en los avisos.
- Propuesta de commit: `Nuevo: Banco de la Nación con forma propia`, 43 caracteres, tipo válido.

Avisos:
- Test existente modificado: `cities/trelew/tests/reconocible.test.ts`, con 20 líneas quitadas y 251 agregadas contra `main`. Las quitadas son de los escenarios 20, 26, 27 y 28, que la spec prevé. Lo decide el revisor de Código.
- El mismo test suma 7 pruebas con `it.skipIf(!existsSync(PY))`. Solo saltan si falta el Python del bake; en esta corrida ninguna saltó. Lo decide el revisor de Código.
- `cities/trelew/bake.sh` cambia solo el comentario de cabecera. La lista de commit de la spec no lo nombra: decidir si se suma.
- `revisiones/` sigue sin seguimiento en la raíz y no figura en `.gitignore`. No entra en el commit, pero un `git add .` lo sumaría.

## Checks del tramo 7 de la etapa 1, vuelta 1 (2026-12-24)
Resultado: **ok**. Fallos: 0. Avisos: 5.

Corridos con los comandos de la sección "Checks" de `CLAUDE.md`. El repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, por la decisión ya en `main`. El tramo no cambia `package.json`, el lock ni `.npmrc`, así que no hizo falta `npm ci`.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 159 pasan y 1 saltado, con el mapa generado (los tiles de `web/public/city/` son posteriores a `bake/models.py`). El saltado es el del escenario 29, que solo corre en la rama `mejora/colores-de-techo`.
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok en las tres.
- Claves con Betterleaks 2.0.3 (fuera del repo), sobre una copia de los 8 archivos modificados y de `revisiones/`: sin hallazgos. Antes se comprobó con una clave sintética de prueba, que se detectó. Búsqueda de `password`, `pass`, `secret`, `token`, `api key`, `bearer` y `clave` en las líneas agregadas: ninguna. Sin `.env` en el diff (`.env` está en `.gitignore`). Sin lecturas nuevas de variables de entorno ni descargas nuevas.
- Cobertura: escenarios 20, 26, 27 y 28 con test (título con su número). Escenario 32: revisión manual, no cuenta como faltante.
- Ruta: 8 archivos, por debajo del límite de 10. Ninguno de la lista de riesgo de la spec. Sin cambios en el motor. Se mantiene `PR`.
- Alcance: 7 de los 8 archivos están en la lista de commit del tramo 7 de la spec. El que no (`cities/trelew/bake.sh`) aparece en los avisos.
- Propuesta de commit: `Nuevo: Banco de la Nación con forma propia`, 43 caracteres, tipo válido.

Avisos:
- Test existente modificado: `cities/trelew/tests/reconocible.test.ts`, con 20 líneas quitadas y 220 agregadas contra `main`. Las quitadas son de los escenarios 20, 26, 27 y 28, que la spec prevé. Lo decide el revisor de Código.
- El mismo test suma 7 pruebas con `it.skipIf(!existsSync(PY))`. Solo saltan si falta el Python del bake; en esta corrida ninguna saltó. Lo decide el revisor de Código.
- `cities/trelew/bake.sh` cambia solo el comentario de cabecera (ahora dice cuatro edificios con forma propia). La lista de commit de la spec dice `bake/` y no lo nombra: decidir si se suma.
- `revisiones/` sigue sin seguimiento en la raíz y no figura en `.gitignore`. No entra en el commit, pero un `git add .` lo sumaría.
- Escenario 32 pendiente: las capturas y los valores estimados los aprueba la persona responsable antes del commit.

## Revisión del tramo 7 de la etapa 1, vuelta 1 (2026-12-24)
Decisión: **vuelve al Builder**. Cuatro bloqueantes, todos de Código y comprobados. Seguridad, UX y UI aprobaron sin bloqueantes. Ninguno descartado.

**A corregir** (`models.py` está en `cities/trelew/bake/`; el test, en `cities/trelew/tests/`)
1. **Bloqueante** (Código). `models.py:703-712`, `:576-581` y `:362-369`: `faces()` llama a `frame(p, q)`, usa solo el largo (`facade` queda sin usar) y vuelve a armar dirección, salida y puntos; `frame` ya repite casi todo `_front`. Dejar una sola versión. Cuidado: `frame` orienta hacia afuera desde el centro del banco y `faces`, desde el centro de la torre; el punto interior tiene que poder elegirse, o algunas caras de la torre quedan al revés.
2. **Bloqueante** (Código). `models.py:714-718` y `:614-619`: `roof()` de la torre repite los planos a cuatro aguas de `hips()`. Compartirlos.
3. **Bloqueante** (Código). `models.py:549-565` y `:514-516`: `_walls` repite el bucle de muros de `solid` (`:195-206`), y `_level`, su `height` (`:175`); el `base` de `_level` siempre es 0 (única llamada, `:637`). Unirlos. Cuidado: las tolerancias no son iguales (`solid` parte con 1e-5 y no descarta tramos; `_walls` usa 0,01 y 0,001 y saltea los de menos de 1 cm).
4. **Bloqueante** (Código). `reconocible.test.ts:1451-1461`: el test solo cuenta piezas; pasaría con la puerta y las columnas sobre 25 de Mayo o con las doce ventanas en una calle. El de `:1594` mira `plan['front']`, no la puerta dibujada. Comprobar dónde están: puerta y dos columnas en la ochava, y en cada calle sus ventanas. Ver que falla al moverlas.
5. Sugerencia (Código). `models.py:598` y `:606`: quitar las opciones que nadie pasa: `style`, `tint` y `d` de `arch`; `style`, `tint` y `far` de `beam`.
6. Sugerencia (Código). `models.py:697`: `_tower` recibe `arch`, `disc` y `frame` como parámetros. Pasarlos a nivel de módulo, junto con el punto 1.

Los puntos 1 a 3, 5 y 6 son de orden: los cuatro edificios tienen que salir iguales en los tiles `b` y `m`. Comparar antes de hacer cualquier cambio visible. Si unir algo cambia la forma de los tres ya aprobados, parar y avisar.

**Frontón de Av. Fontana más cercano a la esquina: cerrado (2026-12-24).** La persona responsable decidió dejar el banco como está: el frontón no se agranda y las columnas no se tocan.

**Revisores de la vuelta 2:** Código. Si entra el cambio del frontón, también UI. Seguridad y UX no vuelven a correr: vale su aprobación de la vuelta 1, mientras no cambien descargas, textos ni la ficha.

**Ruta:** `PR`, 8 archivos. Nada de la lista de riesgo que la spec no marque; sin cambios en el motor.

**Posición de la glorieta (Seguridad, sugerencia 1): corregida en la spec el 2026-12-24.** Sale de OpenStreetMap (ODbL): el centro del arco que forman los senderos de la plaza (way 823661326 y vecinos 823661323, 823661324 y 823661325), que coincide, con menos de 1 m, con el centroide de la plaza (way 823661319). Radio de unos 9,6 m, estimado; no está comprobado que el arco cierre. El tramo 8 lo calcula y lo comprueba con las coordenadas originales. El círculo es también el tope del tamaño, que sigue siendo estimado.

**Se suma a las revisiones manuales pendientes**
- Con tarjeta gráfica: si siguen las dos manchas casi negras del techo rojo, a los lados de la torre (UI; puede ser la sombra del dibujo por software).
- Tocar el banco en la torre, los costados, el cuerpo chico y el fondo, y los vecinos pegados; girar alrededor con ratón y con gestos; consola sin errores (UX).

**Antes del commit:** la lista vigente está en la revisión de la vuelta 2.

## Tramo 6 de la etapa 1: colores de techo (2026-12-23, rama `mejora/colores-de-techo`)
**Medido:** 1 línea agregada en `web/src/engine/buildings.ts`, ninguna quitada ni cambiada, y ningún otro archivo del motor. El límite era de 5 líneas y un archivo.

Los tintes 10 (rojo), 11 (borravino) y 12 (turquesa) cambian solo el color del techo; las paredes siguen su estilo. Para paredes blancas con techo rojo, las paredes llevan tinte 9 y el techo 10, en piezas separadas. Los tonos son estimados a partir de fotos de referencia; el turquesa, sin foto propia.

**Aprobado por la persona responsable (2026-12-23):** la línea del motor y los tres tonos: el rojo (más apagado y oscuro que el primero), el turquesa (algo menos intenso) y el borravino, como punto medio entre los dos que vio: oscuro como el marrón y con parte del tono vino del anterior. El valor exacto de ese punto medio se eligió después, sobre el render al mediodía y de tarde (`comparacion-borravino.png`, fuera del repo).

**Boston y Seattle quedan iguales:** el color solo cambia con tinte 10, 11 o 12, y ninguna de las dos los emite (Boston usa 0, 1, 2, 3, 5, 6 y 9; Seattle, ninguno propio). No se generaron sus mapas: es una lectura del código, con tests y build en verde. En Trelew, sin repintar nada, la vista de control con el motor de `main` y con el de la rama difiere menos que dos tomas seguidas con el de `main`.

**Archivos (3):** `web/src/engine/buildings.ts`, `cities/trelew/tests/reconocible.test.ts` y `ESTADO.md`. Todavía ningún edificio usa los colores.

**Tests:** escenario 29 (tres nuevos). El escenario 20 suma la rama y, solo en ella, admite `buildings.ts`.

**Verificación:** typecheck ok; trelew 149 de 149, seattle 54 (2 saltados), boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks).

**Capturas:** fuera del repo. El techo de prueba se pintó en una copia del mapa: no está en el repo ni en el mapa local.

**Municipalidad gris al mediodía: decidido, se deja así** (2026-12-23), sin tinte de pared. Su frente queda en sombra y la luz de relleno es azulada; el ocre claro de la gama «wood», probado en una copia del mapa, se veía peor.

### Revisiones manuales pendientes
- Escenarios 29 y 32: la persona responsable aprobó el diff del motor y los tonos. Del borravino final vio la comparación de la que sale el punto medio; después vio la captura del valor elegido y lo confirmó el 2026-12-23.
- Los colores en un equipo con tarjeta gráfica: se miraron solo con dibujo por software.
- De noche el rojo y el borravino se ven casi negros y apenas se distinguen entre sí, y el turquesa se ve azul.
- Bloqueantes descartados: ninguno.

## Correcciones del tramo 6 de la etapa 1, vuelta 2 (2026-12-23)
Los tres hallazgos de la vuelta 1 están corregidos, todos en `cities/trelew/tests/reconocible.test.ts`. `buildings.ts` no cambió.

1. Los escenarios 20 y 29 comparten `git`, la rama actual y la base del diff; la rama del tramo queda en una constante (`ROOF_BRANCH`). El 20 sigue corriendo en todas las ramas de la etapa y el diff del 29, solo en la de este tramo.
2. El escenario 29 busca la línea sin los comentarios y exige que vaya después de la del tinte 9. En una copia del repo se vio que falla con la línea comentada (con `//` y reemplazada por un bloque) y con la línea movida antes.
3. La cabecera suma los colores de techo (tramo 6).

**Verificación:** typecheck ok; trelew 149 de 149, seattle 54 (2 saltados), boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks).

## Checks del tramo 6 de la etapa 1, vuelta 2 (2026-12-23)
Resultado: **ok**. Fallos: 0. Avisos: 4.

Corridos con los comandos de la sección "Checks" de `CLAUDE.md`. El repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, por la decisión ya en `main`. El tramo no cambia `package.json`, el lock ni `.npmrc`, así que no hizo falta `npm ci`.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 149 de 149, ninguno saltado.
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok en las tres.
- Claves con Betterleaks 2.0.3 (fuera del repo), sobre una copia de los 3 archivos del diff y de `revisiones/`: sin hallazgos. Antes se comprobó con una clave sintética de prueba, que se detectó. Sin `.env` en el diff ni sin ignorar (solo `.env.example`, sin valores). Ninguna palabra `password`, `pass`, `secret`, `token` o `api key` con valor en las líneas agregadas.
- Cobertura: escenarios 20 y 29 con test (título con su número). Escenario 32: revisión manual, no cuenta como faltante.
- Ruta: 3 archivos, por debajo del límite de 10. `web/src/engine/buildings.ts` lo permite la spec para este tramo. Sin cambios en dependencias ni variables de entorno. Se mantiene `PR`.
- Límite del motor: 1 línea agregada y ninguna quitada en `buildings.ts` (escenario 29, máximo 5).
- Alcance: los 3 archivos están en la lista del tramo 6 de la spec.
- Propuesta de commit: `Mejora: techos rojos, borravino y turquesa en el motor`, tipo válido, menos de 72 caracteres.

Avisos:
- Test existente modificado: `cities/trelew/tests/reconocible.test.ts`, con 7 líneas quitadas y 49 agregadas contra `main`. Las quitadas son del escenario 20 (lista de ramas, helper `git`, condición de salto y el `it` de archivos cambiados), que la spec prevé. Lo decide el revisor de Código.
- `revisiones/` sigue sin seguimiento en la raíz y no figura en `.gitignore`. No entra en el commit, pero un `git add .` lo sumaría.
- El borravino: la persona responsable confirmó el valor final el 2026-12-23.
- La salida de tests de trelew muestra `warning: g1 in exceptions.json is not confirmed: the building is kept`. Es el comportamiento previsto del escenario 23; no es un fallo.

## Propuesta de commit (etapa 1, tramo 6)
```
Mejora: techos rojos, borravino y turquesa en el motor

Por qué: varios edificios que se quieren reconocer tienen techo de color, y el motor solo los pinta grises, blancos o pardos. Son tres tintes nuevos, en una línea, con tonos estimados (el turquesa, sin foto propia). Todavía no los usa ningún edificio: el mapa se ve igual.
Zonas: web/src/engine/buildings.ts (primer cambio en el motor), cities/trelew/tests/ y ESTADO.md.
Cómo se probó: tests del escenario 29; capturas con un techo de prueba que no entra en el commit; typecheck, tests y build en trelew, seattle y boston.
```

## Revisión del tramo 6 de la etapa 1, vuelta 2 (2026-12-23)
Decisión: **aprobado**. Código aprobó sin bloqueantes ni sugerencias y dio por resueltos los tres puntos de la vuelta 1. Seguridad vale de la vuelta 1: según las correcciones, después solo cambiaron el test y `ESTADO.md`. UI y UX no corren en este tramo (spec, sección 6). Ninguno descartado en ninguna vuelta.

**Ruta:** `PR`, 3 archivos. Sin dependencias ni variables de entorno; el cambio del motor es el que permite la spec (1 línea).

**Antes del commit**
- [x] La persona responsable confirma el valor final del borravino. Si pide otro, cambia `buildings.ts`: hay que repetir captura, checks y revisión de Código.
- [x] La persona responsable autoriza commit, push y PR.
- [x] Repetir la búsqueda de claves, porque `ESTADO.md` cambió después de los checks, y revisar el diff completo.
- [x] Agregar los 3 archivos por nombre; `revisiones/` no entra.

## Revisión del tramo 6 de la etapa 1, vuelta 1 (2026-12-23)
Decisión: **vuelve al Builder**. Un bloqueante, de Código, comprobado. Seguridad aprobó sin bloqueantes. Ninguno descartado.

**A corregir** (todo en `cities/trelew/tests/reconocible.test.ts`)
1. **Bloqueante** (Código). `:1439-1442`: el escenario 29 repite lo que ya tiene el 20 (`:1403-1406`): el helper `git`, la condición de salto por `.git` y rama, y la base `merge-base origin/main HEAD`. La rama `mejora/colores-de-techo` queda escrita tres veces (`:1404`, `:1409`, `:1440`). Compartirlos y dejar el nombre en una constante. Los dos `git` no son iguales: el del 20 devuelve líneas sin vacías y el del 29, el texto entero. El 20 sigue corriendo en todas las ramas de la etapa y la medición del diff del 29, solo en la de este tramo.
2. Sugerencia (Código). `:1424`: el test pasaría con la línea del motor comentada o movida antes de `if(tint==9)`, donde el color se pisaría. Comprobar que no está comentada y que va después; ver que falla en los dos casos.
3. Sugerencia (Código). `:10`: la cabecera enumera los tramos hasta el 5; sumar los colores de techo (tramo 6).

No aflojar ninguna comprobación ni tocar `buildings.ts`: así la línea aprobada y las capturas siguen valiendo. El comentario en inglés de `buildings.ts:32` se queda: el archivo es del original, está en inglés y la línea ya está aprobada.

**Borravino:** si la persona responsable pide otro valor, el cambio entra en esta misma vuelta, con captura nueva para aprobar.

**Revisores de la vuelta 2:** Código. Seguridad no vuelve a correr: vale su aprobación de la vuelta 1.

**Ruta:** `PR`, 3 archivos. Sin dependencias ni variables de entorno; el cambio del motor es el que permite la spec.

## Checks del tramo 6 de la etapa 1, vuelta 1 (2026-12-23)
Resultado: **ok**. Fallos: 0. Avisos: 4.

Corridos con los comandos de la sección "Checks" de `CLAUDE.md`. El repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, por la decisión ya en `main`. El tramo no cambia `package.json`, el lock ni `.npmrc`, así que no hizo falta `npm ci`.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 149 de 149, ninguno saltado.
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok en las tres.
- Claves con Betterleaks 2.0.3 (fuera del repo), sobre una copia de los 3 archivos del diff y de `revisiones/`: sin hallazgos. Antes se comprobó con una clave sintética de prueba, que se detectó. Sin `.env` en el diff ni sin ignorar (solo `.env.example`, sin valores). Ninguna palabra `password`, `pass`, `secret`, `token` o `api key` con valor en las líneas agregadas.
- Cobertura: escenarios 20 y 29 con test (título con su número). Escenario 32: revisión manual, no cuenta como faltante.
- Ruta: 3 archivos, por debajo del límite de 10. `web/src/engine/buildings.ts` lo permite la spec para este tramo. Sin cambios en dependencias ni variables de entorno. Se mantiene `PR`.
- Límite del motor: 1 línea agregada y ninguna quitada en `buildings.ts` (escenario 29, máximo 5).
- Alcance: los 3 archivos están en la lista del tramo 6 de la spec.
- Propuesta de commit: `Mejora: techos rojos, borravino y turquesa en el motor`, 54 caracteres, tipo válido.

Avisos:
- Test existente modificado: `cities/trelew/tests/reconocible.test.ts`, con 3 líneas quitadas y 36 agregadas contra `main`. Las quitadas son la lista de ramas y el título del escenario 20, que la spec prevé. Lo decide el revisor de Código.
- Los tests nuevos del escenario 29 usan `it.skipIf(skip)`, igual que el resto del archivo. En trelew no se saltó ninguno.
- `revisiones/` sigue sin seguimiento y sin estar en `.gitignore`. No entra en el commit, pero un `git add .` lo sumaría.
- La salida de tests de trelew muestra `warning: g1 in exceptions.json is not confirmed: the building is kept`. Es el comportamiento previsto del escenario 23; no es un fallo.

## Tramo 5 de la etapa 1: Capilla Tabernacl y Municipalidad (2026-12-23, rama `nuevo/capilla-y-municipalidad`)
Los dos se suman a `bake/models.py`. Cada uno se ubica por su nombre en OpenStreetMap (si no está una sola vez, el bake se detiene) y su frente sale de las calles: la capilla, el lado más cercano a Belgrano; la municipalidad, la esquina más cercana a San Martín y Rivadavia. No se toca el motor y no hay dependencias, variables ni fuentes nuevas.

**Qué se ve**
- **Capilla:** nave de ladrillo con techo gris a dos aguas (alero 4 m, cumbrera 7,5 m), borde blanco en el hastial, puerta apuntada ancha de color madera, una ventana apuntada a cada lado y tres angostas en cada costado. El cuerpo angosto del fondo, que está en el contorno de OpenStreetMap, va bajo el mismo techo.
- **Municipalidad:** esquina cortada en una ochava de 11,5 m; galería con cuatro columnas sobre pedestales y dintel recto; balcón curvo central sobre dos ménsulas, con su parapeto; tres arcos iguales de medio punto; escalinata con laterales en el tramo central; parapeto de 8 m y mástil de 11 m. Los demás muros llevan las ventanas del motor en una sola planta.

**Ochava: es estimada.** OpenStreetMap dibuja la esquina recta. Se corta por la pregunta 3 de la spec y queda dicho en `registry/map.json` y en "About". El escenario 28 de la spec ya la nombra como excepción al contorno de OpenStreetMap.

**Fotos y capturas de referencia** (aportadas el 2026-12-23, no se suben): solo para forma y materiales, sin medir ni calcar. Las ventanas de los costados de la capilla salen de la mitad histórica de la foto. La persona responsable aprobó dejarlas; siguen siendo estimadas, sin confirmar que hoy existan. No se encontró nada que contradiga el contorno ni la orientación de los dos ways.

**Del Salón San David (pendientes)**
- Las ventanas del cuerpo de atrás ya no tienen rectángulos oscuros encima. El muro se parte a los 3,2 m (un piso) y no a los 4 m como decía el pendiente: a 4 m la sombra quedaba. Arriba la pared sale lisa y casi con la misma luz.
- "About" dice "near Juan Manuel de Rosas street" y la ficha nombra al salón como ejemplo.
- En el código: el lado del bloque de atrás se elige por metros, `outline()` recibe `spec`, los márgenes están explicados y las aberturas pasaron a `models.json`. El título del test del cuerpo de atrás ahora se comprueba entero.

**Descargas:** `canopy.py` espera 60 s como máximo, abre las teselas solo como GeoTIFF y comprueba su sha256 (si la fuente las cambia, el bake se detiene); `bake.sh` pone tiempo de espera a la de OpenStreetMap, sin sha256 porque ese archivo cambia todos los días.

**Qué cambia en el mapa** (contra el mapa del tramo 4): solo el tile `0_-1` de edificios (`b`, `m` y `l`), dentro de los tres edificios. Suelo, `f` y árboles idénticos. Tiles: 7.780.562 a 7.783.403 bytes. Repetir el bake da los mismos tiles `b`, `m`, `g`, `f` y `t`. De lejos la capilla no se dibuja, igual que antes.

**Archivos (9):** `bake.sh`, `bake/canopy.py`, `bake/models.py`, `bake/models.json`, `registry/map.json`, `city.json`, `tests/reconocible.test.ts` (todos en `cities/trelew/`), la spec y `ESTADO.md`.

**Tests** (`reconocible.test.ts`): escenarios 3, 26, 27 y 28, con datos inventados y sobre el mapa generado; la rama se sumó a la del escenario 20. Ajustados: `outline()` recibe `spec`, la comprobación de paredes lisas pasó a una función compartida y el del cuerpo de atrás exige además que llegue al frente.

**Verificación:** typecheck ok; trelew 141 de 141, seattle 54 (2 saltados), boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks).

### Capturas (escenario 32): aprobadas por la persona responsable el 2026-12-23
Aprobó las capturas de la vuelta 2 y sus valores estimados, aceptando tres puntos: la municipalidad gris al mediodía, el filo claro sobre los vidrios de sus arcos y las facetas suaves de la capilla. El gris del mediodía queda como pendiente a evaluar en el tramo 6.

Fuera del repo. Son las de la vuelta 2, con los mismos encuadres que las de la vuelta 1: `antes-*` y `despues-*` de los dos edificios (de cerca, costados, media, planta) y del salón sobre Belgrano; además de tarde, de noche, de lejos y al tocarlos. Las `antes-*` no cambiaron.

### Revisiones manuales pendientes
- Parecido con las fotos (escenario 26).
- La municipalidad sigue gris al mediodía: su frente queda en sombra y la luz es del motor. El tono nuevo es apenas más cálido y se nota de tarde. Aceptado con las capturas; se evalúa en el tramo 6 (ver "Pendientes").
- Puerta y ventanas en arco: quedan facetas suaves de distinto tono alrededor del centro. Aceptado con las capturas.
- Arcos de la municipalidad: sobre el vidrio se ve un filo claro (la cara de arriba de la pieza, que el motor pinta como techo). Aceptado con las capturas.
- Ficha al tocar: 8 m en los dos. Se probó el clic en el centro de cada uno; falta en los bordes y en los edificios pegados.
- Texto de "About" y de la ficha en 375, 768 y 1280 px, con texto al 200 % y solo con teclado: no se miró. El contraste de la ficha sigue en el incumplimiento conocido del tramo 4.
- En 375 px con gestos táctiles y en un equipo con tarjeta gráfica: mirar las manchas granuladas junto al balcón y en la galería de la municipalidad, y que las aberturas, los marcos y el borde del hastial no parpadeen.
- Tocar los vecinos pegados a la capilla: no tienen que responder "Capilla Tabernacl".
- Bloqueantes descartados: ninguno.
- La consola muestra respuestas fallidas de los datos en vivo (se capturó sin el servidor, solo con Vite).

## Propuesta de commit (etapa 1, tramo 5)
```
Nuevo: Capilla Tabernacl y Municipalidad con forma propia

Por qué: los dos se veían como bloques iguales a cualquier otro. Formas y alturas estimadas a partir de fotos y conocimiento local; la ochava de la municipalidad también. La municipalidad lleva tres arcos con marco de madera y un crema algo más cálido. De paso, se cierran pendientes del salón y de las descargas de árboles.
Zonas: cities/trelew/ (bake.sh, bake/canopy.py, bake/models.py, bake/models.json, registry/, city.json, tests/), la spec y ESTADO.md. No se toca el motor.
Cómo se probó: tests con datos inventados y sobre el mapa generado; comparación de tiles; capturas de antes y después; typecheck, tests y build en trelew, seattle y boston.
```

## Revisión del tramo 5 de la etapa 1, vuelta 3 (2026-12-23)
Decisión: **aprobado**. Código aprobó sin bloqueantes y dio por resueltos los tres de la vuelta 2. UI y UX valen de la vuelta 2 y Seguridad de la 1: en esta vuelta solo cambiaron `cities/trelew/tests/reconocible.test.ts` y `ESTADO.md`. Ninguno descartado en ninguna vuelta.

**Ruta:** `PR`, 9 archivos. Sin cambios en el motor, dependencias ni variables de entorno.

**Para el PR:** los números finales son 146 tests de trelew y tiles de 7.783.622 bytes.

**Antes del commit**
- [x] La persona responsable aprueba las capturas y los valores estimados.
- [x] La persona responsable autoriza commit, push y PR.
- [x] Repetir la búsqueda de claves, porque `ESTADO.md` cambió después de los checks, y revisar el diff completo.
- [x] Agregar los 9 archivos por nombre; `revisiones/` no entra.

## Checks del tramo 5 de la etapa 1, vuelta 3 (2026-12-23)
Resultado: **ok**. Fallos: 0. Avisos: 4.

Corridos con los comandos de la sección "Checks" de `CLAUDE.md`. El repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, por la decisión ya en `main`. El tramo no cambia `package.json`, el lock ni `.npmrc`, así que no hizo falta `npm ci`.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 146 de 146, ninguno saltado, con el mapa generado.
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok en las tres.
- Claves con Betterleaks 2.0.3 (fuera del repo), sobre una copia de los 9 archivos modificados y de `revisiones/`, fuera del repo: sin hallazgos. Antes se comprobó con una clave sintética de prueba, que se detectó. Sin `.env` en el diff ni sin ignorar (`.env` está en `.gitignore`). Sin lecturas nuevas de variables de entorno. Sin IPs en lo agregado; las URL son las de licencias y una de prueba (`example.invalid`) en un test.
- Palabras `password`, `pass`, `secret`, `token` y `api key` en las líneas agregadas: ninguna.
- Cobertura: escenarios 3, 20, 26, 27 y 28 con test (título con su número). Escenario 32: revisión manual, no cuenta como faltante.
- Ruta: 9 archivos, por debajo del límite de 10. Ninguno de la lista de riesgo de la spec. Sin cambios en el motor. Se mantiene `PR`.
- Alcance: los 9 archivos modificados están en la lista del tramo 5 de la spec.
- Propuesta de commit: `Nuevo: Capilla Tabernacl y Municipalidad con forma propia`, 57 caracteres, tipo válido.

Avisos:
- Test existente modificado: `cities/trelew/tests/reconocible.test.ts`, con 53 líneas quitadas y 496 agregadas contra `main`. La spec prevé cambios en los escenarios 20, 26, 27 y 28. Lo decide el revisor de Código.
- `revisiones/` está sin seguimiento en la raíz y no figura en `.gitignore`. No entra en el commit, pero un `git add .` lo sumaría.
- Escenario 32 pendiente: las capturas y los valores estimados los aprueba la persona responsable antes del commit.
- Los `bake.sh` y `bake/canopy.py` cambian descargas (tiempo de espera y sha256). Está previsto en la spec, así que no es alcance ajeno.

## Correcciones del tramo 5 de la etapa 1, vuelta 3 (2026-12-23)
Los seis hallazgos de la revisión de la vuelta 2 están corregidos, todos en `cities/trelew/tests/reconocible.test.ts`.

1. La escalinata saca sus cajas de `facePieces('municipalidad')` y `span()`.
2. Los vértices de los tiles se leen en una sola función, `vertices()`; cada test conserva su filtro.
3. Quitados `styles.brick`, `styles.plain` y la clave `'front'` de `facts()`.
4. El comentario de la pared lisa está sobre `expectSmooth()`.
5. `const floor = out.h.floor;`, y en la escalinata el primer valor de `gallery` se llama `bottom`.
6. El test de las ventanas del salón pasó al `describe` "Escenario 26: el modelo reemplaza al bloque".

Las comprobaciones son las mismas. No cambiaron `bake/`, `city.json`, el registro ni la spec; no se repitieron el bake ni las capturas.

**Verificación:** typecheck ok; trelew 146 de 146 (ninguno saltado), seattle 54 (2 saltados), boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks).

## Correcciones del tramo 5 de la etapa 1, vuelta 2 (2026-12-23)
Rutas dentro de `cities/trelew/`. Los números son los de la lista de la vuelta 1.

1. Tests nuevos (escenario 26) sobre `models.parts`: tres arcos, losa y parapeto del balcón, y borde del hastial. Cada uno falló al quitar su pieza.
2. `outside()` y la lectura de fichas (`mapRecords()`) son funciones compartidas, con las mismas comprobaciones.
3. `along` pasa a `_`.
4. **Resuelto en parte.** Causa comprobada: el tile redondea cada esquina a 1/16 m y la cara, cortada en abanico desde una esquina, tenía triángulos finos inclinados hasta 24 grados. Ahora se corta desde el centro: la hoja de la puerta llega a 7 grados. Quedan facetas suaves. Ajustar además los puntos a la grilla bajaba a 3 grados, pero deformaba los arcos (una ventana salía hasta 29 cm más ancha): se descartó. El salón no cambia.
5. La ficha nombra a los tres.
6. Si falta una calle, el bake se detiene y nombra el edificio y la calle.
7. Byte de color de la municipalidad: 158 pasa a 29, elegido comparando 158, 58, 29 y 43 en un mismo encuadre. La diferencia es chica.
8. Marco color madera en los tres arcos.

**Verificación:** typecheck ok; trelew 146 de 146 (ninguno saltado), seattle 54 (2 saltados), boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks).

**Mapa:** contra el de la vuelta 1 solo cambian los tiles `b`, `m` y `l` `0_-1`, en la capilla y la municipalidad; suelo, `f` y árboles idénticos. Tiles: 7.783.622 bytes. No se repitió el bake para comparar consigo mismo.

**Archivos:** los mismos 9; en esta vuelta cambiaron `bake/models.py`, `city.json`, `tests/reconocible.test.ts` y `ESTADO.md`. No cambian descargas, fuentes ni licencias.

## Checks del tramo 5 de la etapa 1, vuelta 2 (2026-12-23)
Resultado: **ok**. Fallos: 0. Avisos: 4.

Corridos con los comandos de la sección "Checks" de `CLAUDE.md`. El repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, por la decisión ya en `main`. El tramo no cambia `package.json`, el lock ni `.npmrc`, así que no hizo falta `npm ci`.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 146 de 146, ninguno saltado, con el mapa generado (los tiles de `web/public/city/` son posteriores a `bake/models.py`).
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok en las tres.
- Claves con Betterleaks 2.0.3 (fuera del repo), sobre una copia de los 9 archivos modificados y de `revisiones/`, fuera del repo: sin hallazgos. Antes se comprobó con una clave sintética de prueba, que se detectó. Sin `.env` en el diff ni sin ignorar (`.env` está en `.gitignore`). Sin lecturas nuevas de variables de entorno. Sin IPs ni rutas de la sesión en lo agregado.
- Palabras `password`, `pass`, `secret`, `token`, `api key` y `bearer` en las líneas agregadas: solo aparecen en prosa de `ESTADO.md` (la lista de búsquedas de los checks). Ningún valor escrito a mano.
- Cobertura: escenarios 3, 20, 26, 27 y 28 con test (título con su número). Escenario 32: revisión manual, no cuenta como faltante.
- Ruta: 9 archivos, por debajo del límite de 10. Ninguno de la lista de riesgo de la spec. Sin cambios en el motor. Se mantiene `PR`.
- Alcance: todos los archivos modificados están en la lista del tramo 5 de la spec.
- Propuesta de commit: `Nuevo: Capilla Tabernacl y Municipalidad con forma propia`, 57 caracteres, tipo válido.

Avisos:
- Test existente modificado: `cities/trelew/tests/reconocible.test.ts`, con 46 líneas quitadas y 504 agregadas contra `main`. La spec prevé cambios en los escenarios 20, 26, 27 y 28. Lo decide el revisor de Código.
- `revisiones/` está sin seguimiento en la raíz y no figura en `.gitignore`. No entra en el commit, pero un `git add .` lo sumaría.
- Escenario 32 pendiente: las capturas y los valores estimados los aprueba la persona responsable antes del commit.
- Los `bake.sh` y `bake/canopy.py` cambian descargas (tiempo de espera y sha256). Está previsto en la spec, así que no es alcance ajeno.

## Revisión del tramo 5 de la etapa 1, vuelta 2 (2026-12-23)
Decisión: **vuelve al Builder**. Tres bloqueantes, todos de Código y todos comprobados. UX y UI aprobaron sin bloqueantes; Seguridad vale de la vuelta 1. Los tres bloqueantes de la vuelta 1 están resueltos. Ninguno descartado.

**A corregir** (todo en `cities/trelew/tests/reconocible.test.ts`)
1. **Bloqueante** (Código). `:1167-1181`: el test de la escalinata repite en su script la proyección sobre el frente que ya hace `facePieces()` (`:1010`). Sacar las cajas de `facePieces('municipalidad')` y `span()`, con las mismas comprobaciones.
2. **Bloqueante** (Código). `:1385-1394`: `drawn()` repite la lectura de vértices de los tiles de `:928-937`. Dejar una sola función compartida; cada test conserva su filtro (100 m, distancia al contorno).
3. **Bloqueante** (Código). `:1027`: `styles.brick` y `styles.plain` no se leen en ningún test; `:1377`: tampoco la clave `'front'` de `facts()`. Quitarlos. En `:1378`, `plan['front']` sí se usa: queda.
4. Sugerencia (Código). `:1471`: el comentario "Una pared lisa..." quedó encima de `outside()`; va sobre `expectSmooth()` (`:1495`).
5. Sugerencia (Código). `:1200`: `const floor = out.h.floor;`. En `:1182`, `floor` es el primer valor de `gallery` y no el piso: darle otro nombre.
6. Sugerencia (Código). `:1270`: mover el test del salón fuera del `describe` de la capilla y la municipalidad.

No aflojar ninguna comprobación ni tocar `bake/`, `city.json` o el registro: así el mapa y las capturas de la vuelta 2 siguen valiendo.

**Revisores de la vuelta 3:** Código. UI y UX no vuelven a correr, salvo que la persona responsable pida cambios sobre las capturas: en ese caso entran en esta misma vuelta, con bake y capturas nuevos, y corren también UI y UX.

**Para mirar al aprobar las capturas** (UI y UX, sin bloquear): al mediodía la municipalidad se sigue viendo gris y se lee crema solo de tarde, cuando la spec dice "color crema"; el filo claro sobre los vidrios de sus arcos; las facetas suaves de la puerta y las ventanas de la capilla.

**Ruta:** `PR`, 9 archivos. Sin cambios en el motor, dependencias ni variables de entorno.

## Revisión del tramo 5 de la etapa 1, vuelta 1 (2026-12-23)
Decisión: **vuelve al Builder**. Tres bloqueantes, todos de Código y todos comprobados. Seguridad, UX y UI aprobaron sin bloqueantes. Ninguno descartado.

**A corregir** (rutas dentro de `cities/trelew/`)
1. **Bloqueante** (Código). `tests/reconocible.test.ts:1145-1174`: ningún test comprueba los tres arcos de la municipalidad (`bake/models.py:465`) ni la pieza dibujada del balcón (`bake/models.py:451-459`): de él solo se miran las ménsulas y números de `models.json` (`:1170-1173`). Tampoco el borde blanco del hastial de la capilla (`bake/models.py:394-398`). Comprobarlos sobre las piezas que devuelve `models.parts`, y ver que cada test falla si se quita su pieza. Lo pide el escenario 26.
2. **Bloqueante** (Código). `tests/reconocible.test.ts:1290-1300`: `outside()` repite la de `:928-938`, y la lectura de registros de `b` (`:1328-1331`) repite la de `salon()` (desde `:950`). Pasarlas a funciones compartidas, sin aflojar ninguna comprobación.
3. **Bloqueante** (Código). `bake/models.py:419`: en `_hall`, `along` no se usa. Cambiarlo por `_`.
4. Sugerencia (UI). `bake/models.py:302` (`arch`) y `:312` (`opening`): la hoja de la puerta de la capilla muestra cuñas claras y oscuras en abanico. UI supone que es el redondeo a 1/16 m, sin comprobarlo: buscar primero la causa. Si no se arregla con un cambio chico y sin tocar el motor, dejarlo y anotarlo para las capturas.
5. Sugerencia (UX). `city.json:42`: la ficha de la capilla y la de la municipalidad ponen de ejemplo solo al Salón San David. Nombrar los tres y ajustar el test de `tests/reconocible.test.ts:1211`.
6. Sugerencia (Código). `bake/models.py:231` y `:243`: si falta una calle, el bake se detiene con un `KeyError` que no nombra el edificio. Usar `_stop(spec, ...)`, con su test.
7. Pedido aprobado. Tono más cálido para la municipalidad, con la gama del motor y sin tocarlo. UI propone un byte menor de 64 en lugar de `CREAM = 158`; al mediodía seguirá algo apagada.
8. Pedido aprobado. Marco simple color madera en los tres arcos de la municipalidad, con su test sobre las piezas de `models.parts` (escenario 26). Los vidrios en abanico y el resto de la carpintería siguen fuera.

**Respondido por la persona responsable (2026-12-23)**
- Tono más cálido para la municipalidad: sí (corrección 7).
- Marco color madera en sus tres arcos: sí (corrección 8). La spec ya lo pasa a "Se verá".
- Ventanas de los costados de la capilla: se quedan las tres de cada lado. Aprobó dejarlas, no afirmó que hoy existan: siguen siendo estimadas.
- Ochava estimada: el escenario 28 de la spec ya la nombra.
- Noche: los frentes de los dos edificios quedan sin ventanas encendidas. No se cambia nada.

**Revisores de la vuelta 2:** Código, UI y UX. Seguridad no vuelve a correr, salvo que cambien las descargas, las fuentes o las licencias.

**Capturas:** cambian el color y los arcos de la municipalidad, así que hay que repetir el bake y las capturas; se aprueban las nuevas.

**Ruta:** `PR`, 9 archivos, con la spec. Sin cambios en el motor, dependencias ni variables de entorno.

**Se suma a las revisiones manuales:** tocar los vecinos pegados a la capilla, que no tienen que responder "Capilla Tabernacl"; y mirar con tarjeta gráfica las manchas granuladas junto al balcón y en la galería, y que las aberturas y el borde del hastial no parpadeen.

## Checks del tramo 5 de la etapa 1, vuelta 1 (2026-12-23)
Resultado: **ok**. Fallos: 0. Avisos: 4.

Corridos con los comandos de la sección "Checks" de `CLAUDE.md`. El tramo no cambia `package.json` ni el lock, así que no hizo falta `npm ci`.
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 141 de 141, ninguno saltado, con el mapa generado (escrito después del último cambio de `bake/`).
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok en las tres.
- Claves con Betterleaks 2.0.3 (instalado fuera del repo), sobre una copia de los 8 archivos del tramo, `ESTADO.md` incluido: sin hallazgos. Control con una clave sintética: detectada. Búsqueda de `password`, `pass`, `secret`, `token`, `api key` y `bearer` en las líneas agregadas: ninguna. Sin `.env` en el diff (`.env` está en `.gitignore`). Sin lecturas nuevas de variables de entorno. Las URL agregadas son de licencias y una de prueba en un test.
- Cobertura: escenarios 3, 20, 26, 27 y 28 con test (título con su número). Escenario 32: revisión manual, no cuenta como faltante.
- Ruta: 8 archivos, por debajo del límite de 10. Ninguno de la lista de riesgo, sin cambios en el motor. Se mantiene `PR`.
- Propuesta de commit: `Nuevo: Capilla Tabernacl y Municipalidad con forma propia`, 57 caracteres, tipo válido.

Avisos:
- Test existente modificado: `cities/trelew/tests/reconocible.test.ts`, con 27 líneas quitadas y 381 agregadas. La spec prevé cambios en los escenarios 20, 26, 27 y 28. Lo decide el revisor de Código.
- `revisiones/` está sin seguimiento en la raíz (cinco notas del tramo 4) y no figura en `.gitignore`. No entra en el commit, pero un `git add .` lo sumaría.
- El texto del escenario 28 de la spec solo nombra al salón como excepción al contorno de OpenStreetMap. La ochava de la municipalidad también es estimada (lo anotó el Builder). Resuelto el 2026-12-23: la spec ya la nombra.
- Escenario 32 pendiente: las capturas y los valores estimados los aprueba la persona responsable antes del commit.

## Revisión del tramo 4 de la etapa 1, vuelta 2 (2026-12-23)
Decisión: **aprobado**. La persona responsable aprobó el 2026-12-23 las capturas, los valores estimados y los puntos a decidir: pared de Belgrano lisa, frente sin luces de noche, rectángulos oscuros del cuerpo de atrás (se quitan en el tramo 5) y contraste de la ficha como incumplimiento conocido. Código, UI y UX aprobaron sin bloqueantes; Seguridad vale de la vuelta 1, porque no cambiaron las descargas, las fuentes ni las licencias. Los cuatro bloqueantes de la vuelta 1 están resueltos. Ninguno descartado en ninguna vuelta.

**Contraste de la ficha, para decidir con las capturas.** UI midió 3,2:1 a 3,5:1 en el texto chico de la ficha, donde está la frase nueva "Some buildings are simplified models..."; AA pide 4,5:1. UI no lo marcó bloqueante y no vuelve al Builder: el color es del motor (`web/src/style.css`), ese párrafo ya se veía así y la spec deja los componentes del motor sin cambios. La información sobre el salón también está en "About", que sí cumple. Queda como incumplimiento conocido. Alternativa: quitar la frase de la ficha; el resto del párrafo seguiría con el mismo contraste.

**Si se piden cambios sobre las capturas:** el tramo se reabre como vuelta 3, con bake, capturas y checks nuevos, y entran también las sugerencias de esta vuelta anotadas en "Pendientes".

**Ruta:** `PR`, 10 archivos, en el límite. Sin cambios en el motor, dependencias ni variables de entorno.

**Antes del commit**
- [x] La persona responsable aprueba las capturas y los valores estimados, y autoriza commit, push y PR.
- [x] Repetir la búsqueda de claves, porque `ESTADO.md` cambió después de los checks, y revisar el diff completo.
- [x] Agregar los 10 archivos por nombre; `revisiones/` no entra.

## Checks del tramo 4 de la etapa 1, vuelta 2 (2026-12-23)
Resultado: **ok**. Fallos: 0. Avisos: 4.

Corridos con los comandos de la sección "Checks" de `CLAUDE.md`:
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 122 de 122, ninguno saltado, con el mapa generado (`web/public/city/`, tiles escritos a las 16:43, después del último cambio de `bake/models.py` a las 16:43).
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok en las tres. `dist/` quedó con la build de trelew.

**Claves con Betterleaks 2.0.3** (instalado fuera del repo, según `CLAUDE.md`): sobre una copia de los 10 archivos del tramo (8 modificados, `bake/models.py` y `bake/models.json` sin seguimiento), fuera del repo: sin hallazgos. Antes se comprobó que detecta una clave sintética de prueba. Repetir antes del commit, porque cambian archivos.

Revisión manual adicional: en las líneas agregadas de los 10 archivos no hay palabras `password`, `pass`, `secret`, `token`, `api key` ni `bearer`. Las únicas URL son las de licencias. Sin `.env` en el diff; `.env` está en `.gitignore`. Los archivos nuevos no leen variables de entorno ni hacen descargas.

Verificado sin hallazgos:
- Cobertura: escenarios 20, 22, 26, 27, 28, 33 y 36 con test (describe o título con su número). Escenario 32: revisión manual.
- Ruta: 10 archivos, en el límite; ningún archivo de la lista de riesgo nuevo. Se mantiene `PR`.
- Propuesta de commit: `Nuevo: Salón San David con forma propia en el mapa de Trelew`, 61 caracteres, tipo válido.

Avisos:
- Tests existentes modificados: `cities/trelew/tests/reconocible.test.ts` con 12 líneas quitadas y 327 agregadas (escenarios 22 y 20, más comentarios); `cities/trelew/tests/trelew.test.ts` con 1 línea cambiada: la lista de archivos del escenario 8 suma `bake/models.py` y `bake/models.json`. La spec no lista el 8 entre los escenarios del tramo. Lo decide el revisor de Código.
- `revisiones/` (cinco notas de revisión del tramo 4) está sin seguimiento en la raíz y no figura en `.gitignore`. No entra en el commit, pero un `git add .` lo sumaría.
- Tramo en el límite de 10 archivos.

## Correcciones del tramo 4 de la etapa 1, vuelta 2 (2026-12-23)
Los siete hallazgos de la revisión de la vuelta 1 están corregidos.

1. Paredes lisas: `v` pasa de 10 a 11,25 en `bake/models.py`. Las franjas y el punteado del muro central ya no se ven en las capturas. Test nuevo (escenario 26), que lee del sombreado del motor el piso y el alto de ventana.
2. El test del escenario 26 sobre el mapa identifica los vértices del modelo por su byte de color (descontando otros edificios con el mismo), sin usar la distancia que comprueba. Probado con un vértice movido fuera: falla con 3,2 m.
3. El test del escenario 33 comprueba que no quedan geometría ni registros de los tres bloques reemplazados. Probado devolviendo los bloques viejos a una copia del mapa: falla.
4. Quitados `pitches` y `far`.
5. `text.buildingRest`: la ficha dice que algunos edificios son modelos con forma y alturas estimadas.
6. "About": frase del salón más simple, con las mismas fuentes y licencias, y dice cuáles son las tres canchas con líneas.
7. Se borran las carpetas temporales y se corrigió el comentario de `drawnHits`.

**Además, encontrado en las capturas nuevas y corregido** (es parte del hallazgo 1: el lado de Belgrano de la torre no salía liso). El cuerpo de atrás tenía una astilla de ancho cero que subía hasta la esquina y levantaba una pared con ventanas en el mismo plano que la torre: se veía como una trama. Una línea en `outline()` y un test nuevo (escenario 36). Cambian 8 triángulos en cada nivel de detalle y las cajas de toque del cuerpo de atrás empiezan donde termina el frente.

**Sin corregir, para que lo vean los revisores:** sobre las ventanas del cuerpo de atrás sigue la hilera de rectángulos oscuros (sugerencia 2 de UI).

**Verificación:** typecheck ok; trelew 122 de 122 (ninguno saltado), seattle 54 (2 saltados), boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks). Mismos 10 archivos; el motor y la spec no se tocaron en esta vuelta.

**Capturas nuevas:** fuera del repo, pendientes de aprobación. Antes y después (`frente-detalle`, `esquina-detalle`, `cerca-frente`, `cerca-esquina`, `cerca-belgrano`, `media`, `planta`), más `despues-lejos`, `despues-noche-cerca-frente` y `despues-al-tocarlo`. Reemplazan a las de la vuelta 1; los encuadres cambian apenas.

## Checks del tramo 4 de la etapa 1, vuelta 1 (2026-12-23)
Resultado: **ok**. Fallos: 0. Avisos: 4. Corridos con los comandos de la sección "Checks" de `CLAUDE.md`, por cuenta propia, sin dar por buenos los resultados del Builder. El repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, y la regla ya está en `main`: no se agregan. La búsqueda de claves se corrió con Betterleaks 2.0.3, instalado fuera del repo.

Verificado sin hallazgos:
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 120 de 120, ninguno saltado, con los tests del mapa generado (`web/public/city/`, generado el 2026-12-23 a las 16:25; no se versiona).
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok en las tres.
- Sin `package.json` ni lock cambiados: no hizo falta `npm ci`.
- Claves: Betterleaks 2.0.3 sobre una copia de los 10 archivos del tramo (8 modificados y `bake/models.py` y `bake/models.json` sin seguimiento), fuera del repo: sin hallazgos. Antes se comprobó que detecta una clave sintética de prueba. Búsqueda de `password`, `pass`, `secret`, `token` y `api key` en las líneas agregadas: sin valores escritos a mano. Sin `.env` en el diff. Sin lecturas nuevas de variables de entorno ni descargas en el código agregado.
- Menciones privadas en las líneas agregadas: ninguna de personas, clientes ni repos privados.
- Alcance: 10 archivos, todos de la lista del tramo. Sin cambios en `server/`, `shared/`, `web/src/`, `tools/` ni `package.json`.
- Cobertura: escenarios 5, 20, 22, 26, 27, 28, 33 y 36 con test con su número en el título. Los que necesitan el mapa generado corrieron con él, ninguno saltado. Revisión manual, sin cambios: escenario 32 y el parecido de los escenarios 26 y 30 con las fotos.
- Ruta: 10 archivos, en el límite. Sin dependencias, variables de entorno ni formularios nuevos. Se mantiene `PR`.
- Propuesta de commit: primera línea de 61 caracteres, tipo `Nuevo`.

Avisos:
- Tests existentes modificados, previstos en la spec (escenarios 5, 20 y 22): `cities/trelew/tests/reconocible.test.ts` con 9 líneas quitadas y 256 agregadas; `cities/trelew/tests/trelew.test.ts` con 1 línea cambiada. Lo decide el revisor de Código.
- Al correr los tests de Trelew aparece en la salida `warning: g1 in exceptions.json is not confirmed: the building is kept`. No hace fallar nada: es el comportamiento del escenario 23 para una detección sin confirmar.
- Resuelto: `ESTADO.md` mencionaba una ruta local de la sesión. Ya no figura.
- Tramo en el límite de 10 archivos: cualquier archivo más cambia la ruta.

## Revisión del tramo 4 de la etapa 1, vuelta 1 (2026-12-23)
Decisión: **vuelve al Builder**. Cuatro bloqueantes, tres de Código y uno de UI, todos comprobados. Seguridad y UX aprobaron sin bloqueantes. Ninguno descartado.

**A corregir**
1. **Bloqueante** (UI). `cities/trelew/bake/models.py:318`: con `v` = 10 m, el motor oscurece franjas verticales de piso a techo en las torres y el cuerpo central (`web/src/engine/buildings.ts:47`, sombra de antepecho). Usar un `v` que caiga fuera de esa sombra; UI propone `max(top + 1, 11.25)`. Sin tocar el motor. Hay que repetir el bake y las capturas; mirar en ellas si sigue la hilera oscura sobre las ventanas del cuerpo de atrás y el punteado del muro central.
2. **Bloqueante** (Código). `cities/trelew/tests/reconocible.test.ts:907` y `:929`: solo se juntan vértices a menos de 1,6 m del contorno y después se pide que ninguno pase de 1,5 m, así que el test no ve un vértice más lejano. Identificar los vértices del modelo sin usar esa misma distancia.
3. **Bloqueante** (Código). `cities/trelew/tests/reconocible.test.ts:920`: el título dice "sin bloques superpuestos" y no se comprueba. Sumar la comprobación sobre el mapa generado: ni geometría ni registros de los tres bloques reemplazados (la pide el escenario 33).
4. **Bloqueante** (Código). `cities/trelew/tests/reconocible.test.ts:872` y `:885`: `pitches` se importa y `far` se calcula sin que nadie los use en ese script. Quitarlos.
5. Sugerencia (UX). `cities/trelew/city.json`: sumar `text.buildingRest`, que reemplaza el texto de la ficha sin tocar el motor, para decir que algunos edificios son modelos con forma estimada. Mantener lo que ya dice de las fuentes y las alturas: vale para todos los edificios.
6. Sugerencia (UX). `cities/trelew/city.json:47`: decir más simple la última frase del salón, sin perder fuentes ni licencias. De paso, el pendiente de este tramo: decir en `:46` cuáles son las tres canchas con líneas.
7. Sugerencia (Código). `cities/trelew/tests/reconocible.test.ts:761` y `:796`: borrar las carpetas temporales `OUT` y `again`. De paso, el pendiente de este tramo: la `again` de `:561` y el comentario de `drawnHits`.

**Revisores de la vuelta 2:** Código, UI y UX. Seguridad no vuelve a correr, salvo que cambien las descargas, las fuentes o las licencias.

**Capturas:** las actuales muestran las franjas de la corrección 1; las que se aprueban son las nuevas. Si la persona responsable responde antes sobre la forma o los valores, sus cambios entran en esta misma vuelta. Conviene que mire también el frente sin ventanas encendidas de noche.

**Ruta:** `PR`, 10 archivos, en el límite. Las correcciones no suman archivos. Sin cambios en el motor, dependencias ni variables de entorno.

## Tramo 4 de la etapa 1: Salón San David (2026-12-23, rama `nuevo/salon-san-david`)
Paso propio nuevo, `bake/models.py`, después de `world.sh` y de `pitches.py`; los valores estimados, con su origen, están en `bake/models.json`. No se toca el motor, no hay dependencias, variables ni descargas nuevas.

**Contorno recalculado con las coordenadas originales (escenario 36): cumple.** Frente de 19,15 m (envolvente de las detecciones: 14,96 x 8,73 m), 974 m2 en total. No pisa calzadas, veredas, la torre ni otros edificios; si no se cumpliera, el bake se detiene.

**Qué cambia en el mapa** (Overture 2026-12-16.0, contra el mapa anterior a este tramo)
- Se reemplazan las dos detecciones de la esquina y el bloque de atrás (way 1553208790), en los tres niveles de detalle (`b`, `m` y `l`).
- Se quita la detección de 17 m2 (`ff2d1129-0eca-4e32-9f34-dfa65b34de28`), confirmada como inexistente: `falseBuildings` pasa de 5 a 6.
- Comparado tile por tile: fuera del tile del salón (`0_-1`) la geometría de edificios es la misma; suelo, árboles y `f` son idénticos. En los demás `l` solo cambia el orden, como entre dos bakes.
- Todos los tiles: 7.832.331 a 7.844.743 bytes.
- Repetir el bake da los mismos tiles `b`, `m`, `g`, `f` y `t`, y los mismos triángulos en `l`.

**Valores para confirmar sobre las capturas** (además de los de la tabla "Qué se verá" de la spec)
- "Cuerpo de atrás 7 m" se tomó como la cumbrera, con alero de 5 m.
- Mástiles hasta 14 m: la spec no daba su altura. La ficha al tocarlo muestra 12 m en las torres (11,5 redondeado), sin contar el mástil.
- Cuerpo central: muros de 8 m, cumbrera de 9,6 m, bloque del remate de 10,2 m con dos puntas de 10,5 m.
- Medidas y alturas de puertas, ventanas y ventanal: estimadas a ojo, hoy escritas en `bake/models.py` y no en `models.json`.
- El cuerpo de atrás conserva una fila de ventanas del motor; el frente y las torres solo tienen las aberturas del modelo. El lado de Belgrano de la torre queda liso.

**Archivos (10, en el límite de la ruta):** nuevos `cities/trelew/bake/models.py` y `bake/models.json`; cambiados `bake.sh`, `bake/exceptions.json`, `registry/map.json`, `city.json` y los dos tests de `cities/trelew/`; más la spec y `ESTADO.md`. En la spec se corrigió además el texto del escenario 22.

**Tests nuevos** (`reconocible.test.ts`): escenarios 26, 27, 28, 33 y 36, con datos inventados y sobre el mapa generado. Se actualizaron a seis los dos tests del escenario 22, como pide la spec, y la rama se sumó a la lista del escenario 20.

**Verificación:** typecheck ok; trelew 120 de 120 en total (ninguno saltado), seattle 54 (2 saltados), boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter. Falta la búsqueda de claves (checks).

### Capturas (escenario 32): pendientes de aprobación
Fuera del repo. `antes-*` y `despues-*`: `frente-detalle` y `esquina-detalle` (más cerca de lo que deja el zoom, para ver la forma), `cerca-frente`, `cerca-esquina`, `cerca-belgrano`, `media` y `planta`; además `despues-lejos`, `despues-noche-cerca-frente` y `despues-al-tocarlo`. Dibujo por software, calidad alta, 15 de enero, 13:00 y 22:00.

### Revisiones manuales pendientes
- Escenario 32: la persona responsable aprueba las capturas de la vuelta 2 y confirma los valores estimados. No hay commit antes.
- Parecido con la foto (escenario 26).
- Las manchas cuadradas de los techos casi planos son el detalle que el motor dibuja en cualquier techo de la ciudad.
- De noche el salón no tiene ventanas encendidas en el frente ni en las torres, y es el único del entorno así: decidir si se acepta.
- El lado de Belgrano de la torre de la esquina no tiene ninguna abertura: confirmar si es así o si lleva ventanas en arco como el frente.
- Hilera de rectángulos oscuros sobre las ventanas del cuerpo de atrás, a lo largo de Belgrano (`despues-cerca-belgrano`): decidir si se acepta.
- Contraste de la ficha, 3,2:1 a 3,5:1 (AA pide 4,5:1): ver "Revisión del tramo 4 de la etapa 1, vuelta 2".
- Prueba en navegador, pendiente: tocar el salón en las torres, el centro y el cuerpo de atrás, y los dos edificios pegados, que no tienen que responder "Salón San David".
- El texto nuevo de la ficha vale para todos los edificios de la ciudad. Mirarlo al tocar un edificio en 375 px.
- "About" y "Data sources" con el texto y el registro nuevos, en 375, 768 y 1280 px, con texto al 200 % y solo con teclado: no se miraron.
- Salón en 375 px con gestos táctiles y en un equipo con tarjeta gráfica.
- Bloqueantes descartados: ninguno.
- La consola muestra respuestas 404 y 502 de los datos en vivo (se capturó sin el servidor, solo con Vite).

## Propuesta de commit (etapa 1, tramo 4)
```
Nuevo: Salón San David con forma propia en el mapa de Trelew

Por qué: el salón se veía como tres bloques sueltos y no se reconocía. Ahora llega a la esquina, con sus dos torres, el remate y el cuerpo de atrás; formas y alturas estimadas a partir de fotos y conocimiento local. Se quita una detección de 17 m2 que no existe. La ficha y "About" avisan qué es estimado.
Zonas: cities/trelew/ (bake.sh, bake/models.py, bake/models.json, bake/exceptions.json, registry/, city.json, tests/), specs/ (ajuste del tramo 4) y ESTADO.md. No se toca el motor.
Cómo se probó: tests del contorno, del modelo y del mapa generado; comparación de tiles; capturas de antes y después; typecheck, tests y build en trelew, seattle y boston.
```

## Tramo 3 de la etapa 1: líneas y arcos de las canchas (2026-12-23, rama `nuevo/lineas-de-canchas`)
Paso propio nuevo, `bake/pitches.py`, después de `world.sh`; al final corre `codec.py`. No se toca el motor, no hay dependencias ni variables nuevas.

**El terreno (escenario 34): resuelto sin tocar el motor.** La superficie de las tres canchas se vuelve a apoyar con los mismos triángulos del suelo base, entre 10 y 16 cm por encima. El escenario 35 no hizo falta. Comprobado cada 1 m en las canchas y en las líneas.

**Qué se ve**
| Cancha | Superficie | Cancha marcada | Área grande | Radio del círculo | Arcos |
|---|---|---|---|---|---|
| Noroeste de Victoriano Ayuso | 59,5 x 37,8 m | 57,5 x 34,4 m | 20,4 x 8,3 m | 4,6 m | 5 x 2 m |
| La otra de Victoriano Ayuso | 59,3 x 39,2 m | 57,3 x 34,2 m | 20,3 x 8,3 m | 4,6 m | 5 x 2 m |
| Sudeste | 94,4 x 52,1 m | 92,4 x 50,1 m | 29,7 x 12,2 m | 6,8 m | 5,4 x 2 m |

**El edificio que se quita.** La detección de Google `10a6f69a-2a39-4dee-812c-a89128f273a4` (40 m²), en el extremo noroeste, no existe: la persona responsable corrigió el 2026-12-23 su respuesta anterior. Está en `falseBuildings`; los edificios de Overture pasan de 58.119 a 58.118. La línea de fondo y el arco de esa cancha van a 1 m del extremo, como en las otras. El trazado ya solo esquiva calles.

**Algo que la spec no preveía, aprobado con las capturas:** la vereda y la calle se dibujan encima del borde sudoeste de las dos canchas de Victoriano Ayuso (unos 2 a 3,5 m), y el lateral se corre hacia adentro. Por eso esas canchas quedan cerca del 50 % de una reglamentaria, y no del 56 % estimado en la spec (área de 20 x 8 m en lugar de 22 x 9 m).

**Qué cambia en el mapa** (contra el mapa del tramo 2)
- Cambian dos tiles de suelo y dos de edificios, los de las tres canchas, y el de edificios a media distancia que tenía la construcción quitada. Fuera de eso, el suelo, las demás superficies (con su orden de dibujo), las estructuras y los demás edificios no cambian; `height.bin` tampoco.
- Todos los tiles: 7.521.753 a 7.525.533 bytes. Árboles sin cambios.
- Repetir el bake da los mismos tiles `b`, `m`, `g`, `f` y `t`. Los `l` cambian de orden entre corridas, como antes.
- El paso se corre siempre después de `world.sh` (así lo hace `bake.sh`): suelto, sobre tiles ya retocados, duplicaría líneas y arcos.

**Además, los pendientes del tramo 3:** textos de las canchas detectadas en `registry/map.json` y "About" ("License" incluido), aviso de `fixes.py` sin `confirmed`, 95 % de suelo claro en el cementerio, control de `drawnHits` y escenario 20 sin contar `revisiones/`.

**Archivos (10, en el límite de la ruta):** nuevo `cities/trelew/bake/pitches.py`; cambiados `bake.sh`, `bake/fixes.py`, `bake/exceptions.json`, `registry/map.json`, `city.json` y los dos tests de `cities/trelew/`; más la spec y `ESTADO.md`.

**Tests nuevos** (`reconocible.test.ts`, de 99 a 108 en total con trelew): escenarios 23, 31 y 34, con datos inventados y sobre el mapa generado. El test del escenario 5 se ajustó a lo que dice la spec (pasos propios después de `world.sh`).

**Verificación:** typecheck ok; trelew 108 de 108, seattle 54 (2 saltados), boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter.

**Si la descarga de Overture responde 403:** correr el bake sin variables de AWS (`env -u AWS_ACCESS_KEY_ID -u AWS_SECRET_ACCESS_KEY`). El bucket es público.

### Capturas (escenario 32): aprobadas por la persona responsable el 2026-12-23
Fuera del repo. Antes y después, de cerca y a media distancia, de las canchas de Victoriano Ayuso y del sudeste; arcos de cerca; y dos de noche. Dibujo por software, calidad alta, verano, 13:00 y 22:00.

### Revisiones manuales pendientes
- Los postes se ven gris oscuro en las caras en sombra: es la luz del motor sobre el material blanco. Aprobado con las capturas.
- De noche las líneas se ven tenues, sin luces propias, y de lejos se pierden. Aprobado con las capturas.
- "About" y "Data sources" con los textos y el registro nuevos, en 375, 768 y 1280 px, con texto al 200 % y solo con teclado: no se miraron.
- Canchas en 375 px con gestos táctiles, y en un equipo con tarjeta gráfica.
- La consola muestra un 404 de un recurso, también en las capturas del antes.
- Clic o toque sobre un arco y sobre una cancha: sin errores en la consola.
- Escenario 35: no se dio su condición.
- Bloqueantes descartados: ninguno.

### Cierre de la revisión del tramo 3 de la etapa 1, vuelta 4 (2026-12-23)
Decisión: **aprobado**. Código aprobó la corrección extra sin bloqueantes. Seguridad, UX y UI valen de la vuelta 3: desde entonces solo cambiaron `cities/trelew/tests/reconocible.test.ts` y `ESTADO.md`. Ninguno descartado en ninguna vuelta.
- El test sigue mirando todos los edificios del mapa; lo que cambia es que une solo los que tocan una de las tres canchas.
- Ruta `PR`: 10 archivos, en el límite. Sin cambios en el motor, dependencias ni variables de entorno.

**Antes del commit**
- [x] La persona responsable autoriza la corrección extra, aprueba las capturas nuevas y autoriza commit, push y PR.
- [ ] Repetir la búsqueda de claves, porque `ESTADO.md` cambió después de los checks, y revisar el diff completo.
- [ ] Agregar los 10 archivos por nombre; `revisiones/` no entra.

### Revisión del tramo 3 de la etapa 1, vuelta 3 (2026-12-23)
Decisión: **escalado a la persona responsable**. Queda un bloqueante, de Código, comprobado, y ya no hay más vueltas al Builder. Seguridad, UX y UI aprobaron sin bloqueantes. Ninguno descartado en ninguna vuelta.

**Sin resolver**
1. **Bloqueante** (Código). `cities/trelew/tests/reconocible.test.ts:625-626`: el test convierte de a uno los 58.118 edificios y los une todos, aunque solo importan los que tocan las tres canchas. Según Código, la unión sola tarda 9 s de los 15 s de límite; en los checks, el primer test que usa esos datos (escenario 34) tardó 16,3 s una vez y falló. Puede fallar según la carga del equipo.

**Qué se intentó:** nada todavía. El bloqueante es nuevo: esa parte del test se escribió en esta vuelta, al quitar la construcción de 40 m². El de la vuelta 1 está resuelto.

**Lectura del Approver:** no es un problema que se resista, se acabaron las vueltas. No afecta al mapa ni a lo que se ve.

**Propuesta:** autorizar una corrección más, solo de ese test: convertir los edificios con `fixes._shapes` y filtrar los que tocan las canchas antes de unirlos, sin subir `testTimeout`. Después, checks y revisor de Código. No hace falta repetir el bake ni las capturas. La alternativa es seguir con el test como está y aceptar que a veces falle.

**Construcción de 40 m²:** resuelto. No existe y se quita; la respuesta del 2026-12-23 corrige la anterior.

**Ruta:** `PR`, 10 archivos, en el límite. Sin cambios en el motor, dependencias ni variables de entorno.

**Corrección extra, autorizada por la persona responsable (2026-12-23)**
- El test sigue mirando todos los edificios del mapa para encontrar los que tocan alguna de las tres canchas, y une solo esos. No cambian `testTimeout`, la receta ni el mapa.
- El primer test que usa esos datos (escenario 34) pasó de 12,0 s a 3,4 s, con el límite en 15 s.
- Comprobado que sigue fallando con un edificio sobre una cancha: leyendo el original de Overture, sin dejar cambios, el escenario 31 da 1.931 m² construidos en lugar de 0.
- Typecheck ok; trelew 108 de 108.

### Revisión del tramo 3 de la etapa 1, vuelta 2 (2026-12-23)
Decisión: **aprobado**. Código y UX aprobaron sin bloqueantes; Seguridad y UI valen de la vuelta 1, porque no cambiaron la receta ni el dibujo. El bloqueante de la vuelta 1 está resuelto. Ninguno descartado en ninguna vuelta.
- Ruta `PR`: 9 archivos, sin cambios en el motor, dependencias ni variables de entorno.
- Si la persona responsable pide cambios sobre las capturas, el tramo se reabre como vuelta 3: se repiten el bake, las capturas y los checks, y corren los cuatro revisores.

**Respuesta de la persona responsable sobre las capturas (2026-12-23):** aprueba todo tal como está, salvo la construcción de 40 m², que no existe y se quita. Reabre el tramo como vuelta 3.

### Revisión del tramo 3 de la etapa 1, vuelta 1 (2026-12-23)
Decisión: **vuelve al Builder**. Un bloqueante, de Código, comprobado. Seguridad, UX y UI aprobaron sin bloqueantes. Ninguno descartado.

**A corregir**
1. **Bloqueante** (Código). `cities/trelew/tests/reconocible.test.ts:474-477` y `:736-738`: `tileAt()`, nueva en este tramo, repite la descompresión y decodificación que ya hacía `each()`. Que `each()` use `tileAt()`.
2. Sugerencia (Código). `cities/trelew/tests/reconocible.test.ts:636`: en el mapa generado, las muestras de las líneas descartan antes lo que cae sobre edificios, así que el test no vería una línea o un arco encima de la construcción de 40 m² (escenario 31). Sumar esa comprobación sobre el mapa generado.
3. Sugerencia (UX). `cities/trelew/city.json:45`: "around that detection" no tiene antecedente. Decir antes que se habían detectado como edificios por error, sin perder la licencia, "modified version" ni el conocimiento local.

**Revisores de la vuelta 2:** Código y UX. Seguridad y UI no vuelven a correr, salvo que cambie `bake/pitches.py` u otra parte de la receta.

No hace falta repetir el bake: no cambia el dibujo. Si la persona responsable pide cambios sobre las capturas (por ejemplo, separar el arco de la construcción), entran en esta misma vuelta: ahí sí se repite el bake, se muestran capturas nuevas y corren también UI y Seguridad.

**Ruta:** `PR`, 9 archivos, sin cambios en el motor.

**Claves:** Betterleaks 2.0.3, fuera del repo, corrió sobre los 9 archivos después de los checks: sin hallazgos. Se repite antes del commit, porque cambian archivos.

**Correcciones de la vuelta 2 (2026-12-23)**
1. `each()` usa `tileAt()`: la decodificación de tiles queda en un solo lugar.
2. Test nuevo del escenario 31 sobre el mapa generado: ninguna línea dibujada cae sobre un edificio de las canchas y ningún arco lo atraviesa.
3. "About" dice antes que las dos canchas se habían detectado como edificios por error.
4. La nota sobre el 403 de Overture quedó redactada en condicional.

No cambiaron la receta, el arco, las líneas ni el tamaño de las canchas, y no se repitió el bake. Typecheck ok; trelew 109 de 109; build de trelew ok.

### Checks del tramo 3 de la etapa 1, vuelta 2 (2026-12-23)
Resultado: **ok**. Fallos: 0. Avisos: 3. Corridos con los comandos de la sección "Checks" de `CLAUDE.md`, repetidos después de las correcciones de la revisión. El repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, y la regla ya está en `main`: no se agregan.

Verificado sin hallazgos:
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 109 de 109, con los tests del mapa generado corridos (ninguno saltado).
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok.
- Sin `package.json` ni lock cambiados: no hizo falta `npm ci`.
- Claves: Betterleaks 2.0.3 sobre una copia de los 9 archivos del tramo, fuera del repo: sin hallazgos. Búsqueda por patrones sobre las líneas agregadas (incluido `bake/pitches.py`): sin valores escritos a mano. Sin `.env` en el diff (`.gitignore` cubre `.env` y `.env.*`). Sin datos nuevos en `.env`, ni lecturas nuevas de variables de entorno, ni descargas nuevas (`pitches.py` no usa red).
- Menciones privadas en las líneas agregadas: ninguna.
- Alcance: 9 archivos, todos de la lista del tramo (spec, sección 8). Sin cambios en `server/`, `shared/`, `web/src/` ni `tools/`.
- Cobertura: escenarios 5, 20, 23, 25, 31 y 34 con test con su número en el título. Escenario 32: revisión manual, pendiente de las capturas. Escenario 35: su condición (que el terreno no se resuelva sin tocar el motor) no se dio, así que no aplica.
- Ruta: 9 archivos (en el límite de 10), sin dependencias, variables de entorno ni formularios nuevos. Se mantiene `PR`.
- Propuesta de commit: primera línea de 59 caracteres, tipo `Nuevo`.

Avisos:
- `revisiones/` (informes de los revisores del tramo) está sin seguimiento y no está en `.gitignore`: no entra en el commit. Agregar los 9 archivos por nombre.
- Tests existentes modificados, previstos en la spec y en la lista de este tramo: `cities/trelew/tests/reconocible.test.ts` con 16 líneas quitadas y 307 agregadas (incluye la firma de `drawnHits` y los controles de calle del tramo 1, y el test del escenario 5, que ahora espera `sh` en lugar de `exec`); `cities/trelew/tests/trelew.test.ts` con 1 línea cambiada. Lo decide el revisor de Código.
- Escenario 32: pendiente de las capturas y de la aprobación de la persona responsable (ver "Revisiones manuales pendientes" de este tramo).

### Checks del tramo 3 de la etapa 1, vuelta 3 (2026-12-23)
Resultado: **ok**. Fallos: 0. Avisos: 4. Corridos después de las correcciones de la vuelta 3 de revisión (se quitó la construcción de 40 m² y se repitió el bake). Los comandos son los de la sección "Checks" de `CLAUDE.md`; el repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, y la regla ya está en `main`: no se agregan.

Verificado sin hallazgos:
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 108 de 108 en la corrida completa que cuenta, con los tests del mapa generado corridos (ninguno saltado).
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok.
- Sin `package.json` ni lock cambiados: no hizo falta `npm ci`.
- Claves: Betterleaks 2.0.3 sobre una copia de los 10 archivos del tramo, fuera del repo: sin hallazgos. Búsqueda por patrones sobre las líneas agregadas (incluido `bake/pitches.py`): sin valores escritos a mano. Sin `.env` en el diff (`.gitignore` cubre `.env` y `.env.*`). Sin credenciales de AWS: en el diff solo aparecen los nombres de las variables (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`) en un comando que las quita para una descarga, sin valores.
- Menciones privadas en las líneas agregadas: ninguna. Las URLs son de licencias (CC BY 4.0, ODbL) y de documentación pública de OpenStreetMap.
- Alcance: 10 archivos (9 del tramo más `cities/trelew/bake/exceptions.json`), todos de la lista del tramo. Sin cambios en `server/`, `shared/`, `web/src/` ni `tools/`.
- Cobertura: escenarios 5, 20, 23, 25, 31 y 34 con test con su número en el título. Escenario 31 sobre el mapa generado: 0 construcciones encima de las canchas. Escenario 32: revisión manual, pendiente de las capturas. Escenario 35: su condición no se dio, no aplica.
- Ruta: 10 archivos (en el límite), sin dependencias, variables de entorno ni formularios nuevos. Se mantiene `PR`.
- Propuesta de commit: primera línea de 59 caracteres, tipo `Nuevo`.

Avisos:
- Un test del escenario 34 (mapa generado) superó el límite de 15 s de Vitest (`testTimeout: 15000` en la configuración) en la primera corrida completa: tardó 16,3 s. En las dos corridas siguientes pasó (la completa, 108 de 108). No se cuenta como fallo porque no se repitió; conviene revisar el margen o acelerar el test.
- Resuelto: la construcción de 40 m² (`10a6f69a-2a39-4dee-812c-a89128f273a4`) no existe y se quita. La respuesta de la persona responsable del 2026-12-23 corrige la anterior.
- `revisiones/` está sin seguimiento y no está en `.gitignore`: no entra en el commit. Agregar los 10 archivos por nombre.
- Resuelto: la sección del tramo 3 y la propuesta de commit ya cuentan 10 archivos y nombran `exceptions.json`.

### Checks del tramo 3 de la etapa 1, vuelta 4 (2026-12-23)
Resultado: **ok**. Fallos: 0. Avisos: 2. Corridos después de la corrección extra autorizada por la persona responsable (solo `cities/trelew/tests/reconocible.test.ts` y `ESTADO.md`). Los comandos son los de la sección "Checks" de `CLAUDE.md`; el repo no tiene `scripts/check.sh` ni `betterleaks` en `package.json`, y la regla ya está en `main`: no se agregan.

Verificado sin hallazgos:
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 108 de 108, con los tests del mapa generado corridos (ninguno saltado).
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok.
- Sin `package.json` ni lock cambiados: no hizo falta `npm ci`.
- Claves: Betterleaks 2.0.3 sobre una copia de los 10 archivos del tramo, fuera del repo: "no leaks found". Búsqueda por patrones sobre las líneas agregadas: sin valores escritos a mano. Sin `.env` en el diff.
- Menciones privadas en las líneas agregadas: ninguna. Las URLs son de licencias (CC BY 4.0, ODbL) y de documentación pública de OpenStreetMap.
- Alcance: 10 archivos (9 del tramo más `cities/trelew/bake/exceptions.json`), todos de la lista del tramo. Sin cambios en `server/`, `shared/`, `web/src/` ni `tools/`.
- Cobertura: escenarios 5, 20, 23, 25, 31 y 34 con test con su número en el título. Escenario 32: revisión manual, cerrado por la persona responsable. Escenario 35: no aplica.
- Ruta: 10 archivos (en el límite), sin dependencias, variables de entorno ni formularios nuevos. Se mantiene `PR`.
- Propuesta de commit: primera línea de 59 caracteres, tipo `Nuevo`.
- Tiempo del test del escenario 34 sobre el mapa generado ("Tramo 3 en el mapa generado"): 3,8 s en una corrida aislada del archivo (antes, 16,3 s con el resto de la suite en paralelo, y superó el límite de 15 s de Vitest).

Avisos:
- `revisiones/` está sin seguimiento y no está en `.gitignore`: no entra en el commit. Agregar los 10 archivos por nombre.
- Sin efecto: la sección del tramo 3 y la propuesta de commit ya cuentan 10 archivos y nombran `exceptions.json`.

## Propuesta de commit (etapa 1, tramo 3)
```
Nuevo: líneas y arcos en tres canchas de fútbol de Trelew

Por qué: las canchas se veían como manchas verdes y el terreno las mordía. Se dibujan líneas y arcos estimados a partir de proporciones reglamentarias, la superficie se apoya sobre el suelo y se quita un edificio de 40 m² detectado por error sobre la cancha noroeste de Victoriano Ayuso.
Zonas: cities/trelew/ (bake.sh, bake/pitches.py, bake/fixes.py, bake/exceptions.json, registry/, city.json, tests/), specs/ (ajuste de la etapa 1) y ESTADO.md. No se toca el motor.
Cómo se probó: tests del trazado y del mapa generado; alturas cada 1 m; capturas de antes y después; typecheck, tests y build en trelew, seattle y boston.
```

## Tramo 2 de la etapa 1, alcance nuevo: lo que sobra, canchas y cementerio (2026-12-22, rama `mejora/edificios-faltantes`)
Construido con la receta propia, sobre los datos de entrada. No se toca el motor y no hay paso después de `world.sh`.

**Qué cambia en el mapa** (Overture 2026-12-16.0)
| Qué | Antes | Ahora |
|---|---|---|
| Edificios de Overture | 58.123 | 58.119 (se quitan los cuatro de la tabla "Medido" de la spec) |
| Canchas junto a Victoriano Ayuso | edificios de 2.031, 2.245 y 513 m² | dos superficies de cancha |
| Cancha del sudeste | edificio de 4.276 m² encima | la cancha de OpenStreetMap, libre |
| Cementerios (tres) | suelo verde, alturas de casa | suelo claro (material `construction`); 78 detecciones a 2,6 m, ninguna quitada |
| Árboles guardados | 34.384 | 34.297 (el motor ya no dispersa los suyos en los cementerios; 25.160 de la fuente y 4.148 estimados, sin cambios) |
| Tiles de árboles | 242.119 bytes | 241.594 bytes |
| Todos los tiles | 7.829.608 bytes | 7.828.535 bytes |

- Material del cementerio: comparados en el navegador `construction`, `beach` y `plaza`; `plaza` se confunde con el suelo de alrededor y `beach` parece arena.
- Licencia de la huella de las canchas: Google Open Buildings, **CC BY 4.0**, dentro del tema de edificios de Overture (ODbL). Leída en el texto fuente de la página de atribución de Overture (`github.com/OvertureMaps/docs`) y en la ficha del catálogo de Google Earth Engine (`github.com/google/earthengine-catalog`); las páginas publicadas están bloqueadas por la red de la sesión.
- Cómo funciona: `bake/fixes.py` guarda el original de Overture en `building.original.parquet` y rehace `building.parquet` desde él; `canopy.py` usa `fixes.dress()` para sumar las canchas y aclarar el suelo. La lista de lo que se quita está en `bake/exceptions.json` (`falseBuildings`).
- Repetir el bake da los mismos edificios, suelo y árboles (tiles `b`, `m`, `g`, `f` y `t` idénticos). Los tiles lejanos (`l`) y `meta.json` cambian de orden entre corridas y con ellos la versión del mapa: el motor junta los tiles en el orden en que terminan sus procesos (`bake.py`, `imap_unordered`).
- "About" suma un párrafo sobre las canchas y la altura supuesta en los cementerios.

**Verificación:** typecheck ok; trelew 99 de 99, seattle 54 (2 saltados), boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter.

**Archivos (10, en el límite de la ruta):** nuevo `cities/trelew/bake/fixes.py`; cambiados `bake.sh`, `bake/canopy.py`, `bake/exceptions.json`, `registry/map.json`, `city.json` y los dos tests de `cities/trelew/`; más la spec y `ESTADO.md`.

**Tests nuevos** (`reconocible.test.ts`): escenarios 22 a 25, con datos inventados y sobre el mapa generado.

### Capturas (escenario 32): aprobadas por la persona responsable
Fuera del repo, en `outputs/tramo-2/` de la sesión: antes y después, de cerca y a media distancia, de las canchas de Victoriano Ayuso, el Cementerio Municipal y la cancha del sudeste. Tomadas con dibujo por software, calidad alta y luz de las 13:00.

### Decisiones de la persona responsable
- **Corregido (2026-12-23):** la construcción de 40 m² sobre una esquina de la cancha noroeste de Victoriano Ayuso (detección de Google `10a6f69a-2a39-4dee-812c-a89128f273a4`) no existe. Antes se había dado por existente; se quita en el tramo 3.
- **Pasa al tramo 3** (spec, escenarios 34 y 35; propuesta aprobada). Las canchas se ven con esquinas recortadas o mordidas: ahí el suelo base queda unos 20 cm por encima de la superficie. Es cómo el motor apoya las superficies en el terreno (en la del sudeste ya asomaba en el antes) y no se arregla solo con los datos de entrada. **Cortaría las líneas.** En la del sudeste, UI y UX señalan una cuña grande de suelo que antes tapaba casi toda el edificio. Se propone corregirlo en el paso posterior a `world.sh`, sin tocar el motor.

### Revisiones manuales pendientes
- "About" y "Data sources" con el párrafo y el registro nuevos, en 375, 768 y 1280 px, con texto al 200 % y solo con teclado: no se miraron en el navegador. Ver que las direcciones largas de "License" no desborden, que el foco se vea y que la consola no dé errores.
- Mapa en 375 px con gestos táctiles: llegar a las canchas y al cementerio y distinguirlos.
- Fluidez y aspecto en un equipo con tarjeta gráfica, y las canchas y el cementerio de noche.
- Escenario 3: sin test automático; las otras fuentes de edificios están bloqueadas por la red y no se agregó ningún dato.
- Escenario 4: sin test automático; comprobado a mano sobre el bake, como admite la spec.
- Bloqueantes descartados: ninguno.

### Revisión del tramo 2, alcance nuevo, vuelta 1 (2026-12-23)
Decisión: **aprobado**. Código, Seguridad, UX y UI aprobaron sin bloqueantes; ninguno descartado. Las sugerencias útiles pasan a "Pendientes".
- Ruta `PR`: 10 archivos, en el límite. Sin cambios en el motor, dependencias ni variables de entorno.
- La construcción de 40 m² se dio por existente y `falseBuildings` no cambió. Corregido después: se quita en el tramo 3.

**Antes del commit** (el tramo ya está mergeado en el PR #4; en este archivo no quedó anotado si se hicieron los dos pasos sin marcar)
- [x] La persona responsable aprueba las capturas.
- [ ] Repetir la búsqueda de claves sobre `ESTADO.md`, que cambió después de los checks, y revisar el diff completo.
- [ ] Agregar los 10 archivos por nombre, nunca con `git add -A`; `revisiones/` no entra.

### Para completar en OpenStreetMap (suma a la lista de abajo)
| Zona | Qué | Tipo |
|---|---|---|
| Junto a Victoriano Ayuso | Las dos canchas de fútbol | superficie |

### Edificios grandes sin revisar (escenario 23)
Detecciones automáticas de 1.500 m² o más que quedan en el mapa: son 40 (los 43 de la spec, menos las tres grandes que se quitaron). Metros locales, `x` al este e `y` al norte. No se quita ninguna sin confirmación.

| Identificador de Overture | Fuente | m2 | `x` | `y` |
|---|---|---|---|---|
| `53c72d99-60f9-466d-b497-cad80cee3606` | Google | 5906 | 331 | -973 |
| `db052ded-8b66-43af-9424-a747007f53ff` | Microsoft | 5651 | -4906 | -7061 |
| `68ab1372-3ffb-484e-9014-c14714af34b6` | Google | 4917 | -3175 | -1321 |
| `3dbd2b30-21ba-43e4-8324-34290f81c0b2` | Google | 4775 | -214 | -5718 |
| `61d5a86e-c7ba-48df-b71c-bc8657f03e10` | Google | 4113 | 2836 | -1698 |
| `b81300d7-b473-4a1c-87b0-81d6a9145ae6` | Google | 3874 | -4672 | -645 |
| `548a4330-f1b5-4a8c-b1d4-4415e62e45ea` | Google | 3163 | -3197 | -40 |
| `48b7392e-39ae-4323-a116-c1dbcb5ae714` | Google | 3129 | -3200 | 30 |
| `2a60f9a9-1929-41df-87dc-52cdc29820c2` | Google | 3023 | -3391 | -405 |
| `967fae52-ade3-4fd7-a0b2-e34b3904d43e` | Google | 2844 | -3825 | -331 |
| `133e2986-3cca-4108-8795-6297316ffb61` | Google | 2770 | -8494 | -3923 |
| `b38421b9-5406-4786-a991-557f8445d8ad` | Google | 2701 | 399 | 1573 |
| `f03f6a01-71f7-4da1-84ee-7e6f44719cb2` | Google | 2554 | -3639 | -435 |
| `727d37a5-583e-4ce2-bea8-316006bb7073` | Google | 2482 | -7622 | -6525 |
| `e22de47b-870a-4245-b9f4-8b560fd8af21` | Google | 2384 | 3109 | 4266 |
| `6cd6fe5b-dbae-4312-ad5d-44904473dba7` | Google | 2310 | -7558 | -6594 |
| `06802117-4bec-40dd-9cec-450ddfac8f9c` | Google | 2298 | -32 | -5798 |
| `369c10a9-1c47-456a-af5a-a403099f92a2` | Google | 2296 | -7537 | -6611 |
| `b8ef98d9-22e3-4e2c-b98b-08a8b51d8a15` | Google | 1977 | 21 | 245 |
| `23208189-a730-4ed6-b232-a328ce1f326e` | Google | 1922 | 3054 | -5565 |
| `1e54ab6a-1014-4a9b-a389-1ffefb937407` | Google | 1872 | -6656 | -6243 |
| `c6c0f205-0311-4278-ae49-1e8b88e4f3e8` | Google | 1837 | -8465 | -3912 |
| `8614f0ec-88b1-4aa5-959f-bcebe46a992b` | Microsoft | 1825 | -8812 | -4928 |
| `ccaed72e-560d-4e1c-b957-30ce082a172b` | Google | 1775 | -521 | 1286 |
| `52c801b1-8fa1-46a0-b96e-5b5a1420c604` | Google | 1743 | -4539 | -494 |
| `c800bdee-007e-4d94-b882-56bd244b3cc1` | Google | 1722 | 367 | -946 |
| `6c4dd710-638d-47ea-99c9-7a82b8141c87` | Google | 1696 | 1977 | -542 |
| `49189ff9-c151-418e-9751-a2634464a656` | Google | 1690 | 4424 | -235 |
| `937bdbd9-bbca-4abe-955b-a279bbf040bc` | Google | 1688 | -2525 | -543 |
| `f5c01e0d-a48f-4717-9696-9b8d334f693f` | Google | 1681 | -8566 | -6908 |
| `79104d4d-69e2-4850-b48e-6c39b7c884d5` | Google | 1679 | -3240 | -58 |
| `67719704-fb65-4e04-9eaf-e135a2efe176` | Google | 1636 | -3021 | -877 |
| `bf7ba1f3-baee-42df-b1ba-60180262d416` | Google | 1635 | -8142 | -6850 |
| `75e93eb2-bce0-4e77-a4ed-697e6de7f920` | Google | 1628 | -1472 | -897 |
| `5f7cf23d-2ce6-477c-89b1-cfc2b3a57272` | Microsoft | 1622 | 790 | -2432 |
| `85afb7f2-769b-4344-bf50-d3b0bee14bfa` | Google | 1551 | 809 | -3237 |
| `9b901ba0-6869-476b-92c2-e7a23c7dfff9` | Google | 1539 | 1350 | -221 |
| `e2168051-8128-4864-8618-bf46d9e4b62e` | Google | 1538 | 385 | -2545 |
| `b4ba849e-a77f-4170-828d-d9c5b93bc532` | Google | 1513 | 1898 | -489 |
| `83795eb3-5fb7-4aed-b697-e235b5d67e23` | Google | 1505 | 1696 | -3669 |

### Checks del tramo 2, alcance nuevo, vuelta 1 (2026-12-22)
Resultado: **ok**. Fallos: 0. Avisos: 4. Corridos con los comandos de la sección "Checks" de `CLAUDE.md`. El repo no tiene `scripts/check.sh` y la regla ya está en `main`.

Verificado sin hallazgos:
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 99 de 99.
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok.
- Diff: 9 archivos cambiados y 1 nuevo (`cities/trelew/bake/fixes.py`), en el límite de 10. Solo `cities/trelew/`, `specs/` y `ESTADO.md`. Sin cambios en `server/`, `shared/`, `web/src/` ni `tools/`. Sin `package.json` ni lock: no hizo falta `npm ci`. Sin dependencias nuevas: `duckdb` y `shapely` ya están en `tools/bake/requirements.txt`.
- Claves: Betterleaks 2.0.3 sobre una copia de los 10 archivos fuera del repo: sin hallazgos. Búsqueda de patrones en las líneas agregadas: sin valores escritos a mano. Sin `.env` en el diff (`.gitignore` cubre `.env` y `.env.*`).
- Menciones privadas en líneas agregadas: ninguna.
- Cobertura: escenarios 20, 22, 23, 24 y 25 con test bajo su título ("Escenario N"). Escenarios 3 y 32 son de revisión manual (spec, sección 3). Escenario 4 está anotado como comprobación en ESTADO.md, que la spec admite.
- Ruta: `PR`. Sin cambios en el motor ni en dependencias.

Avisos:
- Escenario 4 sin test con su nombre: la comprobación está anotada en esta sección (con el procedimiento para repetirla). Lo decide el Approver.
- Tests existentes modificados, previsto en la spec para este tramo ("los dos tests"): `cities/trelew/tests/reconocible.test.ts` con 3 líneas quitadas (2 comentarios y la firma de `drawnHits`, del tramo 1) y 176 agregadas; `cities/trelew/tests/trelew.test.ts` con 1 línea reemplazada (suma `bake/fixes.py` a la lista). Lo decide el revisor de Código.
- Tests de los escenarios 22 a 25 con `it.skipIf` cuando falta el entorno de Python del bake: se saltan sin ese entorno, como indica la spec. El escenario 23 tiene su número en el `describe`.
- Las secciones de la vuelta anterior de este tramo (cifras de 86 pruebas, comprobación de Betterleaks y propuestas de commit viejas) quedaron por debajo. No son las vigentes: la vigente es esta sección y la propuesta de abajo.

## Propuesta de commit (etapa 1, tramo 2, alcance nuevo)
```
Arreglo: canchas en lugar de edificios falsos y cementerio en Trelew

Por qué: detecciones automáticas dibujaban edificios sobre tres canchas y el cementerio se veía como un parque con casas. Se quitan cuatro edificios confirmados, se dibujan dos canchas que faltaban y los cementerios pasan a suelo claro con construcciones bajas (altura supuesta).
Zonas: cities/trelew/ (bake.sh, bake/, registry/, city.json, tests/), specs/ (ajuste de la etapa 1) y ESTADO.md. No se toca el motor.
Cómo se probó: tests de las reglas y del mapa generado; capturas de antes y después; typecheck, tests y build en trelew, seattle y boston.
```

## Tramo 2 de la etapa 1: edificios y superficies (2026-12-22, rama `mejora/edificios-faltantes`)
**No hay nada que sumar desde las fuentes que prevé la spec: el tramo se cierra sin código** (spec, sección 8). No cambian la receta, el registro, los tests ni el mapa.

Comprobado sobre un bake nuevo (Overture 2026-12-16.0 y el mismo recorte de OpenStreetMap):

| Qué | Resultado |
|---|---|
| Edificios de OpenStreetMap dentro del marco del mapa (con 0,015 grados de margen) | 1.248 (otros 9 del recorte quedan fuera; ninguno mal cerrado) |
| De esos, sin superposición con ninguno de Overture | **0** |
| Edificios de Overture que vienen de OpenStreetMap | 1.248 |
| Superficies | El mapa ya toma los polígonos de este mismo recorte; no hay otro dato que sumar |
| Árboles y peso de los tiles | 34.384 y 7,83 MB, igual que en el tramo 1 |

- Escenario 4 (sumar edificios sin duplicar): no se da su condición inicial, así que no hay código ni test. Para repetir la comprobación: después del bake, buscar los edificios de `osm_building` (en `.geo/trelew/osm/layers.osm.pkl`) que no toquen ninguno de `.geo/trelew/overture/building.parquet`. Conviene repetirla si se cambia el recorte o la versión de Overture.
- Escenario 3: otras fuentes de edificios. Las descargas originales de Google Open Buildings y Microsoft están bloqueadas por la red de la sesión (`storage.googleapis.com`, `sites.research.google`, `minedbuildings.blob.core.windows.net`, `minedbuildings.z5.web.core.windows.net`). No se agregó ningún dato. Overture ya reúne las dos, y la spec no prevé sumarlas aparte.
- Los dos faltantes "no comprobado" de la comparación (fondos de manzana en el centro y conjuntos de viviendas del sudoeste) no se pueden cubrir dentro de esta spec.
- Los escenarios 5 y 20 siguen cubiertos por los tests del tramo 1, que corren en esta rama.

### Para completar en OpenStreetMap
Con imágenes que ese proyecto autorice, nunca las de referencia. Los edificios llegan al mapa con la siguiente versión de Overture o sumando el paso a la receta propia.

| Zona | Qué | Tipo |
|---|---|---|
| Centro | Construcciones en los fondos de las manzanas | edificio |
| Sudoeste | Conjuntos de viviendas recientes | edificio |
| Laguna y norte, sudoeste | Senderos y vegetación baja de bardas, baldíos y loteos | superficie |
| Ciudad entera y río | Parcelas de chacras y cultivos | superficie |

Los canales no entran en la lista: el motor no dibuja líneas de canal (ver la comparación del tramo 1).

### Verificación
Typecheck ok; trelew 86 de 86, seattle 54 (2 saltados), boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter.

**Archivos tocados:** `ESTADO.md`. Sin tests nuevos.

**Revisiones manuales:** la persona responsable confirma que el tramo se cierra sin sumar edificios y que la lista para OpenStreetMap está bien.

**Revisores:** la spec pide los cuatro en todos los tramos porque cambia lo que se ve; en este no cambia nada visible ni hay código. Decidir si corresponde correrlos.

### Checks del tramo 2 de la etapa 1, vuelta 1 (2026-12-22)
Resultado: **ok**. Fallos: 0. Avisos: 3. Corridos por el agente de checks, sin tomar los resultados anotados arriba.

Verificado sin hallazgos (comandos de la sección "Checks" de `CLAUDE.md`):
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 86 de 86.
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok.
- Diff contra `origin/main`: solo `ESTADO.md` (sin archivos nuevos sin seguimiento). Sin `package.json` ni lock cambiados: no hizo falta `npm ci`.
- Claves: búsqueda por patrones sobre las 41 líneas agregadas: sin hallazgos. Sin `.env` en el repo ni en el diff (`.gitignore` cubre `.env` y `.env.*`, salvo `.env.example`).
- Menciones privadas en las líneas agregadas: ninguna.
- Cobertura: escenarios 5 y 20 con tests con su nombre en el título. Escenarios 3 y 4 no tienen test con su nombre; el 3 es revisión manual según la spec, y el 4 la spec (sección 3, línea 247) lo deja como comprobación anotada en ESTADO.md, que está (con el procedimiento para repetirla).

Avisos
- Betterleaks no está instalado y no se pudo instalar: el acceso a su repositorio en GitHub no está habilitado en esta sesión. Se hizo solo la búsqueda por patrones. Conviene correr Betterleaks antes del commit.
- Escenario 4: el test no existe, por lo anotado arriba; se cuenta como comprobación anotada según la spec. El Approver decide si alcanza.
- Propuesta de commit: la spec fija el tipo `Mejora` para este tramo (sección 8), y la propuesta de abajo usa `Interno`. Tipo válido en ambos casos; primera línea de 69 caracteres. Conviene alinearlo con la spec.

## Propuesta de commit (etapa 1, tramo 2): descartada, se rehace con el alcance nuevo
```
Interno: no hay edificios ni superficies para sumar al mapa de Trelew

Por qué: los 1.248 edificios de OpenStreetMap del área ya se superponen con los de Overture y las superficies salen del mismo recorte; el tramo se cierra sin código y lo que falta queda listado para OpenStreetMap.
Zonas: ESTADO.md. No se toca código ni el motor.
Cómo se probó: bake nuevo y comparación de las huellas de ambas fuentes; typecheck, tests y build en trelew, seattle y boston.
```

## Revisión del tramo 2 de la etapa 1, vuelta 1 (2026-12-22): sin efecto, la persona responsable pidió ampliar el tramo
Decisión de entonces: **aprobado**. Código, Seguridad, UX y UI aprobaron sin bloqueantes; ninguno descartado.
- Escenario 4: alcanza con la comprobación anotada. La spec la admite (sección 3) y prevé cerrar el tramo sin código (sección 8). Los revisores no volvieron a medir las cifras del bake.
- Tipo de commit: queda `Interno`, aunque la spec proponía `Mejora`: solo cambia `ESTADO.md` y el mapa no mejora.
- Ruta `PR`: 1 archivo, sin riesgos nuevos.

**Antes del commit**
- [ ] Repetir la búsqueda de claves sobre `ESTADO.md`, que cambió después de los checks, y revisar el diff completo.
- [ ] Agregar por nombre solo `ESTADO.md`; `revisiones/` no entra.

**Revisiones manuales pendientes, para la descripción del PR**
- La persona responsable confirma que el tramo se cierra sin sumar edificios y que la lista para OpenStreetMap está bien.
- Escenario 3: sin test automático; las otras fuentes de edificios están bloqueadas por la red y no se agregó ningún dato.
- Escenario 4: sin test automático; comprobado a mano sobre el bake.
- Navegador: no se abrió, porque no cambia nada visible. Sigue pendiente la lista del tramo 1.

## Revisión del tramo 1 de la etapa 1, vuelta 2 (2026-12-22)
Decisión: **aprobado**. Código y UX aprobaron sin bloqueantes; Seguridad y UI valen de la vuelta 1, porque el arreglo no tocó descargas, enlaces ni estilos. El bloqueante de la vuelta 1 está resuelto. Ninguno descartado en ninguna vuelta.

**Antes del commit**
- [ ] La persona responsable confirma la lista de faltantes (escenario 1).
- [ ] Repetir la búsqueda de claves sobre `ESTADO.md`, que cambió después de los checks, y revisar el diff completo.
- [ ] Agregar los 10 archivos por nombre; `revisiones/` no entra.

**Revisiones manuales:** la lista completa, para la descripción del PR, está en "Revisiones manuales pendientes" del tramo 1.

## Revisión del tramo 1 de la etapa 1, vuelta 1 (2026-12-22)
Decisión: **vuelve al Builder**. Los cuatro revisores aprobaron sin bloqueantes; el punto 1 lo anotó UI fuera de su área y el Approver lo trata como bloqueante. Ninguno descartado.

### A corregir
1. **Bloqueante** (accesibilidad AA; UI, fuera de su área). `cities/trelew/registry/map.json:2-24` y `:25-47`: los textos están en castellano y el panel "Data sources" los muestra tal cual (`web/src/ui/app.ts:276`) en una página declarada en inglés (`web/index.html:2`). Un lector de pantalla los lee con pronunciación inglesa (WCAG 3.1.2). Pasar a inglés todos los textos de los dos registros, también los que el panel no muestra, sin perder licencia, atribución, "estimadas" ni que la posición de los simulados no sale de ningún dato. Ajustar los tests que buscan el texto en castellano: `cities/trelew/tests/reconocible.test.ts:29` y `:174`.
2. Sugerencia (UX). `cities/trelew/city.json:44`: "About" no dice que otros 4.684 árboles son relleno del motor y que su posición tampoco sale de datos. Sumar una frase corta en ese mismo párrafo (el test pide un solo párrafo con "simulated").
3. Sugerencia (Código). `cities/trelew/tests/reconocible.test.ts:276`, `drawnHits`: solo se usa para esperar cero, así que pasaría sin comprobar nada si cambiara el formato de los tiles. Sumar un control con puntos que sí caigan en un techo y en una calle.

**Revisores de la vuelta 2:** Código y UX. Seguridad y UI no vuelven a correr, salvo que el arreglo toque descargas, enlaces o estilos.

No hace falta repetir el bake: no cambian los árboles. Antes del commit se repite la búsqueda de claves.

### Resuelto por la persona responsable
- Receta propia (spec, sección 9): aprobada, solo dentro de `cities/trelew/`.
- Densidad de árboles (escenario 21): dada por buena sobre las capturas. **A confirmar en un equipo con tarjeta gráfica:** las capturas usan la calidad más baja, que dibuja el 62 % de los árboles. En la Plaza Independencia se ven 58 de los 96 guardados; en calidad alta se ven los 96.
- Búsqueda de claves con Betterleaks 2.0.3, fuera del repo, sobre los 10 archivos: sin hallazgos.

### Correcciones del Builder (2026-12-22)
Aplicados los tres puntos, sin repetir el bake y sin archivos nuevos en el diff.
1. Los dos registros de `map.json` están en inglés; los tests buscan el texto nuevo.
2. "About" suma, en el párrafo de los simulados, que el relleno del motor tampoco sale de datos.
3. Test nuevo: la medición sobre lo dibujado encuentra puntos puestos en techos y en calles, tomados de los datos de origen. Se comprobó que falla si no se leen los tiles. No suma un control para el agua.

Verificado: typecheck ok; trelew 86 de 86, seattle 54 (2 saltados), boston 64 (4 saltados); build ok en las tres. "About" no se volvió a mirar en el navegador con la frase nueva.

## Tramo 1 de la etapa 1: árboles (2026-12-22, rama `nuevo/arboles-trelew`)
Vuelta 2 (la 1 es la del primer paso por checks, más abajo). Los bloqueos de red se resolvieron: dominios habilitados y recorte de OpenStreetMap aportado por la persona responsable en `.geo/trelew/osm/region.osm.pbf`.

**Fuente:** Meta y WRI, High Resolution Canopy Height Maps (1,2 m), **CC BY 4.0** (leída en la ficha del conjunto en el Registry of Open Data de AWS). Cubre el 100 % de los límites (teselas 212100210 y 212100211). ESA WorldCover no hizo falta. Las máscaras de nubes de la fuente (`msk/`) marcan todo como inválido aunque hay datos: no se usan.

**Resultado** (Overture 2026-12-16.0, sin cambios en edificios)

| | Sin receta | Vuelta 1 | Vuelta 2 |
|---|---|---|---|
| Árboles guardados en el mapa (el equipo dibuja todos o una parte, según su calidad) | 5.076 | 30.058 | 34.384 |
| De OpenStreetMap | 392 | 392 | 392 |
| De la fuente de copas | 0 | 24.982 | 25.160 |
| Estimados en plazas y parques | 0 | 0 | 4.148 |
| Relleno del motor | 4.684 | 4.684 | 4.684 |
| Tiles de árboles y farolas (`t/`) | 63 KB | 218 KB | 242 KB |
| Todos los tiles | 7,65 MB | 7,81 MB | 7,83 MB |

Repetir el bake da los mismos árboles en las mismas posiciones.

**Plaza Independencia:** 96 árboles = 11 de OpenStreetMap, 18 de la fuente (antes 12), 53 estimados y 14 del relleno del motor.

**Otros espacios:** Plaza Centenario, 316 (86 de la fuente, 187 estimados, 43 del motor). Parque de la Laguna Chiquichano, 341 (19 de OpenStreetMap, 43 de la fuente, 230 estimados, 49 del motor). De 103 polígonos verdes, 50 recibieron estimados. El mayor (9,8 ha, sin nombre) suma 682.

**Cómo funciona:** `cities/trelew/bake.sh` extrae OpenStreetMap a `layers.osm.pkl`; `bake/canopy.py` le suma las copas de 3 m o más (separadas 4 m en plazas y parques y 6 m en el resto, fuera de edificios, calzadas, vías, pista y agua); `bake/green.py` completa plazas y parques con estimados (8 m, mínimo 10 y tope 100 por hectárea plantable); se escribe `layers.pkl` y corre `world.sh` sin cambios. `bake/exceptions.json` está vacío: ahí se anotan, con nombre y motivo, los lugares que la persona responsable sepa que son ralos o arbolados.

### Comparación con las imágenes de referencia (escenario 1)
Juicio visual, con dibujo por software. "Fuente abierta" dice si lo que falta se puede sumar dentro de esta spec.

| Zona | Qué falta | Tipo | Fuente abierta |
|---|---|---|---|
| Centro | Plazas y parques ya arbolados, en parte con estimados; las copas no se cierran como en la referencia | árbol | no: ya se completó hasta el tope propuesto |
| Centro | Árboles de vereda y de patios: menos y más chicos | árbol | en parte: la misma fuente |
| Centro | Los fondos de las manzanas se ven con más huecos | edificio | no comprobado: ver en el tramo 2 |
| Laguna y norte | Orilla norte de la laguna y alrededores sin parque mapeado, con pocos árboles | árbol | en parte: la fuente de copas; los estimados solo van en plazas y parques |
| Laguna y norte | Suelo de bardas y baldíos sin textura ni senderos | superficie | solo si está en OpenStreetMap |
| Ciudad entera y río | Parcelas de chacras y cultivos: el suelo se ve casi todo liso | superficie | solo si se dibujan en OpenStreetMap |
| Ciudad entera y río | Canales de riego: están en OpenStreetMap como líneas y el motor no las dibuja | superficie | no sin tocar el motor (o dibujados como polígonos de agua en OpenStreetMap) |
| Sudoeste | Canales junto a las avenidas del borde | superficie | igual que la fila anterior |
| Sudoeste | Vegetación baja de baldíos y loteos | superficie | solo si está en OpenStreetMap |
| Sudoeste | Conjuntos de viviendas recientes | edificio | no comprobado: ver en el tramo 2 |

**Vista lejana:** el motor no dibuja árboles cuando la cámara se aleja (desde unos 2,7 km, según el equipo). La vista de apertura y "Whole city" se ven sin árboles aunque estén en el mapa; no se cambia sin tocar el motor.

### Escenarios y tests
- Tests: `cities/trelew/tests/reconocible.test.ts` (20): escenarios 2, 5, 20 y 21.
- Los del mapa generado se saltan sin mapa de Trelew; los de Python, sin `.geo/venv-world` (lo crea el bake).
- Escenario 20: el test controla qué entra en el diff contra `origin/main` (solo `cities/trelew/`, `specs/` y `ESTADO.md`; sin mapas, imágenes ni claves). Corre solo en las ramas de la etapa 1. Typecheck, tests y build se corren a mano: typecheck ok; trelew 86 de 86, seattle 54 (2 saltados), boston 64 (4 saltados), los dos últimos con `TILES_DIR` vacío; build ok en las tres. No hay linter.
- `trelew.test.ts`, escenario 8: suma `bake`, `bake.sh` y `registry`, y busca claves también en los archivos nuevos.
- Escenario 3 (la fuente no sirve): sin test automático. Se dio antes, con la red bloqueada: no se agregó ningún dato. Si la descarga falla, `bake.sh` para antes de `world.sh`.

**Archivos (10, en el límite de la ruta):** nuevos `bake.sh`, `bake/canopy.py`, `bake/green.py`, `bake/exceptions.json`, `registry/map.json` y `tests/reconocible.test.ts` en `cities/trelew/`; cambiados `cities/trelew/city.json` (`text.more`), `cities/trelew/tests/trelew.test.ts` y `ESTADO.md`; más la spec.

### Revisiones manuales pendientes
- Escenario 1: la persona responsable compara el mapa con sus imágenes y confirma la lista de arriba.
- Escenario 21: densidad dada por buena sobre las capturas; falta confirmarla en calidad alta, donde se ven más árboles (ver la revisión, arriba).
- Prueba en un equipo con tarjeta gráfica: `CITY=trelew npm run bake` y `CITY=trelew npm run dev`; acercarse a la Plaza Independencia, la laguna y el río, y mirar árboles y fluidez.
- Escenario 3 (la fuente no sirve): sin test automático; se dio con la red bloqueada y no se agregó ningún dato.
- "About" y "Data sources" en 375, 768 y 1280 px, con texto al 200 % y solo con teclado: que se llegue al final, que las URL no desborden (abrir los dos registros nuevos), foco visible y consola sin errores. La frase nueva de "About" y los registros en inglés no se miraron en el navegador.
- "About" antes de la frase nueva, en móvil, tablet y escritorio: revisado en Chrome sin desborde; el enlace de la licencia es texto, no se puede tocar (el motor no admite enlaces en `text.more`).

### Fuera del alcance, para más adelante
- El crédito de la fuente va en "About" (`text.more`); falta sumarlo a `text.credits` en el tramo 5.
- "About" y la bienvenida siguen hablando de trenes, colectivos y ferris (texto del motor).

### Checks del tramo 1 de la etapa 1, vuelta 1 (2026-12-22)
Resultado: **fallido**. Fallos: 1. Avisos: 5.

Fallos
- Cobertura (spec, sección 3, escenario 20): ningún test tiene "Escenario 20" en el título. El escenario no figura entre los de revisión manual, así que cuenta como faltante. Los comandos sí pasan (ver abajo); falta el test con su nombre.

Verificado sin hallazgos
- `npm run typecheck`: ok.
- `CITY=trelew npm test`: 75 de 75 pasan.
- `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados.
- `CITY=trelew`, `seattle` y `boston npm run build`: ok. `trelew` muestra `<title>Living Trelew</title>`; `boston` muestra `Living Boston`.
- Cobertura de escenarios 2 y 5: tests con su nombre en el título. Escenarios 1 y 3: revisión manual, según la spec.
- Claves: sin hallazgos por patrones en las líneas agregadas y en los archivos nuevos. Sin `.env` en el diff. `.gitignore` cubre `.env`.
- Menciones privadas: ninguna en código ni tests.
- Ruta: 8 archivos, sin cambios en `tools/`, `server/`, `shared/` ni `web/src/`. Sin dependencias nuevas (`tools/bake/requirements.txt` no cambia; `canopy.py` usa paquetes que ya están ahí). Sin lecturas nuevas de variables de entorno. Se mantiene `PR`.
- Propuesta de commit: primera línea de 62 caracteres, tipo `Nuevo`.

Avisos
- Escáner de claves: ni Betterleaks ni Gitleaks están instalados fuera del repo; se hizo una búsqueda por patrones.
- Test existente modificado: `cities/trelew/tests/trelew.test.ts`, 3 líneas quitadas (test "Escenario 8" del tramo anterior). La spec lo prevé ("el ajuste de `tests/trelew.test.ts`").
- Títulos repetidos: `trelew.test.ts` tiene "Escenario 1" y "Escenario 3" de la spec anterior. No cubren los escenarios 1 y 3 de esta spec, que son manuales.
- Alcance: `cities/trelew/bake/canopy.py` y `cities/trelew/registry/map.json` están en el tramo, según la spec.
- ESTADO: la sección "Tramo 2" ya tiene resultados escritos, aunque la tabla dice `pendiente`. Hay dos "Propuesta de commit (tramo 1)": la de esta etapa es la de arriba.

### Checks del tramo 1 de la etapa 1, vuelta 2 (2026-12-22)
Resultado: **ok**. Fallos: 0. Avisos: 5.

Verificado sin hallazgos (comandos de la sección "Checks" de `CLAUDE.md`; el fork no tiene `scripts/check.sh`): `npm run typecheck` ok; `CITY=trelew npm test` 85 de 85; `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados; `CITY=trelew`, `seattle` y `boston npm run build` ok, con sus títulos. Cobertura: escenarios 2, 5, 20 y 21 con tests con su nombre en el título; escenarios 1 y 3 son revisión manual. Sin `package.json` ni lock cambiados: no hizo falta `npm ci`. Claves: sin hallazgos por patrones en las líneas agregadas ni en los archivos nuevos; sin `.env` en el diff. Sin imágenes, mapas ni datos binarios en el diff. Menciones privadas: ninguna. Ruta: 10 archivos (el límite, sin pasarlo), sin dependencias nuevas (los paquetes Python ya están en `tools/bake/requirements.txt`) y sin variables de entorno nuevas; se mantiene `PR`. Propuesta de commit: primera línea de 70 caracteres, tipo `Nuevo`.

Avisos
- Escáner de claves: ni Betterleaks ni Gitleaks están instalados fuera del repo; no se instalaron. Se hizo solo la búsqueda por patrones. Conviene correr la herramienta antes del commit.
- Variables de entorno: `cities/trelew/bake.sh` lee `ROOT` y `CITY`, que exporta `tools/bake.sh` del motor. No es una lectura nueva de la app, pero Seguridad puede querer verla.
- Descargas: `bake.sh` (curl) y `bake/canopy.py` (urllib) bajan datos de fuentes externas (OpenStreetMap y el S3 público de la fuente de copas). Lo prevé la spec (sección 5, red).
- Test existente modificado: `cities/trelew/tests/trelew.test.ts`, 3 líneas cambiadas (escenario 8). La spec lo prevé.
- Spec: la pregunta 1 (receta propia dentro de `cities/trelew/`) contradice el "No se agregan scripts" de `CLAUDE.md`. La spec la incluye en el alcance, pero no figura entre las decisiones cerradas. Conviene confirmarla al aprobar.

### Checks del tramo 1 de la etapa 1, vuelta 3 (2026-12-22)
Resultado: **ok**. Fallos: 0. Avisos: 4. Sobre las correcciones del Approver (inglés en `registry/map.json`, frase en "About", test nuevo de `drawnHits`).

Verificado sin hallazgos (comandos de la sección "Checks" de `CLAUDE.md`; el fork no tiene `scripts/check.sh`): `npm run typecheck` ok; `CITY=trelew npm test` 86 de 86; `CITY=seattle npm test` y `CITY=boston npm test` con `TILES_DIR` en carpeta vacía: seattle 54 pasan, 2 saltados; boston 64 pasan, 4 saltados; `CITY=trelew`, `seattle` y `boston npm run build` ok, `Living Trelew` y `Living Boston` en sus títulos. Cobertura: escenarios 2, 3, 5, 20 y 21 con tests con su nombre en el título; escenario 1 es revisión manual. Claves: Betterleaks 2.0.3 sobre copia de los 10 archivos del tramo, fuera del repo: sin hallazgos. Sin `.env` en el diff. Sin `package.json` ni lock cambiados: no hizo falta `npm ci`. Alcance: solo `cities/trelew/`, `specs/` y `ESTADO.md`. Menciones privadas: ninguna. Ruta: 10 archivos (en el límite, sin pasarlo), sin dependencias, variables de entorno ni formularios nuevos; se mantiene `PR`. Propuesta de commit: primera línea de 70 caracteres, tipo `Nuevo`.

Avisos
- Test existente modificado: `cities/trelew/tests/trelew.test.ts`, 3 líneas cambiadas (escenario 8). La spec lo prevé.
- Escenario 1 y la prueba en equipo con tarjeta gráfica (escenario 21, densidad en calidad alta): siguen como revisión manual, según la lista de arriba.
- Variables de entorno: `cities/trelew/bake.sh` lee `ROOT` y `CITY`, como ya se anotó; descargas de `bake.sh` y `bake/canopy.py`, previstas por la spec.
- Revisores: la spec pide Seguridad, pero el Approver pide solo Código y UX para esta vuelta. Lo decide el Approver.

## Propuesta de commit (etapa 1, tramo 1)
```
Nuevo: árboles de Trelew desde el mapa de copas y estimados en plazas

Por qué: el mapa tenía muy pocos árboles; se pasa de 5.076 a 34.384: 25.160 leídos del mapa de copas de Meta y WRI y 4.148 simulados en plazas y parques.
Zonas: cities/trelew/ (bake.sh, bake/, registry/, city.json, tests/), specs/, ESTADO.md. No se toca el motor.
Cómo se probó: bake repetido con el mismo resultado; tests de las reglas de los estimados y de los árboles contra techos, calzadas y agua dibujados; typecheck, tests y build en trelew, seattle y boston.
```

## Spec anterior (terminada)
[Prueba de viabilidad: Trelew con el motor sin modificar](specs/2026-12-18-prueba-viabilidad-trelew.md): los dos tramos están mergeados. Todo lo que sigue, salvo "Pendientes", es de esa spec.

**Decisión:** el proyecto **sigue**. La tomó la persona responsable el 2026-12-22, mirando las capturas del mapa.

## Resultados
### Tramo 1 (2026-12-18)
- Ciudad creada con `npm run new-city -- trelew "Trelew" -43.25 -65.31 8`, sin avisos "lookup failed" (escenarios 1 y 2 ok). `tz` America/Argentina/Catamarca, `osm` apunta al extracto de Argentina de Geofabrik, aeropuerto SAVT dentro de los límites. Ajustados `seasons: "south"` y `units: "metric"`. `geoidM` queda en 0 (aviso de new-city, fuera de alcance).
- Escenario 3 ok: typecheck, `CITY=trelew npm test` (54 pasan, 2 saltados), `CITY=trelew npm run build` (título "Living Trelew") y `CITY=boston npm test` (64 pasan, 4 saltados).
- Escenario 4 ok (Overture versión **2026-12-16.0**, con `fetch_overture.py` sin tocar): el script informa "58123 buildings inside the frame" y `building.parquet` tiene 58.123 filas.
  - Por fuente (`ds`): Google Open Buildings 38.488; Microsoft ML Buildings 18.387; OpenStreetMap 1.248.
  - Con altura (`height`): 109 de 58.123 (0,2 %), todos de OpenStreetMap. Con `num_floors`: 57.
  - Escenario 5 no aplica (más de 300). Por el criterio de la spec el total supera los 15.000, pero la decisión depende además de las cinco zonas (tramo 2).
- Escenario 6 resuelto: al principio la red de la sesión bloqueaba `overturemaps-us-west-2.s3.us-west-2.amazonaws.com`, el host regional que usa DuckDB. La persona responsable lo habilitó. **Dominio necesario que no figuraba en la spec.**
- Nota: la altura casi no existe, el motor estimará todas las alturas (se anota para el tramo 2, no descarta).
- Revisión manual pendiente: ninguna en este tramo.

### Checks del tramo 1, vuelta 1 (2026-12-18)
Resultado: **fallido**. Fallos: 1. Avisos: 4.

Fallos
- Cobertura de escenarios (spec, sección 3 y 8): ningún test del diff tiene en el título el nombre de los escenarios 1, 2, 3, 4, 5, 6 y 8 del tramo 1. El diff no agrega archivos de test; los tests que pasan son los del motor. Escenario 5 no se dispara en esta corrida, pero también necesita su test.

Avisos
- Lint: no hay comando (el CLAUDE.md dice que no hay linter). Sin aviso de fallo.
- Verificación de números: `duckdb` no está instalado, así que el conteo de `building.parquet` (58.123) no se volvió a consultar; `building.parquet` existe (6,3 MB). Se confía en lo anotado arriba.
- Redacción en repo público: la spec y `ESTADO.md` incluyen nombres y detalles de la sesión de trabajo que no hace falta publicar; revisar.
- Secretos: sin hallazgos. `gitleaks` no está instalado; se revisó con patrones (`api_key`, `secret`, `password`, `token`, claves PEM, cadenas largas, `AKIA`) sobre los archivos del tramo. `.env.example` está en `main` y no cambió. Sin `.env` en el diff.
- Ruta: 5 archivos nuevos (`cities/trelew/city.json`, `cities/trelew/bake.json`, `CLAUDE.md`, `ESTADO.md`, la spec). Sin cambios en dependencias, migraciones, variables de entorno ni formularios. Ruta PR se mantiene.

Verificado sin hallazgos: typecheck (ok), `CITY=trelew npm test` (54 pasan, 2 saltados), `CITY=trelew npm run build` (ok, `<title>Living Trelew</title>`), `CITY=boston npm test` (64 pasan, 4 saltados), `city.json` válido, `airport` SAVT dentro de los límites, `tz` y `osm` correctos. Propuesta de commit: primera línea "Nuevo: ciudad Trelew y conteo de edificios de Overture" (54 caracteres, tipo válido).

### Builder, vuelta 2 del tramo 1 (2026-12-18)
Hallazgo corregido: faltaban tests con el nombre de los escenarios. Se agregó `cities/trelew/tests/trelew.test.ts` (10 tests, en castellano, con el escenario en el título; es el lugar que prevé `docs/NEW_CITY.md`). No se tocó el motor.
- Escenario 1: 4 tests (archivos, `tz`, `osm`, aeropuerto SAVT dentro de límites).
- Escenario 2: 1 test que comprueba que no quedan los valores por defecto de una consulta fallida (`tz` UTC, `REGION-latest`, sin `airport`). La falla de red en sí no se puede reproducir sin simular.
- Escenario 3: 1 test de `city.json` (`seasons`, `units`, título). Typecheck, build y tests de boston se corren a mano (comandos de la spec); no se simulan dentro de un test.
- Escenario 5: 1 test que comprueba que el control `n > 300` / "overture clip has only N buildings" de `fetch_overture.py` sigue intacto. No se puede forzar la corrida con pocos edificios sin red.
- Escenario 8: 3 tests (carpeta solo con `city.json`, `bake.json` y `tests`; `.gitignore` deja fuera `.env`, `.geo/`, `web/public/`, `data/`; sin patrones de claves en los archivos de la ciudad). La revisión del diff completo antes del commit sigue siendo manual (aquí no hay repositorio git).
- Sin test automático, con motivo (revisión manual, ya hecha y anotada arriba):
  - Escenario 4: depende de la red (recorte de Overture) y de `duckdb`, que no está instalado; el conteo 58.123 se obtuvo con `fetch_overture.py` y se consultó `building.parquet`. Repetir: correr el comando del tramo 1 y consultar `ds` y `height`.
  - Escenario 6: depende de que la red bloquee un dominio; no es reproducible a voluntad. Quedó anotado el dominio regional de S3.
- Verificado: typecheck ok; `CITY=trelew npm test` 64 pasan, 2 saltados; `CITY=boston npm test` 64 pasan, 4 saltados; `CITY=trelew npm run build` ok, título "Living Trelew". Sin linter en el repo.
- Archivos tocados en esta vuelta: `cities/trelew/tests/trelew.test.ts` (nuevo) y este `ESTADO.md`. La propuesta de commit debe sumar `cities/trelew/tests/` a las zonas.

### Checks del tramo 1, vuelta 2 (2026-12-18)
Resultado: **ok**. Fallos: 0. Avisos: 5.

Verificado sin hallazgos: typecheck (ok); `CITY=trelew npm test` (64 pasan, 2 saltados); `CITY=boston npm test` (64 pasan, 4 saltados); `CITY=trelew npm run build` (ok, `<title>Living Trelew</title>`). Cobertura: escenarios 1, 2, 3, 5 y 8 tienen tests con su nombre en el título. Escenarios 4 y 6 no tienen test automático, con motivo anotado por el Builder (revisión manual). Secretos: sin hallazgos por patrones (`gitleaks` no está instalado); sin `.env` ni lecturas de variables de entorno en el tramo. Ruta: 6 archivos nuevos, sin dependencias, migraciones ni `.env.example` tocados; se mantiene PR. Sin menciones a otros proyectos. Propuesta de commit: primera línea de 54 caracteres, tipo `Nuevo`.

Avisos
- Lint: no hay comando (el CLAUDE.md dice que no hay linter).
- Conteo de Overture: no se reconfirmó `building.parquet` (58.123 filas, 109 con altura). `duckdb` y `pyarrow` no están instalados y no se instalaron. Se confía en lo anotado arriba.
- Redacción en repo público: la spec y `ESTADO.md` incluyen nombres y detalles de la sesión de trabajo que no hace falta publicar; lo decide el Approver.
- `CLAUDE.md` no está en `main`: entra como archivo nuevo en el commit. La spec lo pide.
- Alcance: sin archivos ajenos al tramo.

### Revisión del tramo 1, vuelta 1 (2026-12-18)
Decisión: **aprobado**. Código y Seguridad aprobaron sin bloqueantes. UX y UI no aplican.
- El conteo se repitió aparte con DuckDB y coincide: 58.123 edificios con id único (38.488 Google, 18.387 Microsoft, 1.248 OpenStreetMap), 109 con altura. Queda resuelto el aviso de los checks.

### Antes del commit
- [x] Spec, líneas 158, 161 y 164: cambiar el nombre propio por "la persona responsable" y la mención a la configuración de la herramienta por "habilitar los dominios de la sección 5 en la red de la sesión". Solo redacción, no cambia lo aprobado.
- [x] Revisar la lista de archivos y el diff completo en busca de secretos (escenario 8). `revisiones/` no entra.

### Revisiones manuales, para la descripción del PR
- Escenario 4 (conteo): sin test automático; hecho y repetido a mano.
- Escenario 6 (red bloqueada): sin test automático; ocurrió y quedó anotado el dominio.
- Escenario 8: el diff completo se revisa a mano antes del commit.
- Navegador: no aplica en este tramo; es del tramo 2.

### Tramo 2 (2026-12-22)
**Datos para decidir**

| Qué mide el criterio | Resultado | Umbral de "sigue" |
|---|---|---|
| Edificios de Overture (2026-12-16.0) | 58.123 | 15.000 o más |
| Zonas cubiertas | 5 de 5 | al menos 4 de 5 |

Según el criterio de la spec, estos datos indican **"sigue"**. La persona responsable decidió que el proyecto sigue (2026-12-22).

**Zonas.** Juicio visual sobre las capturas, con una medida de apoyo: manzanas formadas por las calles de OpenStreetMap (de 2.000 a 40.000 m²) con al menos un edificio, a 600 m y a 900 m del centro de cada zona. La medida no distingue un baldío de un dato que falta.

| Zona | Punto (x este, y norte, en metros desde el centro de `city.json`) | Manzanas con edificios, 600 m / 900 m | Cubierta |
|---|---|---|---|
| Centro | 45, -347 (Plaza Independencia) | 95 % / 95 % | sí |
| Norte | 500, 950 | 86 % / 81 % | sí |
| Sur | 300, -2400 | 99 % / 92 % | sí |
| Este | 1900, 150 | 83 % / 81 % | sí |
| Oeste | -3300, -1300 | 95 % / 90 % | sí |

Las zonas se eligieron dentro del casco urbano. Fuera de él hay mucha cuadrícula casi vacía: en un punto de la periferia sur (-500, -4500), solo el 33 % / 28 % de las manzanas tiene edificios. No se comprobó contra imágenes si están sin construir.

**Alturas y materiales** (no descartan el proyecto)
- Casi todas las alturas son estimadas por el motor: solo 109 edificios de 58.123 traen altura.
- En el centro se ven casas con dos filas de ventanas y techos a dos aguas, y unas pocas torres. Techos, colores y materiales los pone el motor; no salen de datos de Trelew. No se comparó con fotos.
- Árboles y farolas también son en su mayoría estimados: OpenStreetMap aporta 392 árboles y 1 farola, y el mapa dibuja 5.076 y 6.500.

**Escenarios**
- 3 (con mapa): typecheck, tests y build pasan en las tres ciudades. Trelew 66 de 66, incluido el test del kilómetro central; Seattle 54 pasan, 2 saltados; Boston 64 pasan, 4 saltados. Con los tiles de Trelew en `web/public/city`, `CITY=boston npm test` falla en 2 tests del mapa generado porque lee tiles de otra ciudad; se repite con `TILES_DIR` apuntando a una carpeta vacía.
- 6: `download.geofabrik.de` cortó la conexión. La persona responsable aportó un recorte de OpenStreetMap de BBBike (límites -65.459,-43.359 a -65.159,-43.139; datos del 2026-12-22; 725.836 bytes), que se colocó en `.geo/trelew/osm/region.osm.pbf` (ignorado por git). El bake usa ese archivo y no descarga; `bake.json` no cambió. No se cuenta como falta de edificios.
- 7: ok. El bake termina con "trelew baked into", sin líneas "ERR"; `meta.json` tiene `"city": "trelew"` y 173 tiles de edificios; en http://localhost:5173 se ven calles y edificios.
- 8: el commit lleva solo `CLAUDE.md` y `ESTADO.md`. `shots/`, `.geo/` y `web/public/` están ignorados por git.

**Para repetir el bake**
- Si Geofabrik no responde, colocar antes un recorte de OpenStreetMap en `.geo/trelew/osm/region.osm.pbf` (ver escenario 6).
- Si Overture responde HTTP 403 `InvalidAccessKeyId`, DuckDB está usando variables AWS del entorno que no sirven para ese bucket público. Se resuelve sin tocar scripts: `env -u AWS_ACCESS_KEY_ID -u AWS_SECRET_ACCESS_KEY CITY=trelew npm run bake`.

**Archivos tocados:** `CLAUDE.md` (sección "Checks") y `ESTADO.md`. Sin tests nuevos: el commit del tramo no lleva código, y los escenarios 6 y 7 dependen de la red y del mapa generado.

**Revisiones manuales**
- Hecha: la persona responsable miró las capturas (no se suben) y las dio por buenas.
- Escenarios 6 y 7: sin test automático propio; la comprobación es la anotada arriba.
- Las capturas se tomaron en Chrome sin tarjeta gráfica (dibujo por software): no sirven para juzgar rendimiento.

### Checks del tramo 2, vuelta 1 (2026-12-22)
Resultado: **ok**. Fallos: 0. Avisos: 3.

Verificado sin hallazgos: `npm run typecheck` ok; `npm test` con `CITY=trelew` (66 pasan), `CITY=seattle` (54 pasan, 2 saltados) y `CITY=boston` (64 pasan, 4 saltados), con `TILES_DIR` apuntando a una carpeta vacía fuera del repo para seattle y boston; `npm run build` con `CITY=trelew` (`<title>Living Trelew</title>`), `CITY=seattle` y `CITY=boston` ok. Búsqueda de claves con una herramienta instalada fuera del repo, sobre los 239 archivos en git: sin hallazgos. Se comprobó que detecta una clave de prueba. Escenario 8: sin `.env` en git, `.gitignore` cubre `.env`, `.geo/`, `shots/` y `web/public/`. Cobertura: escenarios 3 y 8 tienen tests con su nombre en el título; escenarios 6 y 7 son revisión manual, anotada arriba. Ruta: 2 archivos, sin dependencias, migraciones ni variables de entorno; se mantiene PR. Diff y propuesta de commit sin menciones privadas. Propuesta de commit: primera línea de 64 caracteres, tipo `Interno`.

Avisos
- Checks: se usaron los comandos del proyecto original, según la sección "Checks" de `CLAUDE.md`.
- Alcance: `CLAUDE.md` entra en el commit, aunque la spec del tramo 2 solo lista `ESTADO.md`. El escenario 8 lo admite.
- La spec pide sumar la decisión sobre el proyecto antes del commit.

### Revisión del tramo 2, vuelta 1 (2026-12-22)
Decisión: **aprobado**. Código y Seguridad aprobaron sin bloqueantes; ninguno descartado. UX y UI no aplican.
- `CLAUDE.md` entra en el commit: lo aprobó la persona responsable y el escenario 8 lo admite.
- Escenario 6: resuelto con el recorte aportado; no es incumplimiento.
- Ruta `PR`: 2 archivos, sin riesgos nuevos.

### Antes del commit del tramo 2
- [x] Sumar la decisión de la persona responsable: "Siguiente paso", "Decisión" y la frase que sigue a la tabla de "Datos para decidir".
- [x] `CLAUDE.md`, sección "Checks": reemplazar los tres puntos de la lista por este texto. Solo redacción, no cambia lo aprobado.
  ```
  - No se agregan scripts, dependencias ni CI propios: cambian archivos del original y darían conflictos.
  - Con un mapa ya generado, los tests de las otras ciudades se corren con `TILES_DIR` apuntando a una carpeta vacía.
  - La búsqueda de claves se corre con una herramienta instalada fuera del repo.
  - El diff, el mensaje de commit y el texto del PR no incluyen información privada.
  ```
- [x] Agregar por nombre solo `CLAUDE.md` y `ESTADO.md`; `revisiones/` no entra.
- [x] Revisar el diff completo en busca de claves y menciones privadas (escenario 8).
- [x] Comprobar que autor y committer son los de Labs antes del push.

## Pendientes
- Materiales de otros edificios conocidos (era el tramo 18 de la etapa 1): Shopping Portal Trelew, Museo Paleontológico Egidio Feruglio, Teatro Español y Capilla Moria. Espera las fotos de fachada. El detalle está en "Tramo 18" de la [spec de la etapa 1](specs/2026-12-22-trelew-reconocible.md).
- Motor, sin tocar por ahora (2027-01-01): el panel "Layers" muestra, atenuadas, capas que Trelew no tiene (subte, trenes, colectivos, ferris, estaciones y mareas; `web/src/live/layers.ts:7-16`), y el campo de búsqueda nombra recorridos y barcos (`web/src/ui/app.ts:180`).
- Texto de Trelew (UX, tramo 2 de textos de transporte), `cities/trelew/city.json:87`: la bienvenida invita a tocar un avión y no avisa que puede no haber ninguno; en la prueba había 0 en movimiento. Propuesta: sumar "At times there are none nearby.", como en "About". Cambia un texto aprobado: lo decide la persona responsable. Ojo: el motor agrega detrás "Click one...", así que hay que ver cómo queda la frase completa.
- Motor, sin tocar por ahora (UX, tramo 2 de textos de transporte), `web/src/ui/app.ts:300`: la bienvenida se cierra sola a los 26 segundos, aunque se esté leyendo o recorriendo con teclado (revisar contra WCAG 2.2.1); y al abrir "About" desde ella, el foco no entra al panel.
- Guía del motor (Código y UX, tramo 1 de textos de transporte), `docs/NEW_CITY.md:143-145`: aclarar que `text.live` reemplaza también la frase del sol, la marea y el clima; que `text.welcome` termine en punto y nombre algo con lo que se pueda viajar; y que el motor agrega "Click one..." o "Tap one...". Hacerlo antes de ofrecer el cambio al proyecto original.
- Motor, sin tocar por ahora (UX, tramo 1 de textos de transporte), `web/src/ui/app.ts:300`: la bienvenida termina con "Street cars are simulated.", que puede leerse como "los tranvías son simulados". `text.welcome` no cambia esa frase.
- Calles (Código, tramo 20): la spec pide listar aquí los huecos de OpenStreetMap y falta la lista. La medición dio 39 avisos de extremos a entre 0,3 y 15 m de otra calle, sin confirmar que sean cortes reales. Revisarlos y anotar los que lo sean, con su lugar.
- Calles (Código, tramo 20): medir en el mapa generado, y no solo en tiles inventados, el desnivel máximo de 0,22 m entre triángulos que se tocan (`cities/trelew/tests/reconocible.test.ts`, escenario 51).
- Interno (Código, tramo 20): `cities/trelew/bake/paving.py` repite el filtro y la triangulación de `pitches._drape`, y dos veces la línea que orienta los triángulos; unificar. Y aclarar en `box(tx, ty, size)` (`:214`) que el tercer argumento es un margen.
- Motor, sin confirmar (UI, tramo 20): de noche, en la vista "Teatro Español", se ve una cuña oscura sobre la calzada iluminada, junto a la plaza. Antes había una más chica en el mismo lugar. Parece de la iluminación del motor; falta aislar la causa.
- Motor, fuera de esta etapa (2026-12-29): autos con volumen. La persona responsable prefiere no tocar el motor, para no arriesgar que acepten Trelew en el mapa mundial. Los planos siguen como hoy. Si se retoma: consultarlo antes con el proyecto original; opción por ciudad en `city.json`, apagada por defecto; unas 100 a 140 líneas en 7 archivos (estimado por lectura); solo de cerca. Acepta que se crucen en las esquinas, como ahora.
- Motor (UI, tramo 13), `.mast .by` en `web/src/style.css`: la línea "by The Peach Studio" tiene contraste 1,9:1 a 6,0:1 según la vista, por debajo de 4,5:1 (AA) en 12 de las 13. Aceptado como incumplimiento conocido (2026-12-29). Idea: una spec corta para el motor.
- Sin tramo asignado (tramo 13): mejorar la vista del Cementerio Municipal.
- Motor, sin tocar por ahora (UX, tramo 13): al elegir un lugar en móvil, "Places" queda abierto y tapa el mapa (`web/src/ui/app.ts:214`), igual que con los barrios (tramo 11); al cerrar el panel, el foco no vuelve a su botón (`:174`).
- Sin tramo asignado (UX, tramo 13), `cities/trelew/city.json` (`text.more`): quedan URL de licencia como texto suelto en "About". Quitarlas solo si la atribución alcanza sin ellas.
- Sin tramo asignado (Código, tramo 13), `cities/trelew/registry/map.json:115`: "its size is estimated, and the side its stairs face is local knowledge, and the trees..." encadena dos "and". Partir la frase antes de los árboles.
- Sin tramo asignado (Código, tramo 13), `cities/trelew/tests/reconocible.test.ts:4581` y `:4596-4597`: la conversión de lat/lon a metros está escrita dos veces a mano; usar la de `shared/geo.ts`.
- Antes de publicar el sitio (Seguridad, tramo 13): adsb.fi es solo para uso personal y no comercial, según `CLAUDE.md`. Confirmar que es compatible con mostrar el crédito de una agencia.
- Sin tramo asignado (Código, tramo 17), `cities/trelew/tests/reconocible.test.ts:2935` y `:2937-2939`: las comparaciones entre componentes del rosa, el azul y el verde sobran, porque la línea 2936 ya exige el valor exacto. Se pueden quitar.
- Sin tramo asignado (Código, tramo 17), `cities/trelew/bake/models.py`: `faces(width)` de la torre del banco puede usar `_faces(square(width))`. Toca un modelo aprobado: solo con bake y comparación de tiles.
- Motor, sin tocar por ahora (UX y UI, tramo 19): en 375 px, "Reconnecting…" y "City activity" se dibujan encima del texto de la ficha. Puede que el primero solo salga sin servidor.
- Sin tramo asignado (UI, tramo 17), `cities/trelew/bake/models.py:832-833`: el canto de la base de piedra del cilindro rosa se ve gris azulado de cerca. Un tono cálido, solo si la persona responsable lo pide al ver las capturas.
- Sin tramo asignado (UI, tramo 16), `cities/trelew/bake/models.py:655-656`: los pilares del Centro Astronómico entran 4 m en el techo y desde arriba parecen barras. Acortar esa entrada solo si la persona responsable lo pide al ver las capturas.
- Sin tramo asignado (UI, tramo 16), `cities/trelew/bake/models.py:677-680`: en la banda baja de la cúpula una cara sale en dos tonos. Falta ver si es la luz del motor.
- Sin tramo asignado (Código, tramo 16; no se hizo en el 17), `cities/trelew/tests/reconocible.test.ts:606`: `highestGround` quedó entre el comentario sobre `pitches.plan()` y `samples`, que es lo que describe. Subirlo por encima.
- El comentario de `cities/trelew/bake.sh` enumera ocho piezas con forma propia: faltan la catedral, las gradas y el Centro Astronómico (visto en el tramo 16).
- Sin tramo asignado (Código, tramo 12), `cities/trelew/bake/models.json:221` y las otras cinco `stripe`: el ancho dice origen `local knowledge`, pero se ajustó sobre las capturas (0,9 m); lo que se sabe es que hay rojo. Ya figura como estimado.
- Sin tramo asignado (Código, tramo 12), `cities/trelew/bake/models.json:209`: `stripes` (cantidad) y `stripe` (ancho) se confunden; por ejemplo, `roofStripes` y `stripeWidth`.
- Sin tramo asignado (Código, tramo 12), `cities/trelew/bake/pitches.py:30`: `way_outlines` repite la lectura de ways de `models.sources`. Tocarlo afecta a modelos aprobados.
- Sin tramo asignado (UI, tramo 12), `cities/trelew/bake/models.py:1434-1439`: el escalón de abajo de las gradas largas sin techo se ve como un zócalo desparejo. Solo si la persona responsable lo pide al ver las capturas.
- Línea clara donde una superficie cruza dos tiles (tramo 12): es del dibujado del motor. Se corrigió solo en la cancha de Huracán; no se revisó si se nota en otros parques o canchas.
- Motor, sin tocar por ahora (UI, tramo 11): contraste de las etiquetas de barrio de día, 2,8:1 a 4,1:1 (AA pide 4,5:1); una salida posible es un halo más cerrado y opaco en `.lb.hood`. Lo decide la persona responsable (revisión del tramo 11, vuelta 1).
- Motor, sin tocar por ahora (UI, tramo 11), `web/src/style.css:22`: con el puntero encima, el botón del barrio elegido queda casi ilegible (1,5:1 a 2,0:1).
- Motor, sin tocar por ahora (UX, tramo 11), `web/src/ui/app.ts:214-215`: el barrio elegido no lleva `aria-pressed`, así que un lector de pantalla no sabe cuál está activo (WCAG 4.1.2), y al elegirlo se pierde el foco. Con 36 barrios pesa más: conviene una spec.
- Motor, sin tocar por ahora (UX, tramo 11): el buscador distingue tildes ("peron" no encuentra "Perón", `web/src/ui/app.ts:184`) y, en móvil, el panel abierto tapa el barrio al que vuela. Leído en el código, sin probar.
- Sin tramo asignado (Seguridad, tramo 11): atribución y licencia ODbL dentro de `areas.geojson`, si el motor lo admite. El test del escenario 8 no deja poner enlaces en ese archivo.
- Motor, sin tocar por ahora (tramo 11): la línea del contorno de un barrio casi no se ve de día (`web/src/main.ts`, `hoodLine`).
- Sin tramo asignado (tramo 11): OpenStreetMap tiene puntos "Chacra N" (la 151, dos veces), "Comercio", "Las Avenidas" y "Los Colonos" con etiqueta propia dentro de los barrios. Ya salían antes.
- Césped del predio de Artes Visuales y Turismo (quedó fuera del tramo 9; va en un tramo aparte): el terreno lo muerde. Para que entre hay que apoyarlo sobre el suelo base en los tiles después de `world.sh`, como hace `bake/pitches.py` con las canchas; es otra vía que la de la spec y necesita un ajuste.
- Sin tramo asignado (tramo 9): en el extremo derecho de la galería de Artes Visuales, visto de frente, el terreno queda hasta 11 cm sobre el piso (medido en los tiles). El ajuste pedía corregir solo el de Turismo.
- Sin tramo asignado (UI, tramo 9): en Artes Visuales, de cerca, asoma una franja clara y fina entre la pared lateral izquierda y el borde del techo. Falta ver la causa. La persona responsable aprobó las capturas así (2026-12-26).
- Sin tramo asignado (UI, tramo 9): la baranda de la galería de Turismo tapa casi enteras sus ventanas, que parecen ranuras, porque el piso y la puerta subieron 0,23 m y las ventanas no. Se propuso `window` `[1.1, 1.03, 2.23]` en `bake/models.json`; la persona responsable aprobó las capturas sin ese cambio (2026-12-26).
- Sin tramo asignado (Código, tramo 9), `cities/trelew/bake/models.py`: un ayudante para la pared detrás de la galería (`:992`, `:1026` y `:1051`), otro para los planos del techo largo (`:1037` y `:1069`) y una sola forma de armar el rectángulo de la puerta (`:1009` y `:1090`). Tocan modelos aprobados: solo con bake y comparación de tiles.
- Sin tramo asignado (tramo 9): dentro del pórtico del Museo Regional queda una lámina de 2 cm. Quitarla dejaba sin pared el hastial izquierdo, y el edificio está aprobado.
- Tramos 7 a 10 y 15: al usar los colores de techo, mirar también de noche (el rojo y el borravino casi no se distinguen y el turquesa se ve azul).
- Sin tramo asignado (tramo 15): el comentario de cabecera de `cities/trelew/bake.sh` cuenta ocho piezas con forma propia y ya son nueve. El archivo no está en los del tramo.
- Excluir `revisiones/` en `.git/info/exclude`, en cada copia de trabajo, para que un `git add .` no publique los informes (Seguridad, tramo 6).
- Para repetir la comprobación de edificios del tramo 2: borrar antes `layers.osm.pkl` y las descargas de Overture en `.geo/trelew/`, porque la receta las reutiliza, y pasar `building.parquet` de longitud y latitud a metros locales, como hace `tools/bake/bake.py` (líneas 394-397). Sin esa conversión, los 1.248 edificios darían como faltantes.
- Sin tramo asignado (el 4 no toca `bake/pitches.py`, para no pasar de 10 archivos): antes de reutilizar `_box` de ese archivo, corregir sus tapas, que quedan con las normales hacia adentro. En los arcos no se ven huecos, porque el material se dibuja de los dos lados.
- Sin tramo asignado, por lo mismo: leer de `exceptions.json` los identificadores que `bake/pitches.py` copia a mano; aclarar en el comentario de `plan()` que solo esquiva calles a los costados, no en los extremos.
- Sin tramo asignado, descargas: sumar `--proto '=https'` al `curl` de `cities/trelew/bake.sh`, para que una redirección no baje a HTTP; y en `bake/canopy.py`, reintentar una descarga cortada, que hoy falla por sha256 con un mensaje que pide borrar un archivo que ya no está.
- Sin tramo asignado (UI, tramo 5): el árbol simulado delante de la capilla tapa parte de la puerta en la vista de frente, y el edificio vecino muestra ventanas moteadas.
- Sin tramo asignado: repetir el bake cambia los tiles lejanos (`l`) y `shore.bin`, sin cambios en la receta (visto en el tramo 7). Falta ver si es del motor.
- Sin tramo asignado: el salón muestra alturas distintas en la ficha según dónde se toque (12, 11 y 7 m), y el buscador no lo encuentra por su nombre. Lo de las alturas pasa también en el banco (12 m, y 24 m en la torre).
- Sin tramo asignado (UI, tramo 7): en la ochava del banco, la ventana redonda y el vidrio sobre la puerta se ven facetados de cerca.
- `cities/trelew/bake/models.py` (Código, tramo 7): `facade.along` en lugar de `at(1, 0) - at(0, 0)` se probó en el tramo 8 y cambia triángulos del techo del banco, ya aprobado. Queda como está (`:630` y `:672`), salvo que se vuelvan a aprobar capturas del banco.
- Motor, sin tocar por ahora: la ficha de un edificio solo se abre con clic o toque, no con teclado; y su texto chico (`--faint`), con la frase sobre los modelos simplificados que sumó el tramo 4, tiene contraste 3,2:1 a 3,5:1, pide 4,5:1 (AA).
- Calles cortadas o con tramos desalineados junto a la cancha del sudeste y al norte de las de Victoriano Ayuso: ya estaban antes del tramo 3. Causa medida el 2026-12-29; corregido en el tramo 20, a confirmar en sus capturas.
- Para completar en OpenStreetMap: el edificio de la esquina del Salón San David, que no figura.
- `CLAUDE.md`, sección "Checks": aclarar que "no se agregan scripts" no alcanza a la receta propia de `cities/trelew/`, ya aprobada.
- Motor, sin tocar por ahora: contraste bajo del texto `.quiet` (3,2:1 a 3,5:1, pide 4,5:1), línea de estado encima de "About" en móvil y versiones sin fijar en `tools/bake/requirements.txt`.
- `cities/trelew/tests/trelew.test.ts`, escenario 8: el test admite hoy `bake`, `bake.json`, `bake.sh`, `city.json`, `registry` y `tests`, y busca claves en una lista de archivos; actualizarlo cuando se sumen archivos legítimos (`areas.geojson` ya está, tramo 11). Cada tramo de la etapa 1 suma lo que agrega.
- La tarjeta de bienvenida y "About" hablan de trenes, colectivos y ferris reales en movimiento; en Trelew no hay ninguno cargado. El texto está en el motor (`web/src/ui/app.ts`). Resuelto para Trelew en los tramos 1 y 2 de la [spec del 2027-01-01](specs/2027-01-01-textos-de-transporte.md); sale de esta lista al mergear.
- Sin tarjeta gráfica, el motor ofrece un video de la ciudad y Trelew no tiene (`cities/trelew/static/media/`).
- Si se agrega un `poster.jpg` de Trelew en esa carpeta, revisar el contraste del aviso sin JavaScript (`.fall p`, `web/index.html:35-36`) contra sus zonas claras (UI, tramo 14).
- Sin tramo asignado (Código, tramo 14), `cities/trelew/tests/reconocible.test.ts:2904`: el test de las etiquetas toma el plugin de Vite por posición (`config.plugins[0]`). Buscarlo por `name === 'city'` aguanta que el original agregue otro delante.
- Tramo 15, catedral (capturas aprobadas el 2026-12-26): las aberturas en arco del octógono de la torre salen lisas. La foto las tiene y la spec no las pide.
- Tramo 15, catedral (capturas aprobadas el 2026-12-26): las ventanas chicas de la torre y de los cuerpos bajos laterales. La foto las muestra y la spec no las pide.
- Tramo 15, catedral (UI): los arcos de las puertas salen en punta y en la foto son de medio punto (se podría probar con volumen, como los pares de ventanas); las cruces, marrón claro, casi se pierden contra el fondo y en la foto son oscuras. Cambian lo aprobado: solo con capturas nuevas.
- Tramo 15, catedral (UX y UI): la etiqueta del mapa y la búsqueda dicen "Maria Auxiliadora", sin tilde, y la ficha "Catedral María Auxiliadora"; buscar "catedral" no la encuentra. Falta ver si se puede igualar sin tocar el motor.
- Tramo 15, catedral (UI): la ficha dice 11 m en la nave y 20 m en la torre, como ya pasa en el salón y el banco.
- Sin tramo asignado (Código, tramo 15), `cities/trelew/bake/models.py`: un ayudante para el círculo que comparten el rosetón (`:1220`) y `_disc` (`:793`). `_disc` lo usan modelos aprobados: solo con bake y comparación de tiles.
- Motor, sin tocar por ahora (UI, tramo 10): las etiquetas de calles (`web/src/style.css:25`), de 11 px y semitransparentes, dependen de su sombra para leerse de día.
- Motor, sin tocar por ahora (UX, tramo 10): la leyenda de "About" solo da autos, ventanas encendidas y faroles como ejemplos de "Simulated"; no ayuda a entender por qué unos techos figuran así.
- Sin tramo asignado (Código, tramo 10), `cities/trelew/bake/roofs.py:59`: si una casa del sector falta en un tile lejano (`l`), pasa sin aviso, también una de más de 320 m², que el motor sí puede guardar. Hoy no hay ninguna (la mayor tiene 311 m²).

## Propuesta de commit (tramo 2)
```
Interno: resultado de la prueba de viabilidad del mapa de Trelew

Por qué: dejar los datos para decidir si el proyecto sigue (58.123 edificios, 5 de 5 zonas cubiertas) y anotar cómo se revisa este fork.
Zonas: ESTADO.md y CLAUDE.md (sección "Checks"). No se toca código ni el motor.
Cómo se probó: mapa generado y visto en local; typecheck, tests y build en boston, seattle y trelew.
```

## Propuesta de commit (tramo 1)
```
Nuevo: ciudad Trelew y conteo de edificios de Overture

Por qué: prueba de viabilidad del mapa 3D de Trelew; hace falta la carpeta de ciudad y saber cuántos edificios hay (58.123 en Overture 2026-12-16.0, 109 con altura).
Zonas: cities/trelew/ (city.json, bake.json, tests/), CLAUDE.md, specs/, ESTADO.md. No se toca el motor.
Cómo se probó: new-city sin avisos; 10 tests propios en cities/trelew/tests/; typecheck, tests y build de trelew y tests de boston pasan; conteo con fetch_overture.py, repetido aparte con DuckDB.
```
- Sin tramo asignado (visto en el tramo 17): al repetir el bake, algunos tiles lejanos (`web/public/city/l/`) guardan los mismos triángulos en otro orden. No cambia lo que se ve.
