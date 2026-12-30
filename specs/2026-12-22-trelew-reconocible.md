# Etapa 1: que se reconozca Trelew

Estado: aprobada
Fecha: 2026-12-22, ajustada el 2026-12-23, el 2026-12-25, el 2026-12-26, el 2026-12-27, el 2026-12-28 y el 2026-12-29

**Ajuste del tramo 20 (2026-12-29), aprobado por la persona responsable ese día**
- Calles, rutas, veredas y senderos sin cortes en toda la ciudad, con la receta propia y sin tocar el motor.
- Orden: 20 y después 14. El 18 sigue esperando fotos.
- La medición de la ciudad está hecha: la causa supuesta es real, pero no la principal. El arreglo elegido suma cerca de un 18 % de peso, según una simulación, con un tope del 25 %.
- Los autos con volumen salen de esta etapa, para no tocar el motor. Quedan en "Pendientes" de `ESTADO.md`; los planos siguen como hoy.
- Todo está en "Calles sin cortes (tramo 20)", los escenarios 51 a 55, el tramo 20 y la sección 9. Cambian, solo para incluirlo, "No incluye" y el escenario 32. Los tramos cerrados no cambian.

**Ajuste del tramo 19 (2026-12-28), aprobado por la persona responsable ese día, con las cinco propuestas de la sección 9**
- Suma la escultura de dinosaurio de la orilla de la laguna Chiquichano, un Carnotaurus sastrei, como figura simplificada de diseño propio sobre una base de piedra.
- Tramo nuevo, el 19, que va antes del 13. Pide una línea más en `buildings.ts` para el color óxido.
- Todo lo nuevo está en: "La escultura de dinosaurio (tramo 19)", los escenarios 46 a 50, el tramo 19, una línea en el tramo 13 y las preguntas de la sección 9. No cambia nada aprobado.

**Tercer ajuste del tramo 17 (2026-12-28), aprobado por la persona responsable al ver las primeras capturas**
- Techo casi negro para el cuerpo curvo y el disco hundido del cilindro rosa. Se mide primero y sigue el tope: 5 líneas en total en `buildings.ts` (hoy 1), sin otro archivo del motor. Si no entra, el Builder para y avisa. Las vías están en "Notas para construir los tramos 12, 16 y 17".
- Piedra de la base del cilindro rosa y del muro sur: tono más cálido y marrón, con lo que el motor ya tiene.
- Anillo: que se lea crema también en sombra, con los colores que ya hay. Si no alcanza, se deja y se dice.
- Curva del cuerpo: se acepta como está. Se aparta unos 6 m de la cuerda, no 4.
- Rosa final aprobado: `vec3(1.6,.39,.42)`.
- Cambian los escenarios 43 y 44, las tablas del edificio, las reglas de color, las notas y el tramo 17. No cambian los archivos (9), la rama ni los revisores. La persona responsable vuelve a ver el diff del motor antes del commit.

**Segundo ajuste del tramo 17 (2026-12-28), aprobado por la persona responsable al ver el diff del motor, los tonos y el plano del contorno**
- Motor: aprobada la línea agregada en `buildings.ts`. Azul y verde quedan como están.
- Rosa (tinte 13): más claro y hacia el coral, parecido a las fotos. Cambia solo su valor, en la misma línea. El tono final se confirma en las capturas, y la persona responsable vuelve a ver el diff antes del commit.
- Cuerpo curvo: empieza unos 20 m más al norte y corre pegado al lado este del bloque azul, sin meterse en él. A ojo, sin calcar.
- Se quita la detección de 27 m² entre el bloque azul y el tramo verde (`428a8d52…`): no hay nada construido ahí.
- Cambian los escenarios 22, 41, 43 y 44, el contorno del edificio y el tramo 17, que pasa de 8 a 9 archivos por `exceptions.json`.

**Ajuste del tramo 17 (2026-12-28), aprobado por la persona responsable ese día**
- El anillo bajo color crema del Centro de Encuentro, que quedaba fuera, pasa a hacerse. Posición, medidas y forma son estimadas a ojo respecto del cuerpo curvo.
- Usa los colores que el motor ya tiene: los tres tonos nuevos y el tope de 5 líneas no cambian. Tampoco los archivos, la rama ni los revisores.
- Cambian los escenarios 43 y 45, las tablas del edificio, las notas y el tramo 17.

**Ajuste de los tramos 12, 16, 17 y 18 (2026-12-27), aprobado por la persona responsable ese día**
- Al aprobarlo sumó un dato: las gradas son blancas con detalles rojos, en los dos estadios.
- Cuatro lugares más con forma propia, uno por sesión: los estadios de Huracán y de Racing (tramo 12), el Centro Astronómico (16) y el Centro de Encuentro Trelew Laguna (17).
- El tramo 12 anterior, "materiales de otros edificios conocidos", pasa a ser el 18 y espera fotos de fachada. Los demás no se renumeran.
- Orden: 12, 16, 17, 13 y 14. El 18, cuando haya fotos.
- El tramo 17 suma al motor tres colores de pared (rosa, azul y verde), con la misma regla que los techos del tramo 6.
- La detección a quitar junto a Racing ya se quitó en el tramo 2: no hay nada más que quitar (ver "Ubicación de los cuatro lugares nuevos").
- Nuevos: escenarios 40 a 45. Cambian el 20 y el 32, solo para incluir estos tramos. Los tramos 1 a 11 y 15, ya mergeados, no cambian.
- Lo decidido, y lo que falta confirmar en las capturas, está al principio de la sección 9.

**Ajuste del tramo 11 (2026-12-27), aprobado por la persona responsable ese día, al ver el plano de los contornos**
- La lista pasa de 12 a 36 barrios, con límites de OpenStreetMap. Otros cuatro quedan dentro de ellos y cinco, alejados, se dejan fuera para ahorrar peso.
- Seis barrios se arman uniendo o cortando relaciones de OpenStreetMap, por conocimiento local de la persona responsable.
- El plano que ella aportó no se copia ni se calca. Ver "Barrios: lista, límites y zona urbana".
- La zona urbana crece: de 37.625 edificios a 47.570.
- Cambian los escenarios 6 a 9 y el tramo 11. El resto de la spec sigue aprobado.

**Aprobación:** toda la spec, con los cuatro ajustes del 2026-12-23. Los del 2026-12-25 y el 2026-12-26 los decidió la persona responsable sobre las capturas. Los tramos 1 a 8 están mergeados.

**Segundo ajuste del tramo 9 (2026-12-26), aprobado por la persona responsable al ver la segunda tanda de capturas**
- Museo Regional: aprobado tal como está.
- Árboles del predio: primero uno delante de cada edificio, después el resto, y ninguno donde la receta quita después.
- Césped estimado en el suelo del predio, solo si entra sin tocar el motor y en los mismos 10 archivos.
- Dirección de Turismo: frente a Mitre y techo a cuatro aguas con hastial chico, confirmados. Las alturas siguen estimadas.
- Una puerta simple color madera en Artes Visuales y otra en Turismo, y el piso que falta en la galería de Turismo.
- Cambian los escenarios 21, 26, 28, 38 y 39.

**Ajuste del tramo 9 (2026-12-25), pedido por la persona responsable al ver las capturas**
- Aprobado: ventanas propias en los dos museos, puerta en el pórtico del Regional, los dos frentes (pasan a conocimiento local) y el segundo hastial de Artes Visuales, estimado.
- Se suma un edificio con forma propia: la Dirección de Turismo, en el estilo de Artes Visuales y mucho más chica.
- Se suman árboles estimados en el predio que comparten esos dos edificios. Es la única excepción a "solo en plazas y parques".
- Todo entra en el tramo 9, que queda en 10 archivos. Lo deducido se confirma en las capturas (sección 9).
- Nuevos: escenarios 38 y 39. Cambian el 2, el 21, el 26 y el 28.

**Ajuste de la catedral (2026-12-23), aprobado**
- Un edificio más con forma propia: la catedral María Auxiliadora. Lo pidió la persona responsable; cómo hacerlo es una propuesta (preguntas A a D).
- Va en el **tramo 15**, que se hace **después del 9 y antes del 10**. Lleva el número siguiente al último para no renumerar los demás ni sus referencias.
- Nuevo: escenario 37. Cambian el 11, el 26, el 28 y el 32, solo para incluirla.
- También aprobado: el tamaño estimado de la glorieta (pregunta E).
- Corrección del 2026-12-24, sin cambio de alcance: la posición de la glorieta se calcula con datos de OpenStreetMap. Cambian su fila en las ubicaciones, el escenario 26, el tramo 8 y la sección 9.
- Segunda corrección del 2026-12-24, aprobada y sin cambio de alcance: la glorieta sí tiene contorno en OpenStreetMap (way 823661320). Va igual en el centro de los senderos; de ese contorno se usan el nombre y la superficie. Cambian "Uso de las imágenes de referencia", las filas de la glorieta, los escenarios 26 y 28, el tramo 8 y la sección 9.

**Ubicaciones decididas por la persona responsable (2026-12-23):** Banco de la Nación, los dos museos y la glorieta. Ver "Ubicación de los edificios de los tramos 7 a 9".

**Ajuste del tramo 5 (2026-12-23), aprobado**
- Los tres arcos de la Municipalidad llevan un marco simple color madera. Los vidrios en abanico y el resto de la carpintería siguen fuera.
- La ochava de la Municipalidad es estimada, porque OpenStreetMap dibuja la esquina recta: es otra excepción al contorno. Cambia el escenario 28.
- Decisiones sobre tono, ventanas y noche: sección 9.

**Ajuste del tramo 4 (2026-12-23), aprobado**
- El frente del Salón San David pasa de 15 a unos 19,2 m: llega a la línea de fachada sobre Belgrano, y el cuerpo de atrás se une al frente.
- La torre de la esquina es más profunda que ancha, con techo alargado.
- La detección de 17 m² de la esquina se quita: la persona responsable confirmó que no existe como edificio aparte.
- Nuevo: escenario 36. Cambian el 22, el 28 y el 33, y el tramo 4 pasa a 10 archivos.
- Preguntas: sección 9.

**Ajuste del 2026-12-23, aprobado**
- Tres edificios más con forma propia: Salón San David, Capilla Tabernacl y Municipalidad de Trelew (tramos 4 y 5). En total son siete.
- El terreno no puede tapar las tres canchas ni cortar sus líneas (escenarios 34 y 35, tramo 3).
- Los tramos pasan de 12 a 14: los que eran 4 a 12 son ahora 6 a 14.
- El tramo 3 suma los arreglos chicos que quedaron en "Pendientes" de `ESTADO.md`.
- Nuevos: escenarios 33 a 35. Cambian el 12, el 20, el 26, el 27, el 28, el 31 y el 32.
- Preguntas respondidas: sección 9.

**Qué había cambiado en el ajuste del 2026-12-22, ya aprobado** (con la numeración de tramos actual)
- Cuatro edificios tienen forma propia: Banco de la Nación, glorieta de la Plaza Independencia, Museo Municipal de Artes Visuales y Museo Regional Pueblo de Luis. Antes solo se cambiaba el material.
- Se corrige lo que sobra, no solo lo que falta: edificios sobre canchas y el aspecto del cementerio.
- Tres canchas de fútbol llevan líneas y arcos.
- Hay techos rojos y turquesas, con un cambio mínimo en el motor. La persona responsable lo aceptó con una condición: si resulta más que unas pocas líneas, se para y decide (tramo 6).
- La receta propia puede sumar pasos después de `world.sh` (escenario 5).
- Los tramos 2 a 10 entregan capturas para aprobar antes del commit.
- El tramo 2 ya no se cierra sin código. Su resultado (no hay edificios para sumar) sigue siendo válido.
- Nuevos: escenarios 22 a 32. Cambian el 5, el 11, el 12 y el 20.

## 1. Objetivo
Que alguien que conoce Trelew abra el mapa y la reconozca: que encuentre sus lugares, lea los nombres de sus barrios, distinga por su forma los edificios más conocidos y no note grandes faltantes ni edificios donde no los hay.

Está resuelto cuando, con el mapa generado de nuevo, la persona responsable recorre las vistas guardadas, reconoce cada lugar sin leer su nombre y da por buena la comparación con las imágenes de referencia.

## 2. Alcance
**Incluye**, con archivos de `cities/trelew/` y un cambio mínimo en `web/src/engine/buildings.ts` (tramo 6):

| Qué | Dónde |
|---|---|
| Comparar el mapa con imágenes de referencia y listar faltantes | `ESTADO.md` |
| Sumar árboles, y edificios o superficies que falten, desde fuentes abiertas | `bake.sh` y `bake/` (nuevos) |
| Completar plazas y parques arbolados, y el predio de Artes Visuales y Turismo, con árboles estimados, rotulados como tales | `bake/` |
| Césped estimado en el suelo de ese predio, si entra (ver "Césped del predio") | `bake.sh` y `bake/` |
| Barrios con nombre y contorno | `areas.geojson` (nuevo) |
| Quitar edificios falsos sobre canchas y arreglar el cementerio | `bake/` |
| Líneas y arcos de tres canchas de fútbol, sin terreno que las tape | `bake/` |
| Forma propia de nueve edificios: Salón San David, Capilla Tabernacl, Municipalidad, Banco de la Nación, glorieta, dos museos, Dirección de Turismo y catedral | `bake/` |
| Techos rojos y turquesas | `web/src/engine/buildings.ts` y `bake/` |
| Forma propia de cuatro lugares más: gradas de Huracán y de Racing, Centro Astronómico y Centro de Encuentro | `bake/` |
| Paredes rosa, azul y verde, y techo casi negro (tramo 17) | `web/src/engine/buildings.ts` y `bake/` |
| Materiales de otros edificios conocidos (tramo 18) | `bake.json`: `landmarks` |
| Vistas guardadas de lugares y vista de apertura | `city.json`: `places`, `view` |
| Quién lo hace, créditos y aclaraciones sobre lo estimado | `city.json`: `by`, `text.credits`, `text.more` |
| Altura del geoide en el aeropuerto | `city.json`: `airport.geoidM` |
| Descripción propia, en inglés, al final | `city.json`: `description` |
| Registro de cada fuente con su licencia | `registry/map.json` (nuevo) |
| Tests | `tests/reconocible.test.ts` (nuevo) y el ajuste de `tests/trelew.test.ts` |

También cambian esta spec y `ESTADO.md`.

**Lugares aprobados:** Plaza Independencia, Museo Paleontológico Egidio Feruglio, Museo Regional Pueblo de Luis, Teatro Español, Salón San David, Laguna Chiquichano, Aeropuerto, Capilla Moria, Puente Hendre, Shopping Portal Trelew y toda la ciudad. La vista de apertura apunta a la Plaza Independencia.

**Barrios:** los 36 de "Barrios: lista, límites y zona urbana".

**Crédito:** The Peach Studio, https://the-peach-studio.com. Se mantienen los de Living Boston, Living World y las fuentes.

**No incluye**
- Cambios en `server/`, `shared/`, `web/src/`, `tools/` ni en otras ciudades. Las únicas excepciones son las de los tramos 6, 17 y 19.
- Autos con volumen: hacen falta cambios en el motor (decidido el 2026-12-29).
- En los cuatro lugares nuevos: tribunas interiores, asientos, vestuarios, torres de luz, cercos, autos, antenas, juegos, senderos y carteles. En el Centro de Encuentro, tampoco los galpones del este ni la explanada del norte.
- Mandar el cambio del motor al proyecto original: si conviene, se decide aparte.
- Líneas y arcos en las demás canchas de la ciudad.
- Las construcciones que comparten contorno con la catedral, alrededor del patio: conservan su aspecto actual.
- Réplicas exactas: los edificios con forma propia son modelos simplificados, con medidas estimadas. No llevan carteles, escudos, molduras ni herrajes calados.
- Cambiar la torre de 11 pisos vecina al Salón San David (way 841980685). En los datos se llama "San David", pero no es el salón.
- Corregir el terreno fuera de las tres canchas, o el modo en que el motor apoya las demás superficies. Excepción: el pavimento, en el tramo 20.
- Copiar el contorno de una cancha de una captura, o dibujar canchas que no salgan de OpenStreetMap ni de una detección abierta confirmada (escenario 24).
- Quitar edificios por regla automática, o revisar los 43 grandes sin confirmar.
- El color casa por casa: el techo turquesa se aplica a un sector entero.
- Reproducir cada árbol o edificio real: se completa hasta donde lleguen las fuentes abiertas. La única excepción son los árboles estimados (escenarios 21 y 38), que no pretenden estar en su lugar real.
- Árboles estimados en veredas, patios, baldíos, canchas o cualquier lugar fuera de esos polígonos. **Excepción única, por conocimiento local:** el predio de Artes Visuales y la Dirección de Turismo (escenario 38). No habilita otros predios: cada uno necesitaría su propio ajuste de la spec.
- Césped estimado fuera de ese predio, y canteros, senderos o cercos dentro de él.
- Cambios en el Museo Regional, ya aprobado.
- Corregir la altura o la forma de edificios sin forma propia. `landmarks` solo cambia el material.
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

**Fotos de fachada.** No se conoce su autor ni su licencia: tampoco se suben, se enlazan ni se usan como textura. Sirven para describir con palabras y números redondos la forma, la altura y el color:
- El contorno en planta sale siempre de OpenStreetMap, con cuatro excepciones estimadas; las dos últimas son del cuarto ajuste (la separación de la catedral, preguntas A y B, y la planta de la glorieta, pregunta E):
  - El frente del Salón San David y su unión con el cuerpo de atrás, que OpenStreetMap no tiene: se estima a partir de dos detecciones abiertas y de la fachada del way 1553208790 (ver "Ubicación de los tres edificios nuevos"). Las imágenes solo indican que el salón llega a la esquina y que no hay hueco; ninguna medida sale de ellas.
  - La ochava de la Municipalidad: OpenStreetMap dibuja la esquina recta y el modelo la corta. Su ancho es estimado.
  - La glorieta: OpenStreetMap tiene su contorno (way 823661320), pero corrido del centro de los senderos. El modelo va en ese centro, con planta octogonal estimada; del contorno se usan el nombre y la superficie, como referencia del tamaño.
- Alturas, posición de la torre, cantidad de columnas y colores se anotan en un archivo de `bake/`, cada uno con su origen (`photo` o `local knowledge`) y `"estimated": true`. No se llaman medidas.
- La persona responsable confirma esos valores antes del commit.
- **Dirección de Turismo:** no hay foto de fachada. De la vista satelital se toma solo qué tipo de techo parece tener (rojo, a cuatro aguas). El frente a Mitre y el tipo de techo los confirmó la persona responsable (conocimiento local). Alturas, medidas, puerta y ventanas son estimadas. Todo lleva origen `local knowledge`; del dato salen solo el contorno y el nombre.
- **Césped del predio:** la foto del museo solo indica que al frente hay césped. Su límite no sale de ella.

### Barrios: lista, límites y zona urbana
Ajuste del 2026-12-27, aprobado.

**De dónde salen los límites.** La persona responsable aportó un plano de barrios de origen y licencia desconocidos. Vale la regla de la sección anterior, sin excepción:
1. Todo trazo sale de OpenStreetMap: relaciones de límite enteras, unidas o cortadas por una calle que también está en OpenStreetMap.
2. Del plano no se toma ninguna coordenada. No se guarda en el repositorio ni se usa como fuente.
3. Qué relaciones se unen y por dónde se cortan es conocimiento local de la persona responsable, y así se registra.

**Barrios armados con varias relaciones (6)**

| Barrio | Contorno, solo con datos de OpenStreetMap |
|---|---|
| Centro (en OpenStreetMap, "Presidente Dr. Raúl Ricardo Alfonsín") | 4675878 menos la cuña al sur de Soberanía Nacional |
| San David | Los Olmos (4673983) más esa cuña |
| Sarmiento | 4673996 más la parte de 4673995 al norte de Centenario |
| Santa Mónica | la parte de 4673995 al sur de Centenario, más San José (4675879) y Los Sauces (4673947) |
| Juan Manuel de Rosas | 4673946 más el San David de OpenStreetMap (4673949) |
| Villa Italia | 4673951 más 12 de Octubre (4673943) |

