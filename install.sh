#!/usr/bin/env bash
# Installiert oder aktualisiert das APG-Dashboard auf einem Raspberry Pi (Raspberry Pi OS / Debian)
# und richtet den automatischen Start ein.
set -euo pipefail

main() {
  local dir="$HOME/agp" port=3000 node_bin major

  if [ "$(id -u)" -eq 0 ]; then
    echo "Bitte ohne sudo starten, als normaler Benutzer." >&2
    exit 1
  fi

  echo "==> Programme installieren"
  sudo apt-get update -qq
  # Läuft gerade eine andere Installation, bis zu 10 Minuten auf sie warten.
  sudo apt-get -o DPkg::Lock::Timeout=600 install -y -qq nodejs git curl
  node_bin="$(command -v node)"
  major="$(node -p 'process.versions.node.split(".")[0]')"
  if [ "$major" -lt 18 ]; then
    echo "Node.js $major ist zu alt, nötig ist Version 18. Bitte Raspberry Pi OS aktualisieren." >&2
    exit 1
  fi

  echo "==> Dashboard holen"
  if [ -d "$dir/.git" ]; then
    git -C "$dir" pull --ff-only
  else
    git clone https://github.com/stefan114422/agp "$dir"
  fi

  echo "==> Automatischen Start einrichten"
  sudo tee /etc/systemd/system/agp.service > /dev/null <<EOF
[Unit]
Description=APG-Dashboard
Wants=network-online.target
After=network-online.target

[Service]
User=$(id -un)
WorkingDirectory=$dir
Environment=PORT=$port
ExecStart=$node_bin server.js
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF
  sudo systemctl daemon-reload
  sudo systemctl enable agp
  sudo systemctl restart agp

  for _ in $(seq 15); do
    if curl -fs -o /dev/null "http://localhost:$port/"; then
      echo
      echo "Fertig! Dashboard: http://$(hostname -I | awk '{print $1}'):$port"
      return
    fi
    sleep 1
  done
  echo "Das Dashboard antwortet nicht. Details: journalctl -u agp -n 50" >&2
  exit 1
}

main
