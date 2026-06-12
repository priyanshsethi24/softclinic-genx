#!/usr/bin/env bash
# Angular 11 / Webpack 4 need OpenSSL legacy provider on Node.js 17+.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
NODE_MAJOR=$(node -p "parseInt(process.versions.node, 10)" 2>/dev/null || echo 0)
if [ "$NODE_MAJOR" -ge 17 ]; then
  export NODE_OPTIONS="--openssl-legacy-provider${NODE_OPTIONS:+ $NODE_OPTIONS}"
fi
exec node --max_old_space_size=12288 ./node_modules/@angular/cli/bin/ng "$@"
