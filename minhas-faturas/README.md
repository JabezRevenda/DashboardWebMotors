# Minhas Faturas — redesenho + Design System Revenda Mais

| Arquivo | O que é |
|---|---|
| `minhas-faturas-5-versoes.html` | **As 5 versões em um único arquivo** (CSS, ícones e JS embutidos). A barra escura no rodapé troca a versão e a situação da fatura (em aberto / paga). |
| `versoes-separadas/versao-N-*.html` | Cada versão sozinha em um arquivo, para mandar para alguém avaliar uma só. |
| `index.html` | A tela de desenvolvimento: navbar, título, breadcrumb, ações, listagem e o modal da fatura (abre automaticamente). Aceita `#v1` a `#v5` na URL. |
| `design-system.html` | Documentação do design system: cores, tipografia, espaçamento, ícones e componentes com exemplo e código. |
| `css/revendamais-ds.css` | Tokens (`--rm-*`) e componentes (`.rm-*`). |
| `css/minhas-faturas-versoes.css` | Só o layout de cada versão do modal (`.v1-*` a `.v5-*`). |
| `js/rm-icons.js` | Sprite de ícones SVG (Font Awesome Free 6, CC BY 4.0) injetado na página. Uso: `<svg class="rm-icon"><use href="#i-car"></use></svg>`. |
| `js/minhas-faturas.js` | Núcleo do modal: dados do cenário, regras (limites, adicionais, recursos, confirmação), boleto, extrato e a barra do protótipo. |
| `js/versoes/v1…v5-*.js` | O HTML de cada versão, montado a partir dos helpers do núcleo. |

## Como abrir

Abra `minhas-faturas-5-versoes.html` direto no navegador (funciona via `file://`). A fonte Nunito vem do Google Fonts; sem internet, cai para a fonte do sistema.

Depois de alterar `index.html`, o CSS ou os scripts, rode `python3 gerar-arquivo-unico.py` para atualizar os arquivos únicos.

## As 5 versões do modal

Todas têm o **box de valor** (total, situação, como o valor é formado, **Emitir boleto** e **Ver extrato**), nenhuma mostra o preço do plano em tamanho gigante, e todas respondem às mesmas perguntas: *o que tem no plano*, *o que eu contratei* e *o que posso contratar*.

| Versão | Ideia | Boa para |
|---|---|---|
| 1 · Passo a passo | Box de valor no topo e três etapas numeradas, na ordem das perguntas. | Quem lê de cima para baixo; mais próxima da tela atual. |
| 2 · Abas | Box de valor em faixa e abas: Resumo, O que tem no plano, O que você contratou, Contratar mais. | Tela curta, sem rolagem longa. |
| 3 · Resumo lateral | Conteúdo à esquerda e o resumo da fatura fixo à direita, como um carrinho. | Ver o total mudar na hora enquanto contrata. |
| 4 · Conta detalhada | Total a pagar e uma tabela que lê como conta de consumo: plano, o que ele inclui, contratados e total. | Quem confere item a item, como um financeiro. |
| 5 · Três colunas | Plano + contratado = total; abaixo, Incluído · Contratado · Disponível lado a lado. | Entender tudo de relance; o item muda de coluna ao contratar. |

**Boleto e extrato** abrem dentro do modal (com "Voltar para a fatura"). Os dois usam o valor confirmado; com alterações pendentes, aparece um aviso. A linha digitável é um código de exemplo.

## Paleta

**Página e lista de faturas: iguais ao sistema atual**

- Links, ícone do breadcrumb e botão "Meu cartão": `#117D95` (`--rm-teal-500`).
- Botão "Notas fiscais": fundo `#E5E5E5`, texto `#333333`.
- Botão "Cancelar assinatura": `#D84A38` (`--rm-cancel-500`).
- Pílula "PAGO": `#269957`. Fatura em aberto: pílula `#2E2E3A` (a confirmar com a cor usada hoje no sistema). Botão "Ações": `#2E2E3A`.
- Título `#222222`, linha do título `#DBDFE6`, fundo `#F7F7FF`, cabeçalho da lista `#E9E9F5`, texto `#3C4857`.

**Conteúdo novo (modal da fatura): cores da navbar**

- **Vermelho `#E22446`** (`--rm-primary`): ação principal (Emitir boleto, Confirmar), números de etapa, total a pagar, itens contratados e pendentes.
- **Azul-escuro `#2E2E3A`** (`--rm-ink`): card de total, itens do plano, botões Contratar/Adicionar, valores.

## Cenário de exemplo

| Item | Valor |
|---|---|
| Plano 1.0 (plano mensal) | R$ 550,00 |
| 1 CNPJ adicional (adicional do plano) | R$ 100,00 |
| Nota Fiscal (recurso adicional) | R$ 200,00 |
| **Total da fatura** | **R$ 850,00** |

Uso atual, todos dentro do limite: 8 de 10 usuários, 42 de 50 veículos, 2 de 2 CNPJ e 1 de 2 GB. Fatura em aberto com vencimento em 15/12/2026 (ou paga em 08/12/2026, pela barra do protótipo).

As descrições curtas dos recursos adicionais ("Emita notas fiscais pelo sistema." etc.) são textos de exemplo para revisar com o time de produto.

## Integração

Os dados em `js/minhas-faturas.js` (`PLANO`, `FATURA`, `LIMITES`, `ADICIONAIS`) são mocks com o cenário acima. Para ligar ao backend, troque esses objetos pela resposta da API, envie `state.active` / `state.ex` no clique de **Confirmar alterações** e ligue os botões de boleto (copiar código, PDF, e-mail) e extrato (PDF, imprimir) aos serviços reais. A barra do protótipo (`.rm-proto`) não vai para produção.
