# Textos que solo prometan el transporte que la ciudad tiene

Estado: aprobada
Fecha: 2027-01-01

## 1. Objetivo
Para quien abre el mapa de Trelew. Hoy la tarjeta de bienvenida y "About" dicen que hay trenes, colectivos y ferris reales en movimiento, y no hay ninguno. "About" nombra además una marea que no se mide.

Está resuelto cuando los dos textos hablan solo de aviones, sol y clima, y en Boston y Seattle siguen iguales carácter por carácter. El cambio del motor sirve para cualquier ciudad y se puede ofrecer al proyecto original.

## 2. Alcance

**Incluye**
- Dos textos opcionales en `city.json`, `text.live` y `text.welcome`, que el motor usa si están. Si faltan, queda el texto de hoy.
- Su validación, su descripción en `docs/NEW_CITY.md` y un test del motor.
- Los dos textos de Trelew en inglés, y la pista del buscador si se aprueba (pregunta 3).
- El cierre de la etapa 1 en `ESTADO.md`.

**No incluye**
- Abrir un issue, una discusión o un PR en el proyecto original. El cambio solo queda listo para ofrecerlo.
- Cargar transporte o mareas para Trelew.
- Traducir la interfaz.
- Cambiar el panel "Layers", el buscador o el modo ambiente en el motor (ver "Otros lugares").
- Cambiar textos de Boston o Seattle.

### Qué se comprobó en el código

**Qué declara cada ciudad en `city.json`**

| | Boston | Seattle | Trelew |
|---|---|---|---|
| `transit` | no | sí, 2 agencias | no |
| `sea` | sí | sí | no |
| `air` y `airport` | sí | sí | sí |
| Transporte o marea en `adapters/` propios | sí, los dos | solo marea | no tiene carpeta |

- Boston no declara su transporte en `city.json`: lo carga con código propio. Por eso el motor no puede deducir los textos de `transit`.
- Al navegador llega el `city.json` entero, incorporado en el build (`web/vite.config.ts:17`). Un texto nuevo ahí no necesita nada en el servidor.
- Los vehículos llegan después, en vivo (`web/src/live/store.ts`).
- Sin `sea`, el motor igual busca barcos dentro de los límites de la ciudad (`server/src/adapters/sea/_ais.ts:7`). Los de Trelew quedan tierra adentro.

**Marea: sí sobra en Trelew**
- El dato `tide` solo lo publican `cities/boston/adapters/env/water.ts:57` y `cities/seattle/adapters/water/tide.ts:22`. Ninguna fuente del motor lo hace.
- Sin ese dato, el nivel del agua queda fijo en 0 (`web/src/main.ts:79`) y el encabezado no muestra la marea (`web/src/ui/app.ts:51`).
- Solo hay que corregir la frase de "About". El sol y el clima sí siguen datos: el motor calcula el sol para el lugar y toma el clima de Open-Meteo.

**Otros lugares que nombran transporte o marea**

| Lugar | Qué dice | Qué se propone |
|---|---|---|
| `web/src/ui/app.ts:281` | "About": trenes, colectivos, ferris, aviones y marea | se corrige |
| `web/src/ui/app.ts:300` | Bienvenida: trenes, colectivos, ferris y aviones | se corrige |
| `web/src/ui/app.ts:181` | Pista del buscador: "Try a street, a place, a flight or a route." | se corrige con `text.searchHint`, que ya existe, sin tocar el motor (pregunta 3) |
| `web/src/ui/app.ts:180` | Campo de búsqueda: "A place, route, flight, vessel or event" | queda; a "Pendientes" |
| `web/src/live/layers.ts:7-9`, `:11`, `:13-14` y `:16` | "Layers": subte, trenes, colectivos, ferris, estaciones, alertas de transporte y mareas | queda; las capas sin datos ya salen atenuadas. `text.layers` las renombra, pero no las oculta. A "Pendientes" |
| `web/src/ui/app.ts:51` | Marea en el encabezado | nada: solo sale si hay dato |
| `web/src/ui/app.ts:309-311` | El modo ambiente busca trenes y barcos | nada: si no hay, muestra una vista |
| `server/src/adapters/science/sky.ts:125` | Aviso de luna llena cercana: "with higher tides" | nada: es un dato general sobre la Luna |

### Opciones comparadas
Líneas contadas sobre un borrador de cada diff, escrito fuera del repo. Los borradores no se aplicaron ni se compilaron: el Builder vuelve a medir con `git diff --numstat`.

