/* Versão 4 · Conta detalhada
   Lê como uma conta de consumo: box "Total a pagar" com situação, vencimento e
   ações; depois uma única tabela com o plano (e o que ele inclui), o que foi
   contratado além dele e o total. Abaixo, a lista do que pode contratar. */
(window.RM_VERSOES = window.RM_VERSOES || []).push({
  id: 4,
  nome: 'Conta detalhada',
  render: function (h) {
    var t = h.t;
    var contracted = h.contracted();
    var av = h.available();

    function fact(label, value) { return '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>'; }

    var value =
      '<section class="rm-card v4-value" aria-label="Valor da fatura">' +
        '<div class="v4-value__main"><div class="v4-label">Total a pagar</div><div class="v4-amount">' + h.money(t.total) + '</div>' + h.preview() + '</div>' +
        '<dl class="rm-facts">' +
          fact('Situação', h.statusBadge()) +
          fact(h.paga ? 'Pagamento' : 'Vencimento', h.paga ? h.fatura.pagaEm : h.fatura.vencimento) +
          fact('Referência', h.mes.nome) +
        '</dl>' +
        '<div class="v4-value__actions">' + h.actions({ block: true }) + '</div>' +
      '</section>';

    var planRows = h.included().map(function (u) {
      return '<tr class="rm-bill__sub' + (u.over ? ' is-over' : '') + '">' +
        '<td>' + h.icon('check', 'rm-bill__check') + '<span class="rm-bill__name">' + h.esc(u.label) + '</span><span class="rm-bill__hint">' + u.meta + '</span></td>' +
        '<td class="is-center">' + h.esc(u.qty) + '</td>' +
        '<td class="is-right"><span class="rm-bill__incl">' + h.icon('check') + 'Incluído</span></td>' +
        '<td></td>' +
      '</tr>';
    }).join('');

    var mineRows = contracted.length ? contracted.map(function (c) {
      var cls = c.status === 'removed' ? ' is-removed' : (c.status === 'new' ? ' is-new' : '');
      return '<tr class="rm-bill__sub' + cls + '">' +
        '<td>' + h.icon('circle-plus', 'rm-bill__plus') + '<span class="rm-bill__name-wrap"><span class="rm-bill__name">' + h.esc(c.name) + '</span>' + h.changeBadge(c) + '</span><span class="rm-bill__hint">' + h.esc(c.desc) + '</span></td>' +
        '<td class="is-center">' + (c.kind === 'limite' ? h.qty(c.i, 'bill') : '1') + '</td>' +
        '<td class="is-right">' + h.moneyCell(c.status === 'removed' ? c.baseValue : c.value, { free: c.kind === 'recurso' && c.price === 0 }) + '</td>' +
        '<td class="is-right">' + (c.kind === 'recurso' ? h.toggleBtn(c.i, 'bill') : '') + '</td>' +
      '</tr>';
    }).join('') : '<tr class="rm-bill__sub rm-bill__empty"><td colspan="4">Nada contratado além do plano.</td></tr>';

    var bill =
      '<section class="rm-card v4-bill" aria-labelledby="v4-bill-t">' +
        '<div class="v4-bill__title"><h3 id="v4-bill-t">Detalhamento da fatura</h3><span class="rm-chip">' + h.icon('calendar') + 'Período de uso: ' + h.fatura.periodo + '</span></div>' +
        '<div class="rm-table-wrap">' +
          '<table class="rm-table rm-bill">' +
            '<colgroup><col><col style="width:130px"><col style="width:150px"><col style="width:118px"></colgroup>' +
            '<thead><tr><th scope="col">Item</th><th scope="col" class="is-center">Quantidade</th><th scope="col" class="is-right">Valor por mês</th><th scope="col" class="is-right"><span class="rm-sr-only">Ação</span></th></tr></thead>' +
            '<tbody>' +
              '<tr class="rm-bill__group"><td><span class="rm-bill__gicon">' + h.icon('box-open') + '</span><b>' + h.esc(h.plano.nome) + '</b><span class="rm-bill__hint">valor fixo · já inclui os itens abaixo</span></td><td></td><td class="is-right">' + h.moneyCell(h.plano.valor) + '</td><td></td></tr>' +
              planRows +
              '<tr class="rm-bill__group"><td><span class="rm-bill__gicon">' + h.icon('circle-plus') + '</span><b>Contratado além do plano</b><span class="rm-bill__hint">cobrado junto com o plano</span></td><td></td><td class="is-right">' + h.moneyCell(t.contratados) + '</td><td></td></tr>' +
              mineRows +
              '<tr class="rm-bill__total"><td colspan="2">Total da fatura</td><td class="is-right">' + h.moneyCell(t.total) + '</td><td></td></tr>' +
            '</tbody>' +
          '</table>' +
        '</div>' +
      '</section>';

    function shopRow(a) {
      var isLim = a.kind === 'limite';
      var on = isLim ? a.added > 0 : a.selected;
      var badge = on ? '<span class="rm-badge rm-badge--primary">' + (isLim ? '+' + h.esc(a.addedLabel) : 'Será contratado') + '</span>' : '';
      return '<tr class="rm-bill__sub' + (on ? ' is-new' : '') + '">' +
        '<td>' + h.icon(a.icon, 'rm-bill__ico') + '<span class="rm-bill__name-wrap"><span class="rm-bill__name">' + h.esc(a.name) + '</span>' + badge + '</span><span class="rm-bill__hint">' + h.esc(a.desc) + '</span></td>' +
        '<td class="is-right">' + h.moneyCell(a.price, { free: a.price === 0 }) + (isLim ? '<span class="rm-bill__hint">' + h.esc(a.per) + '</span>' : '') + '</td>' +
        '<td class="is-right">' + (isLim ? h.addBtn(a.i, 'shop') : h.toggleBtn(a.i, 'shop')) + '</td>' +
      '</tr>';
    }

    var shop =
      '<section class="rm-section v4-shop" aria-labelledby="v4-s2">' +
        h.head({ id: 'v4-s2', title: 'Quer contratar mais?', desc: 'Adicione o que precisa. O novo total aparece no rodapé e só vale depois que você confirmar.' }) +
        '<div class="rm-card v4-bill"><div class="rm-table-wrap">' +
          '<table class="rm-table rm-bill rm-bill--shop">' +
            '<colgroup><col><col style="width:160px"><col style="width:130px"></colgroup>' +
            '<thead><tr><th scope="col">Opção</th><th scope="col" class="is-right">Valor por mês</th><th scope="col" class="is-right"><span class="rm-sr-only">Ação</span></th></tr></thead>' +
            '<tbody>' +
              '<tr class="rm-bill__group"><td colspan="3"><span class="rm-bill__gicon">' + h.icon('layer-group') + '</span><b>Ampliar o plano</b><span class="rm-bill__hint">mais capacidade nos itens do plano</span></td></tr>' +
              av.limites.map(shopRow).join('') +
              '<tr class="rm-bill__group"><td colspan="3"><span class="rm-bill__gicon">' + h.icon('puzzle') + '</span><b>Recursos adicionais</b><span class="rm-bill__hint">novas funções no sistema</span></td></tr>' +
              av.recursos.map(shopRow).join('') +
            '</tbody>' +
          '</table>' +
        '</div></div>' +
      '</section>';

    return value + bill + shop;
  }
});
