export type LanguageMode = 'both' | 'te' | 'en';
export type TextSize = 'small' | 'medium' | 'large';
export type ThemeMode = 'light' | 'dark';

export type Unit =
  | 'kg'
  | 'g'
  | 'L'
  | 'ml'
  | 'pkt'
  | 'pcs'
  | 'dozen';

export type Screen =
  | 'home'
  | 'catalogue'
  | 'category'
  | 'mylist'
  | 'history'
  | 'history-detail'
  | 'share'
  | 'settings';

export interface Category {
  id: string;
  nameEn: string;
  nameTe: string;
  icon: string;
  image?: string;
  tint: string;
  isCustom?: boolean;
  sortOrder: number;
}

export interface Product {
  id: string;
  categoryId: string;
  nameEn: string;
  nameTe: string;
  emoji: string;
  image?: string;
  defaultQty: number;
  defaultUnit: Unit;
  brands?: string[];
  isCustom?: boolean;
  keywords?: string[];
}

export interface ListItem {
  productId: string;
  nameEn: string;
  nameTe: string;
  emoji: string;
  categoryId: string;
  qty: number;
  unit: Unit;
  brand?: string;
  note: string;
  purchased: boolean;
  addedAt: number;
}

export interface HistoryList {
  id: string;
  title: string;
  createdAt: number;
  items: ListItem[];
  isSample?: boolean;
}

export interface Settings {
  language: LanguageMode;
  shareLanguage: LanguageMode;
  textSize: TextSize;
  theme: ThemeMode;
  onboardingDone: boolean;
}

export interface DismissedEntry {
  productId: string;
  dismissedAt: number;
}

export interface Recommendation {
  product: Product;
  count: number;
  score: number;
  lastQty: number;
  lastUnit: Unit;
  lastNote: string;
}

export interface BackupData {
  app: 'mana-sarukulu';
  version: number;
  exportedAt: number;
  settings: Settings;
  categories: Category[];
  products: Product[];
  activeList: ListItem[];
  history: HistoryList[];
  dismissed: DismissedEntry[];
}
