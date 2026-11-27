#!/bin/zsh
# Builds a release zip: dist/LogicPro-D200X-v<version>.zip
# The zip holds the plugin (with macOS-only dependencies), the profile builder and
# double-clickable Install/Uninstall commands. No Node.js needed on the user's Mac.
set -euo pipefail
ROOT=${0:A:h:h}
PLUGIN=com.studiojin.logicpro.ulanziPlugin
VERSION=$(sed -n 's/.*"Version": "\(.*\)".*/\1/p' "$ROOT/plugin/$PLUGIN/manifest.json" | head -1)
NAME="LogicPro-D200X-v$VERSION"
OUT="$ROOT/dist/$NAME"

rm -rf "$OUT" "$OUT.zip"
mkdir -p "$OUT/plugin" "$OUT/scripts"
(cd "$ROOT/plugin/$PLUGIN" && npm install --omit=dev --silent)
rsync -a --exclude '.DS_Store' --exclude 'logicpro.log' --exclude 'ws-port.js' "$ROOT/plugin/$PLUGIN" "$OUT/plugin/"
# npm's .bin holds symlinks to dev CLIs — not needed at runtime, and archive validators reject symlinks.
rm -rf "$OUT/plugin/$PLUGIN/node_modules/.bin"
# Keep only macOS prebuilds of the MIDI native module.
find "$OUT/plugin/$PLUGIN/node_modules/@julusian/midi/prebuilds" -mindepth 1 -maxdepth 1 ! -name 'midi-darwin-*' -exec rm -rf {} +
cp "$ROOT/scripts/build.mjs" "$ROOT/scripts/install.sh" "$OUT/scripts/"
cp "$ROOT/README.md" "$ROOT/LICENSE" "$ROOT/NOTICE" "$OUT/"

cat > "$OUT/Install.command" <<'EOF'
#!/bin/zsh
cd "${0:A:h}" && ./scripts/install.sh "$@"
echo; read -k1 "?Press any key to close…"
EOF
cat > "$OUT/Uninstall.command" <<'EOF'
#!/bin/zsh
cd "${0:A:h}" && ./scripts/install.sh --uninstall
echo; read -k1 "?Press any key to close…"
EOF
chmod +x "$OUT"/*.command "$OUT/scripts/install.sh"

(cd "$ROOT/dist" && ditto -c -k --keepParent "$NAME" "$NAME.zip")
echo "Release: $OUT.zip ($(du -h "$OUT.zip" | cut -f1))"
