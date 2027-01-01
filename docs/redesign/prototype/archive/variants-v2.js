// Three classic variants in white, grey and one blue accent. They keep the layout of the
// current app (form on the left, result on the right) and differ in how the fields and the
// result are drawn. The first twelve, more expressive variants are kept in archive/.
// `render` returns the variant's markup built from the shared parts; the look lives in
// css/variants.css under the same class.
(function (P) {
  const h = (text) => `<h2 class="h">${text}</h2>`;
  const PALETTE = ['#2563EB', '#111827', '#F3F4F6', '#FFFFFF'];

  // The amount label with the period switch on the same line, as in the current app.
  const amountTop = (p) =>
    `<div class="cl__amt-top"><label class="field__label" for="amount" data-dyn="amountLabel"></label>${p.period()}</div>`;

  // Minimum wage and non-taxable minimum of the selected year.
  const env = (p) => `<div class="cl__env"><h3 class="cl__env-title" data-dyn="envTitle"></h3>${p.envRows()}</div>`;

  // The calculation written out as numbered steps.
  const steps = (p, t) =>
    '<ol class="steps">' +
    `<li class="steps__i">${p.row(t('gross_label'), 'gross')}</li>` +
    `<li class="steps__i">${p.dynRow('vsaoiLabel', 'vsaoiEmployee', 'row--minus')}</li>` +
    `<li class="steps__i"><span class="steps__sub">${t('reliefs')}</span>${p.reliefRows()}</li>` +
    `<li class="steps__i">${p.row(t('tax_base'), 'taxBase')}</li>` +
    `<li class="steps__i">${p.dynRow('iinLabel', 'iin', 'row--minus')}</li>` +
    `<li class="steps__i steps__i--total">${p.row(t('net_label'), 'net')}</li>` +
    '</ol>';

  P.variants = [
    {
      id: 'v01',
      name: 'Текущая раскладка, точечно',
      idea: 'Тот же экран, что сейчас: форма слева, результат справа, всё в одном блоке. Убраны градиент в заголовке и тёмная карточка, добавлены полоса долей, сравнение с прошлым годом и кнопка ссылки.',
      style: 'Ближе всего к текущей версии',
      fonts: 'Inter',
      palette: PALETTE,
      best: 'Привычно для тех, кто уже пользуется калькулятором, и проще всего внедрить.',
      risk: 'Самое осторожное изменение: от текущей версии отличается меньше остальных.',
      render: (p, t) => `
<div class="v cl c1">
  <div class="c1__top">${p.lang()}</div>
  <header class="c1__head"><h1 class="c1__title">${t('title')}</h1><p class="c1__sub">${t('subtitle')}</p></header>
  <div class="c1__box split">
    <section class="split__a c1__pane">
      ${p.mode(true)}
      <div class="cl__amt">${amountTop(p)}${p.amount({ bare: true })}${p.minHint()}</div>
      ${p.presets()}
    </section>
    <div class="split__r c1__side">
      <section class="split__main cl__result">${p.main()}${p.bar()}${p.legend()}</section>
      <section class="split__detail cl__result cl__table">
        ${p.taxRows()}
        <div class="cl__reliefs">${h(t('reliefs'))}${p.reliefRows()}</div>
        ${h(t('employer'))}${p.employerRows()}
        ${p.warn()}${p.share()}
      </section>
    </div>
    <section class="split__b c1__pane">
      <div class="cl__line"><span class="opt__label">${t('year')}</span>${p.year()}</div>
      <div class="c1__tiles"><div class="cl__tile">${p.deps()}</div><div class="cl__tile">${p.book()}</div></div>
      <div class="cl__tile cl__tile--adv">${p.advanced()}</div>
      ${env(p)}
    </section>
  </div>
  <footer class="vfoot">${p.source()}</footer>
  ${p.mini()}
</div>`,
    },
    {
      id: 'v02',
      name: 'Банковская форма',
      idea: 'Серый блок с белыми полями, подпись внутри поля суммы, белая карточка результата справа. Под калькулятором ход расчёта по шагам, как на страницах банковских калькуляторов.',
      style: 'По мотивам Т-Банка и Альфа-Банка',
      fonts: 'Inter',
      palette: PALETTE,
      best: 'Расчёт объяснён по шагам на той же странице, карточка результата короткая.',
      risk: 'Страница длиннее: ход расчёта и расходы работодателя вынесены под калькулятор.',
      render: (p, t) => `
<div class="v cl c2">
  <header class="c2__head"><div><h1 class="c2__title">${t('title')}</h1><p class="c2__sub">${t('subtitle')}</p></div>${p.lang()}</header>
  <div class="c2__calc split">
    <section class="split__a c2__form">
      ${p.mode()}
      ${p.amount()}
      ${p.presets()}
    </section>
    <div class="split__r">
      <section class="split__main cl__result">
        ${p.main()}${p.bar()}${p.legend()}
        <div class="rows c2__emp">${p.row(t('total_cost'), 'totalEmployerCost')}</div>
        ${p.share()}
      </section>
    </div>
    <section class="split__b c2__form">
      <div class="c2__pair">
        <div class="cl__lab"><span class="cl__lab-t">${t('period')}</span>${p.period()}</div>
        <div class="cl__lab"><span class="cl__lab-t">${t('year')}</span>${p.year()}</div>
      </div>
      <div class="cl__group">
        <div class="cl__group-row">${p.deps()}</div>
        <div class="cl__group-row">${p.book()}</div>
        <div class="cl__group-row">${p.advanced()}</div>
      </div>
    </section>
  </div>
  <section class="c2__how">
    <div class="c2__how-main">${h(t('breakdown'))}${steps(p, t)}${p.warn()}</div>
    <aside class="c2__how-side">
      <div class="cl__env">${h(t('employer'))}${p.employerRows()}</div>
      ${env(p)}
    </aside>
  </section>
  <footer class="vfoot">${p.source()}</footer>
  ${p.mini()}
</div>`,
    },
    {
      id: 'v03',
      name: 'Карточки и ползунок',
      idea: 'Белые карточки на сером фоне, поле суммы с ползунком по нижнему краю, направление расчёта вкладками, синяя карточка ответа.',
      style: 'По мотивам калькуляторов Сбера',
      fonts: 'Inter',
      palette: ['#1D4ED8', '#111827', '#F3F4F6', '#FFFFFF'],
      best: 'Сумму удобно подбирать ползунком, ответ заметнее, чем в двух других вариантах.',
      risk: 'Синяя карточка делает вариант самым ярким из трёх. Ползунок ограничен 8 000 € в месяц, большие суммы вводятся с клавиатуры.',
      render: (p, t) => `
<div class="v cl c3">
  ${p.head()}
  <div class="split">
    <section class="split__a cl__card">
      <div class="c3__tabs">${p.mode()}</div>
      <div class="c3__amount">
        <div class="sfield">${p.amount()}${p.slider()}</div>
        <div class="sfield__cap" aria-hidden="true"><span data-dyn="rangeMin"></span><span data-dyn="rangeMax"></span></div>
      </div>
      ${p.presets()}
    </section>
    <div class="split__r">
      <section class="split__main c3__hero">${p.main()}</section>
      <section class="split__detail cl__card">
        ${h(t('where'))}${p.bar()}${p.legend()}
        ${h(t('reliefs'))}${p.reliefRows()}
        ${h(t('employer'))}${p.employerRows()}
        ${p.warn()}${p.share()}
      </section>
    </div>
    <section class="split__b cl__card">
      <div class="cl__line"><span class="opt__label">${t('period')}</span>${p.period()}</div>
      <div class="cl__line"><span class="opt__label">${t('year')}</span>${p.year()}</div>
      ${p.deps()}${p.book()}${p.advanced()}
      ${env(p)}
    </section>
  </div>
  <footer class="vfoot">${p.source()}</footer>
  ${p.mini()}
</div>`,
    },
  ];
})((window.Proto = window.Proto || {}));
