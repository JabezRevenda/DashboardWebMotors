#!/usr/bin/env python3
"""Gera minhas-faturas-arquivo-unico.html: a tela com CSS, ícones e JS embutidos.

Uso: python3 gerar-arquivo-unico.py
"""
from pathlib import Path

base = Path(__file__).resolve().parent
html = (base / 'index.html').read_text(encoding='utf-8')

def inline(tag, content):
    assert html.count(tag) == 1, tag
    return html.replace(tag, content)

css = (base / 'css/revendamais-ds.css').read_text(encoding='utf-8')
icons = (base / 'js/rm-icons.js').read_text(encoding='utf-8')
app = (base / 'js/minhas-faturas.js').read_text(encoding='utf-8')
for js in (icons, app):
    assert '</script' not in js.lower()

html = inline('<link rel="stylesheet" href="css/revendamais-ds.css">', '<style>\n' + css + '\n</style>')
html = inline('<script src="js/rm-icons.js"></script>', '<script>\n' + icons + '\n</script>')
html = inline('<script src="js/minhas-faturas.js"></script>', '<script>\n' + app + '\n</script>')

out = base / 'minhas-faturas-arquivo-unico.html'
out.write_text(html, encoding='utf-8')
print(f'{out.name}: {len(html.encode("utf-8")) // 1024} KB')
