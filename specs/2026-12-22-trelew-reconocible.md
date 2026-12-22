# Etapa 1: que se reconozca Trelew

Estado: aprobada
Fecha: 2026-12-22

## 1. Objetivo
Que alguien que conoce Trelew abra el mapa y la reconozca: que encuentre sus lugares, lea los nombres de sus barrios, vea los edificios más conocidos con un material parecido al real y no note grandes faltantes de árboles o edificios.

Está resuelto cuando, con el mapa generado de nuevo, la persona responsable recorre las vistas guardadas, reconoce cada lugar sin leer su nombre y da por buena la comparación con las imágenes de referencia.

## 2. Alcance
**Incluye**, solo con archivos de `cities/trelew/`:

| Qué | Dónde |
|---|---|
| Comparar el mapa con imágenes de referencia y listar faltantes | `ESTADO.md` |
| Sumar árboles, y edificios o superficies que falten, desde fuentes abiertas | `bake.sh` y `bake/` (nuevos) |
| Completar plazas y parques arbolados con árboles estimados, rotulados como tales | `bake/` |
| Barrios con nombre y contorno | `areas.geojson` (nuevo) |
| Materiales de edificios conocidos | `bake.json`: `landmarks` |
| Vistas guardadas de lugares y vista de apertura | `city.json`: `places`, `view` |
| Quién lo hace, créditos y aclaraciones sobre lo estimado | `city.json`: `by`, `text.credits`, `text.more` |
| Altura del geoide en el aeropuerto | `city.json`: `airport.geoidM` |
| Descripción propia, en inglés, al final | `city.json`: `description` |
| Registro de cada fuente con su licencia | `registry/map.json` (nuevo) |
| Tests | `tests/reconocible.test.ts` (nuevo) y el ajuste de `tests/trelew.test.ts` |

También cambian esta spec y `ESTADO.md`.

**Lugares aprobados:** Plaza Independencia, Museo Paleontológico Egidio Feruglio, Museo Regional Pueblo de Luis, Teatro Español, Salón San David, Laguna Chiquichano, Aeropuerto, Capilla Moria, Puente Hendre, Shopping Portal Trelew y toda la ciudad. La vista de apertura apunta a la Plaza Independencia.

**Barrios:** el Centro y los que tengan nombre en OpenStreetMap, hasta 12.

**Crédito:** The Peach Studio, https://the-peach-studio.com. Se mantienen los de Living Boston, Living World y las fuentes.

**No incluye**
- Cambios en `server/`, `shared/`, `web/src/`, `tools/` ni en otras ciudades.
- Reproducir cada árbol o edificio real: se completa hasta donde lleguen las fuentes abiertas. La única excepción son los árboles estimados de plazas y parques (escenario 21), que no pretenden estar en su lugar real.
- Árboles estimados en veredas, patios, baldíos, canchas o cualquier lugar fuera de esos polígonos.
- Corregir la altura o la forma de los edificios. `landmarks` solo cambia el material.
- Material para edificios sin nombre en OpenStreetMap ni en Overture, ni para puentes: el motor solo aplica `landmarks` a edificios y los busca por nombre (`tools/bake/bake.py`, líneas 421-426 y 542).
- Editar OpenStreetMap. Es la alternativa para lo que no tenga fuente abierta, y va aparte (ver "Qué se puede completar").
- Los textos sobre trenes, colectivos y ferris de la bienvenida y "About": están en `web/src/ui/app.ts`.
- Traducir la interfaz, transporte, fuentes en vivo nuevas, imágenes (`boot.svg`, `static/media/`) y publicar la web.
- `repo` en `city.json`: agrega un enlace "Report it" a los issues, y no está comprobado que estén activados.

### Uso de las imágenes de referencia
La persona responsable aportó capturas de Google Maps. Sirven **solo para mirar y comparar**:
- No se suben al repositorio ni se enlazan.
- No se calca ni se deriva de ellas ninguna geometría: ni contornos, ni posiciones de árboles o edificios, ni límites de barrios.
- Los nombres que muestran son una pista para buscar en OpenStreetMap o preguntar; no son una fuente.
- Todo lo que se agrega al mapa sale de una fuente abierta con licencia registrada o del conocimiento propio de la persona responsable. Los árboles estimados salen de una regla de cálculo, no de las capturas: ni su posición ni su cantidad se miden sobre ellas.

