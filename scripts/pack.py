#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Validate and package plugin/ into dist/<id>.revplugin."""

from __future__ import annotations

import json
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLUGIN_DIR = ROOT / "plugin"
DIST_DIR = ROOT / "dist"
ASCII_LETTER_RE = re.compile(r"[A-Za-z]")
CJK_RE = re.compile(r"[\u4e00-\u9fff]")


def validate_bilingual_docs(manifest: dict) -> list[str]:
    errors: list[str] = []
    name = str(manifest.get("name", ""))
    if not ASCII_LETTER_RE.search(name):
        errors.append("manifest.name must contain English letters (mixed Chinese-English is allowed)")

    en_readme = PLUGIN_DIR / str(manifest.get("readme") or "README.md")
    if not en_readme.is_file():
        errors.append(f"missing English readme: {en_readme}")
    else:
        text = en_readme.read_text(encoding="utf-8")
        if not ASCII_LETTER_RE.search(text):
            errors.append(f"{en_readme.name} must contain English documentation")
        if len(CJK_RE.findall(text)) > 16:
            errors.append(f"{en_readme.name} contains too many CJK characters; move Chinese docs to README.zh-CN.md")

    zh_i18n_rel = (manifest.get("i18n") or {}).get("zh-CN")
    if not zh_i18n_rel or not (PLUGIN_DIR / zh_i18n_rel).is_file():
        errors.append("missing i18n['zh-CN'] translation file")
    else:
        zh_i18n = json.loads((PLUGIN_DIR / zh_i18n_rel).read_text(encoding="utf-8"))
        zh_readme_rel = zh_i18n.get("readme") or "README.zh-CN.md"
        zh_readme = PLUGIN_DIR / zh_readme_rel
        if not zh_readme.is_file():
            errors.append(f"missing Chinese readme: {zh_readme}")
        elif not CJK_RE.search(zh_readme.read_text(encoding="utf-8")):
            errors.append(f"{zh_readme.name} must contain Chinese documentation")

    for md_path in (ROOT / "README.md", ROOT / "README.zh-CN.md", en_readme, PLUGIN_DIR / "README.zh-CN.md"):
        if md_path.is_file() and "\u3002" in md_path.read_text(encoding="utf-8"):
            errors.append(f"{md_path.relative_to(ROOT)} must not contain Chinese full-stop '。'")
    return errors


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

    doc_errors = validate_bilingual_docs(manifest)
    if doc_errors:
        for err in doc_errors:
            print(f"ERROR: {err}", file=sys.stderr)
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