- **Absorbidos:** Los Olmos, San José, Los Sauces y 12 de Octubre no tienen contorno, etiqueta ni lugar en la lista.
- **Calles de corte, de OpenStreetMap y aprobadas:** Soberanía Nacional sigue la línea sur del Centro hasta la esquina con Padre Juan Muzzio; la cuña que pasa a San David mide 9,9 ha. Centenario cruza Santa Mónica de lado a lado; pasan 24,2 ha a Sarmiento.

**Barrios con su relación entera (30)**

| Zona | Barrio y relación |
|---|---|
| Con contorno ya construido | Alberdi 4675877, Democracia 4673975, Don Bosco 4673976, La Laguna 4673980, Oeste 4673987, Padre Juan Muzzio 4673988, Perón 4673991, Progreso 4673993, Unión 4673981 |
| Norte y oeste | Amaya 4673972, Constitución 4673973, Corradi 4673974, INTA 4673978, Juan Moreira 4673979, Los Aromos 4673982, Malvinas Argentinas 4673984, Menfa 4673985, Norte 4673986, Primera Junta 4673992, San Martín 4673994, Tiro Federal 4673997 |
| Este | Guayra 4673977, Planta de Gas 4673990, Santa Catalina 4673950, 22 de Agosto 5385512 (el mismo polígono está también como 361795309: se usa uno) |
| Sur | Arturo Illia 4673944, Balcones del Valle 6386704, Belgrano 4673911, Etchepare 4673945, San Benito 4673948 |

**Fuera de la lista, para ahorrar peso:** Las Margaritas, Los Paraísos, Los Mimbres, Los Pinos y Los Teros. Conservan la etiqueta que les da el motor, si la tienen, sin contorno.

**Fuera de la lista, por los bordes:** Bryn Gwyn (18912094), Treorki (18912099) y Área Geográfica 32 (17745308), porque se salen de los bordes del mapa.

**Zona urbana.** El motor solo trata como ciudad lo que cae dentro de un contorno (`bake.py`, 367-379, 413 y 475-482). Afuera no pone farolas estimadas, casi todas las casas chicas salen en "wood" y algunos edificios grandes sin altura miden 8 m en lugar de 9,8 m.

| Contornos | Superficie | Edificios en zona urbana |
|---|---|---|
| Antes del tramo: círculo de 2,5 km | 1.960 ha | 37.625 |
| Los 12 construidos | 681 ha | 20.249 |
| **Los 36 de esta lista** | **2.129 ha** | **47.570** |

- Está medido con los contornos finales, ya unidos y cortados.
- 382 edificios que estaban en el círculo quedan fuera de los contornos y pierden ese aspecto.
- Los que se suman ganan farolas y cambian de materiales: se miran en las capturas.

### Qué admite el motor para dar forma a un edificio
Leído en `tools/bake/bake.py`, `tools/bake/codec.py` y `web/src/engine/buildings.ts`.

| Rasgo | Con los datos de entrada (sin tocar el motor) | Con un paso propio después de `world.sh` (sin tocar el motor) | Tocando el motor |
|---|---|---|---|
| Altura por edificio | sí: columna `height` | sí | no hace falta |
| Partes y torres | sí, como bloques apoyados en el suelo; se ignoran `min_height`, `has_parts` y la capa `part` | sí, a cualquier altura | no hace falta |
| Forma del techo | no se elige: se ignoran `roof_shape` y `roof_height`. El motor pone dos aguas según tamaño, material y un valor al azar | sí: faldones, frontones, aguja | no hace falta |
| Aleros, galerías y columnas con aire debajo | no | sí | no hace falta |
| Color de pared | blanco (tinte 9) o la gama del estilo | igual, eligiendo cara por cara | solo para otros colores |
| **Techo rojo o turquesa** | **no**: los techos del motor son grises, blancos o pardos | **no** | **sí** |
| Ventanas | rectangulares y repetidas por el motor | además, piezas oscuras con forma simple | no hace falta |

El paso propio lee los tiles que dejó `world.sh`, reemplaza el volumen de esos edificios y los vuelve a escribir con las funciones de `tools/bake/codec.py`, sin modificarlo.

**Decidido:** paso propio para las formas y cambio mínimo en el motor para el color. La persona responsable aceptó ese cambio con la condición de que sea realmente mínimo, porque le preocupa que complique sumar la ciudad a Living World.

**Reglas del cambio en el motor**
- Suma tres tintes de techo opcionales (rojo, borravino y turquesa) en `web/src/engine/buildings.ts`. Una ciudad que no los usa se ve igual: en Boston y Seattle no cambia nada.
- No nombra ningún lugar, como pide `CONTRIBUTING.md`: son colores que cualquier ciudad puede usar.
- **Límite:** un solo archivo y 5 líneas de código agregadas o cambiadas como máximo. Antes de darlo por hecho se le muestra el diff a la persona responsable. Si pasa el límite, se para y ella decide.
- Si no se hace, los edificios conservan su forma con techos grises o pardos, y el tramo 10 se quita. El Salón San David, la Capilla Tabernacl y la Municipalidad no dependen de este cambio: sus techos son grises o claros.
- **Living World:** `CONTRIBUTING.md` dice que las ciudades viven en sus propios forks y se listan allí. Según lo consultado, su página no pide un motor sin modificar; sí pide sitio público, atribución de los datos y que lo simulado se etiquete como tal. La aceptación la deciden ellos: no se puede asegurar.

### Qué se verá de cada edificio
Las alturas son estimaciones a ojo sobre las fotos. La persona responsable aceptó como punto de partida las del Banco, la glorieta y los dos museos; las de los tres primeros ya se aprobaron con sus capturas. Las de la catedral también son un punto de partida aceptado (pregunta B). Todas se confirman sobre las capturas de cada tramo.

| Edificio | Se verá | Aproximado | No se verá |
|---|---|---|---|
| **Salón San David** | Paredes de ladrillo rojizo; frente sobre San Martín, hasta la esquina con Belgrano, con una torre en cada extremo; torre de la esquina más profunda sobre Belgrano que ancha sobre San Martín; techos grises a cuatro aguas, alargados y con cumbrera paralela a Belgrano; cuerpo central con remate escalonado y un tramo de hastial inclinado a cada lado; ventanal central en arco; cuerpo más bajo detrás, sobre Belgrano, unido al frente | Contorno estimado: frente de 19,2 x 8,7 m; torres de 5 m de ancho y todo el fondo del frente, 8,7 m; la torre del otro extremo se supone igual a la de la esquina. Muros de las torres 9 m, puntas 11,5 m, remate central 10,5 m, cuerpo de atrás 7 m, a dos aguas y con faldón en el extremo sur; el color sale de la gama ladrillo del motor, no del tono exacto; ventanal y ventanas en arco simple; un mástil en cada torre | Cornisas dentadas, arcos ciegos en relieve, zócalo, rejas, carteles, banderas |
| **Capilla Tabernacl** | Nave única de ladrillo rojizo; techo gris a dos aguas; hastial al frente, sobre Belgrano, con borde blanco; puerta central y una ventana a cada lado, terminadas en punta y con marco claro | Alero 4 m, cumbrera 7,5 m; tono del ladrillo; la mitad izquierda se supone igual a la derecha; laterales con ventanas simples | Hiladas del ladrillo, placa, verja y pilares, árbol, revoque de los edificios vecinos |
| **Municipalidad de Trelew** | Una planta alta de color crema, con techo plano; galería al frente con cuatro columnas claras; tres aberturas grandes en arco, con un marco simple color madera; escalinata central; balcón curvo saliente y parapeto claro | Piso 1 m, cornisa 6,5 m, parapeto 8 m, mástil 11 m; aberturas como piezas oscuras; escalera de pocos escalones; frente sobre la ochava (pregunta 3), que es estimada; parapeto liso | Vidrios en abanico y el resto de la carpintería, juntas del revoque, calados del parapeto, rejas, canteros, escudos, banderas, farol |
| **Banco de la Nación** | Paredes blancas; techo rojo de varias aguas; frontones triangulares en la esquina y los costados; entrada en la ochava con dos columnas; torre blanca con balcón, campanario más angosto y techitos rojos | Alero 8 m, cumbrera 12 m, torre 24 m; posición de la torre; reloj como disco claro con borde oscuro, sin agujas; ventanas altas en arco simple | Molduras, capiteles, números del reloj, campanas, zócalo celeste, baranda calada |
| **Glorieta** | Plataforma baja; postes claros con aire entre ellos; techo rojo ancho; cuerpo superior claro y aguja roja con mástil | Planta octogonal; plataforma 1 m, alero 5 m, aguja 10 m, mástil 12 m; baranda y escalera simples, con la escalera hacia el lado de Rivadavia (conocimiento local; el ángulo exacto es estimado); un frontón | Encaje de madera, cruces de la baranda, calados y ventanitas de la aguja, cartel, pintadas |
| **Museo Municipal de Artes Visuales** | Paredes crema; techo borravino a dos aguas con hastial al frente; galería con techo bajo y postes blancos; ventanas propias, simples y rectangulares, bajo la galería; una puerta simple color madera al centro del cuerpo principal, el del hastial de 7 m, bajo la galería | Galería 3 m, cumbrera 7 m; segundo hastial 6 m; baranda simple, abierta frente a la puerta; puerta de 1,2 x 2,1 m; cantidad y medida de las ventanas; en las demás paredes, ventanas iguales y espaciadas | Puntillas del alero, postigos, listones, faroles |
| **Dirección de Turismo** | Como Artes Visuales, mucho más chica: paredes crema; techo borravino a cuatro aguas con un hastial chico al frente, hacia Mitre, de borde blanco; galería baja con postes blancos y piso en todo su largo; ventanas rectangulares; una puerta simple color madera al centro, bajo la galería | Medidas, salvo el contorno (16,4 x 15,9 m): alero 3 m, cumbrera 5,5 m, hastial 5 m de alto y 6 m de ancho, galería de 1,6 m de fondo y 2,7 m de alto, dentro del contorno; puerta de 1,1 x 2,1 m; baranda abierta frente a la puerta | Lo mismo que en Artes Visuales, y carteles |
| **Museo Regional** | Paredes blancas; techo borravino largo; dos hastiales y el pórtico central con frontón; dos chimeneas blancas anchas; ventanas propias anchas, bajas y en arco rebajado; puerta en el pórtico | Alero 3 m, hastiales 6,5 m, chimeneas 7 m; mástil; cantidad y medida de las ventanas, también en las paredes que la foto no muestra; puerta simple | Chapa ondulada, guardas grises, escudo, bandera, terraza curva y su baranda |
| **Catedral María Auxiliadora** | Paredes blancas; nave larga con techo rojo a dos aguas y hastial al frente, sobre San Martín, con borde marrón claro y cruz; ventana redonda con un par de ventanas en arco a cada lado; pórtico de tres vanos con tres puertas en arco; torre alta al este del frente, con ranura vertical oscura, cuerpo superior octogonal más angosto y cruz; un cuerpo más bajo a cada lado de la nave | Nave: alero 8 m, cumbrera 11 m, cruz 13 m. Torre: cuerpo 17 m, octógono 20 m, cruz 22 m. Cuerpo oeste: de 7 m junto a la nave a 5 m; cuerpo este 5 m. Pórtico 4 m. Lo que no se ve desde la calle queda liso | Reja, cartel, molduras, cornisa dentada, dibujo del vitral, persianas de la torre, columnitas bajo la ventana redonda |

De lejos (más de unos 2 km, según el equipo) el motor usa versiones simplificadas: se conservan el volumen, la torre y el color, no las columnas ni las galerías.

### Ubicación de los tres edificios nuevos
La persona responsable indicó dónde está cada uno. La posición y el contorno se leen de datos abiertos, no de las capturas.

| Edificio | Dato abierto | Situación |
|---|---|---|
| Municipalidad de Trelew | OpenStreetMap, way 324619631, con nombre, 514 m² (-43.25318, -65.30831), San Martín y Rivadavia | resuelta |
| Capilla Tabernacl | OpenStreetMap, way 767477975, con nombre, 266 m² (-43.2525, -65.30779), sobre Belgrano | resuelta |
| Salón San David, esquina | San Martín y Belgrano. Sin edificio en OpenStreetMap; en Overture hay dos detecciones chicas de Google: `45dff6b5-a961-4e94-8f2b-00f66e3b9eba` (89 m²) y `39e42970-4311-43c1-bcb9-ce0073373a4e` (40 m²) | uso aprobado; contorno ampliado, pregunta A |
| Salón San David, cuerpo de atrás | OpenStreetMap, way 1553208790, sin nombre, 670 m² (-43.25322, -65.30669), sobre Belgrano. Que sea parte del salón lo confirmó la persona responsable, no es un dato | resuelta; unión con el frente, pregunta B |

**Contorno propuesto para el salón (preguntas A a D)**

Las dos detecciones solas dan 15 x 8,7 m y no llegan a la esquina. La persona responsable remitió a dos imágenes, en las que el salón ocupa la esquina y sigue sin hueco por Belgrano. La regla usa solo datos abiertos:
1. **Frente y fondo:** los de la envolvente de las dos detecciones. No cambian la línea sobre San Martín ni los 8,7 m de fondo.
2. **Lado de Belgrano:** la recta del frente se prolonga hasta cortar la recta de la fachada oeste del way 1553208790, también prolongada.
3. **Unión:** el cuerpo de atrás se prolonga hacia el norte hasta tocar el frente: por Belgrano, sobre esa misma recta; del otro lado, con una recta entre las dos esquinas este.

| Resultado | Medida aproximada |
|---|---|
| Frente sobre San Martín | 19,2 m (4,2 m más que las detecciones), con 167 m² |
| Reparto del frente | torres de 5 m y centro de 9,2 m; es una propuesta, no una medida |
| Unión con el cuerpo de atrás | cubre un hueco de 6,9 a 8 m, con 136 m² |
| Superficie total | unos 970 m², de los que unos 170 no figuran en ninguna fuente |
| Hasta la vereda que dibuja el motor | 3,5 m en San Martín y 4,9 m en Belgrano: no la pisa, tampoco la calzada |
| Hasta la torre vecina (way 841980685) | 0,5 m, igual que antes; la unión no la toca |

- **Precisión:** las medidas nuevas se leyeron sobre el plano hecho con datos abiertos, con unos 0,2 m de margen. El Builder las recalcula con las coordenadas originales antes de modelar.
- **Control:** el edificio de la esquina de enfrente, cruzando San Martín, queda en los datos a unos 4,7 m de la vereda de Belgrano. Los 4,9 m del salón son coherentes con eso.
- **Descartado, cerrar en el borde de vereda del motor:** daría un frente de unos 24 m que sobresale unos 5 m de la fachada del cuerpo de atrás, sobre la vereda real. En las imágenes los dos cuerpos siguen la misma línea.
- **Detección de 17 m²** (`ff2d1129…`): no queda dentro del contorno, sino casi toda entre él y la vereda de Belgrano, pegada a la torre de la esquina. Puede ser la propia torre mal ubicada; es una deducción. Si se dejara, se vería un bloque suelto contra el salón. Solo se quita con confirmación (escenario 22).
- El contorno se registra como estimado, con Google Open Buildings (CC BY 4.0) y OpenStreetMap (ODbL) como base.
- Se ubica por identificador, nunca buscando "San David": ese nombre es el de la torre. En su ficha figura "Salón San David", que es conocimiento local.
- Si al recalcular el contorno pisa algo o el frente difiere en más de 0,5 m, el Builder para y lo muestra. No lo ajusta a ojo. La alternativa es dibujar antes el salón en OpenStreetMap, con imágenes que ese proyecto autorice.

### Ubicación de los edificios de los tramos 7 a 9
Decidido por la persona responsable el 2026-12-23; la Dirección de Turismo y los frentes de los museos, el 2026-12-25; el frente y el techo de Turismo, el 2026-12-26.

| Edificio | Dato | Qué falta comprobar |
|---|---|---|
| Banco de la Nación | OpenStreetMap 821951845, 25 de Mayo 2; entrada en la esquina con Av. Fontana | El techo rojo parece no cubrir todo el contorno. El tramo 7 empieza por eso. Si es así, el límite se anota como estimado, y cómo se ve la parte sin techo rojo se propone y se aprueba sobre las capturas |
| Museo Municipal de Artes Visuales y Museo Regional | OpenStreetMap 823661331 y 187760864. Frentes confirmados por la persona responsable: Artes Visuales, hacia Mitre y la plaza; Regional, al sur-sureste, del lado opuesto a las vías | Comprobado en el tramo 9, por posición, cuál es cuál: el primero está junto a la plaza (-43.25340, -65.31020) y el segundo al noreste (-43.25009, -65.30712). El ángulo exacto de cada frente es estimado |
| Dirección de Turismo | OpenStreetMap 187764940, "Dirección de Turismo", Mitre, 261 m² (16,4 x 15,9 m), al sur de Artes Visuales. Su frente da a Mitre, confirmado por la persona responsable: es el lado del contorno más cercano al way 1460947371 | Nada |
| Glorieta | En el centro de la Plaza Independencia, confirmado por la persona responsable. La posición sale de OpenStreetMap (ODbL): el centro del arco circular que forman los senderos de la plaza (way 823661326 y vecinos 823661323, 823661324 y 823661325). Coincide, con menos de 1 m, con el centroide de la plaza (way 823661319). Su contorno también está en OpenStreetMap: way 823661320, "La Glorieta" (`building=yes`, `shelter_type=gazebo`), cinco lados, unos 90 m². Su centro está a unos 4,5 m del de los senderos y sobresale del círculo. Decidido por la persona responsable el 2026-12-24: la glorieta va en el centro de los senderos, no sobre ese contorno, del que se usan el nombre y la superficie, como referencia del tamaño | Comprobado en el tramo 8 con las coordenadas originales: radio 9,88 m, y centro a 0,48 m del centroide de la plaza. El tamaño sigue siendo estimado (pregunta E), con el círculo de los senderos como tope |

### El predio de Artes Visuales y la Dirección de Turismo
La persona responsable dice que el predio de los dos edificios tiene más árboles. OpenStreetMap no lo dibuja, ni como polígono ni como parque: se delimita con cuatro líneas que sí están.

| Lado | De dónde sale |
|---|---|
| Este | eje de Mitre (way 1460947371), retirado hasta dejar libres la calzada y la vereda que dibuja el motor |
| Sur | eje de San Martín (way 156538369), retirado igual |
| Norte | fachada sur del Correo (way 823628708), prolongada |
| Oeste | borde este de la escuela (way 823628714), prolongado |

- Las líneas se prolongan hasta cortarse. Es un límite estimado, no catastral.
- **Tamaño,** calculado en el tramo 9: unos 3.130 m² plantables, sin edificios. Con el tope de 100 por hectárea son 31 árboles, contando los de la fuente, los de OpenStreetMap y los estimados.
- **Misma regla que las plazas** (escenario 21): 8 m entre árboles, 100 por hectárea, semilla fija. No se inventa otra densidad. Lo que cambia es que no se le pide el mínimo de 10 por hectárea, porque que está arbolado es conocimiento local.
- **De la captura satelital no sale nada:** ni límites, ni posiciones, ni cantidad.

**Árboles delante de los frentes.** La franja despejada de 12 m a todo el ancho dejaría el predio pelado justo delante. Para estos dos edificios se angosta:

| Edificio | Franja sin copas, de 12 m de fondo | Dónde sí puede haber árboles |
|---|---|---|
| Artes Visuales | solo el ancho del hastial principal, el de 7 m de alto | delante del cuerpo retirado y del segundo hastial, y a los costados |
| Dirección de Turismo | los 8 m centrales del frente, con el hastial entero | delante de las dos esquinas y a los costados |

- Ninguna copa cae sobre los edificios. La franja del Regional no cambia.
- El hastial principal de cada uno se ve entero de frente; el resto puede quedar tapado en parte.

**Orden para plantar (2026-12-26).** En la segunda tanda se plantaban los 31 del tope, pero la receta quitaba después los que invadían un edificio o su franja: quedaban 20, y ninguno delante de Artes Visuales.
1. **No se planta donde después se quita.** El lugar prohibido es el mismo que usa `models.py`: los dos edificios y sus franjas, más el alcance de la copa.
2. **Primero, uno delante de cada edificio,** entre el frente y Mitre. En Artes Visuales, delante del cuerpo retirado o del segundo hastial; en Turismo, delante de una de sus esquinas.
3. **Después se completa** hasta 31 dibujados. Los de la fuente o de OpenStreetMap que la receta quita no cuentan para llegar.
4. **Si con 8 m no entran 31,** vale el máximo que entre y se informa cuántos son y por qué. No se baja la distancia ni se buscan otras semillas.

