#!/bin/bash
# Render the films one after another.   motion/cut/render.sh after-dark:story after-dark:feed ...
cd "$(dirname "$0")/../.."
for x in "$@"; do python3 motion/cut/cut.py "${x%%:*}" "${x##*:}" || echo "FAILED $x"; done
