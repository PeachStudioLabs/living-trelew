# Estado

**Spec en curso:** [Prueba de viabilidad: Trelew con el motor sin modificar](specs/2026-12-18-prueba-viabilidad-trelew.md) (aprobada)

| Tramo | Qué es | Estado |
|---|---|---|
| 1 | Crear la ciudad y contar edificios | mergeado |
| 2 | Generar el mapa, verlo y decidir | en PR |

**Siguiente paso:** spec terminada cuando se mergee el PR del tramo 2. Lo que sigue necesita una spec nueva.

**Ruta:** `PR`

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
- `cities/trelew/tests/trelew.test.ts`, escenario 8: el test solo admite `city.json`, `bake.json` y `tests`; actualizarlo cuando se sumen archivos legítimos, como `areas.geojson`.
- La tarjeta de bienvenida y "About" hablan de trenes, colectivos y ferris reales en movimiento; en Trelew no hay ninguno cargado. El texto está en el motor (`web/src/ui/app.ts`).
- Sin tarjeta gráfica, el motor ofrece un video de la ciudad y Trelew no tiene (`cities/trelew/static/media/`).
- `airport.geoidM` sigue en 0.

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
