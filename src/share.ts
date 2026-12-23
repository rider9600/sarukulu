import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { formatQty, formatShortDate, formatUnit } from './i18n';
import type { LanguageMode, ListItem } from './types';

function formatItemLabel(item: ListItem, lang: LanguageMode): string {
  if (lang === 'te') return item.nameTe || item.nameEn;
  if (lang === 'en') return item.nameEn || item.nameTe;
  if (item.nameTe && item.nameEn && item.nameTe !== item.nameEn) {
    return `${item.nameTe} (${item.nameEn})`;
  }
  return item.nameEn || item.nameTe;
}

export function buildShareText(items: ListItem[], lang: LanguageMode, dateTs = Date.now()): string {
  const dateStr = formatShortDate(dateTs);
  const title =
    lang === 'te'
      ? 'మన సరుకుల లిస్ట్'
      : lang === 'en'
        ? 'Shopping List — Mana Sarukulu'
        : 'మన సరుకుల లిస్ట్ / Shopping List';

  const lines: string[] = [title, `📅 ${dateStr}`, ''];

  items.forEach((item, idx) => {
    const label = formatItemLabel(item, lang);
    const qty = `${formatQty(item.qty)} ${formatUnit(item.unit, lang)}`;
    const details = [item.brand?.trim(), item.note?.trim()].filter(Boolean).join(' · ');
    const notePart = details ? ` — ${details}` : '';
    lines.push(`${idx + 1}. ${label} : ${qty}${notePart}`);
  });

  lines.push('');
  const totalLabel =
    lang === 'te'
      ? `మొత్తం వస్తువులు: ${items.length}`
      : lang === 'en'
        ? `Total Items: ${items.length}`
        : `Total Items / మొత్తం: ${items.length}`;
  lines.push(totalLabel);
  return lines.join('\n');
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawLeafCluster(ctx: CanvasRenderingContext2D, x: number, y: number, flipX: number, flipY: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX, flipY);

  ctx.fillStyle = '#a6cf7c';
  ctx.beginPath();
  ctx.ellipse(26, 22, 22, 9, -0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#6da64a';
  ctx.beginPath();
  ctx.ellipse(54, 14, 18, 8, -0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#89bc63';
  ctx.beginPath();
  ctx.ellipse(16, 52, 18, 8, -1.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#538c34';
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(30, 12, 58, 12);
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(14, 28, 16, 54);
  ctx.stroke();

  ctx.restore();
}

/**
 * Generates one or more high-resolution PNG blobs for the shopping list
 * so long lists paginate cleanly at the exact same readable text size.
 */
export async function generateListImages(
  items: ListItem[],
  lang: LanguageMode,
  dateTs = Date.now()
): Promise<Blob[]> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed with fallback fonts
    }
  }

  const ROWS_PER_PAGE = 12;
  const pages: ListItem[][] = [];
  for (let i = 0; i < items.length; i += ROWS_PER_PAGE) {
    pages.push(items.slice(i, i + ROWS_PER_PAGE));
  }
  if (pages.length === 0) pages.push([]);

  const totalPages = pages.length;
  const dateStr = formatShortDate(dateTs);
  const width = 900;
  const margin = 44;
  const rowHeight = 76;
  const fontFamily = `"Noto Sans Telugu", "Plus Jakarta Sans", system-ui, sans-serif`;

  const blobs: Blob[] = [];

  for (let pIdx = 0; pIdx < totalPages; pIdx++) {
    const pageItems = pages[pIdx];
    const headerHeight = 205;
    const tableHeaderHeight = 64;
    const bodyHeight = Math.max(1, pageItems.length) * rowHeight;
    const footerHeight = 112;
    const height = margin * 2 + headerHeight + tableHeaderHeight + bodyHeight + footerHeight;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    // Outer background
    ctx.fillStyle = '#efe9dc';
    ctx.fillRect(0, 0, width, height);

    // Card surface
    const cardX = margin;
    const cardY = margin;
    const cardW = width - margin * 2;
    const cardH = height - margin * 2;

    ctx.save();
    ctx.shadowColor = 'rgba(30, 50, 25, 0.12)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
    ctx.fillStyle = '#fbf7ef';
    ctx.fill();
    ctx.restore();

    // Subtle border
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
    ctx.strokeStyle = '#d9dfc9';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Clip decorative leaves inside card
    ctx.save();
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
    ctx.clip();
    drawLeafCluster(ctx, cardX + 6, cardY + 6, 1, 1);
    drawLeafCluster(ctx, cardX + cardW - 6, cardY + 6, -1, 1);
    drawLeafCluster(ctx, cardX + 6, cardY + cardH - 6, 1, -1);
    drawLeafCluster(ctx, cardX + cardW - 6, cardY + cardH - 6, -1, -1);
    ctx.restore();

    // Title
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const primaryTitle =
      lang === 'en' ? 'Shopping List' : 'మన సరుకుల లిస్ట్';
    const subTitle =
      lang === 'te' ? 'మన సరుకులు' : lang === 'en' ? 'Mana Sarukulu' : 'Shopping List';

    ctx.fillStyle = '#1b6d24';
    ctx.font = `700 44px ${fontFamily}`;
    ctx.fillText(primaryTitle, width / 2, cardY + 74);

    ctx.fillStyle = '#2c372c';
    ctx.font = `600 26px ${fontFamily}`;
    ctx.fillText(subTitle, width / 2, cardY + 122);

    ctx.fillStyle = '#4a5649';
    ctx.font = `600 24px ${fontFamily}`;
    const pageSuffix = totalPages > 1 ? `  ·  Page ${pIdx + 1}/${totalPages}` : '';
    ctx.fillText(`📅 ${dateStr}${pageSuffix}`, width / 2, cardY + 166);

    // Table header
    const tableX = cardX + 42;
    const tableW = cardW - 84;
    const thY = cardY + headerHeight;

    drawRoundedRect(ctx, tableX, thY, tableW, tableHeaderHeight, 14);
    ctx.fillStyle = '#1e7428';
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = `700 26px ${fontFamily}`;
    ctx.textAlign = 'left';
    const colItem =
      lang === 'te' ? 'సరుకు' : lang === 'en' ? 'Item' : 'సరుకు / Item';
    const colQty =
      lang === 'te' ? 'పరిమాణం' : lang === 'en' ? 'Quantity' : 'Quantity';
    ctx.fillText(colItem, tableX + 26, thY + tableHeaderHeight / 2);

    ctx.textAlign = 'right';
    ctx.fillText(colQty, tableX + tableW - 26, thY + tableHeaderHeight / 2);

    // Rows
    pageItems.forEach((item, idx) => {
      const rY = thY + tableHeaderHeight + idx * rowHeight;
      if (idx % 2 === 1) {
        ctx.fillStyle = '#f2f5eb';
        ctx.fillRect(tableX, rY, tableW, rowHeight);
      }

      const label = formatItemLabel(item, lang);
      const qtyText = `${formatQty(item.qty)} ${formatUnit(item.unit, lang)}`;
      const detailsText = [item.brand?.trim(), item.note?.trim()].filter(Boolean).join(' · ');
      const hasNote = Boolean(detailsText);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#1d241d';
      ctx.font = `600 26px ${fontFamily}`;
      const maxLabelWidth = tableW - 220;
      let display = label;
      if (ctx.measureText(display).width > maxLabelWidth) {
        while (display.length > 4 && ctx.measureText(display + '…').width > maxLabelWidth) {
          display = display.slice(0, -1);
        }
        display += '…';
      }
      ctx.fillText(display, tableX + 24, hasNote ? rY + 28 : rY + rowHeight / 2);

      if (hasNote) {
        ctx.fillStyle = '#5c6b5a';
        ctx.font = `400 20px ${fontFamily}`;
        ctx.fillText(detailsText, tableX + 24, rY + 56);
      }

      ctx.textAlign = 'right';
      ctx.fillStyle = '#1e7428';
      ctx.font = `700 26px ${fontFamily}`;
      ctx.fillText(qtyText, tableX + tableW - 24, rY + rowHeight / 2);

      // Divider
      ctx.strokeStyle = '#dde3d1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(tableX + 12, rY + rowHeight);
      ctx.lineTo(tableX + tableW - 12, rY + rowHeight);
      ctx.stroke();
    });

    // Footer
    const footY = thY + tableHeaderHeight + bodyHeight + 52;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1d241d';
    ctx.font = `700 28px ${fontFamily}`;
    const totalLabel =
      lang === 'te'
        ? `🛒 మొత్తం వస్తువులు: ${items.length}`
        : lang === 'en'
          ? `🛒 Total Items: ${items.length}`
          : `🛒 Total Items: ${items.length}`;
    ctx.fillText(totalLabel, width / 2, footY);

    ctx.fillStyle = '#6c7a69';
    ctx.font = `500 18px ${fontFamily}`;
    ctx.fillText('Mana Sarukulu · మన సరుకులు', width / 2, footY + 34);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Could not generate image'))),
        'image/png'
      );
    });
    blobs.push(blob);
  }

  return blobs;
}

