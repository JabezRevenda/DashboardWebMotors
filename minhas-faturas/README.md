# Minhas Faturas — redesenho + Design System Revenda Mais

| Arquivo | O que é |
|---|---|
| `index.html` | Tela **Minhas Faturas**: navbar, título, breadcrumb, ações, listagem e o modal de detalhe da fatura (abre automaticamente). |
| `minhas-faturas-arquivo-unico.html` | A mesma tela em **um único arquivo** (CSS, ícones e JS embutidos), para enviar ou abrir em qualquer lugar. Gerado por `gerar-arquivo-unico.py`. |
| `design-system.html` | Documentação do design system: cores, tipografia, espaçamento, ícones e componentes com exemplo e código. |
| `css/revendamais-ds.css` | Tokens (`--rm-*`) e componentes (`.rm-*`). Única folha de estilo das duas páginas. |
| `js/rm-icons.js` | Sprite de ícones SVG (Font Awesome Free 6, CC BY 4.0) injetado na página. Uso: `<svg class="rm-icon"><use href="#i-car"></use></svg>`. |
| `js/minhas-faturas.js` | Dados de exemplo e regras do modal: limites do plano, pacotes adicionais, recursos adicionais e confirmação de alterações. |

## Como abrir

Abra `index.html` direto no navegador (funciona via `file://`). A fonte Nunito vem do Google Fonts; sem internet, cai para a fonte do sistema.

## Paleta

**Página e lista de faturas: iguais ao sistema atual**

- Links, ícone do breadcrumb e botão "Meu cartão": `#117D95` (`--rm-teal-500`).
- Botão "Notas fiscais": fundo `#E5E5E5`, texto `#333333`.
- Botão "Cancelar assinatura": `#D84A38` (`--rm-cancel-500`).
- Pílula "PAGO": `#269957`. Botão "Ações": `#2E2E3A`.
- Título `#222222`, linha do título `#DBDFE6`, fundo `#F7F7FF`, cabeçalho da lista `#E9E9F5`, texto `#3C4857`.

**Conteúdo novo (modal da fatura): cores da navbar**

- **Vermelho `#E22446`** (`--rm-primary`): ação principal, números de etapa, total a pagar, uso acima do limite.
- **Azul-escuro `#2E2E3A`** (`--rm-ink`): card de total, botões de ação recorrentes, valores.

## Cenário de exemplo

| Item | Valor |
|---|---|
| Plano 1.0 (plano mensal) | R$ 550,00 |
| 1 CNPJ adicional (adicional do plano) | R$ 100,00 |
| Nota Fiscal (recurso adicional) | R$ 200,00 |
| **Total da fatura** | **R$ 850,00** |

Uso atual, todos dentro do limite: 8 de 10 usuários, 42 de 50 veículos, 2 de 2 CNPJ e 1 de 2 GB.

Depois de alterar `index.html`, o CSS ou os scripts, rode `python3 gerar-arquivo-unico.py` para atualizar o arquivo único.

## Integração

Os dados em `js/minhas-faturas.js` (`PLANO`, `LIMITES`, `ADICIONAIS`) são mocks com o cenário acima. Para ligar ao backend, troque esses arrays pela resposta da API e envie `state.active` / `state.ex` no clique de **Confirmar alterações**.
