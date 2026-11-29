'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_EVENT,
  DEFAULT_GUESTS,
  DESIGNS,
  DesignId,
  EventInfo,
  Guest,
  SideId,
  TABLES,
  findGuests,
  formatSeatLocation,
  getAutocompleteMatches,
  normalizeName,
  parseCsvRows
} from '@/lib/seatingData';
import { buildQrSvg } from '@/lib/qrSvg';
import { DovesSvg } from '@/components/Illustrations';
import EagleWebGLHall from '@/components/EagleWebGLHall';
import LaceEnvelope3D from '@/components/LaceEnvelope3D';
import PaperIsometricHall from '@/components/PaperIsometricHall';
import EditorialBooklet3D from '@/components/EditorialBooklet3D';

const STORAGE_KEY = 'christy_erisson_seating_next_v3';

interface PersistedState {
  event: EventInfo;
  guests: Guest[];
  design: DesignId;
  showTablemates: boolean;
  showMeal: boolean;
  autocomplete: boolean;
  activeGuestId: string | null;
  qrUrlOverride: string | null;
}

type StudioTab = 'options' | 'guests' | 'qr';
type StageFrameMode = 'wide' | 'phone';

function createInitialState(): PersistedState {
  return {
    event: { ...DEFAULT_EVENT },
    guests: DEFAULT_GUESTS.map((g) => ({ ...g })),
    design: 'editorial-booklet',
    showTablemates: true,
    showMeal: true,
    autocomplete: true,
    activeGuestId: null, // Always start cleanly at the Entry Point
    qrUrlOverride: null
  };
}

