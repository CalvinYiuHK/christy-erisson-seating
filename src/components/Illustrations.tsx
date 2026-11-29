import React from 'react';
import type { TimelineItem } from '@/lib/seatingData';

export function DovesSvg({ className = 'card-doves-svg' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 42"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M56 21c-4-7-11-14-21-15 3 5 3 10-1 14-6-3-14-4-20-1 5 4 10 6 16 7-4 3-9 5-13 6 7 2 16 1 23-3 5-2 10-4 14-5" />
      <path d="M46 21c3-2 7-2 10 0M51 17c1-1 3-1 4 0" />
      <path d="M64 21c4-7 11-14 21-15-3 5-3 10 1 14 6-3 14-4 20-1-5 4-10 6-16 7 4 3 9 5 13 6-7 2-16 1-23-3-5-2-10-4-14-5" />
      <path d="M74 21c-3-2-7-2-10 0M69 17c-1-1-3-1-4 0" />
      <path d="M57 22c1 1.8 3 3 3 3s2-1.2 3-3c.8-1.4-.2-3-1.8-3-.7 0-1.1.4-1.2.9-.1-.5-.5-.9-1.2-.9-1.6 0-2.6 1.6-1.8 3z" />
    </svg>
  );
}

export function MonogramSvg({
  coupleNames,
  className = 'envelope-monogram'
}: {
  coupleNames: string;
  className?: string;
}) {
  const clean = coupleNames.toLowerCase();
  const isCE = clean.includes('christy') && clean.includes('erisson');
  const parts = coupleNames
    .split(/&|and|\+/i)
    .map((s) => s.trim())
    .filter(Boolean);

  const topChar = isCE ? 'E' : (parts[0]?.[0] || 'C').toUpperCase();
  const bottomChar = isCE ? 'C' : (parts[1]?.[0] || 'E').toUpperCase();

  return (
    <svg className={className} viewBox="0 0 80 86" aria-hidden="true">
      <text
        x="34"
        y="42"
        textAnchor="middle"
        fill="currentColor"
        fontFamily="'Pinyon Script', cursive"
        fontSize="38"
      >
        {topChar}
      </text>
      <text
        x="48"
        y="72"
        textAnchor="middle"
        fill="currentColor"
        fontFamily="'Pinyon Script', cursive"
        fontSize="38"
      >
        {bottomChar}
      </text>
    </svg>
  );
}

export function LaceFlapSvg({ className = 'lace-envelope-lines' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 340 220"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 198 L138 110 M340 198 L202 110"
        stroke="rgba(70,0,0,0.12)"
        strokeWidth="1"
        fill="none"
      />
      <path
        d="M0 0 L170 132 L340 0"
        stroke="rgba(70,0,0,0.16)"
        strokeWidth="1.2"
        fill="rgba(255,255,255,0.22)"
      />
      <path
        d="M4 3 C18 22, 34 34, 52 46 C70 58, 86 72, 104 86 C122 100, 142 116, 170 134 C198 116, 218 100, 236 86 C254 72, 270 58, 288 46 C306 34, 322 22, 336 3"
        fill="none"
        stroke="rgba(255,255,255,0.92)"
        strokeWidth="7"
        strokeDasharray="1 10"
        strokeLinecap="round"
      />
      <path
        d="M10 8 L170 136 L330 8"
        fill="none"
        stroke="rgba(255,255,255,0.8)"
        strokeWidth="2.5"
        strokeDasharray="3 6"
      />
    </svg>
  );
}

