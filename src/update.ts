import { Capacitor } from '@capacitor/core';

export const CURRENT_VERSION_CODE = 1;
export const CURRENT_VERSION_NAME = '1.0';
const VERSION_URL = 'https://rider9600.github.io/sarukulu/version.json';

export interface RemoteVersion {
  versionCode: number;
  versionName: string;
  apkUrl: string;
  notes?: string;
}

export async function checkForUpdate(): Promise<RemoteVersion | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  try {
    const res = await fetch(`${VERSION_URL}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const remote = (await res.json()) as Partial<RemoteVersion>;
    if (
      typeof remote.versionCode !== 'number' ||
      typeof remote.versionName !== 'string' ||
      typeof remote.apkUrl !== 'string'
    ) {
      return null;
    }
    if (remote.versionCode > CURRENT_VERSION_CODE) {
      return {
        versionCode: remote.versionCode,
        versionName: remote.versionName,
        apkUrl: remote.apkUrl,
        notes: remote.notes || '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function shouldAutoCheckUpdate(): boolean {
  return Capacitor.isNativePlatform();
}
