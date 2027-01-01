import type { Lang } from './url-state';

// Amounts are shown the Latvian way in every interface language: 1145,51 €.
const moneyFormat = new Intl.NumberFormat('lv-LV', { style: 'currency', currency: 'EUR' });
const moneyWholeFormat = new Intl.NumberFormat('lv-LV', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});
const plainFormat = new Intl.NumberFormat('lv-LV', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const finite = (n: number | undefined) => (typeof n === 'number' && Number.isFinite(n) ? n : 0);

export const formatMoney = (n: number | undefined) => moneyFormat.format(finite(n));
export const formatMoneyWhole = (n: number | undefined) => moneyWholeFormat.format(finite(n));

// A bare number with a decimal comma and no spaces or currency sign, so that a pasted value
// lands in a spreadsheet as a number.
export const formatForCopy = (n: number | undefined) => plainFormat.format(finite(n)).replace(/\s/g, '');

const PERCENT_LOCALE: Record<Lang, string> = { lv: 'lv-LV', ru: 'ru-RU', en: 'en-GB' };

// The space before the sign is non-breaking, so the number never loses its sign on a line break.
export const formatPercent = (share: number, lang: Lang, digits = 1) =>
  `${new Intl.NumberFormat(PERCENT_LOCALE[lang], { maximumFractionDigits: digits }).format(finite(share) * 100)}\u00a0%`;

export const MAX_AMOUNT = 1e9;

// Reads what a person types into the amount field: spaces are ignored, a comma is a decimal point.
export const parseAmount = (raw: string): number => {
  const n = Number(raw.replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) ? Math.min(MAX_AMOUNT, Math.max(0, n)) : 0;
};

export const formatAmountInput = (n: number) => String(Math.round(finite(n) * 100) / 100).replace('.', ',');
