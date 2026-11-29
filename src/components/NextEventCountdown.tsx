'use client';

import React, { useEffect, useState } from 'react';
import { getRundownStatus } from '@/lib/seatingData';
import { TimelineIconSvg } from '@/components/Illustrations';

interface NextEventCountdownProps {
  simulatedWeddingTime?: string | null;
}

function splitDuration(ms: number): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
} {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export default function NextEventCountdown({
  simulatedWeddingTime = null
}: NextEventCountdownProps) {
  const [mounted, setMounted] = useState(false);
  const [tickOffsetSec, setTickOffsetSec] = useState(0);
  const [nowMs, setNowMs] = useState(0);

  useEffect(() => {
    setMounted(true);
    setNowMs(Date.now());
    setTickOffsetSec(0);

    const timer = window.setInterval(() => {
      setNowMs(Date.now());
      setTickOffsetSec((prev) => prev + 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [simulatedWeddingTime]);

  if (!mounted) {
    return (
      <div className="countdown-card" aria-live="polite">
        <div className="countdown-top">
          <span className="countdown-kicker">Next on the Rundown · 14 Feb 2027</span>
          <strong className="countdown-title">Arrival Time · 3:30 PM</strong>
        </div>
      </div>
    );
  }

  let effectiveNow = nowMs;
  if (simulatedWeddingTime && /^\d{2}:\d{2}$/.test(simulatedWeddingTime)) {
    const baseSimMs = Date.parse(`2027-02-14T${simulatedWeddingTime}:00+11:00`);
    if (Number.isFinite(baseSimMs)) {
      effectiveNow = baseSimMs + tickOffsetSec * 1000;
    }
  }

  const status = getRundownStatus(effectiveNow);

  if (status.phase === 'after-day') {
    return (
      <div className="countdown-card is-complete" aria-live="polite">
        <span className="countdown-kicker">14 February 2027 · Bendooley Estate</span>
        <strong className="countdown-title">
          Thank you for celebrating with Christy &amp; Erisson!
        </strong>
      </div>
    );
  }

  const parts = splitDuration(status.remainingMs);
  const nextEv = status.nextEvent!;

  return (
    <section className="countdown-card" aria-label="Next Event Countdown">
      <div className="countdown-top">
        <div className="countdown-meta">
          <span className="countdown-kicker">
            {status.phase === 'during-day' && status.currentEvent
              ? `Happening Now: ${status.currentEvent.title}`
              : 'Next on the Rundown · 14 Feb 2027'}
          </span>
          <div className="countdown-next-row">
            <span className="countdown-next-badge">Up Next</span>
            <strong className="countdown-title">
              {nextEv.title} · {nextEv.time}
            </strong>
          </div>
        </div>
        <div className="countdown-icon-box">
          <TimelineIconSvg icon={nextEv.icon} className="countdown-icon-svg" />
        </div>
      </div>

      <div className="countdown-digits" role="timer" aria-label="Time until next event">
        {parts.days > 0 && (
          <div className="cd-unit">
            <span className="cd-num">{parts.days}</span>
            <span className="cd-lbl">Days</span>
          </div>
        )}
        <div className="cd-unit">
          <span className="cd-num">{pad2(parts.hours)}</span>
          <span className="cd-lbl">Hrs</span>
        </div>
        <div className="cd-unit">
          <span className="cd-num">{pad2(parts.minutes)}</span>
          <span className="cd-lbl">Min</span>
        </div>
        <div className="cd-unit">
          <span className="cd-num">{pad2(parts.seconds)}</span>
          <span className="cd-lbl">Sec</span>
        </div>
      </div>

      {status.phase === 'during-day' && (
        <div className="countdown-progress-wrap">
          <div className="countdown-progress-track">
            <div
              className="countdown-progress-fill"
              style={{ width: `${status.progressPct}%` }}
            />
          </div>
          <span className="countdown-progress-lbl">
            Evening rundown {status.progressPct}% complete
          </span>
        </div>
      )}
    </section>
  );
}
