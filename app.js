(function () {
  'use strict';

  const DATA = window.SEATING_DATA;
  const STORAGE_KEY = 'wedding_seating_mockup_v3';

  const els = {
    pureGuestLink: document.getElementById('pure-guest-link'),
    resetDemoBtn: document.getElementById('reset-demo-btn'),
    ideaPills: document.getElementById('idea-pills'),
    activeIdeaBadge: document.getElementById('active-idea-badge'),
    activeIdeaDesc: document.getElementById('active-idea-desc'),
    studioTabs: document.querySelectorAll('.studio-tab'),
    studioPanes: document.querySelectorAll('.studio-pane'),
    paletteGrid: document.getElementById('palette-grid'),
    customColorInput: document.getElementById('custom-color-input'),
    resetColorBtn: document.getElementById('reset-color-btn'),
    inputCouple: document.getElementById('input-couple'),
    inputDate: document.getElementById('input-date'),
    inputVenue: document.getElementById('input-venue'),
    toggleTablemates: document.getElementById('toggle-tablemates'),
    toggleMeal: document.getElementById('toggle-meal'),
    toggleAutocomplete: document.getElementById('toggle-autocomplete'),
    guestsSummaryText: document.getElementById('guests-summary-text'),
    addGuestForm: document.getElementById('add-guest-form'),
    addGuestName: document.getElementById('add-guest-name'),
    addGuestTable: document.getElementById('add-guest-table'),
    addGuestMeal: document.getElementById('add-guest-meal'),
    addGuestNote: document.getElementById('add-guest-note'),
    csvInput: document.getElementById('csv-input'),
    importCsvBtn: document.getElementById('import-csv-btn'),
    csvStatus: document.getElementById('csv-status'),
    studioGuestFilter: document.getElementById('studio-guest-filter'),
    studioGuestList: document.getElementById('studio-guest-list'),
    qrUrlInput: document.getElementById('qr-url-input'),
    downloadQrBtn: document.getElementById('download-qr-btn'),
    printSignBtn: document.getElementById('print-sign-btn'),
    qrPreviewCouple: document.getElementById('qr-preview-couple'),
    qrPreviewDate: document.getElementById('qr-preview-date'),
    qrCodeContainer: document.getElementById('qr-code-container'),
    ideasOverviewList: document.getElementById('ideas-overview-list'),
    guestApp: document.getElementById('guest-app'),
    demoChips: document.querySelectorAll('[data-demo-guest]'),
    printCoupleNames: document.getElementById('print-couple-names'),
    printDateVenue: document.getElementById('print-date-venue'),
    printQrContainer: document.getElementById('print-qr-container'),
    printUrlCaption: document.getElementById('print-url-caption')
  };

  let state = loadState();
  let transientSearch = {
    query: '',
    feedback: null, // { mode: 'multiple'|'suggest'|'none', matches: [] }
    inspectedTable: null
  };
  let lastGeneratedQrSvg = '';

  /* =========================================================
     UTILITIES
     ========================================================= */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function deriveInitials(coupleNames) {
    const parts = String(coupleNames || '')
      .split(/&|and|\+/i)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
    if (parts.length >= 2) {
      return {
        first: parts[0][0].toUpperCase(),
        second: parts[1][0].toUpperCase()
      };
    }
    return { first: 'C', second: 'E' };
  }

  function deriveMonogram(coupleNames) {
    if (normalizeName(coupleNames) === 'christy erisson') {
      return 'EC';
    }
    const init = deriveInitials(coupleNames);
    return init.first + init.second;
  }

  function tableDisplayLabel(tableVal) {
    const key = String(tableVal || '').trim();
    if (!key) return 'Table';
    if (DATA.TABLES[key]) return DATA.TABLES[key].label;
    if (/^head/i.test(key)) return 'Head Table';
    if (/^table/i.test(key)) return key;
    return 'Table ' + key;
  }

  function tableThemeName(tableVal) {
    const key = String(tableVal || '').trim();
    return DATA.TABLES[key] ? DATA.TABLES[key].themeName : '';
  }

  /* =========================================================
     HAND-DRAWN & STATIONERY SVG ILLUSTRATIONS
     ========================================================= */
  function getDovesSvg() {
    return (
      '<svg class="card-doves-svg" viewBox="0 0 120 42" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M56 21c-4-7-11-14-21-15 3 5 3 10-1 14-6-3-14-4-20-1 5 4 10 6 16 7-4 3-9 5-13 6 7 2 16 1 23-3 5-2 10-4 14-5"></path>' +
        '<path d="M46 21c3-2 7-2 10 0M51 17c1-1 3-1 4 0"></path>' +
        '<path d="M64 21c4-7 11-14 21-15-3 5-3 10 1 14 6-3 14-4 20-1-5 4-10 6-16 7 4 3 9 5 13 6-7 2-16 1-23-3-5-2-10-4-14-5"></path>' +
        '<path d="M74 21c-3-2-7-2-10 0M69 17c-1-1-3-1-4 0"></path>' +
        '<path d="M57 22c1 1.8 3 3 3 3s2-1.2 3-3c.8-1.4-.2-3-1.8-3-.7 0-1.1.4-1.2.9-.1-.5-.5-.9-1.2-.9-1.6 0-2.6 1.6-1.8 3z"></path>' +
      '</svg>'
    );
  }

  function getMonogramSvg(coupleNames) {
    const isCE = normalizeName(coupleNames) === 'christy erisson';
    const init = deriveInitials(coupleNames);
    const topChar = isCE ? 'E' : init.first;
    const bottomChar = isCE ? 'C' : init.second;
    return (
      '<svg class="envelope-monogram" viewBox="0 0 80 86" aria-hidden="true">' +
        '<text x="34" y="42" text-anchor="middle" fill="currentColor" font-family="\'Pinyon Script\', cursive" font-size="38">' + esc(topChar) + '</text>' +
        '<text x="48" y="72" text-anchor="middle" fill="currentColor" font-family="\'Pinyon Script\', cursive" font-size="38">' + esc(bottomChar) + '</text>' +
      '</svg>'
    );
  }

  function getLaceEnvelopeLinesSvg() {
    return (
      '<svg class="lace-envelope-lines" viewBox="0 0 340 220" preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="M0 198 L138 110 M340 198 L202 110" stroke="rgba(70,0,0,0.12)" stroke-width="1" fill="none"></path>' +
        '<path d="M0 0 L170 132 L340 0" stroke="rgba(70,0,0,0.16)" stroke-width="1.2" fill="rgba(255,255,255,0.22)"></path>' +
        '<path d="M4 3 C18 22, 34 34, 52 46 C70 58, 86 72, 104 86 C122 100, 142 116, 170 134 C198 116, 218 100, 236 86 C254 72, 270 58, 288 46 C306 34, 322 22, 336 3" ' +
          'fill="none" stroke="rgba(255,255,255,0.92)" stroke-width="7" stroke-dasharray="1 10" stroke-linecap="round"></path>' +
        '<path d="M10 8 L170 136 L330 8" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="2.5" stroke-dasharray="3 6"></path>' +
      '</svg>'
    );
  }

  function getCallaLilySvg() {
    return (
      '<svg class="calla-lily-svg" viewBox="0 0 110 110" fill="none" aria-hidden="true">' +
        '<path d="M18 96 C38 78, 56 58, 72 34" stroke="#6E7F5D" stroke-width="2.4" stroke-linecap="round"></path>' +
        '<path d="M24 102 C48 86, 66 74, 82 62" stroke="#7E8F6C" stroke-width="2" stroke-linecap="round"></path>' +
        '<path d="M72 36 C64 20, 76 6, 90 12 C96 15, 92 34, 72 38 Z" fill="#FCFBF8" stroke="#DFDBD0" stroke-width="1.2"></path>' +
        '<path d="M75 30 C80 21, 84 16, 87 13" stroke="#E2CA6A" stroke-width="2.2" stroke-linecap="round"></path>' +
        '<path d="M80 62 C78 48, 92 42, 99 51 C103 56, 95 69, 80 65 Z" fill="#FAF8F4" stroke="#DFDBD0" stroke-width="1.2"></path>' +
        '<path d="M83 59 C88 54, 92 52, 94 51" stroke="#E2CA6A" stroke-width="1.8" stroke-linecap="round"></path>' +
      '</svg>'
    );
  }

  function getTimelineIconSvg(iconName) {
    const icons = {
      chapel:
        '<path d="M32 9v8M28 13h8"></path>' +
        '<path d="M26 24l6-7 6 7v7H26z"></path>' +
        '<path d="M14 34l18-10 18 10v20H14z"></path>' +
        '<path d="M28 54V42a4 4 0 0 1 8 0v12"></path>' +
        '<path d="M20 40v5M44 40v5M10 54h44"></path>',
      rings:
        '<path d="M17 31c0-9 7-15 15-15s15 6 15 15l-15 19-15-19z"></path>' +
        '<path d="M19 31h26M22 21c2-4 18-4 20 0"></path>' +
        '<circle cx="28" cy="30" r="6"></circle>' +
        '<circle cx="37" cy="31" r="6"></circle>',
      champagne:
        '<path d="M25 14h14l-2 9a5 5 0 0 1-10 0l-2-9zM32 28v7M27 35h10"></path>' +
        '<path d="M17 35h14l-2 9a5 5 0 0 1-10 0l-2-9zM24 49v6M19 55h10"></path>' +
        '<path d="M33 35h14l-2 9a5 5 0 0 1-10 0l-2-9zM40 49v6M35 55h10"></path>' +
        '<path d="M12 55h40"></path>',
      camera:
        '<rect x="13" y="23" width="38" height="26" rx="4"></rect>' +
        '<path d="M24 23l3-6h10l3 6"></path>' +
        '<circle cx="32" cy="36" r="8"></circle>' +
        '<circle cx="32" cy="36" r="3.5"></circle>' +
        '<path d="M43 29h2M18 16l2 2M46 15l-2 2"></path>',
      dinner:
        '<path d="M14 26h36M16 26l-2 24M48 26l2 24M24 26l-1 24M40 26l1 24"></path>' +
        '<ellipse cx="26" cy="23" rx="5" ry="2.5"></ellipse>' +
        '<ellipse cx="38" cy="23" rx="5" ry="2.5"></ellipse>' +
        '<path d="M32 26V14M29 14h6M32 10v2"></path>',
      cake:
        '<path d="M18 39c0-5 7-8 14-8s14 3 14 8v11c0 4-6 7-14 7s-14-3-14-7V39z"></path>' +
        '<path d="M23 32v-7c0-4 4-6 9-6s9 2 9 6v7"></path>' +
        '<path d="M18 42c3 3 6 3 9 0s6-3 10 0 6 3 9 0"></path>' +
        '<path d="M32 19c1.2-2.2 3-3.4 3-5a3 3 0 0 0-3-3 3 3 0 0 0-3 3c0 1.6 1.8 2.8 3 5z"></path>',
      disco:
        '<path d="M32 9v8"></path>' +
        '<circle cx="32" cy="36" r="17"></circle>' +
        '<ellipse cx="32" cy="36" rx="9" ry="17"></ellipse>' +
        '<path d="M15 36h34M18 27h28M18 45h28"></path>' +
        '<path d="M11 19l2 2M53 19l-2 2M11 49l2-2M53 49l-2-2"></path>',
      car:
        '<path d="M14 39l4-11h24l6 11"></path>' +
        '<rect x="10" y="39" width="44" height="10" rx="3"></rect>' +
        '<circle cx="20" cy="50" r="5"></circle>' +
        '<circle cx="44" cy="50" r="5"></circle>' +
        '<path d="M27 24c-3-4-7-3-7 1s4 3 7 1c3 2 7 3 7-1s-4-5-7-1z"></path>'
    };
    const path = icons[iconName] || icons.rings;
    return (
      '<svg class="timeline-icon" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        path +
      '</svg>'
    );
  }

  /* =========================================================
     STATE & PERSISTENCE
     ========================================================= */
  function createDefaultState() {
    return {
      event: clone(DATA.DEFAULT_EVENT),
      guests: clone(DATA.DEFAULT_GUESTS),
      idea: 'classic',
      theme: 'oxblood',
      customColor: null,
      options: {
        showTablemates: true,
        showMeal: true,
        autocomplete: true
      },
      activeGuestId: null,
      conciergeTab: 'seat',
      envelopeOpened: false,
      qrUrlOverride: null
    };
  }

  function loadState() {
    let base = createDefaultState();
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        base = Object.assign(base, parsed);
        base.event = Object.assign(createDefaultState().event, parsed.event || {});
        base.options = Object.assign(createDefaultState().options, parsed.options || {});
        if (Array.isArray(parsed.guests) && parsed.guests.length > 0) {
          base.guests = parsed.guests;
        }
      }
    } catch (_err) {
      // Ignore storage errors in private browsing
    }

    const params = new URLSearchParams(window.location.search);
    const paramIdea = params.get('idea');
    const paramTheme = params.get('theme');
    const paramView = params.get('view');

    if (paramIdea && DATA.IDEAS.some(function (i) { return i.id === paramIdea; })) {
      base.idea = paramIdea;
    }
    if (paramTheme && DATA.THEMES.some(function (t) { return t.id === paramTheme; })) {
      base.theme = paramTheme;
      base.customColor = null;
    }
    if (paramView === 'guest') {
      document.body.classList.add('guest-mode');
    }

    return base;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore quota errors
    }
  }

  /* =========================================================
     SMART GUEST SEARCH & FUZZY MATCHING
     ========================================================= */
  function normalizeName(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/['’`]/g, '')
      .replace(/[-_]/g, ' ')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;

    const prev = new Array(b.length + 1);
    const curr = new Array(b.length + 1);
    for (let j = 0; j <= b.length; j += 1) prev[j] = j;

    for (let i = 1; i <= a.length; i += 1) {
      curr[0] = i;
      for (let j = 1; j <= b.length; j += 1) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        curr[j] = Math.min(
          curr[j - 1] + 1,
          prev[j] + 1,
          prev[j - 1] + cost
        );
      }
      for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j];
    }
    return prev[b.length];
  }

  function tokenDistanceMatch(queryTokens, nameTokens) {
    if (!queryTokens.length || !nameTokens.length) return null;
    let totalDist = 0;
    for (let i = 0; i < queryTokens.length; i += 1) {
      const qt = queryTokens[i];
      let best = Infinity;
      for (let j = 0; j < nameTokens.length; j += 1) {
        const nt = nameTokens[j];
        if (nt.indexOf(qt) === 0 || qt.indexOf(nt) === 0) {
          best = 0;
          break;
        }
        const d = levenshtein(qt, nt);
        if (d < best) best = d;
      }
      const maxAllowed = qt.length >= 4 ? 2 : 1;
      if (best > maxAllowed) return null;
      totalDist += best;
    }
    return totalDist;
  }

  function getAutocompleteMatches(rawQuery) {
    const q = normalizeName(rawQuery);
    if (!q) return [];
    const exact = [];
    const prefix = [];
    const substring = [];

    state.guests.forEach(function (g) {
      const norm = normalizeName(g.name);
      if (norm === q) {
        exact.push(g);
      } else if (norm.indexOf(q) === 0) {
        prefix.push(g);
      } else if (norm.indexOf(q) !== -1) {
        substring.push(g);
      }
    });

    return exact.concat(prefix, substring).slice(0, 6);
  }

  function findGuests(rawQuery) {
    const q = normalizeName(rawQuery);
    if (!q) return { mode: 'empty', matches: [] };

    const exactMatches = state.guests.filter(function (g) {
      return normalizeName(g.name) === q;
    });
    if (exactMatches.length === 1) {
      return { mode: 'exact', matches: exactMatches };
    }
    if (exactMatches.length > 1) {
      return { mode: 'multiple', matches: exactMatches };
    }

    const qTokens = q.split(' ').filter(Boolean);
    const substringMatches = state.guests.filter(function (g) {
      const norm = normalizeName(g.name);
      if (norm.indexOf(q) !== -1) return true;
      const tokens = norm.split(' ');
      return qTokens.every(function (qt) {
        return tokens.some(function (nt) { return nt.indexOf(qt) === 0; });
      });
    });

    if (substringMatches.length === 1) {
      return { mode: 'exact', matches: substringMatches };
    }
    if (substringMatches.length > 1) {
      return { mode: 'multiple', matches: substringMatches };
    }

    const fuzzyScored = [];
    state.guests.forEach(function (g) {
      const norm = normalizeName(g.name);
      const nTokens = norm.split(' ').filter(Boolean);
      const tokenScore = tokenDistanceMatch(qTokens, nTokens);
      const fullDist = levenshtein(q, norm);
      if (tokenScore !== null) {
        fuzzyScored.push({ guest: g, score: tokenScore });
      } else if (q.length >= 4 && fullDist <= 2) {
        fuzzyScored.push({ guest: g, score: fullDist + 1 });
      }
    });

    fuzzyScored.sort(function (a, b) { return a.score - b.score; });

    if (fuzzyScored.length === 1 && fuzzyScored[0].score <= 2) {
      return { mode: 'exact', matches: [fuzzyScored[0].guest] };
    }
    if (fuzzyScored.length > 0) {
      return {
        mode: 'suggest',
        matches: fuzzyScored.slice(0, 3).map(function (item) { return item.guest; })
      };
    }

    return { mode: 'none', matches: [] };
  }

  /* =========================================================
     THEME & CONTRAST MANAGEMENT
     ========================================================= */
  function hexToRgb(hex) {
    const clean = String(hex || '').replace('#', '');
    if (clean.length !== 6) return { r: 61, g: 3, b: 3 };
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function relativeLuminance(hex) {
    const rgb = hexToRgb(hex);
    const srgb = [rgb.r, rgb.g, rgb.b].map(function (v) {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
  }

  function applyTheme() {
    const appEl = els.guestApp;
    appEl.setAttribute('data-theme', state.theme);

    const inlineProps = [
      '--bg',
      '--bg-elevated',
      '--ink',
      '--ink-muted',
      '--ink-soft',
      '--border',
      '--card-surface'
    ];

    if (state.customColor) {
      const lum = relativeLuminance(state.customColor);
      const isLight = lum > 0.38;
      appEl.style.setProperty('--bg', state.customColor);
      appEl.style.setProperty('--bg-elevated', isLight ? 'rgba(24, 21, 18, 0.05)' : 'rgba(255, 255, 255, 0.08)');
      appEl.style.setProperty('--ink', isLight ? '#2B1515' : '#FEFDFA');
      appEl.style.setProperty('--ink-muted', isLight ? 'rgba(43, 21, 21, 0.76)' : '#FAE5D5');
      appEl.style.setProperty('--ink-soft', isLight ? 'rgba(43, 21, 21, 0.6)' : 'rgba(250, 229, 213, 0.68)');
      appEl.style.setProperty('--border', isLight ? 'rgba(43, 21, 21, 0.34)' : 'rgba(254, 253, 250, 0.45)');
      appEl.style.setProperty('--card-surface', isLight ? 'rgba(255, 255, 255, 0.65)' : 'rgba(255, 255, 255, 0.07)');
    } else {
      inlineProps.forEach(function (prop) {
        appEl.style.removeProperty(prop);
      });
    }
  }

  function getActiveThemeMeta() {
    return DATA.THEMES.find(function (t) { return t.id === state.theme; }) || DATA.THEMES[0];
  }

  /* =========================================================
     GUEST APP RENDERERS (4 IDEAS)
     ========================================================= */
  function getActiveGuest() {
    if (!state.activeGuestId) return null;
    return state.guests.find(function (g) { return g.id === state.activeGuestId; }) || null;
  }

  function getTablemates(tableId) {
    return state.guests.filter(function (g) {
      return String(g.table).toLowerCase() === String(tableId).toLowerCase();
    });
  }

  function formatCoupleHeading(coupleNames, compact) {
    const raw = String(coupleNames || '').trim();
    if (!compact && raw.indexOf('&') !== -1) {
      const idx = raw.indexOf('&');
      const left = raw.slice(0, idx + 1).trim();
      const right = raw.slice(idx + 1).trim();
      if (left && right) {
        return esc(left) + '<br>' + esc(right);
      }
    }
    return esc(raw);
  }

  function renderHeader(compact) {
    const dateUpper = String(state.event.dateDisplay || '').toUpperCase();
    const locUpper = state.event.locationShort ? ' · ' + String(state.event.locationShort).toUpperCase() : '';
    return (
      '<header class="stationery-header' + (compact ? ' compact' : '') + '">' +
        '<p class="micro-kicker">Welcome to the wedding of</p>' +
        '<h2 class="couple-heading">' + formatCoupleHeading(state.event.coupleNames, compact) + '</h2>' +
        '<p class="date-line">' + esc(dateUpper + locUpper) + '</p>' +
        (compact ? '<p class="venue-line">' + esc(state.event.venue) + '</p>' : '') +
      '</header>'
    );
  }

  function renderLookupView() {
    let feedbackHtml = '';
    const fb = transientSearch.feedback;

    if (fb && fb.mode === 'multiple') {
      feedbackHtml =
        '<div class="feedback-card">' +
          '<p class="feedback-title">Multiple guests found</p>' +
          '<p class="feedback-body">Please select your name below to reveal your table.</p>' +
          '<div class="choice-list">' +
            fb.matches.map(function (g) {
              return (
                '<button type="button" class="choice-btn" data-select-guest="' + esc(g.id) + '">' +
                  '<span class="choice-name">' + esc(g.name) + '</span>' +
                  '<span class="choice-hint">' + esc(g.hint || 'Guest') + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</div>';
    } else if (fb && fb.mode === 'suggest') {
      feedbackHtml =
        '<div class="feedback-card">' +
          '<p class="feedback-title">Did you mean…</p>' +
          '<p class="feedback-body">Tap the closest match below, or try entering your last name.</p>' +
          '<div class="choice-list">' +
            fb.matches.map(function (g) {
              return (
                '<button type="button" class="choice-btn" data-select-guest="' + esc(g.id) + '">' +
                  '<span class="choice-name">' + esc(g.name) + '</span>' +
                  '<span class="choice-hint">' + esc(g.hint || 'Tap to view') + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</div>';
    } else if (fb && fb.mode === 'none') {
      feedbackHtml =
        '<div class="feedback-card">' +
          '<p class="feedback-title">We couldn’t find that name</p>' +
          '<p class="feedback-body">Try entering just your first or last name, or check with our courtyard welcome host.</p>' +
        '</div>';
    }

    return (
      '<div class="paper-card">' +
        getDovesSvg() +
        '<form id="guest-lookup-form" class="lookup-section" autocomplete="off">' +
          '<div class="lookup-prompts">' +
            '<p class="lookup-title">Find Your Seat</p>' +
            '<p class="lookup-subtitle">Enter your first and last name to find your table</p>' +
          '</div>' +
          '<div class="search-field-wrap">' +
            '<div class="search-box">' +
              '<svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">' +
                '<circle cx="11" cy="11" r="7"></circle>' +
                '<path d="M20 20l-3.5-3.5"></path>' +
              '</svg>' +
              '<input id="guest-search-input" class="guest-search-input" type="text" value="' + esc(transientSearch.query) + '" placeholder="JANE APPLESEED" aria-label="Enter your first and last name">' +
            '</div>' +
            '<ul id="guest-autocomplete" class="autocomplete-list" hidden></ul>' +
          '</div>' +
          '<button type="submit" class="cta-btn">Find My Table</button>' +
          feedbackHtml +
        '</form>' +
      '</div>'
    );
  }

  function renderTablematesBlock(tableId, guestId) {
    if (!state.options.showTablemates) return '';
    const mates = getTablemates(tableId);
    if (!mates.length) return '';
    return (
      '<div class="tablemates-box">' +
        '<p class="tablemates-label">Seated at ' + esc(tableDisplayLabel(tableId)) + '</p>' +
        '<div class="tablemates-list">' +
          mates.map(function (m) {
            const isSelf = m.id === guestId;
            return '<span class="tablemate-chip' + (isSelf ? ' is-self' : '') + '">' + esc(m.name) + '</span>';
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  function renderClassicResult(guest, omitBackLink) {
    const tLabel = tableDisplayLabel(guest.table);
    const tTheme = guest.tableName || tableThemeName(guest.table);
    return (
      '<div class="paper-card seat-reveal-card">' +
        getDovesSvg() +
        '<p class="seat-welcome-tag">Welcome</p>' +
        '<h3 class="seat-guest-name">' + esc(guest.name) + '</h3>' +
        '<div class="ornamental-rule"></div>' +
        '<p class="seat-table-number">' + esc(tLabel) + '</p>' +
        (tTheme ? '<p class="seat-table-theme">“' + esc(tTheme) + '”</p>' : '') +
        (state.options.showMeal && guest.meal ? '<span class="meal-pill">Menu: ' + esc(guest.meal) + '</span>' : '') +
        renderTablematesBlock(guest.table, guest.id) +
      '</div>' +
      (omitBackLink
        ? '<button type="button" class="back-link-btn" data-clear-guest>&lt; Look Up Another Guest</button>'
        : '<button type="button" class="back-link-btn" data-clear-guest>&lt; Look Up Another Guest</button>')
    );
  }

  function renderFloorPlanResult(guest) {
    const assignedKey = String(guest.table);
    const hasMapTable = Boolean(DATA.TABLES[assignedKey]);
    const inspectedKey = transientSearch.inspectedTable && DATA.TABLES[transientSearch.inspectedTable]
      ? transientSearch.inspectedTable
      : (hasMapTable ? assignedKey : '1');

    const mapMarkup = Object.keys(DATA.TABLES).map(function (key) {
      const t = DATA.TABLES[key];
      const isAssigned = key === assignedKey;
      const isInspected = key === inspectedKey;
      const cls = 'map-table-group' + (isAssigned ? ' is-assigned' : '') + (isInspected ? ' is-inspected' : '');

      if (t.shape === 'rect') {
        const rx = t.x - t.w / 2;
        const ry = t.y - t.h / 2;
        return (
          '<g class="' + cls + '" data-map-table="' + esc(t.id) + '" role="button" tabindex="0" aria-label="' + esc(t.label) + '">' +
            (isAssigned ? '<rect class="pulse-ring" x="' + (rx - 4) + '" y="' + (ry - 4) + '" width="' + (t.w + 8) + '" height="' + (t.h + 8) + '" rx="8"></rect>' : '') +
            '<rect class="map-table-shape" x="' + rx + '" y="' + ry + '" width="' + t.w + '" height="' + t.h + '" rx="6"></rect>' +
            '<text class="map-table-label" x="' + t.x + '" y="' + t.y + '">HEAD TABLE</text>' +
          '</g>'
        );
      }

      return (
        '<g class="' + cls + '" data-map-table="' + esc(t.id) + '" role="button" tabindex="0" aria-label="' + esc(t.label) + '">' +
          (isAssigned ? '<circle class="pulse-ring" cx="' + t.x + '" cy="' + t.y + '" r="' + (t.r + 3) + '"></circle>' : '') +
          '<circle class="map-table-shape" cx="' + t.x + '" cy="' + t.y + '" r="' + t.r + '"></circle>' +
          '<text class="map-table-label" x="' + t.x + '" y="' + t.y + '">' + esc(t.id) + '</text>' +
          '<text class="map-table-sub" x="' + t.x + '" y="' + (t.y + t.r + 15) + '">' + esc(t.themeName) + '</text>' +
        '</g>'
      );
    }).join('');

    const inspectedMeta = DATA.TABLES[inspectedKey];
    const inspectedMates = getTablemates(inspectedKey);

    return (
      '<div class="floorplan-card">' +
        '<div class="floorplan-header">' +
          '<span class="floorplan-guest">' + esc(guest.name) + '</span>' +
          '<span class="floorplan-table-badge">' + esc(tableDisplayLabel(guest.table)) + '</span>' +
        '</div>' +
        (!hasMapTable
          ? '<div class="floorplan-notice">Assigned to <strong>' + esc(tableDisplayLabel(guest.table)) + '</strong> (custom table outside main floor layout 1–8).</div>'
          : '') +
        '<div class="floorplan-svg-wrap">' +
          '<svg class="venue-svg" viewBox="0 0 340 380" role="img" aria-label="The Stables Bendooley Estate seating floor plan">' +
            '<rect class="venue-outline" x="14" y="14" width="312" height="352" rx="8"></rect>' +
            '<text class="venue-zone-label" x="170" y="27">THE STABLES · BENDOOLEY ESTATE</text>' +
            '<rect class="venue-zone" x="115" y="152" width="110" height="84" rx="6"></rect>' +
            '<text class="venue-zone-label" x="170" y="191">DANCE</text>' +
            '<text class="venue-zone-label" x="170" y="205">FLOOR</text>' +
            '<rect class="venue-zone" x="24" y="330" width="62" height="24" rx="3"></rect>' +
            '<text class="venue-zone-label" x="55" y="345">BAR</text>' +
            '<line class="venue-outline" x1="120" y1="366" x2="220" y2="366" stroke-width="3"></line>' +
            '<text class="venue-zone-label" x="170" y="357">COURTYARD ENTRANCE</text>' +
            mapMarkup +
          '</svg>' +
        '</div>' +
        '<div class="floorplan-inspector">' +
          '<span class="floorplan-inspector-title">' + esc(inspectedMeta.label) + ' · ' + esc(inspectedMeta.themeName) + ' (' + inspectedMates.length + ' guests)</span>' +
          (state.options.showTablemates && inspectedMates.length
            ? '<div class="tablemates-list">' +
                inspectedMates.map(function (m) {
                  return '<span class="tablemate-chip' + (m.id === guest.id ? ' is-self' : '') + '">' + esc(m.name) + '</span>';
                }).join('') +
              '</div>'
            : '<span class="control-hint">Tap any table on the map to preview guests.</span>') +
        '</div>' +
      '</div>' +
      '<button type="button" class="back-link-btn" data-clear-guest>&lt; Look Up Another Guest</button>'
    );
  }

  function renderEnvelopeResult(guest) {
    const monogram = deriveMonogram(state.event.coupleNames);
    const tLabel = tableDisplayLabel(guest.table);
    const tTheme = guest.tableName || tableThemeName(guest.table);

    if (!state.envelopeOpened) {
      return (
        '<div class="envelope-stage">' +
          '<div id="lace-envelope-trigger" class="lace-envelope" role="button" tabindex="0" aria-label="Click envelope to open your seating card">' +
            getLaceEnvelopeLinesSvg() +
            '<div class="lace-flap-wrap">' +
              getMonogramSvg(state.event.coupleNames) +
              '<div class="envelope-addressed-to">' +
                '<p class="envelope-addressed-label">For</p>' +
                '<p class="envelope-addressed-name">' + esc(guest.name) + '</p>' +
              '</div>' +
            '</div>' +
            '<button id="wax-seal-btn" type="button" class="wax-seal-btn" aria-label="Open silver wax seal">' + esc(monogram) + '</button>' +
            getCallaLilySvg() +
          '</div>' +
          '<p class="wax-seal-hint">Click Envelope to Open</p>' +
          '<button type="button" class="back-link-btn" data-clear-guest>&lt; Look Up Another Guest</button>' +
        '</div>'
      );
    }

    return (
      '<div class="envelope-stage">' +
        '<div class="paper-card keepsake-letter">' +
          getDovesSvg() +
          '<p class="seat-welcome-tag">You Are Seated At</p>' +
          '<p class="seat-table-number">' + esc(tLabel) + '</p>' +
          (tTheme ? '<p class="seat-table-theme">“' + esc(tTheme) + '”</p>' : '') +
          '<div class="ornamental-rule"></div>' +
          '<p class="keepsake-note">“' + esc(guest.note) + '”</p>' +
          '<p class="keepsake-signoff">With love</p>' +
          '<p class="keepsake-script-sig">' + esc(state.event.coupleNames) + '</p>' +
          (state.options.showMeal && guest.meal ? '<span class="meal-pill">Menu: ' + esc(guest.meal) + '</span>' : '') +
          renderTablematesBlock(guest.table, guest.id) +
        '</div>' +
        '<button type="button" class="back-link-btn" data-clear-guest>&lt; Look Up Another Guest</button>' +
      '</div>'
    );
  }

  function renderConciergeView(guest) {
    const tabs = [
      { id: 'seat', label: 'My Seat' },
      { id: 'schedule', label: 'Timeline' },
      { id: 'details', label: 'Details' },
      { id: 'menu', label: 'Menu' }
    ];

    const navHtml =
      '<nav class="concierge-nav" role="tablist" aria-label="Guest Concierge Tabs">' +
        tabs.map(function (t) {
          const active = state.conciergeTab === t.id;
          return '<button type="button" class="concierge-tab' + (active ? ' active' : '') + '" data-concierge-tab="' + t.id + '" role="tab" aria-selected="' + active + '">' + esc(t.label) + '</button>';
        }).join('') +
      '</nav>';

    const bannerHtml = guest
      ? '<div class="pinned-seat-banner">' +
          '<span>' + esc(guest.name) + '</span>' +
          '<strong>' + esc(tableDisplayLabel(guest.table)) + '</strong>' +
        '</div>'
      : '';

    let bodyHtml = '';
    if (state.conciergeTab === 'seat') {
      bodyHtml = guest ? renderClassicResult(guest) : renderLookupView();
    } else if (state.conciergeTab === 'schedule') {
      bodyHtml =
        '<div class="concierge-panel">' +
          '<h3 class="concierge-script-heading">Our Timeline</h3>' +
          '<div class="timeline-grid">' +
            DATA.SCHEDULE.map(function (item) {
              return (
                '<div class="timeline-cell">' +
                  getTimelineIconSvg(item.icon) +
                  '<span class="timeline-time">' + esc(item.time) + '</span>' +
                  '<p class="timeline-title">' + esc(item.title) + '</p>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</div>';
    } else if (state.conciergeTab === 'details') {
      const d = DATA.DETAILS;
      bodyHtml =
        '<div class="concierge-panel">' +
          '<h3 class="concierge-script-heading">The Details</h3>' +
          '<div class="details-stack">' +
            '<div class="detail-block">' +
              '<p class="detail-kicker">Ceremony</p>' +
              '<p class="detail-lead">' + esc(d.ceremony) + '</p>' +
              '<p class="detail-copy">' + esc(d.address) + '</p>' +
              '<p class="detail-italic">' + esc(d.arrivalNote) + '</p>' +
            '</div>' +
            '<div class="detail-block">' +
              '<p class="detail-kicker">Reception</p>' +
              '<p class="detail-lead">' + esc(d.reception) + '</p>' +
            '</div>' +
            '<div class="detail-block">' +
              '<p class="detail-kicker">Dresscode</p>' +
              '<p class="detail-copy">' + esc(d.dresscode) + '</p>' +
            '</div>' +
            '<div class="detail-block">' +
              '<p class="detail-kicker">Directions &amp; Children</p>' +
              '<p class="detail-copy">' + esc(d.directions) + '</p>' +
              '<p class="detail-copy">' + esc(d.children) + '</p>' +
            '</div>' +
            '<div class="detail-block">' +
              '<p class="detail-kicker">Gifts</p>' +
              '<p class="detail-copy">' + esc(d.gifts) + '</p>' +
            '</div>' +
            '<a class="outline-rect-btn" href="' + esc(state.event.websiteUrl || 'https://ec140227.my.canva.site/') + '" target="_blank" rel="noopener">Visit Wedding Site</a>' +
          '</div>' +
        '</div>';
    } else {
      bodyHtml =
        '<div class="concierge-panel">' +
          '<h3 class="concierge-script-heading">Dinner &amp; Bar</h3>' +
          DATA.MENU.map(function (course) {
            return (
              '<div class="menu-course">' +
                '<p class="menu-course-title">' + esc(course.course) + '</p>' +
                course.items.map(function (dish) {
                  return (
                    '<p class="menu-dish">' +
                      '<span class="menu-dish-name">' + esc(dish.name) + '</span>' +
                      '<span class="menu-dish-note">' + esc(dish.note) + '</span>' +
                    '</p>'
                  );
                }).join('') +
              '</div>'
            );
          }).join('') +
        '</div>';
    }

    return navHtml + bannerHtml + bodyHtml;
  }

  function renderGuestApp() {
    applyTheme();
    const guest = getActiveGuest();
    const compactHeader = state.idea === 'concierge' || state.idea === 'floorplan';

    let mainContent = '';
    if (state.idea === 'concierge') {
      mainContent = renderConciergeView(guest);
    } else if (!guest) {
      mainContent = renderLookupView();
    } else if (state.idea === 'classic') {
      mainContent = renderClassicResult(guest);
    } else if (state.idea === 'floorplan') {
      mainContent = renderFloorPlanResult(guest);
    } else if (state.idea === 'envelope') {
      mainContent = renderEnvelopeResult(guest);
    }

    els.guestApp.innerHTML =
      '<div class="guest-shell">' +
        '<div class="guest-main">' +
          renderHeader(compactHeader) +
          mainContent +
        '</div>' +
        '<footer class="guest-footer">' + esc(state.event.venue) + '</footer>' +
      '</div>';

    wireGuestAppEvents();
  }

  function selectGuestById(guestId) {
    state.activeGuestId = guestId;
    state.envelopeOpened = false;
    transientSearch.feedback = null;
    transientSearch.inspectedTable = null;
    saveState();
    renderGuestApp();
  }

  function performGuestLookup(rawValue) {
    const query = String(rawValue || '').trim();
    transientSearch.query = query;
    const result = findGuests(query);

    if (result.mode === 'exact') {
      selectGuestById(result.matches[0].id);
      return;
    }

    if (result.mode === 'multiple' || result.mode === 'suggest' || result.mode === 'none') {
      state.activeGuestId = null;
      transientSearch.feedback = result;
      saveState();
      renderGuestApp();
    }
  }

  function updateAutocompleteDropdown(value) {
    const listEl = document.getElementById('guest-autocomplete');
    if (!listEl) return;

    if (!state.options.autocomplete || !String(value || '').trim()) {
      listEl.hidden = true;
      listEl.innerHTML = '';
      return;
    }

    const matches = getAutocompleteMatches(value);
    if (!matches.length) {
      listEl.hidden = true;
      listEl.innerHTML = '';
      return;
    }

    listEl.innerHTML = matches.map(function (g) {
      return (
        '<li>' +
          '<button type="button" class="autocomplete-item" data-auto-guest="' + esc(g.id) + '">' +
            '<span>' + esc(g.name) + '</span>' +
            (g.hint ? '<span class="autocomplete-hint">' + esc(g.hint) + '</span>' : '') +
          '</button>' +
        '</li>'
      );
    }).join('');
    listEl.hidden = false;
  }

  function wireGuestAppEvents() {
    const form = document.getElementById('guest-lookup-form');
    const input = document.getElementById('guest-search-input');
    const autoList = document.getElementById('guest-autocomplete');

    if (form && input) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        performGuestLookup(input.value);
      });

      input.addEventListener('input', function () {
        transientSearch.query = input.value;
        updateAutocompleteDropdown(input.value);
      });

      input.addEventListener('focus', function () {
        updateAutocompleteDropdown(input.value);
      });

      input.addEventListener('blur', function () {
        setTimeout(function () {
          if (autoList) autoList.hidden = true;
        }, 120);
      });
    }

    if (autoList) {
      autoList.addEventListener('mousedown', function (e) {
        const btn = e.target.closest('[data-auto-guest]');
        if (!btn) return;
        e.preventDefault();
        selectGuestById(btn.getAttribute('data-auto-guest'));
      });
    }

    els.guestApp.querySelectorAll('[data-select-guest]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectGuestById(btn.getAttribute('data-select-guest'));
      });
    });

    els.guestApp.querySelectorAll('[data-clear-guest]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.activeGuestId = null;
        state.envelopeOpened = false;
        transientSearch.query = '';
        transientSearch.feedback = null;
        transientSearch.inspectedTable = null;
        saveState();
        renderGuestApp();
      });
    });

    const envelopeTrigger = document.getElementById('lace-envelope-trigger');
    const waxSealBtn = document.getElementById('wax-seal-btn');
    const openEnvelopeHandler = function (e) {
      if (e) e.stopPropagation();
      state.envelopeOpened = true;
      saveState();
      renderGuestApp();
    };
    if (waxSealBtn) {
      waxSealBtn.addEventListener('click', openEnvelopeHandler);
    }
    if (envelopeTrigger) {
      envelopeTrigger.addEventListener('click', openEnvelopeHandler);
      envelopeTrigger.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openEnvelopeHandler();
        }
      });
    }

    els.guestApp.querySelectorAll('[data-map-table]').forEach(function (group) {
      const handler = function () {
        transientSearch.inspectedTable = group.getAttribute('data-map-table');
        renderGuestApp();
      };
      group.addEventListener('click', handler);
      group.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handler();
        }
      });
    });

    els.guestApp.querySelectorAll('[data-concierge-tab]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        state.conciergeTab = tab.getAttribute('data-concierge-tab');
        saveState();
        renderGuestApp();
      });
    });
  }

  /* =========================================================
     REAL SVG QR GENERATOR
     ========================================================= */
  function getDefaultQrUrl() {
    const base = window.location.origin + window.location.pathname;
    return base + '?view=guest&idea=' + encodeURIComponent(state.idea) + '&theme=' + encodeURIComponent(state.theme);
  }

  function getActiveQrUrl() {
    return state.qrUrlOverride && state.qrUrlOverride.trim()
      ? state.qrUrlOverride.trim()
      : getDefaultQrUrl();
  }

  function buildQrSvg(url, darkColor, lightColor) {
    if (typeof window.qrcode !== 'function') {
      return '<p class="control-hint">QR generator unavailable</p>';
    }
    const qr = window.qrcode(0, 'M');
    qr.addData(url);
    qr.make();

    const count = qr.getModuleCount();
    const margin = 4;
    const size = count + margin * 2;
    let rects = '<rect width="' + size + '" height="' + size + '" fill="' + lightColor + '"/>';

    for (let r = 0; r < count; r += 1) {
      for (let c = 0; c < count; c += 1) {
        if (qr.isDark(r, c)) {
          rects += '<rect x="' + (c + margin) + '" y="' + (r + margin) + '" width="1" height="1" fill="' + darkColor + '"/>';
        }
      }
    }

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + ' ' + size + '" shape-rendering="crispEdges" role="img" aria-label="Scannable QR code">' + rects + '</svg>';
  }

  function renderQrAndPrint() {
    const url = getActiveQrUrl();
    const themeMeta = getActiveThemeMeta();
    let darkColor = themeMeta.qrDark;
    const lightColor = themeMeta.qrLight || '#F4F0E8';

    if (state.customColor) {
      darkColor = relativeLuminance(state.customColor) < 0.25 ? state.customColor : '#3D0303';
    }

    lastGeneratedQrSvg = buildQrSvg(url, darkColor, lightColor);

    if (els.qrUrlInput && document.activeElement !== els.qrUrlInput) {
      els.qrUrlInput.value = url;
    }
    if (els.qrPreviewCouple) els.qrPreviewCouple.textContent = state.event.coupleNames;
    if (els.qrPreviewDate) els.qrPreviewDate.textContent = String(state.event.dateDisplay || '').toUpperCase();
    if (els.qrCodeContainer) els.qrCodeContainer.innerHTML = lastGeneratedQrSvg;

    if (els.printCoupleNames) els.printCoupleNames.textContent = state.event.coupleNames;
    if (els.printDateVenue) {
      els.printDateVenue.textContent = (String(state.event.dateDisplay || '') + ' · ' + String(state.event.venue || '')).toUpperCase();
    }
    if (els.printQrContainer) els.printQrContainer.innerHTML = lastGeneratedQrSvg;
    if (els.printUrlCaption) els.printUrlCaption.textContent = url;

    if (els.pureGuestLink) {
      els.pureGuestLink.href = '?view=guest&idea=' + encodeURIComponent(state.idea) + '&theme=' + encodeURIComponent(state.theme);
    }
  }

  /* =========================================================
     STUDIO CONTROLS RENDERING
     ========================================================= */
  function renderIdeaControls() {
    const activeIdea = DATA.IDEAS.find(function (i) { return i.id === state.idea; }) || DATA.IDEAS[0];
    if (els.activeIdeaBadge) els.activeIdeaBadge.textContent = activeIdea.badge;
    if (els.activeIdeaDesc) els.activeIdeaDesc.textContent = activeIdea.description;

    if (els.ideaPills) {
      els.ideaPills.innerHTML = DATA.IDEAS.map(function (idea) {
        const isActive = idea.id === state.idea;
        return (
          '<button type="button" class="idea-pill' + (isActive ? ' active' : '') + '" data-idea-id="' + idea.id + '" role="tab" aria-selected="' + isActive + '">' +
            '<span class="idea-pill-title">' + esc(idea.name) + '</span>' +
            '<span class="idea-pill-sub">' + esc(idea.badge) + '</span>' +
          '</button>'
        );
      }).join('');
    }

    if (els.ideasOverviewList) {
      els.ideasOverviewList.innerHTML = DATA.IDEAS.map(function (idea) {
        const isActive = idea.id === state.idea;
        return (
          '<div class="idea-overview-card' + (isActive ? ' active' : '') + '" data-idea-id="' + idea.id + '">' +
            '<div class="idea-overview-head">' +
              '<span class="idea-overview-title">' + esc(idea.name) + '</span>' +
              '<span class="badge-pill">' + esc(idea.badge) + '</span>' +
            '</div>' +
            '<p class="idea-overview-desc">' + esc(idea.description) + '</p>' +
          '</div>'
        );
      }).join('');
    }
  }

  function renderPaletteControls() {
    if (!els.paletteGrid) return;
    els.paletteGrid.innerHTML = DATA.THEMES.map(function (t) {
      const isActive = !state.customColor && state.theme === t.id;
      return (
        '<button type="button" class="palette-card' + (isActive ? ' active' : '') + '" data-theme-id="' + t.id + '">' +
          '<span class="palette-swatch" style="background:' + t.swatchBg + ';color:' + t.swatchInk + '">Aa</span>' +
          '<span>' +
            '<span class="palette-name">' + esc(t.name) + '</span>' +
            '<span class="palette-sub">' + esc(t.subtitle) + '</span>' +
          '</span>' +
        '</button>'
      );
    }).join('');

    const activeMeta = getActiveThemeMeta();
    if (els.customColorInput) {
      els.customColorInput.value = state.customColor || activeMeta.bg;
    }
  }

  function syncDesignInputs() {
    if (els.inputCouple) els.inputCouple.value = state.event.coupleNames;
    if (els.inputDate) els.inputDate.value = state.event.dateDisplay;
    if (els.inputVenue) els.inputVenue.value = state.event.venue;
    if (els.toggleTablemates) els.toggleTablemates.checked = state.options.showTablemates;
    if (els.toggleMeal) els.toggleMeal.checked = state.options.showMeal;
    if (els.toggleAutocomplete) els.toggleAutocomplete.checked = state.options.autocomplete;
  }

  function buildTableOptionsHtml(selectedTable) {
    const keys = Object.keys(DATA.TABLES);
    const hasCustom = !DATA.TABLES[String(selectedTable)] && selectedTable;
    let html = keys.map(function (k) {
      const t = DATA.TABLES[k];
      const sel = String(selectedTable) === k ? ' selected' : '';
      return '<option value="' + esc(k) + '"' + sel + '>' + esc(t.label) + '</option>';
    }).join('');
    if (hasCustom) {
      html += '<option value="' + esc(selectedTable) + '" selected>' + esc(tableDisplayLabel(selectedTable)) + '</option>';
    }
    return html;
  }

  function renderStudioGuestList() {
    if (!els.studioGuestList) return;
    const uniqueTables = new Set(state.guests.map(function (g) { return String(g.table); }));
    if (els.guestsSummaryText) {
      els.guestsSummaryText.textContent = state.guests.length + ' guests · ' + uniqueTables.size + ' tables';
    }

    if (els.addGuestTable && !els.addGuestTable.options.length) {
      els.addGuestTable.innerHTML = buildTableOptionsHtml('1');
    }

    const filter = normalizeName(els.studioGuestFilter ? els.studioGuestFilter.value : '');
    const filtered = state.guests.filter(function (g) {
      if (!filter) return true;
      return normalizeName(g.name).indexOf(filter) !== -1 ||
        normalizeName(tableDisplayLabel(g.table)).indexOf(filter) !== -1;
    });

    els.studioGuestList.innerHTML = filtered.map(function (g) {
      return (
        '<li class="studio-guest-row" data-row-id="' + esc(g.id) + '">' +
          '<div class="studio-guest-info">' +
            '<span class="studio-guest-name">' + esc(g.name) + '</span>' +
            '<span class="studio-guest-meta">' + esc(g.meal || 'Standard Menu') + (g.hint ? ' · ' + esc(g.hint) : '') + '</span>' +
          '</div>' +
          '<select class="select-input row-table-select" data-guest-table="' + esc(g.id) + '" aria-label="Table for ' + esc(g.name) + '">' +
            buildTableOptionsHtml(g.table) +
          '</select>' +
          '<button type="button" class="row-delete-btn" data-delete-guest="' + esc(g.id) + '" aria-label="Remove ' + esc(g.name) + '">×</button>' +
        '</li>'
      );
    }).join('');
  }

  function renderStudio() {
    if (document.body.classList.contains('guest-mode')) return;
    renderIdeaControls();
    renderPaletteControls();
    syncDesignInputs();
    renderStudioGuestList();
    renderQrAndPrint();
  }

  /* =========================================================
     CSV PARSER FOR BULK IMPORT
     ========================================================= */
  function parseCsvRows(text) {
    const lines = String(text || '')
      .split(/\r?\n/)
      .map(function (l) { return l.trim(); })
      .filter(Boolean);
    const imported = [];

    lines.forEach(function (line, idx) {
      const cols = line.split(',').map(function (c) { return c.trim().replace(/^["']|["']$/g, ''); });
      if (idx === 0 && /^name$/i.test(cols[0])) return;
      const name = cols[0];
      let table = cols[1] || '1';
      if (/^table\s+/i.test(table)) {
        table = table.replace(/^table\s+/i, '').trim();
      }
      if (!name) return;
      const meal = cols[2] || 'Chef’s Selection';
      const note = cols[3] || 'We are so thrilled to celebrate with you at Bendooley Estate!';
      imported.push({
        id: 'csv-' + Date.now() + '-' + idx,
        name: name,
        hint: '',
        table: table,
        tableName: tableThemeName(table),
        meal: meal,
        note: note
      });
    });

    return imported;
  }

  /* =========================================================
     WIRE STUDIO EVENTS
     ========================================================= */
  function wireStudioEvents() {
    if (document.body.classList.contains('guest-mode')) return;

    // Studio tabs
    els.studioTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        const target = tab.getAttribute('data-studio-tab');
        els.studioTabs.forEach(function (t) {
          const active = t.getAttribute('data-studio-tab') === target;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        els.studioPanes.forEach(function (p) {
          p.classList.toggle('active', p.getAttribute('data-studio-pane') === target);
        });
      });
    });

    // Idea pills + overview cards (event delegation)
    [els.ideaPills, els.ideasOverviewList].forEach(function (container) {
      if (!container) return;
      container.addEventListener('click', function (e) {
        const trigger = e.target.closest('[data-idea-id]');
        if (!trigger) return;
        state.idea = trigger.getAttribute('data-idea-id');
        if (state.idea === 'concierge') state.conciergeTab = 'seat';
        saveState();
        renderStudio();
        renderGuestApp();
      });
    });

    // Palette cards
    if (els.paletteGrid) {
      els.paletteGrid.addEventListener('click', function (e) {
        const card = e.target.closest('[data-theme-id]');
        if (!card) return;
        state.theme = card.getAttribute('data-theme-id');
        state.customColor = null;
        saveState();
        renderStudio();
        renderGuestApp();
      });
    }

    // Custom color picker
    if (els.customColorInput) {
      els.customColorInput.addEventListener('input', function () {
        state.customColor = els.customColorInput.value;
        saveState();
        renderPaletteControls();
        renderQrAndPrint();
        renderGuestApp();
      });
    }

    if (els.resetColorBtn) {
      els.resetColorBtn.addEventListener('click', function () {
        state.customColor = null;
        saveState();
        renderStudio();
        renderGuestApp();
      });
    }

    // Couple / date / venue live inputs
    if (els.inputCouple) {
      els.inputCouple.addEventListener('input', function () {
        state.event.coupleNames = els.inputCouple.value || DATA.DEFAULT_EVENT.coupleNames;
        saveState();
        renderQrAndPrint();
        renderGuestApp();
      });
    }
    if (els.inputDate) {
      els.inputDate.addEventListener('input', function () {
        state.event.dateDisplay = els.inputDate.value || DATA.DEFAULT_EVENT.dateDisplay;
        saveState();
        renderQrAndPrint();
        renderGuestApp();
      });
    }
    if (els.inputVenue) {
      els.inputVenue.addEventListener('input', function () {
        state.event.venue = els.inputVenue.value || DATA.DEFAULT_EVENT.venue;
        saveState();
        renderQrAndPrint();
        renderGuestApp();
      });
    }

    // Display option toggles
    if (els.toggleTablemates) {
      els.toggleTablemates.addEventListener('change', function () {
        state.options.showTablemates = els.toggleTablemates.checked;
        saveState();
        renderGuestApp();
      });
    }
    if (els.toggleMeal) {
      els.toggleMeal.addEventListener('change', function () {
        state.options.showMeal = els.toggleMeal.checked;
        saveState();
        renderGuestApp();
      });
    }
    if (els.toggleAutocomplete) {
      els.toggleAutocomplete.addEventListener('change', function () {
        state.options.autocomplete = els.toggleAutocomplete.checked;
        saveState();
        renderGuestApp();
      });
    }

    // Quick Demo Guest chips
    els.demoChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        const name = chip.getAttribute('data-demo-guest');
        if (state.idea === 'concierge') {
          state.conciergeTab = 'seat';
        }
        performGuestLookup(name);
      });
    });

    // Add single guest
    if (els.addGuestForm) {
      els.addGuestForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const name = els.addGuestName.value.trim();
        const table = els.addGuestTable.value;
        if (!name) return;
        state.guests.unshift({
          id: 'g-' + Date.now(),
          name: name,
          hint: 'Added Guest',
          table: table,
          tableName: tableThemeName(table),
          meal: els.addGuestMeal.value.trim() || 'Chef’s Selection',
          note: els.addGuestNote.value.trim() || 'We are so excited to celebrate with you at Bendooley Estate!'
        });
        els.addGuestName.value = '';
        els.addGuestMeal.value = '';
        els.addGuestNote.value = '';
        saveState();
        renderStudioGuestList();
        renderGuestApp();
      });
    }

    // Filter studio guest list
    if (els.studioGuestFilter) {
      els.studioGuestFilter.addEventListener('input', renderStudioGuestList);
    }

    // Inline guest table change & delete
    if (els.studioGuestList) {
      els.studioGuestList.addEventListener('change', function (e) {
        const sel = e.target.closest('[data-guest-table]');
        if (!sel) return;
        const id = sel.getAttribute('data-guest-table');
        const guest = state.guests.find(function (g) { return g.id === id; });
        if (guest) {
          guest.table = sel.value;
          guest.tableName = tableThemeName(sel.value);
          saveState();
          renderStudioGuestList();
          renderGuestApp();
        }
      });

      els.studioGuestList.addEventListener('click', function (e) {
        const del = e.target.closest('[data-delete-guest]');
        if (!del) return;
        const id = del.getAttribute('data-delete-guest');
        state.guests = state.guests.filter(function (g) { return g.id !== id; });
        if (state.activeGuestId === id) state.activeGuestId = null;
        saveState();
        renderStudioGuestList();
        renderGuestApp();
      });
    }

    // CSV Bulk Import
    if (els.importCsvBtn && els.csvInput) {
      els.importCsvBtn.addEventListener('click', function () {
        const parsed = parseCsvRows(els.csvInput.value);
        if (!parsed.length) {
          if (els.csvStatus) els.csvStatus.textContent = 'No valid rows found.';
          return;
        }
        state.guests = parsed.concat(state.guests);
        saveState();
        els.csvInput.value = '';
        if (els.csvStatus) els.csvStatus.textContent = 'Imported ' + parsed.length + ' guest(s).';
        renderStudioGuestList();
        renderGuestApp();
      });
    }

    // QR URL editing, download & print
    if (els.qrUrlInput) {
      els.qrUrlInput.addEventListener('input', function () {
        state.qrUrlOverride = els.qrUrlInput.value.trim() || null;
        saveState();
        renderQrAndPrint();
      });
    }

    if (els.downloadQrBtn) {
      els.downloadQrBtn.addEventListener('click', function () {
        if (!lastGeneratedQrSvg) return;
        const blob = new Blob([lastGeneratedQrSvg], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'christy-erisson-seating-qr.svg';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      });
    }

    if (els.printSignBtn) {
      els.printSignBtn.addEventListener('click', function () {
        window.print();
      });
    }

    // Reset Demo
    if (els.resetDemoBtn) {
      els.resetDemoBtn.addEventListener('click', function () {
        localStorage.removeItem(STORAGE_KEY);
        state = createDefaultState();
        transientSearch = { query: '', feedback: null, inspectedTable: null };
        saveState();
        renderStudio();
        renderGuestApp();
      });
    }
  }

  /* =========================================================
     INIT
     ========================================================= */
  renderStudio();
  renderGuestApp();
  wireStudioEvents();
})();
