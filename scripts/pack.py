#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Validate and package plugin/ into dist/<id>.revplugin."""

from __future__ import annotations

import json
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLUGIN_DIR = ROOT / "plugin"
DIST_DIR = ROOT / "dist"


def main() -> int:
    manifest_path = PLUGIN_DIR / "manifest.json"
    if not manifest_path.is_file():
        print(f"ERROR: missing {manifest_path}", file=sys.stderr)
        return 1
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    plugin_id = manifest["id"]

    for field in ("script", "icon", "readme"):
        rel = manifest.get(field)
        if rel and not (PLUGIN_DIR / rel).is_file():
            print(f"ERROR: missing {field} file: {rel}", file=sys.stderr)
            return 1

    DIST_DIR.mkdir(parents=True, exist_ok=True)
    out = DIST_DIR / f"{plugin_id}.revplugin"
    with zipfile.ZipFile(out, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for file in sorted(PLUGIN_DIR.rglob("*")):
            if not file.is_file():
                continue
            rel = file.relative_to(PLUGIN_DIR).as_posix()
            if rel.startswith(".") or "/." in rel:
                continue
            zf.write(file, rel)
    print(f"Packaged: {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
