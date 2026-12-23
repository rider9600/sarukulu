import type { LanguageMode, Unit } from './types';

export const UNIT_OPTIONS: { value: Unit; en: string; te: string; step: number; min: number }[] = [
  { value: 'kg', en: 'kg', te: 'కిలో', step: 0.5, min: 0.5 },
  { value: 'g', en: 'g', te: 'గ్రా', step: 50, min: 50 },
  { value: 'L', en: 'L', te: 'లీ', step: 0.5, min: 0.5 },
  { value: 'ml', en: 'ml', te: 'మి.లీ', step: 100, min: 50 },
  { value: 'pkt', en: 'pkt', te: 'ప్యాకెట్', step: 1, min: 1 },
  { value: 'pcs', en: 'pcs', te: 'నగ', step: 1, min: 1 },
  { value: 'dozen', en: 'dozen', te: 'డజను', step: 1, min: 1 },
];

export function getUnitMeta(unit: Unit) {
  return UNIT_OPTIONS.find((u) => u.value === unit) ?? UNIT_OPTIONS[0];
}

export function formatUnit(unit: Unit, lang: LanguageMode): string {
  const meta = getUnitMeta(unit);
  if (lang === 'te') return meta.te;
  return meta.en;
}

export function formatQty(qty: number): string {
  const rounded = Math.round(qty * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

export function formatQtyUnit(qty: number, unit: Unit, lang: LanguageMode = 'en'): string {
  return `${formatQty(qty)} ${formatUnit(unit, lang)}`;
}

export function displayName(nameEn: string, nameTe: string, lang: LanguageMode): string {
  if (lang === 'te') return nameTe || nameEn;
  if (lang === 'en') return nameEn || nameTe;
  return nameTe && nameEn && nameTe !== nameEn ? `${nameTe} · ${nameEn}` : nameEn || nameTe;
}

export function t(lang: LanguageMode, en: string, te: string): string {
  if (lang === 'te') return te;
  if (lang === 'en') return en;
  return en;
}

export function tSub(lang: LanguageMode, en: string, te: string): { primary: string; secondary?: string } {
  if (lang === 'te') return { primary: te };
  if (lang === 'en') return { primary: en };
  return { primary: te, secondary: en };
}

export function formatShortDate(ts: number): string {
  const d = new Date(ts);
  const day = d.getDate();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${day} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatRelativeDate(ts: number, lang: LanguageMode): string {
  const now = new Date();
  const d = new Date(ts);
  const startNow = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startD = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startNow - startD) / 86400000);

  if (diffDays === 0) return t(lang, 'Today', 'ఈరోజు');
  if (diffDays === 1) return t(lang, 'Yesterday', 'నిన్న');
  if (diffDays > 1 && diffDays < 7) return lang === 'te' ? `${diffDays} రోజుల క్రితం` : `${diffDays} days ago`;
  if (diffDays >= 7 && diffDays < 14) return t(lang, 'Last Week', 'గత వారం');
  if (diffDays >= 14 && diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return lang === 'te' ? `${weeks} వారాల క్రితం` : `${weeks} weeks ago`;
  }
  const months = Math.max(1, Math.round(diffDays / 30));
  if (months === 1) return t(lang, 'Last Month', 'గత నెల');
  return lang === 'te' ? `${months} నెలల క్రితం` : `${months} Months Ago`;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
