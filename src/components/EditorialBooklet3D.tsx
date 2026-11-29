'use client';

import React, { useEffect, useState } from 'react';
import {
  DETAILS,
  EventInfo,
  Guest,
  SCHEDULE,
  formatSeatLocation,
  getRundownStatus,
  getSeatNeighbors
} from '@/lib/seatingData';
import { DovesSvg, TimelineIconSvg } from '@/components/Illustrations';
import EagleMiniMap from '@/components/EagleMiniMap';
import NextEventCountdown from '@/components/NextEventCountdown';

interface EditorialBooklet3DProps {
  event: EventInfo;
  guests: Guest[];
  selectedGuest: Guest | null;
  onSelectGuest: (guest: Guest) => void;
  showMeal: boolean;
  showTablemates: boolean;
  simulatedWeddingTime?: string | null;
}

type BookletTab = 'seat' | 'map' | 'timeline' | 'details';

export default function EditorialBooklet3D({
  event,
  guests,
  selectedGuest,
  onSelectGuest,
  showMeal,
  showTablemates,
  simulatedWeddingTime = null
}: EditorialBooklet3DProps) {
  const [tab, setTab] = useState<BookletTab>('seat');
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

  const rundown = nowMs !== null ? getRundownStatus(nowMs) : null;
  const neighbors = selectedGuest ? getSeatNeighbors(selectedGuest, guests) : null;
  const sameSideGuests = selectedGuest
    ? guests
        .filter((g) => g.table === selectedGuest.table && g.side === selectedGuest.side)
        .sort((a, b) => a.seat - b.seat)
    : [];

  return (
    <div className="booklet-3d-shell">
      <NextEventCountdown simulatedWeddingTime={simulatedWeddingTime} />

      <nav className="concierge-nav" role="tablist" aria-label="Bendooley Booklet Tabs">
        {(
          [
            ['seat', 'My Seat'],
            ['map', 'Eagle Map'],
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

      {selectedGuest && (
        <div className="pinned-seat-banner">
          <span>{selectedGuest.name}</span>
          <strong>{formatSeatLocation(selectedGuest)}</strong>
        </div>
      )}

      <div key={tab} className="booklet-page-flip">
        {tab === 'seat' &&
          (selectedGuest ? (
            <div className="booklet-seat-stack">
              <div className="paper-card seat-reveal-card">
                <DovesSvg />
                <p className="seat-welcome-tag">Welcome</p>
                <h3 className="seat-guest-name">{selectedGuest.name}</h3>
                <div className="ornamental-rule" />
                <p className="seat-table-number">{selectedGuest.table}</p>
                <p className="seat-location-pill">{formatSeatLocation(selectedGuest)}</p>
                {selectedGuest.tableName && (
                  <p className="seat-table-theme">“{selectedGuest.tableName}”</p>
                )}
                {showMeal && selectedGuest.meal && (
                  <span className="meal-pill">Menu: {selectedGuest.meal}</span>
                )}

                {showTablemates && neighbors && (
                  <div className="tablemates-box">
                    <p className="tablemates-label">Sitting Beside &amp; Across From You</p>
                    <div className="tablemates-list">
                      {neighbors.leftNeighbor && (
                        <button
                          type="button"
                          className="tablemate-chip is-btn"
                          onClick={() => onSelectGuest(neighbors.leftNeighbor!)}
                        >
                          Left (#{neighbors.leftNeighbor.seat}): {neighbors.leftNeighbor.name}
                        </button>
                      )}
                      {neighbors.rightNeighbor && (
                        <button
                          type="button"
                          className="tablemate-chip is-btn"
                          onClick={() => onSelectGuest(neighbors.rightNeighbor!)}
                        >
                          Right (#{neighbors.rightNeighbor.seat}): {neighbors.rightNeighbor.name}
                        </button>
                      )}
                      {neighbors.acrossNeighbor && (
                        <button
                          type="button"
                          className="tablemate-chip is-btn"
                          onClick={() => onSelectGuest(neighbors.acrossNeighbor!)}
                        >
                          Across (#{neighbors.acrossNeighbor.seat}):{' '}
                          {neighbors.acrossNeighbor.name}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {showTablemates && sameSideGuests.length > 0 && (
                  <div className="tablemates-box">
                    <p className="tablemates-label">
                      All {sameSideGuests.length} Guests on {selectedGuest.side} Side
                    </p>
                    <div className="tablemates-list">
                      {sameSideGuests.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          className={`tablemate-chip is-btn ${
                            m.id === selectedGuest.id ? 'is-self' : ''
                          }`}
                          onClick={() => onSelectGuest(m)}
                        >
                          #{m.seat} {m.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Instant 2D Eagle-Eye Map showing ONLY the guest's exact chair */}
              <EagleMiniMap
                guests={guests}
                selectedGuest={selectedGuest}
                onSelectGuest={onSelectGuest}
                variant="oxblood"
              />
            </div>
          ) : (
            <div className="booklet-seat-stack">
              <div className="paper-card seat-reveal-card">
                <DovesSvg />
                <p className="seat-welcome-tag">Bendooley Estate · 3 Long Tables</p>
                <p className="feedback-body">
                  Type your name above to reveal your table and pinpoint your exact chair on the 2D
                  Eagle-Eye map below.
                </p>
              </div>
              <EagleMiniMap
                guests={guests}
                selectedGuest={null}
                onSelectGuest={onSelectGuest}
                variant="oxblood"
              />
            </div>
          ))}

        {tab === 'map' && (
          <EagleMiniMap
            guests={guests}
            selectedGuest={selectedGuest}
            onSelectGuest={onSelectGuest}
            variant="oxblood"
          />
        )}

        {tab === 'timeline' && (
          <div className="concierge-panel">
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
