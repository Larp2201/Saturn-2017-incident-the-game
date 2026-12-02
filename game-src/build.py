#!/usr/bin/env python3
"""Bundle src/*.js into one self-contained dist/index.html."""
import pathlib

root = pathlib.Path(__file__).parent
js = "\n".join(p.read_text() for p in sorted((root / "src").glob("*.js")))
html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-fullscreen">
<meta name="theme-color" content="#000000">
<title>The 2017 Saturn Incident</title>
<style>
html,body{{margin:0;padding:0;background:#000;width:100%;height:100%;overflow:hidden;position:fixed;inset:0;
  touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;overscroll-behavior:none}}
canvas{{display:block;width:100%;height:100%;touch-action:none;image-rendering:pixelated;image-rendering:crisp-edges}}
</style>
</head>
<body>
<canvas id="c"></canvas>
<script>
{js}
</script>
</body>
</html>
"""
out = root.parent / "www" / "index.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html)
print(f"wrote {out} ({len(html)//1024} KB)")
