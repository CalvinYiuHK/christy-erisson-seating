export type DesignId =
  | 'webgl-eagle'
  | 'lace-envelope'
  | 'paper-isometric'
  | 'candlelit-stage'
  | 'editorial-booklet';

export type SideId = 'Front' | 'Left' | 'Right';

export interface EventInfo {
  coupleNames: string;
  monogram: string;
  dateDisplay: string;
  venue: string;
  locationShort: string;
  address: string;
  contactEmail: string;
  websiteUrl: string;
}

export interface DesignMeta {
  id: DesignId;
  number: string;
  name: string;
  shortName: string;
  tag: string;
  techBadge: string;
  description: string;
}

export interface TableDef {
  id: string;
  label: string;
  shortLabel: string;
  themeName: string;
  isLong: boolean;
  seatsPerSide: number;
}

export interface Guest {
  id: string;
  name: string;
  hint: string;
  table: string;
  tableName: string;
  side: SideId;
  seat: number;
  meal: string;
  note: string;
}

export interface SeatNeighbors {
  leftNeighbor: Guest | null;
  rightNeighbor: Guest | null;
  acrossNeighbor: Guest | null;
}

export interface TimelineItem {
  time: string;
  title: string;
  icon: 'chapel' | 'rings' | 'champagne' | 'camera' | 'dinner' | 'cake' | 'disco' | 'car';
  hour24: string;
  isoTime: string;
}

export interface RundownStatus {
  phase: 'before-day' | 'during-day' | 'after-day';
  currentEvent: TimelineItem | null;
  nextEvent: TimelineItem | null;
  remainingMs: number;
  progressPct: number;
}

export interface DetailsInfo {
  ceremony: string;
  arrivalNote: string;
  reception: string;
  address: string;
  dresscode: string;
  children: string;
  gifts: string;
  directions: string;
  contact: string;
}

export interface MenuCourse {
  course: string;
  items: { name: string; note: string }[];
}

export const DEFAULT_EVENT: EventInfo = {
  coupleNames: 'Christy & Erisson',
  monogram: 'EC',
  dateDisplay: '14 February 2027',
  venue: 'The Stables, Bendooley Estate',
  locationShort: 'Berrima, NSW',
  address: '3020 Old Hume Highway, Berrima, NSW 2577',
  contactEmail: 'erissonchoi@gmail.com',
  websiteUrl: 'https://ec140227.my.canva.site/'
};

export const DESIGNS: DesignMeta[] = [
  {
    id: 'webgl-eagle',
    number: '01',
    name: '3D Eagle-Eye Stables Hall',
    shortName: 'Eagle Hall',
    tag: 'Flagship 3D',
    techBadge: 'Three.js WebGL',
    description:
      'Interactive 3D architectural miniature of The Stables with the Head Table + 3 long tables (12 seats/side). Click any of the 78 chairs or search a name to fly the camera to your exact seat.'
  },
  {
    id: 'lace-envelope',
    number: '02',
    name: '3D Lace Envelope & Flip Card',
    shortName: 'Lace Envelope',
    tag: 'Canva Match',
    techBadge: 'CSS 3D Tilt & Flip',
    description:
      'Pointer-reactive 3D lace-trimmed cotton envelope with stacked E/C monogram, calla lilies, and silver EC wax seal. Opens into your place card and flips 180° in 3D to reveal the Eagle-Eye seat map.'
  },
  {
    id: 'paper-isometric',
    number: '03',
    name: '3D Paper-Cut Pop-Up Theatre',
    shortName: 'Paper Pop-Up',
    tag: 'Tactile Craft',
    techBadge: 'CSS 3D Isometric',
    description:
      'Layered cream-and-oxblood architectural paper diorama showing all 3 long tables (12 seats/side) with a live Tilt Slider (3D Pop-Up ↔ Flat Eagle-Eye) and a raised champagne-gold chair pin.'
  },
  {
    id: 'candlelit-stage',
    number: '04',
    name: 'Candlelit Midnight Stage',
    shortName: 'Candlelit 3D',
    tag: 'Moody Cinema',
    techBadge: 'WebGL Cinema',
    description:
      'Dramatic midnight-oxblood WebGL hall with floating golden candle-bokeh particles, aisle swoop camera fly-in to your chair, and a Banquet Cross-Section strip showing who sits beside and across from you.'
  },
  {
    id: 'editorial-booklet',
    number: '05',
    name: 'Bendooley 2D Editorial Booklet',
    shortName: '2D Booklet',
    tag: 'Recommended · 2D',
    techBadge: 'Crisp 2D + Eagle Map',
    description:
      'Clean 2D stationery experience styled after Christy & Erisson’s site — live Next Event Countdown from their rundown, instant seat card + 2D Eagle-Eye map pinpointing only your chair, plus Our Timeline & Details.'
  }
];

