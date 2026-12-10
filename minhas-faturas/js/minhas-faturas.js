/* ==========================================================================
   Minhas Faturas — detalhe da fatura (modal)
   Regras do protótipo "Minhas Faturas - Nova tela": plano mensal com limites,
   adicionais do plano, recursos adicionais e confirmação de alterações.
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
  var MES = { nome: 'Dezembro/2026', curto: 'dezembro' };
  var PLANO = { nome: 'Plano 1.0', valor: 550 };

  // inc: incluído no plano · used: uso atual · step/price: pacote adicional e preço mensal
  // extra: pacotes adicionais já contratados
  var LIMITES = [
    { label: 'Usuários',            icon: 'users',      unit: 'usuários', one: 'usuário', inc: 10, used: 8,  step: 1,  price: 50,  stepLabel: '1 usuário',   sfx: '',    extra: 0 },
    { label: 'Veículos em estoque', icon: 'car',        unit: 'veículos', one: 'veículo', inc: 50, used: 42, step: 50, price: 100, stepLabel: '50 veículos', sfx: '',    extra: 0 },
    { label: 'CNPJ',                icon: 'building',   unit: 'CNPJ',     one: 'CNPJ',    inc: 1,  used: 2,  step: 1,  price: 100, stepLabel: '1 CNPJ',      sfx: '',    extra: 1 },
    { label: 'Armazenamento',       icon: 'hard-drive', unit: 'GB',       one: 'GB',      inc: 2,  used: 1,  step: 1,  price: 15,  stepLabel: '1 GB',        sfx: ' GB', extra: 0 }
  ];

  // [nome, valor mensal, contratado]
  var ADICIONAIS = [
    ['Nota Fiscal', 200, true],
    ['Agente de IA SDR', 996, false],
    ['Assinatura eletrônica integração', 50, false],
    ['Busca de placas na base Denatran', 50, false],
    ['Chave do ChatGPT', 100, false],
    ['Conciliação Bancária', 50, false],
    ['Consulta Veicular (Union Solutions)', 30, false],
    ['IA Whatsapp', 0, false],
    ['Renave', 30, false],
    ['Vistoria', 90, false]
  ];

  /* ---------------- Estado ---------------- */
  var state = {
    base:   ADICIONAIS.map(function (a) { return a[2]; }), // recursos confirmados
    active: ADICIONAIS.map(function (a) { return a[2]; }), // recursos em edição
    exBase: LIMITES.map(function (l) { return l.extra; }),  // pacotes adicionais confirmados
    ex:     LIMITES.map(function (l) { return l.extra; }),  // pacotes adicionais em edição
    saved:  false
  };

  /* ---------------- Formatação ---------------- */
  var fmtMoney = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  var fmtDec = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var fmtInt = new Intl.NumberFormat('pt-BR');
  function money(n) { return fmtMoney.format(n); }
  function num(n) { return fmtInt.format(n); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function icon(name, extra) { return '<svg class="rm-icon' + (extra ? ' ' + extra : '') + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>'; }

  /** Célula monetária no padrão Revenda Mais: "R$" à esquerda e valor à direita. */
  function moneyCell(n, opts) {
    opts = opts || {};
    var cls = 'rm-money' + (n < 0 ? ' rm-money--neg' : '') + (opts.muted ? ' rm-money--muted' : '') + (opts.free ? ' rm-money--free' : '') + (opts.strong ? ' rm-money--strong' : '');
    var val = opts.free ? 'Grátis' : fmtDec.format(n);
    return '<span class="' + cls + '"><span class="rm-money__cur">' + (opts.free ? '' : 'R$') + '</span><span class="rm-money__val">' + val + '</span></span>';
  }

  /* ---------------- Cálculos ---------------- */
  function sumAdicionais(arr) { return ADICIONAIS.reduce(function (s, a, i) { return s + (arr[i] ? a[1] : 0); }, 0); }
  function sumExtras(arr) { return LIMITES.reduce(function (s, l, i) { return s + arr[i] * l.price; }, 0); }
  function totals() {
    var adicionais = sumAdicionais(state.active);
    var extras = sumExtras(state.ex);
    var antes = PLANO.valor + sumExtras(state.exBase) + sumAdicionais(state.base);
    var changes = state.active.filter(function (v, i) { return v !== state.base[i]; }).length +
                  state.ex.filter(function (v, i) { return v !== state.exBase[i]; }).length;
    return { adicionais: adicionais, extras: extras, total: PLANO.valor + extras + adicionais, antes: antes, changes: changes };
  }

  /* ---------------- Render ---------------- */
  function detail(txt) { return txt ? '<span class="rm-breakdown__detail">' + esc(txt) + '</span>' : ''; }
  function extrasDetail() {
    return LIMITES.map(function (l, i) {
      var n = state.ex[i] * l.step;
      return n > 0 ? num(n) + ' ' + (n === 1 ? l.one : l.unit) : null;
    }).filter(Boolean).join(' · ');
  }
  function recursosDetail() {
    var names = ADICIONAIS.filter(function (a, i) { return state.active[i]; }).map(function (a) { return a[0]; });
    return names.length > 3 ? names.slice(0, 3).join(', ') + ' e +' + (names.length - 3) : names.join(', ');
  }

  function renderResumo(t) {
    var delta = t.total - t.antes;
    return '' +
      '<section class="rm-summary" aria-label="Resumo da fatura">' +
        '<div class="rm-hero-card">' +
          '<div class="rm-hero-card__label">Total da fatura de ' + MES.curto + '</div>' +
          '<div class="rm-hero-card__value">' + money(t.total) + '</div>' +
          '<div class="rm-hero-card__hint">Plano mensal + adicionais do plano + recursos adicionais</div>' +
          (t.changes ? '<div class="rm-hero-card__delta">' + (delta >= 0 ? '+' : '−') + ' ' + money(Math.abs(delta)) + ' em alterações não confirmadas</div>' : '') +
        '</div>' +
        '<div class="rm-card rm-breakdown">' +
          '<div class="rm-breakdown__title">Como esse valor é formado</div>' +
          '<div class="rm-breakdown__row"><span class="rm-breakdown__label"><span class="rm-breakdown__num">1</span><span>' + esc(PLANO.nome) + ' (plano mensal)</span></span>' + moneyCell(PLANO.valor) + '</div>' +
          '<div class="rm-breakdown__row"><span class="rm-breakdown__label"><span class="rm-breakdown__num">1</span><span>Adicionais do plano' + detail(extrasDetail()) + '</span></span>' + moneyCell(t.extras) + '</div>' +
          '<div class="rm-breakdown__row"><span class="rm-breakdown__label"><span class="rm-breakdown__num">2</span><span>Recursos adicionais ativos' + detail(recursosDetail()) + '</span></span>' + moneyCell(t.adicionais) + '</div>' +
          '<div class="rm-breakdown__row rm-breakdown__row--total"><span>Total a pagar</span>' + moneyCell(t.total, { strong: true }) + '</div>' +
        '</div>' +
      '</section>';
  }

  function renderLimite(l, i) {
    var x = state.ex[i];
    var cap = l.inc + x * l.step;
    var over = l.used > cap;
    var w1 = over ? (cap / l.used) * 100 : (l.used / cap) * 100;
    var w2 = over ? 100 - w1 : 0;
    var extraUnits = x * l.step;
    var breakdown = extraUnits > 0 ? num(l.inc) + ' do plano + ' + num(extraUnits) + (extraUnits === 1 ? ' adicional' : ' adicionais') : 'Incluídos no plano';
    var status = over
      ? '<span class="rm-badge rm-badge--primary">' + icon('warning') + num(l.used - cap) + l.sfx + ' acima do limite</span>'
      : '<span class="rm-badge rm-badge--success">' + icon('circle-check') + 'Dentro do limite</span>';
    var price = '+' + money(l.price) + '/mês a cada ' + l.stepLabel + (x > 0 ? ' · adicionais: <b>' + money(x * l.price) + '/mês</b>' : '');
    var dec = x > 0
      ? '<button type="button" class="rm-btn rm-btn--outline-danger rm-btn--square" data-action="dec" data-index="' + i + '" aria-label="Remover ' + esc(l.stepLabel) + ' de ' + esc(l.label) + '">' + icon('minus') + '</button>'
      : '<button type="button" class="rm-btn rm-btn--square" disabled data-action="dec" data-index="' + i + '" aria-label="Nenhum adicional para remover em ' + esc(l.label) + '">' + icon('minus') + '</button>';

    return '' +
      '<article class="rm-card rm-limit-card" aria-label="' + esc(l.label) + '">' +
        '<div class="rm-limit-card__top">' +
          '<div>' +
            '<div class="rm-limit-card__label">' + icon(l.icon) + esc(l.label) + '</div>' +
            '<div class="rm-limit-card__capacity" style="margin-top:8px"><span class="rm-limit-card__value">' + num(cap) + '</span><span class="rm-limit-card__unit">' + esc(l.unit) + '</span></div>' +
          '</div>' +
          status +
        '</div>' +
        '<div class="rm-limit-card__meta"><span>' + breakdown + '</span><span>Em uso: <b class="rm-num">' + num(l.used) + l.sfx + '</b></span></div>' +
        '<div class="rm-progress" role="img" aria-label="Uso de ' + esc(l.label) + ': ' + num(l.used) + l.sfx + ' de ' + num(cap) + l.sfx + '">' +
          '<div class="rm-progress__bar" style="width:' + w1.toFixed(2) + '%"></div>' +
          '<div class="rm-progress__bar rm-progress__bar--over" style="width:' + w2.toFixed(2) + '%"></div>' +
        '</div>' +
        '<div class="rm-limit-card__foot">' +
          '<div class="rm-stepper">' + dec +
            '<button type="button" class="rm-btn rm-btn--dark rm-btn--block" data-action="inc" data-index="' + i + '" aria-label="Adicionar ' + esc(l.stepLabel) + ' em ' + esc(l.label) + '">' + icon('plus') + 'Adicionar ' + esc(l.stepLabel) + '</button>' +
          '</div>' +
          '<div class="rm-limit-card__price">' + price + '</div>' +
        '</div>' +
      '</article>';
  }

  function renderPlano() {
    return '' +
      '<section class="rm-section" aria-labelledby="sec-plano">' +
        '<div class="rm-section__head">' +
          '<div>' +
            '<h3 class="rm-section__title" id="sec-plano"><span class="rm-section__step">1</span><b>Seu plano:</b> ' + esc(PLANO.nome) + '</h3>' +
            '<p class="rm-section__desc">Um valor fixo por mês, com tudo isso incluído. Precisa de mais? Adicione abaixo.</p>' +
          '</div>' +
          '<div class="rm-section__price"><div class="rm-section__price-value">' + money(PLANO.valor) + '</div><div class="rm-section__price-unit">por mês</div></div>' +
        '</div>' +
        '<div class="rm-legend">' +
          '<span class="rm-legend__item"><span class="rm-legend__swatch" style="background:var(--rm-ink)"></span>Em uso, dentro do que o plano libera</span>' +
          '<span class="rm-legend__item"><span class="rm-legend__swatch" style="background:var(--rm-primary)"></span>Em uso, acima do que o plano libera</span>' +
        '</div>' +
        '<div class="rm-limit-grid">' + LIMITES.map(renderLimite).join('') + '</div>' +
      '</section>';
  }

  function renderAdicionais(t) {
    var rows = ADICIONAIS.map(function (a, i) {
      var on = state.active[i];
      var changed = on !== state.base[i];
      return '' +
        '<tr class="' + (on ? '' : 'is-muted') + '">' +
          '<td>' + esc(a[0]) + (changed ? ' <span class="rm-badge rm-badge--ink">' + (on ? 'Será contratado' : 'Será removido') + '</span>' : '') + '</td>' +
          '<td>' + (on ? '<span class="rm-badge rm-badge--success">' + icon('check') + 'Ativo</span>' : '<span class="rm-badge rm-badge--neutral">Não contratado</span>') + '</td>' +
          '<td class="is-right">' + moneyCell(a[1], { muted: !on && a[1] > 0, free: a[1] === 0 }) + '</td>' +
          '<td class="is-right">' + (on
            ? '<button type="button" class="rm-btn rm-btn--outline-danger rm-btn--sm" data-action="toggle" data-index="' + i + '" aria-label="Remover ' + esc(a[0]) + '">Remover</button>'
            : '<button type="button" class="rm-btn rm-btn--dark rm-btn--sm" data-action="toggle" data-index="' + i + '" aria-label="Contratar ' + esc(a[0]) + '">Contratar</button>') +
          '</td>' +
        '</tr>';
    }).join('');

    return '' +
      '<section class="rm-section" aria-labelledby="sec-adicionais">' +
        '<div class="rm-section__head">' +
          '<div>' +
            '<h3 class="rm-section__title" id="sec-adicionais"><span class="rm-section__step">2</span><b>Recursos adicionais</b></h3>' +
            '<p class="rm-section__desc">Contrate ou remova recursos quando quiser. Cada recurso ativo é cobrado pelo valor mostrado. As mudanças só valem depois de você confirmar.</p>' +
          '</div>' +
        '</div>' +
        '<div class="rm-table-wrap">' +
          '<table class="rm-table rm-table--detail">' +
            '<colgroup><col><col style="width:150px"><col style="width:150px"><col style="width:120px"></colgroup>' +
            '<thead><tr><th scope="col">Recurso</th><th scope="col">Situação</th><th scope="col" class="is-right">Valor</th><th scope="col" class="is-right">Ação</th></tr></thead>' +
            '<tbody>' + rows +
              '<tr class="is-total"><td colspan="2">Total de recursos adicionais ativos</td><td class="is-right">' + moneyCell(t.adicionais) + '</td><td></td></tr>' +
            '</tbody>' +
          '</table>' +
        '</div>' +
      '</section>';
  }

  /* ---------------- DOM ---------------- */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var modal = $('[data-modal]');
  var backdrop = $('[data-modal-backdrop]');
  var dialog = $('.rm-modal__dialog', modal);
  var body = $('[data-modal-body]');
  var changesEl = $('[data-changes]');
  var btnDiscard = $('[data-action="discard"]');
  var btnConfirm = $('[data-action="confirm"]');
  var listTotal = $('[data-list-total]');
  var savedTimer = null;
  var lastTrigger = null;

  function render(focusKey) {
    var t = totals();
    var scroll = body.scrollTop;
    body.innerHTML = renderResumo(t) + renderPlano() + renderAdicionais(t);
    body.scrollTop = scroll;

    // Rodapé: alterações pendentes ou confirmação
    var hasChanges = t.changes > 0;
    btnDiscard.hidden = !hasChanges;
    btnConfirm.hidden = !hasChanges;
    if (hasChanges) {
      changesEl.innerHTML =
        '<span class="rm-changes__icon">' + icon('warning') + '</span>' +
        '<span><span class="rm-changes__title">' + t.changes + (t.changes === 1 ? ' alteração não confirmada' : ' alterações não confirmadas') + '</span><br>' +
        '<span class="rm-changes__detail">Total da fatura: <s>' + money(t.antes) + '</s> → <b>' + money(t.total) + '</b></span></span>';
    } else if (state.saved) {
      changesEl.innerHTML =
        '<span class="rm-changes__icon rm-changes__icon--ok">' + icon('circle-check') + '</span>' +
        '<span class="rm-changes__title" role="status">Alterações confirmadas. O total da fatura foi atualizado.</span>';
    } else {
      changesEl.innerHTML = '';
    }

    // Valor confirmado reflete na listagem
    listTotal.textContent = money(t.antes);

    if (focusKey) restoreFocus(focusKey);
  }

  function restoreFocus(key) {
    var el = body.querySelector('[data-action="' + key.action + '"][data-index="' + key.index + '"]:not(:disabled)');
    if (!el && key.action === 'dec') el = body.querySelector('[data-action="inc"][data-index="' + key.index + '"]');
    if (el) el.focus({ preventScroll: true });
  }

  function update(patch, focusKey) {
    Object.keys(patch).forEach(function (k) { state[k] = patch[k]; });
    clearTimeout(savedTimer);
    render(focusKey);
  }

  body.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action]');
    if (!btn || btn.disabled) return;
    var i = Number(btn.getAttribute('data-index'));
    var action = btn.getAttribute('data-action');
    var key = { action: action, index: i };
    if (action === 'inc' || action === 'dec') {
      var ex = state.ex.slice();
      ex[i] = Math.max(0, ex[i] + (action === 'inc' ? 1 : -1));
      update({ ex: ex, saved: false }, key);
    } else if (action === 'toggle') {
      var active = state.active.slice();
      active[i] = !active[i];
      update({ active: active, saved: false }, key);
    }
  });

  btnDiscard.addEventListener('click', function () {
    update({ active: state.base.slice(), ex: state.exBase.slice(), saved: false });
    $('[data-action="close"]').focus();
  });

  btnConfirm.addEventListener('click', function () {
    update({ base: state.active.slice(), exBase: state.ex.slice(), saved: true });
    $('[data-action="close"]').focus();
    savedTimer = setTimeout(function () { state.saved = false; render(); }, 6000);
  });

  /* ---------------- Modal: abrir / fechar ---------------- */
  function openModal(trigger) {
    lastTrigger = trigger || null;
    modal.hidden = false;
    backdrop.hidden = false;
    document.body.classList.add('rm-modal-open');
    dialog.focus({ preventScroll: true });
  }
  function closeModal() {
    modal.hidden = true;
    backdrop.hidden = true;
    document.body.classList.remove('rm-modal-open');
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
  }

  $('[data-action="close"]').addEventListener('click', closeModal);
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
      }
      if (open) { var first = menu.querySelector('[role="menuitem"]'); if (first) first.focus(); }
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('[data-dropdown]')) closeDropdowns(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDropdowns(); });
  window.addEventListener('resize', closeDropdowns);
  window.addEventListener('scroll', closeDropdowns, true);

  /* ---------------- Início ---------------- */
  // Links sem destino no protótipo não navegam
  document.querySelectorAll('a[href="#"]').forEach(function (a) {
    if (!a.hasAttribute('data-open-fatura')) a.addEventListener('click', function (e) { e.preventDefault(); });
  });

  render();
  // A tela abre já com a fatura em "Visualizar", como no fluxo atual
  openModal(document.querySelector('[data-open-fatura]'));
})();
