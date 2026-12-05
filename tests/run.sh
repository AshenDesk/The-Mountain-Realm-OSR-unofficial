#!/bin/bash
# Uso: bash tests/run.sh tests/final.test.js  (a partir da raiz do repositório)
{ echo "function render() {}"; for m in world data engine combat scenes npcs; do cat src/$m.js; done; cat "$1"; } > /tmp/mr_test_build.js
node /tmp/mr_test_build.js
