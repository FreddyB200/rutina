#!/bin/bash
# Pruebas de navegador (Playwright) con tu cuenta, Claude, Gmail y ScreenInk simulados.
# Por defecto prueban dist/index.html (lo que se publica). TARGET=../src prueba la versión por módulos.
set -e
cd "$(dirname "$0")"
python3 ../build.py
for t in t1 t2 t3 t4 t5 t6 t7; do echo "== $t"; python3 $t.py; done
