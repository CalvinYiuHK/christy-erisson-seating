(function (global) {
  'use strict';

  const DEFAULT_EVENT = {
    coupleNames: 'Christy & Erisson',
    monogram: 'C&E',
    dateDisplay: '25 · 11 · 2026',
    venue: 'The Glasshouse Conservatory',
    photoAlbumUrl: 'https://photos.example.com/christy-and-erisson'
  };

  const THEMES = [
    {
      id: 'burgundy',
      name: 'Burgundy Wine',
      subtitle: 'Script on deep claret',
      bg: '#4A1220',
      swatchBg: '#4A1220',
      swatchInk: '#FDF9F6',
      qrDark: '#4A1220',
      qrLight: '#FBF8F4',
      fontStyle: 'script'
    },
    {
      id: 'habitat',
      name: 'Habitat Cream',
      subtitle: 'Editorial serif on cotton',
      bg: '#F6F2EA',
      swatchBg: '#F6F2EA',
      swatchInk: '#1A3A2B',
      qrDark: '#1A3A2B',
      qrLight: '#FAF7F1',
      fontStyle: 'serif'
    },
    {
      id: 'heritage',
      name: 'Heritage Forest',
      subtitle: 'Script on emerald pine',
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
      subtitle: 'Warm espresso & gold',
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
      badge: 'Reel Match',
      description: 'Clean luxury wedding stationery look inspired directly by the @peppermintpress reel — zero clutter, instant lookup, optional tablemates list.'
    },
    {
      id: 'floorplan',
      name: 'Interactive Floor Plan',
      shortName: 'Floor Plan',
      badge: 'Wayfinding',
      description: 'Pairs the table reveal with an architectural SVG room map that highlights and pulses the guest’s exact table relative to the Head Table, Bar, and Dance Floor.'
    },
    {
      id: 'envelope',
      name: 'Wax-Seal Reveal',
      shortName: 'Wax Seal',
      badge: 'Keepsake',
      description: 'Turns finding a seat into a keepsake moment — guests tap the monogrammed wax seal to open a digital stationery envelope with a personal thank-you note.'
    },
    {
      id: 'concierge',
      name: 'Event Concierge',
      shortName: 'Concierge',
      badge: 'All-in-One',
      description: 'Pins the guest’s seat number at the top and unlocks tabs for the Evening Schedule, Dinner Menu & Bar, and shared Photo Album.'
    }
  ];

  const TABLES = {
    'Head Table': {
      id: 'Head Table',
      label: 'Head Table',
      themeName: 'The Newlyweds',
      shape: 'rect',
      x: 170,
      y: 52,
      w: 176,
      h: 34
    },
    '1': {
      id: '1',
      label: 'Table 1',
      themeName: 'Amalfi',
      shape: 'circle',
      x: 68,
      y: 122,
      r: 23
    },
    '2': {
      id: '2',
      label: 'Table 2',
      themeName: 'Kyoto',
      shape: 'circle',
      x: 272,
      y: 122,
      r: 23
    },
    '3': {
      id: '3',
      label: 'Table 3',
      themeName: 'Santorini',
      shape: 'circle',
      x: 62,
      y: 194,
      r: 23
    },
    '4': {
      id: '4',
      label: 'Table 4',
      themeName: 'Lake Como',
      shape: 'circle',
      x: 278,
      y: 194,
      r: 23
    },
    '5': {
      id: '5',
      label: 'Table 5',
      themeName: 'Provence',
      shape: 'circle',
      x: 68,
      y: 268,
      r: 23
    },
    '6': {
      id: '6',
      label: 'Table 6',
      themeName: 'Positano',
      shape: 'circle',
      x: 272,
      y: 268,
      r: 23
    },
    '7': {
      id: '7',
      label: 'Table 7',
      themeName: 'Tuscany',
      shape: 'circle',
      x: 118,
      y: 320,
      r: 22
    },
    '8': {
      id: '8',
      label: 'Table 8',
      themeName: 'Big Sur',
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
      note: note || 'We are so grateful you traveled to celebrate tonight with us. Grab a glass of champagne and enjoy the evening!'
    };
  }

  const DEFAULT_GUESTS = [
    // Head Table
    makeGuest('g-01', 'Elena Vance', 'Maid of Honor', 'Head Table', 'Wild Barramundi', 'Thank you for standing by my side since day one, Elena. Tonight would not feel complete without you right next to us.'),
    makeGuest('g-02', 'Marco Rossi', 'Best Man', 'Head Table', 'Wagyu Tenderloin', 'Marco, thank you for keeping Erisson calm all morning and for ten years of unforgettable adventures.'),
    makeGuest('g-03', 'Claire Moreau', 'Bride’s Sister', 'Head Table', 'Truffle Risotto (V)', 'So lucky to have you as a sister and best friend. Save a dance for both of us later tonight!'),
    makeGuest('g-04', 'Luca Conti', 'Groom’s Brother', 'Head Table', 'Wagyu Tenderloin', 'Raise a glass with us tonight, Luca — thank you for bringing so much laughter to every family dinner.'),

    // Table 1 - Amalfi
    makeGuest('g-05', 'Margaret Whitmore', 'Bride’s Mother', '1', 'Wild Barramundi', 'Mum, thank you for every quiet detail and warm hug that made today possible. We love you endlessly.'),
    makeGuest('g-06', 'Arthur Whitmore', 'Bride’s Father', '1', 'Wagyu Tenderloin', 'Dad, thank you for your kindness, wisdom, and that speech we already know will make everyone cry.'),
    makeGuest('g-07', 'Sofia Conti', 'Groom’s Mother', '1', 'Wild Barramundi', 'Mamma, grazie mille for welcoming Christy into the family with open arms and endless warmth.'),
    makeGuest('g-08', 'Giovanni Conti', 'Groom’s Father', '1', 'Wagyu Tenderloin', 'Papà, thank you for teaching us what love and generosity look like every single day.'),

    // Table 2 - Kyoto
    makeGuest('g-09', 'Alex Taylor', 'Bride’s University Friend', '2', 'Wild Barramundi', 'From late-night studio critiques to tonight — thank you for always showing up for the big moments, Alex!'),
    makeGuest('g-10', 'Samira Patel', 'Design School Crew', '2', 'Truffle Risotto (V)', 'Samira, we seated all our favorite storytellers together at Kyoto. Cannot wait to see you on the dance floor.'),
    makeGuest('g-11', 'Jordan Chen', 'Architecture Studio', '2', 'Wagyu Tenderloin', 'Jordan, thanks for helping us survive every move and still bringing the best playlist to every party.'),
    makeGuest('g-12', 'Hannah Brooks', 'University Roommate', '2', 'Wild Barramundi', 'Hannah! Ten years later and you are still our favorite person to share a bottle of Pinot Noir with.'),
    makeGuest('g-13', 'Devon Reyes', 'Studio Colleague', '2', 'Vegan Tasting Plate (VG)', 'Devon, so glad you could make the trip down! Make sure you try the yuzu spritz at the conservatory bar.'),

    // Table 3 - Santorini
    makeGuest('g-14', 'Chloé Laurent', 'Paris Exchange Friend', '3', 'Wild Barramundi', 'Chloé, thank you for flying in for us! We owe you croissants and morning coffee tomorrow.'),
    makeGuest('g-15', 'Daniel Kim', 'Melbourne Running Club', '3', 'Wagyu Tenderloin', 'Daniel, no 6 a.m. track intervals tomorrow morning — tonight is strictly for espresso martinis.'),
    makeGuest('g-16', 'Mei-Ling Zhou', 'Bride’s Childhood Friend', '3', 'Truffle Risotto (V)', 'Mei-Ling, from primary school assemblies to tonight’s conservatory dinner — thank you for decades of friendship.'),
    makeGuest('g-17', 'Thomas Wright', 'Groom’s Rowing Teammate', '3', 'Wagyu Tenderloin', 'Tom, grateful to have you in our corner tonight. Here is to zero early alarms tomorrow!'),
    makeGuest('g-18', 'Isabella Cruz', 'Travel Buddy', '3', 'Wild Barramundi', 'Bella, we named Table 3 Santorini in honor of that unforgettable ferry sunset trip together.'),

    // Table 4 - Lake Como (includes Jane Appleseed from the reel)
    makeGuest('g-19', 'Jane Appleseed', 'Editorial & Stationery Friend', '4', 'Wild Barramundi', 'Jane, thank you for bringing your timeless eye and warm spirit to our celebration. Enjoy Lake Como!'),
    makeGuest('g-20', 'Oliver Bennett', 'Bride’s Cousin', '4', 'Wagyu Tenderloin', 'Oliver, so happy you could celebrate with us under the glasshouse palms tonight.'),
    makeGuest('g-21', 'Grace Holloway', 'Book Club Friend', '4', 'Truffle Risotto (V)', 'Grace, we put all our favorite conversationalists at Lake Como — prepare for zero awkward silences.'),
    makeGuest('g-22', 'Noah Gallagher', 'College Friend', '4', 'Wagyu Tenderloin', 'Noah, thanks for keeping us laughing since freshman year. See you right by the dance floor later.'),
    makeGuest('g-23', 'Aria Montgomery', 'Creative Director Friend', '4', 'Gluten-Free Barramundi', 'Aria, thank you for every piece of advice and encouragement along the way. Have the best evening!'),

    // Table 5 - Provence
    makeGuest('g-24', 'Liam O\'Connor', 'Groom’s Dublin Friend', '5', 'Wagyu Tenderloin', 'Liam, thank you for making the journey from Ireland! Your table is stocked with good reds and better company.'),
    makeGuest('g-25', 'Maya Lin', 'Ceramics Workshop Friend', '5', 'Vegan Tasting Plate (VG)', 'Maya, thank you for the handmade ring dish we will treasure forever. Enjoy tonight!'),
    makeGuest('g-26', 'Sebastian Weber', 'Groom’s Colleague', '5', 'Wagyu Tenderloin', 'Sebastian, glad we finally get to celebrate off the clock. Cheers to a great night ahead!'),
    makeGuest('g-27', 'Nadia Al-Mansoor', 'Hospitality Friend', '5', 'Wild Barramundi', 'Nadia, your warmth lights up every room — thank you for celebrating this milestone with us.'),
    makeGuest('g-28', 'Lucas Fernandez', 'Wine Tasting Group', '5', 'Wagyu Tenderloin', 'Lucas, we trust your judgment on the Barolo pairing tonight. Enjoy Provence!'),

    // Table 6 - Positano
    makeGuest('g-29', 'Dylan Carter', 'Groom’s Cousin', '6', 'Truffle Risotto (V)', 'Dylan, so glad you and the whole family could be here tonight — enjoy Positano and the late-night gelato cart!'),
    makeGuest('g-30', 'Camille Dubois', 'Groom’s Cousin-in-Law', '6', 'Wild Barramundi', 'Camille, thank you for making every holiday gathering feel effortless and joyful.'),
    makeGuest('g-31', 'Matteo Conti', 'Groom’s Uncle', '6', 'Wagyu Tenderloin', 'Zio Matteo, thank you for bringing your stories and signature toast energy to Table 6.'),
    makeGuest('g-32', 'Beatrice Conti', 'Groom’s Aunt', '6', 'Wild Barramundi', 'Zia Beatrice, thank you for every handwritten card and warm call leading up to today.'),
    makeGuest('g-33', 'Sam Mercer', 'Family Friend', '6', 'Wagyu Tenderloin', 'Sam, thank you for being part of our lives for as long as we can remember!'),

    // Table 7 - Tuscany
    makeGuest('g-34', 'Priya Nair-Sharma', 'Medical School Friend', '7', 'Truffle Risotto (V)', 'Priya, you survived call shifts with us — tonight you only have to lift a champagne flute!'),
    makeGuest('g-35', 'Rohan Sharma', 'Priya’s Partner', '7', 'Wagyu Tenderloin', 'Rohan, so thrilled to finally celebrate properly with you and Priya tonight.'),
    makeGuest('g-36', 'Charlotte Hughes', 'Neighbor & Friend', '7', 'Wild Barramundi', 'Charlotte, thank you for watering our ferns and always sharing Sunday sourdough.'),
    makeGuest('g-37', 'Ethan Brooks', 'Bride’s Brother-in-Law', '7', 'Wagyu Tenderloin', 'Ethan, grateful to have you in the family. Keep an eye out for the espresso martini hour at 10!'),

    // Table 8 - Big Sur
    makeGuest('g-38', 'Zoe Kowalski', 'Photography Friend', '8', 'Vegan Tasting Plate (VG)', 'Zoe, thank you for capturing our engagement dawn hike — tonight you are officially off duty!'),
    makeGuest('g-39', 'Julian Vance', 'Coast Roadtrip Crew', '8', 'Wagyu Tenderloin', 'Julian, Big Sur felt like the only fitting table name for our favorite road-trip crew.'),
    makeGuest('g-40', 'Sienna Mercer', 'Family Friend', '8', 'Wild Barramundi', 'Sienna, thank you for dancing with us into the night and bringing so much joy to today.')
  ];

  const SCHEDULE = [
    { time: '5:00 PM', title: 'Garden Cocktail Hour', detail: 'String quartet, oysters & signature Yuzu Spritz in the South Courtyard' },
    { time: '6:30 PM', title: 'Conservatory Doors Open', detail: 'Find your seat under the glasshouse canopy before the newlyweds’ entrance' },
    { time: '7:00 PM', title: 'Three-Course Seated Dinner', detail: 'Shared artisan sourdough followed by seasonal mains & cellar pairings' },
    { time: '8:30 PM', title: 'Speeches & Toasts', detail: 'Words from Arthur, Elena & Marco, followed by cake cutting' },
    { time: '9:15 PM', title: 'First Dance & Reception', detail: 'Live brass band kicks off on the central timber dance floor' },
    { time: '10:30 PM', title: 'Late-Night Espresso Martinis', detail: 'Shaken to order alongside warm bomboloni & gelati cart' }
  ];

  const MENU = [
    {
      course: 'To Start',
      items: [
        { name: 'Wood-Fired Sourdough & Whipped Cultured Butter', note: 'Sea salt flakes & charred leek oil' },
        { name: 'Heirloom Burrata & Compressed Fig', note: 'Aged balsamic, basil oil, toasted pine nuts' }
      ]
    },
    {
      course: 'Mains (Pre-Selected)',
      items: [
        { name: 'Charred Wagyu Tenderloin', note: 'Pomme purée, king oyster mushroom, Barolo jus' },
        { name: 'Crispy-Skin Wild Barramundi', note: 'Fennel velouté, baby zucchini, lemon myrtle' },
        { name: 'Black Truffle & Porcini Risotto (V)', note: 'Aged Parmigiano crisp, herb oil (Vegan option available)' }
      ]
    },
    {
      course: 'Dessert & Drinks',
      items: [
        { name: 'Lemon Verbena & Vanilla Bean Wedding Cake', note: 'Served with roasted strawberry compote' },
        { name: 'Conservatory Yuzu Spritz & Negroni Sbagliato', note: 'Plus zero-proof Botanical Garden Tonic at the main bar' }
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
    MENU: MENU
  };
})(window);
