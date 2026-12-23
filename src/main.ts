import './styles.css';
import { CATEGORY_IMAGES, PRODUCT_IMAGES } from './data/images';
import { buildBackup, loadAppData, parseBackup, saveAppData, type AppData } from './db';
import { icons } from './icons';
import {
  UNIT_OPTIONS,
  escapeHtml,
  formatQty,
  formatQtyUnit,
  formatRelativeDate,
  formatShortDate,
  formatUnit,
  getUnitMeta,
  t,
  tSub,
} from './i18n';
import { computeRecommendations, getFrequentProducts } from './recommendations';
import { buildShareText, downloadBlobs, generateListImages, shareImagesOrFallback, shareTextOrFallback } from './share';
import type { Category, HistoryList, LanguageMode, Product, Screen, TextSize, ThemeMode, Unit } from './types';

/* ---------------- App State ---------------- */

let data: AppData;
let currentScreen: Screen = 'home';
let selectedCategoryId: string | null = null;
let selectedHistoryId: string | null = null;
let historySelection = new Set<string>();
let homeSearch = '';
let catSearch = '';
let catProductSearch = '';
let shareLang: LanguageMode = 'both';
let shareBusy = false;

interface SheetState {
  product: Product;
  qty: number;
  unit: Unit;
  brand: string;
  note: string;
  isEditingExisting: boolean;
}

type ModalState =
  | { type: 'none' }
  | { type: 'onboarding' }
  | { type: 'clear-list' }
  | { type: 'complete-trip'; mode: 'all' | 'purchased' }
  | { type: 'repeat-list'; listId: string }
  | { type: 'language' }
  | { type: 'text-size' }
  | { type: 'theme' }
  | { type: 'manage-products'; tab: 'products' | 'categories' }
  | { type: 'add-custom-product' }
  | { type: 'add-custom-category' }
  | { type: 'backup' }
  | { type: 'about' };

let sheet: SheetState | null = null;
let modal: ModalState = { type: 'none' };
let toast: { message: string; actionLabel?: string; onAction?: () => void } | null = null;
let toastTimer: number | undefined;
let lastGeneratedBlobs: Blob[] = [];

const appEl = document.getElementById('app')!;

/* ---------------- Helpers ---------------- */

function lang(): LanguageMode {
  return data.settings.language;
}

function applyThemeAndScale() {
  const root = document.documentElement;
  root.setAttribute('data-theme', data.settings.theme);
  root.setAttribute('data-text-size', data.settings.textSize);
}

async function persist() {
  await saveAppData(data);
}

function showToast(message: string, actionLabel?: string, onAction?: () => void) {
  toast = { message, actionLabel, onAction };
  if (toastTimer) window.clearTimeout(toastTimer);
  render();
  toastTimer = window.setTimeout(() => {
    toast = null;
    render();
  }, 3200);
}

function navigate(screen: Screen, opts?: { categoryId?: string; historyId?: string }) {
  if (opts?.categoryId) selectedCategoryId = opts.categoryId;
  if (opts?.historyId) {
    selectedHistoryId = opts.historyId;
    historySelection.clear();
  }
  if (screen === 'share') {
    shareLang = data.settings.shareLanguage || 'both';
    lastGeneratedBlobs = [];
  }
  currentScreen = screen;
  render();
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}

function activeCount(): number {
  return data.activeList.length;
}

function categoryName(cat: Category): { primary: string; secondary?: string } {
  return tSub(lang(), cat.nameEn, cat.nameTe);
}

function productName(p: Pick<Product, 'nameEn' | 'nameTe'>): { primary: string; secondary?: string } {
  return tSub(lang(), p.nameEn, p.nameTe);
}

function findCategory(id: string): Category | undefined {
  return data.categories.find((c) => c.id === id);
}

function getLastUsed(productId: string): { qty: number; unit: Unit; note: string } | null {
  const sorted = [...data.history].sort((a, b) => b.createdAt - a.createdAt);
  for (const h of sorted) {
    const found = h.items.find((i) => i.productId === productId);
    if (found) return { qty: found.qty, unit: found.unit, note: found.note || '' };
  }
  return null;
}

function filterProducts(query: string, categoryId?: string): Product[] {
  const q = query.trim().toLowerCase();
  return data.products.filter((p) => {
    if (categoryId && p.categoryId !== categoryId) return false;
    if (!q) return true;
    const hay = [p.nameEn, p.nameTe, ...(p.keywords || [])].join(' ').toLowerCase();
    return hay.includes(q);
  });
}

/* ---------------- Cart / List Operations ---------------- */

function upsertListItem(
  product: Product,
  qty: number,
  unit: Unit,
  note: string,
  mode: 'merge' | 'replace' = 'merge',
  brand = ''
) {
  const existing = data.activeList.find((i) => i.productId === product.id);
  const cleanQty = Math.max(0.1, Math.round(qty * 100) / 100);
  const cleanNote = note.trim();
  const cleanBrand = brand.trim();

  if (existing) {
    if (mode === 'replace') {
      existing.qty = cleanQty;
      existing.unit = unit;
      existing.brand = cleanBrand;
      existing.note = cleanNote;
    } else if (existing.unit === unit) {
      // Decision 4: when units match, add quantity; preserve note/brand unless new non-empty value given
      existing.qty = Math.round((existing.qty + cleanQty) * 100) / 100;
      if (cleanBrand) existing.brand = cleanBrand;
      if (cleanNote) existing.note = cleanNote;
    } else {
      // Different unit: update to new qty & unit
      existing.qty = cleanQty;
      existing.unit = unit;
      if (cleanBrand) existing.brand = cleanBrand;
      if (cleanNote) existing.note = cleanNote;
    }
    existing.purchased = false;
  } else {
    data.activeList.push({
      productId: product.id,
      nameEn: product.nameEn,
      nameTe: product.nameTe,
      emoji: product.emoji,
      categoryId: product.categoryId,
      qty: cleanQty,
      unit,
      brand: cleanBrand,
      note: cleanNote,
      purchased: false,
      addedAt: Date.now(),
    });
  }

  // Remove from dismissed if re-added
  data.dismissed = data.dismissed.filter((d) => d.productId !== product.id);
  void persist();
}

function openAddSheet(product: Product, preset?: { qty: number; unit: Unit; note: string; brand?: string }) {
  const existing = data.activeList.find((i) => i.productId === product.id);
  const last = preset ?? getLastUsed(product.id);
  if (existing) {
    sheet = {
      product,
      qty: existing.qty,
      unit: existing.unit,
      brand: existing.brand || '',
      note: existing.note,
      isEditingExisting: true,
    };
  } else if (last) {
    sheet = {
      product,
      qty: last.qty,
      unit: last.unit,
      brand: preset?.brand || '',
      note: last.note,
      isEditingExisting: false,
    };
  } else {
    sheet = {
      product,
      qty: product.defaultQty,
      unit: product.defaultUnit,
      brand: '',
      note: '',
      isEditingExisting: false,
    };
  }
  render();
}

function quickAddRecommendation(product: Product, qty: number, unit: Unit, note: string) {
  // Decision 1: 1-tap adds with last recorded qty & unit; toast offers Edit
  upsertListItem(product, qty, unit, note, 'merge');
  const label = lang() === 'en' ? product.nameEn : product.nameTe;
  showToast(
    `${t(lang(), 'Added', 'జోడించబడింది')}: ${label} (${formatQtyUnit(qty, unit, lang())})`,
    t(lang(), 'Edit', 'మార్చు'),
    () => openAddSheet(product)
  );
}

function dismissRecommendation(productId: string) {
  if (!data.dismissed.some((d) => d.productId === productId)) {
    data.dismissed.push({ productId, dismissedAt: Date.now() });
    void persist();
  }
  render();
}

function stepItemQty(productId: string, deltaDir: -1 | 1) {
  const item = data.activeList.find((i) => i.productId === productId);
  if (!item) return;
  const meta = getUnitMeta(item.unit);
  const next = Math.round((item.qty + deltaDir * meta.step) * 100) / 100;
  if (next < meta.min) {
    data.activeList = data.activeList.filter((i) => i.productId !== productId);
    showToast(t(lang(), 'Item removed from list', 'జాబితా నుండి తొలగించబడింది'));
  } else {
    item.qty = next;
  }
  void persist();
  render();
}

function removeListItem(productId: string) {
  data.activeList = data.activeList.filter((i) => i.productId !== productId);
  void persist();
  render();
}

function togglePurchased(productId: string) {
  const item = data.activeList.find((i) => i.productId === productId);
  if (!item) return;
  item.purchased = !item.purchased;
  void persist();
  render();
}

function applyRepeatList(historyList: HistoryList, strategy: 'merge' | 'replace') {
  if (strategy === 'replace') {
    data.activeList = historyList.items.map((item) => ({
      ...item,
      purchased: false,
      addedAt: Date.now(),
    }));
  } else {
    for (const item of historyList.items) {
      const prod: Product = data.products.find((p) => p.id === item.productId) ?? {
        id: item.productId,
        categoryId: item.categoryId,
        nameEn: item.nameEn,
        nameTe: item.nameTe,
        emoji: item.emoji,
        defaultQty: item.qty,
        defaultUnit: item.unit,
      };
      upsertListItem(prod, item.qty, item.unit, item.note, 'merge');
    }
  }
  void persist();
  modal = { type: 'none' };
  navigate('mylist');
  showToast(
    strategy === 'replace'
      ? t(lang(), 'List replaced from history', 'పాత జాబితా మార్చబడింది')
      : t(lang(), 'Items merged into your list', 'వస్తువులు మీ జాబితాలో చేర్చబడ్డాయి')
  );
}

/* ---------------- Rendering Components ---------------- */

function renderBottomNav(): string {
  const showNav = currentScreen !== 'share' && currentScreen !== 'settings';
  if (!showNav) return '';

  const isCat = currentScreen === 'catalogue' || currentScreen === 'category';
  const isHist = currentScreen === 'history' || currentScreen === 'history-detail';
  const count = activeCount();

  return `
    <nav class="bottom-nav" aria-label="Primary navigation">
      <button class="nav-item ${currentScreen === 'home' ? 'nav-item--active' : ''}" data-nav="home">
        <span class="nav-item__icon-wrap">${icons.home}</span>
        <span>${t(lang(), 'Home', 'హోమ్')}</span>
      </button>
      <button class="nav-item ${isCat ? 'nav-item--active' : ''}" data-nav="catalogue">
        <span class="nav-item__icon-wrap">${icons.search}</span>
        <span>${t(lang(), 'Catalogue', 'కేటలాగ్')}</span>
      </button>
      <button class="nav-item ${currentScreen === 'mylist' ? 'nav-item--active' : ''}" data-nav="mylist">
        <span class="nav-item__icon-wrap">
          ${icons.list}
          ${count > 0 ? `<span class="nav-badge">${count}</span>` : ''}
        </span>
        <span>${t(lang(), 'My List', 'నా లిస్ట్')}</span>
      </button>
      <button class="nav-item ${isHist ? 'nav-item--active' : ''}" data-nav="history">
        <span class="nav-item__icon-wrap">${icons.history}</span>
        <span>${t(lang(), 'History', 'చరిత్ర')}</span>
      </button>
    </nav>
  `;
}

function renderThumb(image: string | undefined, fallback: string, alt: string, imgClass = 'icon-img'): string {
  return image
    ? `<img class="${imgClass}" src="${escapeHtml(image)}" alt="${escapeHtml(alt)}" loading="lazy" />`
    : fallback;
}