export const TABLES: Record<string, TableDef> = {
  'Head Table': {
    id: 'Head Table',
    label: 'Head Table',
    shortLabel: 'HEAD',
    themeName: 'Christy & Erisson',
    isLong: false,
    seatsPerSide: 6
  },
  'Table 1': {
    id: 'Table 1',
    label: 'Table 1',
    shortLabel: 'T1',
    themeName: 'Berrima',
    isLong: true,
    seatsPerSide: 12
  },
  'Table 2': {
    id: 'Table 2',
    label: 'Table 2',
    shortLabel: 'T2',
    themeName: 'The Book Barn',
    isLong: true,
    seatsPerSide: 12
  },
  'Table 3': {
    id: 'Table 3',
    label: 'Table 3',
    shortLabel: 'T3',
    themeName: 'Sydney to HK',
    isLong: true,
    seatsPerSide: 12
  }
};

function makeGuest(
  id: string,
  name: string,
  hint: string,
  table: string,
  side: SideId,
  seat: number,
  meal: string,
  note?: string
): Guest {
  const t = TABLES[table];
  return {
    id,
    name,
    hint,
    table,
    tableName: t ? t.themeName : '',
    side,
    seat,
    meal,
    note:
      note ||
      `We are so grateful you traveled to Bendooley Estate to celebrate Valentine's Day with us. Raise a glass at ${table} (${side} Side, Seat ${seat})!`
  };
}

