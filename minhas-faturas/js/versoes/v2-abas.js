/* Versão 2 · Abas
   Box de valor em faixa (total, composição e ações) e o detalhe dividido em
   abas: Resumo · O que tem no plano · O que você contratou · Contratar mais.
   A aba Resumo responde às três perguntas em três cards. */
(window.RM_VERSOES = window.RM_VERSOES || []).push({
  id: 2,
  nome: 'Abas',
  render: function (h) {
    var t = h.t;
    var inc = h.included();
    var contracted = h.contracted();
    var av = h.available();
    var ativos = contracted.filter(function (c) { return c.status !== 'removed'; });
    var livres = av.recursos.filter(function (a) { return !a.selected; });
    var nAv = av.limites.length + livres.length;

    var tabs = [
      { id: 'resumo', label: 'Resumo' },
      { id: 'plano', label: 'O que tem no plano', count: inc.length },
      { id: 'contratados', label: 'O que você contratou', count: ativos.length },
      { id: 'contratar', label: 'Contratar mais', count: nAv }
    ];
    var cur = tabs.some(function (x) { return x.id === h.tab; }) ? h.tab : 'resumo';

    function perMonth(n) { return '<span class="rm-price">' + h.money(n) + '<small>/mês</small></span>'; }

    /* ---- Box de valor ---- */
    var comp = h.composition().map(function (r) {
      return '<div><dt>' + h.esc(r.label) + '<small>' + h.esc(r.hint) + '</small></dt><dd>' + h.money(r.value) + '</dd></div>';
    }).join('');
    var value =
      '<section class="rm-card v2-value" aria-label="Valor da fatura">' +
        '<div class="v2-value__total">' +
          '<div class="v2-label">Total da fatura de ' + h.mes.mesAno + '</div>' +
          '<div class="v2-amount">' + h.money(t.total) + '</div>' +
          '<div class="v2-state">' + h.statusBadge() + '<span>' + h.dueText() + '</span></div>' +
          h.preview() +
        '</div>' +
        '<dl class="v2-comp" aria-label="Como esse valor é formado">' + comp + '</dl>' +
        '<div class="v2-value__actions">' + h.actions({ block: true }) + '</div>' +
      '</section>';

    /* ---- Painéis ---- */
    function card(o) {
      return '<article class="rm-card v2-card">' +
        '<div class="v2-card__kicker"><span class="rm-item__icon rm-item__icon--' + o.tone + '">' + h.icon(o.icon) + '</span>' + o.kicker + '</div>' +
        '<div class="v2-card__title">' + o.title + '</div>' +
        '<div class="v2-card__value">' + o.value + '</div>' +
        '<ul class="v2-card__list' + (o.listCls || '') + '">' + o.list + '</ul>' +
        '<button type="button" class="rm-btn rm-btn--outline-dark rm-btn--md" data-action="tab" data-tab="' + o.tab + '">' + o.btn + h.icon('arrow-right') + '</button>' +
      '</article>';
    }

    var panels = {
      resumo: function () {
        var shopList = av.limites.slice(0, 2).concat(livres.slice(0, 2));
        return '<div class="v2-cards">' +
          card({
            tone: 'plan', icon: 'box-open', kicker: 'O que tem no seu plano', title: h.esc(h.plano.nome),
            value: '<b>' + h.money(h.plano.valor) + '</b> por mês · valor fixo',
            list: inc.map(function (u) { return '<li>' + h.icon('check') + '<span>' + h.esc(u.short) + '</span></li>'; }).join(''),
            tab: 'plano', btn: 'Ver uso do plano'
          }) +
          card({
            tone: 'mine', icon: 'circle-check', kicker: 'O que você contratou',
            title: ativos.length ? ativos.length + (ativos.length === 1 ? ' item além do plano' : ' itens além do plano') : 'Nada além do plano',
            value: '<b>' + h.money(t.contratados) + '</b> por mês',
            listCls: ' v2-card__list--mine',
            list: ativos.length
              ? ativos.map(function (c) { return '<li>' + h.icon('circle-plus') + '<span>' + h.esc(c.kind === 'limite' ? c.qtyLabel + ' adicional' : c.name) + '</span><span class="v2-card__price">' + (c.value ? h.money(c.value) : 'Grátis') + '</span></li>'; }).join('')
              : '<li class="v2-card__more">Você usa só o que vem no plano.</li>',
            tab: 'contratados', btn: 'Ver e ajustar'
          }) +
          card({
            tone: 'shop', icon: 'cart-plus', kicker: 'O que você pode contratar',
            title: nAv + ' opções disponíveis', value: 'Mais capacidade ou novos recursos',
            list: shopList.map(function (a) { return '<li>' + h.icon('plus') + '<span>' + h.esc(a.name) + '</span><span class="v2-card__price">' + (a.price ? h.money(a.price) : 'Grátis') + '</span></li>'; }).join('') +
              (nAv > shopList.length ? '<li class="v2-card__more">e mais ' + (nAv - shopList.length) + ' opções</li>' : ''),
            tab: 'contratar', btn: 'Ver opções'
          }) +
        '</div>';
      },
      plano: function () {
        return '<p class="v2-intro">O <b>' + h.esc(h.plano.nome) + '</b> custa <b>' + h.money(h.plano.valor) + ' por mês</b> (valor fixo) e inclui:</p>' +
          '<div class="rm-items rm-items--card">' + inc.map(h.includedRow).join('') + '</div>' +
          '<p class="v2-intro v2-intro--after">Precisa de mais capacidade? <button type="button" class="rm-btn rm-btn--outline-dark rm-btn--sm" data-action="tab" data-tab="contratar">Ver como ampliar' + h.icon('arrow-right') + '</button></p>';
      },
      contratados: function () {
        return '<p class="v2-intro">Itens cobrados todo mês junto com o plano. Você pode ajustar a quantidade ou remover.</p>' +
          '<div class="rm-items rm-items--card">' +
            (contracted.length
              ? contracted.map(function (c) { return h.contractedRow(c, 'mine'); }).join('')
              : '<div class="rm-items__empty">Você ainda não contratou nada além do plano.</div>') +
            '<div class="rm-items__total"><span>Total contratado além do plano</span>' + perMonth(t.contratados) + '</div>' +
          '</div>';
      },
      contratar: function () {
        return '<p class="v2-intro">Escolha o que precisa. O novo total aparece no rodapé e só vale depois que você confirmar.</p>' +
          '<div class="rm-items rm-items--card">' +
            '<div class="rm-items__subhead">Ampliar o plano</div>' +
            av.limites.map(function (a) { return h.availableRow(a, 'shop'); }).join('') +
            '<div class="rm-items__subhead">Recursos adicionais</div>' +
            av.recursos.map(function (a) { return h.availableRow(a, 'shop'); }).join('') +
          '</div>';
      }
    };

    var tablist = tabs.map(function (x) {
      var on = x.id === cur;
      return '<button type="button" role="tab" class="rm-tab" id="v2-tab-' + x.id + '" aria-controls="v2-panel" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-action="tab" data-tab="' + x.id + '">' +
        x.label + (x.count != null ? '<span class="rm-tab__count">' + x.count + '</span>' : '') + '</button>';
    }).join('');

    return value +
      '<div class="v2-tabs">' +
        '<div class="rm-tabs" role="tablist" aria-label="Detalhes da fatura">' + tablist + '</div>' +
        '<div class="rm-tabpanel" role="tabpanel" id="v2-panel" aria-labelledby="v2-tab-' + cur + '">' + panels[cur]() + '</div>' +
      '</div>';
  }
});
