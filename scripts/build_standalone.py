#!/usr/bin/env python3
"""
Builds a single-file portable HTML bundle (dist/jm-atividade-fisica-standalone.html)
combining themes.css, main.css, all modular JS files, and base64-encoded WebP
Discobolus assets so the prototype runs anywhere offline without a server.

Also supports injecting the base64 URIs into an already-registered artifact HTML file
containing __DISCOBOLUS_SCULPTURE_URI__ and __DISCOBOLUS_ANATOMY_URI__ placeholders.
"""

import argparse
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST_OUT = ROOT / "dist" / "jm-atividade-fisica-standalone.html"

CSS_FILES = [
    ROOT / "src" / "styles" / "themes.css",
    ROOT / "src" / "styles" / "main.css",
]

JS_FILES = [
    ROOT / "src" / "config" / "siteData.js",
    ROOT / "src" / "js" / "icons.js",
    ROOT / "src" / "js" / "parallax.js",
    ROOT / "src" / "js" / "state.js",
    ROOT / "src" / "js" / "discobolus.js",
    ROOT / "src" / "js" / "views" / "identitiesView.js",
    ROOT / "src" / "js" / "views" / "landingView.js",
    ROOT / "src" / "js" / "views" / "studentView.js",
    ROOT / "src" / "js" / "views" / "trainerView.js",
    ROOT / "src" / "js" / "app.js",
]

SCULPT_WEBP = ROOT / "assets" / "discobolus-sculpture.webp"
ANAT_WEBP = ROOT / "assets" / "discobolus-anatomy.webp"
SCULPT_MP4 = ROOT / "assets" / "discobolus-sculpture.mp4"
ANAT_MP4 = ROOT / "assets" / "discobolus-anatomy.mp4"


def to_data_uri(path: Path, mime: str = "image/webp") -> str:
    raw = path.read_bytes()
    b64 = base64.b64encode(raw).decode("ascii")
    return f"data:{mime};base64,{b64}"


def strip_esm(code: str) -> str:
    # Remove single-line and multi-line import statements
    code = re.sub(r"^\s*import\s+[\s\S]*?from\s+['\"][^'\"]+['\"];?\s*\n?", "", code, flags=re.MULTILINE)
    # Remove leading 'export ' keywords
    code = re.sub(r"^\s*export\s+(?=(const|let|var|function|async\s+function|class)\b)", "", code, flags=re.MULTILINE)
    return code.strip()


def build_parts(
    sculpture_uri: str,
    anatomy_uri: str,
    sculpture_video_uri: str = "",
    anatomy_video_uri: str = "",
):
    css_bundle = "\n\n".join(p.read_text(encoding="utf-8") for p in CSS_FILES)
    js_parts = [f"// --- {p.relative_to(ROOT)} ---\n{strip_esm(p.read_text(encoding='utf-8'))}" for p in JS_FILES]
    js_bundle = "(function () {\n'use strict';\n\n" + "\n\n".join(js_parts) + "\n\n})();"

    js_bundle = js_bundle.replace("./assets/discobolus-sculpture.webp", sculpture_uri)
    js_bundle = js_bundle.replace("./assets/discobolus-anatomy.webp", anatomy_uri)
    if sculpture_video_uri:
        js_bundle = js_bundle.replace("./assets/discobolus-sculpture.mp4", sculpture_video_uri)
    if anatomy_video_uri:
        js_bundle = js_bundle.replace("./assets/discobolus-anatomy.mp4", anatomy_video_uri)
    return css_bundle, js_bundle


def build_html(
    sculpture_uri: str,
    anatomy_uri: str,
    sculpture_video_uri: str = "",
    anatomy_video_uri: str = "",
) -> str:
    css_bundle, js_bundle = build_parts(
        sculpture_uri,
        anatomy_uri,
        sculpture_video_uri,
        anatomy_video_uri,
    )
    return f"""<!DOCTYPE html>
<html lang="pt-BR" data-theme="a" data-mode="light" data-color-mode="auto">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>JM Atividade Física · Juca Moreno — Protótipo Interativo</title>
  <meta name="description" content="Protótipo completo da JM Atividade Física com Juca Moreno: 3 identidades visuais, Landing Page com Discóbolo Raio-X interativo, Área do Aluno e Painel do Juca." />
  <script>
    (function(){{try{{var s=JSON.parse(localStorage.getItem("jm_proto_v3")||"{{}}");var t=["a","b","c"].indexOf(s.theme)>=0?s.theme:"a";var cm=["light","dark","auto"].indexOf(s.colorMode)>=0?s.colorMode:"auto";var r=cm==="auto"?(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):cm;var h=document.documentElement;h.setAttribute("data-theme",t);h.setAttribute("data-color-mode",cm);h.setAttribute("data-mode",r);}}catch(_){{}}}})();
  </script>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='10' fill='%232B4A3A'/%3E%3Ctext x='32' y='42' text-anchor='middle' fill='%23FBF9F4' font-family='Georgia,serif' font-size='28' font-weight='700'%3EJM%3C/text%3E%3C/svg%3E" />
  <style>
{css_bundle}
  </style>
</head>
<body data-theme="a" data-mode="light">
  <div id="jm-topbar-host"></div>
  <main id="jm-main-host"></main>
  <div id="jm-footer-host"></div>
  <div id="jm-toast-host"></div>
  <script>
{js_bundle}
  </script>
</body>
</html>
"""


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--placeholders", action="store_true", help="Write dist with URI placeholders instead of base64")
    parser.add_argument("--inject-artifact", type=str, default=None, help="Path to artifact HTML file to overwrite with full standalone bundle")
    args = parser.parse_args()

    real_sculpt = to_data_uri(SCULPT_WEBP)
    real_anat = to_data_uri(ANAT_WEBP)
    real_sculpt_vid = to_data_uri(SCULPT_MP4, "video/mp4") if SCULPT_MP4.exists() else ""
    real_anat_vid = to_data_uri(ANAT_MP4, "video/mp4") if ANAT_MP4.exists() else ""

    sculpt_uri = "__DISCOBOLUS_SCULPTURE_URI__" if args.placeholders else real_sculpt
    anat_uri = "__DISCOBOLUS_ANATOMY_URI__" if args.placeholders else real_anat
    sculpt_vid_uri = "__DISCOBOLUS_SCULPTURE_VIDEO_URI__" if args.placeholders else real_sculpt_vid
    anat_vid_uri = "__DISCOBOLUS_ANATOMY_VIDEO_URI__" if args.placeholders else real_anat_vid

    DIST_OUT.parent.mkdir(parents=True, exist_ok=True)
    html = build_html(sculpt_uri, anat_uri, sculpt_vid_uri, anat_vid_uri)
    DIST_OUT.write_text(html, encoding="utf-8")
    print(f"Generated {DIST_OUT} ({DIST_OUT.stat().st_size / 1024:.1f} KB)")

    if args.inject_artifact:
        art_path = Path(args.inject_artifact)
        full_html = build_html(real_sculpt, real_anat, real_sculpt_vid, real_anat_vid)
        art_path.write_text(full_html, encoding="utf-8")
        print(f"Updated artifact {art_path} ({art_path.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
