(function (global) {
  'use strict';

  const DEFAULT_EVENT = {
    coupleNames: 'Christy & Erisson',
    monogram: 'EC',
    dateDisplay: '14 February 2027',
    venue: 'The Stables, Bendooley Estate',
    locationShort: 'Berrima, NSW',
    address: '3020 Old Hume Highway, Berrima, NSW 2577',
    contactEmail: 'erissonchoi@gmail.com',
    websiteUrl: 'https://ec140227.my.canva.site/'
  };

  const THEMES = [
    {
      id: 'oxblood',
      name: 'Christy & Erisson',
      subtitle: 'Oxblood & cream cotton',
      bg: '#3D0303',
      swatchBg: '#3D0303',
      swatchInk: '#FAE5D5',
      qrDark: '#3D0303',
      qrLight: '#F4F0E8',
      fontStyle: 'script'
    },
    {
      id: 'cream',
      name: 'Cotton Cardstock',
      subtitle: 'Warm paper & wine ink',
      bg: '#ECE7DC',
      swatchBg: '#ECE7DC',
      swatchInk: '#460000',
      qrDark: '#460000',
      qrLight: '#F7F4EE',
      fontStyle: 'script'
    },
    {
      id: 'heritage',
      name: 'Highlands Pine',
      subtitle: 'Script on deep forest',
      bg: '#163326',
      swatchBg: '#163326',
      swatchInk: '#FBF9F5',
      qrDark: '#163326',
      qrLight: '#FBF9F5',
      fontStyle: 'script'
    },
    {
      id: 'champagne',
      name: 'Champagne Linen',
      subtitle: 'Warm ivory & espresso',
      bg: '#F4EDE2',
      swatchBg: '#F4EDE2',
      swatchInk: '#2B2522',
      qrDark: '#2B2522',
      qrLight: '#FBF8F3',
      fontStyle: 'serif'
    }
  ];

  const IDEAS = [
    {
      id: 'classic',
      name: 'Classic Stationery',
      shortName: 'Classic',
      badge: 'Site Match',
      description: 'Mirrors Christy & Erisson’s Canva site directly — #3D0303 oxblood backdrop, Pinyon Script names, and a double-framed cream cotton lookup & seat card with kissing doves.'
    },
    {
      id: 'floorplan',
      name: 'Interactive Floor Plan',
      shortName: 'Floor Plan',
      badge: 'Wayfinding',
      description: 'Pairs the table reveal with an architectural layout of The Stables, Bendooley Estate pulsing the guest’s exact table relative to the Courtyard Entrance, Bar, and Dance Floor.'
    },
    {
      id: 'envelope',
      name: 'Wax-Seal Reveal',
      shortName: 'Wax Seal',
      badge: 'Keepsake',
      description: 'Recreated straight from their cover page — a lace-trimmed cotton envelope with stacked E/C monogram, silver EC wax seal, and calla lilies that opens to a personal keepsake card.'
    },
    {
      id: 'concierge',
      name: 'Event Concierge',
      shortName: 'Concierge',
      badge: 'All-in-One',
      description: 'Pins the guest’s seat number at the top and unlocks tabs for their 2×4 hand-drawn Our Timeline, The Details (Bendooley Estate, dress code, directions), and Dinner Menu.'
    }
  ];

  const TABLES = {
    'Head Table': {
      id: 'Head Table',
      label: 'Head Table',
      themeName: 'Christy & Erisson',
      shape: 'rect',
      x: 170,
      y: 52,
      w: 176,
      h: 34
    },
    '1': {
      id: '1',
      label: 'Table 1',
      themeName: 'Berrima',
      shape: 'circle',
      x: 68,
      y: 122,
      r: 23
    },
    '2': {
      id: '2',
      label: 'Table 2',
      themeName: 'Bowral',
      shape: 'circle',
      x: 272,
      y: 122,
      r: 23
    },
    '3': {
      id: '3',
      label: 'Table 3',
      themeName: 'The Courtyard',
      shape: 'circle',
      x: 62,
      y: 194,
      r: 23
    },
    '4': {
      id: '4',
      label: 'Table 4',
      themeName: 'The Book Barn',
      shape: 'circle',
      x: 278,
      y: 194,
      r: 23
    },
    '5': {
      id: '5',
      label: 'Table 5',
      themeName: 'Hong Kong',
      shape: 'circle',
      x: 68,
      y: 268,
      r: 23
    },
    '6': {
      id: '6',
      label: 'Table 6',
      themeName: 'Sydney Harbour',
      shape: 'circle',
      x: 272,
      y: 268,
      r: 23
    },
    '7': {
      id: '7',
      label: 'Table 7',
      themeName: 'Stormy’s Corner',
      shape: 'circle',
      x: 118,
      y: 320,
      r: 22
    },
    '8': {
      id: '8',
      label: 'Table 8',
      themeName: 'Valentine',
      shape: 'circle',
      x: 222,
      y: 320,
      r: 22
    }
  };

  function makeGuest(id, name, hint, table, meal, note) {
    const tableInfo = TABLES[table];
    return {
      id: id,
      name: name,
      hint: hint || '',
      table: table,
      tableName: tableInfo ? tableInfo.themeName : '',
      meal: meal || 'Chef’s Selection',
      note: note || 'We are so grateful you traveled to celebrate Valentine’s Day with us at Bendooley Estate. Raise a glass and enjoy the evening!'
    };
  }

  const DEFAULT_GUESTS = [
    // Head Table
    makeGuest('g-01', 'Elena Vance', 'Maid of Honor', 'Head Table', 'Wild Barramundi', 'Thank you for standing by my side since day one, Elena. Tonight at The Stables would not feel complete without you right next to us.'),
    makeGuest('g-02', 'Marco Rossi', 'Best Man', 'Head Table', 'Wagyu Tenderloin', 'Marco, thank you for keeping Erisson calm all morning and for ten years of unforgettable adventures.'),
    makeGuest('g-03', 'Claire Moreau', 'Bride’s Sister', 'Head Table', 'Truffle Risotto (V)', 'So lucky to have you as a sister and best friend. Save a dance for both of us later tonight!'),
    makeGuest('g-04', 'Luca Conti', 'Groom’s Brother', 'Head Table', 'Wagyu Tenderloin', 'Raise a glass with us tonight, Luca — thank you for bringing so much laughter to every family dinner.'),

    // Table 1 - Berrima
    makeGuest('g-05', 'Margaret Whitmore', 'Bride’s Mother', '1', 'Wild Barramundi', 'Mum, thank you for every quiet detail and warm hug that made today in Berrima possible. We love you endlessly.'),
    makeGuest('g-06', 'Arthur Whitmore', 'Bride’s Father', '1', 'Wagyu Tenderloin', 'Dad, thank you for your kindness, wisdom, and that speech we already know will make everyone cry.'),
    makeGuest('g-07', 'Sofia Conti', 'Groom’s Mother', '1', 'Wild Barramundi', 'Mamma, thank you for welcoming Christy into the family with open arms and endless warmth.'),
    makeGuest('g-08', 'Giovanni Conti', 'Groom’s Father', '1', 'Wagyu Tenderloin', 'Thank you for teaching us what love and generosity look like every single day.'),

    // Table 2 - Bowral
    makeGuest('g-09', 'Alex Taylor', 'University Friend', '2', 'Wild Barramundi', 'From late-night studio critiques to the Southern Highlands — thank you for always showing up for the big moments, Alex!'),
    makeGuest('g-10', 'Samira Patel', 'Design School Crew', '2', 'Truffle Risotto (V)', 'Samira, we seated all our favorite storytellers together at Bowral. Cannot wait to see you on the dance floor at 9!'),
    makeGuest('g-11', 'Jordan Chen', 'Architecture Studio', '2', 'Wagyu Tenderloin', 'Jordan, thanks for helping us survive every move and still bringing the best playlist to every party.'),
    makeGuest('g-12', 'Hannah Brooks', 'University Roommate', '2', 'Wild Barramundi', 'Hannah! Ten years later and you are still our favorite person to share a glass of Pinot Noir with.'),
    makeGuest('g-13', 'Devon Reyes', 'Studio Colleague', '2', 'Vegan Tasting Plate (VG)', 'Devon, so glad you made the drive down from Sydney! Make sure you grab a cocktail in the courtyard.'),

    // Table 3 - The Courtyard
    makeGuest('g-14', 'Chloé Laurent', 'Art Museum Crew', '3', 'Wild Barramundi', 'Chloé, thank you for celebrating with us! We owe you dim sum and bubble tea back in Sydney next week.'),
    makeGuest('g-15', 'Daniel Kim', 'Sydney Running Club', '3', 'Wagyu Tenderloin', 'Daniel, no 6 a.m. track intervals tomorrow morning — tonight at The Stables is strictly for celebrating.'),
    makeGuest('g-16', 'Mei-Ling Zhou', 'Childhood Friend', '3', 'Truffle Risotto (V)', 'Mei-Ling, from school days to tonight at Bendooley Estate — thank you for decades of friendship.'),
    makeGuest('g-17', 'Thomas Wright', 'Rowing Teammate', '3', 'Wagyu Tenderloin', 'Tom, grateful to have you in our corner tonight. Here is to zero early alarms tomorrow!'),
    makeGuest('g-18', 'Isabella Cruz', 'Travel Buddy', '3', 'Wild Barramundi', 'Bella, thank you for bringing so much joy and energy to our Valentine’s Day wedding.'),

    // Table 4 - The Book Barn
    makeGuest('g-19', 'Jane Appleseed', 'Editorial & Stationery Friend', '4', 'Wild Barramundi', 'Jane, thank you for bringing your timeless eye and warm spirit to our celebration. Enjoy The Book Barn!'),
    makeGuest('g-20', 'Oliver Bennett', 'Bride’s Cousin', '4', 'Wagyu Tenderloin', 'Oliver, so happy you could celebrate with us in the Southern Highlands tonight.'),
    makeGuest('g-21', 'Grace Holloway', 'Book Club Friend', '4', 'Truffle Risotto (V)', 'Grace, we named Table 4 The Book Barn just for you and our favorite fellow readers!'),
    makeGuest('g-22', 'Noah Gallagher', 'College Friend', '4', 'Wagyu Tenderloin', 'Noah, thanks for keeping us laughing since freshman year. See you on the dance floor after cake cutting!'),
    makeGuest('g-23', 'Aria Montgomery', 'Creative Director Friend', '4', 'Gluten-Free Barramundi', 'Aria, thank you for every piece of advice and encouragement along the way. Have the best evening!'),

    // Table 5 - Hong Kong
    makeGuest('g-24', 'Liam O\'Connor', 'Internship Friend', '5', 'Wagyu Tenderloin', 'Liam, from our Hong Kong internship days nine years ago to tonight — thank you for making the trip!'),
    makeGuest('g-25', 'Maya Lin', 'Ceramics Workshop Friend', '5', 'Vegan Tasting Plate (VG)', 'Maya, thank you for the handmade ring dish we will treasure forever. Enjoy Table 5!'),
    makeGuest('g-26', 'Sebastian Weber', 'Sydney Colleague', '5', 'Wagyu Tenderloin', 'Sebastian, glad we finally get to celebrate off the clock in Berrima. Cheers to a great night ahead!'),
    makeGuest('g-27', 'Nadia Al-Mansoor', 'Hospitality Friend', '5', 'Wild Barramundi', 'Nadia, your warmth lights up every room — thank you for celebrating this milestone with us.'),
    makeGuest('g-28', 'Lucas Fernandez', 'Wine Tasting Group', '5', 'Wagyu Tenderloin', 'Lucas, we trust your judgment on the Highlands cellar pairings tonight. Enjoy Hong Kong!'),

    // Table 6 - Sydney Harbour
    makeGuest('g-29', 'Dylan Carter', 'Groom’s Cousin', '6', 'Truffle Risotto (V)', 'Dylan, so glad you and the whole family could be here tonight — enjoy dinner at The Stables!'),
    makeGuest('g-30', 'Camille Dubois', 'Groom’s Cousin-in-Law', '6', 'Wild Barramundi', 'Camille, thank you for making every family gathering feel effortless and joyful.'),
    makeGuest('g-31', 'Matteo Conti', 'Groom’s Uncle', '6', 'Wagyu Tenderloin', 'Zio Matteo, thank you for bringing your stories and signature toast energy to Table 6.'),
    makeGuest('g-32', 'Beatrice Conti', 'Groom’s Aunt', '6', 'Wild Barramundi', 'Zia Beatrice, thank you for every handwritten card and warm call leading up to today.'),
    makeGuest('g-33', 'Sam Mercer', 'Family Friend', '6', 'Wagyu Tenderloin', 'Sam, thank you for being part of our lives for as long as we can remember!'),

    // Table 7 - Stormy's Corner
    makeGuest('g-34', 'Priya Nair-Sharma', 'Medical School Friend', '7', 'Truffle Risotto (V)', 'Priya, you survived call shifts with us — tonight you only have to lift a champagne coupe!'),
    makeGuest('g-35', 'Rohan Sharma', 'Priya’s Partner', '7', 'Wagyu Tenderloin', 'Rohan, so thrilled to finally celebrate properly with you and Priya at Bendooley Estate.'),
    makeGuest('g-36', 'Charlotte Hughes', 'Sydney Neighbor', '7', 'Wild Barramundi', 'Charlotte, thank you for spoiling Stormy whenever we travel and always sharing Sunday sourdough!'),
    makeGuest('g-37', 'Ethan Brooks', 'Bride’s Brother-in-Law', '7', 'Wagyu Tenderloin', 'Ethan, grateful to have you in the family. Save room for the 8:30 PM cake cutting!'),

    // Table 8 - Valentine
    makeGuest('g-38', 'Zoe Kowalski', 'Photography Friend', '8', 'Vegan Tasting Plate (VG)', 'Zoe, thank you for capturing our happiest memories — tonight you are officially off duty!'),
    makeGuest('g-39', 'Julian Vance', 'Highlands Roadtrip Crew', '8', 'Wagyu Tenderloin', 'Julian, happy Valentine’s Day from Table 8 — glad you made the drive down!'),
    makeGuest('g-40', 'Sienna Mercer', 'Family Friend', '8', 'Wild Barramundi', 'Sienna, thank you for dancing with us into the night and bringing so much joy to today.')
  ];

  const SCHEDULE = [
    { time: '3:30 PM', title: 'Arrival Time', icon: 'chapel' },
    { time: '4:00 PM', title: 'The Ceremony', icon: 'rings' },
    { time: '5:00 PM', title: 'Cocktails & Canapés', icon: 'champagne' },
    { time: '5:30 PM', title: 'Photos', icon: 'camera' },
    { time: '6:30 PM', title: 'Dinner', icon: 'dinner' },
    { time: '8:30 PM', title: 'Cake Cutting', icon: 'cake' },
    { time: '9:00 PM', title: 'Party', icon: 'disco' },
    { time: '10:00 PM', title: 'Farewells', icon: 'car' }
  ];

  const DETAILS = {
    ceremony: '4:00 PM at The Stables, Bendooley Estate',
    arrivalNote: '(Guests are kindly invited to arrive from 3:30 – 3:45 pm and make their way to the courtyard)',
    reception: '6:30 PM at The Stables, Bendooley Estate',
    address: '3020 Old Hume Highway, Berrima, New South Wales, 2577',
    dresscode: 'Cocktail or semi-formal attire — dressy and comfortable enough to enjoy the festivities. Kindly avoid wearing white.',
    children: 'Children are welcome! Please message us directly with numbers, ages, and whether they need a kids’ meal.',
    gifts: 'Your presence is truly the greatest gift. A wishing well will be available on the day.',
    directions: 'Complimentary parking is available at the Estate. By rail, take the train to Bowral station followed by a 10-minute taxi or Uber.',
    contact: 'erissonchoi@gmail.com'
  };

  const MENU = [
    {
      course: 'To Start',
      items: [
        { name: 'Estate Sourdough & Cultured Butter', note: 'Served warm for the table with sea salt flakes' },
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

  global.SEATING_DATA = {
    DEFAULT_EVENT: DEFAULT_EVENT,
    THEMES: THEMES,
    IDEAS: IDEAS,
    TABLES: TABLES,
    DEFAULT_GUESTS: DEFAULT_GUESTS,
    SCHEDULE: SCHEDULE,
    DETAILS: DETAILS,
    MENU: MENU
  };
})(window);