function productImg(productId: string, explicit?: string): string | undefined {
  return explicit || PRODUCT_IMAGES[productId];
}

function categoryImg(categoryId: string, explicit?: string): string | undefined {
  return explicit || CATEGORY_IMAGES[categoryId];
}

function renderHome(): string {
  const recs = computeRecommendations(data.products, data.history, data.activeList, data.dismissed, 15);
  const frequent = getFrequentProducts(data.products, data.history, 6);
  const recentAdded = [...data.activeList].sort((a, b) => b.addedAt - a.addedAt).slice(0, 5);
  const searchResults = homeSearch.trim() ? filterProducts(homeSearch) : [];
  const count = activeCount();

  const greetingTitle =
    lang() === 'en' ? 'Hello! Welcome back ❤️' : 'నమస్కారం అమ్మా! ❤️';
  const greetingSub =
    lang() === 'en' ? 'What do you need to buy today?' : 'ఈరోజు ఏం కొనాలి?';

  return `
    <main class="screen">
      <div class="leaf-deco">${icons.leafCorner}</div>

      <header class="home-header">
        <div class="brand-wrap">
          <div class="brand-logo">${icons.leafLogo}</div>
          <div class="brand-titles">
            <span class="brand-en">Mana Sarukulu</span>
            <span class="brand-te">మన సరుకులు</span>
          </div>
        </div>
        <button class="icon-btn" data-nav="settings" aria-label="Settings">
          ${icons.settings}
        </button>
      </header>

      <section class="greeting">
        <h1 class="greeting__title">${greetingTitle}</h1>
        <p class="greeting__sub">${greetingSub}</p>
      </section>

      <div class="search-bar">
        ${icons.search}
        <input
          id="home-search-input"
          type="search"
          placeholder="${t(lang(), 'Search products in Telugu or English...', 'వస్తువు పేరు వెతకండి...')}"
          value="${escapeHtml(homeSearch)}"
          autocomplete="off"
        />
        ${
          homeSearch
            ? `<button class="search-clear" data-clear-search="home" aria-label="Clear search">${icons.close}</button>`
            : ''
        }
      </div>

      ${
        homeSearch.trim()
          ? `
        <section>
          <div class="section-head">
            <h2 class="section-head__title">${t(lang(), 'Search Results', 'వెతుకు ఫలితాలు')} (${searchResults.length})</h2>
          </div>
          ${
            searchResults.length === 0
              ? `<div class="empty-state">
                  <div class="empty-state__emoji">🔍</div>
                  <p class="empty-state__title">${t(lang(), 'No matching product', 'వస్తువు దొరకలేదు')}</p>
                  <button class="btn btn--primary btn--sm" data-open-modal="add-custom-product">+ ${t(lang(), 'Add Custom Product', 'కొత్త వస్తువు జోడించు')}</button>
                </div>`
              : `<div class="product-list">
                  ${searchResults.map((p) => renderProductRow(p)).join('')}
                </div>`
          }
        </section>
      `
          : `
        <section class="active-card">
          <div class="active-card__left">
            <div class="active-card__icon">${icons.cart}</div>
            <div>
              <div class="active-card__label">${t(lang(), 'Current List', 'ప్రస్తుత లిస్ట్')}</div>
              <div class="active-card__count">${count} ${count === 1 ? t(lang(), 'item', 'వస్తువు') : t(lang(), 'items', 'వస్తువులు')}</div>
              <div class="active-card__hint">${
                count > 0
                  ? t(lang(), 'Saved locally · Ready to share', 'సేవ్ చేయబడింది · పంపడానికి సిద్ధం')
                  : t(lang(), 'Start adding items for this trip', 'వస్తువులు జోడించడం ప్రారంభించండి')
              }</div>
            </div>
          </div>
          <button class="btn btn--primary btn--pill btn--sm" data-nav="mylist">
            ${count > 0 ? t(lang(), 'View List', 'చూడండి') : t(lang(), 'Open', 'తెరువు')}
            ${icons.arrowRight}
          </button>
        </section>

        ${
          recs.length > 0
            ? `
          <section>
            <div class="section-head">
              <h2 class="section-head__title">
                <span class="section-head__spark">${icons.sparkle}</span>
                ${t(lang(), 'You may have forgotten', 'మీరు మర్చిపోయి ఉండవచ్చు')}
              </h2>
              <button class="section-head__link" data-nav="catalogue">
                ${t(lang(), 'See all', 'అన్నీ')} ${icons.chevronRight}
              </button>
            </div>
            <div class="suggest-scroll">
              ${recs
                .map((rec) => {
                  const n = productName(rec.product);
                  return `
                    <div class="suggest-card">
                      <button class="suggest-card__dismiss" data-dismiss-rec="${rec.product.id}" aria-label="Dismiss ${escapeHtml(rec.product.nameEn)}">
                        ${icons.close}
                      </button>
                      <div class="suggest-card__emoji">${renderThumb(productImg(rec.product.id, rec.product.image), rec.product.emoji, rec.product.nameEn)}</div>
                      <div class="suggest-card__name">${escapeHtml(n.primary)}</div>
                      ${n.secondary ? `<div class="suggest-card__sub">${escapeHtml(n.secondary)}</div>` : ''}
                      <div class="suggest-card__meta">${rec.count}× · ${formatQtyUnit(rec.lastQty, rec.lastUnit, lang())}</div>
                      <button class="btn btn--soft btn--sm" style="padding:5px 10px;font-size:0.75rem" data-quick-add="${rec.product.id}" data-qty="${rec.lastQty}" data-unit="${rec.lastUnit}" data-note="${escapeHtml(rec.lastNote)}">
                        ${t(lang(), 'Add', 'జోడించు')} +
                      </button>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </section>
        `
            : ''
        }

        <section>
          <div class="section-head">
            <h2 class="section-head__title">${t(lang(), 'Quick Actions', 'త్వరిత చర్యలు')}</h2>
          </div>
          <div class="quick-grid">
            <button class="quick-tile" data-nav="catalogue">
              <div class="quick-tile__icon">${icons.basket}</div>
              <span class="quick-tile__label">${t(lang(), 'Add Groceries', 'సరుకులు జోడించు')}</span>
            </button>
            <button class="quick-tile" data-nav="mylist">
              <div class="quick-tile__icon">${icons.check}</div>
              <span class="quick-tile__label">${t(lang(), 'Check List', 'లిస్ట్ చూడు')}</span>
            </button>
            <button class="quick-tile" data-nav="history">
              <div class="quick-tile__icon">${icons.history}</div>
              <span class="quick-tile__label">${t(lang(), 'Previous List', 'పాత లిస్ట్')}</span>
            </button>
          </div>
        </section>

        ${
          frequent.length > 0
            ? `
          <section>
            <div class="section-head">
              <h2 class="section-head__title">${t(lang(), 'Frequently Bought', 'తరచుగా కొనేవి')}</h2>
            </div>
            <div class="chip-row">
              ${frequent
                .map(
                  (p) => `
                  <button class="prod-chip" data-open-sheet="${p.id}">
                    <span class="prod-chip__emoji">${renderThumb(productImg(p.id, p.image), p.emoji, p.nameEn, 'prod-chip__img')}</span>
                    <span>${escapeHtml(lang() === 'en' ? p.nameEn : p.nameTe)}</span>
                    <span class="prod-chip__plus">+</span>
                  </button>
                `
                )
                .join('')}
            </div>
          </section>
        `
            : ''
        }

        ${
          recentAdded.length > 0
            ? `
          <section>
            <div class="section-head">
              <h2 class="section-head__title">${t(lang(), 'Recently Added', 'ఇటీవల జోడించినవి')}</h2>
            </div>
            <div class="chip-row">
              ${recentAdded
                .map(
                  (item) => `
                  <button class="prod-chip" data-nav="mylist">
                    <span class="prod-chip__emoji">${renderThumb(productImg(item.productId), item.emoji, item.nameEn, 'prod-chip__img')}</span>
                    <span>${escapeHtml(lang() === 'en' ? item.nameEn : item.nameTe)} · ${formatQtyUnit(item.qty, item.unit, lang())}</span>
                  </button>
                `
                )
                .join('')}
            </div>
          </section>
        `
            : ''
        }
      `
      }
    </main>
  `;
}

function renderCatalogue(): string {
  const q = catSearch.trim().toLowerCase();
  const filteredCats = data.categories
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .filter((c) => {
      if (!q) return true;
      return c.nameEn.toLowerCase().includes(q) || c.nameTe.toLowerCase().includes(q);
    });

  const matchingProducts = q ? filterProducts(catSearch) : [];

  return `
    <main class="screen">
      <header class="page-header">
        <button class="icon-btn" data-nav="home" aria-label="Back">${icons.back}</button>
        <div class="page-header__title-wrap">
          <h1 class="page-header__title">${t(lang(), 'Categories', 'విభాగాలు')}</h1>
        </div>
        <button class="btn btn--soft btn--sm" data-open-modal="add-custom-product">+ ${t(lang(), 'Custom', 'కొత్తవి')}</button>
      </header>

      <div class="search-bar">
        ${icons.search}
        <input
          id="cat-search-input"
          type="search"
          placeholder="${t(lang(), 'Search categories or products...', 'విభాగం లేదా వస్తువు వెతకండి...')}"
          value="${escapeHtml(catSearch)}"
          autocomplete="off"
        />
        ${
          catSearch
            ? `<button class="search-clear" data-clear-search="cat" aria-label="Clear search">${icons.close}</button>`
            : ''
        }
      </div>

      ${
        filteredCats.length > 0
          ? `
        <div class="cat-grid">
          ${filteredCats
            .map((c) => {
              const n = categoryName(c);
              return `
                <button class="cat-card" data-open-cat="${c.id}">
                  <div class="cat-card__thumb" style="background:${c.tint}">${renderThumb(categoryImg(c.id, c.image), c.icon, c.nameEn)}</div>
                  <div class="cat-card__te">${escapeHtml(n.primary)}</div>
                  ${n.secondary ? `<div class="cat-card__en">${escapeHtml(n.secondary)}</div>` : ''}
                </button>
              `;
            })
            .join('')}
        </div>
      `
          : ''
      }

      ${
        q && matchingProducts.length > 0
          ? `
        <section style="margin-top:16px">
          <div class="section-head">
            <h2 class="section-head__title">${t(lang(), 'Matching Products', 'సరిపోయే వస్తువులు')}</h2>
          </div>
          <div class="product-list">
            ${matchingProducts.map((p) => renderProductRow(p)).join('')}
          </div>
        </section>
      `
          : ''
      }

      ${
        q && filteredCats.length === 0 && matchingProducts.length === 0
          ? `
        <div class="empty-state">
          <div class="empty-state__emoji">🧺</div>
          <p class="empty-state__title">${t(lang(), 'Nothing found', 'ఏమీ దొరకలేదు')}</p>
          <p class="empty-state__text">${t(lang(), 'You can add this item as a custom product.', 'దీనిని కొత్త వస్తువుగా జోడించవచ్చు.')}</p>
          <button class="btn btn--primary btn--sm" data-open-modal="add-custom-product">+ ${t(lang(), 'Add Custom Product', 'కొత్త వస్తువు జోడించు')}</button>
        </div>
      `
          : ''
      }
    </main>
  `;
}

function renderProductRow(p: Product): string {
  const n = productName(p);
  const existing = data.activeList.find((i) => i.productId === p.id);
  const defaultMeta = formatQtyUnit(p.defaultQty, p.defaultUnit, lang());

  return `
    <div class="product-row">
      <div class="product-row__thumb">${renderThumb(productImg(p.id, p.image), p.emoji, p.nameEn)}</div>
      <div class="product-row__info">
        <div class="product-row__primary">
          ${escapeHtml(n.primary)}
          ${existing ? `<span class="product-row__badge">${t(lang(), 'In list', 'లిస్ట్‌లో')} · ${formatQtyUnit(existing.qty, existing.unit, lang())}</span>` : ''}
        </div>
        ${n.secondary ? `<div class="product-row__secondary">${escapeHtml(n.secondary)}</div>` : ''}
        <div class="product-row__meta">${t(lang(), 'Default', 'సాధారణం')}: ${defaultMeta}</div>
      </div>
      <button class="btn btn--primary btn--sm" data-open-sheet="${p.id}">
        ${existing ? t(lang(), 'Edit', 'మార్చు') : `${t(lang(), 'Add', 'జోడించు')} +`}
      </button>
    </div>
  `;
}

function renderCategoryScreen(): string {
  const cat = selectedCategoryId ? findCategory(selectedCategoryId) : undefined;
  if (!cat) return renderCatalogue();

  const n = categoryName(cat);
  const prods = filterProducts(catProductSearch, cat.id);
  const recs = computeRecommendations(data.products, data.history, data.activeList, data.dismissed, 10);

  return `
    <main class="screen">
      <header class="page-header">
        <button class="icon-btn" data-nav="catalogue" aria-label="Back">${icons.back}</button>
        <div class="page-header__title-wrap">
          <h1 class="page-header__title">${escapeHtml(n.primary)}</h1>
          ${n.secondary ? `<p class="page-header__subtitle">${escapeHtml(n.secondary)}</p>` : ''}
        </div>
        <button class="btn btn--soft btn--sm" data-open-modal="add-custom-product">+ ${t(lang(), 'New', 'కొత్తవి')}</button>
      </header>

      <div class="search-bar">
        ${icons.search}
        <input
          id="cat-prod-search-input"
          type="search"
          placeholder="${t(lang(), 'Search in this category...', 'ఈ విభాగంలో వెతకండి...')}"
          value="${escapeHtml(catProductSearch)}"
          autocomplete="off"
        />
        ${
          catProductSearch
            ? `<button class="search-clear" data-clear-search="catprod" aria-label="Clear search">${icons.close}</button>`
            : ''
        }
      </div>

      ${
        prods.length === 0
          ? `<div class="empty-state">
              <div class="empty-state__emoji">${cat.icon}</div>
              <p class="empty-state__title">${t(lang(), 'No products in this category', 'ఈ విభాగంలో వస్తువులు లేవు')}</p>
              <button class="btn btn--primary btn--sm" data-open-modal="add-custom-product">+ ${t(lang(), 'Add Custom Product', 'కొత్త వస్తువు జోడించు')}</button>
            </div>`
          : `<div class="product-list">
              ${prods.map((p) => renderProductRow(p)).join('')}
            </div>`
      }

      ${
        recs.length > 0
          ? `
        <div class="inline-suggest-scroll" aria-label="Suggestions">
          ${recs
            .map(
              (rec) => `
            <div class="inline-suggest">
              <div class="inline-suggest__left">
                <div class="inline-suggest__bulb">${icons.bulb}</div>
                <div style="min-width:0">
                  <div class="inline-suggest__label">${t(lang(), 'You may also like:', 'మీరు ఇది కూడా కొనవచ్చు:')}</div>
                  <div class="inline-suggest__name">${escapeHtml(rec.product.nameTe)} (${escapeHtml(rec.product.nameEn)})</div>
                </div>
              </div>
              <button class="btn btn--primary btn--sm" data-quick-add="${rec.product.id}" data-qty="${rec.lastQty}" data-unit="${rec.lastUnit}" data-note="${escapeHtml(rec.lastNote)}">
                ${t(lang(), 'Add', 'జోడించు')} +
              </button>
            </div>
          `
            )
            .join('')}
        </div>
      `
          : ''
      }
    </main>
  `;
}

function renderMyList(): string {
  const items = data.activeList;
  const recs = computeRecommendations(data.products, data.history, data.activeList, data.dismissed, 15);

  return `
    <main class="screen">
      <header class="page-header">
        <button class="icon-btn" data-nav="home" aria-label="Back">${icons.back}</button>
        <div class="page-header__title-wrap">
          <h1 class="page-header__title">${t(lang(), 'My Shopping List', 'నా సరుకుల లిస్ట్')}</h1>
        </div>
        ${
          items.length > 0
            ? `<button class="icon-btn icon-btn--danger" data-open-modal="clear-list" aria-label="Clear list">${icons.trash}</button>`
            : ''
        }
      </header>

      ${
        items.length === 0
          ? `
        <div class="empty-state">
          <div class="empty-state__emoji">🛒</div>
          <h2 class="empty-state__title">${t(lang(), 'Your list is empty', 'మీ లిస్ట్ ఖాళీగా ఉంది')}</h2>
          <p class="empty-state__text">${t(lang(), 'Add groceries from the Catalogue or repeat a previous list.', 'కేటలాగ్ నుండి సరుకులు జోడించండి లేదా పాత లిస్ట్‌ను మళ్లీ వాడండి.')}</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
            <button class="btn btn--primary btn--sm" data-nav="catalogue">${t(lang(), 'Browse Catalogue', 'కేటలాగ్ చూడండి')}</button>
            <button class="btn btn--soft btn--sm" data-nav="history">${t(lang(), 'Previous Lists', 'పాత లిస్ట్‌లు')}</button>
          </div>
        </div>
      `
          : `
        <div class="product-list">
          ${items
            .map((item) => {
              const n = productName(item);
              return `
                <div class="list-row ${item.purchased ? 'list-row--purchased' : ''}">
                  <button class="check-btn ${item.purchased ? 'check-btn--checked' : ''}" data-toggle-check="${item.productId}" aria-label="Mark purchased">
                    ${icons.check}
                  </button>
                  <div class="list-row__thumb">${renderThumb(productImg(item.productId), item.emoji, item.nameEn)}</div>
                  <div class="list-row__info" data-edit-item="${item.productId}">
                    <div class="list-row__name">${escapeHtml(n.primary)}</div>
                    ${n.secondary ? `<div class="list-row__sub">${escapeHtml(n.secondary)}</div>` : ''}
                    ${item.brand ? `<span class="brand-badge">${escapeHtml(item.brand)}</span>` : ''}${item.note ? `<div class="list-row__note">${escapeHtml(item.note)}</div>` : ''}
                  </div>
                  <div class="stepper">
                    <button class="stepper__btn" data-step="-1" data-item-id="${item.productId}" aria-label="Decrease quantity">${icons.minus}</button>
                    <span class="stepper__val">${formatQtyUnit(item.qty, item.unit, lang())}</span>
                    <button class="stepper__btn" data-step="1" data-item-id="${item.productId}" aria-label="Increase quantity">${icons.plus}</button>
                  </div>
                  <button class="row-del" data-remove-item="${item.productId}" aria-label="Remove item">${icons.trash}</button>
                </div>
              `;
            })
            .join('')}
        </div>

        <div class="list-summary">
          <span>${t(lang(), 'Total Items', 'మొత్తం వస్తువులు')}: ${items.length}</span>
          <button class="section-head__link" data-nav="catalogue">+ ${t(lang(), 'Add more', 'మరిన్ని')}</button>
        </div>

        <div class="list-actions">
          <button class="btn btn--primary btn--block" data-nav="share">
            ${icons.share}
            ${t(lang(), 'Share Shopping List', 'లిస్ట్ షేర్ చేయండి')}
          </button>
          <button class="btn btn--soft btn--block" data-open-modal="complete-trip">
            ${icons.check}
            ${t(lang(), 'Complete Trip & Save to History', 'కొనుగోలు పూర్తయింది · చరిత్రలో సేవ్')}
          </button>
        </div>
      `
      }

      ${
        recs.length > 0
          ? `
        <div class="inline-suggest-scroll" aria-label="Forgotten item suggestions">
          ${recs
            .map(
              (rec) => `
            <div class="inline-suggest">
              <div class="inline-suggest__left">
                <div class="inline-suggest__bulb">${icons.bulb}</div>
                <div style="min-width:0">
                  <div class="inline-suggest__label">${t(lang(), 'You may have forgotten:', 'మీరు మర్చిపోయి ఉండవచ్చు:')}</div>
                  <div class="inline-suggest__name">${escapeHtml(rec.product.nameTe)} (${escapeHtml(rec.product.nameEn)})</div>
                </div>
              </div>
              <button class="btn btn--primary btn--sm" data-quick-add="${rec.product.id}" data-qty="${rec.lastQty}" data-unit="${rec.lastUnit}" data-note="${escapeHtml(rec.lastNote)}">
                ${t(lang(), 'Add', 'జోడించు')} +
              </button>
            </div>
          `
            )
            .join('')}
        </div>
      `
          : ''
      }
    </main>
  `;
}

function renderHistory(): string {
  const sorted = [...data.history].sort((a, b) => b.createdAt - a.createdAt);
  const latest = sorted[0];

  return `
    <main class="screen">
      <header class="page-header">
        <button class="icon-btn" data-nav="home" aria-label="Back">${icons.back}</button>
        <div class="page-header__title-wrap">
          <h1 class="page-header__title">${t(lang(), 'Previous Lists', 'పాత జాబితాలు')}</h1>
        </div>
      </header>

      ${
        sorted.length === 0
          ? `
        <div class="empty-state">
          <div class="empty-state__emoji">🗓️</div>
          <h2 class="empty-state__title">${t(lang(), 'No saved trips yet', 'ఇంకా పాత లిస్ట్‌లు లేవు')}</h2>
          <p class="empty-state__text">${t(lang(), 'Complete a trip from My List to save it here.', 'మీ కొనుగోలు పూర్తయ్యాక ఇక్కడ సేవ్ అవుతుంది.')}</p>
        </div>
      `
          : `
        <div class="product-list">
          ${sorted
            .map(
              (h) => `
              <button class="history-card" data-open-history="${h.id}">
                <div class="history-card__icon">${icons.cart}</div>
                <div class="history-card__body">
                  <div class="history-card__title">
                    ${formatRelativeDate(h.createdAt, lang())} · ${h.items.length} ${h.items.length === 1 ? t(lang(), 'item', 'వస్తువు') : t(lang(), 'items', 'వస్తువులు')}
                    ${h.isSample ? `<span class="sample-badge">${t(lang(), 'Sample', 'నమూనా')}</span>` : ''}
                  </div>
                  <div class="history-card__date">${formatShortDate(h.createdAt)} · ${escapeHtml(h.title)}</div>
                </div>
                <span class="history-card__chev">${icons.chevronRight}</span>
              </button>
            `
            )
            .join('')}
        </div>

        ${
          latest
            ? `
          <button class="repeat-banner" data-trigger-repeat="${latest.id}">
            <div class="repeat-banner__icon">${icons.repeat}</div>
            <div class="repeat-banner__body">
              <div class="repeat-banner__title">${t(lang(), 'Repeat Last List', 'చివరి లిస్ట్‌ను మళ్లీ వాడండి')}</div>
              <div class="repeat-banner__sub">${t(lang(), 'Add all items from your previous list', 'గత లిస్ట్‌లోని అన్ని వస్తువులను జోడించండి')}</div>
            </div>
            <span class="history-card__chev">${icons.chevronRight}</span>
          </button>
        `
            : ''
        }
      `
      }
    </main>
  `;
}

function renderHistoryDetail(): string {
  const h = data.history.find((x) => x.id === selectedHistoryId);
  if (!h) return renderHistory();

  const selectedCount = historySelection.size;

  return `
    <main class="screen">
      <header class="page-header">
        <button class="icon-btn" data-nav="history" aria-label="Back">${icons.back}</button>
        <div class="page-header__title-wrap">
          <h1 class="page-header__title">${escapeHtml(h.title)}</h1>
          <p class="page-header__subtitle">${formatShortDate(h.createdAt)} · ${h.items.length} ${t(lang(), 'items', 'వస్తువులు')}</p>
        </div>
        <button class="icon-btn icon-btn--danger" data-delete-history="${h.id}" aria-label="Delete history list">${icons.trash}</button>
      </header>

      <p style="font-size:0.84rem;color:var(--text-muted);margin:0 2px 10px">
        ${t(lang(), 'Tap items to copy only selected ones, or repeat the whole list.', 'కావలసిన వస్తువులను ఎంచుకుని జోడించండి, లేదా మొత్తం లిస్ట్ వాడండి.')}
      </p>

      <div class="product-list">
        ${h.items
          .map((item) => {
            const n = productName(item);
            const checked = historySelection.has(item.productId);
            return `
              <button class="list-row" style="width:100%;text-align:left" data-toggle-hist-item="${item.productId}">
                <span class="check-btn ${checked ? 'check-btn--checked' : ''}">${icons.check}</span>
                <div class="list-row__thumb">${renderThumb(productImg(item.productId), item.emoji, item.nameEn)}</div>
                <div class="list-row__info">
                  <div class="list-row__name">${escapeHtml(n.primary)}</div>
                  ${n.secondary ? `<div class="list-row__sub">${escapeHtml(n.secondary)}</div>` : ''}
                  ${item.brand ? `<span class="brand-badge">${escapeHtml(item.brand)}</span>` : ''}${item.note ? `<div class="list-row__note">${escapeHtml(item.note)}</div>` : ''}
                </div>
                <strong style="color:var(--primary);font-size:0.88rem">${formatQtyUnit(item.qty, item.unit, lang())}</strong>
              </button>
            `;
          })
          .join('')}
      </div>

      <div class="list-actions" style="margin-top:16px">
        ${
          selectedCount > 0
            ? `
          <button class="btn btn--primary btn--block" data-copy-selected-history="${h.id}">
            ${icons.plus} ${t(lang(), `Add ${selectedCount} Selected to List`, `${selectedCount} ఎంచుకున్నవి జోడించు`)}
          </button>
        `
            : ''
        }
        <button class="btn ${selectedCount > 0 ? 'btn--soft' : 'btn--primary'} btn--block" data-trigger-repeat="${h.id}">
          ${icons.repeat} ${t(lang(), 'Repeat Whole List', 'మొత్తం లిస్ట్ మళ్లీ వాడండి')}
        </button>
      </div>
    </main>
  `;
}

function renderShare(): string {
  const items = data.activeList;
  const dateStr = formatShortDate(Date.now());
  const pagesCount = Math.max(1, Math.ceil(items.length / 12));

  const titlePrimary = shareLang === 'en' ? 'Shopping List' : 'మన సరుకుల లిస్ట్';
  const titleSecondary = shareLang === 'te' ? 'మన సరుకులు' : shareLang === 'en' ? 'Mana Sarukulu' : 'Shopping List';
  const colItem = shareLang === 'te' ? 'సరుకు' : shareLang === 'en' ? 'Item' : 'సరుకు / Item';
  const colQty = shareLang === 'te' ? 'పరిమాణం' : 'Quantity';

  return `
    <main class="screen screen--no-nav">
      <header class="page-header">
        <button class="icon-btn" data-nav="mylist" aria-label="Back">${icons.back}</button>
        <div class="page-header__title-wrap">
          <h1 class="page-header__title">${t(lang(), 'Share Preview', 'షేర్ ప్రివ్యూ')}</h1>
        </div>
      </header>

      <div class="segmented" role="tablist" aria-label="Share language">
        <button class="segmented__btn ${shareLang === 'te' ? 'segmented__btn--active' : ''}" data-share-lang="te">తెలుగు</button>
        <button class="segmented__btn ${shareLang === 'en' ? 'segmented__btn--active' : ''}" data-share-lang="en">English</button>
        <button class="segmented__btn ${shareLang === 'both' ? 'segmented__btn--active' : ''}" data-share-lang="both">Both</button>
      </div>

      <article class="doc-card">
        <div class="doc-card__leaf-tl">${icons.leafCorner}</div>
        <div class="doc-card__leaf-tr">${icons.leafCorner}</div>
        <div class="doc-card__leaf-bl">${icons.leafCorner}</div>
        <div class="doc-card__leaf-br">${icons.leafCorner}</div>

        <div class="doc-card__header">
          <h2 class="doc-card__title">${titlePrimary}</h2>
          <div class="doc-card__subtitle">${titleSecondary}</div>
          <div class="doc-card__date">📅 ${dateStr}</div>
        </div>

        <table class="doc-table">
          <thead>
            <tr>
              <th>${colItem}</th>
              <th>${colQty}</th>
            </tr>
          </thead>
          <tbody>
            ${items
              .map((item) => {
                const label =
                  shareLang === 'te'
                    ? item.nameTe
                    : shareLang === 'en'
                      ? item.nameEn
                      : `${item.nameTe} (${item.nameEn})`;
                return `
                  <tr>
                    <td>
                      ${escapeHtml(label)}
                      ${item.brand || item.note ? `<span class="doc-note">${escapeHtml([item.brand, item.note].filter(Boolean).join(' · '))}</span>` : ''}
                    </td>
                    <td>${formatQty(item.qty)} ${formatUnit(item.unit, shareLang)}</td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>

        <div class="doc-card__footer">
          🛒 ${shareLang === 'te' ? 'మొత్తం వస్తువులు' : 'Total Items'}: ${items.length}
          ${
            pagesCount > 1
              ? `<div class="doc-card__pages">${t(lang(), `Image will be split into ${pagesCount} readable pages`, `చిత్రం ${pagesCount} పేజీలుగా రూపొందుతుంది`)}</div>`
              : ''
          }
        </div>
      </article>

      <div class="share-btns">
        <button class="btn btn--primary" id="btn-share-image" ${shareBusy || items.length === 0 ? 'disabled' : ''}>
          ${icons.image}
          ${shareBusy ? t(lang(), 'Creating...', 'తయారవుతోంది...') : t(lang(), 'Share as Image', 'చిత్రంగా షేర్')}
        </button>
        <button class="btn btn--primary" id="btn-share-text" ${items.length === 0 ? 'disabled' : ''}>
          ${icons.message}
          ${t(lang(), 'Share as Text', 'టెక్స్ట్‌గా షేర్')}
        </button>
      </div>

      <div class="share-fallback-row">
        <button class="btn btn--soft btn--sm" id="btn-download-png" ${items.length === 0 ? 'disabled' : ''}>
          ${icons.download}
          ${t(lang(), 'Download PNG Image', 'PNG డౌన్‌లోడ్ చేయండి')}
        </button>
      </div>
    </main>
  `;
}

function renderSettings(): string {
  const langLabel =
    data.settings.language === 'both'
      ? 'Telugu + English'
      : data.settings.language === 'te'
        ? 'తెలుగు'
        : 'English';
  const sizeLabel =
    data.settings.textSize === 'small'
      ? t(lang(), 'Small', 'చిన్నది')
      : data.settings.textSize === 'large'
        ? t(lang(), 'Large', 'పెద్దది')
        : t(lang(), 'Medium', 'మధ్యస్థం');
  const themeLabel =
    data.settings.theme === 'dark' ? t(lang(), 'Dark', 'డార్క్') : t(lang(), 'Light', 'లైట్');

  return `
    <main class="screen screen--no-nav">
      <header class="page-header">
        <button class="icon-btn" data-nav="home" aria-label="Back">${icons.back}</button>
        <div class="page-header__title-wrap">
          <h1 class="page-header__title">${t(lang(), 'Settings', 'సెట్టింగ్‌లు')}</h1>
        </div>
      </header>

      <div class="settings-group">
        <button class="settings-row" data-open-modal="language">
          <span class="settings-row__icon">${icons.globe}</span>
          <span class="settings-row__label">${t(lang(), 'Language', 'భాష')}</span>
          <span class="settings-row__value">${langLabel}</span>
          <span class="settings-row__chev">${icons.chevronRight}</span>
        </button>
        <button class="settings-row" data-open-modal="text-size">
          <span class="settings-row__icon">${icons.textSize}</span>
          <span class="settings-row__label">${t(lang(), 'Text Size', 'అక్షరాల పరిమాణం')}</span>
          <span class="settings-row__value">${sizeLabel}</span>
          <span class="settings-row__chev">${icons.chevronRight}</span>
        </button>
        <button class="settings-row" data-open-modal="theme">
          <span class="settings-row__icon">${data.settings.theme === 'dark' ? icons.moon : icons.sun}</span>
          <span class="settings-row__label">${t(lang(), 'Theme', 'థీమ్')}</span>
          <span class="settings-row__value">${themeLabel}</span>
          <span class="settings-row__chev">${icons.chevronRight}</span>
        </button>
      </div>

      <div class="settings-group">
        <button class="settings-row" data-open-modal="manage-products">
          <span class="settings-row__icon">${icons.box}</span>
          <span class="settings-row__label">${t(lang(), 'Manage Products', 'వస్తువుల నిర్వహణ')}</span>
          <span class="settings-row__value">${data.products.length}</span>
          <span class="settings-row__chev">${icons.chevronRight}</span>
        </button>
        <button class="settings-row" data-open-modal="backup">
          <span class="settings-row__icon">${icons.cloud}</span>
          <span class="settings-row__label">${t(lang(), 'Backup & Restore', 'బ్యాకప్ & రిస్టోర్')}</span>
          <span class="settings-row__value">JSON</span>
          <span class="settings-row__chev">${icons.chevronRight}</span>
        </button>
        <button class="settings-row" data-open-modal="about">
          <span class="settings-row__icon">${icons.info}</span>
          <span class="settings-row__label">${t(lang(), 'About', 'యాప్ గురించి')}</span>
          <span class="settings-row__value">Mana Sarukulu</span>
          <span class="settings-row__chev">${icons.chevronRight}</span>
        </button>
      </div>

      <div class="happy-banner">
        ${t(lang(), 'Happy Shopping! ❤️', 'శుభ కొనుగోలు! ❤️')}
      </div>
    </main>
  `;
}

/* ---------------- Bottom Sheet: Add Product ---------------- */

function getQtyPresets(unit: Unit): { label: string; qty: number; unit: Unit }[] {
  if (unit === 'kg' || unit === 'g') {
    return [
      { label: '25 g', qty: 25, unit: 'g' },
      { label: '50 g', qty: 50, unit: 'g' },
      { label: '100 g', qty: 100, unit: 'g' },
      { label: '¼ kg (250g)', qty: 250, unit: 'g' },
      { label: '½ kg (500g)', qty: 500, unit: 'g' },
      { label: '1 kg', qty: 1, unit: 'kg' },
      { label: '2 kg', qty: 2, unit: 'kg' },
      { label: '5 kg', qty: 5, unit: 'kg' },
    ];
  }
  if (unit === 'L' || unit === 'ml') {
    return [
      { label: '50 ml', qty: 50, unit: 'ml' },
      { label: '100 ml', qty: 100, unit: 'ml' },
      { label: '250 ml', qty: 250, unit: 'ml' },
      { label: '500 ml', qty: 500, unit: 'ml' },
      { label: '1 L', qty: 1, unit: 'L' },
      { label: '2 L', qty: 2, unit: 'L' },
      { label: '5 L', qty: 5, unit: 'L' },
    ];
  }
  return [1, 2, 3, 4, 5, 6, 10].map((n) => ({
    label: `${n} ${formatUnit(unit, lang())}`,
    qty: n,
    unit,
  }));
}

function renderAddSheet(): string {
  if (!sheet) return '';
  const { product, qty, unit, note, isEditingExisting } = sheet;
  const cat = findCategory(product.categoryId);
  const catTitle = cat ? `${cat.nameEn} · ${cat.nameTe}` : '';
  const presets = getQtyPresets(unit);

  const isPresetMatch = (p: { qty: number; unit: Unit }) => {
    if (p.unit === unit && Math.abs(p.qty - qty) < 0.001) return true;
    // Match 0.25 kg == 250 g and 0.5 kg == 500 g
    if (p.unit === 'g' && unit === 'kg' && Math.abs(p.qty - qty * 1000) < 0.5) return true;
    if (p.unit === 'ml' && unit === 'L' && Math.abs(p.qty - qty * 1000) < 0.5) return true;
    return false;
  };

  return `
    <div class="backdrop" id="sheet-backdrop">
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Add product">
        <div class="sheet__handle"></div>
        <button class="sheet__close" id="sheet-close" aria-label="Close">${icons.close}</button>

        <div class="sheet__hero">
          <div class="sheet__emoji">${renderThumb(productImg(product.id, product.image), product.emoji, product.nameEn)}</div>
          <h2 class="sheet__title">${escapeHtml(product.nameTe)} — ${escapeHtml(product.nameEn)}</h2>
          <p class="sheet__subtitle">${escapeHtml(catTitle)}</p>
        </div>

        <label class="field-label">${t(lang(), 'Quick Select', 'త్వరిత ఎంపిక')}</label>
        <div class="qty-presets">
          ${presets
            .map(
              (p) => `
              <button
                type="button"
                class="qty-preset ${isPresetMatch(p) ? 'qty-preset--active' : ''}"
                data-preset-qty="${p.qty}"
                data-preset-unit="${p.unit}"
              >
                ${escapeHtml(p.label)}
              </button>
            `
            )
            .join('')}
        </div>

        <label class="field-label">${t(lang(), 'Custom Quantity', 'పరిమాణం')}</label>
        <div class="qty-row">
          <div class="stepper stepper--lg">
            <button class="stepper__btn" id="sheet-minus" aria-label="Decrease">${icons.minus}</button>
            <input class="stepper__input" id="sheet-qty" type="number" step="any" min="0.1" value="${formatQty(qty)}" />
            <button class="stepper__btn" id="sheet-plus" aria-label="Increase">${icons.plus}</button>
          </div>

          <select class="unit-select" id="sheet-unit" aria-label="Unit">
            ${UNIT_OPTIONS.map(
              (u) => `<option value="${u.value}" ${u.value === unit ? 'selected' : ''}>${u.en} (${u.te})</option>`
            ).join('')}
          </select>
        </div>

        <label class="field-label">${t(lang(), 'Brand (optional)', 'బ్రాండ్ (ఐచ్ఛికం)')}</label>
        <div class="brand-chips">
          <button type="button" class="brand-chip ${!sheet.brand ? 'brand-chip--active' : ''}" data-pick-brand="">
            ${t(lang(), 'Any', 'ఏదైనా')}
          </button>
          ${(product.brands || [])
            .map(
              (b) => `
              <button type="button" class="brand-chip ${sheet!.brand === b ? 'brand-chip--active' : ''}" data-pick-brand="${escapeHtml(b)}">
                ${escapeHtml(b)}
              </button>
            `
            )
            .join('')}
        </div>
        <div class="brand-add-row">
          <input class="text-input" id="sheet-new-brand" type="text" placeholder="${t(lang(), 'Add custom brand (saves for later)...', 'కొత్త బ్రాండ్ పేరు జోడించండి...')}" />
          <button type="button" class="btn btn--soft btn--sm" id="sheet-add-brand-btn">+ ${t(lang(), 'Save', 'సేవ్')}</button>
        </div>

        <div class="form-field">
          <label class="field-label" for="sheet-note">${t(lang(), 'Note (optional)', 'గమనిక (ఐచ్ఛికం)')}</label>
          <input class="text-input" id="sheet-note" type="text" placeholder="${t(lang(), 'e.g., pack size, fresh, loose...', 'ఉదా: ప్యాక్ సైజ్, తాజాది...')}" value="${escapeHtml(note)}" />
        </div>

        <button class="btn btn--primary btn--block" id="sheet-submit">
          ${icons.cart}
          ${isEditingExisting ? t(lang(), 'Update Item', 'అప్‌డేట్ చేయండి') : t(lang(), 'Add to List', 'జాబితాలో జోడించు')}
        </button>
      </div>
    </div>
  `;
}

/* ---------------- Modals ---------------- */

function renderModal(): string {
  if (modal.type === 'none') return '';

  if (modal.type === 'onboarding') {
    return `
      <div class="backdrop backdrop--center">
        <div class="modal" role="dialog" aria-modal="true">
          <div style="text-align:center;margin-bottom:14px">
            <div style="width:56px;height:56px;margin:0 auto 8px">${icons.leafLogo}</div>
            <h2 class="modal__title">Mana Sarukulu · మన సరుకులు</h2>
            <p class="modal__text" style="margin-bottom:0">Choose your preferred language<br/>మీ భాషను ఎంచుకోండి</p>
          </div>
          <div class="choice-list">
            <button class="choice-item ${lang() === 'both' ? 'choice-item--active' : ''}" data-pick-onboarding="both">
              <span>Telugu + English (తెలుగు + ఇంగ్లీష్)</span>
              ${lang() === 'both' ? icons.check : ''}
            </button>
            <button class="choice-item ${lang() === 'te' ? 'choice-item--active' : ''}" data-pick-onboarding="te">
              <span>తెలుగు మాత్రమే (Telugu only)</span>
              ${lang() === 'te' ? icons.check : ''}
            </button>
            <button class="choice-item ${lang() === 'en' ? 'choice-item--active' : ''}" data-pick-onboarding="en">
              <span>English only</span>
              ${lang() === 'en' ? icons.check : ''}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  if (modal.type === 'clear-list') {
    return `
      <div class="backdrop backdrop--center" id="modal-backdrop">
        <div class="modal" role="dialog" aria-modal="true">
          <h2 class="modal__title">${t(lang(), 'Clear entire list?', 'మొత్తం లిస్ట్ క్లియర్ చేయాలా?')}</h2>
          <p class="modal__text">${t(lang(), 'All items in your active list will be removed without saving to History.', 'ప్రస్తుత లిస్ట్‌లోని అన్ని వస్తువులు తొలగించబడతాయి.')}</p>
          <div class="modal__actions">
            <button class="btn btn--outline" data-close-modal="1">${t(lang(), 'Cancel', 'రద్దు')}</button>
            <button class="btn btn--danger" id="confirm-clear-list">${t(lang(), 'Clear List', 'క్లియర్ చేయి')}</button>
          </div>
        </div>
      </div>
    `;
  }

  if (modal.type === 'complete-trip') {
    const purchasedCount = data.activeList.filter((i) => i.purchased).length;
    return `
      <div class="backdrop backdrop--center" id="modal-backdrop">
        <div class="modal" role="dialog" aria-modal="true">
          <h2 class="modal__title">${t(lang(), 'Complete shopping trip?', 'కొనుగోలు పూర్తయిందా?')}</h2>
          <p class="modal__text">${t(lang(), 'This saves the trip to History and clears your active list.', 'ఈ లిస్ట్ చరిత్రలో సేవ్ అయి, ప్రస్తుత లిస్ట్ ఖాళీ అవుతుంది.')}</p>
          <label class="radio-option">
            <input type="radio" name="trip-mode" value="all" ${modal.mode === 'all' ? 'checked' : ''} />
            <span>${t(lang(), `Save all items (${data.activeList.length})`, `అన్ని వస్తువులు సేవ్ చేయండి (${data.activeList.length})`)}</span>
          </label>
          <label class="radio-option" style="${purchasedCount === 0 ? 'opacity:0.5' : ''}">
            <input type="radio" name="trip-mode" value="purchased" ${modal.mode === 'purchased' ? 'checked' : ''} ${purchasedCount === 0 ? 'disabled' : ''} />
            <span>${t(lang(), `Purchased items only (${purchasedCount})`, `కొన్న వస్తువులు మాత్రమే (${purchasedCount})`)}</span>
          </label>
          <div class="modal__actions" style="margin-top:14px">
            <button class="btn btn--outline" data-close-modal="1">${t(lang(), 'Cancel', 'రద్దు')}</button>
            <button class="btn btn--primary" id="confirm-complete-trip">${t(lang(), 'Save & Clear', 'సేవ్ & క్లియర్')}</button>
          </div>
        </div>
      </div>
    `;
  }

  if (modal.type === 'repeat-list') {
    const listId = modal.listId;
    return `
      <div class="backdrop backdrop--center" id="modal-backdrop">
        <div class="modal" role="dialog" aria-modal="true">
          <h2 class="modal__title">${t(lang(), 'Your active list has items', 'మీ ప్రస్తుత లిస్ట్‌లో వస్తువులు ఉన్నాయి')}</h2>
          <p class="modal__text">${t(lang(), 'Do you want to merge the previous list into it or replace it?', 'పాత లిస్ట్‌ను ప్రస్తుత లిస్ట్‌లో కలపాలా లేక మార్చాలా?')}</p>
          <div class="choice-list">
            <button class="btn btn--primary btn--block" data-repeat-apply="merge" data-list-id="${listId}">
              ${t(lang(), 'Merge with Current List', 'ప్రస్తుత లిస్ట్‌లో కలపండి')}
            </button>
            <button class="btn btn--outline btn--block" data-repeat-apply="replace" data-list-id="${listId}">
              ${t(lang(), 'Replace Current List', 'ప్రస్తుత లిస్ట్‌ను మార్చండి')}
            </button>
            <button class="btn btn--soft btn--block" data-close-modal="1">${t(lang(), 'Cancel', 'రద్దు')}</button>
          </div>
        </div>
      </div>
    `;
  }

  if (modal.type === 'language') {
    return `
      <div class="backdrop backdrop--center" id="modal-backdrop">
        <div class="modal" role="dialog" aria-modal="true">
          <h2 class="modal__title">${t(lang(), 'App Language', 'యాప్ భాష')}</h2>
          <div class="choice-list">
            <button class="choice-item ${lang() === 'both' ? 'choice-item--active' : ''}" data-set-lang="both">
              <span>Telugu + English</span>${lang() === 'both' ? icons.check : ''}
            </button>
            <button class="choice-item ${lang() === 'te' ? 'choice-item--active' : ''}" data-set-lang="te">
              <span>తెలుగు మాత్రమే</span>${lang() === 'te' ? icons.check : ''}
            </button>
            <button class="choice-item ${lang() === 'en' ? 'choice-item--active' : ''}" data-set-lang="en">
              <span>English only</span>${lang() === 'en' ? icons.check : ''}
            </button>
          </div>
          <button class="btn btn--outline btn--block" data-close-modal="1">${t(lang(), 'Close', 'మూసివేయి')}</button>
        </div>
      </div>
    `;
  }

  if (modal.type === 'text-size') {
    const cur = data.settings.textSize;
    return `
      <div class="backdrop backdrop--center" id="modal-backdrop">
        <div class="modal" role="dialog" aria-modal="true">
          <h2 class="modal__title">${t(lang(), 'Text Size', 'అక్షరాల పరిమాణం')}</h2>
          <div class="choice-list">
            <button class="choice-item ${cur === 'small' ? 'choice-item--active' : ''}" data-set-size="small">
              <span style="font-size:0.9rem">${t(lang(), 'Small', 'చిన్నది')}</span>${cur === 'small' ? icons.check : ''}
            </button>
            <button class="choice-item ${cur === 'medium' ? 'choice-item--active' : ''}" data-set-size="medium">
              <span>${t(lang(), 'Medium (Default)', 'మధ్యస్థం')}</span>${cur === 'medium' ? icons.check : ''}
            </button>
            <button class="choice-item ${cur === 'large' ? 'choice-item--active' : ''}" data-set-size="large">
              <span style="font-size:1.15rem">${t(lang(), 'Large', 'పెద్దది')}</span>${cur === 'large' ? icons.check : ''}
            </button>
          </div>
          <button class="btn btn--outline btn--block" data-close-modal="1">${t(lang(), 'Close', 'మూసివేయి')}</button>
        </div>
      </div>
    `;
  }

  if (modal.type === 'theme') {
    const cur = data.settings.theme;
    return `
      <div class="backdrop backdrop--center" id="modal-backdrop">
        <div class="modal" role="dialog" aria-modal="true">
          <h2 class="modal__title">${t(lang(), 'Theme', 'థీమ్')}</h2>
          <div class="choice-list">
            <button class="choice-item ${cur === 'light' ? 'choice-item--active' : ''}" data-set-theme="light">
              <span>☀️ ${t(lang(), 'Light (Warm Cream)', 'లైట్ (క్రీమ్)')}</span>${cur === 'light' ? icons.check : ''}
            </button>
            <button class="choice-item ${cur === 'dark' ? 'choice-item--active' : ''}" data-set-theme="dark">
              <span>🌙 ${t(lang(), 'Dark', 'డార్క్')}</span>${cur === 'dark' ? icons.check : ''}
            </button>
          </div>
          <button class="btn btn--outline btn--block" data-close-modal="1">${t(lang(), 'Close', 'మూసివేయి')}</button>
        </div>
      </div>
    `;
  }

  if (modal.type === 'manage-products') {
    const customProducts = data.products.filter((p) => p.isCustom);
    const customCats = data.categories.filter((c) => c.isCustom);
    return `
      <div class="backdrop backdrop--center" id="modal-backdrop">
        <div class="modal" role="dialog" aria-modal="true">
          <h2 class="modal__title">${t(lang(), 'Manage Products & Categories', 'వస్తువులు & విభాగాలు')}</h2>
          <div class="segmented" style="grid-template-columns:1fr 1fr">
            <button class="segmented__btn ${modal.tab === 'products' ? 'segmented__btn--active' : ''}" data-manage-tab="products">${t(lang(), 'Products', 'వస్తువులు')}</button>
            <button class="segmented__btn ${modal.tab === 'categories' ? 'segmented__btn--active' : ''}" data-manage-tab="categories">${t(lang(), 'Categories', 'విభాగాలు')}</button>
          </div>

          ${
            modal.tab === 'products'
              ? `
            <button class="btn btn--primary btn--block" style="margin-bottom:12px" data-open-modal="add-custom-product">+ ${t(lang(), 'Add Custom Product', 'కొత్త వస్తువు జోడించు')}</button>
            ${
              customProducts.length === 0
                ? `<p class="modal__text">${t(lang(), 'No custom products yet. Built-in catalogue has ' + data.products.length + ' items.', 'ఇంకా కొత్త వస్తువులు లేవు.')}</p>`
                : customProducts
                    .map(
                      (p) => `
                  <div class="manage-row">
                    <span>${p.emoji} <strong>${escapeHtml(p.nameTe)}</strong> · ${escapeHtml(p.nameEn)}</span>
                    <button class="row-del" data-delete-product="${p.id}" aria-label="Delete">${icons.trash}</button>
                  </div>
                `
                    )
                    .join('')
            }
          `
              : `
            <button class="btn btn--primary btn--block" style="margin-bottom:12px" data-open-modal="add-custom-category">+ ${t(lang(), 'Add Custom Category', 'కొత్త విభాగం జోడించు')}</button>
            ${
              customCats.length === 0
                ? `<p class="modal__text">${t(lang(), 'No custom categories yet. Built-in categories: ' + data.categories.length, 'ఇంకా కొత్త విభాగాలు లేవు.')}</p>`
                : customCats
                    .map(
                      (c) => `
                  <div class="manage-row">
                    <span>${c.icon} <strong>${escapeHtml(c.nameTe)}</strong> · ${escapeHtml(c.nameEn)}</span>
                    <button class="row-del" data-delete-cat="${c.id}" aria-label="Delete">${icons.trash}</button>
                  </div>
                `
                    )
                    .join('')
            }
          `
          }

          <button class="btn btn--outline btn--block" style="margin-top:14px" data-close-modal="1">${t(lang(), 'Close', 'మూసివేయి')}</button>
        </div>
      </div>
    `;
  }

  if (modal.type === 'add-custom-product') {
    return `
      <div class="backdrop backdrop--center" id="modal-backdrop">
        <div class="modal" role="dialog" aria-modal="true">
          <h2 class="modal__title">${t(lang(), 'Add Custom Product', 'కొత్త వస్తువు జోడించు')}</h2>
          <form id="form-custom-product">
            <div class="form-field">
              <label class="field-label">English Name *</label>
              <input class="text-input" name="nameEn" required placeholder="e.g., Ragi Malt" />
            </div>
            <div class="form-field">
              <label class="field-label">తెలుగు పేరు (Telugu Name)</label>
              <input class="text-input" name="nameTe" placeholder="ఉదా: రాగి మాల్ట్" />
            </div>
            <div class="form-field">
              <label class="field-label">${t(lang(), 'Category', 'విభాగం')}</label>
              <select class="select-input" name="categoryId">
                ${data.categories
                  .map((c) => `<option value="${c.id}">${c.icon} ${escapeHtml(c.nameEn)} (${escapeHtml(c.nameTe)})</option>`)
                  .join('')}
              </select>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <div class="form-field">
                <label class="field-label">${t(lang(), 'Default Qty', 'పరిమాణం')}</label>
                <input class="text-input" name="qty" type="number" step="any" min="0.1" value="1" />
              </div>
              <div class="form-field">
                <label class="field-label">${t(lang(), 'Unit', 'యూనిట్')}</label>
                <select class="select-input" name="unit">
                  ${UNIT_OPTIONS.map((u) => `<option value="${u.value}">${u.en}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="form-field">
              <label class="field-label">${t(lang(), 'Preferred Brands (optional, comma-separated)', 'బ్రాండ్‌లు (ఐచ్ఛికం)')}</label>
              <input class="text-input" name="brands" placeholder="e.g., Lalitha, Aashirvaad, MTR" />
            </div>
            <div class="form-field">
              <label class="field-label">Emoji</label>
              <input class="text-input" name="emoji" value="🛍️" maxlength="4" />
            </div>
            <div class="modal__actions">
              <button type="button" class="btn btn--outline" data-close-modal="1">${t(lang(), 'Cancel', 'రద్దు')}</button>
              <button type="submit" class="btn btn--primary">${t(lang(), 'Save & Add', 'సేవ్ చేయండి')}</button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  if (modal.type === 'add-custom-category') {
    return `
      <div class="backdrop backdrop--center" id="modal-backdrop">
        <div class="modal" role="dialog" aria-modal="true">
          <h2 class="modal__title">${t(lang(), 'Add Custom Category', 'కొత్త విభాగం జోడించు')}</h2>
          <form id="form-custom-category">
            <div class="form-field">
              <label class="field-label">English Name *</label>
              <input class="text-input" name="nameEn" required placeholder="e.g., Baby Care" />
            </div>
            <div class="form-field">
              <label class="field-label">తెలుగు పేరు (Telugu Name)</label>
              <input class="text-input" name="nameTe" placeholder="ఉదా: శిశు సంరక్షణ" />
            </div>
            <div class="form-field">
              <label class="field-label">Icon (Emoji)</label>
              <input class="text-input" name="icon" value="🧺" maxlength="4" />
            </div>
            <div class="modal__actions">
              <button type="button" class="btn btn--outline" data-close-modal="1">${t(lang(), 'Cancel', 'రద్దు')}</button>
              <button type="submit" class="btn btn--primary">${t(lang(), 'Save Category', 'సేవ్ చేయండి')}</button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  if (modal.type === 'backup') {
    return `
      <div class="backdrop backdrop--center" id="modal-backdrop">
        <div class="modal" role="dialog" aria-modal="true">
          <h2 class="modal__title">${t(lang(), 'Backup & Restore', 'బ్యాకప్ & రిస్టోర్')}</h2>
          <p class="modal__text">${t(lang(), 'Your data lives offline on this device. Export a JSON backup to keep it safe or move to another phone.', 'మీ డేటా ఈ ఫోన్‌లో ఆఫ్‌లైన్‌గా సేవ్ అవుతుంది. భద్రపరచడానికి బ్యాకప్ ఫైల్ డౌన్‌లోడ్ చేయండి.')}</p>
          <div class="choice-list">
            <button class="btn btn--primary btn--block" id="btn-export-backup">
              ${icons.download} ${t(lang(), 'Export Backup (JSON)', 'బ్యాకప్ డౌన్‌లోడ్')}
            </button>
            <label class="btn btn--soft btn--block" style="cursor:pointer">
              ${icons.upload} ${t(lang(), 'Restore from Backup', 'బ్యాకప్ రిస్టోర్ చేయండి')}
              <input id="input-import-backup" type="file" accept=".json,application/json" hidden />
            </label>
          </div>
          <button class="btn btn--outline btn--block" data-close-modal="1">${t(lang(), 'Close', 'మూసివేయి')}</button>
        </div>
      </div>
    `;
  }

  if (modal.type === 'about') {
    return `
      <div class="backdrop backdrop--center" id="modal-backdrop">
        <div class="modal" role="dialog" aria-modal="true">
          <div style="text-align:center;margin-bottom:10px">
            <div style="width:52px;height:52px;margin:0 auto 6px">${icons.leafLogo}</div>
            <h2 class="modal__title" style="margin-bottom:4px">Mana Sarukulu · మన సరుకులు</h2>
            <p class="modal__text" style="margin-bottom:8px">Version 1.0 · Offline-first PWA</p>
          </div>
          <p class="modal__text">${t(lang(), 'Prepare household grocery lists in Telugu or English, get smart suggestions from past trips, and share clean list images or text via WhatsApp.', 'తెలుగు లేదా ఇంగ్లీష్‌లో ఇంటి సరుకుల జాబితా తయారు చేసి, వాట్సాప్‌లో సులభంగా షేర్ చేయండి.')}</p>
          <button class="btn btn--primary btn--block" data-close-modal="1">${t(lang(), 'Close', 'మూసివేయి')}</button>
        </div>
      </div>
    `;
  }

  return '';
}

function renderToast(): string {
  if (!toast) return '';
  return `
    <div class="toast" role="status" aria-live="polite">
      <div class="toast__left">
        <span class="toast__check">${icons.check}</span>
        <span>${escapeHtml(toast.message)}</span>
      </div>
      ${toast.actionLabel ? `<button class="toast__action" id="toast-action-btn">${escapeHtml(toast.actionLabel)}</button>` : ''}
    </div>
  `;
}

/* ---------------- Main Render & Event Binding ---------------- */

function render() {
  applyThemeAndScale();

  // Preserve active input focus/caret for search inputs
  const activeId = document.activeElement?.id;
  const selStart = (document.activeElement as HTMLInputElement | null)?.selectionStart ?? null;

  let bodyHtml = '';
  switch (currentScreen) {
    case 'home':
      bodyHtml = renderHome();
      break;
    case 'catalogue':
      bodyHtml = renderCatalogue();
      break;
    case 'category':
      bodyHtml = renderCategoryScreen();
      break;
    case 'mylist':
      bodyHtml = renderMyList();
      break;
    case 'history':
      bodyHtml = renderHistory();
      break;
    case 'history-detail':
      bodyHtml = renderHistoryDetail();
      break;
    case 'share':
      bodyHtml = renderShare();
      break;
    case 'settings':
      bodyHtml = renderSettings();
      break;
  }

  appEl.innerHTML = bodyHtml + renderBottomNav() + renderAddSheet() + renderModal() + renderToast();
  bindEvents();

  if (activeId && ['home-search-input', 'cat-search-input', 'cat-prod-search-input'].includes(activeId)) {
    const el = document.getElementById(activeId) as HTMLInputElement | null;
    if (el) {
      el.focus();
      if (selStart !== null) {
        try {
          el.setSelectionRange(selStart, selStart);
        } catch {
          // ignore
        }
      }
    }
  }
}

function bindEvents() {
  // Navigation
  appEl.querySelectorAll<HTMLElement>('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.nav as Screen;
      navigate(target);
    });
  });

  // Search inputs
  const homeInput = document.getElementById('home-search-input') as HTMLInputElement | null;
  if (homeInput) {
    homeInput.addEventListener('input', () => {
      homeSearch = homeInput.value;
      render();
    });
  }
  const catInput = document.getElementById('cat-search-input') as HTMLInputElement | null;
  if (catInput) {
    catInput.addEventListener('input', () => {
      catSearch = catInput.value;
      render();
    });
  }
  const catProdInput = document.getElementById('cat-prod-search-input') as HTMLInputElement | null;
  if (catProdInput) {
    catProdInput.addEventListener('input', () => {
      catProductSearch = catProdInput.value;
      render();
    });
  }

  appEl.querySelectorAll<HTMLElement>('[data-clear-search]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const which = btn.dataset.clearSearch;
      if (which === 'home') homeSearch = '';
      if (which === 'cat') catSearch = '';
      if (which === 'catprod') catProductSearch = '';
      render();
    });
  });

  // Categories
  appEl.querySelectorAll<HTMLElement>('[data-open-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      catProductSearch = '';
      navigate('category', { categoryId: btn.dataset.openCat });
    });
  });

  // Open add sheet
  appEl.querySelectorAll<HTMLElement>('[data-open-sheet]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prod = data.products.find((p) => p.id === btn.dataset.openSheet);
      if (prod) openAddSheet(prod);
    });
  });

  // Edit existing list item via sheet
  appEl.querySelectorAll<HTMLElement>('[data-edit-item]').forEach((el) => {
    el.addEventListener('click', () => {
      const itemId = el.dataset.editItem!;
      const item = data.activeList.find((i) => i.productId === itemId);
      if (!item) return;
      const prod = data.products.find((p) => p.id === itemId) ?? {
        id: item.productId,
        categoryId: item.categoryId,
        nameEn: item.nameEn,
        nameTe: item.nameTe,
        emoji: item.emoji,
        defaultQty: item.qty,
        defaultUnit: item.unit,
      };
      openAddSheet(prod);
    });
  });

  // Quick add recommendation
  appEl.querySelectorAll<HTMLElement>('[data-quick-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prod = data.products.find((p) => p.id === btn.dataset.quickAdd);
      if (!prod) return;
      const qty = parseFloat(btn.dataset.qty || '') || prod.defaultQty;
      const unit = (btn.dataset.unit as Unit) || prod.defaultUnit;
      const note = btn.dataset.note || '';
      quickAddRecommendation(prod, qty, unit, note);
    });
  });

  // Dismiss recommendation
  appEl.querySelectorAll<HTMLElement>('[data-dismiss-rec]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      dismissRecommendation(btn.dataset.dismissRec!);
    });
  });

  // List controls
  appEl.querySelectorAll<HTMLElement>('[data-toggle-check]').forEach((btn) => {
    btn.addEventListener('click', () => togglePurchased(btn.dataset.toggleCheck!));
  });

  appEl.querySelectorAll<HTMLElement>('[data-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dir = parseInt(btn.dataset.step!, 10) as -1 | 1;
      stepItemQty(btn.dataset.itemId!, dir);
    });
  });

  appEl.querySelectorAll<HTMLElement>('[data-remove-item]').forEach((btn) => {
    btn.addEventListener('click', () => removeListItem(btn.dataset.removeItem!));
  });

  // History
  appEl.querySelectorAll<HTMLElement>('[data-open-history]').forEach((btn) => {
    btn.addEventListener('click', () => navigate('history-detail', { historyId: btn.dataset.openHistory }));
  });

  appEl.querySelectorAll<HTMLElement>('[data-delete-history]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.deleteHistory!;
      data.history = data.history.filter((h) => h.id !== id);
      void persist();
      navigate('history');
      showToast(t(lang(), 'History entry deleted', 'చరిత్ర తొలగించబడింది'));
    });
  });

  appEl.querySelectorAll<HTMLElement>('[data-toggle-hist-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleHistItem!;
      if (historySelection.has(id)) historySelection.delete(id);
      else historySelection.add(id);
      render();
    });
  });

  appEl.querySelectorAll<HTMLElement>('[data-copy-selected-history]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const h = data.history.find((x) => x.id === btn.dataset.copySelectedHistory);
      if (!h) return;
      for (const item of h.items) {
        if (!historySelection.has(item.productId)) continue;
        const prod = data.products.find((p) => p.id === item.productId) ?? {
          id: item.productId,
          categoryId: item.categoryId,
          nameEn: item.nameEn,
          nameTe: item.nameTe,
          emoji: item.emoji,
          defaultQty: item.qty,
          defaultUnit: item.unit,
        };
        upsertListItem(prod, item.qty, item.unit, item.note, 'merge');
      }
      const count = historySelection.size;
      historySelection.clear();
      navigate('mylist');
      showToast(t(lang(), `Added ${count} items to your list`, `${count} వస్తువులు జోడించబడ్డాయి`));
    });
  });

  appEl.querySelectorAll<HTMLElement>('[data-trigger-repeat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const listId = btn.dataset.triggerRepeat!;
      const h = data.history.find((x) => x.id === listId);
      if (!h) return;
      if (data.activeList.length === 0) {
        applyRepeatList(h, 'replace');
      } else {
        modal = { type: 'repeat-list', listId };
        render();
      }
    });
  });

  appEl.querySelectorAll<HTMLElement>('[data-repeat-apply]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const strategy = btn.dataset.repeatApply as 'merge' | 'replace';
      const h = data.history.find((x) => x.id === btn.dataset.listId);
      if (h) applyRepeatList(h, strategy);
    });
  });

  // Share preview
  appEl.querySelectorAll<HTMLElement>('[data-share-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      shareLang = btn.dataset.shareLang as LanguageMode;
      lastGeneratedBlobs = [];
      render();
    });
  });

  const btnShareImg = document.getElementById('btn-share-image');
  if (btnShareImg) {
    btnShareImg.addEventListener('click', async () => {
      if (shareBusy || data.activeList.length === 0) return;
      shareBusy = true;
      render();
      try {
        const blobs =
          lastGeneratedBlobs.length > 0
            ? lastGeneratedBlobs
            : await generateListImages(data.activeList, shareLang, Date.now());
        lastGeneratedBlobs = blobs;
        const result = await shareImagesOrFallback(blobs, shareLang, data.activeList);
        if (result === 'downloaded') {
          showToast(
            t(lang(), 'Image saved — share from WhatsApp', 'చిత్రం సేవ్ అయింది — వాట్సాప్‌లో పంపండి'),
            t(lang(), 'Send Text', 'టెక్స్ట్ పంపండి'),
            () => {
              void shareTextOrFallback(buildShareText(data.activeList, shareLang));
            }
          );
        } else if (result === 'shared') {
          showToast(t(lang(), 'Shared successfully!', 'విజయవంతంగా షేర్ చేయబడింది!'));
        }
      } catch {
        showToast(t(lang(), 'Could not create image. Try text share.', 'చిత్రం రూపొందలేదు. టెక్స్ట్ ప్రయత్నించండి.'));
      } finally {
        shareBusy = false;
        render();
      }
    });
  }

  const btnShareText = document.getElementById('btn-share-text');
  if (btnShareText) {
    btnShareText.addEventListener('click', async () => {
      const text = buildShareText(data.activeList, shareLang, Date.now());
      const res = await shareTextOrFallback(text);
      if (res === 'copied') {
        showToast(t(lang(), 'List text copied! Paste in WhatsApp.', 'టెక్స్ట్ కాపీ అయింది! వాట్సాప్‌లో పేస్ట్ చేయండి.'));
      } else if (res === 'shared') {
        showToast(t(lang(), 'Text shared!', 'టెక్స్ట్ షేర్ చేయబడింది!'));
      }
    });
  }

  const btnDownloadPng = document.getElementById('btn-download-png');
  if (btnDownloadPng) {
    btnDownloadPng.addEventListener('click', async () => {
      try {
        const blobs =
          lastGeneratedBlobs.length > 0
            ? lastGeneratedBlobs
            : await generateListImages(data.activeList, shareLang, Date.now());
        lastGeneratedBlobs = blobs;
        downloadBlobs(blobs);
        showToast(t(lang(), 'PNG image downloaded', 'PNG చిత్రం డౌన్‌లోడ్ అయింది'));
      } catch {
        showToast(t(lang(), 'Download failed', 'డౌన్‌లోడ్ కాలేదు'));
      }
    });
  }

  // Sheet events
  const sheetBackdrop = document.getElementById('sheet-backdrop');
  if (sheetBackdrop) {
    sheetBackdrop.addEventListener('click', (e) => {
      if (e.target === sheetBackdrop) {
        sheet = null;
        render();
      }
    });
  }
  const sheetClose = document.getElementById('sheet-close');
  if (sheetClose) {
    sheetClose.addEventListener('click', () => {
      sheet = null;
      render();
    });
  }
  const sheetQtyInput = document.getElementById('sheet-qty') as HTMLInputElement | null;
  const sheetUnitSelect = document.getElementById('sheet-unit') as HTMLSelectElement | null;
  const sheetNoteInput = document.getElementById('sheet-note') as HTMLInputElement | null;

  if (sheet && sheetUnitSelect) {
    sheetUnitSelect.addEventListener('change', () => {
      if (!sheet) return;
      sheet.unit = sheetUnitSelect.value as Unit;
      render();
    });
  }
  appEl.querySelectorAll<HTMLElement>('[data-preset-qty]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!sheet) return;
      sheet.qty = parseFloat(btn.dataset.presetQty || '1') || 1;
      sheet.unit = (btn.dataset.presetUnit as Unit) || sheet.unit;
      render();
    });
  });
  if (sheet && sheetQtyInput) {
    sheetQtyInput.addEventListener('input', () => {
      if (!sheet) return;
      const val = parseFloat(sheetQtyInput.value);
      if (!Number.isNaN(val) && val > 0) sheet.qty = val;
    });
  }
  if (sheet && sheetNoteInput) {
    sheetNoteInput.addEventListener('input', () => {
      if (!sheet) return;
      sheet.note = sheetNoteInput.value;
    });
  }
  const sheetMinus = document.getElementById('sheet-minus');
  if (sheetMinus && sheet) {
    sheetMinus.addEventListener('click', () => {
      if (!sheet) return;
      const meta = getUnitMeta(sheet.unit);
      sheet.qty = Math.max(meta.min, Math.round((sheet.qty - meta.step) * 100) / 100);
      if (sheetQtyInput) sheetQtyInput.value = formatQty(sheet.qty);
    });
  }
  const sheetPlus = document.getElementById('sheet-plus');
  if (sheetPlus && sheet) {
    sheetPlus.addEventListener('click', () => {
      if (!sheet) return;
      const meta = getUnitMeta(sheet.unit);
      sheet.qty = Math.round((sheet.qty + meta.step) * 100) / 100;
      if (sheetQtyInput) sheetQtyInput.value = formatQty(sheet.qty);
    });
  }
  appEl.querySelectorAll<HTMLElement>('[data-pick-brand]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!sheet) return;
      const picked = btn.dataset.pickBrand || '';
      sheet.brand = sheet.brand === picked ? '' : picked;
      render();
    });
  });

  const addBrandBtn = document.getElementById('sheet-add-brand-btn');
  const newBrandInput = document.getElementById('sheet-new-brand') as HTMLInputElement | null;
  if (addBrandBtn && newBrandInput && sheet) {
    addBrandBtn.addEventListener('click', () => {
      if (!sheet) return;
      const val = newBrandInput.value.trim();
      if (!val) return;
      const targetProd = data.products.find((p) => p.id === sheet!.product.id);
      if (targetProd) {
        if (!targetProd.brands) targetProd.brands = [];
        if (!targetProd.brands.includes(val)) {
          targetProd.brands.push(val);
        }
        sheet.product = targetProd;
      }
      sheet.brand = val;
      void persist();
      render();
      showToast(`${t(lang(), 'Brand saved', 'బ్రాండ్ సేవ్ అయింది')}: ${val}`);
    });
  }

  const sheetSubmit = document.getElementById('sheet-submit');
  if (sheetSubmit && sheet) {
    sheetSubmit.addEventListener('click', () => {
      if (!sheet) return;
      const q = parseFloat(sheetQtyInput?.value || '') || sheet.qty;
      const u = (sheetUnitSelect?.value as Unit) || sheet.unit;
      const note = sheetNoteInput?.value ?? sheet.note;
      const brand = sheet.brand || '';
      const wasEditing = sheet.isEditingExisting;
      const prod = sheet.product;
      upsertListItem(prod, q, u, note, wasEditing ? 'replace' : 'merge', brand);
      sheet = null;
      showToast(
        wasEditing
          ? t(lang(), 'Item updated!', 'అప్‌డేట్ చేయబడింది!')
          : t(lang(), 'Added to your list!', 'మీ జాబితాలో జోడించబడింది!')
      );
    });
  }

  // Modal openers & closers
  appEl.querySelectorAll<HTMLElement>('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.openModal!;
      if (m === 'clear-list') modal = { type: 'clear-list' };
      else if (m === 'complete-trip') modal = { type: 'complete-trip', mode: 'all' };
      else if (m === 'language') modal = { type: 'language' };
      else if (m === 'text-size') modal = { type: 'text-size' };
      else if (m === 'theme') modal = { type: 'theme' };
      else if (m === 'manage-products') modal = { type: 'manage-products', tab: 'products' };
      else if (m === 'add-custom-product') modal = { type: 'add-custom-product' };
      else if (m === 'add-custom-category') modal = { type: 'add-custom-category' };
      else if (m === 'backup') modal = { type: 'backup' };
      else if (m === 'about') modal = { type: 'about' };
      render();
    });
  });

  appEl.querySelectorAll<HTMLElement>('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modal = { type: 'none' };
      render();
    });
  });

  const modalBackdrop = document.getElementById('modal-backdrop');
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) {
        modal = { type: 'none' };
        render();
      }
    });
  }

  // Onboarding language pick
  appEl.querySelectorAll<HTMLElement>('[data-pick-onboarding]').forEach((btn) => {
    btn.addEventListener('click', () => {
      data.settings.language = btn.dataset.pickOnboarding as LanguageMode;
      data.settings.onboardingDone = true;
      void persist();
      modal = { type: 'none' };
      render();
    });
  });

  // Clear list confirm
  const confirmClear = document.getElementById('confirm-clear-list');
  if (confirmClear) {
    confirmClear.addEventListener('click', () => {
      data.activeList = [];
      void persist();
      modal = { type: 'none' };
      showToast(t(lang(), 'List cleared', 'లిస్ట్ క్లియర్ అయింది'));
    });
  }

  // Complete trip
  appEl.querySelectorAll<HTMLInputElement>('input[name="trip-mode"]').forEach((r) => {
    r.addEventListener('change', () => {
      if (modal.type === 'complete-trip') {
        modal.mode = r.value as 'all' | 'purchased';
      }
    });
  });
  const confirmComplete = document.getElementById('confirm-complete-trip');
  if (confirmComplete && modal.type === 'complete-trip') {
    confirmComplete.addEventListener('click', () => {
      const mode = modal.type === 'complete-trip' ? modal.mode : 'all';
      const itemsToSave =
        mode === 'purchased' ? data.activeList.filter((i) => i.purchased) : [...data.activeList];
      if (itemsToSave.length > 0) {
        data.history.unshift({
          id: `trip-${Date.now()}`,
          title: t(lang(), 'Grocery Trip', 'సరుకుల కొనుగోలు'),
          createdAt: Date.now(),
          items: itemsToSave.map((i) => ({ ...i })),
        });
      }
      data.activeList = [];
      void persist();
      modal = { type: 'none' };
      navigate('history');
      showToast(t(lang(), 'Trip saved to History!', 'చరిత్రలో సేవ్ చేయబడింది!'));
    });
  }

  // Settings choices
  appEl.querySelectorAll<HTMLElement>('[data-set-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      data.settings.language = btn.dataset.setLang as LanguageMode;
      void persist();
      modal = { type: 'none' };
      render();
    });
  });
  appEl.querySelectorAll<HTMLElement>('[data-set-size]').forEach((btn) => {
    btn.addEventListener('click', () => {
      data.settings.textSize = btn.dataset.setSize as TextSize;
      void persist();
      modal = { type: 'none' };
      render();
    });
  });
  appEl.querySelectorAll<HTMLElement>('[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      data.settings.theme = btn.dataset.setTheme as ThemeMode;
      void persist();
      modal = { type: 'none' };
      render();
    });
  });

  // Manage Products / Categories tabs
  appEl.querySelectorAll<HTMLElement>('[data-manage-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modal = { type: 'manage-products', tab: btn.dataset.manageTab as 'products' | 'categories' };
      render();
    });
  });
  appEl.querySelectorAll<HTMLElement>('[data-delete-product]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.deleteProduct!;
      data.products = data.products.filter((p) => p.id !== id);
      void persist();
      render();
    });
  });
  appEl.querySelectorAll<HTMLElement>('[data-delete-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.deleteCat!;
      data.categories = data.categories.filter((c) => c.id !== id);
      void persist();
      render();
    });
  });

  // Add Custom Product form
  const prodForm = document.getElementById('form-custom-product') as HTMLFormElement | null;
  if (prodForm) {
    prodForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(prodForm);
      const nameEn = String(fd.get('nameEn') || '').trim();
      if (!nameEn) return;
      const nameTe = String(fd.get('nameTe') || '').trim() || nameEn;
      const categoryId = String(fd.get('categoryId') || 'other');
      const qty = Math.max(0.1, parseFloat(String(fd.get('qty') || '1')) || 1);
      const unit = (fd.get('unit') as Unit) || 'pkt';
      const emoji = String(fd.get('emoji') || '🛍️').trim() || '🛍️';
      const brandsRaw = String(fd.get('brands') || '');
      const brands = brandsRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const newProd: Product = {
        id: `custom-${Date.now()}`,
        categoryId,
        nameEn,
        nameTe,
        emoji,
        defaultQty: qty,
        defaultUnit: unit,
        brands: brands.length > 0 ? brands : undefined,
        isCustom: true,
      };
      data.products.unshift(newProd);
      void persist();
      modal = { type: 'none' };
      openAddSheet(newProd);
    });
  }

  // Add Custom Category form
  const catForm = document.getElementById('form-custom-category') as HTMLFormElement | null;
  if (catForm) {
    catForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(catForm);
      const nameEn = String(fd.get('nameEn') || '').trim();
      if (!nameEn) return;
      const nameTe = String(fd.get('nameTe') || '').trim() || nameEn;
      const icon = String(fd.get('icon') || '🧺').trim() || '🧺';

      data.categories.push({
        id: `cat-${Date.now()}`,
        nameEn,
        nameTe,
        icon,
        tint: '#eaf1e4',
        isCustom: true,
        sortOrder: data.categories.length + 1,
      });
      void persist();
      modal = { type: 'manage-products', tab: 'categories' };
      showToast(t(lang(), 'Category added!', 'విభాగం జోడించబడింది!'));
    });
  }

  // Backup Export / Import
  const exportBtn = document.getElementById('btn-export-backup');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const backup = buildBackup(data);
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mana-sarukulu-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      showToast(t(lang(), 'Backup exported!', 'బ్యాకప్ డౌన్‌లోడ్ అయింది!'));
    });
  }

  const importInput = document.getElementById('input-import-backup') as HTMLInputElement | null;
  if (importInput) {
    importInput.addEventListener('change', async () => {
      const file = importInput.files?.[0];
      if (!file) return;
      const text = await file.text();
      const restored = parseBackup(text);
      if (!restored) {
        showToast(t(lang(), 'Invalid backup file', 'చెల్లని బ్యాకప్ ఫైల్'));
        return;
      }
      data = restored;
      await persist();
      modal = { type: 'none' };
      render();
      showToast(t(lang(), 'Backup restored!', 'డేటా రిస్టోర్ చేయబడింది!'));
    });
  }

  // Toast action
  const toastBtn = document.getElementById('toast-action-btn');
  if (toastBtn && toast?.onAction) {
    const fn = toast.onAction;
    toastBtn.addEventListener('click', () => {
      toast = null;
      fn();
    });
  }
}

/* ---------------- Boot & Service Worker ---------------- */

async function boot() {
  data = await loadAppData();
  shareLang = data.settings.shareLanguage || 'both';
  if (!data.settings.onboardingDone) {
    modal = { type: 'onboarding' };
  }
  render();

  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => undefined);
    });
  }
}

void boot();
