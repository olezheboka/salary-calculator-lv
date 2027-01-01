// Shared building blocks. Every variant composes the same controls and outputs,
// so the variants differ in layout and visual language, not in behaviour.
//
// Binding attributes read by app.js:
//   data-set="key:value"   button that sets a state value (aria-pressed is kept in sync)
//   data-toggle="key"      switch for a boolean state value
//   data-step="±1"         dependents stepper
//   data-preset="n|min"    quick amount
//   data-model="amount"    amount field (text input or range)
//   data-out="key"         money output; optional data-year, data-per="m|y", data-fmt="int"
//   data-dyn="key"         text that depends on state
//   data-if="flag"         element shown only while the flag is true
//   data-share="key"       sets --share (0..1) for bars
(function (P) {
  const ICON = {
    minus: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    chevron: '<svg class="chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    link: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>',
    info: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/></svg>',
    copy: '<svg class="i-copy" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>',
    check: '<svg class="i-check" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    x: '<svg class="i-x" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    calendar: '<svg class="i-cal" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/></svg>',
    up: '<svg class="i-up" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>',
    pension: '<svg class="i-pension" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    disability: '<svg class="i-dis" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="1.8"/><path d="M5 9.5h14M12 9.5V14m0 0-3 6.5M12 14l3 6.5"/></svg>',
    shield: '<svg class="i-shield" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>',
  };

  P.parts = function (t) {
    const seg = (key, options, cls) =>
      `<div class="seg ${cls || ''}" role="group" aria-label="${t(key)}">` +
      options
        .map(
          ([val, label, hint]) =>
            `<button type="button" class="seg__btn" data-set="${key}:${val}" aria-pressed="false"><span class="seg__txt">${label}</span>${
              hint ? `<small class="seg__hint">${hint}</small>` : ''
            }</button>`,
        )
        .join('') +
      '</div>';

    const row = (label, out, cls, attrs) =>
      `<div class="row ${cls || ''}" ${attrs || ''}><span class="row__label">${label}</span><span class="row__val" data-out="${out}"></span></div>`;
    const dynRow = (dyn, out, cls) =>
      `<div class="row ${cls || ''}"><span class="row__label" data-dyn="${dyn}"></span><span class="row__val" data-out="${out}"></span></div>`;

    const p = {
      icon: ICON,
      row,
      dynRow,

      lang: () => seg('lang', [['lv', 'LV'], ['ru', 'RU'], ['en', 'EN']], 'seg--lang'),
      mode: (hints) =>
        seg(
          'mode',
          [
            ['gross', t('mode_gross'), hints ? t('mode_gross_hint') : ''],
            ['net', t('mode_net'), hints ? t('mode_net_hint') : ''],
          ],
          'seg--mode',
        ),
      period: () => seg('period', [['monthly', t('monthly')], ['yearly', t('yearly')]], 'seg--period'),
      year: () => seg('year', P.tax.YEARS.map((y) => [y, y]), 'seg--year'),

      // The amount field. Pass { bare: true } for an input without label and hint.
      amount: (o) => {
        const bare = o && o.bare;
        const input =
          '<div class="money"><span class="money__cur" aria-hidden="true">€</span>' +
          `<input id="amount" class="money__input" type="text" inputmode="decimal" autocomplete="off" data-model="amount" ${
            bare ? 'aria-label="' + t('gross_m') + '" data-dyn-attr="aria-label:amountLabel"' : ''
          }></div>`;
        if (bare) return input;
        return (
          '<div class="field field--amount"><label class="field__label" for="amount" data-dyn="amountLabel"></label>' +
          input +
          '<p class="hint hint--min" data-if="belowMin" data-dyn="minHint"></p></div>'
        );
      },
      minHint: () => '<p class="hint hint--min" data-if="belowMin" data-dyn="minHint"></p>',
      presets: () =>
        `<div class="chips" role="group" aria-label="${t('quick')}">` +
        `<button type="button" class="chip" data-preset="min"><span data-dyn="minPreset"></span></button>` +
        [1000, 1500, 2000, 3000]
          .map((n) => `<button type="button" class="chip" data-preset="${n}"><span data-dyn="preset${n}"></span></button>`)
          .join('') +
        '</div>',
      slider: () =>
        `<input id="amount-range" class="range" type="range" min="0" max="8000" step="50" data-model="amount" aria-label="${t('slider')}">`,

      deps: () =>
        '<div class="opt opt--deps"><div class="opt__text"><span class="opt__label" id="deps-label">' +
        t('dependents') +
        '</span><span class="opt__hint">' +
        t('dependents_hint') +
        '</span></div><div class="stepper" role="group" aria-labelledby="deps-label">' +
        `<button type="button" class="stepper__btn" data-step="-1" aria-label="${t('dec')}">${ICON.minus}</button>` +
        '<output class="stepper__val" data-dyn="deps" aria-live="polite"></output>' +
        `<button type="button" class="stepper__btn" data-step="1" aria-label="${t('inc')}">${ICON.plus}</button>` +
        '</div></div>',
      book: () =>
        '<button type="button" class="opt opt--switch" role="switch" data-toggle="book" aria-checked="true">' +
        '<span class="opt__text"><span class="opt__label">' +
        t('tax_book') +
        '</span><span class="opt__hint" data-dyn="bookState"></span></span>' +
        '<span class="switch" aria-hidden="true"><span class="switch__knob"></span></span></button>',
      pension: () =>
        '<div class="opt opt--stack"><span class="opt__label" id="pension-label">' +
        t('pension') +
        '</span>' +
        seg('pension', [['none', t('none')], ['service', t('pension_service')], ['old_age', t('pension_old')]], 'seg--fill') +
        '</div>',
      disability: () =>
        '<div class="opt opt--stack"><span class="opt__label" id="disability-label">' +
        t('disability') +
        '</span>' +
        seg('disability', [['none', t('none')], ['1', t('grp')[0]], ['2', t('grp')[1]], ['3', t('grp')[2]]], 'seg--fill') +
        '</div>',
      repressed: () =>
        '<button type="button" class="opt opt--switch" role="switch" data-toggle="repressed" aria-checked="false">' +
        '<span class="opt__text"><span class="opt__label">' +
        t('repressed') +
        '</span><span class="opt__hint">' +
        t('repressed_info') +
        '</span></span><span class="switch" aria-hidden="true"><span class="switch__knob"></span></span></button>',
      specialHint: () => `<p class="hint hint--info" data-if="special">${ICON.info}<span>${t('special_hint')}</span></p>`,
      // Rare options, collapsed by default; the badge shows how many are active.
      advanced: (open) =>
        `<details class="adv" ${open ? 'data-default-open' : ''} data-keep-open><summary class="adv__sum"><span class="adv__title">${t('advanced')}` +
        '<span class="adv__badge" data-if="advActive" data-dyn="advCount"></span></span>' +
        `<span class="adv__hint">${t('advanced_hint')}</span>${ICON.chevron}</summary><div class="adv__body">` +
        p.pension() +
        p.disability() +
        p.repressed() +
        p.specialHint() +
        '</div></details>',
      advancedOpen: () =>
        '<div class="adv__body adv__body--open">' + p.pension() + p.disability() + p.repressed() + p.specialHint() + '</div>',

      main: () =>
        '<div class="main" data-main-anchor><span class="main__label" data-dyn="mainLabel"></span>' +
        '<strong class="main__val" data-out="main" data-tween></strong>' +
        '<span class="delta" data-if="hasDelta" data-dyn="delta"></span></div>',
      delta: () => '<span class="delta" data-if="hasDelta" data-dyn="delta"></span>',
      bar: () =>
        `<div class="bar" role="img" aria-label="${t('where')}" data-dyn-attr="aria-label:barLabel">` +
        '<span class="bar__seg bar__seg--net" data-share="net"></span>' +
        '<span class="bar__seg bar__seg--iin" data-share="iin"></span>' +
        '<span class="bar__seg bar__seg--vsaoi" data-share="vsaoi"></span></div>',
      legend: () =>
        '<ul class="legend">' +
        [
          ['net', t('net'), 'net'],
          ['iin', t('iin_short'), 'iin'],
          ['vsaoi', t('vsaoi_short'), 'vsaoiEmployee'],
        ]
          .map(
            ([k, label, out]) =>
              `<li class="legend__item legend__item--${k}"><span class="legend__dot" aria-hidden="true"></span><span class="legend__label">${label}</span>` +
              `<span class="legend__pct" data-dyn="pct_${k}"></span><span class="legend__val" data-out="${out}"></span></li>`,
          )
          .join('') +
        '</ul>',
      // Horizontal bars with the value written next to each one.
      hbars: () =>
        '<div class="hbars">' +
        [
          ['net', t('net'), 'net'],
          ['iin', t('iin_short'), 'iin'],
          ['vsaoi', t('vsaoi_short'), 'vsaoiEmployee'],
        ]
          .map(
            ([k, label, out]) =>
              `<div class="hbar hbar--${k}"><div class="hbar__head"><span class="hbar__label">${label}</span><span class="hbar__pct" data-dyn="pct_${k}"></span>` +
              `<strong class="hbar__val" data-out="${out}"></strong></div><div class="hbar__track"><span class="hbar__fill" data-share="${k}"></span></div></div>`,
          )
          .join('') +
        '</div>',
      envRows: () =>
        '<div class="rows rows--env">' +
        `<div class="row"><span class="row__label">${t('min_wage')}</span><span class="row__val" data-dyn="envMin"></span></div>` +
        `<div class="row"><span class="row__label">${t('non_taxable')}</span><span class="row__val" data-dyn="envNonTax"></span></div></div>`,
      yearOpt: () => `<div class="opt opt--stack"><span class="opt__label">${t('year')}</span>${p.year()}</div>`,
      head: (extra) =>
        `<header class="vhead"><div class="vhead__brand"><h1 class="vhead__title">${t('title')}</h1><p class="vhead__sub">${t('subtitle')}</p></div>` +
        `<div class="vhead__tools">${extra || ''}${p.lang()}</div></header>`,
      taxRows: () =>
        '<div class="rows">' +
        dynRow('vsaoiLabel', 'vsaoiEmployee', 'row--minus') +
        dynRow('iinLabel', 'iin', 'row--minus') +
        '</div>',
      reliefRows: () =>
        '<div class="rows rows--reliefs">' +
        row(t('relief_min'), 'nonTaxableMinApplied', '', 'data-if="relMin"') +
        row(t('relief_dep'), 'reliefDependents', '', 'data-if="relDep"') +
        row(t('relief_dis'), 'reliefDisability', '', 'data-if="relDis"') +
        row(t('relief_rep'), 'reliefRepressed', '', 'data-if="relRep"') +
        `<p class="hint" data-if="noReliefs">${t('no_reliefs')}</p></div>`,
      employerRows: () =>
        '<div class="rows">' +
        row(t('gross'), 'gross') +
        dynRow('employerVsaoiLabel', 'employerVsaoi') +
        row(t('risk'), 'riskDuty') +
        row(t('total_cost'), 'totalEmployerCost', 'row--total') +
        '</div>',
      share: () =>
        `<button type="button" class="btn btn--share" data-action="copy">${ICON.link}<span data-dyn="copyLabel">${t('copy')}</span></button>`,
      warn: () =>
        `<div class="note" data-if="high" role="note">${ICON.info}<div><strong>${t('high_title')}</strong><p>${t('high_text')}</p></div></div>`,
      source: () => '<p class="source" data-dyn="source"></p>',
      // Compact result that appears at the bottom of a phone screen once the main result scrolls away.
      mini: () =>
        '<div class="mini" data-mini hidden><span class="mini__label" data-dyn="mainLabelShort"></span><strong class="mini__val" data-out="main"></strong></div>',
      donut: () =>
        `<svg class="donut" viewBox="0 0 42 42" role="img" aria-label="${t('where')}" data-dyn-attr="aria-label:barLabel">` +
        '<circle class="donut__track" cx="21" cy="21" r="15.915" fill="none" stroke-width="5"/>' +
        ['net', 'iin', 'vsaoi']
          .map(
            (k) =>
              `<circle class="donut__seg donut__seg--${k}" data-donut="${k}" cx="21" cy="21" r="15.915" fill="none" stroke-width="5" transform="rotate(-90 21 21)"/>`,
          )
          .join('') +
        '</svg>',
    };
    return p;
  };
})((window.Proto = window.Proto || {}));
