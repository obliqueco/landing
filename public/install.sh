#!/bin/sh
# Elaris Linux installer entrypoint. First published beta/stable, then stable by default.
# Keep the pinned Elaris revision and SHA-256 together when updating this wrapper.
set -eu

work=$(mktemp -d)
cleanup() { rm -rf -- "$work"; }
trap cleanup 0
cd "$work"

curl -fsS --proto '=https' 'https://raw.githubusercontent.com/obliqueco/elaris/d207a4dc50dacc6b354dfefdbc2bd21bf25d9c20/packaging/linux/install-elaris.sh' -o install.sh
printf '%s  install.sh\n' '19a46c72dbeebfda1eebc1cfc8f750ccfc238f480a31ca4b5568e16b37ea43f0' | sha256sum -c -
sh install.sh "$@"