### Qué se puede completar sin tocar el motor
`tools/bake.sh` (línea 11) usa `cities/<ciudad>/bake.sh` si existe, y `docs/NEW_CITY.md` (sección 2) lo prevé. Además, `tools/bake/world.sh` (líneas 20 y 21) reutiliza los datos intermedios que ya encuentra. Así, una receta propia puede descargar, completar esos datos y dejar que `world.sh` haga el resto.

| Qué falta | Cómo lo dibuja el motor | Qué se hace |
|---|---|---|
| Árboles | Dibuja cada árbol de la capa `tree` y rellena parques, bosques y matorrales (`bake.py`, 465-469 y 489-609). OpenStreetMap aporta 392 | Sumar puntos a `tree` desde un mapa abierto de altura de copas y, en plazas y parques arbolados, completar con estimados |
| Edificios | Solo dibuja los de Overture (`bake.py`, 394-401 y 511); los de OpenStreetMap solo aportan nombre, tipo y altura | Sumar los de OpenStreetMap que no estén en Overture |
| Parques, plazas, agua, estacionamientos | Salen de los polígonos de OpenStreetMap (`osm_extract.py`, 12-19 y 78-82) | Usar un extracto actualizado; si no están, quedan anotados |

- **Fuentes de árboles a comprobar:** mapa global de altura de copas de Meta y WRI (1 m) y, si no sirve, ESA WorldCover (10 m). Licencia y cobertura de Trelew se verifican antes de usarlas.
- **Límite en edificios:** Overture ya reúne OpenStreetMap, Google Open Buildings y Microsoft, así que es probable que se sumen pocos. No se prometen resultados antes de comparar.
- **Lo que ninguna fuente abierta tenga** queda en una lista en `ESTADO.md`. La alternativa es completarlo en OpenStreetMap con imágenes que ese proyecto autorice: calles, árboles y superficies llegan con un extracto nuevo; los edificios, además, con la receta propia o la siguiente versión de Overture.

## 3. Escenarios

### Completar el mapa
```
Escenario 1: comparación con las imágenes de referencia
  Dado el mapa generado y las cuatro zonas de referencia: centro, laguna y norte, ciudad entera con el río, y sudoeste
  Cuando se compara cada zona desde un ángulo parecido
  Entonces ESTADO.md lista qué falta, en qué zona y si es árbol, edificio o superficie
  Y cada faltante indica si hay fuente abierta que lo cubra
  Y no incluye imágenes, enlaces ni coordenadas tomadas de ellas
```
```
Escenario 2: se suman árboles desde una fuente abierta
  Dado una fuente de copas con licencia compatible y cobertura de Trelew
  Cuando se ejecuta CITY=trelew npm run bake
  Entonces el total de árboles supera los 5.076 de la prueba anterior
  Y ningún árbol agregado cae sobre un edificio, una calzada, la pista o el agua
  Y los árboles de la fuente quedan a 4 m o más entre sí dentro de los polígonos del escenario 21, y a 6 m o más en el resto
  Y registry/map.json indica la fuente, su licencia y que las posiciones son estimadas
```
```
Escenario 21: árboles estimados en plazas y parques
  Dado los polígonos de OpenStreetMap leisure=park, leisure=garden, place=square, landuse=forest y natural=wood
  Y que en el polígono la fuente y OpenStreetMap ya suman 10 árboles o más por hectárea plantable
  Cuando la receta completa con árboles estimados
  Entonces todos caen dentro de esos polígonos y a 8 m o más de cualquier otro árbol de la receta o de OpenStreetMap
  Y ninguno cae sobre un edificio, calzada, sendero, vía, pista, agua, cancha, juegos, césped marcado o estacionamiento
  Y solo se agregan hasta llegar a 100 árboles por hectárea plantable, contando los de la fuente y los de OpenStreetMap
  Y repetir el bake da los mismos árboles, en las mismas posiciones
  Y se guardan y cuentan aparte de los de la fuente
  Y la Plaza Independencia queda con más árboles que antes del ajuste
  Y registry/map.json tiene un registro propio, de clase "simulated", que dice que su posición no sale de ningún dato
  Y "About" lo dice también, separado del texto sobre la fuente de copas
```
```
Escenario 3: la fuente no sirve
  Dado una fuente sin licencia compatible, sin cobertura o bloqueada por la red
  Cuando se intenta usar
  Entonces no se agregan datos de ella ni posiciones inventadas
  Y ESTADO.md anota el motivo y la alternativa
```
```
Escenario 4: se suman edificios sin duplicar
  Dado edificios de OpenStreetMap que no se superponen con ninguno de Overture
  Cuando se ejecuta la receta propia
  Entonces se agregan una sola vez
  Y ninguno de los que ya estaban cambia ni desaparece
  Y repetir el bake da el mismo total
```
```
Escenario 5: la receta propia no reemplaza al motor
  Dado cities/trelew/bake.sh
  Cuando se lee
  Entonces termina llamando a tools/bake/world.sh
  Y no copia ni modifica archivos de tools
  Y pasa "sh -n", y los archivos de bake/ pasan "python3 -m compileall"
```

