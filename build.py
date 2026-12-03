#!/usr/bin/env python3
"""Une src/ en un solo archivo dist/index.html (lo que se publica como artefacto).

src/index.html enlaza css/app.css y js/*.js para editar por partes. Este script los
mete en línea, en el mismo orden, dentro de un bloque { } para no ensuciar el ámbito global.
"""
import os, re, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC, DIST = os.path.join(ROOT, 'src'), os.path.join(ROOT, 'dist')
html = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
css = open(os.path.join(SRC, 'css', 'app.css'), encoding='utf-8').read()
html = html.replace('<link rel="stylesheet" href="css/app.css">', '<style>\n' + css + '</style>')
names = re.findall(r'<script src="js/([\w-]+\.js)"></script>', html)
if not names:
    sys.exit('No encontré los <script src="js/..."> en src/index.html')
js = '\n'.join(open(os.path.join(SRC, 'js', n), encoding='utf-8').read() for n in names)
if '</script' in js.lower():
    sys.exit('Un módulo contiene "</script": rompería el HTML.')
tags = '\n'.join(f'<script src="js/{n}"></script>' for n in names)
assert tags in html, 'Los <script src> deben ir juntos y en orden'
html = html.replace(tags, '<script>\n{\n' + js + '}\n</script>')
os.makedirs(DIST, exist_ok=True)
open(os.path.join(DIST, 'index.html'), 'w', encoding='utf-8').write(html)
print(f'dist/index.html: {len(html.encode())//1024} KB, {len(names)} módulos')
