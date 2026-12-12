#!/bin/sh
# Écrit la configuration Supabase lisible par le navigateur au démarrage.
# Les variables sont fournies par Docker (docker-compose.yml / docker run -e).
set -eu

TARGET="${ENV_OUTPUT:-/usr/share/nginx/html/env.js}"

escape() {
  printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g'
}

SUPABASE_URL=$(escape "${VITE_SUPABASE_URL:-}")
SUPABASE_KEY=$(escape "${VITE_SUPABASE_ANON_KEY:-}")

cat > "$TARGET" <<EOF
window.__APP_ENV__ = {
  VITE_SUPABASE_URL: "${SUPABASE_URL}",
  VITE_SUPABASE_ANON_KEY: "${SUPABASE_KEY}"
};
EOF

echo "Configuration d'exécution écrite dans ${TARGET}."
