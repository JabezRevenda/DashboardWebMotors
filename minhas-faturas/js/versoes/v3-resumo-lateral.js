/* Versão 3 · Resumo lateral
   Conteúdo à esquerda (incluído · contratado · pode contratar) e o box de valor
   fixo à direita, como o resumo de um carrinho: cada item da fatura, o total,
   o vencimento e os botões de boleto e extrato. Mudanças aparecem na hora. */
(window.RM_VERSOES = window.RM_VERSOES || []).push({
  id: 3,
  nome: 'Resumo lateral',
  render: function (h) {
    var t = h.t;
    var contracted = h.contracted();
    var av = h.available();
    var nAv = av.limites.length + av.recursos.filter(function (a) { return !a.selected; }).length;

    function group(id, iconName, title, meta, inner) {
      return '<section class="v3-group" aria-labelledby="' + id + '">' +
        '<div class="v3-group__head"><h3 class="v3-group__title" id="' + id + '">' + h.icon(iconName) + title + '</h3><span class="v3-group__meta">' + meta + '</span></div>' +
        inner +
      '</section>';
    }

    var lines = '<li class="v3-line"><span class="v3-line__name">' + h.esc(h.plano.nome) + '<small>Plano mensal · valor fixo</small></span><span class="v3-line__val">' + h.money(h.plano.valor) + '</span></li>' +
      contracted.map(function (c) {
        var cls = c.status === 'new' ? ' is-new' : (c.status === 'removed' ? ' is-removed' : '');
        var small = c.kind === 'limite'
          ? c.qtyLabel + (c.status === 'more' || c.status === 'less' ? ' (antes ' + c.baseLabel + ')' : '')
          : 'Recurso adicional';
        if (c.status === 'new') small = 'Novo · ' + small;
        var v = c.status === 'removed' ? c.baseValue : c.value;
        return '<li class="v3-line' + cls + '"><span class="v3-line__name">' + h.esc(c.name) + '<small>' + h.esc(small) + '</small></span>' +
          '<span class="v3-line__val">' + (c.status === 'new' ? '+ ' : '') + (v || c.kind === 'limite' ? h.money(v) : 'Grátis') + '</span></li>';
      }).join('');

    var aside =
      '<aside class="v3-aside" aria-label="Valor da fatura">' +
        '<div class="rm-card v3-summary">' +
          '<div class="v3-summary__head"><div><div class="v3-summary__kicker">Sua fatura</div><div class="v3-summary__month">' + h.mes.nome + '</div></div>' + h.statusBadge() + '</div>' +
          '<div class="v3-summary__due">' + h.icon('calendar') + h.dueText() + '</div>' +
          '<ul class="v3-lines" aria-label="Itens da fatura">' + lines + '</ul>' +
          '<div class="v3-total"><span class="v3-total__label">Total</span><span class="v3-total__value">' + h.money(t.total) + '</span></div>' +
          h.preview() +
          h.actions({ block: true }) +
        '</div>' +
      '</aside>';

    var main =
      group('v3-g1', 'box-open', 'Incluído no seu plano', h.esc(h.plano.nome) + ' · <b>' + h.money(h.plano.valor) + '</b>/mês, valor fixo',
        '<div class="rm-items rm-items--card">' + h.included().map(h.includedRow).join('') + '</div>') +
      group('v3-g2', 'circle-check', 'Contratado além do plano', '<b>' + h.money(t.contratados) + '</b>/mês',
        '<div class="rm-items rm-items--card">' +
          (contracted.length
            ? contracted.map(function (c) { return h.contractedRow(c, 'mine'); }).join('')
            : '<div class="rm-items__empty">Você ainda não contratou nada além do plano.</div>') +
        '</div>') +
      group('v3-g3', 'cart-plus', 'Você também pode contratar', nAv + ' opções',
        '<div class="rm-items rm-items--card">' +
          '<div class="rm-items__subhead">Ampliar o plano</div>' +
          av.limites.map(function (a) { return h.availableRow(a, 'shop'); }).join('') +
          '<div class="rm-items__subhead">Recursos adicionais</div>' +
          av.recursos.map(function (a) { return h.availableRow(a, 'shop'); }).join('') +
        '</div>');

    return '<div class="v3-grid"><div class="v3-main">' + main + '</div>' + aside + '</div>';
  }
});