**Césped del predio (2026-12-26).** Entra sin tocar el motor ni sumar archivos, según la lectura del código; no está probado.
- **Vía:** un paso propio en `bake/green.py`, que `bake.sh` corre después de `canopy.py` y antes de `world.sh`. Suma a `layers.pkl` el polígono del predio, sin los edificios, con el material `grass` del motor. La marca que lo pide va en la entrada del predio en `exceptions.json`, con motivo y confirmación.
- **Dónde no va:** edificios, calzadas ni veredas, porque el predio ya está retirado de las calles. Los senderos se dibujan encima.
- **Es estimado:** que hay césped sale de una foto y del conocimiento local; hasta dónde llega es una suposición. Así se dice en el registro y en "About".
- **De lejos no se ve:** en los tiles lejanos el motor no dibuja superficies de menos de 4.000 m².
- **Si no entra** (hace falta tocar el motor o un archivo más, cambia un árbol, o el terreno lo muerde a la vista), queda afuera, se anota en "Pendientes" de `ESTADO.md` y el tramo sigue. En ese caso no se nombra en el registro ni en "About".

### Ubicación de la catedral (preguntas A a D, aprobadas)
**Leído en datos abiertos** (medidas aproximadas, que el Builder recalcula)
- El punto "Maria Auxiliadora" (OpenStreetMap, nodo 1382492666; -43.25374, -65.3089) cae dentro de un bloque sin nombre de 1.547 m² con un patio: Overture `cf170279-0bff-4048-a7e7-8cc7734bfa88`, que viene de OpenStreetMap.
- El ala oeste de ese bloque mide unos 45 m de largo por 12,5 m al frente y casi 15 m al fondo. Es perpendicular a San Martín y contiene el punto. **Que sea la iglesia es una deducción:** ningún dato lo dice.
- Su frente queda a unos 13 m del eje de San Martín. Junto a su esquina este, el mismo bloque avanza unos 5,5 m más hacia la calle.
- El vecino del oeste (way 187764267) está a unos 3 m del ala y también avanza más hacia la calle. No se toca.

**Cómo se separa el ala del resto**

| Límite | De dónde sale |
|---|---|
| Frente (norte), 12,5 m | dato: lado del contorno |
| Costado oeste, 45 m | dato: lado del contorno |
| Fondo (sur), casi 15 m | dato: parte del lado sur; dónde termina es estimado |
| Costado este, tramo central de unos 29 m | dato: borde oeste del patio |
| Costado este, adelante, unos 8 m | **estimado:** recta entre dos vértices del dato, la esquina este del frente y el primer vértice del borde del patio |
| Costado este, al fondo, unos 8 m | **estimado:** se prolonga el borde del patio hasta el lado sur |

- El ala queda en unos 635 m² y el resto en unos 910 m². No se suma superficie: solo se parte el contorno.
- **Es viable sin tocar el motor, con una pieza nueva:** hoy `bake/models.py` reemplaza bloques enteros. Aquí quita el bloque y vuelve a dibujar el resto con su contorno, altura, material y color de antes, también en las versiones lejanas y en la ficha.
- **A comprobar primero:** la altura actual del bloque. Si es de 19 m, es porque el motor lo toma entero por iglesia; el resto no puede quedar así, y el Builder para y consulta.

**La torre cabe dentro del ala.** El frente se reparte en unos 2,5 m de cuerpo oeste, 7 m de nave y 3 m de torre, en planta cuadrada. Es una propuesta a ojo que cierra en los 12,5 m del dato, no una medida: ninguna fuente dibuja la torre. No hace falta ampliar el contorno.

**Lo que no cierra:** los datos ponen, pegado a la torre, un cuerpo que avanza 5,5 m hacia la calle. En la foto no se reconoce: ahí hay un árbol y se ve la reja. Si se deja, puede tapar parte de la torre al mirar desde el este (pregunta C).

### Los cuatro lugares nuevos (ajuste del 2026-12-27, aprobado)

**Qué se verá de cada edificio**

Alturas y medidas son **estimadas a ojo** sobre las imágenes, en números redondos, salvo las que dicen "dato". Se confirman sobre las capturas de cada tramo.

| Edificio | Se verá | Aproximado | No se verá |
|---|---|---|---|
| **Estadio de Huracán: grada del sudoeste** | Grada blanca escalonada bajo un techo a franjas rojas y blancas, que es su detalle rojo, apoyado en columnas, con el frente abierto hacia la cancha | Techo a 7 m atrás y 6 m adelante; grada hasta 3 m; cantidad y ancho de las franjas; el rojo es el del motor, más oscuro que el real | Asientos, cabinas, escudos, carteles |
| **Estadio de Huracán: grada del noroeste** | Grada blanca, larga y baja, escalonada y sin techo, con una franja roja a lo largo del borde superior | Alto 3 m; lugar y ancho de la franja (interpretación nuestra); escalones iguales de punta a punta; mira a la cancha del estadio (a confirmar) | Cortes entre tramos, barandas |
| **Estadio de Racing: grada central del sudoeste** | Grada blanca escalonada con techo a franjas rojas y blancas, que es su detalle rojo, más alta que las demás, abierta hacia la cancha | Techo a 8 m atrás y 7 m adelante; grada hasta 4 m; cantidad y ancho de las franjas | Lo mismo que en Huracán |
| **Estadio de Racing: otras cinco gradas** | Blancas, escalonadas y sin techo, mirando a la cancha, con una franja roja a lo largo del borde superior | Alto 3 m; lugar y ancho de la franja (interpretación nuestra); la del noreste se ve gris desde arriba y va blanca, por conocimiento local; escalones más anchos y altos que los reales, para que se lean desde el aire | Escaleras de acceso, barandas, casetas |
| **Centro Astronómico** | Dos plantas; frente blanco y curvo, con dos bandas de ventanas oscuras; pilares de ladrillo rojizo a los lados; entrada vidriada al centro, bajo un alero; techo gris claro; cúpula plateada a la derecha, visto de frente, hacia el fondo; tambor bajo y claro del lado opuesto | Techo 8 m; cúpula de 9 m de diámetro y 13 m de alto; tambor 9 m; radio de la curva; ancho de pilares y ventanas; lo que no muestra la foto queda simple | Antenas, chapas del techo, juntas, escalinata exterior, sombras de colores del parque |
| **Centro de Encuentro Trelew Laguna** | Bloque azul de techo blanco al norte; cuerpo largo y curvo de techo casi negro abovedado que baja hacia la calle, con vidrio, y un tramo verde del lado oeste; cilindro rosa con base de piedra marrón cálida, ventanas chicas cuadradas y techo casi negro hundido detrás del borde; cilindro verde suelto, más chico; muro de la misma piedra en la punta sur del cuerpo curvo; anillo bajo de pared crema, con aberturas verticales, pegado al este del cuerpo curvo | Bloque azul 9 m; cuerpo curvo 8 m de alto y 10 m de ancho; tramo verde 6 m; cilindro rosa 10 m de alto, con 2 m de piedra; cilindro verde 8 m de alto y 6 m de diámetro; los tres tonos; anillo de 4 m de alto y 12 m de diámetro, con su lugar, la cantidad de aberturas y el interior (techo claro y plano, hundido detrás del borde: en las fotos no se distingue si es abierto) | Letras del bloque azul, paneles del techo curvo uno por uno, estructura metálica, puerta roja, rejas |

**Dónde va el rojo en las gradas.** Que son blancas con detalles rojos es conocimiento local de la persona responsable. No dijo dónde va el rojo: la franja en el borde superior de las seis gradas sin techo es una interpretación nuestra, a confirmar en las capturas. En las dos techadas, el rojo es el del techo. No se toca el motor: ver "Notas para construir los tramos 12, 16 y 17".

**Ubicación de los cuatro lugares nuevos**

Todo se ubica por identificador. Las imágenes solo sirven para reconocer qué es cada cosa: de ellas no sale ninguna posición ni contorno.

| Lugar | Dato abierto | Situación |
|---|---|---|
| Huracán | OpenStreetMap: estadio 1360447663; cancha 1360447664; gradas 1360447665 (373 m², sudoeste) y 1360447666 (533 m², noroeste). La segunda figura solo como edificio; que es una grada es conocimiento local | resuelta |
| Huracán, la otra cancha | OpenStreetMap 261740900, al noroeste. La grada blanca queda entre las dos canchas, a unos 3 a 5 m de esta y a unos 35 m de la del estadio | resuelta; hay que comprobar que nada la tape |
| Racing | OpenStreetMap: estadio 1360445969; cancha 261755887; gradas 1360445970 (713 m², noroeste), 1360445971 (776, noreste), 1360445972 (516, sudeste), 1360445974 (672, central), 1360445973 (224) y 1360445975 (222) a sus lados | resuelta |
| Racing, noroeste | OpenStreetMap 261755891, cancha al aire libre | **ya resuelta**, ver abajo |
| Centro Astronómico | OpenStreetMap 524691617, con nombre, 877 m² | resuelta; frente, ver abajo |
| Centro de Encuentro | No está en OpenStreetMap. Cinco detecciones de Google Open Buildings, distribuidas por Overture | contorno estimado, ver abajo |

- **La detección junto a Racing es la "cancha del sudeste" del tramo 2.** Pasada a metros locales, cae en 3391, -3763, y la quitada, `5240c007-6cbe-4919-bc4b-7ee63415d05c`, figura en 3391, -3758; las superficies también coinciden (4.268 y 4.276 m²). Sigue en los datos originales de Overture, pero la receta ya la quita, y esa cancha ya tiene líneas y arcos (tramo 3). No se agrega nada a `exceptions.json`. El tramo 12 empieza comprobándolo sobre el mapa.
- **Hacia dónde mira cada grada:** hacia la cancha de su estadio, anotada por identificador. No vale "la cancha más cercana": para la grada blanca de Huracán daría la otra.
- **La otra cancha de Huracán** se dibuja con el material de cancha del motor, verde, aunque la real parezca de tierra. No lleva líneas ni arcos, como las demás de la ciudad.
- **Nombres en la ficha:** "Estadio de Huracán" y "Estadio de Racing" en todas sus gradas, por conocimiento local. El Centro Astronómico conserva el nombre de OpenStreetMap, leído en cada bake y sin copiarlo al repositorio. "Centro de Encuentro Trelew Laguna" es conocimiento local.
- **Frente del Centro Astronómico:** en la foto, la laguna queda detrás; el frente es el lado opuesto. El ángulo sale del contorno, con ese criterio, y se registra como estimado.

**Contorno del Centro de Encuentro (estimado)**

| Pieza | De dónde sale |
|---|---|
| Bloque azul | dato: la detección de 837 m² al norte, `478PQM4X+FC8F` |
| Cilindro rosa | círculo con el centro y la superficie de la detección de 261 m², `478PQM4X+6HHV`: unos 18 m de diámetro |
| Cilindro verde | centro de la detección de 52 m², `478PQM4X+7CMH`; diámetro a ojo, sin salirse del círculo de esa superficie |
| Cuerpo curvo | **ninguna fuente lo dibuja entero.** Primero, un tramo recto de unos 20 m pegado por fuera al lado este del bloque azul: empieza unos 20 m al norte de su esquina sudeste y tiene el eje a 5 m de ese lado (medio ancho). Desde la esquina sigue en una sola curva suave, sin quiebre, hasta el vértice más al este de la detección del cilindro rosa, como antes. Ancho 10 m; cuerda de unos 78 m y eje de unos 79 m; la curva se aparta de la cuerda unos 6 m hacia el oeste (medido por el Builder y aceptado el 2026-12-28). Todo a ojo, sin calcar ninguna imagen |
| Tramo verde | sobre las detecciones `478PQM4X+9G2H` y `478PQM4X+7GWM`, y desde ellas hasta la cara oeste del cuerpo curvo, para que no quede hueco |
| Anillo crema | **ninguna fuente lo dibuja.** Círculo de unos 12 m de diámetro que toca la cara este del cuerpo curvo, hacia la mitad de su largo o algo más al sur. Todo a ojo, en números redondos y en proporción al cuerpo curvo, sin calcar ninguna imagen |

- Qué parte del edificio es cada detección es una **interpretación**, no un dato.
- Es otra excepción a "el contorno sale siempre de OpenStreetMap". La alternativa es dibujar antes el edificio en OpenStreetMap, con imágenes que ese proyecto autorice.
- Las cinco detecciones se reemplazan. El Builder busca su identificador de Overture, el que usa la receta: los códigos de esta tabla son los de Google.
- **Por qué la curva es de unos 6 m:** con 8 m, un arco único que arrancara junto al bloque azul se metería en él. El plano daba unos 4 m; el Builder recalculó con las coordenadas originales (cuerda 77,6 m, eje 78,9 m, 6,0 m de separación) porque así se parece más a las fotos y cumple el escenario 43. La persona responsable la aceptó en las capturas: no se vuelve a tocar.
- **Una sexta detección se quita, no se reemplaza:** `428a8d52…` (Overture, 27 m²), entre el bloque azul y el tramo verde. La persona responsable confirmó el 2026-12-28 que no hay nada construido ahí. Va en `falseBuildings` de `exceptions.json`, como las del tramo 2, con identificador completo, motivo y confirmación, y sin `pitch`. El Builder lee el identificador completo en los datos originales de Overture: tiene que haber uno solo que empiece así, con esa superficie y en ese lugar. Si no, para y avisa.

**Reglas de los colores del tramo 17 en el motor**
- Paredes: los tintes 13 (rosa, `vec3(1.6,.39,.42)`, aprobado), 14 (azul) y 15 (verde), en una línea. Ya está hecha.
- Techo casi negro (tercer ajuste): el motor no tiene hoy un techo así de oscuro. Vías válidas, en "Notas para construir los tramos 12, 16 y 17".
- **Primero se mide.** Límite para todo el tramo, paredes y techo juntos: un solo archivo y 5 líneas agregadas o cambiadas. La persona responsable ve el diff antes de darlo por hecho; si se pasa, se para y ella decide.
- No nombra lugares ni cambia nada en Boston ni en Seattle.
- Si no se hace, el edificio conserva su forma con paredes blancas.
- Va en el mismo commit que el edificio, porque sin él los colores no se ven. Es una línea aislada: se puede quitar sin deshacer el resto.

### La escultura de dinosaurio (tramo 19)
**Aprobado el 2026-12-28.**

| Pieza | Se verá | Medida |
|---|---|---|
| Figura | Carnotaurus de caras planas, casi horizontal: cabeza corta con dos cuernos sobre los ojos y boca abierta, cuello robusto, brazos muy cortos, dos patas con pies en posición de paso, cola larga en el aire | 7,5 m de largo y 2,6 m de alto, desde los pies. Salen de la escala de una lámina del animal y se supone que la escultura es de tamaño natural: es una **estimación**. Forma, pose y orientación al sur, aceptadas por la persona responsable el 2026-12-28 al ver la primera ronda de capturas |
| Base | Muro bajo y curvo de piedra, liso, con los costados marrones y la cara de arriba plana y gris (el color de techo que el motor da a esa piedra); aceptada así el 2026-12-28 | 1,5 m de alto, 8 m de largo y 3 m de ancho: **estimados** |
| Color | Óxido parejo en toda la figura | Tono estimado, aceptado en las capturas el 2026-12-28 |

**No incluye**
- Una réplica: la escultura es obra de un artista. El modelo es un diseño propio y simplificado de un Carnotaurus, con las proporciones de la anatomía del animal. No se calca la escultura ni ninguna imagen.
- Escamas, bultos de la piel, dientes uno por uno, dedos detallados, ojos, soldaduras ni piedras sueltas en la base.
- El lazo de senderos que la rodea: no está en OpenStreetMap.
- Agrandarla para que se note. Solo los cuernos, los brazos y la abertura de la boca van algo más gruesos que en el animal, para que se lean.
- La otra escultura del mismo tipo, en el museo.

**Ubicación.** La persona responsable dio las coordenadas: -43.24754091478686, -65.29870306099987. Pasadas a metros locales son unos 917 al este y 273 al norte del centro. Ahí va el centro de la figura.
- En OpenStreetMap no hay nada cargado en ese punto. Lo más cercano son los senderos 387052134, a unos 12 m, y 259487958, a unos 28 m, y un árbol a 19 m. Media figura mide menos de 4 m: no debería tocarlos.
- **Cae en tierra** (medido el 2026-12-28 sobre el recorte de OpenStreetMap): a 12,6 m de la orilla de la laguna y a 11,3 m del sendero 387052134. Una base de 8 x 3 m no pisa ninguno de los dos en ninguna orientación. El bake lo comprueba igual.
- **Hacia dónde mira:** por defecto al sur, hacia la laguna (rumbo 180). Es una deducción a partir de una foto del lugar, donde se la ve de perfil con el agua detrás, no un dato (pregunta 1).

**Cuánto se verá.** El motor no deja acercar la cámara a menos de 220 m, con una lente de 20 grados. En una pantalla de 900 px de alto, la figura mide como mucho unos 90 px de largo, y un cuerno de 25 cm, unos 3 px. A 900 m queda en unos 20 px; a unos 2 km, en menos de 10. Tiene que reconocerse por la silueta: el detalle fino no se ve. Cálculo sobre `web/src/engine/camera.ts`, sin probar.

**Color en el motor.** Regla de siempre: se mide primero, un solo archivo (`buildings.ts`) y 5 líneas como máximo, y la persona responsable ve el diff antes del commit.
- Pintar igual la pared y el techo no alcanza: a las caras inclinadas que miran hacia arriba el motor les suma franjas horizontales cada 31 cm y una variación de tono (líneas 37 y 38).
- **Vía propuesta:** un tinte nuevo, el 17, que fije el color final después de esas cuentas, como ya hace el 6 en la línea 71. Una sola línea, sin luz propia de noche. Está leído, no probado.
- La luz y la sombra siguen cambiando de una cara a otra: eso es lo que da volumen.

### Zona del cementerio, las canchas y los techos turquesas
**Leído en el código**
- El motor dibuja todo edificio de Overture de 12 m² o más, sin mirar si cae sobre una cancha o un cementerio (`bake.py`, 511-514). Overture suma detecciones automáticas de Google y Microsoft, que pueden confundir una cancha oscura con un techo. Los edificios de OpenStreetMap no pasan por ahí.
- Una cancha solo se dibuja si está en OpenStreetMap. Si no, queda suelo liso, y encima la detección si la hay.
- El cementerio está en OpenStreetMap y se dibuja como una superficie verde y plana con árboles del motor cada unos 38 m. No tiene tumbas, nichos ni muros. En la realidad es de tierra clara, con construcciones bajas y juntas.
- Los techos turquesas no son posibles sin el cambio en el motor.

**Medido** (2026-12-22, Overture 2026-12-16.0 y el recorte actual de OpenStreetMap). Metros locales, `x` al este e `y` al norte. "Dentro" es con la mitad o más de su superficie en el polígono.

| Detección | Fuente | Superficie | Dónde (`x`, `y`) | Qué se hace |
|---|---|---|---|---|
| Cancha 1 de la captura, `722b0ac2-bf17-4ff7-b2e5-dd013731f043` | Google | 2.031 m² (38 x 59 m) | 1646-1713, 1322-1388 | pasa de edificio a cancha, con líneas y arcos |
| Cancha 2 de la captura, `6b9e37ec-81b1-4543-a028-a88dc5998dc9` | Google | 2.245 m² (39 x 59 m) | 1697-1767, 1271-1338 | igual |
| Entre las dos, `27d0c4ea-182f-406c-b4fc-6cf4765b91c5` | Google | 513 m² (15 x 37 m) | 1687-1723, 1310-1344 | se quita: no hay nada construido |
| En el extremo de la cancha 1, `10a6f69a-2a39-4dee-812c-a89128f273a4` | Google | 40 m² | 1655-1665, 1370-1380 | se quita en el tramo 3: no hay nada construido (confirmado el 2026-12-23) |
| Cancha del sudeste, `5240c007-6cbe-4919-bc4b-7ee63415d05c` | Google o Microsoft | 4.276 m² (94 % dentro) | cancha en 3391, -3758 | se quita: es al aire libre. La cancha ya está en OpenStreetMap; suma líneas y arcos |

