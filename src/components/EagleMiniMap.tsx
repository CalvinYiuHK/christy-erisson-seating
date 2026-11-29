'use client';

import React from 'react';
import { Guest, TABLES, getSeatNeighbors } from '@/lib/seatingData';

interface EagleMiniMapProps {
  guests: Guest[];
  selectedGuest: Guest | null;
  onSelectGuest: (guest: Guest) => void;
  variant?: 'oxblood' | 'paper';
}

const LONG_TABLES = [
  { id: 'Table 1', x: 80 },
  { id: 'Table 2', x: 210 },
  { id: 'Table 3', x: 340 }
];

export default function EagleMiniMap({
  guests,
  selectedGuest,
  onSelectGuest,
  variant = 'oxblood'
}: EagleMiniMapProps) {
  const neighbors = selectedGuest ? getSeatNeighbors(selectedGuest, guests) : null;
  const neighborIds = new Set(
    [
      neighbors?.leftNeighbor?.id,
      neighbors?.rightNeighbor?.id,
      neighbors?.acrossNeighbor?.id
    ].filter((id): id is string => Boolean(id))
  );

  const isPaper = variant === 'paper';
  const colors = isPaper
    ? {
        outline: 'rgba(70, 0, 0, 0.36)',
        zoneFill: 'rgba(70, 0, 0, 0.04)',
        zoneText: 'rgba(70, 0, 0, 0.72)',
        tableFill: 'rgba(70, 0, 0, 0.08)',
        tableStroke: 'rgba(70, 0, 0, 0.45)',
        runner: '#5F7152',
        seatFill: '#F7F4EE',
        seatStroke: 'rgba(70, 0, 0, 0.45)',
        seatText: '#460000',
        activeFill: '#460000',
        activeStroke: '#460000',
        activeText: '#FEFDFA',
        neighborFill: 'rgba(184, 146, 86, 0.25)',
        neighborStroke: '#9D7737',
        pulse: '#460000'
      }
    : {
        outline: 'rgba(254, 253, 250, 0.32)',
        zoneFill: 'rgba(254, 253, 250, 0.06)',
        zoneText: '#FAE5D5',
        tableFill: 'rgba(236, 231, 220, 0.12)',
        tableStroke: 'rgba(236, 231, 220, 0.48)',
        runner: '#7D926C',
        seatFill: 'rgba(254, 253, 250, 0.09)',
        seatStroke: 'rgba(250, 229, 213, 0.48)',
        seatText: '#FEFDFA',
        activeFill: '#E9C46A',
        activeStroke: '#FEFDFA',
        activeText: '#3D0303',
        neighborFill: 'rgba(233, 196, 106, 0.26)',
        neighborStroke: '#E9C46A',
        pulse: '#E9C46A'
      };

  const findGuestAt = (table: string, side: string, seat: number): Guest | undefined =>
    guests.find((g) => g.table === table && g.side === side && g.seat === seat);

  return (
    <div className={`eagle-map-wrap ${isPaper ? 'is-paper' : 'is-oxblood'}`}>
      <svg
        className="eagle-svg"
        viewBox="0 0 420 510"
        role="img"
        aria-label="Eagle-eye seating layout of The Stables with Head Table and 3 long banquet tables"
      >
        {/* Venue perimeter */}
        <rect
          x="12"
          y="12"
          width="396"
          height="486"
          rx="10"
          fill="none"
          stroke={colors.outline}
          strokeWidth="1.25"
        />
        <text
          x="210"
          y="29"
          textAnchor="middle"
          fill={colors.zoneText}
          fontFamily="'Cormorant Garamond', Georgia, serif"
          fontSize="10"
          fontWeight="700"
          letterSpacing="2"
        >
          THE STABLES · BENDOOLEY ESTATE
        </text>

        {/* Head Table (North End, 6 Seats) */}
        <rect
          x="122"
          y="60"
          width="176"
          height="22"
          rx="4"
          fill={colors.tableFill}
          stroke={colors.tableStroke}
          strokeWidth="1.25"
        />
        <text
          x="210"
          y="74"
          textAnchor="middle"
          fill={colors.zoneText}
          fontFamily="'Cormorant Garamond', Georgia, serif"
          fontSize="9.5"
          fontWeight="700"
          letterSpacing="1.6"
        >
          HEAD TABLE · CHRISTY &amp; ERISSON
        </text>
        {[1, 2, 3, 4, 5, 6].map((seatNum) => {
          const cx = 135 + (seatNum - 1) * 30;
          const cy = 46;
          const guest = findGuestAt('Head Table', 'Front', seatNum);
          const isSelected = Boolean(guest && selectedGuest?.id === guest.id);
          const isNeighbor = Boolean(guest && neighborIds.has(guest.id));
          return (
            <g
              key={`ht-${seatNum}`}
              className="eagle-seat-node"
              onClick={() => guest && onSelectGuest(guest)}
              style={{ cursor: guest ? 'pointer' : 'default' }}
            >
              <title>
                {guest ? `${guest.name} (Head Table · Seat ${seatNum})` : `Head Table · Seat ${seatNum}`}
              </title>
              {isSelected && (
                <circle
                  cx={cx}
                  cy={cy}
                  r="12"
                  fill="none"
                  stroke={colors.pulse}
                  strokeWidth="1.8"
                  className="eagle-pulse-ring"
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r="8.5"
                fill={
                  isSelected
                    ? colors.activeFill
                    : isNeighbor
                    ? colors.neighborFill
                    : colors.seatFill
                }
                stroke={
                  isSelected
                    ? colors.activeStroke
                    : isNeighbor
                    ? colors.neighborStroke
                    : colors.seatStroke
                }
                strokeWidth={isSelected ? '1.8' : '1.1'}
              />
              <text
                x={cx}
                y={cy + 2.8}
                textAnchor="middle"
                fill={isSelected ? colors.activeText : colors.seatText}
                fontFamily="'Montserrat', sans-serif"
                fontSize="7.2"
                fontWeight="700"
              >
                {seatNum}
              </text>
            </g>
          );
        })}

        {/* 3 Long Tables (12 seats per side each) */}
        {LONG_TABLES.map((tInfo) => {
          const meta = TABLES[tInfo.id];
          const tableStartY = 132;
          const tableH = 266;
          return (
            <g key={tInfo.id}>
              <text
                x={tInfo.x}
                y="108"
                textAnchor="middle"
                fill={colors.seatText}
                fontFamily="'Cormorant Garamond', Georgia, serif"
                fontSize="11"
                fontWeight="700"
                letterSpacing="1.6"
              >
                {meta.label.toUpperCase()}
              </text>
              <text
                x={tInfo.x}
                y="120"
                textAnchor="middle"
                fill={colors.zoneText}
                fontFamily="'Cormorant Garamond', Georgia, serif"
                fontStyle="italic"
                fontSize="9.5"
              >
                {meta.themeName}
              </text>
              <text
                x={tInfo.x - 24}
                y="131"
                textAnchor="middle"
                fill={colors.zoneText}
                fontFamily="'Montserrat', sans-serif"
                fontSize="6.5"
                fontWeight="600"
              >
                L
              </text>
              <text
                x={tInfo.x + 24}
                y="131"
                textAnchor="middle"
                fill={colors.zoneText}
                fontFamily="'Montserrat', sans-serif"
                fontSize="6.5"
                fontWeight="600"
              >
                R
              </text>

              {/* Table body & center foliage runner */}
              <rect
                x={tInfo.x - 11}
                y={tableStartY}
                width="22"
                height={tableH}
                rx="3"
                fill={colors.tableFill}
                stroke={colors.tableStroke}
                strokeWidth="1.2"
              />
              <line
                x1={tInfo.x}
                y1={tableStartY + 10}
                x2={tInfo.x}
                y2={tableStartY + tableH - 10}
                stroke={colors.runner}
                strokeWidth="2.4"
                strokeDasharray="3 5"
                strokeLinecap="round"
              />

              {/* 12 seats Left + 12 seats Right */}
              {Array.from({ length: 12 }, (_, idx) => idx + 1).map((seatNum) => {
                const cy = 144 + (seatNum - 1) * 22;
                return (['Left', 'Right'] as const).map((side) => {
                  const cx = side === 'Left' ? tInfo.x - 24 : tInfo.x + 24;
                  const guest = findGuestAt(tInfo.id, side, seatNum);
                  const isSelected = Boolean(guest && selectedGuest?.id === guest.id);
                  const isNeighbor = Boolean(guest && neighborIds.has(guest.id));

                  return (
                    <g
                      key={`${tInfo.id}-${side}-${seatNum}`}
                      className="eagle-seat-node"
                      onClick={() => guest && onSelectGuest(guest)}
                      style={{ cursor: guest ? 'pointer' : 'default' }}
                    >
                      <title>
                        {guest
                          ? `${guest.name} · ${tInfo.id} (${side} Side, Seat ${seatNum})`
                          : `${tInfo.id} · ${side} Side · Seat ${seatNum}`}
                      </title>
                      {isSelected && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r="11.5"
                          fill="none"
                          stroke={colors.pulse}
                          strokeWidth="1.8"
                          className="eagle-pulse-ring"
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r="8"
                        fill={
                          isSelected
                            ? colors.activeFill
                            : isNeighbor
                            ? colors.neighborFill
                            : colors.seatFill
                        }
                        stroke={
                          isSelected
                            ? colors.activeStroke
                            : isNeighbor
                            ? colors.neighborStroke
                            : colors.seatStroke
                        }
                        strokeWidth={isSelected ? '1.8' : '1'}
                      />
                      <text
                        x={cx}
                        y={cy + 2.6}
                        textAnchor="middle"
                        fill={isSelected ? colors.activeText : colors.seatText}
                        fontFamily="'Montserrat', sans-serif"
                        fontSize="7"
                        fontWeight={isSelected ? '700' : '600'}
                      >
                        {seatNum}
                      </text>
                    </g>
                  );
                });
              })}
            </g>
          );
        })}

        {/* Bottom Zones: BAR, DANCE FLOOR, COURTYARD ENTRANCE (Zero overlap!) */}
        <rect
          x="26"
          y="428"
          width="84"
          height="42"
          rx="4"
          fill={colors.zoneFill}
          stroke={colors.outline}
          strokeWidth="1"
          strokeDasharray="4 3"
        />
        <text
          x="68"
          y="452"
          textAnchor="middle"
          fill={colors.zoneText}
          fontFamily="'Cormorant Garamond', Georgia, serif"
          fontSize="9.5"
          fontWeight="600"
          letterSpacing="1.6"
        >
          BAR
        </text>

        <rect
          x="136"
          y="422"
          width="148"
          height="48"
          rx="6"
          fill={colors.zoneFill}
          stroke={colors.outline}
          strokeWidth="1"
          strokeDasharray="4 3"
        />
        <text
          x="210"
          y="450"
          textAnchor="middle"
          fill={colors.zoneText}
          fontFamily="'Cormorant Garamond', Georgia, serif"
          fontSize="9.5"
          fontWeight="600"
          letterSpacing="1.6"
        >
          DANCE FLOOR
        </text>

        <line
          x1="136"
          y1="498"
          x2="284"
          y2="498"
          stroke={colors.outline}
          strokeWidth="3"
        />
        <text
          x="210"
          y="488"
          textAnchor="middle"
          fill={colors.zoneText}
          fontFamily="'Cormorant Garamond', Georgia, serif"
          fontSize="9"
          fontWeight="700"
          letterSpacing="1.8"
        >
          COURTYARD ENTRANCE
        </text>
      </svg>

      {/* Legend */}
      <div className="eagle-legend">
        <span className="eagle-legend-item">
          <span className="legend-dot is-you" /> Your Seat
        </span>
        <span className="eagle-legend-item">
          <span className="legend-dot is-neighbor" /> Beside / Across
        </span>
        <span className="eagle-legend-item">Tap any seat 1–12 to preview</span>
      </div>
    </div>
  );
}