| | A. La ciudad escribe sus frases | B. La ciudad declara una lista |
|---|---|---|
| En `city.json` | `text.live` y `text.welcome` | `"moving": ["plane"]` y `"tide": false` |
| `shared/city.ts` | 3 agregadas | 6 agregadas |
| `web/src/ui/app.ts` | 2 cambiadas | 2 cambiadas y 3 agregadas |
| **Motor, según git** | **5 agregadas y 2 quitadas, en 2 archivos** | **11 agregadas y 2 quitadas, en 2 archivos** |
| A favor | Sigue el patrón de `text.form` y `text.standing`. Deja escribir "at times there are none nearby" | No se puede escribir una frase que contradiga la lista |
| En contra | Cada ciudad cuida que su frase sea cierta | El motor arma plurales y comas en inglés. Un medio nuevo, como el tranvía, pide tocar el motor otra vez |

La opción A suma además 3 líneas en `docs/NEW_CITY.md` y 8 en `tests/city.test.ts`. La B necesitaría algo parecido; no se midió.

**Descartadas, sin medir**
- **Deducirlo de `transit` y `sea`:** Boston no declara `transit` y perdería sus trenes y colectivos.
- **Deducirlo de los vehículos en vivo:** el texto de Boston cambiaría según la hora, y los datos pueden no haber llegado cuando aparece la tarjeta.

**Recomendada: A.** Es el cambio más chico, no altera las otras ciudades y es lo que `CONTRIBUTING.md` pide: un ajuste opcional, validado, documentado y sin nombrar lugares.

### Textos propuestos para Trelew

**"About", después de la descripción (`text.live`)**
> The planes are real and shown where they were last reported, a few seconds behind. At times there are none nearby. The sun and weather follow the real ones.

Traducción: Los aviones son reales y se muestran donde se informaron por última vez, con unos segundos de retraso. A veces no hay ninguno cerca. El sol y el clima siguen a los reales.

**Bienvenida (`text.welcome`)**
> Any plane you see here is real, shown where it was last reported.

Traducción: Cualquier avión que veas acá es real y se muestra donde se informó por última vez.

El motor agrega detrás, como hoy, "Click one to ride along." o, en pantallas táctiles, "Tap one to ride along." (Haz clic en uno, o tócalo, para viajar con él).

**Pista del buscador (`text.searchHint`, pregunta 3)**
> Try a street, a place or a flight.

Traducción: Prueba con una calle, un lugar o un vuelo.

**Boston y Seattle:** los textos no cambian en ningún carácter.

## 3. Escenarios

```
Escenario 1: "About" en Trelew
  Dado el mapa de Trelew
  Cuando se abre "About"
  Entonces después de la descripción se lee el texto aprobado de text.live
  Y no se nombran trenes, colectivos, ferris ni marea en ese párrafo

Escenario 2: bienvenida en Trelew
  Dada una persona que entra por primera vez al mapa de Trelew
  Cuando aparece la tarjeta de bienvenida
  Entonces se lee el texto aprobado de text.welcome
  Y sigue "Click one to ride along." con mouse o "Tap one to ride along." en pantalla táctil
  Y hay un solo espacio entre las dos frases

Escenario 3: Boston y Seattle siguen igual
  Dados los city.json de Boston y Seattle, sin text.live ni text.welcome
  Cuando se arman "About" y la bienvenida
  Entonces los textos son los de hoy, carácter por carácter
  Y los city.json de esas dos ciudades no cambian

Escenario 4: una ciudad define un solo texto
  Dada una ciudad con text.live y sin text.welcome
  Cuando se valida su city.json
  Entonces es válido
  Y la bienvenida usa el texto de siempre

Escenario 5: texto mal escrito en city.json
  Dada una ciudad con text.live o text.welcome vacío, solo con espacios o que no es texto
  Cuando se valida su city.json
  Entonces se rechaza con un mensaje que nombra el campo

Escenario 6: el motor cambia lo mínimo y no nombra lugares
  Dado el diff del tramo 1 contra main
  Cuando se cuentan las líneas de server/, shared/, web/src/ y tools/
  Entonces solo cambian shared/city.ts y web/src/ui/app.ts
  Y hay 5 líneas agregadas o menos
  Y ninguna nombra una ciudad

Escenario 7: los textos dejan de valer si Trelew suma transporte
  Dados los textos de Trelew, que solo nombran aviones
  Cuando alguien agrega transit o sea a su city.json, o una carpeta adapters
  Entonces un test falla y pide revisar los textos

Escenario 8: el buscador de Trelew no sugiere recorridos (si se aprueba la pregunta 3)
  Dado el buscador de Trelew recién abierto
  Cuando el campo está vacío
  Entonces la pista es "Try a street, a place or a flight."

Escenario 9: los textos se leen en cualquier pantalla
  Dado el mapa de Trelew en 375, 768 y 1280 px de ancho
  Cuando se abren la bienvenida y "About"
  Entonces los textos se ven completos y sin desplazamiento horizontal
```