### Barrios
```
Escenario 6: barrios válidos
  Dado areas.geojson
  Cuando se lee el archivo
  Entonces es una FeatureCollection de Polygon o MultiPolygon en longitud y latitud
  Y cada barrio aprobado aparece una vez, con "name" no vacío
  Y todos los vértices caen dentro de "bounds" y los anillos están cerrados
```
```
Escenario 7: el centro sigue siendo zona urbana y los barrios no se pisan
  Dado que areas.geojson reemplaza el círculo de 2,5 km que usa el motor si falta el archivo
  Cuando se prueban la Plaza Independencia y una grilla de puntos cada 100 m
  Entonces la plaza cae dentro de un barrio
  Y ningún punto cae en más de uno
```
```
Escenario 8: límite de barrio sin fuente oficial
  Dado un barrio cuyo contorno se dibujó de forma aproximada sobre calles de OpenStreetMap
  Cuando se revisa su ficha en areas.geojson
  Entonces tiene "approximate": true y "source" con el origen
  Y la persona responsable lo revisó antes del commit
  Y "About" dice que los contornos aproximados no son límites oficiales
```
```
Escenario 9: los barrios se ven
  Dado el mapa generado con areas.geojson
  Cuando se lee meta.json y se abre el mapa
  Entonces "hoods" tiene los mismos nombres que areas.geojson
  Y las etiquetas se leen con sus tildes, y ningún barrio sale con dos etiquetas
```

### Materiales
```
Escenario 10: reglas de materiales válidas
  Dado bake.json con "landmarks"
  Cuando se lee cada regla
  Entonces es [expresión, estilo, tinte], con un estilo de los que admite el motor y tinte 0, 3 o 9
  Y la expresión compila y está anclada con ^ y $
  Y encuentra el nombre exacto del edificio aprobado, pero no "Escuela" seguida de ese nombre
```
```
Escenario 11: el material llega al edificio correcto
  Dado el mapa generado
  Cuando se buscan las reglas en los nombres de los tiles de edificios
  Entonces cada regla encuentra el edificio aprobado y ningún otro con nombre distinto
  Y en el navegador ese edificio se ve con el material elegido
```
```
Escenario 12: edificio sin nombre o sin material confirmado
  Dado un edificio que no tiene nombre en los datos, o cuyo material no está confirmado con una foto o por la persona responsable
  Cuando se preparan las reglas
  Entonces no se agrega una regla para él
  Y queda anotado en ESTADO.md como pendiente
```

