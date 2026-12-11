#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build the standalone offline HTML from the version-controlled JSON and template."""
from pathlib import Path
import json
import os
import shutil

ROOT = Path(__file__).resolve().parent.parent
content = json.loads((ROOT / "source" / "content.json").read_text(encoding="utf-8"))
# Embed training docs so file:// offline opening works (fetch is blocked on
# file:// in browsers); the lazy fetch remains for the hosted site.
_td_embed = ROOT / "source" / "training-docs.json"
if _td_embed.is_file() and os.environ.get("HSE_OFFLINE_EMBED") == "1":
    content["trainingDocs"] = json.loads(_td_embed.read_text(encoding="utf-8"))
template = (ROOT / "source" / "template.html").read_text(encoding="utf-8")
if template.count("__DATA__") != 1:
    raise ValueError("Expected exactly one __DATA__ placeholder in template.html")
payload = json.dumps(content, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
result = template.replace("__DATA__", payload)
path = ROOT / "index.html"
path.write_text(result, encoding="utf-8")
print(f"Wrote {path} ({path.stat().st_size} bytes): "
      f"{len(content['tasks'])} procedures, {len(content['sources'])} legal references")
# Keep the lazy-loaded training docs copy in sync (template fetches
# assets/data/training-docs.json at runtime).
_td_src = ROOT / "source" / "training-docs.json"
if _td_src.is_file():
    _td_dst = ROOT / "assets" / "data" / "training-docs.json"
    _td_dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(_td_src, _td_dst)
    print(f"Copied {_td_src} -> {_td_dst} ({_td_dst.stat().st_size} bytes)")