- Las dos canchas de la captura **no están en OpenStreetMap**; la otra sí.
- **Resto de las canchas:** 15 edificios dentro, 13 de Google y 2 de Microsoft, contando el de 4.276 m². Los otros 14 miden de 25 a 331 m² y pueden ser reales (vestuarios, quinchos): no se tocan.
- **Pistas:** 48 edificios dentro, casi todos en el hipódromo y probablemente reales: no se tocan.
- **Cementerio Municipal:** 71 edificios dentro, casi todos de Google; 69 llegan al mínimo de 12 m² que dibuja el motor, y el mayor mide 184 m². No se sabe cuáles son nichos o panteones: no se quita ninguno. En toda la ciudad son 78 dentro de cementerios.
- **Sin revisar:** 43 edificios de 1.500 m² o más que no vienen de OpenStreetMap. Se listan para mirarlos, sin quitar ninguno en esta etapa.

**Dos decisiones que salen de estos datos**
- **No hay una regla automática para quitar edificios.** Borraría construcciones reales. Solo se quita lo que figura en una lista, por identificador y con la confirmación de la persona responsable.
- **Las dos canchas se dibujan con la huella de la propia detección**, que es un dato abierto de Google Open Buildings distribuido por Overture, no de la captura. La persona responsable aporta que son canchas. El contorno es aproximado: es lo que detectó un modelo, no la línea de juego. Se ven con el material de cancha del motor, verde, aunque las reales sean oscuras.

**Cómo se dibujan las líneas y los arcos, sin tocar el motor**
- Los datos de entrada no alcanzan: los colores que el motor dibuja encima de una cancha son tostado y celeste, y todo edificio es un bloque macizo desde el suelo. Se usa el paso propio después de `world.sh`, que se adelanta al tramo 3.
- **Líneas:** franjas finas agregadas al final de la capa de superficies del tile de suelo (`g`), que se dibuja en orden, así que quedan sobre la cancha. El blanco se logra con el material de pista de aterrizaje del motor, que ya pinta marcas blancas. Está leído en `web/src/engine/ground.ts` y no probado: si no se ve bien, se usa el material más claro disponible (`beach`, crema).
- **Arcos:** dos postes y un travesaño blancos en el tile de edificios (`b`), sin ficha ni nombre. Sin red.
- **Medidas:** una cancha de 105 x 68 m reducida a la huella. En las de Victoriano Ayuso da cerca del 56 %: área grande de unos 22 x 9 m y círculo central de unos 5 m de radio. Los arcos van en los lados cortos, de 5 a 7,3 m de ancho y de 2 a 2,4 m de alto.
- Las líneas miden 0,3 m de ancho, más que las reales, para que se vean desde el aire. De lejos (varios cientos de metros o más) se pierden.
- Todo es estimado: no reproduce la pintura ni los arcos reales, y así se registra.

**El terreno tapa partes de las canchas**
- En el tramo 2 se vio que el suelo base queda en algunos puntos unos 20 cm por encima de la superficie de las tres canchas: se ven mordidas y las líneas saldrían cortadas.
- **Propuesta (pregunta 4):** resolverlo en el tramo 3, solo dentro de `cities/trelew/`. El paso propio reescribe la superficie de esas tres canchas en el tile de suelo para que acompañe al suelo base sin quedar debajo. Es una lectura del código, sin probar.
- Si no alcanza, el Builder para y la persona responsable decide con capturas (escenario 35). No se toca el motor.

### Calles sin cortes (tramo 20)
**El criterio de aceptación es toda la ciudad, de cerca y de lejos.** Las cuatro zonas nombradas son ejemplos: la persona responsable aclaró que el defecto se ve en prácticamente todo el mapa, en mayor o menor medida, y la medición lo confirma. Que se vean bien esas zonas no alcanza.

**Por qué se ven cortadas.** Mecanismo leído en el código y medido sobre el mapa actual (2026-12-29).

| Causa | Qué hace el motor | Estado |
|---|---|---|
| **Calle plana a lo ancho, y puntos cada 24 m como máximo** | `ribbon` (`bake.py`) toma la altura solo en el eje y la repite en los dos bordes. Si el terreno baja hacia un lado, el borde alto queda enterrado | **confirmada, la principal de cerca:** el 65 % de lo tapado más de 6 cm lo seguiría estando sin el efecto de los triángulos |
| Triángulos distintos (la supuesta) | El suelo se divide en celdas de 31,25 m, cada una en dos triángulos. La calle sigue el relieve sin esa división | **confirmada, secundaria de cerca:** el 30 % lo tapan los triángulos por sí solos. De lejos es la principal, con el 81 % |
| Unión entre tiles | Media calle, o el remate de la vereda, puede caer sobre el tile vecino. Los dos se dibujan sin un orden fijo, y uno puede tapar al otro según la vista | **confirmada, localizada:** 42.088 m², un 0,4 %. En el Teatro Español, 135 m²; en las otras tres zonas, nada |
| Puentes | El tablero empieza 0,65 m por encima de la calle, sin rampa (`profile`). Hay 94 vías con puente | el escalón está en el código; falta ver si se nota |
| Cruces | Primero se dibujan las veredas y después las calles, de menor a mayor. El pavimento no se tapa a sí mismo por altura | no se espera un corte; no se midió aparte |
| Datos de OpenStreetMap | Un hueco en los datos se ve como corte | **descartada en las cuatro zonas.** En la ciudad hay 39 avisos de extremos a entre 0,3 y 15 m de otra calle; en los 25 listados, 3 están repetidos. Pueden ser cortes reales. No hay túneles |

Los porcentajes de las dos primeras causas no suman 100: en algunos puntos valen las dos y en otros solo su suma.

- El motor acerca un poco el pavimento a la cámara para que no lo tape el suelo. Por cálculo, a 220 m, con 30° de inclinación y una imagen de 900 px de alto, eso perdona unos 19 cm; con el doble de resolución, la mitad; desde arriba, casi nada. Por eso un mismo punto puede verse bien desde un ángulo y mordido desde otro.

**Resultados.** Puntos cada 2 m en la ciudad, cada 0,5 m en las zonas y cada 8 m de lejos. Incluye calzadas, veredas y senderos.

| Dónde | Pavimento (m²) | Debajo del suelo | Más de 6 cm | Más de 10 cm | Más de 20 cm | Máximo |
|---|---|---|---|---|---|---|
| **Toda la ciudad, de cerca** | 11.553.032 | 49,4 % | 22,5 % | 12,7 % | 3,0 % | 148 cm |
| Teatro Español | 12.333 | 52,8 % | 31,7 % | 19,7 % | 3,8 % | 40 cm |
| Salón San David | 10.740 | 48,4 % | 30,0 % | 21,7 % | 8,0 % | 69 cm |
| Cancha del sudeste | 12.639 | 49,1 % | 21,7 % | 11,8 % | 1,7 % | 36 cm |
| Norte de Victoriano Ayuso | 27.436 | 50,4 % | 24,9 % | 15,2 % | 4,1 % | 56 cm |
| **Toda la ciudad, de lejos** | 2.057.856 | 52,5 % | 48,4 % | 46,0 % | 40,0 % | 390 cm |

| Tipo, de cerca | Pavimento (m²) | Más de 6 cm | Más de 20 cm | Máximo |
|---|---|---|---|---|
| Vereda | 2.693.956 | 29,4 % | 6,0 % | 123 cm |
| Sendero | 302.568 | 16,0 % | 1,0 % | 77 cm |
| Servicio | 489.720 | 18,5 % | 1,8 % | 113 cm |
| Calle | 7.162.800 | 20,4 % | 2,1 % | 112 cm |
| Avenida | 470.700 | 22,2 % | 2,8 % | 63 cm |
| Ruta | 433.288 | 25,2 % | 3,8 % | 148 cm |

- Hoy también flota: el 3 % del pavimento de cerca está a más de 20 cm del suelo, con un máximo de 105 cm.
- El defecto se ve en las capturas de antes del Teatro Español y del Salón San David.

**Arreglos posibles.** Peso comprimido de los tiles de cerca que tienen pavimento, hoy 3,09 MB y 438.911 triángulos.

| Arreglo | Peso | Triángulos | Resultado |
|---|---|---|---|
| A. Partir todo el pavimento con los triángulos del suelo | 14,49 MB | 1.354.717 | **descartado por peso** |
| B. Solo reapoyar los puntos que ya existen | 3,29 MB | 438.911 | descartado: queda tapado hasta 95 cm y flota hasta 85 |
| **C. Reapoyar los puntos y partir solo lo que siga tapado o flote más de 0,30 m** (elegido) | 4,42 MB | 598.663 | nada tapado en la simulación |
| C con tope de 0,40 m | 4,19 MB | 562.148 | igual, pero flota más |
| C con tope de 0,20 m | 5,37 MB | 754.206 | más pegado al suelo; pasa el tope de peso del 25 % |

- **De lejos (tiles `f`):** el mismo arreglo, 25 cm por encima y con tope de 1 m. Pasa de 224 a 262 KB. Entra en el tramo, porque ahí el defecto es mayor.
- **Total:** los tiles pesan hoy 7.621.229 bytes. El arreglo C suma unos 1,37 MB, un **18 %**. No cuenta las uniones entre tiles.
- **Es una simulación:** no se generó ni se vio dibujada.

**Cómo se hace el arreglo C**
- Un paso nuevo en `bake/`, después de `roofs.py` y antes de `codec.py`. Cada punto del pavimento se apoya 9 cm por encima del triángulo real del suelo; con el redondeo de los tiles quedan entre 9 y 16 cm.
- Lo que se parte queda en su lugar, para no cambiar el orden de dibujo, y conserva la posición a lo largo y a lo ancho, que el motor usa para las líneas, los faroles y los autos. Los puntos iguales se comparten.
- **Uniones entre tiles:** cada tile dibuja también lo que el pavimento de sus vecinos mete en él y se pasa 1 m del borde, como las canchas de los estadios.
- **Dos cuidados que la simulación no cubre:**
  - Al partir se pierde lo que cae fuera del suelo del tile (el borde con el vecino, o una orilla). Esa parte se conserva.
  - Donde un triángulo partido toca uno sin partir puede quedar un desnivel de hasta unos 21 cm, y por ahí verse una rendija de suelo. Se mide y se mira en las capturas.

**¿Alcanza la receta?** Según la simulación, sí para la altura, sin tocar el motor. Para las uniones entre tiles es una lectura del código, sin probar.

**No incluye:** mover o inventar calles, cerrar huecos que estén en OpenStreetMap (se listan en `ESTADO.md`), cambiar el suelo base, el relieve, los anchos ni los colores, ni rehacer los puentes: su escalón se mira en la captura del Puente Hendre y, si se nota, va aparte.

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
  Y los árboles de la fuente quedan a 4 m o más entre sí dentro de los polígonos del escenario 21 y del predio del 38, y a 6 m o más en el resto
  Y registry/map.json indica la fuente, su licencia y que las posiciones son estimadas
```
```
Escenario 21: árboles estimados en plazas y parques
  Dado los polígonos de OpenStreetMap leisure=park, leisure=garden, place=square, landuse=forest y natural=wood
  Y que en el polígono la fuente y OpenStreetMap ya suman 10 árboles o más por hectárea plantable
  Cuando la receta completa con árboles estimados
  Entonces todos caen dentro de esos polígonos, o del predio del escenario 38, y a 8 m o más de cualquier otro árbol de la receta o de OpenStreetMap
  Y ninguno cae sobre un edificio, calzada, sendero, vía, pista, agua, cancha, juegos, césped marcado en OpenStreetMap o estacionamiento
  Y el césped estimado del predio del escenario 38 no cuenta como césped marcado: ahí sí hay árboles
  Y solo se agregan hasta llegar a 100 árboles por hectárea plantable, contando los de la fuente y los de OpenStreetMap; en el predio del 38 cuentan solo los que quedan dibujados
  Y repetir el bake da los mismos árboles, en las mismas posiciones
  Y se guardan y cuentan aparte de los de la fuente
  Y la Plaza Independencia queda con más árboles que antes del ajuste
  Y registry/map.json tiene un registro propio, de clase "simulated", que dice que su posición no sale de ningún dato
  Y "About" lo dice también, separado del texto sobre la fuente de copas
```
```
Escenario 38: árboles estimados en el predio de Artes Visuales y Turismo
  Dado el predio delimitado con los ways 1460947371, 156538369, 823628708 y 823628714
  Y que figura en exceptions.json como única excepción, con motivo y confirmación
  Cuando se genera el mapa
  Entonces el predio contiene los contornos de los dos edificios y tiene más árboles dibujados que antes
  Y los estimados siguen la regla del escenario 21: 8 m, tope de 100 por hectárea y mismas posiciones al repetir
  Y ninguno cae sobre un edificio, una calzada, una vereda o un sendero de los que dibuja el mapa
  Y ninguna copa llega sobre los dos edificios ni sobre la franja despejada de cada frente
  Y ningún árbol estimado del predio se quita después: todos los plantados quedan dibujados
  Y quedan dibujados 31 árboles en el predio, contando los de la fuente, OpenStreetMap y los estimados; si son menos, no queda ningún lugar libre a 8 m y ESTADO.md dice cuántos son
  Y entre cada uno de los dos edificios y Mitre queda al menos un árbol; en Artes Visuales, delante del cuerpo retirado o del segundo hastial
  Y si entra el césped, el suelo del predio es del material césped, y no hay césped estimado sobre edificios, calzadas ni veredas ni fuera del predio
  Y sumar el césped no cambia ningún árbol
  Y a más de 10 m del predio no cambia ningún árbol, salvo los que ya se quitaban junto al Museo Regional
  Y registry/map.json y "About" dicen que esos árboles son simulados, que el predio es conocimiento local y, si entra, que el césped es estimado
  Y si falta uno de los cuatro ways o las líneas no cierran un predio, el bake se detiene con un mensaje que lo nombra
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
  Entonces llama una sola vez a tools/bake/world.sh
  Y después solo corre pasos de cities/trelew/bake y, al final, tools/bake/codec.py para renovar la versión del mapa
  Y no copia ni modifica archivos de tools
  Y pasa "sh -n", y los archivos de bake/ pasan "python3 -m compileall"
```

### Edificios que sobran
```
Escenario 22: solo se quita lo confirmado
  Dado la lista de edificios falsos de exceptions.json, cada uno con identificador, motivo y confirmación
  Cuando se ejecuta la receta
  Entonces esos edificios no llegan al mapa: desde el tramo 17 son siete, los cinco de la tabla "Medido", la detección de 17 m² junto al Salón San David (confirmado el 2026-12-23) y la de 27 m² junto al Centro de Encuentro, 428a8d52… (confirmado el 2026-12-28)
  Y el total de edificios baja exactamente en esa cantidad
  Y los demás edificios dentro de canchas, del hipódromo y de los cementerios siguen estando
  Y la receta rechaza quitar un edificio que viene de OpenStreetMap
  Y repetir el bake da el mismo total
```
```
Escenario 23: detección sin confirmar o que ya no existe
  Dado una detección que la persona responsable no confirmó como falsa
  Cuando se ejecuta la receta
  Entonces el edificio se conserva y queda listado en ESTADO.md para revisar
  Y si un identificador de la lista ya no está en los datos, el bake se detiene con un mensaje que lo nombra
```
```
Escenario 24: las dos canchas que no están en OpenStreetMap
  Dado las dos detecciones junto a Victoriano Ayuso, confirmadas como canchas por la persona responsable
  Cuando se ejecuta la receta
  Entonces no se dibujan como edificios
  Y en su lugar hay una superficie de cancha: el rectángulo que envuelve la detección, sin que una pise a la otra
  Y ningún árbol agregado por la receta cae sobre ellas
  Y registry/map.json tiene un registro propio con la fuente, su licencia, que el contorno es aproximado y que el uso como cancha es conocimiento local
  Y "About" lo dice en inglés
  Y si una cancha de OpenStreetMap ya cubre ese lugar, se usa esa y no se duplica
  Y si la licencia no admite este uso, no se dibujan y queda anotado en ESTADO.md
```
```
Escenario 31: líneas y arcos de las canchas de fútbol
  Dado las dos canchas junto a Victoriano Ayuso y la del sudeste
  Cuando se genera el mapa
  Entonces cada una tiene borde, línea media, círculo central, dos áreas grandes y dos chicas, todo dentro de su superficie
  Y tiene dos arcos con postes y travesaño, centrados en los lados cortos
  Y la construcción de 40 m² que figuraba en el extremo de la cancha noroeste no existe: se quita, y ese arco va donde le toca
  Y ninguna otra cancha cambia
  Y registry/map.json y "About" dicen que líneas y arcos son estimados a partir de proporciones reglamentarias
  Y los tiles escritos se leen con el decodificador del motor
  Y repetir el bake da el mismo resultado
```
```
Escenario 34: el terreno no tapa las canchas ni corta sus líneas
  Dado las tres canchas con líneas y arcos
  Cuando se genera el mapa y se comparan las alturas dibujadas cada 1 m dentro de cada cancha
  Entonces la superficie de cancha queda por encima del suelo base en todos los puntos, y a 0,3 m de él como máximo
  Y lo mismo se cumple a lo largo de todas las líneas
  Y fuera de las tres canchas no cambian el suelo, las demás superficies ni el relieve
  Y ningún archivo del motor cambia
```
```
Escenario 35: el terreno no se puede resolver sin tocar el motor
  Dado que el escenario 34 no se cumple solo con archivos de cities/trelew
  Cuando el Builder lo comprueba
  Entonces para antes de seguir y no toca el motor
  Y muestra capturas de las tres canchas, de cerca y a media distancia
  Y la persona responsable decide, y la decisión queda anotada en ESTADO.md
```
```
Escenario 25: el cementerio se lee como cementerio
  Dado los polígonos de cementerio de OpenStreetMap
  Cuando se genera el mapa
  Entonces el suelo usa un material claro del motor, no el verde
  Y los edificios de Google o Microsoft que caen dentro miden 2,6 m, el mínimo del motor, y no la altura de una casa
  Y no se quita ninguno
  Y no se agregan tumbas inventadas
  Y los edificios de OpenStreetMap dentro del cementerio no cambian
```

### Edificios con forma propia
```
Escenario 26: el modelo reemplaza al bloque
  Dado los edificios con modelo propio, ubicados por su nombre o identificador y su contorno en OpenStreetMap, salvo el Salón San David (escenario 33), la glorieta (se busca por el nombre de su contorno, way 823661320, y se coloca en el centro del arco que forman los senderos de la plaza en OpenStreetMap) y la catedral (escenario 37)
  Cuando se genera el mapa
  Entonces cada uno tiene los rasgos de la columna "Se verá", sin el bloque original superpuesto
  Y su punto más alto coincide con el valor anotado, con 0,5 m de tolerancia
  Y ningún vértice sale más de 1,5 m del contorno (aleros y escalera), salvo en la glorieta, que no se apoya en el suyo
  Y el centro de la glorieta queda a menos de 1 m del centroide de la plaza (way 823661319), y ninguna de sus piezas sale del círculo de los senderos
  Y ninguna copa de árbol queda sobre la glorieta ni sobre la franja de 45 m delante de su escalera
  Y ninguna queda sobre los museos ni la Dirección de Turismo, ni sobre su franja de 12 m: a todo el ancho en el Regional y angosta en los otros dos (ver "El predio de Artes Visuales y la Dirección de Turismo")
  Y el piso de la galería de la Dirección de Turismo se ve en todo su largo, sin tramos tapados por el suelo
  Y el Museo Regional sale igual que en las capturas aprobadas el 2026-12-26
  Y al tocarlo sigue apareciendo su nombre
  Y ningún otro edificio del mapa cambia
  Y repetir el bake da el mismo resultado