export function downloadBlobs(blobs: Blob[], baseName = 'mana-sarukulu-list') {
  blobs.forEach((blob, idx) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = blobs.length > 1 ? `${baseName}-page-${idx + 1}.png` : `${baseName}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  });
}

export type ShareResult = 'shared' | 'downloaded' | 'copied' | 'cancelled' | 'error';

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image data'));
    reader.onload = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.readAsDataURL(blob);
  });
}

export async function shareImagesOrFallback(blobs: Blob[], lang: LanguageMode, items: ListItem[]): Promise<ShareResult> {
  const title = lang === 'te' ? 'మన సరుకుల లిస్ట్' : 'Mana Sarukulu Shopping List';
  const text = lang === 'te' ? 'మన సరుకుల లిస్ట్' : 'Shopping List';

  // Native Android / iOS sharing via Capacitor
  if (Capacitor.isNativePlatform()) {
    try {
      const uris: string[] = [];
      for (let idx = 0; idx < blobs.length; idx++) {
        const base64Data = await blobToBase64(blobs[idx]);
        const fileName =
          blobs.length > 1
            ? `mana-sarukulu-page-${idx + 1}.png`
            : 'mana-sarukulu-list.png';
        const saved = await Filesystem.writeFile({
          path: fileName,
          data: base64Data,
          directory: Directory.Cache,
        });
        uris.push(saved.uri);
      }
      await Share.share({
        title,
        text,
        files: uris,
        dialogTitle: lang === 'te' ? 'వాట్సాప్‌లో షేర్ చేయండి' : 'Share Shopping List',
      });
      return 'shared';
    } catch (err) {
      if (String((err as Error)?.message || '').toLowerCase().includes('cancel')) {
        return 'cancelled';
      }
      // Fall through to browser fallback below
    }
  }

  const files = blobs.map(
    (blob, idx) =>
      new File([blob], blobs.length > 1 ? `mana-sarukulu-page-${idx + 1}.png` : 'mana-sarukulu-list.png', {
        type: 'image/png',
      })
  );

  if (navigator.share && navigator.canShare && navigator.canShare({ files })) {
    try {
      await navigator.share({
        title,
        text,
        files,
      });
      return 'shared';
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return 'cancelled';
    }
  }

  // Fallback: download PNG(s) so user can send on WhatsApp
  downloadBlobs(blobs);
  void items;
  return 'downloaded';
}

export async function shareTextOrFallback(text: string): Promise<ShareResult> {
  if (Capacitor.isNativePlatform()) {
    try {
      await Share.share({
        title: 'Mana Sarukulu · మన సరుకులు',
        text,
        dialogTitle: 'Share Shopping List',
      });
      return 'shared';
    } catch (err) {
      if (String((err as Error)?.message || '').toLowerCase().includes('cancel')) {
        return 'cancelled';
      }
    }
  }

  if (navigator.share) {
    try {
      await navigator.share({
        title: 'Mana Sarukulu · మన సరుకులు',
        text,
      });
      return 'shared';
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return 'cancelled';
    }
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return 'copied';
    } catch {
      // fall through
    }
  }

  return 'error';
}
