// Prototype shell: one shared calculator state, rendered through whichever variant is open.
(function (P) {
  const { RULES, YEARS, fromGross, fromNet } = P.tax;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const state = {
    lang: 'ru',
    year: 2027,
    mode: 'gross',
    period: 'monthly',
    amount: 1500,
    deps: 0,
    book: true,
    pension: 'none',
    disability: 'none',
    repressed: false,
    view: 'overview',
    device: 'desktop',
    advOpen: false,
    tab: 'calc',
    quick: 'chips',
    spTab: 'pension',
  };
  let copied = false;
  let copiedCalc = false;

  const stage = $('#stage');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- formatting ----------
  const money = new Intl.NumberFormat('lv-LV', { style: 'currency', currency: 'EUR' });
  const moneyInt = new Intl.NumberFormat('lv-LV', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const plain = new Intl.NumberFormat('lv-LV', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const LOCALE = { lv: 'lv-LV', ru: 'ru-RU', en: 'en-GB' };
  const pct = (share, digits) =>
    new Intl.NumberFormat(LOCALE[state.lang], { maximumFractionDigits: digits === undefined ? 1 : digits }).format(share * 100) + ' %';
  const t = (key) => P.i18n[state.lang][key];
  const factor = () => (state.period === 'yearly' ? 12 : 1);
  const per = () => t(state.period === 'yearly' ? 'per_y' : 'per_m');

  // ---------- calculation ----------
  // `over` replaces single conditions, to show what one of them does to the result.
  function calcFor(year, over) {
    const s = over ? { ...state, ...over } : state;
    const input = { rules: RULES[year], pensionType: s.pension, disabilityGroup: s.disability, isRepressed: s.repressed };
    const monthly = state.amount / factor();
    return state.mode === 'gross' ? fromGross(monthly, state.deps, state.book, input) : fromNet(monthly, state.deps, state.book, input);
  }
  const mainOf = (r) => (state.mode === 'gross' ? r.net : r.gross);

  function context(year) {
    const r = calcFor(year);
    const prev = RULES[year - 1] ? calcFor(year - 1) : null;
    return { year, r, prev, rules: RULES[year] };
  }

  function outValue(c, key) {
    if (key === 'main') return mainOf(c.r);
    if (key === 'taxes') return c.r.vsaoiEmployee + c.r.iin;
    return c.r[key];
  }

  const share = (c, key) => {
    if (!c.r.gross) return 0;
    const part = key === 'net' ? c.r.net : key === 'iin' ? c.r.iin : c.r.vsaoiEmployee;
    return Math.max(0, part / c.r.gross);
  };

  function deltaText(c) {
    if (!c.prev) return '';
    const d = (mainOf(c.r) - mainOf(c.prev)) * factor();
    const key = Math.abs(d) < 0.005 ? 'delta_same' : d > 0 ? 'delta_more' : 'delta_less';
    return t(key).replace('{d}', money.format(Math.abs(d))).replace('{y}', c.year - 1);
  }

  // The sentence under the result, as in the current app.
  function summaryText(c) {
    const parts = [
      t('sum_calc')
        .replace('{p}', t(state.period === 'yearly' ? 'sum_p_y' : 'sum_p_m'))
        .replace('{m}', t(state.mode === 'gross' ? 'gross' : 'net').toLowerCase())
        .replace('{y}', c.year),
      t(state.book ? 'sum_book_yes' : 'sum_book_no'),
    ];
    if (state.deps > 0) parts.push(t('sum_dep').replace('{n}', state.deps));
    const status = [];
    if (state.pension === 'old_age') status.push(t('sum_pen_old'));
    if (state.pension === 'service') status.push(t('sum_pen_service'));
    if (state.disability !== 'none') status.push(t('sum_dis').replace('{g}', state.disability));
    if (state.repressed) status.push(t('sum_rep'));
    if (status.length) parts.push(t('sum_status').replace('{s}', status.join(', ')));
    return parts.join(' ');
  }

  function envDelta(c, key) {
    const prev = RULES[c.year - 1];
    if (!prev || prev[key] === c.rules[key]) return '';
    const d = c.rules[key] - prev[key];
    return `(${d > 0 ? '+' : '−'}${moneyInt.format(Math.abs(d))})`;
  }

  // What one condition changes. `arg` is "pension:old_age", "disability:2" or "repressed:true".
  function fxText(c, arg, short) {
    const [key, val] = arg.split(':');
    if (key === 'pension') {
      if (val === 'none') return t('fx_none');
      const rate = val === 'old_age' ? c.rules.vsaoiPensionerEmployee : c.rules.vsaoiServiceEmployee;
      return t(short ? 'fx_vsaoi_s' : 'fx_vsaoi').replace('{a}', pct(rate, 2)).replace('{b}', pct(c.rules.vsaoiEmployee, 2));
    }
    if (key === 'disability' && val === 'none') return t('fx_norelief');
    const relief = key === 'repressed' ? c.rules.repressedRelief : val === '3' ? c.rules.disabilityRelief3 : c.rules.disabilityRelief12;
    return t(short ? 'fx_relief_s' : 'fx_relief').replace('{v}', moneyInt.format(relief));
  }
  function fxAmount(c, arg) {
    const [key, val] = arg.split(':');
    const on = key === 'repressed' ? true : val;
    const off = key === 'repressed' ? false : 'none';
    const d = (mainOf(calcFor(c.year, { [key]: on })) - mainOf(calcFor(c.year, { [key]: off }))) * factor();
    return (d > 0.004 ? '+' : d < -0.004 ? '−' : '') + money.format(Math.abs(d));
  }
  const activeConditions = () => {
    const list = [];
    if (state.pension !== 'none') list.push(t(state.pension === 'old_age' ? 'pension_old_full' : 'pension_service_full'));
    if (state.disability !== 'none') list.push(t('dis_full')[Number(state.disability) - 1]);
    if (state.repressed) list.push(t('rep_short'));
    return list;
  };

  // Minimum and average wage are gross figures. In the net direction the field takes the net
  // that corresponds to them.
  const presetGross = (name) => (name === 'min' ? RULES[state.year].minWage : name === 'avg' ? RULES[state.year].avgWage : Number(name));
  function presetMonthly(name) {
    const gross = presetGross(name);
    if (state.mode === 'gross') return gross;
    const input = { rules: RULES[state.year], pensionType: state.pension, disabilityGroup: state.disability, isRepressed: state.repressed };
    return fromGross(gross, state.deps, state.book, input).net;
  }

  const CURVE_MAX = () => Math.max(4000, Math.ceil((calcFor(state.year).gross * 1.4) / 1000) * 1000);

  const DYN = {
    amountLabel: () => t((state.mode === 'gross' ? 'gross_' : 'net_') + (state.period === 'yearly' ? 'y' : 'm')),
    minHint: (c) => t('min_hint').replace('{v}', moneyInt.format(c.rules.minWage * factor())),
    mainLabel: () => t(state.mode === 'gross' ? 'net_label' : 'gross_label'),
    mainLabelShort: () => `${t(state.mode === 'gross' ? 'net' : 'gross')} ${per()}`,
    vsaoiLabel: (c) => `${t('vsaoi')} ${pct(c.r.rateEmp, 2)}`,
    iinLabel: (c) =>
      `${t('iin')} ${pct(c.rules.iinRateLow, 1)}` + (c.r.taxBase > c.rules.iinThreshold ? ` / ${pct(c.rules.iinRateHigh, 0)}` : ''),
    employerVsaoiLabel: (c) => `${t('employer_vsaoi')} ${pct(c.r.rateEmployer, 2)}`,
    delta: (c) => deltaText(c),
    deltaCell: (c) => {
      if (!c.prev) return '–';
      const d = (mainOf(c.r) - mainOf(c.prev)) * factor();
      return (d > 0.004 ? '+' : d < -0.004 ? '−' : '') + plain.format(Math.abs(d));
    },
    bookState: () => t(state.book ? 'book_on' : 'book_off'),
    deps: () => String(state.deps),
    advCount: () => String(advCount()),
    pct_net: (c) => pct(share(c, 'net')),
    pct_iin: (c) => pct(share(c, 'iin')),
    pct_vsaoi: (c) => pct(share(c, 'vsaoi')),
    taxSharePct: (c) => pct(share(c, 'iin') + share(c, 'vsaoi')),
    sPre: () => t(state.mode === 'gross' ? 's_g_pre' : 's_n_pre'),
    sPost: () => t(state.mode === 'gross' ? 's_g_post' : 's_n_post').replace('{per}', per()),
    yearText: (c) => String(c.year),
    deck: (c) => {
      const other = state.mode === 'gross' ? `${t('gross')} ${money.format(c.r.gross * factor())}` : `${t('net')} ${money.format(c.r.net * factor())}`;
      const d = deltaText(c);
      return `${other} ${per()}` + (d ? ` · ${d}` : '');
    },
    source: (c) => t('source').replace('{y}', c.year),
    envTitle: (c) => t('env').replace('{y}', c.year),
    rangeMin: () => moneyInt.format(0),
    rangeMax: () => moneyInt.format(8000 * factor()),
    resultTitle: (c) => `${t('result')} (${c.year})`,
    summary: (c) => summaryText(c),
    envMinDelta: (c) => envDelta(c, 'minWage'),
    envNonTaxDelta: (c) => envDelta(c, 'nonTaxableMin'),
    envAvg: (c) => moneyInt.format(c.rules.avgWage),
    envAvgNote: (c) => t('avg_p_' + c.rules.avgKey),
    presetMin: (c) => moneyInt.format(c.rules.minWage * factor()),
    presetAvg: (c) => moneyInt.format(c.rules.avgWage * factor()),
    pensionValue: () => t(state.pension === 'none' ? 'pension_none' : state.pension === 'old_age' ? 'pension_old' : 'pension_service'),
    disabilityValue: () => (state.disability === 'none' ? t('dis_none') : t('dis_grp')[Number(state.disability) - 1]),
    spSummary: () => activeConditions().join(', ') || t('sp_none'),
    fxText: (c, arg) => fxText(c, arg),
    fxShort: (c, arg) => fxText(c, arg, true),
    // The effect of the value that is selected now; arg is the condition's name.
    fxNow: (c, arg) =>
      arg === 'pension' && state.pension === 'none'
        ? t('pension_none')
        : arg === 'disability' && state.disability === 'none'
          ? t('dis_none')
          : fxText(c, `${arg}:${state[arg]}`),
    fxNet: (c, arg) => fxAmount(c, arg),
    fxHead: () => t(state.mode === 'gross' ? 'fx_head_net' : 'fx_head_gross'),
    copyCalcLabel: () => t(copiedCalc ? 'copied' : 'copy_calc'),
    envMin: (c) => moneyInt.format(c.rules.minWage),
    envNonTax: (c) => moneyInt.format(c.rules.nonTaxableMin),
    minPreset: (c) => `${t('min_short')} ${moneyInt.format(c.rules.minWage * factor())}`,
    preset1000: () => moneyInt.format(1000 * factor()),
    preset1500: () => moneyInt.format(1500 * factor()),
    preset2000: () => moneyInt.format(2000 * factor()),
    preset3000: () => moneyInt.format(3000 * factor()),
    copyLabel: () => t(copied ? 'copied' : 'copy'),
    slipMeta: (c) => `${c.year} · ${per()}`,
    curveMax: () => moneyInt.format(CURVE_MAX() * factor()),
    barLabel: (c) =>
      `${t('where')}: ${t('net')} ${pct(share(c, 'net'))}, ${t('iin_short')} ${pct(share(c, 'iin'))}, ${t('vsaoi_short')} ${pct(share(c, 'vsaoi'))}`,
  };

  const advCount = () => (state.pension !== 'none') + (state.disability !== 'none') + (state.repressed ? 1 : 0);

  const FLAGS = {
    belowMin: (c) => c.r.gross > 0 && c.r.gross < c.rules.minWage - 0.005,
    high: (c) => c.r.gross * 12 > 200000,
    relMin: (c) => c.r.nonTaxableMinApplied > 0,
    relDep: (c) => c.r.reliefDependents > 0,
    relDis: (c) => c.r.reliefDisability > 0,
    relRep: (c) => c.r.reliefRepressed > 0,
    noReliefs: (c) => c.r.nonTaxableMinApplied === 0 && c.r.totalReliefsApplied === 0,
    hasDelta: (c) => !!c.prev,
    special: () => state.book && (state.pension !== 'none' || state.disability !== 'none'),
    advActive: () => advCount() > 0,
    spNone: () => advCount() === 0,
    spNoBook: () => !state.book && (state.disability !== 'none' || state.repressed),
  };

  // ---------- rendering ----------
  function tween(el, to, fmt) {
    const from = typeof el._val === 'number' ? el._val : to;
    el._val = to;
    cancelAnimationFrame(el._raf);
    if (reduceMotion.matches || from === to) {
      el.textContent = fmt.format(to);
      return;
    }
    const start = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - start) / 320);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt.format(from + (to - from) * eased);
      if (k < 1) el._raf = requestAnimationFrame(step);
    };
    el._raf = requestAnimationFrame(step);
  }

  function drawCurve(svg, c) {
    const max = CURVE_MAX();
    const input = { rules: c.rules, pensionType: state.pension, disabilityGroup: state.disability, isRepressed: state.repressed };
    const x = (g) => 8 + (g / max) * 304;
    const y = (n) => 122 - (n / max) * 114;
    let d = '';
    for (let i = 0; i <= 48; i++) {
      const g = (max * i) / 48;
      const n = fromGross(g, state.deps, state.book, input).net;
      d += (i ? ' L' : 'M') + x(g).toFixed(1) + ' ' + y(n).toFixed(1);
    }
    $('[data-curve-line]', svg).setAttribute('d', d);
    $('[data-curve-area]', svg).setAttribute('d', d + ` L${x(max)} 122 L8 122 Z`);
    const gx = x(Math.min(c.r.gross, max));
    const ny = y(Math.min(c.r.net, max));
    const dot = $('[data-curve-dot]', svg);
    dot.setAttribute('cx', gx);
    dot.setAttribute('cy', ny);
    const drop = $('[data-curve-drop]', svg);
    drop.setAttribute('x1', gx);
    drop.setAttribute('x2', gx);
    drop.setAttribute('y1', ny);
  }

  function update() {
    const cache = {};
    const ctx = (el) => {
      const holder = el.closest('[data-year]');
      const year = holder ? Number(holder.dataset.year) : state.year;
      return cache[year] || (cache[year] = context(year));
    };
    const root = $('.v', stage);
    if (!root) return;
    root.dataset.activeYear = state.year;

    $$('[data-out]', stage).forEach((el) => {
      const c = ctx(el);
      const f = el.dataset.per === 'm' ? 1 : el.dataset.per === 'y' ? 12 : factor();
      const value = outValue(c, el.dataset.out) * f;
      const fmt = el.dataset.fmt === 'int' ? moneyInt : el.dataset.fmt === 'plain' ? plain : money;
      if (el.hasAttribute('data-tween')) tween(el, value, fmt);
      else el.textContent = fmt.format(value);
    });
    $$('[data-dyn]', stage).forEach((el) => {
      el.textContent = DYN[el.dataset.dyn](ctx(el), el.dataset.arg);
    });
    $$('[data-dyn-attr]', stage).forEach((el) => {
      const [attr, key] = el.dataset.dynAttr.split(':');
      el.setAttribute(attr, DYN[key](ctx(el)));
    });
    $$('[data-if]', stage).forEach((el) => {
      el.hidden = !FLAGS[el.dataset.if](ctx(el));
    });
    $$('[data-share]', stage).forEach((el) => {
      el.style.setProperty('--share', share(ctx(el), el.dataset.share).toFixed(4));
    });
    let acc = 0;
    $$('[data-donut]', stage).forEach((el) => {
      const s = share(ctx(el), el.dataset.donut) * 100;
      el.setAttribute('stroke-dasharray', `${s.toFixed(2)} ${(100 - s).toFixed(2)}`);
      el.setAttribute('stroke-dashoffset', (-acc).toFixed(2));
      acc += s;
    });
    $$('[data-curve]', stage).forEach((svg) => drawCurve(svg, ctx(svg)));

    $$('[data-set]', stage).forEach((el) => {
      const [key, value] = el.dataset.set.split(':');
      el.setAttribute('aria-pressed', String(state[key]) === value);
    });
    $$('[data-toggle]', stage).forEach((el) => el.setAttribute('aria-checked', !!state[el.dataset.toggle]));
    // data-show="key:value" or "key:!value": visible only while the state matches.
    $$('[data-show]', stage).forEach((el) => {
      const [key, raw] = el.dataset.show.split(':');
      const neg = raw[0] === '!';
      const is = String(state[key]) === (neg ? raw.slice(1) : raw);
      el.hidden = neg ? is : !is;
    });
    $$('[data-flip]', stage).forEach((el) => el.setAttribute('aria-checked', state[el.dataset.flip.split(':')[0]] !== 'none'));
    $$('[data-on]', stage).forEach((el) => el.setAttribute('aria-pressed', state[el.dataset.on.split(':')[0]] !== 'none'));
    $$('[data-pick]', stage).forEach((el) => {
      const [key, value] = el.dataset.pick.split(':');
      el.setAttribute('aria-pressed', String(state[key]) === value);
    });
    $$('select[data-select]', stage).forEach((el) => {
      el.value = state[el.dataset.select];
    });
    const grossNow = calcFor(state.year).gross;
    $$('[data-preset]', stage).forEach((el) => {
      el.setAttribute('aria-pressed', Math.abs(grossNow - presetGross(el.dataset.preset)) < 0.005);
    });
    $$('[data-mark]', stage).forEach((el) => {
      el.style.setProperty('--pos', Math.min(1, presetMonthly(el.dataset.mark) / 8000).toFixed(4));
    });
    $$('[data-tab]', stage).forEach((el) => el.setAttribute('aria-selected', el.dataset.tab === state.tab));
    $$('[data-panel]', stage).forEach((el) => el.classList.toggle('is-off', el.dataset.panel !== state.tab));

    const shown = String(Math.round(state.amount * 100) / 100).replace('.', ',');
    $$('[data-model="amount"]', stage).forEach((el) => {
      if (el.type === 'range') {
        const value = Math.min(Number(el.max), state.amount / factor());
        // The filled part of a custom-styled track.
        el.style.setProperty('--fill', (value / Number(el.max)) * 100 + '%');
        if (el !== document.activeElement) el.value = value;
        return;
      }
      if (el !== document.activeElement) el.value = shown;
    });
    save();
  }

  let miniWatch = null;
  function renderVariant() {
    const variant = P.variants.find((v) => v.id === state.view);
    if (!variant) return;
    stage.innerHTML = variant.render(P.parts(t), t);
    $$('details[data-keep-open]', stage).forEach((d) => {
      // A variant may show the section open by default, but only where there is room for it.
      const byDesign = d.hasAttribute('data-default-open') && stage.clientWidth >= 900;
      d.open = state.advOpen || advCount() > 0 || byDesign;
    });
    update();

    if (miniWatch) miniWatch.disconnect();
    const anchor = $('[data-main-anchor]', stage);
    const mini = $('[data-mini]', stage);
    if (anchor && mini && 'IntersectionObserver' in window) {
      miniWatch = new IntersectionObserver((entries) => {
        mini.hidden = entries[0].isIntersecting;
      });
      miniWatch.observe(anchor);
    }
  }

  // ---------- interaction ----------
  const parseAmount = (raw) => {
    const n = Number(String(raw).replace(/\s/g, '').replace(',', '.'));
    return Number.isFinite(n) ? Math.min(1e9, Math.max(0, n)) : 0;
  };
  const round2 = (n) => Math.round(n * 100) / 100;

  function setValue(key, raw) {
    const value = key === 'year' ? Number(raw) : typeof state[key] === 'boolean' ? raw === 'true' : raw;
    if (state[key] === value) return false;
    if (key === 'period') {
      // Keep the same salary when the period changes.
      state.amount = round2(value === 'yearly' ? state.amount * 12 : state.amount / 12);
    }
    if (key === 'mode') {
      // Keep the same salary when the direction flips: the result becomes the input.
      state.amount = round2(mainOf(calcFor(state.year)) * factor());
    }
    state[key] = value;
    return true;
  }

  stage.addEventListener('click', (e) => {
    const set = e.target.closest('[data-set]');
    if (set) {
      const [key, value] = set.dataset.set.split(':');
      if (!setValue(key, value)) return;
      if (key === 'lang') {
        renderVariant();
        const again = $(`[data-set="${set.dataset.set}"]`, stage);
        if (again) again.focus();
      } else update();
      return;
    }
    const toggle = e.target.closest('[data-toggle]');
    if (toggle) {
      state[toggle.dataset.toggle] = !state[toggle.dataset.toggle];
      update();
      return;
    }
    const step = e.target.closest('[data-step]');
    if (step) {
      state.deps = Math.min(20, Math.max(0, state.deps + Number(step.dataset.step)));
      update();
      return;
    }
    const preset = e.target.closest('[data-preset]');
    if (preset) {
      state.amount = round2(presetMonthly(preset.dataset.preset) * factor());
      update();
      return;
    }
    // A switch for a condition with several values: on takes the given value, off clears it.
    const flip = e.target.closest('[data-flip]');
    if (flip) {
      const [key, value] = flip.dataset.flip.split(':');
      state[key] = state[key] === 'none' ? value : 'none';
      update();
      return;
    }
    // A chip that selects its value, and clears it when pressed again.
    const pick = e.target.closest('[data-pick]');
    if (pick) {
      const [key, value] = pick.dataset.pick.split(':');
      state[key] = state[key] === value ? 'none' : value;
      update();
      return;
    }
    // "Yes": takes the given value unless one is chosen already.
    const on = e.target.closest('[data-on]');
    if (on) {
      const [key, value] = on.dataset.on.split(':');
      if (state[key] === 'none') {
        state[key] = value;
        update();
      }
      return;
    }
    if (e.target.closest('[data-reset="sp"]')) {
      state.pension = 'none';
      state.disability = 'none';
      state.repressed = false;
      update();
      return;
    }
    const opener = e.target.closest('[data-open]');
    if (opener) {
      openSheet(opener.dataset.open);
      return;
    }
    const sheet = e.target.closest('dialog');
    if (sheet && (e.target === sheet || e.target.closest('[data-close]'))) {
      sheet.close();
      return;
    }
    const cp = e.target.closest('[data-copy]');
    if (cp) {
      copyValue(cp);
      return;
    }
    const tab = e.target.closest('[data-tab]');
    if (tab) {
      state.tab = tab.dataset.tab;
      update();
      return;
    }
    if (e.target.closest('[data-action="copy"]')) copyLink();
  });

  stage.addEventListener('input', (e) => {
    const el = e.target.closest('[data-model="amount"]');
    if (!el) return;
    state.amount = el.type === 'range' ? Number(el.value) * factor() : parseAmount(el.value);
    update();
  });
  stage.addEventListener('change', (e) => {
    const el = e.target.closest && e.target.closest('select[data-select]');
    if (el && setValue(el.dataset.select, el.value)) update();
  });
  stage.addEventListener('focusout', (e) => {
    if (e.target.closest && e.target.closest('[data-model="amount"]')) update();
  });
  stage.addEventListener(
    'toggle',
    (e) => {
      if (e.target.matches && e.target.matches('details[data-keep-open]:not([data-default-open])')) state.advOpen = e.target.open;
    },
    true,
  );

  // The window with the conditions. In the phone frame it covers the frame, not the whole page.
  function openSheet(name) {
    const dlg = $(`dialog[data-sheet="${name}"]`, stage);
    if (!dlg || dlg.open) return;
    const framed = state.device === 'phone' && window.innerWidth >= 900;
    dlg.classList.toggle('sheet--framed', framed);
    ['left', 'top', 'width', 'height'].forEach((k) => dlg.style.removeProperty(k));
    if (framed) {
      const r = stage.getBoundingClientRect();
      const top = Math.max(0, r.top + stage.clientTop);
      const bottom = Math.min(window.innerHeight, r.bottom - stage.clientTop);
      dlg.style.left = r.left + stage.clientLeft + 'px';
      dlg.style.top = top + 'px';
      dlg.style.width = stage.clientWidth + 'px';
      dlg.style.height = bottom - top + 'px';
    }
    dlg.showModal();
  }

  function legacyCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
  function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(() => true, () => legacyCopy(text));
    } catch {
      /* fall through to the older way */
    }
    return Promise.resolve(legacyCopy(text));
  }

  function calcText() {
    const c = context(state.year);
    const f = factor();
    const y = state.period === 'yearly';
    return [
      `${t('title')}, ${c.year}`,
      `${t(y ? 'gross_y' : 'gross_m')}: ${money.format(c.r.gross * f)}`,
      `${DYN.vsaoiLabel(c)}: −${money.format(c.r.vsaoiEmployee * f)}`,
      `${DYN.iinLabel(c)}: −${money.format(c.r.iin * f)}`,
      `${t(y ? 'net_y' : 'net_m')}: ${money.format(c.r.net * f)}`,
      `${t('total_cost')}: ${money.format(c.r.totalEmployerCost * f)}`,
      summaryText(c),
    ].join('\n');
  }

  // Copies one amount as a plain number with a decimal comma, or the whole calculation as text.
  function copyValue(btn) {
    const key = btn.dataset.copy;
    const text = key === 'calc' ? calcText() : plain.format(outValue(context(state.year), key) * factor()).replace(/\s/g, '');
    copyText(text).then(() => {
      if (key === 'calc') {
        copiedCalc = true;
        update();
      } else {
        btn.setAttribute('data-copied', '');
        btn.setAttribute('aria-label', t('copied'));
      }
      setTimeout(() => {
        if (key === 'calc') {
          copiedCalc = false;
          update();
        } else if (btn.isConnected) {
          btn.removeAttribute('data-copied');
          btn.setAttribute('aria-label', t('copy_value'));
        }
      }, 1600);
    });
  }

  function copyLink() {
    const q = new URLSearchParams();
    if (state.lang !== 'lv') q.set('lang', state.lang);
    if (state.mode !== 'gross') q.set('mode', state.mode);
    if (state.period !== 'monthly') q.set('period', state.period);
    q.set('salary', String(state.amount));
    if (state.deps) q.set('deps', String(state.deps));
    if (!state.book) q.set('book', 'false');
    if (state.pension !== 'none') q.set('pension', state.pension);
    if (state.disability !== 'none') q.set('disability', state.disability);
    if (state.repressed) q.set('repressed', 'true');
    q.set('year', String(state.year));
    const done = () => {
      copied = true;
      update();
      setTimeout(() => {
        copied = false;
        update();
      }, 1600);
    };
    copyText('?' + q.toString()).then(done);
  }

  // ---------- shell ----------
  const select = $('#variant-select');
  const info = $('#variant-info');
  const deviceBox = $('#device');

  function buildShell() {
    select.innerHTML = P.variants.map((v, i) => `<option value="${v.id}">${String(i + 1).padStart(2, '0')} · ${v.name}</option>`).join('');
    $('#gallery').innerHTML = P.variants
      .map(
        (v, i) =>
          `<a class="gcard" href="#${v.id}"><span class="gcard__n">${String(i + 1).padStart(2, '0')}</span>` +
          `<h3 class="gcard__name">${v.name}</h3><p class="gcard__idea">${v.idea}</p>` +
          `<p class="gcard__meta">${v.style}</p>` +
          `<dl class="gcard__pc"><dt>Сильная сторона</dt><dd>${v.best}</dd><dt>Риск</dt><dd>${v.risk}</dd></dl></a>`,
      )
      .join('');
  }

  function showView() {
    const isOverview = state.view === 'overview';
    $('#overview').hidden = !isOverview;
    $('#variant-view').hidden = isOverview;
    $('#nav-overview').setAttribute('aria-current', isOverview ? 'page' : 'false');
    document.body.classList.toggle('is-variant', !isOverview);
    if (isOverview) {
      stage.innerHTML = '';
      save();
      return;
    }
    const i = P.variants.findIndex((v) => v.id === state.view);
    const v = P.variants[i];
    select.value = v.id;
    info.innerHTML =
      `<strong>${String(i + 1).padStart(2, '0')} · ${v.name}</strong><span>${v.idea}</span>` +
      `<span class="vinfo__meta">${v.style}</span>`;
    $$('[data-quick]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.quick === state.quick));
    deviceBox.classList.toggle('device--phone', state.device === 'phone');
    $$('[data-device]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.device === state.device));
    renderVariant();
    stage.scrollTop = 0;
  }

  function go(view) {
    if (location.hash !== '#' + view) location.hash = view;
    else route();
  }
  function route() {
    const name = location.hash.replace('#', '');
    state.view = P.variants.some((v) => v.id === name) ? name : 'overview';
    showView();
    window.scrollTo(0, 0);
  }

  function stepVariant(by) {
    const i = Math.max(0, P.variants.findIndex((v) => v.id === state.view));
    const n = P.variants.length;
    go(P.variants[(i + by + n) % n].id);
  }

  $('#nav-overview').addEventListener('click', () => go('overview'));
  $('#nav-prev').addEventListener('click', () => stepVariant(-1));
  $('#nav-next').addEventListener('click', () => stepVariant(1));
  select.addEventListener('change', () => go(select.value));
  $$('[data-device]').forEach((b) =>
    b.addEventListener('click', () => {
      state.device = b.dataset.device;
      showView();
    }),
  );
  // Prototype-only switch: the quick amounts as two chips or as marks on the slider.
  $$('[data-quick]').forEach((b) =>
    b.addEventListener('click', () => {
      state.quick = b.dataset.quick;
      $$('[data-quick]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.quick === state.quick));
      update();
    }),
  );
  window.addEventListener('hashchange', route);

  // Keep the calculator state through a republish of the page.
  const hot = window.claude && window.claude.hot;
  function save() {
    if (hot && hot.snapshot) hot.snapshot(() => ({ ...state }));
  }
  function start(saved) {
    Object.keys(state).forEach((k) => {
      if (saved && typeof saved[k] === typeof state[k]) state[k] = saved[k];
    });
    if (!RULES[state.year]) state.year = YEARS[YEARS.length - 1];
    buildShell();
    route();
  }
  // For checks run from the browser console.
  P.debug = { state, update };
  if (hot && hot.ready) hot.ready(start);
  else start((hot && hot.data) || {});
})((window.Proto = window.Proto || {}));
