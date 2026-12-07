declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
  }
}

const SUBSCRIBE_FIRED_KEY = 'rehan_dubai_tg_subscribe_sent';

export function isTelegramUrlConfigured(url: string): boolean {
  return (
    url.startsWith('https://t.me/') &&
    !url.includes('YOUR_TELEGRAM_INVITE_LINK')
  );
}

/**
 * Converts a standard https://t.me/... link into a native tg:// deep link
 * so Facebook / Instagram In-App Browsers on mobile launch the Telegram app directly.
 */
export function buildTelegramDeepLink(httpsUrl: string): string | null {
  try {
    const parsed = new URL(httpsUrl);
    if (parsed.hostname !== 't.me' && parsed.hostname !== 'telegram.me') {
      return null;
    }

    const cleanPath = parsed.pathname.replace(/^\/+/, '');
    if (!cleanPath) {
      return null;
    }

    if (cleanPath.startsWith('+')) {
      const inviteCode = encodeURIComponent(cleanPath.slice(1));
      return `tg://join?invite=${inviteCode}`;
    }

    if (cleanPath.startsWith('joinchat/')) {
      const inviteCode = encodeURIComponent(cleanPath.replace('joinchat/', ''));
      return `tg://join?invite=${inviteCode}`;
    }

    const domain = encodeURIComponent(cleanPath.split('/')[0]);
    return `tg://resolve?domain=${domain}`;
  } catch {
    return null;
  }
}

export function isMobileOrInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /Android|iPhone|iPad|iPod|FBAN|FBAV|Instagram|Line|MicroMessenger/i.test(
    ua
  );
}

/**
 * Fires Meta Pixel 'Subscribe' strictly upon genuine user click on the Telegram CTA.
 * Deduplicated per browser session so repeat clicks do not inflate ad metrics.
 */
export function trackTelegramSubscribe(buttonPosition: string): boolean {
  if (typeof window === 'undefined') return false;

  try {
    const alreadySent = window.sessionStorage.getItem(SUBSCRIBE_FIRED_KEY);
    if (alreadySent === '1') {
      return false;
    }

    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Subscribe', {
        content_name: 'REHAN DUBAI Free Telegram',
        content_category: 'Football Match Analysis',
        cta_position: buttonPosition,
      });
      window.sessionStorage.setItem(SUBSCRIBE_FIRED_KEY, '1');
      return true;
    }
  } catch {
    // Ignore storage/pixel blockers gracefully
  }

  return false;
}
