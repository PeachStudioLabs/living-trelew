# Estado

**Spec en curso:** [Etapa 1: que se reconozca Trelew](specs/2026-12-22-trelew-reconocible.md) (aprobada)

| Tramo | Qué es | Estado |
|---|---|---|
| 1 | Comparar con las imágenes de referencia y sumar árboles | en PR |
| 2 | Edificios y superficies que falten | pendiente |
| 3 | Barrios con nombre | pendiente |
| 4 | Materiales de edificios conocidos (necesita fotos de fachada) | pendiente |
| 5 | Vistas, créditos y aeropuerto | pendiente |
| 6 | Descripción en inglés, con texto a aprobar al final | pendiente |

**Siguiente paso:** tramo 2 cuando se mergee el PR del tramo 1.

**Vuelta de revisión:** 2 (cuenta las vueltas de los revisores; no es la "Vuelta 2" de construcción que se cita más abajo)

**Imágenes de referencia:** solo para comparar. No se suben ni se deriva de ellas ninguna geometría (sección 2 de la spec).

**Ruta:** `PR`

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
- Descargas de `cities/trelew/bake.sh` y `bake/canopy.py`, para el tramo 2, que vuelve a tocar la receta: tiempo de espera, abrir las teselas solo como GeoTIFF (`driver='GTiff'`) y comprobar su sha256.
- Tramo 2: comprobar si hay fuente abierta para los dos faltantes de edificios que la comparación deja como "no comprobado" (escenario 1).
- Tramo 2, de paso: en `reconocible.test.ts`, que el control de `drawnHits` pida al menos la mitad de los techos (hoy pasaría con el norte y el sur invertidos) y use una sola constante para los materiales de calle; en `registry/map.json:21`, "Licence" por "License".
- Tramo 5: al sumar la fuente de árboles a `text.credits` con enlace, sacar la URL larga de `text.more`. De paso, decir en palabras simples lo de "The map engine", nombrar también cementerios y campos de golf, y contar en `text.form` que hay árboles simulados.
- `CLAUDE.md`, sección "Checks": aclarar que "no se agregan scripts" no alcanza a la receta propia de `cities/trelew/`, ya aprobada.
- Motor, sin tocar por ahora: contraste bajo del texto `.quiet` (3,2:1 a 3,5:1, pide 4,5:1), línea de estado encima de "About" en móvil y versiones sin fijar en `tools/bake/requirements.txt`.
- `cities/trelew/tests/trelew.test.ts`, escenario 8: el test solo admite `city.json`, `bake.json` y `tests`; actualizarlo cuando se sumen archivos legítimos, como `areas.geojson`. Cada tramo de la etapa 1 suma lo que agrega.
- La tarjeta de bienvenida y "About" hablan de trenes, colectivos y ferris reales en movimiento; en Trelew no hay ninguno cargado. El texto está en el motor (`web/src/ui/app.ts`).
- Sin tarjeta gráfica, el motor ofrece un video de la ciudad y Trelew no tiene (`cities/trelew/static/media/`).
- `airport.geoidM` sigue en 0. Entra en el tramo 5 de la etapa 1.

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