```
```
Escenario 39: ventanas y puertas propias en los museos y la Dirección de Turismo
  Dado los modelos de los dos museos y de la Dirección de Turismo
  Cuando se generan sus piezas
  Entonces ninguna pared lleva las ventanas del motor
  Y Artes Visuales y Turismo tienen ventanas rectangulares en cada tramo del frente, salvo el de la puerta, por debajo del techo de la galería
  Y Artes Visuales tiene una sola puerta, color madera, al centro del cuerpo principal, y Turismo otra, al centro de su frente
  Y esas dos puertas arrancan en el piso de la galería, quedan por debajo de su techo y no tienen un poste ni la baranda delante
  Y las del Regional son más anchas que altas y terminan en arco rebajado: la flecha es menor que la mitad del ancho
  Y el Regional tiene una puerta en la pared del fondo del pórtico, entre sus dos columnas
  Y ninguna ventana queda cortada por una esquina, un poste del pórtico o el alero
  Y la Dirección de Turismo es más baja que Artes Visuales y su hastial mira al lado de Mitre
```
```
Escenario 27: el edificio no se encuentra
  Dado un modelo cuyo edificio no aparece en los datos, o aparece más de una vez
  Cuando se ejecuta la receta
  Entonces el bake se detiene con un mensaje que nombra el edificio
  Y no lo coloca en una posición supuesta
  Y lo mismo vale si falta alguno de los identificadores del Salón San David
```
```
Escenario 33: el Salón San David se ubica sin confundirlo con la torre
  Dado las dos detecciones de la esquina y el way 1553208790, listados por identificador y confirmados por la persona responsable
  Cuando se genera el mapa
  Entonces el salón reemplaza a esos volúmenes, sin que quede ninguno superpuesto
  Y al tocarlo aparece "Salón San David"
  Y la torre del way 841980685 conserva su forma, su altura y su nombre
  Y el modelo no se superpone con la torre, con otros edificios ni con las calzadas
  Y registry/map.json dice que el contorno del frente y su unión con el cuerpo de atrás son estimados, con sus fuentes y licencias, y que el nombre es conocimiento local
```
```
Escenario 36: el Salón San David llega a la esquina
  Dado las dos detecciones de la esquina y la fachada oeste del way 1553208790
  Cuando la receta calcula el contorno con la regla de "Contorno propuesto para el salón"
  Entonces el frente mide 19,2 m, con 0,5 m de tolerancia, y su extremo oeste cae sobre la recta de esa fachada
  Y el frente y el cuerpo de atrás forman un solo contorno, sin hueco entre ellos
  Y el contorno no pisa calzadas, veredas, la torre del way 841980685 ni otros edificios
  Y la torre de la esquina es más profunda sobre Belgrano que ancha sobre San Martín
  Y si se confirmó que la detección de 17 m² no existe, no se dibuja
  Y si alguna medida o distancia no se cumple, el bake se detiene con un mensaje que nombra el salón
```
Del ajuste de la catedral:
```
Escenario 37: la catedral se separa del resto de su bloque
  Dado el único edificio del mapa que contiene el punto "Maria Auxiliadora" de OpenStreetMap
  Cuando la receta lo parte con la regla de "Cómo se separa el ala del resto"
  Entonces el frente del ala mide 12,5 m y su costado oeste 45 m, con 0,5 m de tolerancia
  Y el ala y el resto suman la superficie del bloque original, sin hueco ni superposición
  Y la torre queda dentro del ala, en el extremo este del frente sobre San Martín
  Y el resto conserva el patio, la altura, el material y el color que tenía, de cerca y de lejos
  Y al tocar el ala aparece "Catedral María Auxiliadora", y al tocar el resto no
  Y el modelo no se superpone con el resto, con el way 187764267 ni con veredas o calzadas
  Y registry/map.json dice que la separación y la torre son estimadas
  Y si el punto falta, no cae en un solo edificio o una medida no se cumple, el bake se detiene con un mensaje que nombra la catedral
```
```
Escenario 28: lo estimado se dice estimado
  Dado los modelos y el sector de techos turquesas
  Cuando se leen registry/map.json y "About"
  Entonces hay un registro propio de clase "simulated" que dice que alturas, formas y colores son estimados a partir de fotos y conocimiento local
  Y dice que el contorno es de OpenStreetMap, salvo el frente del Salón San David, su unión con el cuerpo de atrás y la ochava de la Municipalidad, que son estimados, y la glorieta, que no va sobre su contorno
  Y dice que la glorieta está en el centro de los senderos de OpenStreetMap y que su tamaño es estimado
  Y dice que el lado del frente de cada museo es conocimiento local, y que sus ventanas y el segundo hastial de Artes Visuales son estimados
  Y dice que de la Dirección de Turismo el contorno y el nombre salen de OpenStreetMap, que su frente a Mitre y su tipo de techo son conocimiento local, y que alturas, medidas y aberturas son estimadas sin foto
  Y dice que las puertas de Artes Visuales y de Turismo son estimadas
  Y, si entra el césped del predio, tiene un registro propio de clase "simulated"
  Y en el tramo 15 suma como estimada la separación de la catedral
  Y "About" lo dice en inglés y en palabras simples
  Y ningún archivo incluye las fotos, enlaces a ellas ni nombres de personas
```

Del ajuste del 2026-12-27 (tramos 12, 16 y 17):
```
Escenario 40: las gradas de los dos estadios
  Dado las dos gradas de Huracán y las seis de Racing, ubicadas por su way de OpenStreetMap
  Cuando se genera el mapa
  Entonces cada una reemplaza a su bloque y no queda ninguno superpuesto
  Y sus escalones suben alejándose de la cancha de su estadio
  Y solo la del sudoeste de Huracán y la central de Racing tienen techo, con franjas rojas y blancas alternadas y aire entre la grada y el techo
  Y las ocho son blancas, y las seis sin techo llevan una sola franja roja, a lo largo de todo el borde superior
  Y la franja se ve roja desde arriba y desde la cancha, de cerca y a media distancia
  Y el rojo es el tinte 10 que ya tiene el motor, y ningún archivo del motor cambia
  Y ningún vértice sale más de 1,5 m del contorno ni cae sobre una cancha
  Y el punto más alto coincide con el valor anotado, con 0,5 m de tolerancia
  Y al tocarlas aparece "Estadio de Huracán" o "Estadio de Racing"
  Y ningún otro edificio cambia, y repetir el bake da el mismo resultado
  Y si un way falta o no coincide con un solo edificio del mapa, el bake se detiene con un mensaje que nombra el estadio
```
```
Escenario 41: las canchas de los estadios y sus vecinas se ven enteras
  Dado las canchas 1360447664 y 261740900, de Huracán, y 261755887 y 261755891, de Racing
  Cuando se genera el mapa
  Entonces cada una tiene su superficie de cancha y ningún edificio, grada ni copa de árbol encima
  Y el suelo base no la tapa: medido cada 1 m, queda por debajo de la cancha
  Y la detección 5240c007-6cbe-4919-bc4b-7ee63415d05c no se dibuja, y la 261755891 conserva sus líneas y arcos
  Y el tramo 12 no agrega edificios falsos a exceptions.json: los seis que había siguen, y el séptimo lo suma el tramo 17
```
```
Escenario 42: el Centro Astronómico tiene forma propia
  Dado el way 524691617 de OpenStreetMap
  Cuando se genera el mapa
  Entonces el modelo reemplaza a su bloque, sin nada superpuesto
  Y tiene los rasgos de la columna "Se verá", con la cúpula como punto más alto, a 13 m con 0,5 m de tolerancia
  Y el frente curvo y la entrada quedan del lado opuesto a la laguna, y la cúpula a la derecha visto de frente
  Y ninguna pared lleva las ventanas del motor
  Y ningún vértice sale más de 1,5 m del contorno
  Y al tocarlo sigue apareciendo el nombre de OpenStreetMap, que no está escrito en ningún archivo del repositorio
  Y ningún otro edificio cambia, y repetir el bake da el mismo resultado
  Y si el way falta o no coincide con un solo edificio, el bake se detiene con un mensaje que nombra el Centro Astronómico
```
```
Escenario 43: el Centro de Encuentro tiene forma propia
  Dado las cinco detecciones de "Contorno del Centro de Encuentro", por su identificador de Overture
  Cuando se genera el mapa
  Entonces el modelo las reemplaza y no queda ninguna dibujada aparte
  Y hay un bloque azul de techo blanco, un cuerpo curvo de techo casi negro, un tramo verde, un cilindro rosa y uno verde suelto
  Y el techo hundido del cilindro rosa lleva el mismo casi negro que el cuerpo curvo, y ninguna otra pieza que deba verse clara lo lleva
  Y la base del cilindro rosa y el muro sur llevan la misma piedra: un color del motor más cálido y marrón que el gris de las primeras capturas
  Y la curva se aparta unos 6 m de la cuerda, con 0,5 m de tolerancia
  Y hay un anillo bajo de pared crema, con aberturas verticales y techo claro por debajo del borde
  Y el anillo toca la cara este del cuerpo curvo, sin hueco, es más bajo que él y no toca ninguna otra pieza
  Y el anillo usa colores que el motor ya tenía, no uno de los tres nuevos
  Y el cuerpo curvo corre pegado al lado este del bloque azul, sin hueco, desde unos 20 m al norte de su esquina sudeste, con 1 m de tolerancia
  Y el cuerpo curvo no se mete en el bloque azul: sus contornos se tocan sin superponerse, con 0,1 m de tolerancia
  Y el cuerpo curvo toca también el cilindro rosa y el tramo verde, sin hueco, y el cilindro verde no toca nada
  Y la detección 428a8d52…, de 27 m², no se dibuja, y en su lugar no hay ningún edificio
  Y las alturas coinciden con los valores anotados, con 0,5 m de tolerancia
  Y el modelo no pisa calzadas, veredas ni otros edificios, y los galpones del este no cambian
  Y al tocarlo aparece "Centro de Encuentro Trelew Laguna"
  Y repetir el bake da el mismo resultado
  Y si falta una detección, el bake se detiene con un mensaje que nombra el Centro de Encuentro
```
```
Escenario 44: colores de pared y techo casi negro, mínimos y sin efecto en otras ciudades
  Dado los tres tintes de pared nuevos y el techo casi negro en web/src/engine/buildings.ts
  Cuando se lee el diff del tramo 17 y se corren typecheck, tests y build de las tres ciudades
  Entonces cambian 5 líneas de código o menos en total, paredes y techo juntos, y ningún otro archivo del motor
  Y la persona responsable vio ese diff y lo aprobó antes del commit: con el techo casi negro, lo vuelve a ver
  Y el rosa es vec3(1.6,.39,.42), aprobado el 2026-12-28, y azul y verde no cambian
  Y el techo casi negro es más oscuro que cualquier otro color de techo del motor, y neutro: ni rojizo ni azulado
  Y si lleva un número propio, ese tinte cambia solo el techo, y los tres de pared solo la pared
  Y si lo lleva uno de los tres de pared, los otros dos cambian solo la pared, y las piezas que necesitan techo claro lo llevan aparte
  Y los tintes que ya existían, incluidos los de techo, no cambian
  Y el diff no nombra ninguna ciudad ni lugar, y ninguna otra ciudad usa los números nuevos
  Y si el cambio pasa el límite, el Builder para y la persona responsable decide
```
```
Escenario 45: lo estimado de los cuatro lugares se dice estimado
  Dado los tramos 12, 16 y 17
  Cuando se leen registry/map.json y "About"
  Entonces dicen que alturas, formas y colores son estimados a partir de fotos y conocimiento local
  Y que los contornos de las gradas y del Centro Astronómico salen de OpenStreetMap
  Y que las gradas blancas con detalles rojos son conocimiento local, y el lugar de la franja roja es estimado
  Y que el contorno del Centro de Encuentro es estimado, una versión modificada de datos de Google Open Buildings (CC BY 4.0) a través de Overture, y que su nombre es conocimiento local
  Y que el cuerpo curvo y el anillo crema no están en ninguna fuente abierta: su lugar, forma y medidas son estimados a ojo
  Y "About" lo dice en inglés y en palabras simples
  Y ningún archivo incluye las imágenes, sus rutas, enlaces a ellas ni nombres de personas
```

### Escultura de dinosaurio (tramo 19)
**Aprobado el 2026-12-28.** Las medidas de la figura se toman sobre sus piezas, antes del redondeo de los tiles.
```
Escenario 46: la figura se reconoce como un Carnotaurus
  Dado el modelo de la escultura y sus valores en bake/models.json
  Cuando se generan sus piezas
  Entonces la figura mide 7,5 m de largo, con 0,2 m de tolerancia, y 2,6 m de los pies al punto más alto, con 0,15 m
  Y tiene dos patas con pie, apoyadas en la base con 0,07 m de tolerancia, y ninguna otra parte de la figura toca la base
  Y el eje del cuerpo se inclina 20 grados o menos respecto de la horizontal
  Y la cola mide entre el 45 y el 55 % del largo total y más del triple que el cuello, y queda toda a 1 m o más sobre la base
  Y la cabeza tiene dos cuernos encima de la línea de los ojos, uno a cada lado, que sobresalen entre 0,2 y 0,3 m
  Y hay aire entre las dos mandíbulas, con una abertura de 20 grados o más
  Y tiene dos brazos de 0,6 m o menos, más cortos que un tercio de la pata
  Y cuerpo, cuello, cabeza, cuernos, brazos y cola son simétricos respecto del plano vertical del animal, con 0,02 m de tolerancia
  Y las dos patas tienen los mismos largos por tramo, aunque una va más adelantada
```
```
Escenario 47: la malla está bien construida y es liviana
  Dado las piezas de la figura y de la base
  Cuando se revisan como quedan escritas en los tiles, en pasos de 1/16 m
  Entonces cada pieza está cerrada: cada arista pertenece a dos triángulos, y ninguno tiene superficie cero
  Y ninguna pieza está suelta: cada una toca o atraviesa otra, y todas quedan unidas a la base
  Y ninguna pared lleva las ventanas del motor
  Y figura y base suman 1.500 triángulos o menos de cerca (b) y 400 o menos a media distancia (m)
  Y en m se conservan cuerpo, cabeza, patas, cola y base, y en el nivel más lejano (l) no se dibuja
```
```
Escenario 48: está en su lugar y no pisa nada
  Dado las coordenadas que dio la persona responsable
  Cuando se genera el mapa
  Entonces el centro de la figura queda a menos de 0,5 m de ese punto y la cabeza mira al rumbo anotado
  Y la figura entera y la base, vistas desde arriba, caen en tierra: no pisan agua, senderos, calzadas, veredas ni edificios
  Y ninguna copa de árbol las toca
  Y la base se apoya en el punto más alto del terreno bajo ella y sigue hacia abajo, sin aire entre la base y el suelo
  Y ningún edificio ni modelo anterior cambia, y repetir el bake da el mismo resultado
  Y si pisa algo o cae en el agua, el bake se detiene con un mensaje que nombra la escultura, y no se la corre a ojo
```
```
Escenario 49: color óxido parejo, mínimo y sin efecto en otras ciudades
  Dado el tinte nuevo en web/src/engine/buildings.ts
  Cuando se lee el diff del tramo 19 y se corren typecheck, tests y build de las tres ciudades
  Entonces cambian 5 líneas de código o menos, y ningún otro archivo del motor
  Y la persona responsable vio ese diff y lo aprobó antes del commit
  Y el tinte da el mismo color base a las caras que miran hacia arriba y a las paredes, sin franjas ni manchas del motor
  Y es un óxido: el rojo es más del doble que el azul, y el verde queda entre los dos
  Y toda la figura lleva ese tinte, y la base no: usa la piedra que el motor ya tiene, marrón en los costados y gris en la cara de arriba
  Y no tiene luz propia de noche
  Y los tintes que ya existían no cambian, el diff no nombra ciudades ni lugares y ninguna otra ciudad usa el número nuevo
  Y si el cambio pasa el límite, el Builder para y la persona responsable decide
```
```
Escenario 50: el nombre aparece y lo estimado se dice estimado
  Dado el mapa generado, registry/map.json y city.json
  Cuando se toca la escultura o su base
  Entonces aparece "Escultura de dinosaurio (Carnotaurus)"
  Y el texto de la ficha no afirma que todos los contornos salen de OpenStreetMap y Overture
  Y el registro, de clase "simulated", y "About", en inglés y en palabras simples, dicen que es un diseño propio y simplificado de un Carnotaurus, no una réplica de la escultura
  Y dicen que el tamaño se estima suponiendo que es de tamaño natural, que base, color y orientación son estimados, y que el lugar y la especie son conocimiento local
  Y ningún archivo incluye imágenes, sus rutas, enlaces a ellas ni nombres de personas
```
También valen para este tramo el 20 (con `buildings.ts` como única excepción) y el 32, con antes y después. Son de revisión manual el parecido del 46, la aprobación del diff del 49 y las capturas.

### Calles sin cortes en toda la ciudad (tramo 20)
```
Escenario 51: el terreno no tapa el pavimento
  Dado el mapa generado con el paso nuevo
  Cuando se comparan alturas cada 2 m en toda la ciudad y, además, cada 0,5 m en las cuatro zonas de ejemplo
  Entonces en toda la ciudad, y no solo en esas zonas, calzadas, veredas y senderos quedan por encima del suelo base en todos los puntos, y a 0,3 m de él como máximo
  Y en los tiles lejanos, medidos cada 8 m, también quedan por encima, y a 1 m como máximo
  Y vale en todo el ancho, no solo en el eje
  Y donde se tocan dos triángulos del mismo tramo de calle, sus alturas difieren 0,22 m o menos de cerca, y en las capturas no se ve suelo entre ellos
  Y quedan fuera de esta regla los tableros de los puentes y lo que no tiene suelo debajo, que se conserva
```
```
Escenario 52: el pavimento sigue entero al pasar de un tile a otro
  Dado una calle que cruza el borde entre dos tiles, y otra que corre pegada a él
  Cuando se genera el mapa
  Entonces en cada punto de esas calles los dos tiles que lo cubren dibujan el mismo material encima
  Y ninguna vereda tapa una calzada del tile vecino
```
```
Escenario 53: solo cambia el pavimento
  Dado el mapa de antes y el de después, hechos con los mismos datos
  Cuando se comparan
  Entonces suelo base, relieve, edificios, árboles, canchas con sus líneas y arcos, puentes y agua son iguales
  Y si algo ya cambia al repetir el bake sin el paso nuevo, como los tiles l, se compara contra esa repetición
  Y del pavimento cambian la altura y la división en triángulos, de cerca y de lejos
  Y fuera de la franja que se suma en los bordes de los tiles, el contorno visto desde arriba, el tipo de vía y el orden de dibujo del pavimento no cambian, con 0,1 m de tolerancia
  Y las líneas pintadas siguen en su lugar
  Y ningún archivo del motor cambia, y repetir el bake da el mismo resultado
```
```
Escenario 54: el peso se conoce y tiene tope
  Dado el mapa de antes y el de después
  Cuando se suma el peso de los tiles comprimidos
  Entonces ESTADO.md dice los dos totales, la diferencia, los triángulos y la memoria que ocupan los tiles de cerca
  Y el antes es 7.621.229 bytes
  Y si el total sube más de un 25 % (pasa de 9.526.536 bytes), el Builder para y la persona responsable decide
```
```
Escenario 55: la receta no alcanza o la causa es otra
  Dado un corte que sigue a la vista, o que viene de un puente o de un hueco de OpenStreetMap
  Cuando el Builder lo comprueba
  Entonces no toca el motor ni inventa una calle
  Y si es del motor, para y avisa con capturas
  Y si es de los datos, lo anota en ESTADO.md con su lugar
```

### Colores de techo
```
Escenario 29: tintes nuevos, mínimos y sin efecto en otras ciudades
  Dado los tres tintes nuevos en web/src/engine/buildings.ts
  Cuando se lee el diff y se corren typecheck, tests y build de las tres ciudades
  Entonces cambian 5 líneas de código o menos
  Y la persona responsable vio ese diff y lo aprobó antes del commit
  Y no nombra ninguna ciudad ni lugar
  Y los tintes que ya existían y los estilos no cambian
  Y ninguna otra ciudad usa los números nuevos
  Y el archivo es el único del motor que cambia en toda la etapa