// 78 total unique seats: 6 Head Table + 24 Table 1 + 24 Table 2 + 24 Table 3
export const DEFAULT_GUESTS: Guest[] = [
  // HEAD TABLE (Seats 1 - 6)
  makeGuest('ht-1', 'Claire Moreau', 'Bride’s Sister', 'Head Table', 'Front', 1, 'Truffle Risotto (V)', 'So lucky to have you as a sister and best friend right here at the Head Table.'),
  makeGuest('ht-2', 'Elena Vance', 'Maid of Honor', 'Head Table', 'Front', 2, 'Wild Barramundi', 'Thank you for standing by my side since day one, Elena. Tonight at The Stables would not feel complete without you next to us.'),
  makeGuest('ht-3', 'Christy Choi', 'The Bride', 'Head Table', 'Front', 3, 'Wild Barramundi', 'Welcome to our Valentine’s Day celebration at Bendooley Estate!'),
  makeGuest('ht-4', 'Erisson Choi', 'The Groom', 'Head Table', 'Front', 4, 'Wagyu Tenderloin', 'Thank you all for filling The Stables with so much warmth and love tonight!'),
  makeGuest('ht-5', 'Marco Rossi', 'Best Man', 'Head Table', 'Front', 5, 'Wagyu Tenderloin', 'Marco, thank you for keeping Erisson calm all morning and for ten years of unforgettable adventures.'),
  makeGuest('ht-6', 'Luca Conti', 'Groom’s Brother', 'Head Table', 'Front', 6, 'Wagyu Tenderloin', 'Raise a glass with us tonight, Luca — thank you for bringing so much laughter to every family dinner.'),

  // TABLE 1 - BERRIMA (Left Side Seats 1 - 12)
  makeGuest('t1-l1', 'Margaret Whitmore', 'Bride’s Mother', 'Table 1', 'Left', 1, 'Wild Barramundi', 'Mum, thank you for every quiet detail and warm hug that made today in Berrima possible.'),
  makeGuest('t1-l2', 'Arthur Whitmore', 'Bride’s Father', 'Table 1', 'Left', 2, 'Wagyu Tenderloin', 'Dad, thank you for your kindness, wisdom, and that speech we already know will make everyone cry.'),
  makeGuest('t1-l3', 'Sofia Conti', 'Groom’s Mother', 'Table 1', 'Left', 3, 'Wild Barramundi', 'Thank you for welcoming Christy into the family with open arms and endless warmth.'),
  makeGuest('t1-l4', 'Giovanni Conti', 'Groom’s Father', 'Table 1', 'Left', 4, 'Wagyu Tenderloin'),
  makeGuest('t1-l5', 'Evelyn Chan', 'Bride’s Aunt', 'Table 1', 'Left', 5, 'Wild Barramundi'),
  makeGuest('t1-l6', 'Raymond Chan', 'Bride’s Uncle', 'Table 1', 'Left', 6, 'Wagyu Tenderloin'),
  makeGuest('t1-l7', 'Beatrice Wong', 'Groom’s Aunt', 'Table 1', 'Left', 7, 'Wild Barramundi'),
  makeGuest('t1-l8', 'Matteo Wong', 'Groom’s Uncle', 'Table 1', 'Left', 8, 'Wagyu Tenderloin'),
  makeGuest('t1-l9', 'Clara Leung', 'Family Friend', 'Table 1', 'Left', 9, 'Truffle Risotto (V)'),
  makeGuest('t1-l10', 'Henry Leung', 'Family Friend', 'Table 1', 'Left', 10, 'Wagyu Tenderloin'),
  makeGuest('t1-l11', 'Rosemary Bennett', 'Bride’s Godmother', 'Table 1', 'Left', 11, 'Wild Barramundi'),
  makeGuest('t1-l12', 'Graham Bennett', 'Bride’s Godfather', 'Table 1', 'Left', 12, 'Wagyu Tenderloin'),

  // TABLE 1 - BERRIMA (Right Side Seats 1 - 12)
  makeGuest('t1-r1', 'Vivian Cheung', 'Bride’s Cousin', 'Table 1', 'Right', 1, 'Wild Barramundi'),
  makeGuest('t1-r2', 'Kenneth Cheung', 'Cousin’s Partner', 'Table 1', 'Right', 2, 'Wagyu Tenderloin'),
  makeGuest('t1-r3', 'Natalie Kwan', 'Groom’s Cousin', 'Table 1', 'Right', 3, 'Truffle Risotto (V)'),
  makeGuest('t1-r4', 'Chloé Laurent', 'Art Museum Crew', 'Table 1', 'Right', 4, 'Wild Barramundi', 'Chloé, thank you for celebrating with us! We owe you dim sum and bubble tea back in Sydney next week.'),
  makeGuest('t1-r5', 'Daniel Kim', 'Sydney Running Club', 'Table 1', 'Right', 5, 'Wagyu Tenderloin'),
  makeGuest('t1-r6', 'Mei-Ling Zhou', 'Childhood Friend', 'Table 1', 'Right', 6, 'Truffle Risotto (V)'),
  makeGuest('t1-r7', 'Thomas Wright', 'Rowing Teammate', 'Table 1', 'Right', 7, 'Wagyu Tenderloin'),
  makeGuest('t1-r8', 'Isabella Cruz', 'Travel Buddy', 'Table 1', 'Right', 8, 'Wild Barramundi'),
  makeGuest('t1-r9', 'Patrick Ho', 'Groom’s Cousin', 'Table 1', 'Right', 9, 'Wagyu Tenderloin'),
  makeGuest('t1-r10', 'Fiona Tam', 'Cousin’s Partner', 'Table 1', 'Right', 10, 'Wild Barramundi'),
  makeGuest('t1-r11', 'Owen Gallagher', 'Bride’s Uncle', 'Table 1', 'Right', 11, 'Wagyu Tenderloin'),
  makeGuest('t1-r12', 'Miriam Gallagher', 'Bride’s Aunt', 'Table 1', 'Right', 12, 'Vegan Tasting Plate (VG)'),

  // TABLE 2 - THE BOOK BARN (Left Side Seats 1 - 12)
  makeGuest('t2-l1', 'Alex Taylor', 'University Friend', 'Table 2', 'Left', 1, 'Wild Barramundi'),
  makeGuest('t2-l2', 'Samira Patel', 'Design School Crew', 'Table 2', 'Left', 2, 'Truffle Risotto (V)'),
  makeGuest('t2-l3', 'Jordan Chen', 'Architecture Studio', 'Table 2', 'Left', 3, 'Wagyu Tenderloin'),
  makeGuest('t2-l4', 'Hannah Brooks', 'University Roommate', 'Table 2', 'Left', 4, 'Wild Barramundi'),
  makeGuest('t2-l5', 'Devon Reyes', 'Studio Colleague', 'Table 2', 'Left', 5, 'Vegan Tasting Plate (VG)'),
  makeGuest('t2-l6', 'Oliver Bennett', 'Bride’s Cousin', 'Table 2', 'Left', 6, 'Wagyu Tenderloin'),
  makeGuest('t2-l7', 'Jane Appleseed', 'Editorial & Stationery Friend', 'Table 2', 'Left', 7, 'Wild Barramundi', 'Jane, thank you for bringing your timeless eye and warm spirit to our celebration. Enjoy Seat 7 in The Book Barn!'),
  makeGuest('t2-l8', 'Grace Holloway', 'Book Club Friend', 'Table 2', 'Left', 8, 'Truffle Risotto (V)'),
  makeGuest('t2-l9', 'Noah Gallagher', 'College Friend', 'Table 2', 'Left', 9, 'Wagyu Tenderloin'),
  makeGuest('t2-l10', 'Aria Montgomery', 'Creative Director Friend', 'Table 2', 'Left', 10, 'Gluten-Free Barramundi'),
  makeGuest('t2-l11', 'Ethan Brooks', 'Bride’s Brother-in-Law', 'Table 2', 'Left', 11, 'Wagyu Tenderloin'),
  makeGuest('t2-l12', 'Tessa MacLeod', 'Edinburgh Friend', 'Table 2', 'Left', 12, 'Wild Barramundi'),

  // TABLE 2 - THE BOOK BARN (Right Side Seats 1 - 12)
  makeGuest('t2-r1', 'Priya Nair-Sharma', 'Medical School Friend', 'Table 2', 'Right', 1, 'Truffle Risotto (V)'),
  makeGuest('t2-r2', 'Rohan Sharma', 'Priya’s Partner', 'Table 2', 'Right', 2, 'Wagyu Tenderloin'),
  makeGuest('t2-r3', 'Charlotte Hughes', 'Sydney Neighbor', 'Table 2', 'Right', 3, 'Wild Barramundi'),
  makeGuest('t2-r4', 'Oscar Hughes', 'Sydney Neighbor', 'Table 2', 'Right', 4, 'Wagyu Tenderloin'),
  makeGuest('t2-r5', 'Audrey Park', 'Gallery Volunteer', 'Table 2', 'Right', 5, 'Vegan Tasting Plate (VG)'),
  makeGuest('t2-r6', 'Wesley Park', 'Audrey’s Husband', 'Table 2', 'Right', 6, 'Wagyu Tenderloin'),
  makeGuest('t2-r7', 'Sophie Martin', 'Book Barn Guest', 'Table 2', 'Right', 7, 'Wild Barramundi', 'Seated right across from Jane Appleseed — two of our favorite people to talk books & design with!'),
  makeGuest('t2-r8', 'Benji Patel', 'Design Colleague', 'Table 2', 'Right', 8, 'Vegan Tasting Plate (VG)'),
  makeGuest('t2-r9', 'Harper Sullivan', 'Sydney Film Club', 'Table 2', 'Right', 9, 'Wild Barramundi'),
  makeGuest('t2-r10', 'Caleb Fraser', 'Harper’s Partner', 'Table 2', 'Right', 10, 'Wagyu Tenderloin'),
  makeGuest('t2-r11', 'Phoebe Nguyen', 'Architecture Crew', 'Table 2', 'Right', 11, 'Truffle Risotto (V)'),
  makeGuest('t2-r12', 'Isaac Lim', 'Phoebe’s Partner', 'Table 2', 'Right', 12, 'Wagyu Tenderloin'),

  // TABLE 3 - SYDNEY TO HK (Left Side Seats 1 - 12)
  makeGuest('t3-l1', 'Maya Lin', 'Ceramics Workshop', 'Table 3', 'Left', 1, 'Vegan Tasting Plate (VG)'),
  makeGuest('t3-l2', 'Sebastian Weber', 'Sydney Colleague', 'Table 3', 'Left', 2, 'Wagyu Tenderloin'),
  makeGuest('t3-l3', 'Nadia Al-Mansoor', 'Hospitality Friend', 'Table 3', 'Left', 3, 'Wild Barramundi'),
  makeGuest('t3-l4', 'Lucas Fernandez', 'Wine Tasting Group', 'Table 3', 'Left', 4, 'Wagyu Tenderloin'),
  makeGuest('t3-l5', 'Dylan Carter', 'Groom’s Cousin', 'Table 3', 'Left', 5, 'Truffle Risotto (V)'),
  makeGuest('t3-l6', 'Camille Dubois', 'Groom’s Cousin-in-Law', 'Table 3', 'Left', 6, 'Wild Barramundi'),
  makeGuest('t3-l7', 'Sam Mercer', 'Family Friend', 'Table 3', 'Left', 7, 'Wagyu Tenderloin'),
  makeGuest('t3-l8', 'Sienna Mercer', 'Family Friend', 'Table 3', 'Left', 8, 'Wild Barramundi'),
  makeGuest('t3-l9', 'Liam O\'Connor', 'HK Internship Crew', 'Table 3', 'Left', 9, 'Wagyu Tenderloin', 'Liam, from our Hong Kong internship days nine years ago to tonight in Berrima — thank you for making the trip!'),
  makeGuest('t3-l10', 'Aoife Murphy', 'Liam’s Partner', 'Table 3', 'Left', 10, 'Wild Barramundi'),
  makeGuest('t3-l11', 'Zoe Kowalski', 'Photography Friend', 'Table 3', 'Left', 11, 'Vegan Tasting Plate (VG)'),
  makeGuest('t3-l12', 'Julian Vance', 'Highlands Roadtrip Crew', 'Table 3', 'Left', 12, 'Wagyu Tenderloin'),

  // TABLE 3 - SYDNEY TO HK (Right Side Seats 1 - 12)
  makeGuest('t3-r1', 'Adrian Yip', 'HK Alumni', 'Table 3', 'Right', 1, 'Wagyu Tenderloin'),
  makeGuest('t3-r2', 'Serena Lau', 'HK Alumni', 'Table 3', 'Right', 2, 'Wild Barramundi'),
  makeGuest('t3-r3', 'Marcus Tsang', 'Dim Sum Sunday Crew', 'Table 3', 'Right', 3, 'Wagyu Tenderloin'),
  makeGuest('t3-r4', 'Felicity Ng', 'Dim Sum Sunday Crew', 'Table 3', 'Right', 4, 'Truffle Risotto (V)'),
  makeGuest('t3-r5', 'Gabriel Tan', 'Engineering Team', 'Table 3', 'Right', 5, 'Wagyu Tenderloin'),
  makeGuest('t3-r6', 'Clara Tan', 'Gabriel’s Wife', 'Table 3', 'Right', 6, 'Wild Barramundi'),
  makeGuest('t3-r7', 'Nathaniel Wu', 'Sydney Basketball', 'Table 3', 'Right', 7, 'Wagyu Tenderloin'),
  makeGuest('t3-r8', 'jasmine Ho', 'Nathaniel’s Partner', 'Table 3', 'Right', 8, 'Gluten-Free Barramundi'),
  makeGuest('t3-r9', 'Connor Reid', 'Sydney Studio', 'Table 3', 'Right', 9, 'Wagyu Tenderloin'),
  makeGuest('t3-r10', 'Imogen Reid', 'Connor’s Wife', 'Table 3', 'Right', 10, 'Wild Barramundi'),
  makeGuest('t3-r11', 'Victor Morales', 'Coffee Roasters Crew', 'Table 3', 'Right', 11, 'Truffle Risotto (V)'),
  makeGuest('t3-r12', 'Amélie Girard', 'Victor’s Partner', 'Table 3', 'Right', 12, 'Wild Barramundi')
];