export default function SeatingStudioApp() {
  const [appState, setAppState] = useState<PersistedState>(createInitialState);
  const [hydrated, setHydrated] = useState(false);
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [simulatedWeddingTime, setSimulatedWeddingTime] = useState<string | null>(null);
  const [studioTab, setStudioTab] = useState<StudioTab>('options');
  const [frameMode, setFrameMode] = useState<StageFrameMode>('phone');

  // Guest lookup UI state
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchFeedback, setSearchFeedback] = useState<{
    mode: 'multiple' | 'suggest' | 'none';
    matches: Guest[];
  } | null>(null);

  // Studio guest manager states
  const [guestFilter, setGuestFilter] = useState('');
  const [newName, setNewName] = useState('');
  const [newTable, setNewTable] = useState('Table 2');
  const [newSide, setNewSide] = useState<SideId>('Left');
  const [newSeat, setNewSeat] = useState(1);
  const [newMeal, setNewMeal] = useState('');
  const [newNote, setNewNote] = useState('');
  const [csvText, setCsvText] = useState('');
  const [csvStatus, setCsvStatus] = useState('');
  const [originBase, setOriginBase] = useState('https://calvinyiuhk.github.io/christy-erisson-seating/');

  // Hydrate from localStorage + URL params cleanly after mount
  useEffect(() => {
    let next = createInitialState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        next = {
          ...next,
          ...parsed,
          event: { ...DEFAULT_EVENT, ...(parsed.event || {}) },
          guests: (Array.isArray(parsed.guests) && parsed.guests.length > 0
            ? parsed.guests
            : next.guests
          ).map((g) =>
            g.id === 'ht-3' && g.name === 'Christy Choi' ? { ...g, name: 'Christy Ho' } : g
          )
        };
      }
    } catch {
      // Ignore storage failures
    }

    const params = new URLSearchParams(window.location.search);
    const paramDesign = params.get('design') as DesignId | null;
    const paramView = params.get('view');
    const paramSimTime = params.get('simTime');

    if (paramDesign && DESIGNS.some((d) => d.id === paramDesign)) {
      next.design = paramDesign;
    }
    if (paramSimTime && /^\d{2}:\d{2}$/.test(paramSimTime)) {
      setSimulatedWeddingTime(paramSimTime);
    }
    if (paramView === 'guest') {
      setIsGuestMode(true);
      next.activeGuestId = null; // Fresh empty lookup when guests scan QR
      document.body.classList.add('guest-mode');
      document.documentElement.style.backgroundColor = '#3d0303';
    } else {
      document.body.classList.remove('guest-mode');
      document.documentElement.style.backgroundColor = '';
    }

    setOriginBase(window.location.origin + window.location.pathname);
    setAppState(next);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch {
      // Ignore storage quota failures
    }
  }, [appState, hydrated]);

  const selectedGuest = useMemo(
    () => appState.guests.find((g) => g.id === appState.activeGuestId) || null,
    [appState.guests, appState.activeGuestId]
  );

  const activeDesignMeta = useMemo(
    () => DESIGNS.find((d) => d.id === appState.design) || DESIGNS[0],
    [appState.design]
  );

  const autocompleteMatches = useMemo(() => {
    if (!appState.autocomplete || !searchQuery.trim()) return [];
    return getAutocompleteMatches(searchQuery, appState.guests);
  }, [appState.autocomplete, searchQuery, appState.guests]);

  const activeQrUrl = useMemo(() => {
    if (appState.qrUrlOverride && appState.qrUrlOverride.trim()) {
      return appState.qrUrlOverride.trim();
    }
    return `${originBase}?view=guest&design=${encodeURIComponent(appState.design)}`;
  }, [appState.qrUrlOverride, originBase, appState.design]);

  const qrSvgMarkup = useMemo(
    () => buildQrSvg(activeQrUrl, '#3D0303', '#F4F0E8'),
    [activeQrUrl]
  );

  const handleSelectGuest = (guest: Guest) => {
    setAppState((prev) => ({ ...prev, activeGuestId: guest.id }));
    setSearchQuery(guest.name);
    setSearchFeedback(null);
    setShowDropdown(false);
  };

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = findGuests(searchQuery, appState.guests);
    setShowDropdown(false);
    if (res.mode === 'exact') {
      handleSelectGuest(res.matches[0]);
      return;
    }
    if (res.mode === 'multiple' || res.mode === 'suggest' || res.mode === 'none') {
      setAppState((prev) => ({ ...prev, activeGuestId: null }));
      setSearchFeedback({ mode: res.mode, matches: res.matches });
    }
  };

  const handleQuickDemoGuest = (name: string) => {
    const res = findGuests(name, appState.guests);
    if (res.matches[0]) {
      handleSelectGuest(res.matches[0]);
    }
  };

  const handleClearGuest = () => {
    setAppState((prev) => ({ ...prev, activeGuestId: null }));
    setSearchQuery('');
    setSearchFeedback(null);
    setShowDropdown(false);
  };

  const handleAddGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const tMeta = TABLES[newTable];
    const resolvedSide: SideId = newTable === 'Head Table' ? 'Front' : newSide;
    const guest: Guest = {
      id: `custom-${Date.now()}`,
      name: newName.trim(),
      hint: 'Added Guest',
      table: newTable,
      tableName: tMeta ? tMeta.themeName : '',
      side: resolvedSide,
      seat: Math.min(Math.max(newSeat, 1), newTable === 'Head Table' ? 6 : 12),
      meal: newMeal.trim() || 'Chef’s Selection',
      note:
        newNote.trim() ||
        'We are so excited to celebrate Valentine’s Day with you at Bendooley Estate!'
    };
    setAppState((prev) => ({
      ...prev,
      guests: [guest, ...prev.guests],
      activeGuestId: guest.id
    }));
    setNewName('');
    setNewMeal('');
    setNewNote('');
  };

  const handleImportCsv = () => {
    const rows = parseCsvRows(csvText);
    if (!rows.length) {
      setCsvStatus('No valid rows found.');
      return;
    }
    setAppState((prev) => ({
      ...prev,
      guests: [...rows, ...prev.guests]
    }));
    setCsvText('');
    setCsvStatus(`Imported ${rows.length} guest(s).`);
  };

  const handleDownloadQr = () => {
    const blob = new Blob([qrSvgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `christy-erisson-${appState.design}-qr.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleResetDemo = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setAppState(createInitialState());
    setSearchQuery('');
    setSearchFeedback(null);
  };

  const filteredStudioGuests = useMemo(() => {
    const f = normalizeName(guestFilter);
    if (!f) return appState.guests;
    return appState.guests.filter(
      (g) =>
        normalizeName(g.name).includes(f) ||
        normalizeName(formatSeatLocation(g)).includes(f)
    );
  }, [appState.guests, guestFilter]);

  const coupleParts = useMemo(() => {
    const raw = appState.event.coupleNames.trim();
    const idx = raw.indexOf('&');
    if (idx !== -1) {
      return {
        left: raw.slice(0, idx + 1).trim(),
        right: raw.slice(idx + 1).trim()
      };
    }
    return { left: raw, right: '' };
  }, [appState.event.coupleNames]);

  return (
    <>
      <div className={`app-shell ${isGuestMode ? 'is-guest-mode' : ''}`}>
        {/* LEFT STUDIO SIDEBAR */}
        {!isGuestMode && (
          <aside className="studio-panel" aria-label="3D Seating Studio Controls">
            <header className="studio-header">
              <div>
                <p className="studio-eyebrow">Next.js + Three.js + CSS 3D</p>
                <h1 className="studio-title">Christy &amp; Erisson Studio</h1>
                <p className="studio-subtitle">
                  The Stables, Bendooley Estate · 3 Long Tables (12 seats/side) + Head Table (78
                  seats)
                </p>
              </div>
              <div className="studio-header-actions">
                <a
                  className="btn btn-secondary btn-sm"
                  href={`?view=guest&design=${encodeURIComponent(appState.design)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pure Guest View ↗
                </a>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={handleResetDemo}
                >
                  Reset Demo
                </button>
              </div>
            </header>

            {/* 5-DESIGN VISUAL PICKER */}
            <section className="design-picker-section" aria-label="Choose 3D Experience">
              <div className="section-label-row">
                <span className="section-label">Pick 1 of 5 Designs</span>
                <span className="badge-pill">{activeDesignMeta.techBadge}</span>
              </div>
              <div className="design-cards-grid" role="tablist" aria-label="5 seating designs">
                {DESIGNS.map((d) => {
                  const active = appState.design === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`design-pick-card ${active ? 'active' : ''}`}
                      onClick={() =>
                        setAppState((prev) => ({ ...prev, design: d.id }))
                      }
                    >
                      <span className="design-num">{d.number}</span>
                      <span className="design-copy">
                        <span className="design-name">{d.name}</span>
                        <span className="design-tech">
                          {d.tag} · {d.techBadge}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="idea-description">{activeDesignMeta.description}</p>
            </section>

            {/* STUDIO TABS */}
            <nav className="studio-tabs" role="tablist" aria-label="Studio Tabs">
              <button
                type="button"
                className={`studio-tab ${studioTab === 'options' ? 'active' : ''}`}
                onClick={() => setStudioTab('options')}
              >
                Options
              </button>
              <button
                type="button"
                className={`studio-tab ${studioTab === 'guests' ? 'active' : ''}`}
                onClick={() => setStudioTab('guests')}
              >
                Guests ({appState.guests.length})
              </button>
              <button
                type="button"
                className={`studio-tab ${studioTab === 'qr' ? 'active' : ''}`}
                onClick={() => setStudioTab('qr')}
              >
                QR Code
              </button>
            </nav>

            <div className="studio-tab-body">
              {studioTab === 'options' && (
                <div className="studio-pane active">
                  <div className="control-grid">
                    <div className="control-group">
                      <label htmlFor="input-couple" className="control-label">
                        Couple Names
                      </label>
                      <input
                        id="input-couple"
                        type="text"
                        className="text-input"
                        value={appState.event.coupleNames}
                        onChange={(e) =>
                          setAppState((prev) => ({
                            ...prev,
                            event: {
                              ...prev.event,
                              coupleNames: e.target.value || DEFAULT_EVENT.coupleNames
                            }
                          }))
                        }
                      />
                    </div>
                    <div className="control-group">
                      <label htmlFor="input-date" className="control-label">
                        Wedding Date
                      </label>
                      <input
                        id="input-date"
                        type="text"
                        className="text-input"
                        value={appState.event.dateDisplay}
                        onChange={(e) =>
                          setAppState((prev) => ({
                            ...prev,
                            event: {
                              ...prev.event,
                              dateDisplay: e.target.value || DEFAULT_EVENT.dateDisplay
                            }
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="control-group">
                    <label htmlFor="input-venue" className="control-label">
                      Venue
                    </label>
                    <input
                      id="input-venue"
                      type="text"
                      className="text-input"
                      value={appState.event.venue}
                      onChange={(e) =>
                        setAppState((prev) => ({
                          ...prev,
                          event: {
                            ...prev.event,
                            venue: e.target.value || DEFAULT_EVENT.venue
                          }
                        }))
                      }
                    />
                  </div>

                  <div className="control-group">
                    <span className="control-label">Guest Experience Toggles</span>
                    <div className="toggle-list">
                      <label className="toggle-item">
                        <input
                          type="checkbox"
                          checked={appState.showTablemates}
                          onChange={(e) =>
                            setAppState((prev) => ({
                              ...prev,
                              showTablemates: e.target.checked
                            }))
                          }
                        />
                        <span>Show dinner neighbors (beside &amp; across)</span>
                      </label>
                      <label className="toggle-item">
                        <input
                          type="checkbox"
                          checked={appState.showMeal}
                          onChange={(e) =>
                            setAppState((prev) => ({
                              ...prev,
                              showMeal: e.target.checked
                            }))
                          }
                        />
                        <span>Show pre-selected menu badge</span>
                      </label>
                      <label className="toggle-item">
                        <input
                          type="checkbox"
                          checked={appState.autocomplete}
                          onChange={(e) =>
                            setAppState((prev) => ({
                              ...prev,
                              autocomplete: e.target.checked
                            }))
                          }
                        />
                        <span>Live name autocomplete suggestions</span>
                      </label>
                    </div>
                  </div>

                  <div className="control-group">
                    <span className="control-label">Rundown Countdown Preview</span>
                    <span className="control-hint">
                      Test how the Next Event Countdown behaves during 14 Feb 2027:
                    </span>
                    <div className="sim-pills">
                      {(
                        [
                          [null, 'Live Clock'],
                          ['15:45', '3:45 PM (Pre-Ceremony)'],
                          ['18:12', '6:12 PM (Before Dinner)'],
                          ['20:15', '8:15 PM (Before Cake)']
                        ] as [string | null, string][]
                      ).map(([val, label]) => (
                        <button
                          key={label}
                          type="button"
                          className={`sim-pill ${simulatedWeddingTime === val ? 'active' : ''}`}
                          onClick={() => setSimulatedWeddingTime(val)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {studioTab === 'guests' && (
                <div className="studio-pane active">
                  <div className="guests-summary-bar">
                    <span className="guests-summary-text">
                      {appState.guests.length} seats · 3 long tables (12/side) + Head Table
                    </span>
                  </div>

                  <form className="add-guest-card" onSubmit={handleAddGuest}>
                    <div className="add-guest-title">Add or Reassign Seat</div>
                    <input
                      type="text"
                      className="text-input"
                      placeholder="Full name"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      required
                    />
                    <div className="add-guest-triple">
                      <select
                        className="select-input"
                        value={newTable}
                        onChange={(e) => setNewTable(e.target.value)}
                        aria-label="Table"
                      >
                        {Object.keys(TABLES).map((k) => (
                          <option key={k} value={k}>
                            {k}
                          </option>
                        ))}
                      </select>
                      <select
                        className="select-input"
                        value={newTable === 'Head Table' ? 'Front' : newSide}
                        disabled={newTable === 'Head Table'}
                        onChange={(e) => setNewSide(e.target.value as SideId)}
                        aria-label="Side"
                      >
                        <option value="Left">Left Side</option>
                        <option value="Right">Right Side</option>
                        {newTable === 'Head Table' && <option value="Front">Front</option>}
                      </select>
                      <input
                        type="number"
                        className="text-input"
                        min={1}
                        max={newTable === 'Head Table' ? 6 : 12}
                        value={newSeat}
                        onChange={(e) => setNewSeat(Number(e.target.value))}
                        aria-label="Seat number"
                      />
                    </div>
                    <div className="add-guest-row">
                      <input
                        type="text"
                        className="text-input"
                        placeholder="Meal (optional)"
                        value={newMeal}
                        onChange={(e) => setNewMeal(e.target.value)}
                      />
                      <input
                        type="text"
                        className="text-input"
                        placeholder="Personal note (optional)"
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                      />
                    </div>
                    <button type="submit" className="btn btn-primary btn-sm">
                      Add Guest to Seat
                    </button>
                  </form>

                  <details className="csv-import-details">
                    <summary className="csv-import-summary">
                      Paste / Import CSV (Name, Table, Side, Seat, Meal, Note)
                    </summary>
                    <div className="csv-import-body">
                      <textarea
                        className="textarea-input"
                        rows={3}
                        placeholder="Name, Table, Side, Seat, Meal, Note&#10;Sophie Chan, Table 2, Left, 4, Wild Barramundi, Cheers!"
                        value={csvText}
                        onChange={(e) => setCsvText(e.target.value)}
                      />
                      <div className="csv-import-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={handleImportCsv}
                        >
                          Import CSV
                        </button>
                        {csvStatus && <span className="status-msg">{csvStatus}</span>}
                      </div>
                    </div>
                  </details>

                  <input
                    type="search"
                    className="text-input"
                    placeholder="Filter 78 guests by name, table, or seat..."
                    value={guestFilter}
                    onChange={(e) => setGuestFilter(e.target.value)}
                  />

                  <ul className="studio-guest-list" aria-label="Guest list">
                    {filteredStudioGuests.map((g) => (
                      <li key={g.id} className="studio-guest-row">
                        <div
                          className="studio-guest-info"
                          onClick={() => handleSelectGuest(g)}
                          style={{ cursor: 'pointer' }}
                        >
                          <span className="studio-guest-name">{g.name}</span>
                          <span className="studio-guest-meta">
                            {formatSeatLocation(g)} · {g.meal}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs"
                          onClick={() => handleSelectGuest(g)}
                        >
                          Locate
                        </button>
                        <button
                          type="button"
                          className="row-delete-btn"
                          aria-label={`Remove ${g.name}`}
                          onClick={() =>
                            setAppState((prev) => ({
                              ...prev,
                              guests: prev.guests.filter((item) => item.id !== g.id),
                              activeGuestId:
                                prev.activeGuestId === g.id ? null : prev.activeGuestId
                            }))
                          }
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {studioTab === 'qr' && (
                <div className="studio-pane active">
                  <div className="control-group">
                    <label htmlFor="qr-url-input" className="control-label">
                      QR Target URL
                    </label>
                    <input
                      id="qr-url-input"
                      type="url"
                      className="text-input"
                      value={activeQrUrl}
                      onChange={(e) =>
                        setAppState((prev) => ({
                          ...prev,
                          qrUrlOverride: e.target.value || null
                        }))
                      }
                    />
                    <span className="control-hint">
                      Links straight to Pure Guest View for whichever 3D design you select.
                    </span>
                  </div>

                  <div className="qr-actions-row">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={handleDownloadQr}
                    >
                      Download QR (.svg)
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => window.print()}
                    >
                      Print Entrance Sign
                    </button>
                  </div>

                  <div className="sign-preview-card">
                    <DovesSvg className="sign-doves-svg" />
                    <p className="sign-preview-eyebrow">WELCOME TO THE WEDDING OF</p>
                    <h2 className="sign-preview-couple">{appState.event.coupleNames}</h2>
                    <p className="sign-preview-date">
                      {appState.event.dateDisplay.toUpperCase()}
                    </p>
                    <div
                      className="qr-svg-wrap"
                      dangerouslySetInnerHTML={{ __html: qrSvgMarkup }}
                    />
                    <p className="sign-preview-cta">SCAN TO FIND YOUR SEAT</p>
                    <p className="sign-preview-sub">
                      Point your phone camera here &amp; enter your name
                    </p>
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* RIGHT PREVIEW STAGE */}
        <main className="stage">
          {!isGuestMode && (
            <div className="stage-topbar">
              <div className="stage-active-label">
                <span className="stage-num">{activeDesignMeta.number}</span>
                <span>{activeDesignMeta.name}</span>
              </div>
              <div className="frame-toggle-group" role="group" aria-label="Viewport Size">
                <button
                  type="button"
                  className={`frame-toggle-btn ${frameMode === 'wide' ? 'active' : ''}`}
                  onClick={() => setFrameMode('wide')}
                >
                  Wide 3D Stage
                </button>
                <button
                  type="button"
                  className={`frame-toggle-btn ${frameMode === 'phone' ? 'active' : ''}`}
                  onClick={() => setFrameMode('phone')}
                >
                  Phone Preview
                </button>
              </div>
            </div>
          )}

          <div
            className={`preview-container ${
              isGuestMode
                ? 'is-fullbleed'
                : frameMode === 'phone'
                ? 'phone-frame'
                : 'wide-stage-frame'
            }`}
          >
            {!isGuestMode && frameMode === 'phone' && (
              <div className="phone-notch" aria-hidden="true">
                <span className="notch-speaker" />
                <span className="notch-camera" />
              </div>
            )}

            <div id="guest-app" className="guest-canvas">
              <div className="guest-shell">
                {/* Stationery Header (Shown on Entry Point and Designs 01–04; condensed inside Design 05 once seat is found) */}
                {(appState.design !== 'editorial-booklet' || !selectedGuest) && (
                  <header className="stationery-header">
                    <p className="micro-kicker">Welcome to the wedding of</p>
                    <h2 className="couple-heading">
                      {coupleParts.right ? (
                        <>
                          {coupleParts.left}{' '}
                          <span className="couple-break">{coupleParts.right}</span>
                        </>
                      ) : (
                        coupleParts.left
                      )}
                    </h2>
                    <p className="date-line">
                      {appState.event.dateDisplay.toUpperCase()} ·{' '}
                      {appState.event.locationShort.toUpperCase()}
                    </p>
                  </header>
                )}

                {/* Unified Search Bar for Designs 01–04 (Design 05 uses its dedicated Entry Point first) */}
                {appState.design !== 'editorial-booklet' && (
                  <section className="lookup-bar-wrap" aria-label="Find Your Seat">
                    <form className="inline-lookup-form" onSubmit={handleLookupSubmit}>
                      <div className="search-field-wrap">
                        <div className="search-box-oxblood">
                          <svg
                            className="search-icon"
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
                            className="guest-search-input-light"
                            placeholder="TYPE YOUR NAME (E.G. JANE APPLESEED)"
                            value={searchQuery}
                            onFocus={() => setShowDropdown(true)}
                            onBlur={() => setTimeout(() => setShowDropdown(false), 140)}
                            onChange={(e) => {
                              setSearchQuery(e.target.value);
                              setShowDropdown(true);
                            }}
                            aria-label="Enter your first and last name"
                          />
                          {(searchQuery || selectedGuest) && (
                            <button
                              type="button"
                              className="clear-search-x"
                              onClick={handleClearGuest}
                              aria-label="Clear search"
                            >
                              ×
                            </button>
                          )}
                        </div>

                        {showDropdown && autocompleteMatches.length > 0 && (
                          <ul className="autocomplete-list" role="listbox">
                            {autocompleteMatches.map((g) => (
                              <li key={g.id}>
                                <button
                                  type="button"
                                  className="autocomplete-item"
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    handleSelectGuest(g);
                                  }}
                                >
                                  <span>{g.name}</span>
                                  <span className="autocomplete-hint">
                                    {formatSeatLocation(g)}
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <button type="submit" className="find-seat-btn">
                        Find My Seat
                      </button>
                    </form>

                    {searchFeedback && (
                      <div className="lookup-feedback-banner">
                        {searchFeedback.mode === 'none' ? (
                          <p>
                            We couldn’t find that name — try entering your first or last name, or
                            tap any seat below.
                          </p>
                        ) : (
                          <div className="feedback-choices">
                            <span>Did you mean:</span>
                            {searchFeedback.matches.map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                className="feedback-choice-pill"
                                onClick={() => handleSelectGuest(m)}
                              >
                                {m.name} ({formatSeatLocation(m)})
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </section>
                )}

                {/* Active Design Stage */}
                <section className="active-design-stage">
                  {(appState.design === 'webgl-eagle' ||
                    appState.design === 'candlelit-stage') && (
                    <EagleWebGLHall
                      guests={appState.guests}
                      selectedGuest={selectedGuest}
                      onSelectGuest={handleSelectGuest}
                      variant={
                        appState.design === 'candlelit-stage'
                          ? 'candlelit'
                          : 'architectural'
                      }
                    />
                  )}

                  {appState.design === 'lace-envelope' && (
                    <LaceEnvelope3D
                      event={appState.event}
                      guests={appState.guests}
                      selectedGuest={selectedGuest}
                      onSelectGuest={handleSelectGuest}
                      showMeal={appState.showMeal}
                      showTablemates={appState.showTablemates}
                    />
                  )}

                  {appState.design === 'paper-isometric' && (
                    <PaperIsometricHall
                      guests={appState.guests}
                      selectedGuest={selectedGuest}
                      onSelectGuest={handleSelectGuest}
                    />
                  )}

                  {appState.design === 'editorial-booklet' && (
                    <EditorialBooklet3D
                      event={appState.event}
                      guests={appState.guests}
                      selectedGuest={selectedGuest}
                      onSelectGuest={handleSelectGuest}
                      onClearGuest={handleClearGuest}
                      autocomplete={appState.autocomplete}
                      simulatedWeddingTime={simulatedWeddingTime}
                    />
                  )}
                </section>

                <footer className="guest-footer">{appState.event.venue}</footer>
              </div>
            </div>
          </div>

          {/* Quick Demo Guest Pills */}
          {!isGuestMode && (
            <section className="demo-chips-bar" aria-label="Quick Demo Guests">
              <span className="demo-chips-label">Try jumping straight to a seat:</span>
              <div className="demo-chips">
                <button
                  type="button"
                  className="demo-chip"
                  onClick={() => handleQuickDemoGuest('Jane Appleseed')}
                >
                  Jane Appleseed (Table 2 · L7)
                </button>
                <button
                  type="button"
                  className="demo-chip"
                  onClick={() => handleQuickDemoGuest('Chloé Laurent')}
                >
                  Chloé Laurent (Table 1 · R4)
                </button>
                <button
                  type="button"
                  className="demo-chip"
                  onClick={() => handleQuickDemoGuest("Liam O'Connor")}
                >
                  Liam O’Connor (Table 3 · L9)
                </button>
                <button
                  type="button"
                  className="demo-chip"
                  onClick={() => handleQuickDemoGuest('Elena Vance')}
                >
                  Elena Vance (Head Table)
                </button>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* PRINT-ONLY ENTRANCE WELCOME SIGN */}
      <section id="print-sign" className="print-sign" aria-hidden="true">
        <div className="print-sign-inner">
          <DovesSvg className="sign-doves-svg print-doves-svg" />
          <p className="print-eyebrow">WELCOME TO THE WEDDING OF</p>
          <h1 className="print-couple">{appState.event.coupleNames}</h1>
          <p className="print-meta">
            {appState.event.dateDisplay.toUpperCase()} · {appState.event.venue.toUpperCase()}
          </p>
          <div className="print-divider" />
          <h2 className="print-heading">FIND YOUR SEAT</h2>
          <p className="print-sub">
            Scan the code with your phone camera, type your name, and fly straight to your table.
          </p>
          <div
            className="print-qr-container"
            dangerouslySetInnerHTML={{ __html: qrSvgMarkup }}
          />
          <p className="print-url">{activeQrUrl}</p>
        </div>
      </section>
    </>
  );
}