```
```
Escenario 30: casas con techo turquesa
  Dado el sector entre Donald Borsella, San David y Mario Abel Amaya
  Y las manzanas del otro lado de Mario Abel Amaya y las que están junto a Manuel Porcel de Peralta
  Y los límites trazados sobre calles de OpenStreetMap, confirmados por la persona responsable en las capturas
  Cuando se genera el mapa
  Entonces los edificios de menos de 500 m² con su centro dentro del sector tienen techo turquesa, de cerca y de lejos
  Y los de afuera no cambian
  Y la forma y la altura de esas casas no cambian
```

### Barrios
```
Escenario 6: barrios válidos
  Dado areas.geojson
  Cuando se lee el archivo
  Entonces es una FeatureCollection de Polygon o MultiPolygon en longitud y latitud
  Y están los 36 barrios de la lista, una vez cada uno, y ninguno más
  Y cada barrio es un solo polígono, sin partes sueltas ni huecos internos
  Y todos los vértices caen dentro de "bounds" y los anillos están cerrados
```
```
Escenario 7: el centro sigue siendo zona urbana y los barrios no se pisan
  Dado que areas.geojson reemplaza el círculo de 2,5 km que usa el motor si falta el archivo
  Cuando se prueban la Plaza Independencia y una grilla de puntos cada 100 m
  Entonces la plaza cae dentro del Centro
  Y ningún punto cae en más de un barrio
  Y los seis barrios armados cubren la misma superficie que las relaciones de las que salen, con 0,1 ha de tolerancia
  Y los edificios en zona urbana no bajan de los 37.625 del círculo, y ESTADO.md dice cuántos son y cuántos del círculo quedan fuera
```
```
Escenario 8: límite de barrio sin fuente oficial
  Dado un barrio cuyo contorno sale de relaciones de OpenStreetMap, enteras, unidas o cortadas por una calle
  Cuando se revisa su ficha en areas.geojson
  Entonces tiene "approximate": true y "source" con todas las relaciones usadas
  Y si se unió o cortó, dice cómo, con la calle, y que lo confirmó el conocimiento local
  Y cada vértice sale de una relación o de una calle de OpenStreetMap, con 1 m de tolerancia
  Y ningún archivo incluye el plano de barrios, un enlace a él ni coordenadas tomadas de él
  Y la persona responsable lo revisó antes del commit
  Y registry/map.json y "About" dicen que los contornos son aproximados, que no son límites oficiales y que algunos se ajustaron por conocimiento local
```
```
Escenario 9: los barrios se ven
  Dado el mapa generado con areas.geojson
  Cuando se lee meta.json y se abre el mapa
  Entonces "hoods" tiene los mismos nombres que areas.geojson
  Y las etiquetas se leen con sus tildes, y ningún barrio sale con dos etiquetas
  Y no aparecen Los Olmos, San José, Los Sauces ni 12 de Octubre, ni como etiqueta ni en la lista
  Y la etiqueta San David aparece una sola vez, dentro de su contorno
  Y en 375, 768 y 1280 px las etiquetas no se pisan, y la lista "Neighborhoods" se recorre entera sin desplazamiento horizontal
```

### Materiales
Para los edificios conocidos que no tienen modelo propio.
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
  Y ninguna regla alcanza a los edificios con modelo propio
  Y en el navegador ese edificio se ve con el material elegido
```
```
Escenario 12: edificio sin nombre o sin material confirmado
  Dado un edificio que no tiene nombre en los datos, o cuyo material no está confirmado con una foto o por la persona responsable
  Cuando se preparan las reglas
  Entonces no se agrega una regla ni un modelo para él, salvo el Salón San David, que se ubica por identificador (escenario 33)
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
Escenario 32: capturas antes del commit
  Dado un tramo del 2 al 10, o el 12, 15, 16, 17 o 20, terminado y con los checks en verde
  Cuando se pide la aprobación
  Entonces la persona responsable recibe capturas propias de todo lo que cambió, de cerca y a media distancia, y del antes si ayuda a comparar
  Y en los tramos 12, 16, 17 y 20 el antes y el después van siempre, de cada edificio o lugar y desde el mismo ángulo
  Y no hay commit hasta que las aprueba
  Y las correcciones de altura, forma o color que pida se aplican y se vuelven a mostrar
  Y las capturas no se suben al repositorio
```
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
  Y en los tramos 6 y 17, además, web/src/engine/buildings.ts y ningún otro del motor
  Y no hay claves, datos personales, mapas generados, imágenes de referencia ni menciones privadas
