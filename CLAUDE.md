# Living Trelew

Mapa 3D interactivo de Trelew (Chubut, Argentina). Es un fork de [Living Boston](https://github.com/RealMithrandir/living-boston) (código MIT, de Philip Anderson). El motor ya existe; lo nuestro es la carpeta `cities/trelew/`.

## Seguridad: este repositorio es público
Todo lo que se sube lo puede ver cualquiera, también el historial, las ramas, los PR, las specs y `ESTADO.md`. Borrarlo después no lo deshace.

- Nunca se suben claves, tokens, contraseñas, archivos `.env` ni direcciones de servidores. Solo `.env.example`, sin valores.
- Nunca se nombra, copia ni enlaza nada de otros repositorios privados, clientes o herramientas internas.
- No se guardan datos personales de vecinos ni capas que relacionen personas con domicilios.
- Antes de cada commit se revisa el diff completo en busca de secretos. Si hay duda, no se sube y se pregunta.
- Si una clave llega a subirse, se avisa enseguida y se rota: borrar el commit no alcanza.

## Stack y comandos
TypeScript, Three.js, Vite, Vitest y Node 22.12 o superior. Python con `uv` solo para generar el mapa. En Windows, dentro de WSL.

| Para | Comando |
|---|---|
| Instalar | `npm ci` |
| Tipos (no hay linter) | `npm run typecheck` |
| Tests | `CITY=trelew npm test` |
| Build | `CITY=trelew npm run build` |
| Generar el mapa | `CITY=trelew npm run bake` |
| Ver en local | `CITY=trelew npm run dev` (http://localhost:5173) |

Generar el mapa descarga datos de internet y pide unos 4 GB de memoria y 2 GB de disco.

## Checks
Al ser un fork público, los checks son los del proyecto original: `npm run typecheck`, `npm test` y `npm run build` con `CITY=boston`, `CITY=seattle` y `CITY=trelew`, más su CI.

- No se agregan scripts, dependencias ni CI propios: cambian archivos del original y darían conflictos.
- Con un mapa ya generado, los tests de las otras ciudades se corren con `TILES_DIR` apuntando a una carpeta vacía.
- La búsqueda de claves se corre con una herramienta instalada fuera del repo.
- El diff, el mensaje de commit y el texto del PR no incluyen información privada.

## Convenciones
- **No se toca el motor** (`server/`, `shared/`, `web/src/`, `tools/`) sin acordarlo antes en una spec. Así se traen las mejoras del original sin conflictos.
- La guía de referencia es `docs/NEW_CITY.md`.
- Los mapas generados y las descargas (`web/public/`, `.geo/`, `data/`) no se suben: ya están en `.gitignore`.
- Cada fuente de datos se registra con su licencia. Se mantienen visibles los créditos de OpenStreetMap, del resto de las fuentes y de Living Boston.
- La fuente de aviones por defecto es solo para uso personal, no comercial.
- No se inventan datos: lo estimado se dice que es estimado.
- Código en inglés. Specs, comentarios nuestros y commits en castellano.

## Diseño
Se parte del diseño del motor. Todavía no hay Figma ni sistema de diseño propio para este proyecto.

## Entrega
Aplicación web propia. Todo cambio va por PR contra `main` de este fork, nunca contra el repositorio original.
