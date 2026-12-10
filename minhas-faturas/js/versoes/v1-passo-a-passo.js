/* Versão 1 · Passo a passo
   Box de valor no topo (total + como o valor é formado + boleto/extrato) e três
   etapas em sequência: 1. o que está no plano · 2. o que você contratou ·
   3. o que você pode contratar. */
(window.RM_VERSOES = window.RM_VERSOES || []).push({
  id: 1,
  nome: 'Passo a passo',
  render: function (h) {
    var t = h.t;
    var contracted = h.contracted();
    var av = h.available();
    var ativos = contracted.filter(function (c) { return c.status !== 'removed'; }).length;
    var etapa = { plano: 1, extras: 2, recursos: 2 }; // liga cada linha do box à etapa correspondente

    var breakdown = h.composition().map(function (r) {
      return '<div class="rm-breakdown__row">' +
        '<span class="rm-breakdown__label"><span class="rm-breakdown__num">' + etapa[r.key] + '</span>' +
        '<span>' + h.esc(r.label) + '<span class="rm-breakdown__detail">' + h.esc(r.hint) + '</span></span></span>' +
        h.moneyCell(r.value) +
      '</div>';
    }).join('');

    return '' +
      '<section class="v1-value" aria-label="Valor da fatura">' +
        '<div class="rm-hero-card">' +
          '<div class="rm-hero-card__label">Total da fatura de ' + h.mes.curto + '</div>' +
          '<div class="rm-hero-card__value">' + h.money(t.total) + '</div>' +
          h.status() + h.preview() +
          h.actions({ theme: 'dark' }) +
        '</div>' +
        '<div class="rm-card rm-breakdown">' +
          '<div class="rm-breakdown__title">Como esse valor é formado</div>' + breakdown +
          '<div class="rm-breakdown__row rm-breakdown__row--total"><span>Total a pagar</span>' + h.moneyCell(t.total, { strong: true }) + '</div>' +
        '</div>' +
      '</section>' +

      '<section class="rm-section" aria-labelledby="v1-s1">' +
        h.head({
          id: 'v1-s1', step: 1, title: 'O que está incluído no seu plano',
          desc: 'Você paga um valor fixo por mês e já tem tudo isto. A barra mostra quanto você está usando.',
          aside: '<span class="rm-chip">' + h.icon('box-open') + '<span>' + h.esc(h.plano.nome) + ' · <b>' + h.money(h.plano.valor) + '</b>/mês</span></span>'
        }) +
        '<div class="rm-usage-grid">' + h.included().map(h.usageTile).join('') + '</div>' +
      '</section>' +

      '<section class="rm-section" aria-labelledby="v1-s2">' +
        h.head({
          id: 'v1-s2', step: 2, title: 'O que você contratou além do plano',
          desc: 'Cobrado todo mês junto com o plano. Ajuste a quantidade ou remova quando quiser.',
          aside: '<span class="rm-chip rm-chip--primary"><span>' + ativos + (ativos === 1 ? ' item' : ' itens') + ' · <b>' + h.money(t.contratados) + '</b>/mês</span></span>'
        }) +
        '<div class="rm-items rm-items--card">' +
          (contracted.length
            ? contracted.map(function (c) { return h.contractedRow(c, 'mine'); }).join('')
            : '<div class="rm-items__empty">Você ainda não contratou nada além do plano.</div>') +
        '</div>' +
      '</section>' +

      '<section class="rm-section" aria-labelledby="v1-s3">' +
        h.head({
          id: 'v1-s3', step: 3, title: 'O que você pode contratar',
          desc: 'Escolha o que precisa. O novo total aparece no rodapé e só vale depois que você confirmar.'
        }) +
        '<h4 class="rm-subhead">' + h.icon('layer-group') + 'Ampliar o plano <small>· mais capacidade nos itens do plano</small></h4>' +
        '<div class="rm-offers rm-offers--limites">' + av.limites.map(function (a) { return h.offerCard(a, 'shop'); }).join('') + '</div>' +
        '<h4 class="rm-subhead">' + h.icon('puzzle') + 'Recursos adicionais <small>· novas funções no sistema</small></h4>' +
        '<div class="rm-offers rm-offers--recursos">' + av.recursos.map(function (a) { return h.offerCard(a, 'shop'); }).join('') + '</div>' +
      '</section>';
  }
});
