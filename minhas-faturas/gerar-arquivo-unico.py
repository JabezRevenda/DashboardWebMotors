#!/usr/bin/env python3
"""Gera as versões em arquivo único (CSS, ícones e JS embutidos), para abrir com dois cliques.

  minhas-faturas-5-versoes.html            as 5 versões, com a barra para alternar entre elas
  versoes-separadas/versao-N-<nome>.html   uma versão por arquivo

Uso: python3 gerar-arquivo-unico.py
"""
from pathlib import Path

base = Path(__file__).resolve().parent
html = (base / 'index.html').read_text(encoding='utf-8')

VERSOES = [
    (1, 'passo-a-passo'),
    (2, 'abas'),
    (3, 'resumo-lateral'),
    (4, 'conta-detalhada'),
    (5, 'tres-colunas'),
]


def read(rel):
    text = (base / rel).read_text(encoding='utf-8')
    if rel.endswith('.js'):
        assert '</script' not in text.lower(), rel
    return text


def replace_once(doc, tag, content):
    assert doc.count(tag) == 1, tag
    return doc.replace(tag, content)


def build(versoes, proto=None):
    doc = html
    doc = replace_once(doc, '<link rel="stylesheet" href="css/revendamais-ds.css">', '<style>\n' + read('css/revendamais-ds.css') + '\n</style>')
    doc = replace_once(doc, '<link rel="stylesheet" href="css/minhas-faturas-versoes.css">', '<style>\n' + read('css/minhas-faturas-versoes.css') + '\n</style>')
    doc = replace_once(doc, '<script src="js/rm-icons.js"></script>', '<script>\n' + read('js/rm-icons.js') + '\n</script>')
    for n, slug in VERSOES:
        tag = f'<script src="js/versoes/v{n}-{slug}.js"></script>'
        js = f'<script>\n{read(f"js/versoes/v{n}-{slug}.js")}\n</script>' if n in versoes else ''
        doc = replace_once(doc, tag, js)
    core = read('js/minhas-faturas.js')
    prefix = f'window.RM_PROTO = {proto};\n' if proto else ''
    doc = replace_once(doc, '<script src="js/minhas-faturas.js"></script>', '<script>\n' + prefix + core + '\n</script>')
    return doc


def write(rel, doc):
    out = base / rel
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(doc, encoding='utf-8')
    print(f'{rel}: {len(doc.encode("utf-8")) // 1024} KB')


write('minhas-faturas-5-versoes.html', build([n for n, _ in VERSOES]))
for n, slug in VERSOES:
    write(f'versoes-separadas/versao-{n}-{slug}.html', build([n], proto='{ versao: %d, fixa: true }' % n))