// Normalize Jasmine Ho capitalization cleanly
DEFAULT_GUESTS.forEach((g) => {
  if (g.id === 't3-r8') g.name = 'Jasmine Ho';
});

export const SCHEDULE: TimelineItem[] = [
  { time: '3:30 PM', title: 'Arrival Time', icon: 'chapel', hour24: '15:30', isoTime: '2027-02-14T15:30:00+11:00' },
  { time: '4:00 PM', title: 'The Ceremony', icon: 'rings', hour24: '16:00', isoTime: '2027-02-14T16:00:00+11:00' },
  { time: '5:00 PM', title: 'Cocktails & Canapés', icon: 'champagne', hour24: '17:00', isoTime: '2027-02-14T17:00:00+11:00' },
  { time: '5:30 PM', title: 'Photos', icon: 'camera', hour24: '17:30', isoTime: '2027-02-14T17:30:00+11:00' },
  { time: '6:30 PM', title: 'Dinner', icon: 'dinner', hour24: '18:30', isoTime: '2027-02-14T18:30:00+11:00' },
  { time: '8:30 PM', title: 'Cake Cutting', icon: 'cake', hour24: '20:30', isoTime: '2027-02-14T20:30:00+11:00' },
  { time: '9:00 PM', title: 'Party', icon: 'disco', hour24: '21:00', isoTime: '2027-02-14T21:00:00+11:00' },
  { time: '10:00 PM', title: 'Farewells', icon: 'car', hour24: '22:00', isoTime: '2027-02-14T22:00:00+11:00' }
];

