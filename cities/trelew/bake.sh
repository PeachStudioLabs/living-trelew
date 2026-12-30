#!/bin/sh
# Receta de Trelew: la mundial (tools/bake/world.sh) más árboles leídos de un mapa abierto de altura de copas,
# árboles estimados en plazas, parques y el predio de Artes Visuales y Turismo, correcciones de edificios, canchas y cementerio, líneas y arcos de canchas y ocho
# piezas con forma propia (Salón San David, Capilla Tabernacl, Municipalidad, Banco de la Nación, glorieta, dos museos y
# Dirección de Turismo), el techo turquesa de las casas de un sector,
# y el pavimento apoyado en el terreno, para que no lo tape.
# Se corre con `CITY=trelew npm run bake`. world.sh reutiliza los datos intermedios que ya existen: acá se
# preparan, se corrigen, se completan los árboles y se le entrega el resto. Después se retocan sus tiles.
set -e
: "${ROOT:?run this with: npm run bake}"; cd "$ROOT"; B=tools/bake; C=cities/$CITY
mkdir -p "$G/osm" "$G/overture"
V=$ROOT/.geo/venv-world
[ -x "$V/bin/python" ] || { uv venv -q --python 3.12 "$V"; uv pip install -q --python "$V/bin/python" -r $B/requirements.txt; }
PY=$V/bin/python

if [ ! -s "$G/osm/region.osm.pbf" ]; then
  OSM=$("$PY" -c "import json; print(json.load(open('$C/bake.json'))['osm'])")
  echo "downloading $OSM"; curl -fSL --retry 3 --connect-timeout 30 --speed-limit 1000 --speed-time 60 -o "$G/osm/region.osm.pbf.part" "$OSM"
  mv "$G/osm/region.osm.pbf.part" "$G/osm/region.osm.pbf"
fi
[ -s "$G/overture/water.parquet" ] || { rm -f "$G/overture/building.original.parquet"; "$PY" $B/fetch_overture.py "$G/overture"; }
# layers.osm.pkl queda como salió de OpenStreetMap; layers.pkl se rehace siempre desde él, así repetir no duplica
[ -s "$G/osm/layers.osm.pkl" ] || "$PY" $B/osm_extract.py "$G/osm/region.osm.pbf" "$G/osm/layers.osm.pkl"
# building.parquet se rehace siempre desde el original de Overture; va antes de los árboles, que esquivan edificios
"$PY" "$C/bake/fixes.py" "$G"
"$PY" "$C/bake/canopy.py" "$G"

sh tools/bake/world.sh
# sobre los tiles que dejó world.sh; codec.py renueva al final la versión del mapa, para que nadie vea tiles viejos
"$PY" "$C/bake/pitches.py" "$G" "$OUT"
"$PY" "$C/bake/models.py" "$G" "$OUT"
"$PY" "$C/bake/roofs.py" "$G" "$OUT"
"$PY" "$C/bake/paving.py" "$G" "$OUT"
"$PY" $B/codec.py "$OUT"
