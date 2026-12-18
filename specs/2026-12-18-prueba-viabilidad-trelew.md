# Prueba de viabilidad: Trelew con el motor sin modificar

Estado: aprobada
Fecha: 2026-12-18

## 1. Objetivo
Saber, con un número y con el mapa a la vista, si los datos abiertos alcanzan para un mapa 3D de Trelew que valga la pena. Es para decidir si el proyecto sigue, antes de invertir en mejorarlo.

Está resuelto cuando sabemos cuántos edificios aparecen, los vimos en el navegador y queda escrita la decisión.

## 2. Alcance
**Incluye**
- Crear `cities/trelew/` (`city.json` y `bake.json`) con `npm run new-city`, siguiendo `docs/NEW_CITY.md`.
- Ajustar `city.json`: `seasons: "south"`, `units: "metric"`.
- Contar los edificios que aporta Overture: total, por fuente y cuántos traen altura.
- Generar el mapa en local y mirarlo.
- Anotar resultados y decisión en `ESTADO.md`.
- Subir también `CLAUDE.md`, esta spec y `ESTADO.md`.

**No incluye**
- Cambios en el motor (`server/`, `shared/`, `web/src/`, `tools/`), ni siquiera para corregir alturas o materiales.
- Acercarse al detalle de living.aprxi.com (Utrecht): es la meta futura, no la de esta prueba.
- Traducir la interfaz: queda en inglés.
- Transporte, barrios (`areas.geojson`), fuentes locales, imágenes propias ni edición de OpenStreetMap.
- Publicar la web o subir el mapa generado.

## 3. Escenarios

```
Escenario 1: la ciudad se crea completa
  Dado el repositorio sin la carpeta cities/trelew
  Cuando se ejecuta npm run new-city -- trelew "Trelew" -43.25 -65.31 8
  Entonces existen city.json y bake.json
  Y "tz" es una zona horaria de Argentina, no "UTC"
  Y "osm" apunta a un extracto real que cubre los límites, no a "REGION-latest"
  Y "airport" es el de Trelew y está dentro de los límites
```
```
Escenario 2: falla una consulta al crear la ciudad
  Dado que una fuente no responde
  Cuando new-city termina con un aviso "lookup failed"
  Entonces no se da por buena la carpeta
  Y se borra y se repite con red, o se completa a mano con un dato verificado
```
```
Escenario 3: la ciudad es válida y no rompe nada
  Dado city.json con seasons "south" y units "metric"
  Cuando se ejecutan npm run typecheck, CITY=trelew npm test y CITY=trelew npm run build
  Entonces los tres terminan sin errores
  Y el título de dist/index.html es "Living Trelew"
  Y CITY=boston npm test sigue pasando
```
```
Escenario 4: se cuentan los edificios antes de generar el mapa
  Dado el recorte de Overture para los límites de Trelew
  Cuando se consulta building.parquet
  Entonces se obtiene el total, el desglose por fuente ("ds") y cuántos tienen altura
  Y los números quedan en ESTADO.md junto a la versión de Overture usada
```
```
Escenario 5: casi no hay edificios
  Dado que el recorte trae 300 edificios o menos
  Cuando el script corta con "overture clip has only N buildings"
  Entonces se anota el número y la prueba termina como "no sigue"
  Y no se modifica el script para saltar ese control
```
```
Escenario 6: la red bloquea una fuente
  Dado que un dominio necesario está bloqueado
  Cuando falla la descarga
  Entonces se anota qué dominio falló
  Y la prueba queda en pausa, sin contarla como falta de edificios
```
```
Escenario 7: el mapa se genera y se ve
  Dado un conteo que no descarta el proyecto
  Cuando se ejecuta CITY=trelew npm run bake y después CITY=trelew npm run dev
  Entonces el bake termina con "trelew baked into" y sin líneas "ERR"
  Y meta.json tiene "city": "trelew" y al menos un tile de edificios
  Y en http://localhost:5173 se ven calles y edificios de Trelew
```
```
Escenario 8: no se sube nada indebido
  Dado el commit preparado
  Cuando se revisa la lista de archivos y el diff completo
  Entonces solo hay archivos de cities/trelew, specs, ESTADO.md y CLAUDE.md
  Y no hay claves, archivos .env, mapas generados ni menciones a otros proyectos
```

### Criterio para decidir
Se miran dos cosas: el total de edificios de Overture dentro de los límites, y cinco zonas en el mapa (centro, norte, sur, este y oeste). Una zona "está cubierta" si la mayoría de sus manzanas construidas tiene edificios.

| Resultado | Edificios | Zonas cubiertas |
|---|---|---|
| **Sigue** | 15.000 o más | al menos 4 de 5 |
| **Dudoso**: se decide mirando el mapa | entre 5.000 y 14.999, o 15.000 o más con menos de 4 zonas | cualquiera |
| **No sigue** con estos datos | menos de 5.000 | no hace falta generar el mapa |