### Vistas, créditos y aeropuerto
```
Escenario 13: vistas guardadas válidas
  Dado city.json con la lista de lugares aprobada
  Cuando se leen "places"
  Entonces están todos los que se pudieron ubicar, sin nombres repetidos
  Y cada uno tiene x, z, dist, az y tilt numéricos
  Y su punto cae dentro de "bounds", con dist entre 220 y 130000 y tilt entre 12 y 89
```
```
Escenario 14: la vista muestra el lugar
  Dado el mapa generado y abierto en el navegador
  Cuando se elige un lugar en el panel "Places"
  Entonces el lugar queda en el centro de la imagen, sin otro edificio que lo tape
  Y la persona responsable lo reconoce
```
```
Escenario 15: un lugar no se puede ubicar
  Dado un lugar aprobado que no aparece en OpenStreetMap ni en otra fuente abierta, o que cae fuera de "bounds"
  Cuando se prepara su vista
  Entonces no se inventa la posición ni se toma de las imágenes de referencia
  Y se consulta a la persona responsable y queda anotado en ESTADO.md
```
```
Escenario 16: créditos completos
  Dado city.json con "by" y "text.credits"
  Cuando se leen los créditos
  Entonces "by" es "The Peach Studio" con el enlace https://the-peach-studio.com
  Y siguen enlazados OpenStreetMap (https://www.openstreetmap.org/copyright) y adsb.fi
  Y se nombran Overture, los datos de relieve, la fuente de árboles usada, adsb.lol y Open-Meteo
  Y "credit" no es false, así que se mantienen "Built on Living Boston" y "Part of Living World"
```
```
Escenario 17: altura del geoide con fuente
  Dado el aeropuerto SAVT en -43.2105, -65.2703
  Cuando se lee "airport.geoidM"
  Entonces es la ondulación EGM2008 (o EGM96) de ese punto, en metros enteros y con su signo
  Y no es 0, salvo que la fuente dé 0
  Y registry/map.json indica modelo, herramienta y fecha
```
```
Escenario 18: no se puede consultar el geoide
  Dado que la fuente del geoide no responde
  Cuando se prepara el tramo
  Entonces geoidM queda en 0 y el tramo en pausa, con el dominio anotado en ESTADO.md
  Y no se pone un valor de memoria
```

### Descripción y control general
```
Escenario 19: descripción propia
  Dado un texto en inglés aprobado por la persona responsable, con los tramos anteriores ya conformes
  Cuando se genera la web con CITY=trelew npm run build
  Entonces aparece en las etiquetas "description" y "og:description" de dist/index.html
  Y no es la genérica "A miniature Trelew that runs on the real city's data."
  Y no nombra otra ciudad del repositorio ni promete trenes, colectivos o ferris
```
```
Escenario 20: no se rompe nada ni se toca el motor
  Dado el diff de cada tramo
  Cuando se corren typecheck, tests y build con trelew, seattle y boston
  Entonces todos pasan
  Y solo cambian archivos de cities/trelew, specs y ESTADO.md
  Y no hay claves, datos personales, mapas generados, imágenes de referencia ni menciones privadas
```

Son de revisión manual los escenarios 1, 3, 12, 14, 15 y 18. Lo que necesita el mapa generado (2, 4, 9, 11 y 21) va en tests que se saltan si no hay mapa de Trelew, como hace el motor, o en una comprobación anotada en `ESTADO.md`.

