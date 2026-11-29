'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  DETAILS,
  EventInfo,
  Guest,
  SCHEDULE,
  findGuests,
  getAutocompleteMatches,
  getRundownStatus
} from '@/lib/seatingData';
import { DovesSvg, TimelineIconSvg } from '@/components/Illustrations';
import EagleMiniMap from '@/components/EagleMiniMap';
import NextEventCountdown from '@/components/NextEventCountdown';

interface EditorialBooklet3DProps {
  event: EventInfo;
  guests: Guest[];
  selectedGuest: Guest | null;
  onSelectGuest: (guest: Guest) => void;
  onClearGuest: () => void;
  autocomplete: boolean;
  simulatedWeddingTime?: string | null;
}

type BookletTab = 'seat' | 'timeline' | 'details';

function formatCompactSeatPos(guest: Guest): string {
  if (guest.table === 'Head Table') {
    return `Head Table · Seat ${guest.seat}`;
  }
  return `${guest.table} · ${guest.side} · Seat ${guest.seat}`;
}

export default function EditorialBooklet3D({
  event,
  guests,
  selectedGuest,
  onSelectGuest,
  onClearGuest,
  autocomplete,
  simulatedWeddingTime = null
}: EditorialBooklet3DProps) {
  const [tab, setTab] = useState<BookletTab>('seat');
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [feedback, setFeedback] = useState<{
    mode: 'multiple' | 'suggest' | 'none';
    matches: Guest[];
  } | null>(null);
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const computeNow = () => {
      if (simulatedWeddingTime && /^\d{2}:\d{2}$/.test(simulatedWeddingTime)) {
        const sim = Date.parse(`2027-02-14T${simulatedWeddingTime}:00+11:00`);
        if (Number.isFinite(sim)) return sim;
      }
      return Date.now();
    };
    setNowMs(computeNow());
    const id = window.setInterval(() => setNowMs(computeNow()), 15000);
    return () => window.clearInterval(id);
  }, [simulatedWeddingTime]);

  useEffect(() => {
    if (!selectedGuest) {
      setTab('seat');
    }
  }, [selectedGuest]);

  const rundown = nowMs !== null ? getRundownStatus(nowMs) : null;

  const autoMatches = useMemo(() => {
    if (!autocomplete || !searchQuery.trim()) return [];
    return getAutocompleteMatches(searchQuery, guests);
  }, [autocomplete, searchQuery, guests]);

  const selectAndResetSearch = (guest: Guest) => {
    setSearchQuery('');
    setShowDropdown(false);
    setFeedback(null);
    setTab('seat');
    onSelectGuest(guest);
  };

  const handleEntrySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = findGuests(searchQuery, guests);
    setShowDropdown(false);
    if (res.mode === 'exact') {
      selectAndResetSearch(res.matches[0]);
      return;
    }
    if (res.mode === 'multiple' || res.mode === 'suggest' || res.mode === 'none') {
      setFeedback({ mode: res.mode, matches: res.matches });
    }
  };

  const handleQuickSample = (name: string) => {
    const res = findGuests(name, guests);
    if (res.matches[0]) {
      selectAndResetSearch(res.matches[0]);
    }
  };

  // STATE A: Dedicated Name Entry Point (Clean focus before lookup)
  if (!selectedGuest) {
    return (
      <div className="entry-stage">
        <div className="paper-card entry-card">
          <DovesSvg />
          <div className="entry-prompts">
            <h3 className="entry-title">Find Your Seat</h3>
            <p className="entry-subtitle">Enter your name to locate your table</p>
          </div>

          <form className="entry-form" onSubmit={handleEntrySubmit} autoComplete="off">
            <div className="search-field-wrap">
              <div className="entry-search-box">
                <svg
                  className="entry-search-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
                <input
                  id="guest-search-input"
                  type="text"
                  className="entry-search-input"
                  placeholder="JANE APPLESEED"
                  value={searchQuery}
                  onFocus={() => setShowDropdown(true)}
                  onBlur={() => setTimeout(() => setShowDropdown(false), 140)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setFeedback(null);
                    setShowDropdown(true);
                  }}
                  aria-label="Enter your first and last name"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="entry-clear-x"
                    onClick={() => {
                      setSearchQuery('');
                      setFeedback(null);
                    }}
                    aria-label="Clear name"
                  >
                    ×
                  </button>
                )}
              </div>

              {showDropdown && autoMatches.length > 0 && (
                <ul className="autocomplete-list" role="listbox">
                  {autoMatches.map((g) => (
                    <li key={g.id}>
                      <button
                        type="button"
                        className="autocomplete-item"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          selectAndResetSearch(g);
                        }}
                      >
                        <span>{g.name}</span>
                        <span className="autocomplete-hint">{g.table}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button type="submit" className="entry-submit-btn">
              Find My Seat
            </button>
          </form>

          {feedback && (
            <div className="entry-feedback">
              {feedback.mode === 'none' ? (
                <p>
                  We couldn’t find that name — try just your first or last name, or check with our
                  courtyard host.
                </p>
              ) : (
                <div className="entry-feedback-list">
                  <span className="entry-feedback-label">Did you mean:</span>
                  {feedback.matches.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className="entry-choice-btn"
                      onClick={() => selectAndResetSearch(m)}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="guest-test-hints">
          <span>Try:</span>
          {['Jane Appleseed', 'Chloé Laurent', "Liam O'Connor", 'Elena Vance'].map((sample) => (
            <button
              key={sample}
              type="button"
              className="guest-hint-pill"
              onClick={() => handleQuickSample(sample)}
            >
              {sample}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // STATE B: Seat Found — Compact Mobile Top Bar + 3 Tabs (My Seat | Timeline | Details)
  return (
    <div className="booklet-3d-shell">
      <div className="booklet-mini-topbar">
        <span className="booklet-mini-couple">{event.coupleNames}</span>
        <button
          type="button"
          className="change-name-btn"
          onClick={() => {
            setSearchQuery('');
            setFeedback(null);
            onClearGuest();
          }}
        >
          ← Change Name
        </button>
      </div>

      <nav className="concierge-nav is-three" role="tablist" aria-label="Wedding Guide Tabs">
        {(
          [
            ['seat', 'My Seat'],
            ['timeline', 'Timeline'],
            ['details', 'Details']
          ] as [BookletTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`concierge-tab ${tab === id ? 'active' : ''}`}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </nav>

      <div key={tab} className="booklet-page-flip">
        {tab === 'seat' && (
          <div className="seat-eagle-unified">
            <NextEventCountdown compact simulatedWeddingTime={simulatedWeddingTime} />

            {/* 1 Clean Line for Table & Seat + Immediate 2D Eagle-Eye Map */}
            <div className="seat-one-line-card" aria-label="Assigned table and seat">
              <span className="seat-one-line-name">{selectedGuest.name}</span>
              <strong className="seat-one-line-pos">{formatCompactSeatPos(selectedGuest)}</strong>
            </div>

            <EagleMiniMap
              guests={guests}
              selectedGuest={selectedGuest}
              onSelectGuest={onSelectGuest}
              variant="oxblood"
            />
          </div>
        )}

        {tab === 'timeline' && (
          <div className="concierge-panel">
            <NextEventCountdown simulatedWeddingTime={simulatedWeddingTime} />
            <h3 className="concierge-script-heading">Our Timeline</h3>
            <div className="timeline-grid">
              {SCHEDULE.map((item) => {
                const isCurrent =
                  rundown?.phase === 'during-day' &&
                  rundown.currentEvent?.time === item.time;
                const isNext = rundown?.nextEvent?.time === item.time;
                return (
                  <div
                    key={item.time}
                    className={`timeline-cell ${isCurrent ? 'is-current' : ''} ${
                      isNext ? 'is-next' : ''
                    }`}
                  >
                    {isCurrent && <span className="timeline-badge">Now</span>}
                    {!isCurrent && isNext && <span className="timeline-badge">Up Next</span>}
                    <TimelineIconSvg icon={item.icon} />
                    <span className="timeline-time">{item.time}</span>
                    <p className="timeline-title">{item.title}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'details' && (
          <div className="concierge-panel">
            <h3 className="concierge-script-heading">The Details</h3>
            <div className="details-stack">
              <div className="detail-block">
                <p className="detail-kicker">Ceremony</p>
                <p className="detail-lead">{DETAILS.ceremony}</p>
                <p className="detail-copy">{DETAILS.address}</p>
                <p className="detail-italic">{DETAILS.arrivalNote}</p>
              </div>
              <div className="detail-block">
                <p className="detail-kicker">Reception</p>
                <p className="detail-lead">{DETAILS.reception}</p>
              </div>
              <div className="detail-block">
                <p className="detail-kicker">Dresscode</p>
                <p className="detail-copy">{DETAILS.dresscode}</p>
              </div>
              <div className="detail-block">
                <p className="detail-kicker">Directions &amp; Children</p>
                <p className="detail-copy">{DETAILS.directions}</p>
                <p className="detail-copy">{DETAILS.children}</p>
              </div>
              <div className="detail-block">
                <p className="detail-kicker">Gifts</p>
                <p className="detail-copy">{DETAILS.gifts}</p>
              </div>
              <a
                className="outline-rect-btn"
                href={event.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit Wedding Site
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
