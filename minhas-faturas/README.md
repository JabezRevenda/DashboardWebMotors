# Minhas Faturas — redesenho + Design System Revenda Mais

| Arquivo | O que é |
|---|---|
| `index.html` | Tela **Minhas Faturas**: navbar, título, breadcrumb, ações, listagem e o modal de detalhe da fatura (abre automaticamente). |
| `design-system.html` | Documentação do design system: cores, tipografia, espaçamento, ícones e componentes com exemplo e código. |
| `css/revendamais-ds.css` | Tokens (`--rm-*`) e componentes (`.rm-*`). Única folha de estilo das duas páginas. |
| `js/rm-icons.js` | Sprite de ícones SVG (Font Awesome Free 6, CC BY 4.0) injetado na página. Uso: `<svg class="rm-icon"><use href="#i-car"></use></svg>`. |
| `js/minhas-faturas.js` | Dados de exemplo e regras do modal: limites do plano, pacotes adicionais, recursos adicionais e confirmação de alterações. |

## Como abrir

Abra `index.html` direto no navegador (funciona via `file://`). A fonte Nunito vem do Google Fonts; sem internet, cai para a fonte do sistema.

## Paleta

As cores são as da navbar do Revenda Mais:

- **Vermelho `#E22446`** (`--rm-primary`): ação principal, links, números de etapa, total a pagar, uso acima do limite.
- **Azul-escuro `#2E2E3A`** (`--rm-ink`): navbar, card de total, botões de ação recorrentes, valores.
- Fundo `#F7F7FF`, bordas `#E9E9F5`, texto `#3C4857`.

## Integração

Os dados em `js/minhas-faturas.js` (`PLANO`, `LIMITES`, `ADICIONAIS`) são mocks com os valores do protótipo "Minhas Faturas - Nova tela". Para ligar ao backend, troque esses arrays pela resposta da API e envie `state.active` / `state.ex` no clique de **Confirmar alterações**.
