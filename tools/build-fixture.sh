#!/usr/bin/env bash
# Assembles the fixture app in .fixture/: the engine's own files (everything
# in MANIFEST, exactly what the sync workflow would copy into an app repo)
# with the app-owned files from fixture/ laid over them. The result is a
# complete app, so the bank validator and the browser suite, which need an
# app's data to run, can run here against the engine as it stands in this
# checkout instead of waiting for a sync PR in a real app.
#
# Usage: tools/build-fixture.sh
# Then:  node .fixture/tests/validate-bank.js
#        .fixture/tests/run-browser.sh
# Not in MANIFEST: an app repo is its own fixture.
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf .fixture
mkdir .fixture
grep -v '^#' MANIFEST | while read -r f; do
  [ -n "$f" ] || continue
  mkdir -p ".fixture/$(dirname "$f")"
  cp "$f" ".fixture/$f"
done
# The trailing /. copies dotfiles too (fixture/.github).
cp -r fixture/. .fixture/
# An app ships its own changelog; the engine's stands in for it.
cp CHANGELOG.md .fixture/
# The Playwright runner resolves @playwright/test from the app's root.
ln -s ../node_modules .fixture/node_modules

echo "fixture app assembled in .fixture/"
