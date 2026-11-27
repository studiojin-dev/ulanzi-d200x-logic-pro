#!/bin/zsh
# Installs the Logic Pro plugin + D200X profile into Ulanzi Studio (macOS).
# Usage: scripts/install.sh               install (or update)
#        scripts/install.sh --uninstall   remove plugin and profile
# Extra options are passed to build.mjs, e.g. --lang en, --device <UUID>, --logic "/Applications/Logic Pro.app"
set -euo pipefail
ROOT=${0:A:h:h}
DECK="$HOME/Library/Application Support/Ulanzi/UlanziDeck"
PLUGIN=com.studiojin.logicpro.ulanziPlugin
PROFILE=7a1c0e52-1d2b-4c43-9a51-10c1c0de0001.ulanziProfile
APP="Ulanzi Studio"
STUDIO_NODE="/Applications/Ulanzi Studio.app/Contents/MacOS/NodeJS/node"

[[ -d "$DECK" ]] || { echo "Ulanzi Studio data folder not found. Install and open Ulanzi Studio first."; exit 1; }

# Prefer a system Node, otherwise the one bundled with Ulanzi Studio.
NODE=$(command -v node || true)
[[ -z "$NODE" && -x "$STUDIO_NODE" ]] && NODE="$STUDIO_NODE"
[[ -n "$NODE" ]] || { echo "Node.js not found (neither system nor Ulanzi Studio's)."; exit 1; }

quit_studio() {
  if pgrep -fq "Ulanzi Studio.app/Contents/MacOS"; then
    echo "Quitting $APP…"
    osascript -e "tell application \"$APP\" to quit" >/dev/null 2>&1 || true
    for i in {1..30}; do pgrep -fq "Ulanzi Studio.app/Contents/MacOS/UlanziDeck" || break; sleep 0.5; done
  fi
  pkill -f "$PLUGIN/plugin/app.js" 2>/dev/null || true
}

backup() {
  local dir="$ROOT/backup/$(date +%Y%m%d-%H%M%S)"
  mkdir -p "$dir"
  [[ -d "$DECK/ProfilesV2/$PROFILE" ]] && cp -R "$DECK/ProfilesV2/$PROFILE" "$dir/" || true
  [[ -d "$DECK/Plugins/$PLUGIN" ]] && cp -R "$DECK/Plugins/$PLUGIN" "$dir/" || true
  echo "Backup of previous version (if any): $dir"
}

if [[ "${1:-}" != "--uninstall" && ! -d "$ROOT/plugin/$PLUGIN/node_modules" ]]; then
  command -v npm >/dev/null || { echo "Run 'npm install' in plugin/$PLUGIN first (or use a release zip)."; exit 1; }
  (cd "$ROOT/plugin/$PLUGIN" && npm install --omit=dev --silent)
fi

quit_studio
backup
rm -rf "$DECK/Plugins/$PLUGIN" "$DECK/ProfilesV2/$PROFILE"

if [[ "${1:-}" == "--uninstall" ]]; then
  echo "Removed the Logic Pro plugin and profile."
else
  "$NODE" "$ROOT/scripts/build.mjs" --deck-dir "$DECK" "$@"
  rsync -a --exclude '.DS_Store' --exclude 'logicpro.log' "$ROOT/plugin/$PLUGIN/" "$DECK/Plugins/$PLUGIN/"
  # Files from a downloaded zip carry the quarantine flag, which can block the MIDI native module.
  xattr -dr com.apple.quarantine "$DECK/Plugins/$PLUGIN" 2>/dev/null || true
  cp -R "$ROOT/dist/profile/$PROFILE" "$DECK/ProfilesV2/"
  echo "Installed plugin and profile. Bring Logic Pro to the front to switch the D200X to it."
fi

open -a "$APP"
