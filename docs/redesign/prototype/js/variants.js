// Variant 03 "Cards and slider" is the agreed base. The ten variants below share it and differ
// only in how the special conditions (pension, disability, repressed status) are drawn.
// Earlier rounds are kept in archive/.
// `render` returns the markup built from the shared parts; the look lives in css/variants.css.
(function (P) {
  const h = (text) => `<h2 class="h">${text}</h2>`;

  // ---------- the base: everything except the special conditions ----------

  const copyBtn = (p, t, key, cls) =>
    `<button type="button" class="cpy ${cls || ''}" data-copy="${key}" aria-label="${t('copy_value')}" title="${t('copy_value')}">${p.icon.copy}${p.icon.check}</button>`;

  // Amount field with the period switch inside it and the slider on its bottom edge.
  // The quick amounts are two chips; the prototype can also show them as marks on the slider.
  const amount = (p, t) => `
      <div class="c3__amount">
        <div class="sfield">
          <div class="field field--amount">
            <label class="field__label" for="amount" data-dyn="amountLabel"></label>
            <div class="sfield__row">
              <div class="money"><span class="money__cur" aria-hidden="true">€</span><input id="amount" class="money__input" type="text" inputmode="decimal" autocomplete="off" data-model="amount"></div>
              ${p.period()}
            </div>
            <p class="hint hint--min" data-if="belowMin" data-dyn="minHint"></p>
          </div>
          <span class="tick" data-mark="min" data-show="quick:marks" aria-hidden="true"></span>
          <span class="tick" data-mark="avg" data-show="quick:marks" aria-hidden="true"></span>
          ${p.slider()}
        </div>
        <div class="sfield__cap" data-show="quick:chips" aria-hidden="true"><span data-dyn="rangeMin"></span><span data-dyn="rangeMax"></span></div>
        <div class="marks" data-show="quick:marks">
          <button type="button" class="mark" data-preset="min" data-mark="min" aria-label="${t('min_wage')}" aria-pressed="false">${t('mark_min')}</button>
          <button type="button" class="mark" data-preset="avg" data-mark="avg" aria-label="${t('avg_wage')}" aria-pressed="false">${t('mark_avg')}</button>
          <span class="marks__max" data-dyn="rangeMax" aria-hidden="true"></span>
        </div>
      </div>
      <div class="quick" role="group" aria-label="${t('quick')}" data-show="quick:chips">
        <button type="button" class="quick__btn" data-preset="min" aria-label="${t('min_wage')}" aria-pressed="false"><span class="quick__label">${t('quick_min')}</span><strong class="quick__val" data-dyn="presetMin"></strong></button>
        <button type="button" class="quick__btn" data-preset="avg" aria-label="${t('avg_wage')}" aria-pressed="false"><span class="quick__label">${t('quick_avg')}</span><strong class="quick__val" data-dyn="presetAvg"></strong></button>
      </div>`;

  // Result card: "Result (year)", the number with a copy button, and the sentence that says
  // what the calculation was made for.
  const hero = (p, t) => `
      <section class="split__main c3__hero">
        <h2 class="c3__res-title" data-dyn="resultTitle"></h2>
        <div class="main" data-main-anchor>
          <span class="main__label" data-dyn="mainLabel"></span>
          <div class="c3__val"><strong class="main__val" data-out="main" data-tween></strong>${copyBtn(p, t, 'main', 'cpy--on-accent')}</div>
          <span class="delta" data-if="hasDelta" data-dyn="delta"></span>
        </div>
        <p class="c3__summary" data-dyn="summary"></p>
      </section>`;

  const details = (p, t) => `
      <section class="split__detail cl__card">
        ${h(t('where'))}${p.bar()}${p.legend()}
        ${h(t('reliefs'))}${p.reliefRows()}
        ${h(t('employer'))}
        <div class="rows">
          ${p.row(t('gross'), 'gross')}
          ${p.dynRow('employerVsaoiLabel', 'employerVsaoi')}
          ${p.row(t('risk'), 'riskDuty')}
          <div class="row row--total row--copy"><span class="row__label">${t('total_cost')}</span><span class="row__val" data-out="totalEmployerCost"></span>${copyBtn(p, t, 'totalEmployerCost')}</div>
        </div>
        ${p.warn()}
        <div class="c3__actions">
          ${p.share()}
          <button type="button" class="btn btn--share" data-copy="calc">${p.icon.copy}<span data-dyn="copyCalcLabel"></span></button>
        </div>
      </section>`;

  // "Calculation for" with the year switch and the figures of that year, at the end of the form.
  const calcYear = (p, t) => `
        <div class="c3__calc">
          <div class="cl__line"><span class="c3__calc-label">${p.icon.calendar}${t('calc_done')}</span>${p.year()}</div>
          <div class="env">
            <h3 class="env__title">${p.icon.info}<span data-dyn="envTitle"></span></h3>
            <div class="env__row">${p.icon.up}<span class="env__label">${t('min_wage')}</span><span class="env__val"><strong data-dyn="envMin"></strong> <span class="env__d" data-dyn="envMinDelta"></span></span></div>
            <div class="env__row">${p.icon.up}<span class="env__label">${t('non_taxable')}</span><span class="env__val"><strong data-dyn="envNonTax"></strong> <span class="env__d" data-dyn="envNonTaxDelta"></span></span></div>
            <div class="env__row">${p.icon.up}<span class="env__label">${t('avg_wage')}<small class="env__src" data-dyn="envAvgNote"></small></span><span class="env__val"><strong data-dyn="envAvg"></strong></span></div>
          </div>
        </div>`;

  const base = (p, t, special) => `
<div class="v cl c3">
  ${p.head()}
  <div class="split">
    <section class="split__a cl__card">
      <div class="c3__tabs">${p.mode()}</div>
      ${amount(p, t)}
    </section>
    <div class="split__r">
      ${hero(p, t)}
      ${details(p, t)}
    </div>
    <section class="split__b cl__card">
      ${p.deps()}${p.book()}
      ${special}
      ${calcYear(p, t)}
    </section>
  </div>
  <footer class="vfoot">${p.source()}</footer>
  ${p.mini()}
</div>`;

  // ---------- building blocks of the special conditions ----------

  const sw = '<span class="switch" aria-hidden="true"><span class="switch__knob"></span></span>';
  const badge = '<span class="adv__badge" data-if="advActive" data-dyn="advCount"></span>';

  const head = (t, right) =>
    `<div class="sp__head"><div><h3 class="sp__title">${t('advanced')}${badge}</h3><p class="sp__hint">${t('sp_apply')}</p></div>${right || ''}</div>`;

  // The rule that a pensioner's non-taxable minimum is 500 €, and the reminder about the tax book.
  const notes = (p, t) =>
    `${p.specialHint()}<p class="hint hint--info" data-if="spNoBook">${p.icon.info}<span>${t('sp_nobook')}</span></p>`;

  const seg = (label, key, options, cls) =>
    `<div class="seg ${cls || ''}" role="group" aria-label="${label}">` +
    options
      .map(([val, text]) => `<button type="button" class="seg__btn" data-set="${key}:${val}" aria-pressed="false"><span class="seg__txt">${text}</span></button>`)
      .join('') +
    '</div>';

  const pensionSeg = (t) => seg(t('pension'), 'pension', [['old_age', t('pension_old')], ['service', t('pension_service')]], 'seg--fill');
  const disabilitySeg = (t) => seg(t('disability'), 'disability', ['1', '2', '3'].map((g, i) => [g, t('grp')[i]]), 'seg--fill');

  // A list of options with a radio mark and a line saying what the option changes.
  const radios = (label, key, options) =>
    `<div class="rl" role="group" aria-label="${label}">` +
    options
      .map(
        ([val, title]) =>
          `<button type="button" class="rl__i" data-set="${key}:${val}" aria-pressed="false"><span class="rl__mark" aria-hidden="true"></span>` +
          `<span class="rl__text"><span class="rl__title">${title}</span><span class="rl__sub" data-dyn="fxText" data-arg="${key}:${val}"></span></span></button>`,
      )
      .join('') +
    '</div>';
  const pensionRadios = (t) =>
    radios(t('pension'), 'pension', [['none', t('pension_none')], ['old_age', t('pension_old_full')], ['service', t('pension_service_full')]]);
  const disabilityRadios = (t) =>
    radios(t('disability'), 'disability', [['none', t('dis_none')], ...['1', '2', '3'].map((g, i) => [g, t('dis_full')[i]])]);
  const statusCheck = (p, t) =>
    '<button type="button" class="rl__i" role="checkbox" data-toggle="repressed" aria-checked="false">' +
    `<span class="box" aria-hidden="true">${p.icon.check}</span>` +
    `<span class="rl__text"><span class="rl__title">${t('repressed')}</span><span class="rl__sub" data-dyn="fxText" data-arg="repressed:true"></span></span></button>`;

  // ---------- ten designs of the special conditions ----------

  const SPECIAL = [
    {
      name: 'Строки с переключателем',
      idea: 'Три строки, как в настройках телефона. Переключатель включает условие, тип пенсии и группа появляются под строкой.',
      style: 'Открыт сразу · одно касание',
      best: 'Тот же приём, что у налоговой книжки строкой выше. Что включено, видно без раскрытия.',
      risk: 'При включении подставляется значение по умолчанию (пенсия по возрасту, 3 группа), его нужно проверить.',
      render: (p, t) => `
      <div class="sp sp1">
        ${head(t)}
        <div class="sp__list">
          <div class="sp__item">
            <button type="button" class="sp__row" role="switch" data-flip="pension:old_age" aria-checked="false">
              <span class="sp__ico">${p.icon.pension}</span>
              <span class="opt__text"><span class="opt__label">${t('pension')}</span><span class="opt__hint" data-dyn="fxNow" data-arg="pension"></span></span>${sw}
            </button>
            <div class="sp__sub" data-show="pension:!none">${pensionSeg(t)}</div>
          </div>
          <div class="sp__item">
            <button type="button" class="sp__row" role="switch" data-flip="disability:3" aria-checked="false">
              <span class="sp__ico">${p.icon.disability}</span>
              <span class="opt__text"><span class="opt__label">${t('disability')}</span><span class="opt__hint" data-dyn="fxNow" data-arg="disability"></span></span>${sw}
            </button>
            <div class="sp__sub" data-show="disability:!none">${disabilitySeg(t)}</div>
          </div>
          <div class="sp__item">
            <button type="button" class="sp__row" role="switch" data-toggle="repressed" aria-checked="false">
              <span class="sp__ico">${p.icon.shield}</span>
              <span class="opt__text"><span class="opt__label">${t('repressed')}</span><span class="opt__hint" data-dyn="fxText" data-arg="repressed:true"></span></span>${sw}
            </button>
          </div>
        </div>
        ${notes(p, t)}
      </div>`,
    },
    {
      name: 'Карточки выбора',
      idea: 'Каждый вариант ответа отдельной плиткой, под названием написано, что он меняет: ставку налога или размер льготы.',
      style: 'Открыт сразу · одно касание',
      best: 'Видны все варианты сразу и последствие каждого.',
      risk: 'Самый высокий блок: на телефоне занимает больше экрана, чем остальные.',
      render: (p, t) => {
        const tile = (key, val, title) =>
          `<button type="button" class="tile" data-set="${key}:${val}" aria-pressed="false"><span class="tile__t">${title}</span>` +
          `<span class="tile__s" data-dyn="fxShort" data-arg="${key}:${val}"></span><span class="tile__chk" aria-hidden="true">${p.icon.check}</span></button>`;
        return `
      <div class="sp sp2">
        ${head(t)}
        <div class="sp__grp"><span class="sp__lab">${t('pension')}</span>
          <div class="tiles tiles--3" role="group" aria-label="${t('pension')}">
            ${tile('pension', 'none', t('pension_none'))}${tile('pension', 'old_age', t('pension_old'))}${tile('pension', 'service', t('pension_service'))}
          </div>
        </div>
        <div class="sp__grp"><span class="sp__lab">${t('disability')}</span>
          <div class="tiles tiles--4" role="group" aria-label="${t('disability')}">
            ${tile('disability', 'none', t('none'))}${['1', '2', '3'].map((g, i) => tile('disability', g, t('dis_grp')[i])).join('')}
          </div>
        </div>
        <div class="sp__grp"><span class="sp__lab">${t('status')}</span>
          <button type="button" class="tile tile--wide" role="checkbox" data-toggle="repressed" aria-checked="false"><span class="tile__t">${t('repressed')}</span>
            <span class="tile__s" data-dyn="fxShort" data-arg="repressed:true"></span><span class="tile__chk" aria-hidden="true">${p.icon.check}</span></button>
        </div>
        ${notes(p, t)}
      </div>`;
      },
    },
    {
      name: 'Чипы',
      idea: 'Шесть чипов в трёх подписанных строках. Нажатие включает условие, повторное нажатие снимает его.',
      style: 'Открыт сразу · одно касание',
      best: 'Самый быстрый и компактный из открытых вариантов.',
      risk: 'Для пояснений места нет: что меняет условие, видно только в результате.',
      render: (p, t) => {
        const chip = (attr, text) => `<button type="button" class="pchip" ${attr}>${p.icon.check}<span>${text}</span></button>`;
        return `
      <div class="sp sp3">
        ${head(t)}
        <div class="sp__grp"><span class="sp__lab">${t('pension')}</span>
          <div class="pchips" role="group" aria-label="${t('pension')}">
            ${chip('data-pick="pension:old_age" aria-pressed="false"', t('pension_old'))}
            ${chip('data-pick="pension:service" aria-pressed="false"', t('pension_service'))}
          </div>
        </div>
        <div class="sp__grp"><span class="sp__lab">${t('disability')}</span>
          <div class="pchips" role="group" aria-label="${t('disability')}">
            ${['1', '2', '3'].map((g, i) => chip(`data-pick="disability:${g}" aria-pressed="false"`, t('grp')[i])).join('')}
          </div>
        </div>
        <div class="sp__grp"><span class="sp__lab">${t('status')}</span>
          <div class="pchips">
            ${chip('role="checkbox" data-toggle="repressed" aria-checked="false"', t('repressed'))}
          </div>
        </div>
        ${notes(p, t)}
      </div>`;
      },
    },
    {
      name: 'Выпадающие списки',
      idea: 'Два поля-списка с подписью внутри, как у поля суммы, и флажок статуса.',
      style: 'Открыт сразу · два касания',
      best: 'Компактно и привычно по банковским формам. На телефоне открывается системный список.',
      risk: 'Варианты скрыты до нажатия.',
      render: (p, t) => `
      <div class="sp sp4">
        ${head(t)}
        <div class="sp4__grid">
          <label class="sel"><span class="sel__lab">${t('pension')}</span>
            <select data-select="pension"><option value="none">${t('pension_none')}</option><option value="old_age">${t('pension_old_full')}</option><option value="service">${t('pension_service_full')}</option></select>${p.icon.chevron}
          </label>
          <label class="sel"><span class="sel__lab">${t('disability')}</span>
            <select data-select="disability"><option value="none">${t('dis_none')}</option>${['1', '2', '3'].map((g, i) => `<option value="${g}">${t('dis_grp')[i]}</option>`).join('')}</select>${p.icon.chevron}
          </label>
        </div>
        <button type="button" class="chk" role="checkbox" data-toggle="repressed" aria-checked="false">
          <span class="box" aria-hidden="true">${p.icon.check}</span>
          <span class="opt__text"><span class="opt__label">${t('repressed')}</span><span class="opt__hint" data-dyn="fxText" data-arg="repressed:true"></span></span>
        </button>
        ${notes(p, t)}
      </div>`,
    },
    {
      name: 'Вопросы',
      idea: 'Три вопроса простыми словами с ответами «Нет» и «Да». Уточнение о типе пенсии появляется после «Да».',
      style: 'Открыт сразу · одно касание',
      best: 'Понятно человеку, который не знает терминов.',
      risk: 'Формулировки длинные, на телефоне блок высокий.',
      render: (p, t) => {
        const yn = (label, noAttr, yesAttr) =>
          `<div class="seg seg--fill" role="group" aria-label="${label}">` +
          `<button type="button" class="seg__btn" ${noAttr} aria-pressed="false"><span class="seg__txt">${t('no')}</span></button>` +
          `<button type="button" class="seg__btn" ${yesAttr} aria-pressed="false"><span class="seg__txt">${t('yes')}</span></button></div>`;
        return `
      <div class="sp sp5">
        ${head(t)}
        <div class="qa">
          <div class="qa__i"><span class="qa__q">${t('q_pension')}</span>${yn(t('q_pension'), 'data-set="pension:none"', 'data-on="pension:old_age"')}
            <div class="qa__more" data-show="pension:!none"><span class="qa__q2">${t('q_pension_type')}</span>${pensionSeg(t)}</div>
          </div>
          <div class="qa__i"><span class="qa__q">${t('q_dis')}</span>${seg(t('q_dis'), 'disability', [['none', t('no')], ['1', '1'], ['2', '2'], ['3', '3']], 'seg--fill')}</div>
          <div class="qa__i"><span class="qa__q">${t('q_rep')}</span>${yn(t('q_rep'), 'data-set="repressed:false"', 'data-set="repressed:true"')}</div>
        </div>
        ${notes(p, t)}
      </div>`;
      },
    },
    {
      name: 'Одна строка и окно',
      idea: 'В форме одна строка с перечнем выбранного. Выбор открывается в окне: на телефоне оно выезжает снизу, на компьютере встаёт по центру.',
      style: 'Одна строка · три касания',
      best: 'Занимает меньше всего места в форме.',
      risk: 'Лишний шаг, и окно на время выбора закрывает результат.',
      render: (p, t) => `
      <div class="sp sp6">
        <div class="sp6__row">
          <div class="opt__text"><span class="sp__title">${t('advanced')}${badge}</span><span class="opt__hint" data-dyn="spSummary"></span></div>
          <button type="button" class="btn sp6__btn" data-open="sp">${t('change')}</button>
        </div>
        ${notes(p, t)}
        <dialog class="sheet" data-sheet="sp" aria-labelledby="sheet-title">
          <div class="sheet__box">
            <div class="sheet__head"><h3 class="sheet__title" id="sheet-title">${t('advanced')}</h3><button type="button" class="sheet__x" data-close aria-label="${t('done')}">${p.icon.x}</button></div>
            <div class="sp__grp"><span class="sp__lab">${t('pension')}</span>${pensionRadios(t)}</div>
            <div class="sp__grp"><span class="sp__lab">${t('disability')}</span>${disabilityRadios(t)}</div>
            <div class="sp__grp"><span class="sp__lab">${t('status')}</span>${statusCheck(p, t)}</div>
            <div class="sheet__foot"><button type="button" class="btn" data-reset="sp">${t('reset')}</button><button type="button" class="btn sheet__done" data-close>${t('done')}</button></div>
          </div>
        </dialog>
      </div>`,
    },
    {
      name: 'Вкладки',
      idea: 'Три вкладки, у заполненных стоит точка. Внутри вкладки список вариантов с пояснением.',
      style: 'Открыт сразу · два касания',
      best: 'Высота блока почти не меняется, пояснения помещаются целиком.',
      risk: 'Что выбрано на соседних вкладках, видно только по точке.',
      render: (p, t) => {
        const tab = (key, label, show) =>
          `<button type="button" class="sp7__tab" data-set="spTab:${key}" aria-pressed="false">${label}<i class="sp__dot" data-show="${show}"></i></button>`;
        return `
      <div class="sp sp7">
        ${head(t)}
        <div class="sp7__tabs" role="group" aria-label="${t('advanced')}">
          ${tab('pension', t('pension'), 'pension:!none')}${tab('disability', t('disability'), 'disability:!none')}${tab('status', t('status'), 'repressed:true')}
        </div>
        <div data-show="spTab:pension">${pensionRadios(t)}</div>
        <div data-show="spTab:disability">${disabilityRadios(t)}</div>
        <div data-show="spTab:status">${statusCheck(p, t)}</div>
        ${notes(p, t)}
      </div>`;
      },
    },
    {
      name: 'Аккордеон',
      idea: 'Три сворачиваемые строки, справа текущее значение. Раскрыта всегда только одна.',
      style: 'Три строки · два касания',
      best: 'Значения видны в свёрнутом виде, пояснения появляются по запросу.',
      risk: 'Чтобы увидеть варианты, строку нужно раскрыть.',
      render: (p, t) => {
        const item = (icon, title, key, dyn, body) =>
          `<details class="acc__i" name="sp8"><summary class="acc__sum"><span class="sp__ico">${icon}</span><span class="acc__t">${title}</span>` +
          `<span class="acc__v" data-show="${key}:none">${t('no')}</span><span class="acc__v acc__v--on" data-show="${key}:!none" data-dyn="${dyn}"></span>${p.icon.chevron}</summary>` +
          `<div class="acc__body">${body}</div></details>`;
        return `
      <div class="sp sp8">
        ${head(t)}
        <div class="acc">
          ${item(p.icon.pension, t('pension'), 'pension', 'pensionValue', pensionRadios(t))}
          ${item(p.icon.disability, t('disability'), 'disability', 'disabilityValue', disabilityRadios(t))}
          <details class="acc__i" name="sp8"><summary class="acc__sum"><span class="sp__ico">${p.icon.shield}</span><span class="acc__t">${t('status')}</span>
            <span class="acc__v" data-show="repressed:false">${t('no')}</span><span class="acc__v acc__v--on" data-show="repressed:true">${t('yes')}</span>${p.icon.chevron}</summary>
            <div class="acc__body">${statusCheck(p, t)}</div></details>
        </div>
        ${notes(p, t)}
      </div>`;
      },
    },
    {
      name: 'Добавляемые условия',
      idea: 'Пока ничего не выбрано, видны только кнопки с плюсом. Добавленное условие становится карточкой с выбором и крестиком.',
      style: 'Одна строка кнопок · одно касание',
      best: 'Пустой блок почти не занимает места, а добавленное условие хорошо заметно.',
      risk: 'Приём менее привычен для формы расчёта, чем переключатель.',
      render: (p, t) => {
        const rm = (set, label) =>
          `<button type="button" class="sp9__rm" data-set="${set}" aria-label="${t('remove')}: ${label}" title="${t('remove')}">${p.icon.x}</button>`;
        return `
      <div class="sp sp9">
        ${head(t)}
        <div class="sp9__list">
          <div class="sp9__i" data-show="pension:!none">
            <div class="sp9__top"><span class="opt__label">${t('pension')}</span>${rm('pension:none', t('pension'))}</div>
            ${pensionSeg(t)}<span class="opt__hint" data-dyn="fxNow" data-arg="pension"></span>
          </div>
          <div class="sp9__i" data-show="disability:!none">
            <div class="sp9__top"><span class="opt__label">${t('disability')}</span>${rm('disability:none', t('disability'))}</div>
            ${disabilitySeg(t)}<span class="opt__hint" data-dyn="fxNow" data-arg="disability"></span>
          </div>
          <div class="sp9__i" data-show="repressed:true">
            <div class="sp9__top"><span class="opt__label">${t('repressed')}</span>${rm('repressed:false', t('rep_short'))}</div>
            <span class="opt__hint" data-dyn="fxText" data-arg="repressed:true"></span>
          </div>
        </div>
        <div class="sp9__add">
          <button type="button" class="sp9__plus" data-set="pension:old_age" data-show="pension:none">${p.icon.plus}${t('pension')}</button>
          <button type="button" class="sp9__plus" data-set="disability:3" data-show="disability:none">${p.icon.plus}${t('disability')}</button>
          <button type="button" class="sp9__plus" data-set="repressed:true" data-show="repressed:false">${p.icon.plus}${t('rep_short')}</button>
        </div>
        ${notes(p, t)}
      </div>`;
      },
    },
    {
      name: 'Список с эффектом в евро',
      idea: 'Список условий, справа у каждого написано, на сколько оно меняет результат при введённой зарплате.',
      style: 'Открыт сразу · одно касание',
      best: 'Сразу видно, что даёт каждое условие в деньгах.',
      risk: 'Цифры зависят от остальных полей и бывают отрицательными: необлагаемый минимум пенсионера меньше обычного.',
      render: (p, t) => {
        const row = (attr, title, arg) =>
          `<button type="button" class="fx__row" ${attr}><span class="rl__mark" aria-hidden="true"></span><span class="fx__t">${title}</span>` +
          `<span class="fx__d" data-dyn="fxNet" data-arg="${arg}"></span></button>`;
        const pick = (key, val, title) => row(`data-pick="${key}:${val}" aria-pressed="false"`, title, `${key}:${val}`);
        return `
      <div class="sp sp10">
        ${head(t, '<span class="sp10__col" data-dyn="fxHead"></span>')}
        <div class="fx">
          <div class="fx__grp">${t('pension')}</div>
          ${pick('pension', 'old_age', t('pension_old'))}${pick('pension', 'service', t('pension_service'))}
          <div class="fx__grp">${t('disability')}</div>
          ${['1', '2', '3'].map((g, i) => pick('disability', g, t('dis_grp')[i])).join('')}
          <div class="fx__grp">${t('status')}</div>
          <button type="button" class="fx__row" role="checkbox" data-toggle="repressed" aria-checked="false"><span class="box" aria-hidden="true">${p.icon.check}</span><span class="fx__t">${t('repressed')}</span><span class="fx__d" data-dyn="fxNet" data-arg="repressed:true"></span></button>
        </div>
        ${notes(p, t)}
      </div>`;
      },
    },
  ];

  P.variants = SPECIAL.map((s, i) => ({
    id: 'v' + String(i + 1).padStart(2, '0'),
    name: s.name,
    idea: s.idea,
    style: s.style,
    best: s.best,
    risk: s.risk,
    render: (p, t) => base(p, t, s.render(p, t)),
  }));
})((window.Proto = window.Proto || {}));
