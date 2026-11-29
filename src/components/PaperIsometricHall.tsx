'use client';

import React, { useState } from 'react';
import {
  Guest,
  TABLES,
  formatSeatLocation,
  getSeatNeighbors
} from '@/lib/seatingData';

interface PaperIsometricHallProps {
  guests: Guest[];
  selectedGuest: Guest | null;
  onSelectGuest: (guest: Guest) => void;
}

const LONG_TABLE_IDS = ['Table 1', 'Table 2', 'Table 3'];

export default function PaperIsometricHall({
  guests,
  selectedGuest,
  onSelectGuest
}: PaperIsometricHallProps) {
  const [tiltDeg, setTiltDeg] = useState(46);
  const [yawDeg, setYawDeg] = useState(-14);

  const neighbors = selectedGuest ? getSeatNeighbors(selectedGuest, guests) : null;
  const neighborIds = new Set(
    [
      neighbors?.leftNeighbor?.id,
      neighbors?.rightNeighbor?.id,
      neighbors?.acrossNeighbor?.id
    ].filter((id): id is string => Boolean(id))
  );

  const findGuestAt = (table: string, side: string, seat: number): Guest | undefined =>
    guests.find((g) => g.table === table && g.side === side && g.seat === seat);

  return (
    <div className="paper-iso-shell">
      {/* 3D Tilt Controls */}
      <div className="paper-iso-controls">
        <div className="iso-preset-group">
          <button
            type="button"
            className={`cam-pill ${tiltDeg > 15 ? 'active' : ''}`}
            onClick={() => {
              setTiltDeg(46);
              setYawDeg(-14);
            }}
          >
            3D Paper Pop-Up
          </button>
          <button
            type="button"
            className={`cam-pill ${tiltDeg <= 15 ? 'active' : ''}`}
            onClick={() => {
              setTiltDeg(0);
              setYawDeg(0);
            }}
          >
            Flat Eagle-Eye
          </button>
        </div>

        <label className="iso-slider-label">
          <span>3D Tilt: {tiltDeg}°</span>
          <input
            type="range"
            min="0"
            max="58"
            value={tiltDeg}
            onChange={(e) => {
              const val = Number(e.target.value);
              setTiltDeg(val);
              setYawDeg(val === 0 ? 0 : Math.round((-val / 46) * 14));
            }}
          />
        </label>
      </div>

      {/* Selected Seat Banner */}
      {selectedGuest && (
        <div className="iso-seat-banner">
          <div>
            <span className="iso-banner-kicker">Pinned 3D Location</span>
            <strong className="iso-banner-name">{selectedGuest.name}</strong>
          </div>
          <span className="iso-banner-loc">{formatSeatLocation(selectedGuest)}</span>
        </div>
      )}

      {/* CSS 3D Isometric Paper Stage */}
      <div className="paper-iso-viewport">
        <div
          className="paper-iso-floor"
          style={{
            transform: `rotateX(${tiltDeg}deg) rotateZ(${yawDeg}deg)`
          }}
        >
          <div className="iso-hall-title">THE STABLES · BENDOOLEY ESTATE</div>

          {/* Head Table Pop-Up Block */}
          <div className="iso-head-zone">
            <div className="iso-head-seats">
              {[1, 2, 3, 4, 5, 6].map((seatNum) => {
                const guest = findGuestAt('Head Table', 'Front', seatNum);
                const isSelected = Boolean(guest && selectedGuest?.id === guest.id);
                const isNeighbor = Boolean(guest && neighborIds.has(guest.id));
                return (
                  <button
                    key={`iso-ht-${seatNum}`}
                    type="button"
                    className={`iso-chair ${isSelected ? 'is-selected' : ''} ${
                      isNeighbor ? 'is-neighbor' : ''
                    }`}
                    title={guest ? `${guest.name} · Head Table Seat ${seatNum}` : `Seat ${seatNum}`}
                    onClick={() => guest && onSelectGuest(guest)}
                  >
                    {seatNum}
                    {isSelected && (
                      <span
                        className="iso-flag-pin"
                        style={{ transform: `rotateX(${-tiltDeg}deg)` }}
                      >
                        YOU
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="iso-head-table-slab">HEAD TABLE · CHRISTY &amp; ERISSON</div>
          </div>

          {/* 3 Long Paper Tables (12 seats per side each) */}
          <div className="iso-long-tables-grid">
            {LONG_TABLE_IDS.map((tId) => {
              const tMeta = TABLES[tId];
              return (
                <div key={tId} className="iso-long-table-col">
                  <div className="iso-table-caption">
                    <span>{tMeta.label}</span>
                    <em>{tMeta.themeName}</em>
                  </div>

                  <div className="iso-table-assembly">
                    {/* Left 12 Seats */}
                    <div className="iso-seat-column">
                      {Array.from({ length: 12 }, (_, idx) => idx + 1).map((seatNum) => {
                        const guest = findGuestAt(tId, 'Left', seatNum);
                        const isSelected = Boolean(guest && selectedGuest?.id === guest.id);
                        const isNeighbor = Boolean(guest && neighborIds.has(guest.id));
                        return (
                          <button
                            key={`${tId}-L-${seatNum}`}
                            type="button"
                            className={`iso-chair ${isSelected ? 'is-selected' : ''} ${
                              isNeighbor ? 'is-neighbor' : ''
                            }`}
                            title={
                              guest
                                ? `${guest.name} · ${tId} Left Seat ${seatNum}`
                                : `Left Seat ${seatNum}`
                            }
                            onClick={() => guest && onSelectGuest(guest)}
                          >
                            {seatNum}
                            {isSelected && (
                              <span
                                className="iso-flag-pin"
                                style={{ transform: `rotateX(${-tiltDeg}deg)` }}
                              >
                                YOU
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Raised Paper Table Slab */}
                    <div className="iso-long-slab">
                      <span className="iso-runner-line" />
                    </div>

                    {/* Right 12 Seats */}
                    <div className="iso-seat-column">
                      {Array.from({ length: 12 }, (_, idx) => idx + 1).map((seatNum) => {
                        const guest = findGuestAt(tId, 'Right', seatNum);
                        const isSelected = Boolean(guest && selectedGuest?.id === guest.id);
                        const isNeighbor = Boolean(guest && neighborIds.has(guest.id));
                        return (
                          <button
                            key={`${tId}-R-${seatNum}`}
                            type="button"
                            className={`iso-chair ${isSelected ? 'is-selected' : ''} ${
                              isNeighbor ? 'is-neighbor' : ''
                            }`}
                            title={
                              guest
                                ? `${guest.name} · ${tId} Right Seat ${seatNum}`
                                : `Right Seat ${seatNum}`
                            }
                            onClick={() => guest && onSelectGuest(guest)}
                          >
                            {seatNum}
                            {isSelected && (
                              <span
                                className="iso-flag-pin"
                                style={{ transform: `rotateX(${-tiltDeg}deg)` }}
                              >
                                YOU
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* South Courtyard Zone */}
          <div className="iso-south-zones">
            <span className="iso-zone-box">BAR</span>
            <span className="iso-zone-box is-wide">DANCE FLOOR · COURTYARD ENTRANCE</span>
          </div>
        </div>
      </div>

      {/* Neighbor Summary Cards */}
      {selectedGuest && neighbors && (
        <div className="neighbors-strip">
          {neighbors.leftNeighbor && (
            <button
              type="button"
              className="neighbor-chip"
              onClick={() => onSelectGuest(neighbors.leftNeighbor!)}
            >
              <span className="neighbor-dir">Left:</span>{' '}
              <strong>{neighbors.leftNeighbor.name}</strong>
            </button>
          )}
          {neighbors.rightNeighbor && (
            <button
              type="button"
              className="neighbor-chip"
              onClick={() => onSelectGuest(neighbors.rightNeighbor!)}
            >
              <span className="neighbor-dir">Right:</span>{' '}
              <strong>{neighbors.rightNeighbor.name}</strong>
            </button>
          )}
          {neighbors.acrossNeighbor && (
            <button
              type="button"
              className="neighbor-chip is-across"
              onClick={() => onSelectGuest(neighbors.acrossNeighbor!)}
            >
              <span className="neighbor-dir">Across:</span>{' '}
              <strong>{neighbors.acrossNeighbor.name}</strong>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