Los umbrales son una propuesta a criterio, no salen de un censo de edificios (ver pregunta 1). Como referencia, OpenStreetMap solo tiene 1.247.

La decisión es sobre cobertura. Las alturas y los materiales se anotan, pero no descartan el proyecto.

## 4. Requisitos de calidad
- **Accesibilidad, responsive y diseño:** los del motor, sin cambios. No se auditan en esta prueba.
- **RGPD:** no se recogen ni guardan datos personales.
- **Licencias:** siguen visibles los créditos de OpenStreetMap, Overture y Living Boston. Lo estimado se llama estimado.
- **Entrega:** carpeta de ciudad en la aplicación web, por PR contra `main` de este fork.
- **Repositorio público:** `CITY=trelew` va delante de cada comando; no hace falta crear `.env` ni usar claves.

## 5. Riesgo y ruta
- [ ] auth
- [ ] pagos
- [ ] dependencias nuevas o actualizadas
- [ ] migraciones de datos
- [ ] variables de entorno
- [ ] formularios con datos personales
- [ ] cambios visibles en la home
- [ ] más de 10 archivos

**Ruta:** `PR`, porque el camino rápido está apagado.

**Riesgos conocidos**
- **Cobertura:** no está comprobado cuántos edificios tiene Overture en Trelew. Por eso se cuenta primero.
- **Red:** hacen falta estos dominios. En una sesión con red limitada pueden estar bloqueados.
  - Crear la ciudad: `davidmegginson.github.io`, `api.open-meteo.com`, `download.geofabrik.de`.
  - Edificios y relieve: `overturemaps-us-west-2.s3.amazonaws.com`, `overturemaps-us-west-2.s3.us-west-2.amazonaws.com` (host regional, hizo falta para el conteo), `s3.amazonaws.com`.
  - Herramientas de Python: `pypi.org`, `files.pythonhosted.org`, `extensions.duckdb.org`, y GitHub si `uv` tiene que bajar Python 3.12.
- **Alturas exageradas:** si no hay dato, el motor estima unos 7 a 9 m para una casa de entre 45 y 240 m², alto para casas de una planta. También puede dibujar techos a dos aguas y paredes de madera. Es esperable y se corrige en una etapa posterior.
- **Test del mapa:** tras el bake se activa un test que espera edificios repartidos por casi todo el kilómetro central. Si falla por falta de datos, se anota como resultado; no se cambia el test.
- **Reintentos:** si el recorte de Overture falla a medias, hay que borrar `.geo/trelew/overture/` antes de repetir, porque el bake reutiliza lo que encuentra.

## 6. Revisores necesarios
- **Código:** sí.
- **Seguridad:** sí, acotada al diff: repositorio público, sin claves ni menciones privadas.
- **UX y UI:** no; la interfaz no cambia.

## 7. Prueba en navegador
`sí`, en el tramo 2: capturas de las cinco zonas, guardadas en `shots/` (no se suben). Si no hay navegador, queda anotada la revisión manual. Sin esa revisión no se puede decidir "sigue".

## 8. Tramos

### Tramo 1: crear la ciudad y contar edificios
- **Tipo:** `Nuevo`. **Rama:** `nuevo/ciudad-trelew`.
- **Escenarios:** 1 a 6 y 8.
- **Commit:** `cities/trelew/`, `CLAUDE.md`, esta spec y `ESTADO.md` con el conteo.
- El conteo usa el script del motor sin tocarlo y no descarga el extracto de OpenStreetMap:
  ```sh
  mkdir -p .geo/trelew/overture
  CITY=trelew uv run --python 3.12 --with-requirements tools/bake/requirements.txt \
    tools/bake/fetch_overture.py .geo/trelew/overture
  ```
  Después se consulta `building.parquet` (columnas `ds` y `height`) con DuckDB, sin subir scripts nuevos.
- Si el resultado es "no sigue", la prueba termina aquí.

### Tramo 2: generar el mapa, verlo y decidir
- **Tipo:** `Interno`. **Rama:** `interno/resultado-viabilidad`.
- **Escenarios:** 3 (se repiten los tests, ya con mapa), 6, 7 y 8.
- **Commit:** `ESTADO.md` con las zonas cubiertas, lo observado en alturas y materiales, y la decisión de la persona responsable.

## 9. Preguntas abiertas
Ninguna. La persona responsable aprobó las tres propuestas el 2026-12-18:
1. **Umbrales.** Propuesta: sigue con 15.000 edificios o más y 4 de 5 zonas cubiertas; no sigue con menos de 5.000; en el medio decides mirando el mapa.
2. **Zona.** Propuesta: 8 km hacia cada lado del centro, para cubrir Trelew y su aeropuerto sin sumar Rawson ni Gaiman, que inflarían el conteo. Los límites se confirman al crear la ciudad.
3. **Dónde se ejecuta si la red de la sesión está bloqueada.** Propuesta: habilitar los dominios de la sección 5 en la red de la sesión. Si no se puede, correrlo en una computadora del equipo (en Windows, dentro de WSL).
