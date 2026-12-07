import { useEffect, useState } from 'react';
import { SITE_CONFIG } from '../config';

const STORAGE_KEY = 'rehan_dubai_countdown_target_v1';

function getOrResetTargetTime(): number {
  const durationMs = SITE_CONFIG.countdownMinutes * 60 * 1000;
  const now = Date.now();

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = Number(saved);
      if (Number.isFinite(parsed) && parsed > now + 5000) {
        return parsed;
      }
    }
    const nextTarget = now + durationMs;
    window.localStorage.setItem(STORAGE_KEY, String(nextTarget));
    return nextTarget;
  } catch {
    return now + durationMs;
  }
}

interface TimeParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function formatParts(msRemaining: number): TimeParts {
  const totalSeconds = Math.max(0, Math.floor(msRemaining / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

export function CountdownTimer() {
  const [targetTime, setTargetTime] = useState<number>(() => getOrResetTargetTime());
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    Math.max(0, getOrResetTargetTime() - Date.now())
  );

  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = Date.now();
      const diff = targetTime - now;

      if (diff <= 1000) {
        const refreshed = now + SITE_CONFIG.countdownMinutes * 60 * 1000;
        try {
          window.localStorage.setItem(STORAGE_KEY, String(refreshed));
        } catch {
          // Ignore storage error
        }
        setTargetTime(refreshed);
        setRemainingMs(refreshed - now);
      } else {
        setRemainingMs(diff);
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [targetTime]);

  const parts = formatParts(remainingMs);

  const units = [
    { value: parts.days, label: 'DAYS' },
    { value: parts.hours, label: 'HOURS' },
    { value: parts.minutes, label: 'MINUTES' },
    { value: parts.seconds, label: 'SECONDS' },
  ];

  return (
    <div
      className="flex items-start justify-center gap-3 sm:gap-5 select-none"
      aria-label="পরবর্তী ম্যাচ আপডেটের সময় বাকি"
    >
      {units.map((unit, idx) => (
        <div key={unit.label} className="flex items-start gap-3 sm:gap-5">
          <div className="flex flex-col items-center min-w-[54px] sm:min-w-[64px]">
            <span className="font-timer text-[26px] sm:text-[32px] font-bold leading-none tracking-tight text-[#B91C1C]">
              {unit.value}
            </span>
            <span className="mt-1.5 font-display text-[10px] sm:text-[11px] font-semibold tracking-[0.12em] text-[#991B1B]">
              {unit.label}
            </span>
          </div>
          {idx < units.length - 1 && (
            <span
              aria-hidden="true"
              className="font-timer text-[22px] sm:text-[26px] font-bold leading-none text-[#B91C1C]/70 pt-0.5"
            >
              :
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
