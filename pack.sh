#!/bin/sh
# Builds true-history.zip with only what a user needs. The files sit at the top
# of the archive, so "Extract all" creates a folder named exactly "true-history".
set -e
cd "$(dirname "$0")"
rm -f true-history.zip
zip -qr true-history.zip manifest.json src icons _locales LICENSE "START HERE.html"
