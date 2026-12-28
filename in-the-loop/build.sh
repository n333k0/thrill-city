#!/bin/sh
# Bundles the park scroll (site.js: the neon ride in src/glow.js and the steel one in src/ride.js, used by ../loop-steel/) and the logo studio (../brand/logo3d/studio.js).
# Needs three 0.180 and esbuild in a folder outside the repository: sh in-the-loop/build.sh <folder with node_modules>
cd "$(dirname "$0")" && export NODE_PATH="$1/node_modules" && B="$1/node_modules/.bin/esbuild --bundle --minify --format=esm --target=es2022"
$B src/main.js --outfile=site.js && $B src/logo.js --outfile=../brand/logo3d/studio.js
$B ../motion/ride/src/film.js --outfile=../motion/ride/film.js
$B ../thrill-seekers/seek.js --outfile=../thrill-seekers/site.js   # the two selling versions: ../thrill-seekers/ and ../jungle-ride/
