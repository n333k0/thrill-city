#!/bin/sh
# Bundles the neon ride for ../front-row/ and ../midway/ (The ticket): both load front-row/ride.js. The track itself is ../in-the-loop/src/glow.js.
# Needs three 0.180 and esbuild in a folder outside the repository: sh front-row/build.sh <folder with node_modules>
cd "$(dirname "$0")" && export NODE_PATH="$1/node_modules" && "$1/node_modules/.bin/esbuild" --bundle --minify --format=esm --target=es2022 src/main.js --outfile=ride.js