export function getRundownStatus(nowMs: number): RundownStatus {
  const startMs = Date.parse(SCHEDULE[0].isoTime);
  const endMs = Date.parse(SCHEDULE[SCHEDULE.length - 1].isoTime);

  if (nowMs < startMs) {
    return {
      phase: 'before-day',
      currentEvent: null,
      nextEvent: SCHEDULE[0],
      remainingMs: startMs - nowMs,
      progressPct: 0
    };
  }

  if (nowMs >= endMs) {
    return {
      phase: 'after-day',
      currentEvent: SCHEDULE[SCHEDULE.length - 1],
      nextEvent: null,
      remainingMs: 0,
      progressPct: 100
    };
  }

  const nextIdx = SCHEDULE.findIndex((item) => Date.parse(item.isoTime) > nowMs);
  const resolvedIdx = nextIdx === -1 ? SCHEDULE.length - 1 : nextIdx;
  const currentEvent = resolvedIdx > 0 ? SCHEDULE[resolvedIdx - 1] : null;
  const nextEvent = SCHEDULE[resolvedIdx];
  const remainingMs = Math.max(0, Date.parse(nextEvent.isoTime) - nowMs);
  const progressPct = Math.min(
    100,
    Math.max(0, Math.round(((nowMs - startMs) / (endMs - startMs)) * 100))
  );

  return {
    phase: 'during-day',
    currentEvent,
    nextEvent,
    remainingMs,
    progressPct
  };
}

