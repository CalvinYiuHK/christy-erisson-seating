'use client';

import React, { useState } from 'react';
import {
  EventInfo,
  Guest,
  formatSeatLocation,
  getSeatNeighbors
} from '@/lib/seatingData';
import {
  CallaLilySvg,
  DovesSvg,
  LaceFlapSvg,
  MonogramSvg
} from '@/components/Illustrations';
import EagleMiniMap from '@/components/EagleMiniMap';

interface LaceEnvelope3DProps {
  event: EventInfo;
  guests: Guest[];
  selectedGuest: Guest | null;
  onSelectGuest: (guest: Guest) => void;
  showMeal: boolean;
  showTablemates: boolean;
}

export default function LaceEnvelope3D({
  event,
  guests,
  selectedGuest,
  onSelectGuest,
  showMeal,
  showTablemates
}: LaceEnvelope3DProps) {
  const [opened, setOpened] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 12).toFixed(2)),
      ry: Number((px * 14).toFixed(2))
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  if (!selectedGuest) {
    return (
      <div className="envelope-3d-shell">
        <div
          className="lace-envelope is-3d"
          style={{
            transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
          }}
          onMouseMove={handleMouseMove}
          onMouseLeave={resetTilt}
        >
          <LaceFlapSvg />
          <div className="lace-flap-wrap">
            <MonogramSvg coupleNames={event.coupleNames} />
            <div className="envelope-addressed-to">
              <p className="envelope-addressed-label">You’ve Got Mail From</p>
              <p className="envelope-addressed-name">{event.coupleNames}</p>
            </div>
          </div>
          <div className="wax-seal-btn is-static" aria-hidden="true">
            {event.monogram}
          </div>
          <CallaLilySvg />
        </div>
        <p className="wax-seal-hint">
          Enter your name above to personalize &amp; unseal your envelope
        </p>
      </div>
    );
  }

  if (!opened) {
    return (
      <div className="envelope-3d-shell">
        <div
          id="lace-envelope-trigger"
          role="button"
          tabIndex={0}
          className="lace-envelope is-3d"
          style={{
            transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
          }}
          onMouseMove={handleMouseMove}
          onMouseLeave={resetTilt}
          onClick={() => {
            setOpened(true);
            setFlipped(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setOpened(true);
              setFlipped(false);
            }
          }}
          aria-label="Click envelope to open your seating card"
        >
          <LaceFlapSvg />
          <div className="lace-flap-wrap">
            <MonogramSvg coupleNames={event.coupleNames} />
            <div className="envelope-addressed-to">
              <p className="envelope-addressed-label">For</p>
              <p className="envelope-addressed-name">{selectedGuest.name}</p>
            </div>
          </div>
          <button
            id="wax-seal-btn"
            type="button"
            className="wax-seal-btn"
            onClick={(e) => {
              e.stopPropagation();
              setOpened(true);
              setFlipped(false);
            }}
            aria-label="Break silver wax seal to open seating card"
          >
            {event.monogram}
          </button>
          <CallaLilySvg />
        </div>
        <p className="wax-seal-hint">Click Envelope to Open</p>
      </div>
    );
  }

  const neighbors = getSeatNeighbors(selectedGuest, guests);

  return (
    <div className="envelope-3d-shell">
      <div className="flip-controls-row">
        <button
          type="button"
          className="outline-rect-btn is-compact"
          onClick={() => setFlipped((prev) => !prev)}
        >
          {flipped ? '↺ Flip to Place Card' : '↻ Flip for Eagle-Eye Map'}
        </button>
        <button
          type="button"
          className="back-link-inline"
          onClick={() => {
            setOpened(false);
            setFlipped(false);
          }}
        >
          Re-seal Envelope
        </button>
      </div>

      <div className={`flip-card-scene ${flipped ? 'is-flipped' : ''}`}>
        <div className="flip-card-inner">
          {/* FRONT FACE: Cream Cotton Keepsake Card */}
          <div className="flip-card-face flip-card-front paper-card keepsake-letter">
            <DovesSvg />
            <p className="seat-welcome-tag">You Are Seated At</p>
            <p className="seat-table-number">{selectedGuest.table}</p>
            <p className="seat-location-pill">{formatSeatLocation(selectedGuest)}</p>
            {selectedGuest.tableName && (
              <p className="seat-table-theme">“{selectedGuest.tableName}”</p>
            )}
            <div className="ornamental-rule" />
            <p className="keepsake-note">“{selectedGuest.note}”</p>
            <p className="keepsake-signoff">With love</p>
            <p className="keepsake-script-sig">{event.coupleNames}</p>

            {showMeal && selectedGuest.meal && (
              <span className="meal-pill">Menu: {selectedGuest.meal}</span>
            )}

            {showTablemates && (
              <div className="tablemates-box">
                <p className="tablemates-label">Your Immediate Dinner Neighbors</p>
                <div className="tablemates-list">
                  {neighbors.leftNeighbor && (
                    <button
                      type="button"
                      className="tablemate-chip is-btn"
                      onClick={() => onSelectGuest(neighbors.leftNeighbor!)}
                    >
                      Left: {neighbors.leftNeighbor.name}
                    </button>
                  )}
                  <span className="tablemate-chip is-self">
                    You (Seat {selectedGuest.seat})
                  </span>
                  {neighbors.rightNeighbor && (
                    <button
                      type="button"
                      className="tablemate-chip is-btn"
                      onClick={() => onSelectGuest(neighbors.rightNeighbor!)}
                    >
                      Right: {neighbors.rightNeighbor.name}
                    </button>
                  )}
                  {neighbors.acrossNeighbor && (
                    <button
                      type="button"
                      className="tablemate-chip is-btn"
                      onClick={() => onSelectGuest(neighbors.acrossNeighbor!)}
                    >
                      Across: {neighbors.acrossNeighbor.name}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* BACK FACE: Eagle-Eye 3-Long-Table Blueprint */}
          <div className="flip-card-face flip-card-back paper-card">
            <p className="seat-welcome-tag">
              Eagle-Eye Seat Locator · {formatSeatLocation(selectedGuest)}
            </p>
            <EagleMiniMap
              guests={guests}
              selectedGuest={selectedGuest}
              onSelectGuest={(g) => onSelectGuest(g)}
              variant="paper"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
