#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"
sdk_version="$(jq -er '.sdk.version | select(type == "string" and length > 0)' "$repo_root/global.json")"
install_script="$(mktemp)"
trap 'rm -f "$install_script"' EXIT

curl -fsSL https://dot.net/v1/dotnet-install.sh -o "$install_script"
sudo bash "$install_script" --version "$sdk_version" --install-dir /usr/share/dotnet --no-path

# Remove after all snapshots target net11.0.
sudo bash "$install_script" --channel 10.0 --runtime aspnetcore --install-dir /usr/share/dotnet --no-path --skip-non-versioned-files

cd "$repo_root"
dotnet --version
