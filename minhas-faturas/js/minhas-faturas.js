/* ==========================================================================
   Minhas Faturas — núcleo do modal da fatura
   Dados do cenário, estado, cálculos, sub-telas (boleto e extrato), modal,
   dropdown e barra do protótipo. Cada versão de layout fica em js/versoes/
   e só monta o HTML a partir dos helpers que este arquivo entrega.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------- Dados (cenário) ----------------
     Fatura de dezembro/2026:
       Plano 1.0 ............................ R$ 550,00
       1 CNPJ adicional (adicional do plano)  R$ 100,00
       Nota Fiscal (recurso adicional) ...... R$ 200,00
       Total ................................ R$ 850,00
  */
  var MES = { nome: 'Dezembro/2026', curto: 'dezembro', mesAno: 'dezembro/2026' };
  var PLANO = { nome: 'Plano 1.0', valor: 550 };
  var FATURA = {
    cliente: '35355 - PARAGUAI VEICULOS',
    beneficiario: 'Revenda Mais',
    emissao: '01/12/2026',
    vencimento: '15/12/2026',
    pagaEm: '08/12/2026',
    periodo: '01/12/2026 a 31/12/2026'
  };

  // inc: incluído no plano · used: uso atual · step/price: pacote adicional e preço mensal
  // extra: pacotes adicionais já contratados
  var LIMITES = [
    { label: 'Usuários', icon: 'users', unit: 'usuários', one: 'usuário', inc: 10, used: 8, step: 1, price: 50, stepLabel: '1 usuário', per: 'por usuário', addName: 'Usuários adicionais', moreName: 'Mais usuários', sfx: '', extra: 0 },
    { label: 'Veículos em estoque', icon: 'car', unit: 'veículos', one: 'veículo', inc: 50, used: 42, step: 50, price: 100, stepLabel: '50 veículos', per: 'a cada 50 veículos', addName: 'Veículos adicionais', moreName: 'Mais veículos em estoque', sfx: '', extra: 0 },
    { label: 'CNPJ', icon: 'building', unit: 'CNPJ', one: 'CNPJ', inc: 1, used: 2, step: 1, price: 100, stepLabel: '1 CNPJ', per: 'por CNPJ', addName: 'CNPJ adicional', moreName: 'Mais CNPJ', sfx: '', extra: 1 },
    { label: 'Armazenamento', icon: 'hard-drive', unit: 'GB', one: 'GB', inc: 2, used: 1, step: 1, price: 15, stepLabel: '1 GB', per: 'por GB', addName: 'Armazenamento adicional', moreName: 'Mais armazenamento', sfx: ' GB', extra: 0 }
  ];

  // Descrições curtas: textos de exemplo, revisar com o time de produto.
  var ADICIONAIS = [
    { nome: 'Nota Fiscal', valor: 200, icon: 'file-invoice-dollar', desc: 'Emita notas fiscais pelo sistema.', on: true },
    { nome: 'Agente de IA SDR', valor: 996, icon: 'robot', desc: 'IA que faz o primeiro atendimento dos seus leads.', on: false },
    { nome: 'Assinatura eletrônica integração', valor: 50, icon: 'file-signature', desc: 'Contratos assinados de forma digital.', on: false },
    { nome: 'Busca de placas na base Denatran', valor: 50, icon: 'search', desc: 'Dados do veículo a partir da placa.', on: false },
    { nome: 'Chave do ChatGPT', valor: 100, icon: 'key', desc: 'Recursos de texto com ChatGPT no sistema.', on: false },
    { nome: 'Conciliação Bancária', valor: 50, icon: 'bank', desc: 'Confira o extrato do banco com os lançamentos.', on: false },
    { nome: 'Consulta Veicular (Union Solutions)', valor: 30, icon: 'car-side', desc: 'Histórico e restrições do veículo.', on: false },
    { nome: 'IA Whatsapp', valor: 0, icon: 'whatsapp', desc: 'Respostas automáticas no WhatsApp.', on: false },
    { nome: 'Renave', valor: 30, icon: 'file-contract', desc: 'Registro de entrada e saída de veículos.', on: false },
    { nome: 'Vistoria', valor: 90, icon: 'clipboard-check', desc: 'Laudo de vistoria do veículo.', on: false }
  ];

  /* ---------------- Versões registradas (js/versoes/*.js) ---------------- */
  var VERSOES = (window.RM_VERSOES || []).slice().sort(function (a, b) { return a.id - b.id; });
  var PROTO = window.RM_PROTO || {};

  function versaoInicial() {
    var m = /^#v(\d)$/.exec(location.hash);
    var id = PROTO.versao || (m ? Number(m[1]) : 1);
    return VERSOES.some(function (v) { return v.id === id; }) ? id : (VERSOES[0] ? VERSOES[0].id : 1);
  }

  /* ---------------- Estado ---------------- */
  var state = {
    base:   ADICIONAIS.map(function (a) { return a.on; }),   // recursos confirmados
    active: ADICIONAIS.map(function (a) { return a.on; }),   // recursos em edição
    exBase: LIMITES.map(function (l) { return l.extra; }),   // pacotes adicionais confirmados
    ex:     LIMITES.map(function (l) { return l.extra; }),   // pacotes adicionais em edição
    saved: false,
    view: 'fatura',          // fatura | boleto | extrato
    tab: 'resumo',           // aba ativa (versão com abas)
    situacao: 'aberto',      // aberto | paga
    versao: versaoInicial()
  };

  /* ---------------- Formatação ---------------- */
  var fmtMoney = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  var fmtDec = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var fmtInt = new Intl.NumberFormat('pt-BR');
  function money(n) { return fmtMoney.format(n); }
  function num(n) { return fmtInt.format(n); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function icon(name, extra) { return '<svg class="rm-icon' + (extra ? ' ' + extra : '') + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>'; }
  function qtyText(l, n) { return num(n) + ' ' + (n === 1 ? l.one : l.unit); }

  /** Célula monetária no padrão Revenda Mais: "R$" à esquerda e valor à direita. */
  function moneyCell(n, opts) {
    opts = opts || {};
    var cls = 'rm-money' + (n < 0 && !opts.credit ? ' rm-money--neg' : '') + (opts.credit ? ' rm-money--credit' : '') + (opts.muted ? ' rm-money--muted' : '') + (opts.free ? ' rm-money--free' : '') + (opts.strong ? ' rm-money--strong' : '');
    var val = opts.free ? 'Grátis' : (n < 0 ? '−' : '') + fmtDec.format(Math.abs(n));
    return '<span class="' + cls + '"><span class="rm-money__cur">' + (opts.free ? '' : 'R$') + '</span><span class="rm-money__val">' + val + '</span></span>';
  }

  /** Preço mensal compacto: "R$ 200,00/mês" (ou "Grátis"). */
  function price(n, per) {
    var main = n === 0
      ? '<span class="rm-price rm-price--free">Grátis</span>'
      : '<span class="rm-price">' + money(n) + '<small>/mês</small></span>';
    return main + (per ? '<span class="rm-price__per">' + esc(per) + '</span>' : '');
  }

  /* ---------------- Cálculos ---------------- */
  function sumAdicionais(arr) { return ADICIONAIS.reduce(function (s, a, i) { return s + (arr[i] ? a.valor : 0); }, 0); }
  function sumExtras(arr) { return LIMITES.reduce(function (s, l, i) { return s + arr[i] * l.price; }, 0); }
  function totals() {
    var adicionais = sumAdicionais(state.active);
    var extras = sumExtras(state.ex);
    var adicionaisBase = sumAdicionais(state.base);
    var extrasBase = sumExtras(state.exBase);
    var changes = state.active.filter(function (v, i) { return v !== state.base[i]; }).length +
                  state.ex.filter(function (v, i) { return v !== state.exBase[i]; }).length;
    return {
      plano: PLANO.valor,
      adicionais: adicionais, extras: extras, contratados: adicionais + extras,
      total: PLANO.valor + extras + adicionais,
      adicionaisBase: adicionaisBase, extrasBase: extrasBase, contratadosBase: adicionaisBase + extrasBase,
      antes: PLANO.valor + extrasBase + adicionaisBase,
      changes: changes
    };
  }

  /* ---------------- Dados derivados para os layouts ---------------- */

  /** O que está incluído no plano, com o uso atual. */
  function included() {
    return LIMITES.map(function (l, i) {
      var x = state.ex[i] * l.step;
      var cap = l.inc + x;
      var over = Math.max(0, l.used - cap);
      var meta;
      if (over) meta = '<b>' + num(l.used) + l.sfx + '</b> em uso · <b>' + num(over) + l.sfx + ' acima do limite</b>';
      else meta = '<b>' + num(l.used) + l.sfx + '</b> de ' + num(cap) + l.sfx + ' em uso' + (x ? ' · ' + num(l.inc) + ' do plano + ' + num(x) + (x === 1 ? ' adicional' : ' adicionais') : '');
      return {
        i: i, icon: l.icon, label: l.label, inc: l.inc, unit: l.inc === 1 ? l.one : l.unit,
        qty: qtyText(l, l.inc), used: l.used, cap: cap, extraUnits: x, over: over, sfx: l.sfx, meta: meta,
        short: qtyText(l, l.inc) + (l.icon === 'hard-drive' ? ' de armazenamento' : (l.icon === 'car' ? ' em estoque' : ''))
      };
    });
  }

  /** O que foi contratado além do plano (inclui o que está sendo adicionado ou removido). */
  function contracted() {
    var list = [];
    LIMITES.forEach(function (l, i) {
      var b = state.exBase[i], c = state.ex[i];
      if (!b && !c) return;
      var status = c === b ? 'same' : (!b ? 'new' : (!c ? 'removed' : (c > b ? 'more' : 'less')));
      var units = (c || b) * l.step;
      list.push({
        kind: 'limite', i: i, icon: l.icon, name: l.addName,
        desc: qtyText(l, units) + ' além do plano · ' + money(l.price) + '/mês ' + l.per,
        units: c * l.step, baseUnits: b * l.step, qtyLabel: qtyText(l, units), baseLabel: qtyText(l, b * l.step),
        value: c * l.price, baseValue: b * l.price, status: status
      });
    });
    ADICIONAIS.forEach(function (a, i) {
      var b = state.base[i], c = state.active[i];
      if (!b && !c) return;
      list.push({
        kind: 'recurso', i: i, icon: a.icon, name: a.nome, desc: a.desc, qtyLabel: 'Recurso ativo',
        value: c ? a.valor : 0, baseValue: b ? a.valor : 0, price: a.valor,
        status: b === c ? 'same' : (c ? 'new' : 'removed')
      });
    });
    return list;
  }

  /** O que ainda pode ser contratado. */
  function available() {
    return {
      limites: LIMITES.map(function (l, i) {
        var added = Math.max(0, state.ex[i] - state.exBase[i]) * l.step;
        return {
          kind: 'limite', i: i, icon: l.icon, name: l.moreName, price: l.price, per: l.per, stepLabel: l.stepLabel,
          desc: 'Some ' + l.stepLabel + ' ao seu plano.',
          added: added, addedLabel: qtyText(l, added)
        };
      }),
      recursos: ADICIONAIS.map(function (a, i) {
        return { kind: 'recurso', i: i, icon: a.icon, name: a.nome, desc: a.desc, price: a.valor, selected: state.active[i] };
      }).filter(function (a) { return !state.base[a.i]; })
    };
  }

  function extrasDetail() {
    return LIMITES.map(function (l, i) {
      var n = state.ex[i] * l.step;
      return n > 0 ? qtyText(l, n) : null;
    }).filter(Boolean).join(' · ');
  }
  function recursosDetail() {
    var names = ADICIONAIS.filter(function (a, i) { return state.active[i]; }).map(function (a) { return a.nome; });
    return names.length > 3 ? names.slice(0, 3).join(', ') + ' e +' + (names.length - 3) : names.join(', ');
  }

  /** Linhas de composição do valor (box de valor). */
  function composition(t) {
    return [
      { key: 'plano', label: PLANO.nome, hint: 'Valor fixo do plano', value: t.plano },
      { key: 'extras', label: 'Adicionais do plano', hint: extrasDetail() || 'Nenhum', value: t.extras },
      { key: 'recursos', label: 'Recursos adicionais', hint: recursosDetail() || 'Nenhum', value: t.adicionais }
    ];
  }

  /* ---------------- Peças de interface compartilhadas ---------------- */
  function paga() { return state.situacao === 'paga'; }

  function dueText() { return paga() ? 'Paga em ' + FATURA.pagaEm : 'Vence em ' + FATURA.vencimento; }

  function statusLine() {
    return paga()
      ? '<span class="rm-status rm-status--paga"><span class="rm-status__dot"></span><span>Paga em <b>' + FATURA.pagaEm + '</b></span></span>'
      : '<span class="rm-status rm-status--aberto"><span class="rm-status__dot"></span><span>Em aberto · vence em <b>' + FATURA.vencimento + '</b></span></span>';
  }

  function statusBadge() {
    return paga()
      ? '<span class="rm-badge rm-badge--success">' + icon('circle-check') + 'Paga</span>'
      : '<span class="rm-badge rm-badge--ink">Em aberto</span>';
  }

  /** Botões de boleto e extrato. theme: 'dark' (sobre o card escuro) ou 'light'. */
  function actions(opts) {
    opts = opts || {};
    var dark = opts.theme === 'dark';
    var c1 = paga() ? (dark ? 'rm-btn--light' : 'rm-btn--outline-dark') : 'rm-btn--primary rm-btn--strong';
    var c2 = dark ? 'rm-btn--ghost-light' : 'rm-btn--outline-dark';
    return '<div class="rm-actions' + (opts.block ? ' rm-actions--block' : '') + '">' +
      '<button type="button" class="rm-btn ' + c1 + '" data-action="view" data-view="boleto">' + icon('barcode') + (paga() ? '2ª via do boleto' : 'Emitir boleto') + '</button>' +
      '<button type="button" class="rm-btn ' + c2 + '" data-action="view" data-view="extrato">' + icon('file-lines') + 'Ver extrato</button>' +
    '</div>';
  }

  /** Aviso de prévia quando há alterações não confirmadas. */
  function preview(t) {
    return t.changes ? '<span class="rm-preview">' + icon('warning') + 'Prévia com alterações · antes <s>' + money(t.antes) + '</s></span>' : '';
  }

  function changeBadge(c) {
    var l = LIMITES[c.i];
    switch (c.status) {
      case 'new': return '<span class="rm-badge rm-badge--primary">Será contratado</span>';
      case 'removed': return '<span class="rm-badge rm-badge--primary">Será removido</span>';
      case 'more': return '<span class="rm-badge rm-badge--primary">Aumenta para ' + esc(qtyText(l, c.units)) + '</span>';
      case 'less': return '<span class="rm-badge rm-badge--primary">Diminui para ' + esc(qtyText(l, c.units)) + '</span>';
      default: return '';
    }
  }

  function zoneAttr(zone) { return zone ? ' data-zone="' + zone + '"' : ''; }

  /** Quantidade de um adicional do plano: [−] 1 [+]. */
  function qtyControl(i, zone) {
    var l = LIMITES[i], x = state.ex[i];
    return '<div class="rm-qty" role="group" aria-label="' + esc(l.addName) + ': ' + esc(qtyText(l, x * l.step)) + '">' +
      '<button type="button" class="rm-qty__btn" data-action="dec" data-index="' + i + '"' + zoneAttr(zone) + (x === 0 ? ' disabled' : '') + ' aria-label="Tirar ' + esc(l.stepLabel) + '">' + icon('minus') + '</button>' +
      '<span class="rm-qty__val">' + num(x * l.step) + '</span>' +
      '<button type="button" class="rm-qty__btn" data-action="inc" data-index="' + i + '"' + zoneAttr(zone) + ' aria-label="Adicionar ' + esc(l.stepLabel) + '">' + icon('plus') + '</button>' +
    '</div>';
  }

  /** Botão de um recurso adicional: Contratar · Remover · Desfazer. */
  function toggleBtn(i, zone) {
    var a = ADICIONAIS[i], on = state.active[i], base = state.base[i];
    var attrs = ' data-action="toggle" data-index="' + i + '"' + zoneAttr(zone);
    if (on !== base) return '<button type="button" class="rm-btn rm-btn--secondary rm-btn--sm"' + attrs + ' aria-label="Desfazer: ' + (on ? 'contratar ' : 'remover ') + esc(a.nome) + '">' + icon('rotate-left') + 'Desfazer</button>';
    if (on) return '<button type="button" class="rm-btn rm-btn--outline-danger rm-btn--sm"' + attrs + ' aria-label="Remover ' + esc(a.nome) + '">Remover</button>';
    return '<button type="button" class="rm-btn rm-btn--dark rm-btn--sm"' + attrs + ' aria-label="Contratar ' + esc(a.nome) + '">' + icon('plus') + 'Contratar</button>';
  }

  /** Botão para somar um pacote de limite. */
  function addBtn(i, zone, label) {
    var l = LIMITES[i];
    return '<button type="button" class="rm-btn rm-btn--dark rm-btn--sm" data-action="inc" data-index="' + i + '"' + zoneAttr(zone) + ' aria-label="Adicionar ' + esc(l.stepLabel) + '">' + icon('plus') + (label || 'Adicionar') + '</button>';
  }

  function progress(u) {
    var w1 = u.over ? (u.cap / u.used) * 100 : Math.min(100, (u.used / u.cap) * 100);
    var w2 = u.over ? 100 - w1 : 0;
    return '<div class="rm-progress rm-progress--thin" role="img" aria-label="' + esc(u.label) + ': ' + num(u.used) + u.sfx + ' em uso de ' + num(u.cap) + u.sfx + '">' +
      '<div class="rm-progress__bar" style="width:' + w1.toFixed(2) + '%"></div>' +
      '<div class="rm-progress__bar rm-progress__bar--over" style="width:' + w2.toFixed(2) + '%"></div>' +
    '</div>';
  }

  function itemCls(c) {
    return c.status === 'new' ? ' rm-item--new' : (c.status === 'removed' ? ' rm-item--removed' : (c.status === 'more' || c.status === 'less' ? ' rm-item--changed' : ''));
  }

  /** Linha genérica de lista. */
  function item(o) {
    return '<div class="rm-item' + (o.cls || '') + '">' +
      '<span class="rm-item__icon rm-item__icon--' + (o.tone || 'plan') + '">' + icon(o.icon) + '</span>' +
      '<div class="rm-item__main">' +
        '<div class="rm-item__name"><span class="rm-item__label">' + o.name + '</span>' + (o.badge || '') + '</div>' +
        (o.desc ? '<div class="rm-item__desc">' + o.desc + '</div>' : '') +
      '</div>' +
      (o.side ? '<div class="rm-item__side' + (o.sideCls || '') + '">' + o.side + '</div>' : '') +
    '</div>';
  }

  function side(ctrl, amount) {
    return '<div class="rm-item__ctrl">' + (ctrl || '') + '</div><div class="rm-item__amount">' + (amount || '') + '</div>';
  }

  /** Linha: item incluído no plano. */
  function includedRow(u) {
    return item({
      icon: u.icon, tone: 'plan', name: esc(u.label),
      desc: esc(u.qty) + ' no plano' + (u.extraUnits ? ' + ' + num(u.extraUnits) + u.sfx + ' adicional' : ''),
      cls: u.over ? ' rm-item--over' : '', sideCls: ' rm-item__side--solo',
      side: '<div class="rm-usage-inline">' + progress(u) + '<span>' + u.meta + '</span></div>'
    });
  }

  /** Linha: item contratado além do plano. */
  function contractedRow(c, zone) {
    return item({
      icon: c.icon, tone: 'mine', name: esc(c.name), badge: changeBadge(c), desc: esc(c.desc), cls: itemCls(c),
      side: side(c.kind === 'limite' ? qtyControl(c.i, zone) : toggleBtn(c.i, zone), price(c.status === 'removed' ? c.baseValue : c.value))
    });
  }

  /** Linha: item que pode ser contratado. */
  function availableRow(a, zone) {
    var badge = a.kind === 'limite'
      ? (a.added ? '<span class="rm-badge rm-badge--primary">+' + esc(a.addedLabel) + ' nesta alteração</span>' : '')
      : (a.selected ? '<span class="rm-badge rm-badge--primary">Será contratado</span>' : '');
    return item({
      icon: a.icon, tone: 'shop', name: esc(a.name), badge: badge, desc: esc(a.desc), cls: a.selected ? ' rm-item--new' : '',
      side: side(a.kind === 'limite' ? addBtn(a.i, zone) : toggleBtn(a.i, zone), a.kind === 'limite' ? price(a.price, a.per) : price(a.price))
    });
  }

  /** Card de oferta (catálogo). */
  function offerCard(a, zone) {
    var selected = a.kind === 'recurso' ? a.selected : a.added > 0;
    var badge = a.kind === 'limite'
      ? (a.added ? '<span class="rm-badge rm-badge--primary">+' + esc(a.addedLabel) + '</span>' : '')
      : (a.selected ? '<span class="rm-badge rm-badge--primary">' + icon('check') + 'Adicionado</span>' : '');
    return '<article class="rm-offer' + (selected ? ' is-selected' : '') + '">' +
      '<div class="rm-offer__top"><span class="rm-item__icon rm-item__icon--shop">' + icon(a.icon) + '</span>' + badge + '</div>' +
      '<div class="rm-offer__name">' + esc(a.name) + '</div>' +
      '<div class="rm-offer__desc">' + esc(a.desc) + '</div>' +
      '<div class="rm-offer__foot"><div>' + (a.kind === 'limite' ? price(a.price, a.per) : price(a.price)) + '</div>' +
        (a.kind === 'limite' ? addBtn(a.i, zone) : toggleBtn(a.i, zone)) + '</div>' +
    '</article>';
  }

  /** Card de uso de um item do plano. */
  function usageTile(u) {
    return '<div class="rm-usage' + (u.over ? ' is-over' : '') + '">' +
      '<div class="rm-usage__head">' + icon(u.icon) + esc(u.label) + '</div>' +
      '<div class="rm-usage__qty"><b>' + num(u.inc) + '</b>' + esc(u.unit) + ' no plano</div>' +
      progress(u) +
      '<div class="rm-usage__meta">' + u.meta + '</div>' +
    '</div>';
  }

  /** Cabeçalho de seção. */
  function head(o) {
    return '<div class="rm-section__head"><div>' +
      '<h3 class="rm-section__title"' + (o.id ? ' id="' + o.id + '"' : '') + '>' + (o.step ? '<span class="rm-section__step">' + o.step + '</span>' : '') + o.title + '</h3>' +
      (o.desc ? '<p class="rm-section__desc">' + o.desc + '</p>' : '') +
    '</div>' + (o.aside ? '<div class="rm-section__aside">' + o.aside + '</div>' : '') + '</div>';
  }

  function helpers(t) {
    return {
      t: t, plano: PLANO, mes: MES, fatura: FATURA, tab: state.tab, paga: paga(),
      money: money, num: num, esc: esc, icon: icon, moneyCell: moneyCell, price: price,
      included: included, contracted: contracted, available: available, composition: function () { return composition(t); },
      dueText: dueText, status: statusLine, statusBadge: statusBadge, actions: actions, preview: function () { return preview(t); },
      changeBadge: changeBadge, qty: qtyControl, toggleBtn: toggleBtn, addBtn: addBtn, progress: progress,
      item: item, side: side, itemCls: itemCls, includedRow: includedRow, contractedRow: contractedRow,
      availableRow: availableRow, offerCard: offerCard, usageTile: usageTile, head: head
    };
  }

  /* ---------------- Sub-telas: boleto e extrato ---------------- */
  function linhaDigitavel(valor) {
    var v = String(Math.round(valor * 100));
    while (v.length < 10) v = '0' + v;
    return '12345.67890 12345.678901 12345.678901 1 1336' + v; // código de exemplo
  }

  function barcode(code) {
    var d = code.replace(/\D/g, ''), x = 0, rects = '';
    for (var k = 0; k < d.length; k++) {
      var n = Number(d[k]);
      var w1 = 1 + n % 3, w2 = 1 + (n * 7 + k) % 2;
      rects += '<rect x="' + x + '" y="0" width="' + w1 + '" height="50"/>';
      x += w1 + 1 + (n + k) % 2;
      rects += '<rect x="' + x + '" y="0" width="' + w2 + '" height="50"/>';
      x += w2 + 1 + n % 2;
    }
    return '<svg class="rm-boleto__bars" viewBox="0 0 ' + x + ' 50" preserveAspectRatio="none" aria-hidden="true">' + rects + '</svg>';
  }

  function fact(label, value, cls) {
    return '<div' + (cls ? ' class="' + cls + '"' : '') + '><dt>' + label + '</dt><dd>' + value + '</dd></div>';
  }

  function subviewTop(text) {
    return '<button type="button" class="rm-backlink" data-action="view" data-view="fatura">' + icon('chevron-left') + 'Voltar para a fatura</button>' +
      '<h3 class="rm-subview__title" tabindex="-1" data-subview-title>' + text + '</h3>';
  }

  function renderBoleto(t) {
    var code = linhaDigitavel(t.antes);
    return '<div class="rm-subview">' +
      subviewTop((paga() ? '2ª via do boleto' : 'Boleto da fatura') + ' de ' + MES.mesAno) +
      (paga() ? '<div class="rm-alert rm-alert--success">' + icon('circle-check') + '<span>Esta fatura foi paga em <b>' + FATURA.pagaEm + '</b>. O boleto fica disponível só para consulta.</span></div>' : '') +
      (t.changes ? '<div class="rm-alert rm-alert--info">' + icon('info') + '<span>O boleto usa o valor já confirmado (<b>' + money(t.antes) + '</b>). Para incluir suas alterações, volte e confirme.</span></div>' : '') +
      '<div class="rm-card rm-boleto">' +
        '<dl class="rm-facts">' +
          fact('Valor', money(t.antes), 'is-strong') +
          fact('Vencimento', FATURA.vencimento) +
          fact('Beneficiário', FATURA.beneficiario) +
          fact('Pagador', esc(FATURA.cliente)) +
        '</dl>' +
        '<div class="rm-boleto__label" id="boleto-linha">Linha digitável</div>' +
        '<div class="rm-boleto__code"><code aria-labelledby="boleto-linha" data-boleto-code>' + code + '</code>' +
          '<button type="button" class="rm-btn rm-btn--dark rm-btn--md" data-action="copy">' + icon('copy') + 'Copiar código</button></div>' +
        barcode(code) +
        '<div class="rm-boleto__foot">' +
          '<span class="rm-boleto__note">' + icon('info') + 'Código de exemplo (protótipo).</span>' +
          '<div class="rm-actions">' +
            '<button type="button" class="rm-btn rm-btn--outline-dark rm-btn--md" data-action="notify" data-msg="Boleto enviado para o e-mail cadastrado.">' + icon('envelope') + 'Enviar por e-mail</button>' +
            '<button type="button" class="rm-btn rm-btn--primary rm-btn--md" data-action="notify" data-msg="Download do boleto em PDF iniciado.">' + icon('download') + 'Baixar PDF</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderExtrato(t) {
    var rows = [];
    rows.push(['01/12/2026', PLANO.nome, 'Mensalidade do plano', PLANO.valor]);
    LIMITES.forEach(function (l, i) {
      var b = state.exBase[i];
      if (b) rows.push(['01/12/2026', l.addName, qtyText(l, b * l.step) + ' · ' + num(b) + ' × ' + money(l.price), b * l.price]);
    });
    ADICIONAIS.forEach(function (a, i) {
      if (state.base[i]) rows.push(['01/12/2026', a.nome, 'Recurso adicional', a.valor]);
    });
    var tbody = rows.map(function (r) {
      return '<tr><td class="is-nowrap">' + r[0] + '</td><td><b>' + esc(r[1]) + '</b><span class="rm-extrato__hint">' + esc(r[2]) + '</span></td>' +
        '<td class="is-right">' + moneyCell(r[3], { free: r[3] === 0 }) + '</td></tr>';
    }).join('');
    tbody += '<tr class="is-total"><td></td><td>Total da fatura</td><td class="is-right">' + moneyCell(t.antes) + '</td></tr>';
    if (paga()) {
      tbody += '<tr><td class="is-nowrap">' + FATURA.pagaEm + '</td><td><b>Pagamento recebido</b><span class="rm-extrato__hint">Boleto</span></td><td class="is-right">' + moneyCell(-t.antes, { credit: true }) + '</td></tr>';
      tbody += '<tr class="is-total"><td></td><td>Saldo</td><td class="is-right">' + moneyCell(0) + '</td></tr>';
    } else {
      tbody += '<tr class="is-total"><td></td><td>Saldo a pagar até ' + FATURA.vencimento + '</td><td class="is-right">' + moneyCell(t.antes, { strong: true }) + '</td></tr>';
    }

    return '<div class="rm-subview">' +
      subviewTop('Extrato da fatura de ' + MES.mesAno) +
      (t.changes ? '<div class="rm-alert rm-alert--info">' + icon('info') + '<span>O extrato mostra só o que já está confirmado. Suas alterações entram depois que você confirmar.</span></div>' : '') +
      '<div class="rm-card rm-extrato">' +
        '<dl class="rm-facts">' +
          fact('Cliente', esc(FATURA.cliente)) +
          fact('Período de uso', FATURA.periodo) +
          fact('Emissão', FATURA.emissao) +
          fact('Vencimento', FATURA.vencimento) +
          fact('Situação', statusBadge()) +
        '</dl>' +
        '<div class="rm-table-wrap">' +
          '<table class="rm-table rm-table--detail">' +
            '<caption class="rm-sr-only">Lançamentos da fatura de ' + MES.mesAno + '</caption>' +
            '<colgroup><col style="width:120px"><col><col style="width:150px"></colgroup>' +
            '<thead><tr><th scope="col">Data</th><th scope="col">Lançamento</th><th scope="col" class="is-right">Valor</th></tr></thead>' +
            '<tbody>' + tbody + '</tbody>' +
          '</table>' +
        '</div>' +
        '<div class="rm-extrato__foot rm-actions">' +
          '<button type="button" class="rm-btn rm-btn--outline-dark rm-btn--md" data-action="notify" data-msg="Extrato enviado para a impressão.">' + icon('print') + 'Imprimir</button>' +
          '<button type="button" class="rm-btn rm-btn--primary rm-btn--md" data-action="notify" data-msg="Download do extrato em PDF iniciado.">' + icon('download') + 'Baixar PDF</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- DOM ---------------- */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var modal = $('[data-modal]');
  var backdrop = $('[data-modal-backdrop]');
  var dialog = $('.rm-modal__dialog', modal);
  var titleEl = $('#fatura-titulo');
  var body = $('[data-modal-body]');
  var changesEl = $('[data-changes]');
  var btnDiscard = $('[data-action="discard"]');
  var btnConfirm = $('[data-action="confirm"]');
  var btnBack = $('[data-action="back"]');
  var btnClose = $('[data-action="close"]');
  var toastEl = $('[data-toast]');
  var listTotal = $('[data-list-total]');
  var listStatus = $('[data-list-status]');
  var savedTimer = null, toastTimer = null;
  var lastTrigger = null;
  var protoBar = null;

  function versaoAtual() {
    for (var k = 0; k < VERSOES.length; k++) if (VERSOES[k].id === state.versao) return VERSOES[k];
    return VERSOES[0];
  }

  function render(opts) {
    opts = opts || {};
    var t = totals();
    var v = versaoAtual();
    var scroll = body.scrollTop;

    dialog.setAttribute('data-versao', v ? v.id : '');
    dialog.setAttribute('data-view', state.view);
    if (state.view === 'boleto') body.innerHTML = renderBoleto(t);
    else if (state.view === 'extrato') body.innerHTML = renderExtrato(t);
    else body.innerHTML = v ? '<div class="rm-versao rm-versao--' + v.id + '">' + v.render(helpers(t)) + '</div>' : '';
    body.scrollTop = opts.resetScroll ? 0 : scroll;

    titleEl.textContent = 'Minhas Faturas | ' + MES.nome + (state.view === 'boleto' ? ' · Boleto' : (state.view === 'extrato' ? ' · Extrato' : ''));

    // Rodapé: alterações pendentes, confirmação ou voltar
    var inFatura = state.view === 'fatura';
    var hasChanges = inFatura && t.changes > 0;
    btnDiscard.hidden = !hasChanges;
    btnConfirm.hidden = !hasChanges;
    btnBack.hidden = inFatura;
    if (hasChanges) {
      changesEl.innerHTML =
        '<span class="rm-changes__icon">' + icon('warning') + '</span>' +
        '<span><span class="rm-changes__title">' + t.changes + (t.changes === 1 ? ' alteração não confirmada' : ' alterações não confirmadas') + '</span><br>' +
        '<span class="rm-changes__detail">Total da fatura: <s>' + money(t.antes) + '</s> → <b>' + money(t.total) + '</b></span></span>';
    } else if (inFatura && state.saved) {
      changesEl.innerHTML =
        '<span class="rm-changes__icon rm-changes__icon--ok">' + icon('circle-check') + '</span>' +
        '<span class="rm-changes__title" role="status">Alterações confirmadas. O total da fatura foi atualizado.</span>';
    } else {
      changesEl.innerHTML = '';
    }

    // Valor e situação confirmados refletem na listagem
    listTotal.textContent = money(t.antes);
    if (listStatus) {
      listStatus.className = 'rm-badge ' + (paga() ? 'rm-badge--paid' : 'rm-badge--open');
      listStatus.textContent = paga() ? 'Pago' : 'Em aberto';
    }

    updateProto();
    if (opts.focus) focusFirst(opts.focus);
  }

  function focusFirst(selectors) {
    for (var k = 0; k < selectors.length; k++) {
      var el = selectors[k] && dialog.querySelector(selectors[k]);
      if (el && !el.disabled) { el.focus(); return; }
    }
  }

  function update(patch, opts) {
    Object.keys(patch).forEach(function (k) { state[k] = patch[k]; });
    clearTimeout(savedTimer);
    render(opts);
  }

  function setView(view) {
    var from = state.view;
    update({ view: view }, {
      resetScroll: true,
      focus: view === 'fatura'
        ? ['[data-action="view"][data-view="' + from + '"]', '.rm-modal__body button']
        : ['[data-subview-title]']
    });
  }

  function setTab(tab) {
    update({ tab: tab }, { focus: ['[role="tab"][data-tab="' + tab + '"]'] });
  }

  function toast(msg) {
    toastEl.innerHTML = icon('circle-check') + '<span>' + esc(msg) + '</span>';
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-visible'); }, 2800);
  }

  body.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action]');
    if (!btn || btn.disabled) return;
    var action = btn.getAttribute('data-action');
    var i = Number(btn.getAttribute('data-index'));
    var zone = btn.getAttribute('data-zone');
    var sel = '[data-action="' + action + '"][data-index="' + i + '"]';
    var focus = [zone ? '[data-zone="' + zone + '"]' + sel : null, sel];

    if (action === 'inc' || action === 'dec') {
      var ex = state.ex.slice();
      ex[i] = Math.max(0, ex[i] + (action === 'inc' ? 1 : -1));
      focus.push('[data-action="' + (action === 'inc' ? 'dec' : 'inc') + '"][data-index="' + i + '"]');
      update({ ex: ex, saved: false }, { focus: focus });
    } else if (action === 'toggle') {
      var active = state.active.slice();
      active[i] = !active[i];
      update({ active: active, saved: false }, { focus: focus });
    } else if (action === 'view') {
      setView(btn.getAttribute('data-view'));
    } else if (action === 'tab') {
      setTab(btn.getAttribute('data-tab'));
    } else if (action === 'copy') {
      var code = $('[data-boleto-code]', body).textContent;
      var done = function () { toast('Código do boleto copiado.'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, selectCode);
      else selectCode();
    } else if (action === 'notify') {
      toast(btn.getAttribute('data-msg'));
    }
  });

  function selectCode() {
    var el = $('[data-boleto-code]', body);
    if (!el) return;
    var range = document.createRange();
    range.selectNodeContents(el);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    toast('Código selecionado. Use Ctrl+C para copiar.');
  }

  // Abas: setas, Home e End (padrão ARIA)
  body.addEventListener('keydown', function (e) {
    var tab = e.target.closest('[role="tab"]');
    if (!tab) return;
    var tabs = Array.prototype.slice.call(tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]'));
    var k = tabs.indexOf(tab), n = null;
    if (e.key === 'ArrowRight') n = (k + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') n = (k - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = tabs.length - 1;
    if (n === null) return;
    e.preventDefault();
    setTab(tabs[n].getAttribute('data-tab'));
  });

  btnDiscard.addEventListener('click', function () {
    update({ active: state.base.slice(), ex: state.exBase.slice(), saved: false });
    btnClose.focus();
  });

  btnConfirm.addEventListener('click', function () {
    update({ base: state.active.slice(), exBase: state.ex.slice(), saved: true });
    btnClose.focus();
    savedTimer = setTimeout(function () { state.saved = false; render(); }, 6000);
  });

  btnBack.addEventListener('click', function () { setView('fatura'); });

  /* ---------------- Modal: abrir / fechar ---------------- */
  function openModal(trigger) {
    lastTrigger = trigger || null;
    modal.hidden = false;
    backdrop.hidden = false;
    document.body.classList.add('rm-modal-open');
    dialog.focus({ preventScroll: true });
    updateProto();
  }
  function closeModal() {
    modal.hidden = true;
    backdrop.hidden = true;
    document.body.classList.remove('rm-modal-open');
    if (state.view !== 'fatura') { state.view = 'fatura'; render({ resetScroll: true }); }
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
    updateProto();
  }

  btnClose.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key === 'Tab') { // mantém o foco dentro do modal
      var f = Array.prototype.filter.call(
        dialog.querySelectorAll('button:not([disabled]):not([hidden]), a[href], [tabindex]:not([tabindex="-1"])'),
        function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  document.querySelectorAll('[data-open-fatura]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      closeDropdowns();
      openModal(el.closest('[data-dropdown]') ? el.closest('[data-dropdown]').querySelector('[data-dropdown-toggle]') : el);
    });
  });

  /* ---------------- Dropdown "Ações" ---------------- */
  function closeDropdowns() {
    document.querySelectorAll('[data-dropdown]').forEach(function (d) {
      $('.rm-dropdown__menu', d).hidden = true;
      $('[data-dropdown-toggle]', d).setAttribute('aria-expanded', 'false');
    });
  }
  document.querySelectorAll('[data-dropdown-toggle]').forEach(function (t) {
    t.addEventListener('click', function (e) {
      e.stopPropagation();
      var menu = t.nextElementSibling;
      var open = menu.hidden;
      closeDropdowns();
      menu.hidden = !open;
      t.setAttribute('aria-expanded', String(open));
      if (open) {
        var r = t.getBoundingClientRect();
        menu.style.top = (r.bottom + 4) + 'px';
        menu.style.left = Math.max(8, r.right - menu.offsetWidth) + 'px';
        var first = menu.querySelector('[role="menuitem"]');
        if (first) first.focus();
      }
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('[data-dropdown]')) closeDropdowns(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDropdowns(); });
  window.addEventListener('resize', closeDropdowns);
  window.addEventListener('scroll', closeDropdowns, true);

  /* ---------------- Barra do protótipo (não faz parte do produto) ---------------- */
  function buildProto() {
    protoBar = document.createElement('div');
    protoBar.className = 'rm-proto';
    protoBar.setAttribute('role', 'region');
    protoBar.setAttribute('aria-label', 'Controles do protótipo');
    var versoes = PROTO.fixa
      ? '<span class="rm-proto__fixed" data-proto-fixed></span>'
      : VERSOES.map(function (v) {
          return '<button type="button" class="rm-proto__btn" data-proto-versao="' + v.id + '" title="' + esc(v.nome) + '"><b>' + v.id + '</b><span class="rm-proto__name">' + esc(v.nome) + '</span></button>';
        }).join('');
    protoBar.innerHTML =
      '<span class="rm-proto__label">Versão</span>' + versoes +
      '<span class="rm-proto__sep" aria-hidden="true"></span>' +
      '<span class="rm-proto__label">Fatura</span>' +
      '<button type="button" class="rm-proto__btn" data-proto-situacao="aberto">Em aberto</button>' +
      '<button type="button" class="rm-proto__btn" data-proto-situacao="paga">Paga</button>' +
      '<button type="button" class="rm-proto__btn rm-proto__btn--open" data-proto-open hidden>' + icon('eye') + 'Abrir fatura</button>';
    document.body.appendChild(protoBar);
    document.body.classList.add('has-proto');

    protoBar.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-proto-versao')) {
        var id = Number(b.getAttribute('data-proto-versao'));
        if (history.replaceState) history.replaceState(null, '', '#v' + id);
        update({ versao: id, view: 'fatura', tab: 'resumo' }, { resetScroll: true });
        if (modal.hidden) openModal(document.querySelector('[data-open-fatura]'));
      } else if (b.hasAttribute('data-proto-situacao')) {
        update({ situacao: b.getAttribute('data-proto-situacao') });
      } else if (b.hasAttribute('data-proto-open')) {
        openModal(document.querySelector('[data-open-fatura]'));
      }
    });
  }

  function updateProto() {
    if (!protoBar) return;
    protoBar.querySelectorAll('[data-proto-versao]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-proto-versao')) === state.versao));
    });
    protoBar.querySelectorAll('[data-proto-situacao]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-proto-situacao') === state.situacao));
    });
    var fixed = protoBar.querySelector('[data-proto-fixed]');
    var v = versaoAtual();
    if (fixed && v) fixed.textContent = v.id + ' · ' + v.nome;
    protoBar.querySelector('[data-proto-open]').hidden = !modal.hidden;
  }

  /* ---------------- Início ---------------- */
  // Links sem destino no protótipo não navegam
  document.querySelectorAll('a[href="#"]').forEach(function (a) {
    if (!a.hasAttribute('data-open-fatura')) a.addEventListener('click', function (e) { e.preventDefault(); });
  });

  buildProto();
  render();
  // A tela abre já com a fatura em "Visualizar", como no fluxo atual
  openModal(document.querySelector('[data-open-fatura]'));
})();
