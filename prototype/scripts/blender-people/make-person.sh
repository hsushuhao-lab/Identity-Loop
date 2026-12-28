#!/bin/sh
# BODY_DATA=<ara3d-data/assets> WORK=<folder> PYTHON=<python with bpy, numpy, scipy, pillow> MESHOPT=<npm package meshoptimizer> scripts/blender-people/make-person.sh <id> [<id> ...] (from prototype)
set -e
here=scripts/blender-people
for who in "$@"; do
  "$PYTHON" $here/person_build.py "$who"
  "$PYTHON" $here/person_export.py "$who" "public/assets/remaster/person-$who.glb"
  MESHOPT="$MESHOPT" node $here/repack.mjs "public/assets/remaster/person-$who.glb"
done
node scripts/verify-art-assets.mjs --write
node scripts/check-asset-budget.mjs | sed -n 2p
