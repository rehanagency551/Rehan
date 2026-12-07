import { useState } from 'react';
import { Send } from 'lucide-react';
import { CountdownTimer } from './components/CountdownTimer';
import { SITE_CONFIG } from './config';
import {
  buildTelegramDeepLink,
  isMobileOrInAppBrowser,
  isTelegramUrlConfigured,
  trackTelegramSubscribe,
} from './lib/pixel';

export default function App() {
  const [imageError, setImageError] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [configWarning, setConfigWarning] = useState(false);

  const isEmbedded = (() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  })();

  const handleJoinTelegram = (e?: React.MouseEvent<HTMLElement>) => {
    const configured = isTelegramUrlConfigured(SITE_CONFIG.telegramUrl);
    if (!configured) {
      e?.preventDefault();
      setConfigWarning(true);
      return;
    }

    setConfigWarning(false);

    // Fire Meta Pixel 'Subscribe' strictly on genuine click (not on page load)
    trackTelegramSubscribe('hero');

    // Inside iframe previews (like AI Studio), let the <a target="_blank"> navigate cleanly
    // so t.me X-Frame-Options does not block the preview frame.
    if (isEmbedded) {
      return;
    }

    e?.preventDefault();
    if (isOpening) return;
    setIsOpening(true);

    const httpsUrl = SITE_CONFIG.telegramUrl;
    const deepLink = buildTelegramDeepLink(httpsUrl);
    const useMobileDeepLink = isMobileOrInAppBrowser() && deepLink !== null;

    // Give Meta Pixel beacon 350ms to flush cleanly before leaving the page
    window.setTimeout(() => {
      if (useMobileDeepLink && deepLink) {
        let appOpened = false;

        const markOpened = () => {
          if (document.hidden) {
            appOpened = true;
            setIsOpening(false);
            window.clearTimeout(fallbackTimer);
            document.removeEventListener('visibilitychange', markOpened);
          }
        };

        document.addEventListener('visibilitychange', markOpened);

        const fallbackTimer = window.setTimeout(() => {
          document.removeEventListener('visibilitychange', markOpened);
          if (!appOpened) {
            setIsOpening(false);
            window.location.assign(httpsUrl);
          }
        }, 900);

        window.location.href = deepLink;
      } else {
        setIsOpening(false);
        window.location.assign(httpsUrl);
      }
    }, 350);
  };

  return (
    <main className="min-h-screen w-full bg-white text-[#0F172A] flex flex-col items-center justify-center px-5 py-8">
      <section className="w-full max-w-lg flex flex-col items-center text-center">
        {/* Circular Profile Photo */}
        <div className="w-40 h-40 sm:w-44 sm:h-44 rounded-full overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
          {!imageError ? (
            <img
              src={SITE_CONFIG.profileImage}
              alt="REHAN DUBAI"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-slate-900 text-white font-display text-3xl font-bold tracking-tight">
              RD
            </div>
          )}
        </div>

        {/* Brand Name */}
        <h1 className="mt-5 font-display text-[30px] sm:text-[34px] font-bold tracking-tight text-[#3B0A35]">
          {SITE_CONFIG.brandName}
        </h1>

        {/* Primary Telegram CTA */}
        <div className="mt-5 w-full max-w-md">
          <a
            href={SITE_CONFIG.telegramUrl}
            target={isEmbedded ? '_blank' : undefined}
            rel={isEmbedded ? 'noopener noreferrer' : undefined}
            onClick={handleJoinTelegram}
            className="w-full min-h-[54px] px-7 py-3.5 rounded-full bg-[#0077C8] hover:bg-[#0066AD] active:scale-[0.99] text-white font-display text-lg sm:text-xl font-medium tracking-wide transition-all duration-150 flex items-center justify-center gap-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0077C8]"
          >
            <Send className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">
              {isOpening ? 'টেলিগ্রামে নেওয়া হচ্ছে...' : SITE_CONFIG.ctaLabel}
            </span>
          </a>

          {configWarning && (
            <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-xs sm:text-sm text-amber-900">
              আপনার টেলিগ্রাম লিংক এখনো সেট করা হয়নি।{' '}
              <code className="font-mono font-semibold">src/config.ts</code>{' '}
              ফাইলের <code className="font-mono">telegramUrl</code> অংশে আপনার আসল{' '}
              <code className="font-mono">https://t.me/...</code> লিংকটি বসিয়ে দিন।
            </div>
          )}
        </div>

        {/* Exact Bengali Copy Block */}
        <div className="mt-5 max-w-md space-y-1 text-[17px] sm:text-[18px] leading-[1.65] text-slate-800 font-normal [text-wrap:balance]">
          <p>ফুটবলের দুনিয়ায় স্বাগতম 🎯⚽</p>
          <p>ম্যাচ অ্যানালাইসিস ও ফুটবল টিপস..!</p>
          <p>
            📊 প্রতিটি ম্যাচে সঠিক বিশ্লেষণের চেষ্টা 💎 প্রিমিয়াম আপডেট পেতে সঙ্গে থাকুন 🤝 বিশ্বাস • ধৈর্য • শৃঙ্খলা 🥇
          </p>
        </div>

        {/* Live Tabular Countdown Timer */}
        <div className="mt-6">
          <CountdownTimer />
        </div>
      </section>
    </main>
  );
}