export const DETAILS: DetailsInfo = {
  ceremony: '4:00 PM at The Stables, Bendooley Estate',
  arrivalNote: '(Guests are kindly invited to arrive from 3:30 – 3:45 pm and make their way to the courtyard)',
  reception: '6:30 PM at The Stables, Bendooley Estate',
  address: '3020 Old Hume Highway, Berrima, New South Wales, 2577',
  dresscode:
    'Cocktail or semi-formal attire — dressy and comfortable enough to enjoy the festivities. Kindly avoid wearing white.',
  children:
    'Children are welcome! Please message us directly with numbers, ages, and whether they need a kids’ meal.',
  gifts: 'Your presence is truly the greatest gift. A wishing well will be available on the day.',
  directions:
    'Complimentary parking is available at the Estate. By rail, take the train to Bowral station followed by a 10-minute taxi or Uber.',
  contact: 'erissonchoi@gmail.com'
};

export const MENU: MenuCourse[] = [
  {
    course: 'To Start',
    items: [
      { name: 'Estate Sourdough & Cultured Butter', note: 'Served warm along each long table with sea salt flakes' },
      { name: 'Heirloom Burrata & Compressed Fig', note: 'Aged balsamic, basil oil, toasted pine nuts' }
    ]
  },
  {
    course: 'Mains (Pre-Selected)',
    items: [
      { name: 'Charred Wagyu Tenderloin', note: 'Pomme purée, king oyster mushroom, red wine jus' },
      { name: 'Crispy-Skin Wild Barramundi', note: 'Fennel velouté, baby zucchini, lemon myrtle' },
      { name: 'Black Truffle & Porcini Risotto (V)', note: 'Aged Parmigiano crisp, herb oil (Vegan option available)' }
    ]
  },
  {
    course: 'Cake & Cocktails',
    items: [
      { name: 'Vanilla Bean & Berry Wedding Cake', note: 'Cut at 8:30 PM — served with mascarpone cream' },
      { name: 'Southern Highlands Sparkling & Spritz Bar', note: 'Plus zero-proof botanical infusions during cocktails & canapés' }
    ]
  }
];

export function formatSeatLocation(guest: Guest): string {
  if (guest.table === 'Head Table') {
    return `Head Table · Seat ${guest.seat}`;
  }
  return `${guest.table} · ${guest.side} Side · Seat ${guest.seat}`;
}