```

Son de revisión manual los escenarios 1, 3, 12, 14, 15, 18, 32 y 35, y el parecido del 26, el 30 y el 39 con las fotos. Lo que necesita el mapa generado (2, 4, 9, 11, 21 a 26, 30, 31, 33, 34 y 36 a 38) va en tests que se saltan si no hay mapa de Trelew, como hace el motor, o en una comprobación anotada en `ESTADO.md`.

Del ajuste de los tramos 12, 16 y 17: el parecido del 40, el 42 y el 43 con las imágenes, y la aprobación del diff del 44, son de revisión manual. El 40 a 43 se comprueban con el mapa generado, con la misma regla.

### Notas para construir los tramos 12, 16 y 17
- **Franja roja de las gradas:** el tinte 10 solo pinta las caras que el motor toma por techo, las que miran bastante hacia arriba (`buildings.ts`, líneas 32 y 35). Una pared, un frente de escalón o un respaldo vertical no pueden ir en rojo sin tocar el motor. Por eso la franja va en el borde superior, como una pieza angosta inclinada unos 45 grados hacia la cancha: cuenta como techo y se ve también de frente. Estilo 0 con tinte 10; el resto de la grada, estilo 0 con tinte 9. Está leído, no probado: si inclinada no se ve bien, va plana sobre el último escalón.
- **La franja a media distancia:** tiene que ir también en el nivel `m`. Ancho de partida, 0,6 m; se ajusta sobre las capturas.
- **Ubicar por way:** `bake/models.py` busca los edificios por nombre (`places`), y las gradas no tienen. La búsqueda por way ya existe para el salón (`sources` y `_matcher`): se amplía, sin cambiar los nueve modelos aprobados. Pide que Overture traiga ese edificio como de OpenStreetMap: se comprueba primero.
- **Una entrada por grada** en `models.json`, con el way de la cancha a la que mira. `build()` toma una altura de suelo por modelo; así cada grada se apoya en su terreno.
- **Materiales:** para lo blanco y plano sirve el estilo 0 con tinte 9. El estilo 8 oscurece las caras planas de arriba (`buildings.ts`, línea 70). Las franjas del techo son piezas separadas, con tintes 10 y 9.
- **De lejos:** los niveles `m` y `l` solo llevan las piezas marcadas para eso. Tienen que conservar las franjas, la cúpula y los cilindros de color.
- **Suelo sobre las canchas:** primero se mide. Solo si alguna queda tapada se aplica la técnica del tramo 3 en `bake/pitches.py`, sin agregarle líneas ni arcos. Si no alcanza, se para y se muestra.
- **Recorte de OpenStreetMap:** si el que usa el mapa no trae estos ways, se para y se avisa. Cambiarlo puede mover otras partes de la ciudad.
- **Varias detecciones, un modelo:** `build()` ya reemplaza varios bloques juntos, si están en el mismo tile de 1 km. Según las coordenadas, los cinco del Centro de Encuentro lo están.
- **Anillo crema del Centro de Encuentro:** es una pieza más del mismo modelo, no un edificio aparte. Pared con el crema de la piedra que ya usan Artes Visuales y Turismo (`ARTS` y `TOURISM` en `bake/models.py`), aberturas como piezas oscuras y techo claro con el tinte 9. No suma tintes ni líneas en `buildings.ts`. De lejos conserva el volumen; las aberturas pueden perderse.
- **Techo casi negro del Centro de Encuentro (tercer ajuste).** Leído en el código, no probado:
  - El tinte ocupa un byte entero (0 a 255) en los tiles, y `bake/models.py` ya lo escribe sin pasar por `tools/`. El sombreado usa 1, 2, 3, 5, 6 y 9 a 15. El 4, el 7, el 8 y del 16 en adelante no pintan nada, y ninguna ciudad los usa.
  - **Vía A:** un tinte propio que cambie solo el techo, por ejemplo el 16, en una línea junto a las de los tintes 10 a 15. Sumaría 2 líneas en total.
  - **Vía B:** que uno de los tres tintes de pared pinte también el techo oscuro, sin número nuevo. En el modelo, los techos del bloque azul, del tramo verde y del cilindro verde ya van como piezas aparte. El borde superior del cilindro rosa no: lleva el tinte 13 y se oscurecería con él.
  - El Builder elige entre las dos y anota por qué. Mide primero; si ninguna cumple el escenario 44, para y avisa. No busca una tercera vía sin preguntar.
  - Un color de techo solo se ve en las caras que miran bastante hacia arriba (`up>.32`). La bóveda es baja y debería entrar entera: se comprueba.
  - El techo curvo y el disco se conservan en los niveles `m` y `l`.
- **Piedra de la base y del muro sur (tercer ajuste):** hoy es el estilo 6, que con el byte de color del modelo (`MEETING`) sale gris. Candidatos que ya están en el motor: el marrón del estilo 2, el marrón claro del estilo 4 o el del estilo 6; los dos últimos piden otro byte. Cambiar `MEETING` mueve también el anillo y los demás tonos: si hace falta otro byte, va solo en esas piezas y sin cambiar los demás modelos. No se imita la textura. Se elige sobre las capturas, de día y de noche.
- **Anillo en sombra (tercer ajuste):** se prueba con los cremas que ya tiene el motor, por ejemplo uno más claro del estilo 3, sin líneas nuevas en `buildings.ts` y sin encender la luz de local de noche. Si en sombra sigue sin leerse crema, se deja como está y se anota en `ESTADO.md`.
- **Tests del motor:** el escenario 20 admite `buildings.ts` solo en la rama del tramo 6, y el 29 busca los números 10 a 12. El tramo 17 suma su rama y los números nuevos, sin aflojar lo que ya controlan. Cada tramo suma su rama a la lista del 20.

### Notas para construir
- **Quitar edificios:** `building.parquet` se reutiliza entre bakes. La receta guarda aparte el original de Overture y rehace el recortado desde él. Va antes de `canopy.py`, que usa los edificios como obstáculos.
- **Canchas desde detecciones:** se suman a la capa `area` como `pitch` en los datos que usan los árboles y en `layers.pkl`, sin tocar `layers.osm.pkl`. La huella se lee de Overture en cada bake: al repo va solo el identificador. Antes de usarla se comprueba en la documentación de Overture y de Google Open Buildings la licencia y la atribución exactas.
- **Cementerio:** el material se cambia en `layers.pkl`, nunca en `layers.osm.pkl`. Se compara en el navegador qué material claro queda mejor. Al dejar de ser "cemetery" pierde los árboles al azar del motor y quedan los de la fuente de copas.
- **Líneas de las canchas:** el material de pista solo pinta blanco cerca de su eje y en parte de su recorrido; se fijan esos dos atributos en un valor que dé siempre blanco y no encienda sus luces de noche. Se mira de día y de noche.
- **Terreno en las canchas:** el suelo base y las superficies toman la altura del mismo relieve, pero se dividen en triángulos distintos, y entre vértices no coinciden (`bake.py`, función `drape`). Una salida es partir la superficie de la cancha con los mismos triángulos del suelo base y subirla unos centímetros. No se toca `height.bin` ni el suelo base.
- **Paredes de ladrillo sin ventanas del motor:** el motor las repite según la altura guardada en cada vértice (`buildings.ts`, `vH`). El paso propio puede fijar ese valor para que una pared salga lisa y poner solo las aberturas del modelo. Está leído, no probado: si no se ve bien, quedan las ventanas del motor.
- **Arcos:** si al quitar el edificio del sudeste ese tile de edificios queda vacío, el paso lo crea y lo suma a `meta.json`.
- **Modelos:** el paso propio va después de `world.sh` y termina corriendo `codec.py`, que recalcula la versión del mapa: sin eso, los navegadores muestran tiles viejos. Actualiza los tiles de cerca (`b`), medios (`m`) y, si corresponde, lejanos (`l`), y la ficha del edificio (`info` y nombre).
- **Precisión:** los tiles guardan posiciones cada 6 cm; las piezas pegadas a una pared se separan 15 cm o más para que no parpadeen.
- **Techos turquesas:** se cambia el tinte de los edificios ya generados. No se les pone nombre para usar `landmarks`, porque aparecería en su ficha. El sector va en un archivo de `bake/`, sobre ejes de calles de OpenStreetMap, con `"approximate": true`.
- **Ramas en los tests:** el escenario 20 de `reconocible.test.ts` solo corre en las ramas que enumera. Cada tramo suma la suya, y el 6 admite su archivo del motor.
- **Receta propia:** hace las descargas, completa los datos intermedios y llama a `world.sh`. Parte siempre de los originales descargados, para que repetir el bake no duplique. Usa las dependencias de `tools/bake/requirements.txt`, sin sumar otras.
- **Árboles estimados:** la superficie plantable es la del polígono sin los obstáculos del escenario 21. Los límites (10 y 100 por hectárea, 8 m) son una propuesta a criterio, no salen de un relevamiento. La altura es la mediana de los árboles de la fuente en ese polígono. La posición se calcula con una semilla fija.
- **Espacios verdes ralos:** por debajo de 10 árboles por hectárea no se agrega ningún estimado: quedan con lo que den los datos. Si la persona responsable sabe que un lugar es más ralo o más arbolado de lo que resulta, se anota como excepción en un archivo de `bake/`, por su nombre en OpenStreetMap y con el motivo; un ralo no recibe estimados y un arbolado los recibe aunque no llegue al mínimo, con la mediana de altura de toda la ciudad si no tiene árboles propios.
- **Predio de Artes Visuales y Turismo, en 10 archivos:** la excepción va en `exceptions.json`, en la lista `wooded` que ya existe, con los cuatro ways, motivo y confirmación. `green.read()` arma el polígono y lo devuelve con las demás áreas; `estimate()` ya admite un lugar de `wooded` sin el mínimo. Así no cambia `canopy.py`, que sería el archivo 11. Es una lectura del código, sin probar. Un extracto de prueba sin esos ways tiene que poder leerse sin que el bake se detenga.
- **Efecto de tratarlo como área verde:** dentro del predio la fuente de copas pasa de 6 a 4 m entre árboles, como en las plazas, y puede sumar alguno detectado.
- **Veredas del predio:** `obstacles()` cubre la calzada más 1 m, y el motor dibuja la vereda hasta 1,8 m más allá de la calzada. El retiro va en el polígono del predio, no en `blockers()`: ahí movería los árboles de las plazas ya aprobadas. Se comprueba contra lo dibujado.
- **Orden de los árboles:** se plantan antes de `world.sh`, y `models.py` quita después los que invaden un edificio o su franja, como en la glorieta. En el predio, los estimados ya evitan ese lugar; se informa cuántos se plantan y cuántos quedan dibujados.
- **Lugar prohibido en el predio:** sale de la misma cuenta que `models.py` (`plan()`, su `clear` y la regla de `_clear_trees`: medio alto de copa, hasta 6,4 m, más 0,3 m), sin copiar medidas, con unos centímetros de margen por el redondeo de los tiles. `green.py` puede importar `models` dentro de la función: `models` no depende de `green`. Se resta del lugar donde se sortea (`room`), no de la superficie plantable: si se sumara a `blockers()`, bajaría el tope de 31. Solo vale en el predio.
- **Cómo pasa a `estimate()` sin tocar `canopy.py`:** `canopy.py` solo usa `a[2]` de cada área, así que `read()` puede sumar un cuarto elemento. Hay un test que desarma tres: se ajusta a propósito.
- **Árboles que no cuentan para los 31:** los de la fuente y de OpenStreetMap que `_clear_trees` va a quitar. Si uno de OpenStreetMap no trae altura, el motor le da entre 7,5 y 14 m (`bake.py`, 465-469): se toma el peor caso. La cuenta final se comprueba sobre los tiles. Los que se quitan siguen contando para los 8 m.
- **Llegar al máximo:** el sorteo deja huecos sin aprovechar. Si no llega a 31, se rehace el relleno del predio poniendo cada árbol en el punto libre más cercano a los ya puestos, con la misma semilla, y vale el que dé más. Que no queda lugar se comprueba con una grilla de 0,5 m.
- **Césped y árboles:** el paso del césped va después de `canopy.py`, porque `blockers()` no deja plantar sobre `grass`. El material tiene que ser `grass` y no `park`: en `park` el motor dispersa árboles propios. `layers.pkl` se rehace en cada bake, así que repetir no duplica.
- **Césped y tests:** el test del escenario 21 que busca árboles sobre césped dibujado (material 3) tiene que dejar afuera los del predio, y solo para ese material.
- **Césped y comparación de tiles:** sumar una superficie corre la numeración interna de las que siguen, y cambia un byte (`rnd`) en tiles `g` de toda la ciudad. En estos materiales el motor no lo usa para dibujar (`ground.ts`). La comparación lo deja afuera; geometría, material y orden de lo demás tienen que salir iguales.
- **Césped y terreno:** puede quedar mordido por el suelo base, como las canchas. No se toca `bake/pitches.py`, que sería el archivo 11.
- **Puertas:** se usan `_panel` y el estilo madera (`WOOD`), como en los otros modelos. Hoy cada tramo entre postes lleva una ventana: el de la puerta no. En Turismo la cantidad de tramos es par y un poste cae justo en el centro: pasa a impar en los frentes con puerta.
- **Piso de la galería de Turismo:** primero se busca la causa. Una posible es el desnivel: la altura se toma en el centro del frente y el suelo del extremo puede quedar por encima del piso. Si es eso, se sube el piso de Turismo lo mínimo necesario, con la puerta; si hacen falta más de 0,5 m, se para y se muestra.
- **Techo de la Dirección de Turismo:** el pedido es que tenga el estilo de Artes Visuales, con hastial, y desde arriba parece a cuatro aguas. Se combinan: cuatro aguas y un hastial que sobresale al frente. Se reutilizan los faldones, el hastial, la galería y las ventanas de los otros modelos. Lleva número de color propio, del mismo crema y sin brillo de noche.
- **Etiquetas de OpenStreetMap:** las capas del motor juntan parques con predios recreativos (`park`) y bosques con huertos (`wood`) (`osm_extract.py`, 12-19). Para no plantar en canchas ni huertos, la receta lee la etiqueta original del extracto.
- **Relleno del motor:** además, el motor dibuja por su cuenta árboles dispersos en parques y bosques (`bake.py`, 575-609). No pasan por la receta, no se cuentan como estimados del escenario 21 y se informan aparte.
- **Coordenadas:** en `places`, `x` es metros al este y `z` metros al **sur** del centro. `ESTADO.md` anota `y` hacia el norte: la Plaza Independencia es `x` 45, `z` 347. `az` es el rumbo hacia el que mira la cámara.
- **Nombres de lugares:** se comprueba en OpenStreetMap la grafía y la ubicación de todos. En especial Capilla Moria (puede figurar como "Moriah"), Puente Hendre y Shopping Portal Trelew (puede figurar como "Portal Trelew"). Si difieren, la persona responsable elige cómo se muestran.
- **Barrios y alturas:** el motor trata cada barrio como zona urbana, y no se usa `dense` para limitarlo. Cambia el reparto de materiales, suma farolas estimadas y estima 9,8 m en lugar de 8 m para edificios de más de 260 m² sin altura ni tipo conocido. Fuera de los barrios, casi todas las casas chicas salen en "wood".
- **Barrios unidos y etiquetas:** hoy `fixes.py` quita un solo nombre por barrio (`osmName`). Santa Mónica necesita quitar dos: se admite una lista, sin cambiar los que ya funcionan.
- **Un polígono por barrio:** el motor dibuja solo la parte más grande de un contorno (`bake.py`, 668). Al unir relaciones no pueden quedar astillas ni partes sueltas.
- **Techos:** con tinte 0, un edificio de menos de 500 m² en "wood", "brick" o "stone" puede salir con techo a dos aguas. Se mira en el navegador.
- **Test existente:** `trelew.test.ts`, escenario 8, solo admite `bake.json`, `city.json` y `tests`. Cada tramo suma lo que agrega (`bake.sh`, `bake`, `registry`, `areas.geojson`); el resto del control no se relaja.

### Materiales: qué se sabe hoy
Hay fotos de fachada de los edificios con modelo propio. De los demás solo hay vistas desde arriba, que permiten ver techos, no confirmar materiales de pared:

| Edificio | Qué se distingue | Falta |
|---|---|---|
| Shopping Portal Trelew | Techos grandes, gris claro | Foto de fachada |
| Museo Paleontológico Egidio Feruglio | Techo claro, sin detalle | Foto de fachada |
| Teatro Español y Capilla Moria | No se identifican | Foto de fachada |

Las fotos se usan para elegir entre los estilos del motor y no se suben. Con `landmarks` no se elige el color del techo, y no hay un estilo de revoque.

## 4. Requisitos de calidad
- **Accesibilidad:** WCAG AA en lo que se agrega: textos claros, enlaces con nombre propio y nombres de lugares que se entienden sin ver la imagen. Los componentes son del motor y no cambian.
- **Responsive:** panel "Places", etiquetas y "About" revisados en móvil, tablet y escritorio. La vista de apertura tiene versión para teléfono (`view.openPhone`).
- **Rendimiento:** se anota el peso de los tiles antes y después de cada tramo que cambie árboles o edificios, y se prueba en un equipo con tarjeta gráfica.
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

**Tramos 12, 16 y 17:** se marca lo mismo, solo cambios visibles en la home. Ruta `PR` en los tres.

**Riesgos conocidos**
- **Centro de Encuentro:** su contorno se deduce de detecciones parciales, y el cuerpo curvo y el anillo crema se estiman. La forma puede diferir en varios metros de la real.
- **Segundo cambio en el motor:** otra línea propia en `buildings.ts`, que puede dar conflicto al traer mejoras del original. La limita el escenario 44.
- **Estadios:** las gradas están vistas solo desde arriba. Alturas, columnas, escalones y el lugar del rojo se corrigen sobre las capturas.
- **Motor:** es la primera vez que este fork cambia un archivo del original. Se limita a 5 líneas de `buildings.ts`, en un commit propio, para poder rehacerlo o quitarlo si hay conflicto.
- **Formato de los tiles:** el paso propio (líneas, arcos, modelos y techos) depende de un formato interno. Un test comprueba que lo escrito se lee con el decodificador del motor.
- **Parecido:** las formas se estiman de una o dos caras visibles en cada foto; las caras que no se ven quedan simples.
- **Identificadores:** si una versión nueva de Overture cambia los de la lista, el bake se detiene y hay que revisarla. Vale también para las dos detecciones del Salón San David.
- **Salón San David:** unos 170 m² del contorno no están en ninguna fuente abierta: se deducen prolongando líneas de datos abiertos. La forma puede no coincidir con la real en uno o más metros. Se registra como estimado y se corrige si alguien dibuja el edificio en OpenStreetMap.
- **Catedral:** qué parte del bloque es la iglesia se deduce, y es la primera vez que se parte un edificio. El riesgo es que el resto del bloque cambie de aspecto: lo controla el escenario 37.
- **Dirección de Turismo:** se modela sin foto de fachada. Puede no parecerse: se corrige sobre las capturas.
- **Predio con árboles:** el límite es estimado y la excepción abre la puerta a pedir otros. Se acota a este predio, y los árboles se rotulan como simulados. Es posible que con 8 m no entren los 31 fuera de las franjas: vale el máximo.
- **Césped del predio:** la vía está leída, no probada. Si falla, queda afuera sin frenar el tramo.
- **Tramos 4 y 9 en el límite de 10 archivos:** si hace falta otro, se para y se divide. En el 9, lo que se separaría son los árboles del predio.
- **Terreno de las canchas:** la solución propuesta no está probada. Si no funciona, el tramo 3 se detiene (escenario 35).
- **Barrios:** el plano aportado no tiene origen conocido. El riesgo es copiar su trazado sin querer: lo controla el escenario 8. Los contornos pueden no coincidir con los límites municipales, que no se consultaron.
- **Etiquetas y lista de barrios:** con 36 nombres, las etiquetas pueden amontonarse y la lista queda larga en 375 px. Se mira en las capturas. El motor decide cuáles muestra: si no alcanza, se para y se consulta.
- **Zona urbana más grande:** más farolas y otros materiales en unos 10.000 edificios. Se compara el peso de los tiles antes y después.
- **Falsos que quedan:** al no haber regla automática, puede haber otros edificios falsos en la ciudad. Se corrigen a medida que se confirman.
- **Cobertura:** no está comprobado que las fuentes de copas distingan los árboles de vereda, ni qué barrios y edificios tienen nombre en los datos. Cada tramo empieza por consultarlo.
- **Mapa:** en una copia de trabajo sin mapa generado hay que repetir el bake. Si Geofabrik corta la conexión, hace falta otra vez un recorte de OpenStreetMap (ver `ESTADO.md`).
- **Red:** además de los dominios de la spec anterior, los de la fuente de árboles elegida y uno para el geoide, por ejemplo `geographiclib.sourceforge.io`.
- **Cambios del motor original:** la receta propia depende del formato de los datos intermedios. Si el original lo cambia, hay que ajustarla.
- **Aviones:** un `geoidM` con el signo invertido duplica el error. Se compara el método con los valores que ya trae el repo: -28 en Boston y -22 en Seattle.

## 6. Revisores necesarios
- **Código:** sí.
- **Seguridad:** sí: descargas externas en la receta propia, repositorio público, enlaces y licencias.
- **UX y UI:** sí en todos los tramos, salvo el 6: los tintes nuevos no se ven hasta que un edificio los usa.

**Tramos 12, 16 y 17**

| Tramo | Código | Seguridad | UX | UI |
|---|---|---|---|---|
| 12 y 16 | sí | no: sin descargas ni fuentes nuevas; la búsqueda de claves y datos privados va en los checks | sí: ficha y "About" | sí |
| 17 | sí | sí: toca el motor y usa datos de Google Open Buildings en un contorno nuevo | sí | sí |

## 7. Prueba en navegador
`sí`. Capturas del mapa propio en `shots/` (no se suben). En los tramos 2 a 10, 12 y 15 a 17 son obligatorias antes del commit (escenario 32): si no hay navegador, el tramo espera. En los demás queda anotada la revisión manual, que hace falta antes de dar la etapa por terminada.

## 8. Tramos

Cada tramo se hace en una sesión y toca 10 archivos como máximo, contando `ESTADO.md` y, si cambia, esta spec.

**Orden:** 1 a 9, 15 (catedral), 10 y 11, ya mergeados. Después: 12, 16, 17, 19 y 13, también mergeados. Siguen el 20 y, al final, el 14. El 18 entra cuando haya fotos de fachada y no frena a ninguno.

### Tramo 1: comparar y sumar árboles (mergeado)
- **Tipo:** `Nuevo`. **Rama:** `nuevo/arboles-trelew`.
- **Escenarios:** 1 a 3, 5, 20 y 21.
- **Commit:** `bake.sh`, `bake/`, `registry/map.json`, `text.more` en `city.json`, tests, esta spec y `ESTADO.md` con la lista de faltantes.
- Va primero porque es lo más incierto y define si la receta propia funciona.

### Tramo 2: edificios que sobran, canchas y cementerio (mergeado, PR #4)
- **Tipo:** `Arreglo`. **Rama:** `mejora/edificios-faltantes`.
- **Escenarios:** 3, 4, 20, 22 a 25 y 32.
- **Hace:** quita los cuatro edificios falsos, dibuja la superficie de las dos canchas de Victoriano Ayuso, y cambia el suelo y las alturas del cementerio. Todo sobre los datos de entrada: todavía no hay paso después de `world.sh`.
- **No hace:** líneas ni arcos (tramo 3), ni techos turquesas (tramo 10).
- **Commit (10 archivos, en el límite):** `bake.sh`, un archivo nuevo en `bake/`, `bake/canopy.py`, `bake/exceptions.json`, `registry/map.json`, `text.more` en `city.json`, los dos tests, esta spec y `ESTADO.md`.
- La primera parte ya está hecha: no hay edificios ni superficies para sumar. Se conserva en `ESTADO.md` y entra en este commit.
- Los datos ya están medidos ("Zona del cementerio"). El tramo suma a `ESTADO.md` la lista de los 43 edificios grandes sin revisar, y las dos canchas a la lista para completar en OpenStreetMap.

### Tramo 3: líneas y arcos de las canchas
- **Tipo:** `Nuevo`. **Rama:** `nuevo/lineas-de-canchas`.
- **Escenarios:** 5, 20, 23, 25, 31, 32, 34 y 35.
- **Commit (10 archivos, en el límite):** `bake.sh`, un archivo nuevo en `bake/`, `bake/fixes.py`, `bake/exceptions.json`, `registry/map.json`, `text.more` en `city.json`, los dos tests, esta spec y `ESTADO.md`. Si hacen falta otros, se para y se divide.
- **Empieza por el terreno** (escenario 34): si no se resuelve sin tocar el motor, se para ahí (escenario 35).
- Crea el paso propio después de `world.sh`, que usan los tramos 4, 5, 7 a 10 y 15. Va antes de los edificios porque prueba la técnica con formas simples.
- **Suma los pendientes que tocan estos mismos archivos:**
  - Textos de las canchas detectadas, en `registry/map.json` y `city.json`: decir que se dibuja el rectángulo que envuelve la detección, una versión modificada del dato CC BY 4.0, y simplificar la primera frase de ese párrafo de "About".
  - `fixes.py` avisa si una entrada de `falseBuildings` no tiene `confirmed`. Sigue conservando el edificio (escenario 23).
  - El test del escenario 25 pide suelo claro en al menos el 95 % de los puntos medidos del cementerio, no en uno solo.
  - El test del escenario 20 no cuenta los informes locales de `revisiones/`.
  - El control de `drawnHits` pide al menos la mitad de los techos, con una sola constante para los materiales de calle. "Licence" pasa a "License" en `registry/map.json`.

### Tramo 4: Salón San David
- **Tipo:** `Nuevo`. **Rama:** `nuevo/salon-san-david`.
- **Escenarios:** 20, 22, 26 a 28, 32, 33 y 36.
- **Commit (10 archivos, en el límite):** `bake.sh`, un archivo con el paso de los modelos y otro con sus valores estimados en `bake/`, `bake/exceptions.json` (solo si se quita la detección de 17 m²), `registry/map.json`, `text.more` en `city.json`, los dos tests, esta spec y `ESTADO.md`.
- Va solo porque es el más incierto de los tres y, además, crea el paso que usan todos los modelos.
- **Empieza recalculando el contorno** con las coordenadas originales (escenario 36). Si cumple, se modela; si no, se para y se muestra. No empieza hasta que se apruebe este ajuste.
- **No toca `bake/pitches.py`**, para no pasar de 10 archivos: el paso de los modelos trae sus propias piezas, con las normales hacia afuera. Los arreglos de ese archivo quedan en "Pendientes" de `ESTADO.md`.

### Tramo 5: Capilla Tabernacl y Municipalidad
- **Tipo:** `Nuevo`. **Rama:** `nuevo/capilla-y-municipalidad`.
- **Escenarios:** 20, 26 a 28 y 32.
- **Commit (hasta 10 archivos):** `bake/` (paso de los modelos y valores), `registry/map.json` y `city.json` si cambia su texto, los dos tests, esta spec y `ESTADO.md`; más `bake.sh` y `bake/canopy.py` por el pendiente de abajo.
- Van juntos porque los dos tienen nombre y contorno en OpenStreetMap y usan el paso del tramo 4.
- **Suma un pendiente:** descargas de `bake.sh` y `bake/canopy.py` con tiempo de espera, teselas abiertas solo como GeoTIFF y comprobación de su sha256. No va en el tramo 3 para no llevarlo al límite de archivos.

### Tramo 6: colores de techo en el motor (mergeado, PR #8)
- **Tipo:** `Mejora`. **Rama:** `mejora/colores-de-techo`.
- **Escenarios:** 20, 29 y 32.
- **Commit:** `web/src/engine/buildings.ts`, tests y `ESTADO.md`. Nada más, para poder separarlo.
- **Empieza midiendo:** se prepara el cambio, se cuentan las líneas y se le muestra el diff a la persona responsable. Con más de 5 líneas u otro archivo del motor, se para y ella decide.
- Como nada usa todavía los colores, las capturas muestran un techo de prueba que no entra en el commit.

### Tramo 7: Banco de la Nación
- **Tipo:** `Nuevo`. **Rama:** `nuevo/banco-nacion`.
- **Escenarios:** 20, 26 a 28 y 32.
- **Commit:** `bake/`, `registry/map.json` y `text.more` en `city.json` si cambia su texto, tests, esta spec y `ESTADO.md`.
- **Empieza comprobando** qué parte del contorno 821951845 cubre el techo rojo.
- Lleva el ajuste de la spec con la catedral, pero ningún código de ella.
- Es el de forma más compleja: se aprueba sobre capturas antes de seguir con los demás.

### Tramo 8: glorieta de la Plaza Independencia
- **Tipo:** `Nuevo`. **Rama:** `nuevo/glorieta`.
- **Escenarios:** 20, 26 a 28 y 32.
- **Commit:** `bake/`, `registry/map.json` y `text.more` en `city.json` (posición calculada con OpenStreetMap y tamaño estimado), `bake.sh` (solo el comentario de cabecera), tests, esta spec y `ESTADO.md`.
- **Empieza calculando** el centro y el radio del arco de los senderos con las coordenadas originales, y comprobando que el centro coincide con el de la plaza (ver "Ubicación de los edificios de los tramos 7 a 9"). Si no coincide, se para y se muestra.
- El tamaño es estimado (pregunta E, aprobada), con la superficie del way 823661320 como referencia, y no pasa del círculo de los senderos.
- Reemplaza el bloque de ese way, pero no se apoya en su contorno: va en el centro de los senderos.
- Quita los árboles cuya copa cae sobre la glorieta o la tapa de frente (5 en el mapa actual).

### Tramo 9: los dos museos, la Dirección de Turismo y su predio
- **Tipo:** `Nuevo`. **Rama:** `nuevo/museos`.
- **Escenarios:** 2, 20, 21, 26 a 28, 32, 38 y 39.
- **Commit (10 archivos, en el límite):** `bake.sh` (comentario de cabecera y, si entra el césped, la línea que corre `green.py`), `bake/models.py`, `bake/models.json`, `bake/green.py`, `bake/exceptions.json`, `registry/map.json`, `text.more` en `city.json`, `tests/reconocible.test.ts`, esta spec y `ESTADO.md`. Si hace falta otro, se para y se avisa.
- Va todo junto porque los árboles del predio y las franjas despejadas dependen de los dos edificios, y se aprueban en las mismas capturas.
- **Empieza por el predio:** se arma el polígono y se comprueba que cierra, que contiene los dos edificios y cuántos árboles admite. Si no cierra, o no queda ningún árbol entre un edificio y Mitre, se para y se muestra.
- **Capturas de la tercera tanda:** Artes Visuales y Turismo de frente, de cerca (puerta y piso de la galería), a media distancia, de tarde y de noche; el predio desde arriba y a la altura de la calle, antes y después, con árboles y césped.
- Los otros cinco modelos, el Museo Regional y los árboles fuera del predio tienen que salir iguales.

### Tramo 15: catedral María Auxiliadora (va después del 9 y antes del 10)
- **Tipo:** `Nuevo`. **Rama:** `nuevo/catedral`, desde `main` con el tramo 9 mergeado.
- **Escenarios:** 20, 26 a 28, 32 y 37.
- **Commit (hasta 7 archivos):** `bake/models.py`, `bake/models.json`, `registry/map.json`, `text.more` en `city.json`, `tests/reconocible.test.ts`, esta spec si cambia y `ESTADO.md`.
- **Empieza partiendo el bloque** (escenario 37) y mirando la altura del resto. Si no cumple, se para y se muestra antes de modelar.
- Usa el tinte rojo del tramo 6. No toca el motor.
- No empieza hasta que se apruebe este ajuste. Si no se aprueba, se quita sin afectar a los demás.

### Tramo 10: techos turquesas
- **Tipo:** `Mejora`. **Rama:** `mejora/techos-turquesa`.
- **Escenarios:** 20, 28, 30 y 32.
- **Commit:** `bake/`, `registry/map.json`, `text.more` en `city.json`, tests y `ESTADO.md`.
- Depende del tramo 6: si ese cambio no se hace, este se quita.

### Tramo 11: barrios con nombre
- **Tipo:** `Nuevo`. **Rama:** `nuevo/barrios-trelew`.
- **Escenarios:** 6 a 9 y 20.
- **Commit (8 archivos):** `areas.geojson`, `bake/fixes.py`, `registry/map.json`, `text.more` en `city.json`, los dos tests, esta spec y `ESTADO.md`. Si hacen falta más de 10, se para y se divide.
- **Parte de lo construido con los 12**, que está en la rama sin commit. Nueve contornos sirven como están; cambian Centro y Santa Mónica, y Los Olmos pasa a San David.
- **Contornos y cortes aprobados** por la persona responsable el 2026-12-27, sobre un plano hecho solo con OpenStreetMap. El Builder rehace `areas.geojson` con ellos y sigue con el bake.
- **Textos:** el registro y "About" dejan de decir que solo tienen contorno los barrios cercanos a la plaza.
- **Capturas antes del commit** (escenario 32): la lista de barrios, el mapa con los nombres de cerca y de lejos, el panel de barrios y las etiquetas en 375, 768 y 1280 px, y de noche, antes y después.

### Tramo 12: estadios de Huracán y de Racing
- **Tipo:** `Nuevo`. **Rama:** `nuevo/estadios`.
- **Escenarios:** 20, 32, 40, 41 y 45.
- **Commit (7 archivos; 8 si hay que levantar una cancha):** `bake/models.py`, `bake/models.json`, `registry/map.json`, `text.more` en `city.json`, `tests/reconocible.test.ts`, esta spec y `ESTADO.md`; más `bake/pitches.py` solo si el suelo tapa alguna de las canchas.
- **Primera línea propuesta:** `Nuevo: gradas de los estadios de Huracán y Racing`.
- **Empieza comprobando:** que las ocho gradas están en los datos del mapa, que sobre las cuatro canchas no hay edificios y que la detección junto a Racing ya no se dibuja. Si algo no se cumple, se para y se muestra.
- **Capturas, antes y después:** cada estadio desde arriba, a media distancia y de cerca; la otra cancha de Huracán; y cada estadio de noche.

### Tramo 16: Centro Astronómico
- **Tipo:** `Nuevo`. **Rama:** `nuevo/centro-astronomico`, desde `main` con el 12 mergeado.
- **Escenarios:** 20, 32, 42 y 45.
- **Commit (7 archivos):** los mismos del 12, sin `bake/pitches.py`.
- **Primera línea propuesta:** `Nuevo: Centro Astronómico con forma propia`.
- **Empieza por el frente:** qué lado del contorno es y dónde entran la cúpula y el tambor. Si la cúpula de 9 m no entra, se ajusta el tamaño y se avisa en las capturas.
- **Capturas, antes y después:** de frente, con un ángulo parecido al de la foto, desde arriba, a media distancia y de noche.

### Tramo 17: Centro de Encuentro Trelew Laguna
- **Tipo:** `Nuevo`. **Rama:** `nuevo/centro-de-encuentro`, desde `main` con el 16 mergeado.
- **Escenarios:** 20, 22, 23, 32 y 43 a 45.
- **Commit (9 archivos):** los siete del 16, `web/src/engine/buildings.ts` y `bake/exceptions.json`.
- **Primera línea propuesta:** `Nuevo: Centro de Encuentro Trelew Laguna, con sus colores`.
- **Empieza por el motor** (escenario 44): se mide el cambio y se muestra el diff. Después se arma el contorno y se comprueba que cierra. Si algo no se cumple, se para antes de modelar. Hecho y aprobado el 2026-12-28, con tres ajustes.
- **Sigue con:** ajustar el rosa, quitar la detección `428a8d52…`, rehacer el contorno con el cuerpo curvo nuevo y modelar. Hecho el 2026-12-28.
- **Falta (tercer ajuste):** el techo casi negro, que se mide primero; la piedra más cálida; y el anillo crema en sombra. Los tests de los escenarios 43 y 44 se actualizan con esto, sin aflojar lo demás: también el que comprueba que ninguna otra ciudad usa los números nuevos, si se suma uno.
- **Antes del commit:** la persona responsable vuelve a ver el diff del motor, con el techo casi negro, y aprueba las capturas nuevas.
- **Capturas, antes y después:** desde los dos ángulos de las fotos, desde arriba, a media distancia y de noche; y los tres tonos y el anillo crema de cerca, para aprobarlos. Del anillo se confirman el lugar, el tamaño y el techo claro.

### Tramo 19: escultura de dinosaurio (aprobado el 2026-12-28; va antes del 13)
- **Tipo:** `Nuevo`. **Rama:** `nuevo/escultura-dinosaurio`, desde `main` con el 17 mergeado.
- **Escenarios:** 20, 32 y 46 a 50.
- **Commit (8 archivos):** `bake/models.py`, `bake/models.json`, `registry/map.json`, `city.json` (`text.more` y `text.buildingRest`), `tests/reconocible.test.ts`, `web/src/engine/buildings.ts`, esta spec y `ESTADO.md`.
- **Primera línea propuesta:** `Nuevo: escultura de dinosaurio junto a la laguna`.
- **Riesgo:** solo cambios visibles en la home. **Ruta:** `PR`.
- **Revisores:** Código; Seguridad, porque toca el motor y por lo que se publica sobre una obra ajena; UX, por la ficha y "About"; UI.
- **Prueba en navegador:** sí.

**Pasos**
1. **Lugar:** comprobar con los datos que el punto cae en tierra y que figura y base entran sin pisar nada (escenario 48). Si no, se para y se muestra.
2. **Motor:** medir el cambio y mostrar el diff (escenario 49).
3. **Silueta:** construir la figura y mostrar una primera ronda de capturas: perfil por ambos lados, frente y tres cuartos, a la distancia mínima. La persona responsable corrige forma y pose **antes de los revisores**.
4. Textos, tests completos, checks y revisores.
5. **Capturas finales, antes del commit:** perfil por ambos lados, de frente, tres cuartos, desde arriba, a media distancia, con la ficha abierta y de noche; antes y después desde los mismos ángulos. También en 375 px de ancho.

**Notas para construir**
- **No es igual que la glorieta.** La glorieta reemplaza un bloque que sí está en los datos (way 823661320); acá no hay ninguno. `build()` recibe la lista de bloques a quitar y, por lo leído, funciona con la lista vacía. No está probado: se empieza por un test.
- **Niveles:** la glorieta va en `b`, `m` y `l`. Sin bloque que reemplazar, `build()` no dibuja nada en `l`: a esa distancia la figura mide menos de 5 px, así que se acepta.
- **Tamaño de las caras:** los tiles guardan posiciones cada 6 cm y la luz se calcula por cara. Caras de 25 cm o más, salvo cuernos, brazos, mandíbulas y pies. Más triángulos empeoran el resultado.
- **Color:** estilo 0 y el tinte nuevo. El 8 pone grises las caras planas y las ilumina de noche. La base, con `BROWNSTONE` y `WARM_STONE`, como la piedra del tramo 17.
- **Suelo:** sumar este modelo a los que se apoyan en el punto más alto de su contorno.
- **Ficha:** cajas chicas a lo largo de la figura (`_boxes`), para que no responda el agua ni el sendero.
- **Origen de los valores:** el test de `models.json` solo admite `photo` y `local knowledge`. Se suma `anatomy` para las proporciones, solo en este modelo.
- **Texto de la ficha:** `buildingRest` toma la propuesta ya anotada en "Pendientes" de `ESTADO.md` ("estimated for some landmarks"), que estaba para el tramo 13.
- **Riesgo principal:** que a 90 px no se lea como un Carnotaurus. Lo controla el paso 3. Si no se reconoce, se para y se decide, sin agrandarla por cuenta propia.

### Tramo 18: materiales de otros edificios conocidos (antes, el 12; espera fotos)
- **Edificios:** Shopping Portal Trelew, Museo Paleontológico Egidio Feruglio, Teatro Español y Capilla Moria.
- **Tipo:** `Mejora`. **Rama:** `mejora/materiales-edificios`.
- **Escenarios:** 10 a 12 y 20.
- **Commit:** `bake.json`, tests y `ESTADO.md`.
- Necesita antes las fotos de fachada que faltan. Lo que no tenga foto queda pendiente y no frena los demás tramos.

### Tramo 13: vistas, créditos y aeropuerto
- **Tipo:** `Contenido`. **Rama:** `contenido/vistas-y-creditos`.
- **Escenarios:** 13 a 18 y 20.
- **Commit:** `city.json`, `registry/map.json`, tests y `ESTADO.md`.
- **Del tramo 19:** suma a "Places" una vista propia de la escultura, a la distancia mínima del motor (220 m) y de perfil.

### Tramo 20: calles y rutas sin cortes, en toda la ciudad (aprobado el 2026-12-29)
- **Tipo:** `Arreglo`. **Rama:** `arreglo/calles-sin-cortes`.
- **Escenarios:** 5, 20, 32 y 51 a 55.
- **Commit (5 archivos):** `bake.sh`, un archivo nuevo en `bake/`, `tests/reconocible.test.ts`, esta spec y `ESTADO.md`.
- **Riesgo:** cambios visibles en la home. **Ruta:** `PR`. **Prueba en navegador:** sí.
- **Revisores:** Código y UI. Seguridad no: no hay descargas, datos ni dependencias nuevas. UX no: no cambia nada que se use.
- **Empieza por probar** el arreglo C en los tiles del Teatro Español y del Salón San David, y mirarlo dibujado: bordes, rendijas y la unión entre tiles del Teatro. Si ahí no se corrige, para antes de seguir con la ciudad.
- **Capturas, antes y después, mismo ángulo.** Cámara en metros; `z` va hacia el sur:

| Lugar | x | z | dist | az | tilt |
|---|---|---|---|---|---|
| Teatro Español (la vista de "Places") | 30 | 264 | 220 | 0 | 30 |
| Salón San David (la vista de "Places") | 262 | 340 | 220 | 160 | 30 |
| Cancha del sudeste | 3391 | 3758 | 420 | 20 | 45 |
| Norte de Victoriano Ayuso | 1706 | -1420 | 520 | 0 | 45 |
| Rotonda, en el norte, cerca de la Ruta Nacional 3 | 661 | -1939 | 520 | 0 | 50 |
| Ruta de acceso: Ruta Nacional 3 | 3059 | -85 | 500 | 45 | 40 |
| Puente Hendre (la vista de "Places") | 553 | 4901 | 260 | 60 | 32 |
| Barrio San Martín, norte | 115 | -1348 | 450 | 20 | 45 |
| Barrio Primera Junta, oeste | -1903 | 83 | 450 | 20 | 45 |
| Barrio San Benito, sur | 2165 | 2619 | 450 | 20 | 45 |
| De lejos, para los tiles `f` (apertura de teléfono) | 0 | 600 | 6800 | 20 | 32 |

- Los tres barrios son calles residenciales comunes, repartidas por la ciudad. El punto es el de la etiqueta del barrio en el mapa. Sus encuadres no se probaron: si uno no muestra calles, se ajusta antes de sacar el "antes" y se anota. Los demás ya se probaron.
- **Las capturas son una muestra:** lo que decide es el escenario 51, medido en toda la ciudad, de cerca y de lejos.
- **Al terminar:** zip del mapa, que no se sube al repo, y peso antes y después.

### Tramo 14: descripción
- **Tipo:** `Contenido`. **Rama:** `contenido/descripcion-trelew`.
- **Escenarios:** 19 y 20.
- **Commit:** `description` en `city.json`, tests y `ESTADO.md`.
- Empieza cuando la persona responsable está conforme con los anteriores, incluidos el 15, el 16 y el 17. El 18 no lo frena. El texto se propone y se aprueba en ese momento; hasta entonces queda la descripción genérica.

## 9. Preguntas abiertas
**De lo ya aprobado:** ninguna.

**Del ajuste del tramo 20.** Contestadas por la persona responsable el 2026-12-29:
1. **Alcance:** toda la ciudad, de cerca y de lejos. Las zonas que nombró eran ejemplos.
2. **Arreglo:** el C, con los senderos peatonales incluidos.
3. **Peso:** acepta cerca de un 18 % más, con tope del 25 % (1,9 MB). Si se pasa, se para y decide.
4. **Escalón de los puentes:** queda fuera. Se mira en la captura del Puente Hendre y, si se nota, va aparte.
5. **Autos con volumen:** salen de esta etapa, para no tocar el motor ni arriesgar que acepten Trelew en el mapa mundial.

**Del ajuste del tramo 19.** Contestadas el 2026-12-28: se aceptaron las cinco propuestas.
1. **¿Hacia dónde mira la cabeza?** Propuesta: al sur, hacia la laguna. Es una deducción; después se cambia con un solo número.
2. **¿Cómo es la base?** Propuesta: 1,5 m de alto, 8 m de largo y 3 m de ancho, con una curva suave. Todo estimado.
3. **¿Qué nombre lleva?** Propuesta: "Escultura de dinosaurio (Carnotaurus)": se entiende sin conocer la especie y la dice.
4. **¿Vale el punto como conocimiento propio?** Las coordenadas no están en una fuente abierta. Propuesta: registrarlas como conocimiento local de la persona responsable, que confirma que la escultura está ahí. La alternativa es cargarla antes en OpenStreetMap.
5. **¿Alcanza con este tamaño en pantalla?** Propuesta: sí, tamaño real, sabiendo que de cerca mide como mucho unos 90 px, con cuernos, brazos y boca algo más gruesos para que se lean.

**Propuestas del ajuste de los tramos 12, 16, 17 y 18, aprobado el 2026-12-27.** La persona responsable aprobó el conjunto sin responder punto por punto: valen así y se confirman en las capturas de cada tramo.
1. **Contorno del Centro de Encuentro:** se estima con cinco detecciones de Google. El cuerpo curvo, que ninguna fuente dibuja, va a ojo entre el bloque azul y el cilindro rosa; desde el 2026-12-28, pegado al lado este del bloque azul.
2. **Grada blanca de Huracán:** mira a la cancha del estadio, no a la otra, aunque esté más cerca de esta.
3. **La otra cancha de Huracán y las dos de los estadios:** se ven como cancha verde, sin líneas ni arcos. Sumarlos sería otro tramo.
4. **Nombres en la ficha:** "Estadio de Huracán" y "Estadio de Racing".
5. **Anillo bajo color crema del Centro de Encuentro:** quedaba fuera; desde el 2026-12-28 entra en el tramo 17, estimado a ojo y con los colores que el motor ya tiene.
6. **Franja roja en el borde superior de las gradas sin techo:** interpretación nuestra, posterior a la aprobación.

**Decidido por la persona responsable para estos tramos (2026-12-27):**
- **Gradas:** blancas con detalles rojos, en los dos estadios.
- **Colores del Centro de Encuentro:** sí se suman al motor, con la regla del tramo 6: medir primero, mostrar el diff y parar si pasa de 5 líneas o de un archivo.
- **Al noroeste de las gradas de Racing:** no hay nada construido.
- **Al noroeste del estadio de Huracán:** hay otra cancha, que tiene que verse y no taparse.
- **Capturas:** de cada edificio, antes y después, antes de aprobar cada commit.

**Decidido por la persona responsable para el tramo 11 (2026-12-27):**
- **Sur de la ciudad:** confirmó por conocer la ciudad que Los Olmos, San José, Los Sauces y 12 de Octubre quedan dentro de otros barrios.
- **Norte y La Laguna:** son importantes y van. También los demás barrios que no estaban en su plano, salvo Las Margaritas, Los Paraísos, Los Mimbres, Los Pinos y Los Teros, para ahorrar peso.
- **Guayra, Santa Catalina y 22 de Agosto:** los tres por separado, como en OpenStreetMap.

- **Contornos:** aprobados sobre el plano propio, con los cortes por Soberanía Nacional y por Centenario.

**Decidido por la persona responsable para el tramo 9 (2026-12-25), al ver las capturas:**
- **Museo Regional:** ventanas propias, anchas, bajas y en arco rebajado, y puerta en el pórtico.
- **Museo de Artes Visuales:** ventanas propias, simples y rectangulares, bajo la galería. Se deja el segundo hastial, estimado.
- **Frentes:** Artes Visuales, hacia Mitre y la plaza; Regional, al sur-sureste, del lado opuesto a las vías. Son conocimiento local.
- **Dirección de Turismo:** mismo estilo que Artes Visuales, mucho más chica.
- **Predio de esos dos edificios:** con más árboles.

**Decidido por la persona responsable para el tramo 9 (2026-12-26), al ver la segunda tanda de capturas:**
- **Museo Regional:** aprobado tal como está: forma, ventanas, puerta y valores estimados.
- **Árboles del predio:** al menos uno delante de cada edificio y ninguno donde la receta quita después, con la misma distancia y el mismo tope. Solo quedan despejados el hastial principal de Artes Visuales y el centro de Turismo.
- **Césped:** sí, estimado, si entra sin tocar el motor y dentro de los 10 archivos. Si no, queda pendiente.
- **Dirección de Turismo:** el frente da a Mitre y el techo es a cuatro aguas con hastial chico. Las alturas siguen estimadas.
- **Puertas:** una simple color madera al centro, bajo la galería, en Artes Visuales (cuerpo principal) y en Turismo. Estimadas.

**Para confirmar en la tercera tanda de capturas** (no frena la construcción):
1. El "cuerpo principal" de Artes Visuales es el del hastial de 7 m: ahí va la puerta.
2. La forma, el tamaño y el color de las dos puertas.
3. La cantidad de árboles que quedó y el aspecto del césped, si entró.

**Del ajuste de la catedral y la glorieta, cerradas.** La persona responsable aprobó las cinco propuestas el 2026-12-23:

- **A. ¿La iglesia es el ala oeste del bloque, la que va de San Martín hacia el fondo, y el resto alrededor del patio es otra cosa?** Propuesta: sí. Se modela solo el ala, separada con dos cortes estimados, y su ficha dice "Catedral María Auxiliadora".
- **B. ¿Valen como punto de partida el reparto del frente (cuerpo oeste 2,5 m, nave 7 m, torre 3 m) y las alturas (cumbrera 11 m, torre 20 m, 22 m con la cruz)?** Propuesta: sí, todo a ojo y rotulado como estimado; se ajusta sobre las capturas.
- **C. ¿Hay una construcción pegada a la torre, del lado este, que avanza más hacia San Martín?** Los datos dicen que sí, unos 5,5 m; en la foto no se reconoce. Propuesta: se deja como está en los datos y se decide con las capturas.
- **D. ¿La nave lleva el techo rojo y los dos cuerpos bajos de los costados, uno claro, a todo el largo?** El del este se ve claro desde arriba; el techo y el largo del oeste no se distinguen. Propuesta: sí, los dos claros y a todo el largo.
- **E. Glorieta: si OpenStreetMap no tiene su contorno, ¿vale estimar el tamaño a ojo?** Propuesta: sí, en números redondos, rotulado como estimado, y se confirma sobre las capturas. **Corregido el 2026-12-24:** el contorno sí está (way 823661320). El tamaño sigue siendo estimado, con su superficie, unos 90 m², como referencia.

**Decidido por la persona responsable para el tramo 8 (2026-12-24):**
- **Posición:** en el centro de los senderos, no sobre el contorno del way 823661320, que está a unos 4,5 m y se sale del círculo.
- **Escalera:** mira hacia el lado de Rivadavia. Es conocimiento local, ya no un supuesto.
- **Árboles:** se quitan los 5 que caen encima o la tapan de frente.
- **Forma, valores estimados y capturas:** aprobados (escenario 32).

**Decidido por la persona responsable para los tramos 7 a 9 (2026-12-23):**
- **Banco de la Nación:** es OpenStreetMap 821951845, 25 de Mayo 2, con entrada en la esquina con Av. Fontana.
- **Museos:** son OpenStreetMap 823661331 y 187760864.
- **Glorieta:** está en el centro de la plaza. La posición se calcula con los senderos de OpenStreetMap (way 823661326 y vecinos), no con su contorno (way 823661320).
- **Catedral:** se suma a los edificios con forma propia. Cómo hacerla quedó aprobado (A a D).

**Del ajuste del tramo 4, cerradas.** La persona responsable aprobó las cuatro propuestas el 2026-12-23:

- **A. ¿El frente llega hasta la línea de fachada del cuerpo de atrás, sobre Belgrano?** Propuesta: sí, 19,2 x 8,7 m, rotulado como estimado.
- **B. ¿El frente y el cuerpo de atrás están unidos, sin patio ni pasillo entre ellos?** Propuesta: sí; se rellena el hueco de unos 7 m con el cuerpo más bajo.
- **C. ¿La construcción de 17 m² de la esquina no existe como edificio aparte?** Propuesta: no existe y se quita por su identificador.
- **D. ¿Las dos torres son iguales, de unos 5 m de ancho y 8,7 m de fondo, con techo alargado hacia Belgrano?** Propuesta: sí. La de la esquina se deduce de la foto; el fondo de la otra no se ve y se supone igual.

**Cerradas.** A las cinco del primer ajuste del 2026-12-23, la persona responsable respondió que sí ese día:

1. **¿El Salón San David llega hasta el bloque de atrás, sobre Belgrano (way 1553208790)?** Propuesta: sí, como un cuerpo más bajo, de ladrillo y con techo gris a dos aguas. Si no es parte del salón, se modela solo la esquina y ese bloque queda como está.
2. **¿Vale usar las dos detecciones de Google para el contorno de la esquina, que falta en OpenStreetMap?** Propuesta: sí, rotulado como aproximado. Si no alcanza para el frente, se para y se consulta.
3. **¿El frente de la Municipalidad que muestra la foto da a la ochava de San Martín y Rivadavia?** Propuesta: sí, en la ochava. Si da a una de las dos calles, decir a cuál.
4. **¿Se corrige el terreno de las tres canchas en el tramo 3, solo dentro de `cities/trelew/`?** Propuesta: sí; si no se puede sin tocar el motor, se para y se decide con capturas.
5. **En la foto de la Capilla Tabernacl, ¿la mitad derecha es la actual?** Propuesta: sí, y el lado izquierdo del frente se hace igual al derecho.

**Decidido para el tramo 5 (2026-12-23):**
- **Municipalidad, arcos:** marco simple color madera en los tres.
- **Municipalidad, tono:** más cálido, con la gama del motor y sin tocarlo. Al mediodía seguirá algo apagada.
- **Capilla Tabernacl, costados:** se quedan las tres ventanas angostas de cada lado. Siguen siendo estimadas: no está confirmado que hoy existan.
- **Noche:** los frentes de los dos edificios quedan sin ventanas encendidas.

**Ya decidido por la persona responsable (2026-12-23):**
- **Tres edificios más con forma propia**, después de las líneas y los arcos y antes de los colores de techo.
- **Ubicación** de la Municipalidad, de la Capilla Tabernacl y de la esquina del Salón San David.
- **Construcción de 40 m²** en la esquina de la cancha noroeste de Victoriano Ayuso: no existe y se quita. Corrige la respuesta anterior, que decía que existía.
- **Capturas del tramo 2:** aprobadas.

**Ya decidido por la persona responsable (2026-12-22):**
- **Color de los techos:** sí, solo si el cambio en el motor es mínimo (tramo 6).
- **Alturas estimadas:** sirven de punto de partida; quiere ver capturas de todo antes de darlas por buenas (escenario 32).
- **Cementerio:** suelo claro y las 69 construcciones detectadas como volúmenes bajos de 2,6 m. No se quita ninguna ni se inventan tumbas.
- **Casas turquesas:** el sector del escenario 30, incluidas las manzanas vecinas.
- **Canchas junto a Victoriano Ayuso:** son dos, al aire libre y sin nada construido entre ellas. Quiere líneas y arcos para que se reconozcan.
- **Cancha del sudeste:** también al aire libre; se quita el edificio y lleva líneas y arcos.

**Ya decidido antes:** receta propia, solo dentro de `cities/trelew/`; lugares, criterio de barrios, crédito, y descripción en inglés al final. Después de ver la Plaza Independencia, también más densidad donde la fuente detecta copas y árboles estimados en plazas y parques (escenarios 2 y 21).
