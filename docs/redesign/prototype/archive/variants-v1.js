// The twelve design variants. Each one pairs a layout idea with a visual direction
// produced by the ui-ux-pro-max skill (style, palette, type), adjusted where a font
// lacks Latvian diacritics or Cyrillic. `render` returns the variant's markup built
// from the shared parts; its look lives in css/variants-*.css under the same class.
(function (P) {
  const h = (text) => `<h2 class="h">${text}</h2>`;

  P.variants = [
    {
      id: 'v01',
      name: 'Швейцарская сетка',
      idea: 'Форма слева, ответ закреплён справа. Самая привычная схема, доведённая до порядка.',
      style: 'Minimalism & Swiss Style',
      fonts: 'Inter',
      palette: ['#1E3A5F', '#2563EB', '#059669', '#F8FAFC'],
      best: 'Предсказуемо, легко внедрить поверх текущего кода.',
      risk: 'Выглядит аккуратно, но без характера.',
      render: (p, t) => `
<div class="v v01">
  ${p.head()}
  <div class="split">
    <section class="split__a card">${p.mode(true)}<div class="amount-row">${p.amount()}${p.period()}</div>${p.presets()}</section>
    <div class="split__r">
      <section class="split__main card card--result">${p.main()}${p.bar()}${p.legend()}</section>
      <section class="split__detail card">
        ${h(t('breakdown'))}${p.taxRows()}
        ${h(t('reliefs'))}${p.reliefRows()}
        ${h(t('employer'))}${p.employerRows()}
        ${p.warn()}${p.share()}
      </section>
    </div>
    <section class="split__b card">${p.yearOpt()}${p.deps()}${p.book()}${p.advanced()}</section>
  </div>
  <footer class="vfoot">${p.source()}</footer>
  ${p.mini()}
</div>`,
    },
    {
      id: 'v02',
      name: 'Ответ одной фразой',
      idea: 'Расчёт читается как предложение: «Из 1 500 € брутто вы получите на руки…». Сумма вписана прямо в текст.',
      style: 'Trust & Authority, банковская палитра',
      fonts: 'IBM Plex Sans',
      palette: ['#0F172A', '#1E3A8A', '#A16207', '#F8FAFC'],
      best: 'Понятно без единого термина. Хорошо для тех, кто пришёл один раз.',
      risk: 'Длинные суммы и латышские фразы требуют аккуратных переносов.',
      render: (p, t) => `
<div class="v v02">
  <section class="v02__hero">
    <div class="v02__top"><span class="v02__brand">${t('title')}</span><div class="v02__tools">${p.year()}${p.lang()}</div></div>
    ${p.mode()}
    <div class="v02__sentence"><span data-dyn="sPre"></span> ${p.amount({ bare: true })} <span data-dyn="sPost"></span></div>
    <strong class="v02__num" data-out="main" data-tween data-main-anchor></strong>
    <div class="v02__meta">${p.period()}${p.delta()}</div>
    ${p.minHint()}
  </section>
  <div class="v02__cards">
    <section class="card">${h(t('where'))}${p.bar()}${p.legend()}<p class="fact"><strong data-dyn="taxSharePct"></strong> ${t('tax_share')}</p></section>
    <section class="card">${h(t('conditions'))}${p.deps()}${p.book()}${p.advanced()}</section>
    <section class="card">${h(t('employer'))}${p.employerRows()}${h(t('reliefs'))}${p.reliefRows()}</section>
  </div>
  <div class="v02__end">${p.warn()}${p.share()}${p.source()}</div>
  ${p.mini()}
</div>`,
    },
    {
      id: 'v03',
      name: 'Бенто-сетка',
      idea: 'Плитки разного размера: сумма, ответ, разбивка, условия, работодатель. Каждая плитка отвечает на один вопрос.',
      style: 'Bento Box Grid',
      fonts: 'Manrope',
      palette: ['#0D9488', '#134E4A', '#EA580C', '#F0FDFA'],
      best: 'Современно и обозримо: весь расчёт на одном экране компьютера, на телефоне плитки идут по порядку важности.',
      risk: 'На средней ширине (планшет) сетку нужно настраивать отдельно.',
      render: (p, t) => `
<div class="v v03">
  ${p.head()}
  <div class="bento">
    <section class="tile tile--amount">${p.mode(true)}${p.amount()}<div class="tile__line">${p.period()}</div>${p.presets()}</section>
    <section class="tile tile--result">${p.main()}${p.share()}</section>
    <section class="tile tile--deps">${p.deps()}</section>
    <section class="tile tile--book">${p.book()}</section>
    <section class="tile tile--where">${h(t('where'))}${p.bar()}${p.legend()}</section>
    <section class="tile tile--year">${h(t('year'))}${p.year()}${p.envRows()}</section>
    <section class="tile tile--emp">${h(t('employer'))}${p.employerRows()}</section>
    <section class="tile tile--rows">${h(t('breakdown'))}${p.taxRows()}${h(t('reliefs'))}${p.reliefRows()}</section>
    <section class="tile tile--adv">${p.advanced(true)}${p.warn()}</section>
  </div>
  <footer class="vfoot">${p.source()}</footer>
  ${p.mini()}
</div>`,
    },
    {
      id: 'v04',
      name: 'Необрутализм',
      idea: 'Толстые рамки, жёсткие тени, крупные цветные блоки. Доли зарплаты показаны полосами с подписями.',
      style: 'Neubrutalism',
      fonts: 'Unbounded + Onest',
      palette: ['#FFDB58', '#FF6B6B', '#4ECDC4', '#111111'],
      best: 'Запоминается, выделяется среди банковских калькуляторов.',
      risk: 'Не всем по вкусу, для финансовой темы может показаться несерьёзным.',
      render: (p, t) => `
<div class="v v04">
  ${p.head()}
  <div class="split">
    <section class="split__a nb nb--yellow">${p.mode()}${p.amount()}${p.period()}${p.presets()}</section>
    <div class="split__r">
      <section class="split__main nb nb--ink">${p.main()}</section>
      <section class="split__detail nb">
        ${h(t('where'))}${p.hbars()}
        ${h(t('reliefs'))}${p.reliefRows()}
        ${h(t('employer'))}${p.employerRows()}
        ${p.warn()}${p.share()}
      </section>
    </div>
    <section class="split__b nb nb--mint">${p.yearOpt()}${p.deps()}${p.book()}${p.advanced()}</section>
  </div>
  <footer class="vfoot">${p.source()}</footer>
  ${p.mini()}
</div>`,
    },
    {
      id: 'v05',
      name: 'Тёмный терминал',
      idea: 'Тёмная тема и таблица, где месяц и год стоят рядом. Для тех, кто считает часто: бухгалтер, предприниматель.',
      style: 'Dark Mode (OLED)',
      fonts: 'Fira Code + Fira Sans',
      palette: ['#020617', '#0E1223', '#22C55E', '#94A3B8'],
      best: 'Максимум цифр без прокрутки, месяц и год видны одновременно.',
      risk: 'Обычного посетителя плотная таблица может отпугнуть.',
      render: (p, t) => {
        const tr = (label, key, cls, attrs) =>
          `<tr class="${cls || ''}" ${attrs || ''}><th scope="row">${label}</th><td data-out="${key}" data-per="m"></td><td data-out="${key}" data-per="y"></td></tr>`;
        const trd = (dyn, key, cls) =>
          `<tr class="${cls || ''}"><th scope="row" data-dyn="${dyn}"></th><td data-out="${key}" data-per="m"></td><td data-out="${key}" data-per="y"></td></tr>`;
        return `
<div class="v v05">
  <header class="v05__head"><span class="v05__brand">${t('title')}<span class="v05__cursor" aria-hidden="true"></span></span><div class="v05__tools">${p.year()}${p.lang()}</div></header>
  <div class="split">
    <section class="split__a panel">${p.mode()}${p.amount()}${p.period()}${p.presets()}</section>
    <div class="split__r">
    <section class="split__main panel v05__out">
      <table class="tbl">
        <thead><tr><th scope="col"><span class="sr">${t('result')}</span></th><th scope="col">${t('monthly')}</th><th scope="col">${t('yearly')}</th></tr></thead>
        <tbody>
          ${tr(t('gross'), 'gross')}
          ${trd('vsaoiLabel', 'vsaoiEmployee', 'is-minus')}
          ${trd('iinLabel', 'iin', 'is-minus')}
          ${tr(t('net'), 'net', 'is-net', 'data-main-anchor')}
          ${tr(t('relief_min'), 'nonTaxableMinApplied', 'is-dim')}
          ${tr(t('relief_dep'), 'reliefDependents', 'is-dim', 'data-if="relDep"')}
          ${tr(t('relief_dis'), 'reliefDisability', 'is-dim', 'data-if="relDis"')}
          ${tr(t('relief_rep'), 'reliefRepressed', 'is-dim', 'data-if="relRep"')}
          ${tr(t('tax_base'), 'taxBase', 'is-dim')}
          ${trd('employerVsaoiLabel', 'employerVsaoi', 'is-emp')}
          ${tr(t('risk'), 'riskDuty', 'is-emp')}
          ${tr(t('total_cost'), 'totalEmployerCost', 'is-total')}
        </tbody>
      </table>
    </section>
    <section class="split__detail panel">
      ${h(t('where'))}${p.bar()}${p.legend()}
      <div class="v05__end">${p.delta()}${p.share()}</div>
      ${p.warn()}
    </section>
    </div>
    <section class="split__b panel">${p.deps()}${p.book()}${p.advancedOpen()}</section>
  </div>
  <footer class="vfoot">${p.source()}</footer>
  ${p.mini()}
</div>`;
      },
    },
    {
      id: 'v06',
      name: 'Стекло и ползунок',
      idea: 'Полупрозрачные панели на цветном фоне. Сумму можно тянуть ползунком и сразу видеть точку на кривой «брутто → нетто».',
      style: 'Glassmorphism',
      fonts: 'Montserrat + Open Sans',
      palette: ['#2563EB', '#38BDF8', '#EA580C', '#F8FAFC'],
      best: 'Хорошо отвечает на вопрос «а если прибавят 200 €?». Выглядит свежо.',
      risk: 'Размытие фона нагружает слабые телефоны, контраст нужно держать под контролем.',
      render: (p, t) => `
<div class="v v06">
  <div class="v06__aurora" aria-hidden="true"></div>
  ${p.head()}
  <div class="v06__grid">
    <section class="glass v06__calc">
      ${p.mode()}
      ${p.main()}
      ${p.amount()}${p.slider()}
      <div class="v06__line">${p.period()}${p.year()}</div>
    </section>
    <section class="glass v06__viz">
      ${h(t('where'))}
      <div class="v06__donut">${p.donut()}<p class="v06__share"><strong data-dyn="taxSharePct"></strong><span>${t('tax_share')}</span></p></div>
      ${p.legend()}
    </section>
    <section class="glass v06__curve">
      ${h(t('curve'))}
      <svg class="curve" data-curve viewBox="0 0 320 130" role="img" aria-label="${t('curve')}">
        <path class="curve__ref" d="M8 122 L312 8"/>
        <path class="curve__area" data-curve-area d=""/>
        <path class="curve__line" data-curve-line d=""/>
        <line class="curve__drop" data-curve-drop x1="0" y1="0" x2="0" y2="122"/>
        <circle class="curve__dot" data-curve-dot r="5" cx="0" cy="0"/>
      </svg>
      <div class="curve__axis"><span>0 €</span><span data-dyn="curveMax"></span></div>
    </section>
    <section class="glass v06__opts">${p.deps()}${p.book()}${p.advanced()}</section>
    <section class="glass v06__emp">${h(t('employer'))}${p.employerRows()}${p.warn()}${p.share()}</section>
  </div>
  <footer class="vfoot">${p.source()}</footer>
  ${p.mini()}
</div>`,
    },
    {
      id: 'v07',
      name: 'Журнальная вёрстка',
      idea: 'Крупная цифра как заголовок статьи, расчёт идёт пронумерованными шагами сверху вниз, условия вынесены в колонку.',
      style: 'Swiss Modernism 2.0, редакционная палитра',
      fonts: 'Playfair Display + Source Serif 4',
      palette: ['#18181B', '#3F3F46', '#BE185D', '#FAFAFA'],
      best: 'Объясняет, откуда берётся каждая цифра. Подходит для SEO-страницы с текстом.',
      risk: 'Много вертикали: на телефоне длинная прокрутка.',
      render: (p, t) => `
<div class="v v07">
  <header class="v07__mast"><span class="v07__kicker">${t('title')} · <span data-dyn="yearText"></span></span>${p.lang()}</header>
  <div class="v07__lead">
    <p class="v07__over" data-dyn="mainLabel"></p>
    <strong class="v07__num" data-out="main" data-tween data-main-anchor></strong>
    <p class="v07__deck" data-dyn="deck"></p>
  </div>
  <div class="v07__cols">
    <aside class="v07__side">
      ${h(t('conditions'))}
      ${p.mode()}${p.amount()}${p.period()}${p.yearOpt()}${p.deps()}${p.book()}${p.advanced()}
    </aside>
    <article class="v07__body">
      ${h(t('breakdown'))}
      <ol class="v07__steps">
        <li>${p.row(t('gross_label'), 'gross')}</li>
        <li>${p.dynRow('vsaoiLabel', 'vsaoiEmployee', 'row--minus')}</li>
        <li><span class="v07__sub">${t('reliefs')}</span>${p.reliefRows()}${p.row(t('tax_base'), 'taxBase')}</li>
        <li>${p.dynRow('iinLabel', 'iin', 'row--minus')}</li>
        <li>${p.row(t('net_label'), 'net', 'row--total')}</li>
      </ol>
      <blockquote class="v07__quote"><strong data-dyn="taxSharePct"></strong> ${t('tax_share')}</blockquote>
      ${p.bar()}${p.legend()}
      ${h(t('employer'))}${p.employerRows()}
      ${p.warn()}${p.share()}${p.source()}
    </article>
  </div>
  ${p.mini()}
</div>`,
    },
    {
      id: 'v08',
      name: 'Мягкие шаги',
      idea: 'Три пронумерованные карточки-вопроса и карточка с ответом. Крупные округлые элементы, дружелюбный тон.',
      style: 'Soft UI Evolution',
      fonts: 'Nunito + Nunito Sans',
      palette: ['#0EA5E9', '#0C4A6E', '#FBBF24', '#F0F9FF'],
      best: 'Ведёт за руку тех, кто не знает слов «брутто» и «налоговая книжка».',
      risk: 'Опытным пользователям шаги и подсказки лишние.',
      render: (p, t) => `
<div class="v v08">
  ${p.head()}
  <div class="split">
    <section class="split__a soft"><h2 class="q"><span class="q__n">1</span>${t('q1')}</h2>${p.mode(true)}${p.amount()}${p.slider()}${p.period()}${p.presets()}</section>
    <div class="split__r">
      <section class="split__main soft soft--answer"><h2 class="q q--answer">${t('answer')}</h2>${p.main()}${p.bar()}${p.legend()}</section>
      <section class="split__detail soft">
        <details class="more"><summary class="more__sum">${t('details')}${p.icon.chevron}</summary>
          ${h(t('breakdown'))}${p.taxRows()}${h(t('reliefs'))}${p.reliefRows()}${h(t('employer'))}${p.employerRows()}
        </details>
        ${p.warn()}${p.share()}
      </section>
    </div>
    <div class="split__b v08__steps">
      <section class="soft"><h2 class="q"><span class="q__n">2</span>${t('q2')}</h2>${p.yearOpt()}${p.deps()}${p.book()}</section>
      <section class="soft"><h2 class="q"><span class="q__n">3</span>${t('q3')}</h2>${p.advancedOpen()}</section>
    </div>
  </div>
  <footer class="vfoot">${p.source()}</footer>
  ${p.mini()}
</div>`,
    },
    {
      id: 'v09',
      name: 'Доступный сервис',
      idea: 'Одна колонка, крупный текст, высокий контраст, ничего не спрятано. По образцу государственных сервисов.',
      style: 'Minimalism & Swiss Style, доступная палитра',
      fonts: 'Noto Sans',
      palette: ['#0F172A', '#334155', '#0369A1', '#F8FAFC'],
      best: 'Читается с экрана любого размера, с клавиатуры и скринридера. Максимальное доверие.',
      risk: 'Выглядит сухо, длинная страница.',
      render: (p, t) => `
<div class="v v09">
  <header class="v09__band"><span class="v09__brand">${t('title')}</span>${p.lang()}</header>
  <main class="v09__main">
    <h1 class="v09__title">${t('title')}</h1>
    <p class="v09__lede">${t('subtitle')}. <span data-dyn="source"></span>.</p>
    <div class="v09__block">${p.yearOpt()}<div class="opt opt--stack"><span class="opt__label">${t('mode')}</span>${p.mode(true)}</div>${p.amount()}<div class="opt opt--stack"><span class="opt__label">${t('period')}</span>${p.period()}</div></div>
    <section class="v09__panel" aria-live="polite">${p.main()}</section>
    ${h(t('conditions'))}
    <div class="v09__block">${p.deps()}${p.book()}${p.advancedOpen()}</div>
    ${h(t('breakdown'))}
    <div class="rows rows--table">
      ${p.row(t('gross_label'), 'gross')}
      ${p.dynRow('vsaoiLabel', 'vsaoiEmployee', 'row--minus')}
      ${p.dynRow('iinLabel', 'iin', 'row--minus')}
      ${p.row(t('net_label'), 'net', 'row--total')}
    </div>
    ${p.hbars()}
    ${h(t('reliefs'))}${p.reliefRows()}
    ${h(t('employer'))}${p.employerRows()}
    ${p.warn()}${p.share()}
  </main>
  ${p.mini()}
</div>`,
    },
    {
      id: 'v10',
      name: 'Сравнение по годам',
      idea: 'Главный экран: таблица 2025, 2026 и 2027 рядом. Видно, что изменилось с 1 января, без переключений.',
      style: 'Data-Dense Dashboard',
      fonts: 'Inter Tight + JetBrains Mono',
      palette: ['#1E40AF', '#3B82F6', '#D97706', '#F8FAFC'],
      best: 'Закрывает сезонный вопрос «сколько я буду получать в новом году», которого нет у конкурентов.',
      risk: 'Три колонки цифр на узком телефоне плотные: подписи строк переносятся, шрифт мельче, чем в остальных вариантах.',
      render: (p, t) => {
        const ys = P.tax.YEARS;
        const cells = (key) => ys.map((y) => `<td data-year="${y}" data-fmt="plain" data-out="${key}"></td>`).join('');
        const dyns = (key) => ys.map((y) => `<td data-year="${y}" data-dyn="${key}"></td>`).join('');
        const tr = (label, key, cls) => `<tr class="${cls || ''}"><th scope="row">${label}</th>${cells(key)}</tr>`;
        return `
<div class="v v10">
  <header class="v10__bar"><strong class="v10__brand">${t('title')}</strong><div class="v10__tools">${p.mode()}${p.period()}${p.lang()}</div></header>
  <div class="v10__grid">
    <section class="box v10__ina">${p.amount()}${p.presets()}</section>
    <section class="box v10__inb">${p.deps()}${p.book()}${p.advanced()}</section>
    <section class="box v10__cmp">
      <div class="cmp__head">${h(t('compare'))}<span class="cmp__unit">EUR</span></div>
      <div class="scroll-x">
      <table class="cmp">
        <thead><tr><th scope="col"><span class="sr">${t('result')}</span></th>${ys
          .map((y) => `<th scope="col" data-year="${y}"><button type="button" class="cmp__year" data-set="year:${y}" aria-pressed="false">${y}</button></th>`)
          .join('')}</tr></thead>
        <tbody>
          ${tr(t('gross'), 'gross')}
          ${tr(t('vsaoi_short'), 'vsaoiEmployee', 'is-minus')}
          ${tr(t('iin_short'), 'iin', 'is-minus')}
          <tr class="is-net" data-main-anchor><th scope="row">${t('net')}</th>${cells('net')}</tr>
          <tr class="is-delta"><th scope="row">${t('delta_row')}</th>${dyns('deltaCell')}</tr>
          ${tr(t('total_cost'), 'totalEmployerCost')}
          <tr class="is-dim"><th scope="row">${t('non_taxable')}</th>${dyns('envNonTax')}</tr>
          <tr class="is-dim"><th scope="row">${t('min_wage')}</th>${dyns('envMin')}</tr>
        </tbody>
      </table>
      </div>
    </section>
    <section class="box v10__sel">
      <div class="main"><span class="main__label" data-dyn="mainLabel"></span><strong class="main__val" data-out="main" data-tween></strong>${p.delta()}</div>
      ${p.bar()}${p.legend()}
      ${h(t('reliefs'))}${p.reliefRows()}
      ${p.warn()}${p.share()}
    </section>
  </div>
  <footer class="vfoot">${p.source()}</footer>
  ${p.mini()}
</div>`;
      },
    },
    {
      id: 'v11',
      name: 'Расчётный листок',
      idea: 'Результат оформлен как бумажный расчётный листок: начислено, удержано, к выплате. Знакомая форма документа.',
      style: 'E-Ink / Paper',
      fonts: 'IBM Plex Mono + IBM Plex Sans',
      palette: ['#1A1A1A', '#FDFBF7', '#E9E4D8', '#B91C1C'],
      best: 'Каждая строка на своём месте, как в бухгалтерской распечатке. Легко сверить с реальным листком.',
      risk: 'Моноширинный шрифт занимает много места, длинные подписи переносятся.',
      render: (p, t) => `
<div class="v v11">
  ${p.head()}
  <div class="split">
    <section class="split__a form11">${p.mode(true)}${p.amount()}${p.period()}${p.presets()}</section>
    <div class="split__r">
      <section class="split__main slip">
        <header class="slip__head"><strong>${t('slip')}</strong><span data-dyn="slipMeta"></span></header>
        <h3 class="slip__h">${t('accrued')}</h3>
        <div class="rows">${p.row(t('gross_label'), 'gross')}</div>
        <h3 class="slip__h">${t('withheld')}</h3>
        ${p.taxRows()}
        <h3 class="slip__h">${t('reliefs')}</h3>
        ${p.reliefRows()}
        <div class="slip__total" data-main-anchor><span>${t('payout')}</span><strong data-out="net" data-tween></strong></div>
        <h3 class="slip__h">${t('employer')}</h3>
        <div class="rows">${p.dynRow('employerVsaoiLabel', 'employerVsaoi')}${p.row(t('risk'), 'riskDuty')}${p.row(t('total_cost'), 'totalEmployerCost', 'row--total')}</div>
        <div class="slip__code" aria-hidden="true"></div>
        ${p.source()}
      </section>
      <div class="split__detail v11__after">${p.delta()}${p.warn()}${p.share()}</div>
    </div>
    <section class="split__b form11">${p.yearOpt()}${p.deps()}${p.book()}${p.advanced()}</section>
  </div>
  ${p.mini()}
</div>`,
    },
    {
      id: 'v12',
      name: 'Как банковское приложение',
      idea: 'Цветная карточка с ответом, крупное поле суммы и вкладки «Расчёт / Разбивка / Работодатель». На компьютере вкладки раскрываются в три колонки.',
      style: 'Vibrant & Block-based, палитра rose + blue',
      fonts: 'Geologica',
      palette: ['#E11D48', '#881337', '#2563EB', '#FFF1F2'],
      best: 'На телефоне ощущается как приложение: всё под большим пальцем, короткий экран.',
      risk: 'Часть цифр спрятана за вкладками на телефоне.',
      render: (p, t) => `
<div class="v v12">
  <header class="v12__top"><h1 class="v12__title">${t('title')}</h1>${p.lang()}</header>
  <div class="v12__head">
    <section class="v12__hero">${p.mode()}${p.main()}</section>
    <section class="v12__input">${p.amount()}${p.period()}${p.presets()}</section>
  </div>
  <div class="tabs" role="tablist" aria-label="${t('result')}">
    <button type="button" class="tab" role="tab" data-tab="calc" aria-selected="true">${t('tab_calc')}</button>
    <button type="button" class="tab" role="tab" data-tab="split" aria-selected="false">${t('tab_split')}</button>
    <button type="button" class="tab" role="tab" data-tab="emp" aria-selected="false">${t('tab_emp')}</button>
  </div>
  <div class="v12__panels">
    <section class="sheet" data-panel="calc"><h2 class="h h--pane">${t('conditions')}</h2>${p.yearOpt()}${p.deps()}${p.book()}${p.advanced()}</section>
    <section class="sheet is-off" data-panel="split"><h2 class="h h--pane">${t('where')}</h2>${p.bar()}${p.legend()}${p.taxRows()}${h(t('reliefs'))}${p.reliefRows()}</section>
    <section class="sheet is-off" data-panel="emp"><h2 class="h h--pane">${t('employer')}</h2>${p.employerRows()}${p.warn()}${p.share()}</section>
  </div>
  <footer class="vfoot">${p.source()}</footer>
  ${p.mini()}
</div>`,
    },
  ];
})((window.Proto = window.Proto || {}));