### Notas para construir
- **Receta propia:** hace las descargas, completa los datos intermedios y termina en `world.sh`. Parte siempre de los originales descargados, para que repetir el bake no duplique. Usa las dependencias de `tools/bake/requirements.txt`, sin sumar otras.
- **Árboles estimados:** la superficie plantable es la del polígono sin los obstáculos del escenario 21. Los límites (10 y 100 por hectárea, 8 m) son una propuesta a criterio, no salen de un relevamiento. La altura es la mediana de los árboles de la fuente en ese polígono. La posición se calcula con una semilla fija.
- **Espacios verdes ralos:** por debajo de 10 árboles por hectárea no se agrega ningún estimado: quedan con lo que den los datos. Si la persona responsable sabe que un lugar es más ralo o más arbolado de lo que resulta, se anota como excepción en un archivo de `bake/`, por su nombre en OpenStreetMap y con el motivo; un ralo no recibe estimados y un arbolado los recibe aunque no llegue al mínimo, con la mediana de altura de toda la ciudad si no tiene árboles propios.
- **Etiquetas de OpenStreetMap:** las capas del motor juntan parques con predios recreativos (`park`) y bosques con huertos (`wood`) (`osm_extract.py`, 12-19). Para no plantar en canchas ni huertos, la receta lee la etiqueta original del extracto.
- **Relleno del motor:** además, el motor dibuja por su cuenta árboles dispersos en parques y bosques (`bake.py`, 575-609). No pasan por la receta, no se cuentan como estimados del escenario 21 y se informan aparte.
- **Coordenadas:** en `places`, `x` es metros al este y `z` metros al **sur** del centro. `ESTADO.md` anota `y` hacia el norte: la Plaza Independencia es `x` 45, `z` 347. `az` es el rumbo hacia el que mira la cámara.
- **Nombres de lugares:** se comprueba en OpenStreetMap la grafía y la ubicación de todos. En especial Capilla Moria (puede figurar como "Moriah"), Puente Hendre y Shopping Portal Trelew (puede figurar como "Portal Trelew"). Si difieren, la persona responsable elige cómo se muestran.
- **Barrios y alturas:** el motor trata cada barrio como zona urbana, y no se usa `dense` para limitarlo. Cambia el reparto de materiales, suma farolas estimadas y estima 9,8 m en lugar de 8 m para edificios de más de 260 m² sin altura ni tipo conocido. Fuera de los barrios, casi todas las casas chicas salen en "wood".
- **Techos:** con tinte 0, un edificio de menos de 500 m² en "wood", "brick" o "stone" puede salir con techo a dos aguas. Se mira en el navegador.
- **Test existente:** `trelew.test.ts`, escenario 8, solo admite `bake.json`, `city.json` y `tests`. Cada tramo suma lo que agrega (`bake.sh`, `bake`, `registry`, `areas.geojson`); el resto del control no se relaja.

### Materiales: qué se sabe hoy
Las imágenes de referencia son vistas desde arriba, casi sin fachadas. Permiten ver techos, no confirmar materiales de pared:

| Edificio | Qué se distingue | Falta |
|---|---|---|
| Museo Regional Pueblo de Luis | Techo rojizo junto a su etiqueta | Foto de fachada |
| Shopping Portal Trelew | Techos grandes, gris claro | Foto de fachada |
| Museo Paleontológico Egidio Feruglio | Techo claro, sin detalle | Foto de fachada |
| Teatro Español, Salón San David y Capilla Moria | No se identifican | Foto de fachada |

Las fotos se usan para elegir entre los estilos del motor y no se suben. El motor no permite elegir el color del techo ni tiene un estilo de revoque.

## 4. Requisitos de calidad
- **Accesibilidad:** WCAG AA en lo que se agrega: textos claros, enlaces con nombre propio y nombres de lugares que se entienden sin ver la imagen. Los componentes son del motor y no cambian.
- **Responsive:** panel "Places", etiquetas y "About" revisados en móvil, tablet y escritorio. La vista de apertura tiene versión para teléfono (`view.openPhone`).
- **Rendimiento:** se anota el peso de los tiles antes y después de sumar árboles y edificios, y se prueba en un equipo con tarjeta gráfica.
- **Diseño:** el del motor, según `CLAUDE.md`.
- **RGPD:** no se recogen ni guardan datos personales. Los lugares son públicos; no se agregan nombres de vecinos ni se señalan viviendas particulares.
- **Licencias:** cada fuente nueva se registra y tiene que admitir publicarse junto a datos ODbL. Lo estimado se dice que es estimado.
- **Entrega:** carpeta de ciudad en la aplicación web, por PR contra `main` de este fork.

## 5. Riesgo y ruta
- [ ] auth
- [ ] pagos
- [ ] dependencias nuevas o actualizadas
- [ ] migraciones de datos
- [ ] variables de entorno
- [ ] formularios con datos personales
- [x] cambios visibles en la home (la aplicación es una sola página)
- [ ] más de 10 archivos

**Ruta:** `PR`.