**Cómo se prueban**
- 3 a 5: `tests/city.test.ts`, que corre con las tres ciudades. Comprueba en `app.ts` los textos por defecto exactos.
- 1, 2, 7 y 8: un test nuevo en `cities/trelew/tests/` sobre `city.json`. Ahí también se controla que los `city.json` de las otras dos ciudades no definan los campos. Además, 1, 2 y 8 se miran en el navegador.
- 6: con el diff, en los checks.
- 9: en el navegador.

## 4. Requisitos de calidad
- **Accesibilidad:** WCAG AA en lo que cambia. Es texto dentro de elementos que ya existen; no cambian colores, foco ni estructura. El contraste bajo conocido del motor sigue en "Pendientes".
- **Responsive:** 375, 768 y 1280 px.
- **Diseño:** el del motor.
- **RGPD:** no aplica. No hay datos personales.
- **Tipo de entrega:** aplicación web propia, por PR contra `main` de este fork.
- **Checks:** los de la sección "Checks" de `CLAUDE.md`, con las tres ciudades. Búsqueda de claves con Betterleaks 2.0.3, instalado desde npm fuera del repo.

## 5. Riesgo y ruta
- [ ] auth
- [ ] pagos
- [ ] dependencias nuevas o actualizadas
- [ ] migraciones de datos
- [ ] variables de entorno
- [ ] formularios con datos personales
- [x] cambios visibles en la home
- [ ] más de 10 archivos (son 8)

**Ruta:** `PR`

## 6. Revisores necesarios
- **Código:** sí.
- **UX:** sí, por los textos.
- **UI:** no. No cambian estilos; los anchos se miran en la prueba en navegador.
- **Seguridad:** no. Los textos salen del `city.json` del repo y se insertan como texto, no como HTML (`web/src/ui/dom.ts`).

## 7. Prueba en navegador
Sí, en el tramo 2 y solo con Trelew. Si no hay navegador, queda anotada como revisión manual.

**Mapa:** el visor no abre sin él. Se genera completo desde el recorte de OpenStreetMap que aportó la persona responsable, no desde un zip:
1. Copiar el recorte a `.geo/trelew/osm/region.osm.pbf` antes de empezar. La receta lo usa y no descarga otro.
2. Correr `CITY=trelew npm run bake`. El resto de las fuentes sí se descarga.
3. Conservar `.geo/trelew/`: los tests sobre el mapa necesitan esos datos intermedios.

Ni el recorte ni el mapa se suben.

## 8. Tramos
Una rama y un PR con dos commits: `mejora/textos-de-transporte`. El del motor va aparte y sin archivos de Trelew, para poder ofrecerlo al original.

### Tramo 1: el motor acepta los textos de cada ciudad
- **Tipo:** `Mejora`. **Escenarios:** 3 a 6.
- **Archivos (4):** `shared/city.ts`, `web/src/ui/app.ts`, `docs/NEW_CITY.md` y `tests/city.test.ts`.
- **Límite:** 5 líneas agregadas en el motor, en esos 2 archivos. Si no alcanza, se para y se avisa.
- No necesita el mapa: los tests corren con `TILES_DIR` apuntando a una carpeta vacía.
- La persona responsable ve el diff del motor antes del commit.
- `ESTADO.md` se actualiza, pero entra en el commit del tramo 2.

### Tramo 2: textos de Trelew y cierre de la etapa 1
- **Tipo:** `Contenido`. **Escenarios:** 1, 2 y 7 a 9.
- **Archivos (4):** `cities/trelew/city.json`, un test nuevo en `cities/trelew/tests/`, esta spec y `ESTADO.md`.
- Depende del tramo 1 y necesita el mapa.
- Capturas de la bienvenida y de "About" para la persona responsable, antes del commit. No se suben.

### Para ofrecerlo al proyecto original, más adelante
- Hace falta una autorización aparte.
- Según `CONTRIBUTING.md`: una rama desde `upstream/main` actualizado, `git cherry-pick` del commit del tramo 1 y los checks con Boston y Seattle.
- El mensaje del commit y el PR se reescriben en inglés. El efecto sobre Boston se declara: ninguno.

## 9. Preguntas abiertas
Cada una tiene propuesta: alcanza con responder "ok".
1. **Forma de hacerlo:** ¿opción A, con frases propias en `city.json`? Propuesta: sí.
2. **Textos:** ¿valen los dos en inglés? Propuesta: sí. No dicen "moving now" porque un avión puede estar quieto en el aeropuerto, y avisan que a veces no hay ninguno.
3. **Pista del buscador:** ¿se cambia también? Propuesta: sí. Es una línea en `city.json` y no toca el motor.
4. **Merge del PR:** ¿sin unir los dos commits en uno (sin "squash")? Propuesta: sí, para que el del motor quede separado en `main`.
