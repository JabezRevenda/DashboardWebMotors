/* Versão 5 · Três colunas
   O box de valor vira uma conta visual: plano + contratado = total (com boleto e
   extrato). Abaixo, três colunas respondem às três perguntas lado a lado:
   Incluído no plano · Contratado por você · Disponível para contratar.
   Ao contratar, o item passa da terceira para a segunda coluna. */
(window.RM_VERSOES = window.RM_VERSOES || []).push({
  id: 5,
  nome: 'Três colunas',
  render: function (h) {
    var t = h.t;
    var inc = h.included();
    var contracted = h.contracted();
    var av = h.available();
    var ativos = contracted.filter(function (c) { return c.status !== 'removed'; }).length;
    var shop = av.limites.concat(av.recursos.filter(function (a) { return !a.selected; }));

    function tile(iconName, label, value, hint) {
      return '<div class="rm-card v5-tile"><div class="v5-tile__label">' + h.icon(iconName) + label + '</div>' +
        '<div class="v5-tile__value">' + value + '</div><div class="v5-tile__hint">' + hint + '</div></div>';
    }

    function col(tone, iconName, title, sub, items) {
      return '<section class="v5-col v5-col--' + tone + '" aria-labelledby="v5-' + tone + '">' +
        '<div class="v5-col__head"><span class="v5-col__icon">' + h.icon(iconName) + '</span><div>' +
          '<h3 class="v5-col__title" id="v5-' + tone + '">' + title + '</h3><div class="v5-col__sub">' + sub + '</div></div></div>' +
        '<div class="v5-list">' + items + '</div>' +
      '</section>';
    }

    function cardTop(iconName, tone, name, desc) {
      return '<div class="v5-card__top"><span class="rm-item__icon rm-item__icon--' + tone + '">' + h.icon(iconName) + '</span>' +
        '<div><div class="v5-card__name">' + h.esc(name) + '</div><div class="v5-card__desc">' + h.esc(desc) + '</div></div></div>';
    }

    var planCards = inc.map(function (u) {
      return '<div class="v5-card' + (u.over ? ' is-over' : '') + '">' +
        cardTop(u.icon, 'plan', u.label, u.qty + ' no plano') +
        h.progress(u) +
        '<div class="rm-usage__meta">' + u.meta + '</div>' +
      '</div>';
    }).join('');

    var mineCards = contracted.length ? contracted.map(function (c) {
      var cls = c.status === 'new' ? ' is-new' : (c.status === 'removed' ? ' is-removed' : '');
      return '<div class="v5-card' + cls + '">' +
        cardTop(c.icon, 'mine', c.name, c.desc) +
        h.changeBadge(c) +
        '<div class="v5-card__foot">' + h.price(c.status === 'removed' ? c.baseValue : c.value) +
          (c.kind === 'limite' ? h.qty(c.i, 'mine') : h.toggleBtn(c.i, 'mine')) + '</div>' +
      '</div>';
    }).join('') : '<div class="v5-empty">Nada contratado além do plano.</div>';

    // Cards compactos: nome, preço e botão numa linha (a descrição fica no título do card)
    function shopCard(a) {
      var isLim = a.kind === 'limite';
      var priceTxt = a.price ? h.money(a.price) + '/mês' + (isLim ? ' ' + a.per : '') : 'Grátis';
      return '<div class="v5-card v5-card--compact' + (isLim && a.added ? ' is-new' : '') + '" title="' + h.esc(a.desc) + '">' +
        '<span class="rm-item__icon rm-item__icon--shop">' + h.icon(a.icon) + '</span>' +
        '<div class="v5-card__main"><div class="v5-card__name">' + h.esc(a.name) + '</div>' +
          '<div class="v5-card__price' + (a.price ? '' : ' is-free') + '">' + h.esc(priceTxt) + '</div>' +
          (isLim && a.added ? '<span class="rm-badge rm-badge--primary">+' + h.esc(a.addedLabel) + ' nesta alteração</span>' : '') +
        '</div>' +
        (isLim ? h.addBtn(a.i, 'shop') : h.toggleBtn(a.i, 'shop')) +
      '</div>';
    }
    var livres = av.recursos.filter(function (a) { return !a.selected; });
    var shopCards =
      '<div class="v5-subhead">Ampliar o plano</div>' + av.limites.map(shopCard).join('') +
      (livres.length ? '<div class="v5-subhead">Recursos adicionais</div>' + livres.map(shopCard).join('') : '');

    return '' +
      '<section class="v5-eq" aria-label="Valor da fatura">' +
        tile('box-open', 'Seu plano', h.money(h.plano.valor), h.esc(h.plano.nome) + ' · valor fixo por mês') +
        '<span class="v5-op" aria-hidden="true">' + h.icon('plus') + '</span>' +
        tile('circle-check', 'Contratado por você', h.money(t.contratados), ativos + (ativos === 1 ? ' item' : ' itens') + ' além do plano') +
        '<span class="v5-op" aria-hidden="true">' + h.icon('equals') + '</span>' +
        '<div class="rm-hero-card v5-total">' +
          '<div class="rm-hero-card__label">Total da fatura de ' + h.mes.curto + '</div>' +
          '<div class="rm-hero-card__value">' + h.money(t.total) + '</div>' +
          h.status() + h.preview() +
          h.actions({ theme: 'dark' }) +
        '</div>' +
      '</section>' +
      '<div class="v5-cols">' +
        col('plan', 'box-open', 'Incluído no plano', 'Já vem no ' + h.esc(h.plano.nome) + ', sem custo extra', planCards) +
        col('mine', 'circle-check', 'Contratado por você', '<b>' + h.money(t.contratados) + '</b>/mês além do plano', mineCards) +
        col('shop', 'cart-plus', 'Disponível para contratar', shop.length + ' opções · escolha e confirme',
          shopCards) +
      '</div>';
  }
});
