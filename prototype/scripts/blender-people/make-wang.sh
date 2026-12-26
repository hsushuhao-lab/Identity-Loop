#!/bin/sh
# BODY_DATA=<ara3d-data/assets> WORK=<empty folder> PYTHON=<python with bpy, numpy, pillow> scripts/blender-people/make-wang.sh (from prototype)
set -e
here=scripts/blender-people
node scripts/night-guard-art/build.mjs "$WORK/clips.glb"
"$PYTHON" $here/wang_face.py
"$PYTHON" $here/wang_build.py
"$PYTHON" $here/wang_export.py public/assets/remaster/guard.glb "$WORK/clips.glb"
node scripts/verify-art-assets.mjs --write