export function getSeatNeighbors(guest: Guest, guests: Guest[]): SeatNeighbors {
  const sameSide = guests.filter(
    (g) => g.table === guest.table && g.side === guest.side
  );
  const leftNeighbor = sameSide.find((g) => g.seat === guest.seat - 1) || null;
  const rightNeighbor = sameSide.find((g) => g.seat === guest.seat + 1) || null;

  let acrossNeighbor: Guest | null = null;
  if (guest.table !== 'Head Table' && (guest.side === 'Left' || guest.side === 'Right')) {
    const oppSide: SideId = guest.side === 'Left' ? 'Right' : 'Left';
    acrossNeighbor =
      guests.find(
        (g) => g.table === guest.table && g.side === oppSide && g.seat === guest.seat
      ) || null;
  }

  return { leftNeighbor, rightNeighbor, acrossNeighbor };
}

export function normalizeName(str: string): string {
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

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j += 1) prev[j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j];
  }
  return prev[b.length];
}

function tokenDistanceMatch(queryTokens: string[], nameTokens: string[]): number | null {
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

export function getAutocompleteMatches(rawQuery: string, guests: Guest[]): Guest[] {
  const q = normalizeName(rawQuery);
  if (!q) return [];
  const exact: Guest[] = [];
  const prefix: Guest[] = [];
  const substring: Guest[] = [];

  guests.forEach((g) => {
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

export interface SearchResult {
  mode: 'empty' | 'exact' | 'multiple' | 'suggest' | 'none';
  matches: Guest[];
}

export function findGuests(rawQuery: string, guests: Guest[]): SearchResult {
  const q = normalizeName(rawQuery);
  if (!q) return { mode: 'empty', matches: [] };

  const exactMatches = guests.filter((g) => normalizeName(g.name) === q);
  if (exactMatches.length === 1) return { mode: 'exact', matches: exactMatches };
  if (exactMatches.length > 1) return { mode: 'multiple', matches: exactMatches };

  const qTokens = q.split(' ').filter(Boolean);
  const substringMatches = guests.filter((g) => {
    const norm = normalizeName(g.name);
    if (norm.indexOf(q) !== -1) return true;
    const tokens = norm.split(' ');
    return qTokens.every((qt) => tokens.some((nt) => nt.indexOf(qt) === 0));
  });

  if (substringMatches.length === 1) return { mode: 'exact', matches: substringMatches };
  if (substringMatches.length > 1) return { mode: 'multiple', matches: substringMatches };

  const fuzzyScored: { guest: Guest; score: number }[] = [];
  guests.forEach((g) => {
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

  fuzzyScored.sort((a, b) => a.score - b.score);

  if (fuzzyScored.length === 1 && fuzzyScored[0].score <= 2) {
    return { mode: 'exact', matches: [fuzzyScored[0].guest] };
  }
  if (fuzzyScored.length > 0) {
    return { mode: 'suggest', matches: fuzzyScored.slice(0, 3).map((i) => i.guest) };
  }

  return { mode: 'none', matches: [] };
}

export function parseCsvRows(text: string): Guest[] {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const imported: Guest[] = [];

  lines.forEach((line, idx) => {
    const cols = line.split(',').map((c) => c.trim().replace(/^["']|["']$/g, ''));
    if (idx === 0 && /^name$/i.test(cols[0])) return;
    const name = cols[0];
    if (!name) return;

    let rawTable = cols[1] || 'Table 1';
    if (/^[1-3]$/.test(rawTable)) rawTable = `Table ${rawTable}`;
    if (/^head/i.test(rawTable)) rawTable = 'Head Table';

    let side: SideId = rawTable === 'Head Table' ? 'Front' : 'Left';
    if (/right/i.test(cols[2] || '')) side = 'Right';
    if (/left/i.test(cols[2] || '')) side = 'Left';
    if (/front/i.test(cols[2] || '')) side = 'Front';

    const parsedSeat = parseInt(cols[3] || '1', 10);
    const maxSeats = rawTable === 'Head Table' ? 6 : 12;
    const seat = Number.isFinite(parsedSeat) ? Math.min(Math.max(parsedSeat, 1), maxSeats) : 1;

    const meal = cols[4] || 'Chef’s Selection';
    const note = cols[5] || 'We are so thrilled to celebrate with you at Bendooley Estate!';
    const tDef = TABLES[rawTable];

    imported.push({
      id: `csv-${Date.now()}-${idx}`,
      name,
      hint: '',
      table: rawTable,
      tableName: tDef ? tDef.themeName : '',
      side,
      seat,
      meal,
      note
    });
  });

  return imported;
}
