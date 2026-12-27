#!/bin/sh
# BODY_DATA=<ara3d-data/assets> WORK=<folder> PYTHON=<python with bpy, numpy, scipy, pillow> scripts/blender-people/make-child.sh (from prototype)
set -e
here=scripts/blender-people
"$PYTHON" $here/child_build.py "$@"
"$PYTHON" $here/child_export.py public/assets/remaster/person-xiaoman.glb
node scripts/verify-art-assets.mjs --write