export function CallaLilySvg({ className = 'calla-lily-svg' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 110 110" fill="none" aria-hidden="true">
      <path
        d="M18 96 C38 78, 56 58, 72 34"
        stroke="#6E7F5D"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M24 102 C48 86, 66 74, 82 62"
        stroke="#7E8F6C"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M72 36 C64 20, 76 6, 90 12 C96 15, 92 34, 72 38 Z"
        fill="#FCFBF8"
        stroke="#DFDBD0"
        strokeWidth="1.2"
      />
      <path
        d="M75 30 C80 21, 84 16, 87 13"
        stroke="#E2CA6A"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M80 62 C78 48, 92 42, 99 51 C103 56, 95 69, 80 65 Z"
        fill="#FAF8F4"
        stroke="#DFDBD0"
        strokeWidth="1.2"
      />
      <path
        d="M83 59 C88 54, 92 52, 94 51"
        stroke="#E2CA6A"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TimelineIconSvg({
  icon,
  className = 'timeline-icon'
}: {
  icon: TimelineItem['icon'];
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icon === 'chapel' && (
        <>
          <path d="M32 9v8M28 13h8" />
          <path d="M26 24l6-7 6 7v7H26z" />
          <path d="M14 34l18-10 18 10v20H14z" />
          <path d="M28 54V42a4 4 0 0 1 8 0v12" />
          <path d="M20 40v5M44 40v5M10 54h44" />
        </>
      )}
      {icon === 'rings' && (
        <>
          <path d="M17 31c0-9 7-15 15-15s15 6 15 15l-15 19-15-19z" />
          <path d="M19 31h26M22 21c2-4 18-4 20 0" />
          <circle cx="28" cy="30" r="6" />
          <circle cx="37" cy="31" r="6" />
        </>
      )}
      {icon === 'champagne' && (
        <>
          <path d="M25 14h14l-2 9a5 5 0 0 1-10 0l-2-9zM32 28v7M27 35h10" />
          <path d="M17 35h14l-2 9a5 5 0 0 1-10 0l-2-9zM24 49v6M19 55h10" />
          <path d="M33 35h14l-2 9a5 5 0 0 1-10 0l-2-9zM40 49v6M35 55h10" />
          <path d="M12 55h40" />
        </>
      )}
      {icon === 'camera' && (
        <>
          <rect x="13" y="23" width="38" height="26" rx="4" />
          <path d="M24 23l3-6h10l3 6" />
          <circle cx="32" cy="36" r="8" />
          <circle cx="32" cy="36" r="3.5" />
          <path d="M43 29h2M18 16l2 2M46 15l-2 2" />
        </>
      )}
      {icon === 'dinner' && (
        <>
          <path d="M14 26h36M16 26l-2 24M48 26l2 24M24 26l-1 24M40 26l1 24" />
          <ellipse cx="26" cy="23" rx="5" ry="2.5" />
          <ellipse cx="38" cy="23" rx="5" ry="2.5" />
          <path d="M32 26V14M29 14h6M32 10v2" />
        </>
      )}
      {icon === 'cake' && (
        <>
          <path d="M18 39c0-5 7-8 14-8s14 3 14 8v11c0 4-6 7-14 7s-14-3-14-7V39z" />
          <path d="M23 32v-7c0-4 4-6 9-6s9 2 9 6v7" />
          <path d="M18 42c3 3 6 3 9 0s6-3 10 0 6 3 9 0" />
          <path d="M32 19c1.2-2.2 3-3.4 3-5a3 3 0 0 0-3-3 3 3 0 0 0-3 3c0 1.6 1.8 2.8 3 5z" />
        </>
      )}
      {icon === 'disco' && (
        <>
          <path d="M32 9v8" />
          <circle cx="32" cy="36" r="17" />
          <ellipse cx="32" cy="36" rx="9" ry="17" />
          <path d="M15 36h34M18 27h28M18 45h28" />
          <path d="M11 19l2 2M53 19l-2 2M11 49l2-2M53 49l-2-2" />
        </>
      )}
      {icon === 'car' && (
        <>
          <path d="M14 39l4-11h24l6 11" />
          <rect x="10" y="39" width="44" height="10" rx="3" />
          <circle cx="20" cy="50" r="5" />
          <circle cx="44" cy="50" r="5" />
          <path d="M27 24c-3-4-7-3-7 1s4 3 7 1c3 2 7 3 7-1s-4-5-7-1z" />
        </>
      )}
    </svg>
  );
}