**Riesgos conocidos**
- **Cobertura:** no está comprobado que las fuentes de copas distingan los árboles de vereda, ni qué barrios y edificios tienen nombre en los datos. Cada tramo empieza por consultarlo.
- **Mapa:** no hay mapa generado ni descargas en la copia de trabajo actual; hay que repetir el bake. Si Geofabrik corta la conexión, hace falta otra vez un recorte de OpenStreetMap (ver `ESTADO.md`).
- **Red:** además de los dominios de la spec anterior, los de la fuente de árboles elegida y uno para el geoide, por ejemplo `geographiclib.sourceforge.io`.
- **Cambios del motor original:** la receta propia depende del formato de los datos intermedios. Si el original lo cambia, hay que ajustarla.
- **Aviones:** un `geoidM` con el signo invertido duplica el error. Se compara el método con los valores que ya trae el repo: -28 en Boston y -22 en Seattle.

## 6. Revisores necesarios
- **Código:** sí.
- **Seguridad:** sí: descargas externas en la receta propia, repositorio público, enlaces y licencias.
- **UX y UI:** sí en todos los tramos: cambia lo que se ve.

## 7. Prueba en navegador
`sí`. Capturas del mapa propio en `shots/` (no se suben). Si no hay navegador, queda anotada la revisión manual, y hace falta antes de dar la etapa por terminada.

## 8. Tramos

### Tramo 1: comparar y sumar árboles
- **Tipo:** `Nuevo`. **Rama:** `nuevo/arboles-trelew`.
- **Escenarios:** 1 a 3, 5, 20 y 21.
- **Commit:** `bake.sh`, `bake/`, `registry/map.json`, `text.more` en `city.json`, tests, esta spec y `ESTADO.md` con la lista de faltantes.
- Va primero porque es lo más incierto y define si la receta propia funciona.

### Tramo 2: edificios y superficies que falten
- **Tipo:** `Mejora`. **Rama:** `mejora/edificios-faltantes`.
- **Escenarios:** 3 a 5 y 20.
- **Commit:** `bake/`, `registry/map.json`, tests y `ESTADO.md`.
- Si la comparación no encuentra nada que se pueda sumar, el tramo se cierra sin código y lo pendiente queda en la lista para OpenStreetMap.

### Tramo 3: barrios con nombre
- **Tipo:** `Nuevo`. **Rama:** `nuevo/barrios-trelew`.
- **Escenarios:** 6 a 9 y 20.
- **Commit:** `areas.geojson`, `registry/map.json`, `text.more` en `city.json`, tests y `ESTADO.md`.

### Tramo 4: materiales de edificios conocidos
- **Tipo:** `Mejora`. **Rama:** `mejora/materiales-edificios`.
- **Escenarios:** 10 a 12 y 20.
- **Commit:** `bake.json`, tests y `ESTADO.md`.
- Necesita antes las fotos de fachada. Lo que no tenga foto queda pendiente y no frena los demás tramos.

### Tramo 5: vistas, créditos y aeropuerto
- **Tipo:** `Contenido`. **Rama:** `contenido/vistas-y-creditos`.
- **Escenarios:** 13 a 18 y 20.
- **Commit:** `city.json`, `registry/map.json`, tests y `ESTADO.md`.

### Tramo 6: descripción
- **Tipo:** `Contenido`. **Rama:** `contenido/descripcion-trelew`.
- **Escenarios:** 19 y 20.
- **Commit:** `description` en `city.json`, tests y `ESTADO.md`.
- Empieza cuando la persona responsable está conforme con los cinco anteriores. El texto se propone y se aprueba en ese momento; hasta entonces queda la descripción genérica.

## 9. Preguntas abiertas
1. **Receta propia.** Para sumar árboles y edificios hacen falta `cities/trelew/bake.sh` y código Python en `cities/trelew/bake/`. No toca el motor y es un camino previsto por el original, pero `CLAUDE.md` dice que no se agregan scripts propios. Propuesta: permitirlo solo dentro de `cities/trelew/`, porque el motivo de esa regla es no cambiar archivos del original.

**Ya decidido por la persona responsable (2026-12-22):** lugares, criterio de barrios, crédito, y descripción en inglés al final. Después de ver la Plaza Independencia, también más densidad donde la fuente detecta copas y árboles estimados en plazas y parques (escenarios 2 y 21).
