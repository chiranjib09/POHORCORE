/* POHORCORE — product catalogue (prototype data) */
window.NX_PRODUCTS = [
  {
    id: 'aura-one',
    name: 'Aura One Headphones',
    cat: 'Audio',
    catSlug: 'audio',
    price: 549,
    was: 649,
    rating: 4.9,
    reviews: 214,
    spec: 'Adaptive ANC · 40h battery',
    desc: 'Over-ear headphones with adaptive noise cancelling, spatial audio and a machined aluminium frame.',
    long: 'Aura One is built for long listening. Adaptive noise cancelling reads your surroundings 200 times a second. The memory-foam cushions use a breathable knit, and the aluminium yoke keeps the weight low. One charge gives you 40 hours of playback.',
    colors: [
      { name: 'Graphite', hex: '#3a3d40' },
      { name: 'Mist', hex: '#c9d2da' },
      { name: 'Sand', hex: '#d9cfc2' }
    ],
    img: 'headphones.jpg',
    gallery: ['headphones.jpg', 'detail.jpg', 'editorial.jpg', 'collection.jpg'],
    stock: 'in',
    tags: ['bestseller'],
    battery: '40 hours',
    weight: '284 g',
    connect: 'Bluetooth 5.3 · USB-C',
    warranty: '2 years'
  },
  {
    id: 'aura-buds',
    name: 'Aura Buds Pro',
    cat: 'Audio',
    catSlug: 'audio',
    price: 229,
    rating: 4.8,
    reviews: 168,
    spec: 'Adaptive ANC · 8h + 24h case',
    desc: 'Compact earbuds with adaptive noise cancelling, six microphones and a pocket-sized charging case.',
    long: 'Aura Buds Pro sit lightly in the ear and stay there. Six microphones separate your voice from the room. The case adds 24 hours of charge and fits in a coin pocket.',
    colors: [
      { name: 'Mist', hex: '#c9d2da' },
      { name: 'Graphite', hex: '#3a3d40' }
    ],
    img: 'earbuds.jpg',
    gallery: ['earbuds.jpg', 'detail.jpg', 'editorial.jpg'],
    stock: 'in',
    tags: ['new'],
    battery: '8 hours + 24 hours',
    weight: '5.1 g per bud',
    connect: 'Bluetooth 5.3 · USB-C',
    warranty: '2 years'
  },
  {
    id: 'halo-watch',
    name: 'Halo Watch',
    cat: 'Wearables',
    catSlug: 'wearables',
    price: 389,
    was: 429,
    rating: 4.7,
    reviews: 96,
    spec: 'Titanium case · 7-day battery',
    desc: 'A quiet smartwatch with a titanium case, sapphire glass and a week of battery life.',
    long: 'Halo Watch shows what matters and nothing more. The always-on display stays readable in direct sun. Health sensors track sleep, recovery and heart rate, and the battery lasts seven days.',
    colors: [
      { name: 'Titanium', hex: '#c3c6c9' },
      { name: 'Midnight', hex: '#2b2f33' },
      { name: 'Sand', hex: '#d6cbbd' }
    ],
    img: 'watch.jpg',
    gallery: ['watch.jpg', 'editorial.jpg', 'detail.jpg'],
    stock: 'in',
    tags: [],
    battery: '7 days',
    weight: '38 g',
    connect: 'Bluetooth 5.3 · NFC',
    warranty: '2 years'
  },
  {
    id: 'tempo-home',
    name: 'Tempo Home Speaker',
    cat: 'Smart Home',
    catSlug: 'smart-home',
    price: 299,
    rating: 4.8,
    reviews: 112,
    spec: 'Room-aware sound · Wi-Fi 6',
    desc: 'A room-aware speaker in acoustic fabric. Pair two for stereo, or fill the whole home.',
    long: 'Tempo measures the room and tunes itself in under a minute. The fabric wrap is woven in Denmark. Use one in the kitchen, pair two in the living room, or group several rooms.',
    colors: [
      { name: 'Stone', hex: '#b9b4ac' },
      { name: 'Charcoal', hex: '#2f3235' }
    ],
    img: 'speaker.jpg',
    gallery: ['speaker.jpg', 'editorial.jpg', 'collection.jpg'],
    stock: 'in',
    tags: ['bestseller'],
    battery: 'Mains power',
    weight: '1.9 kg',
    connect: 'Wi-Fi 6 · Bluetooth 5.3 · AirPlay 2',
    warranty: '2 years'
  },
  {
    id: 'pulse-portable',
    name: 'Pulse Portable',
    cat: 'Audio',
    catSlug: 'audio',
    price: 149,
    was: 179,
    rating: 4.6,
    reviews: 240,
    spec: 'IP67 · 18h playtime',
    desc: 'A pocketable portable speaker with a machined aluminium base and IP67 protection.',
    long: 'Pulse travels well. The woven shell shrugs off sand and rain. A single charge plays for 18 hours, and a woven strap clips to any bag.',
    colors: [
      { name: 'Mist', hex: '#c9d2da' },
      { name: 'Graphite', hex: '#3a3d40' },
      { name: 'Olive', hex: '#7c8574' }
    ],
    img: 'portable.jpg',
    gallery: ['portable.jpg', 'collection.jpg', 'detail.jpg'],
    stock: 'out',
    tags: [],
    battery: '18 hours',
    weight: '540 g',
    connect: 'Bluetooth 5.3 · USB-C',
    warranty: '2 years'
  },
  {
    id: 'rise-stand',
    name: 'Rise Charging Stand',
    cat: 'Accessories',
    catSlug: 'accessories',
    price: 89,
    rating: 4.7,
    reviews: 64,
    spec: '15W Qi2 · Machined aluminium',
    desc: 'A two-device charging stand in one piece of machined aluminium, with a fabric cable sleeve.',
    long: 'Rise holds your phone at a comfortable angle for calls, and charges a second device on the base. The aluminium body keeps the stand still on a desk, and the cable routes out of sight.',
    colors: [{ name: 'Silver', hex: '#cfd3d6' }],
    img: 'stand.jpg',
    gallery: ['stand.jpg', 'editorial.jpg'],
    stock: 'in',
    tags: [],
    battery: 'Mains power',
    weight: '320 g',
    connect: 'Qi2 15W · USB-C',
    warranty: '1 year'
  },
  {
    id: 'slate-keyboard',
    name: 'Slate Keyboard',
    cat: 'Accessories',
    catSlug: 'accessories',
    price: 179,
    rating: 4.9,
    reviews: 51,
    spec: 'Low-profile · Hot-swappable',
    desc: 'A low-profile mechanical keyboard with silent switches, a machined frame and three-device pairing.',
    long: 'Slate is quiet enough for an open office. The low-profile switches are hot-swappable, so you can change the feel without a soldering iron. Pair three devices and switch with one key.',
    colors: [
      { name: 'Off-white', hex: '#e6e2da' },
      { name: 'Graphite', hex: '#3a3d40' }
    ],
    img: 'keyboard.jpg',
    gallery: ['keyboard.jpg', 'editorial.jpg'],
    stock: 'low',
    tags: ['new'],
    battery: '60 hours',
    weight: '690 g',
    connect: 'Bluetooth 5.3 · USB-C',
    warranty: '2 years'
  },
  {
    id: 'aura-one-se',
    name: 'Aura One SE',
    cat: 'Audio',
    catSlug: 'audio',
    price: 399,
    was: 449,
    rating: 4.8,
    reviews: 87,
    spec: 'Active ANC · 32h battery',
    desc: 'The Aura One, in a lighter build. Same acoustic tuning, simpler controls.',
    long: 'Aura One SE keeps the drivers and the tuning of the Aura One. Controls move to a single dial and battery life is 32 hours. The frame uses recycled aluminium.',
    colors: [
      { name: 'Graphite', hex: '#3a3d40' },
      { name: 'Sand', hex: '#d9cfc2' }
    ],
    img: 'headphones.jpg',
    gallery: ['headphones.jpg', 'detail.jpg', 'editorial.jpg'],
    stock: 'in',
    tags: [],
    battery: '32 hours',
    weight: '252 g',
    connect: 'Bluetooth 5.3 · USB-C',
    warranty: '2 years'
  }
];

window.NX_PDP_REVIEWS = [
  {
    name: 'Mara Lindqvist',
    initials: 'ML',
    date: '12 Nov 2026',
    rating: 5,
    title: 'The noise cancelling is quiet, not heavy',
    body: 'I wear these on a tram every morning. The world drops away without the pressure I felt with other headphones. Battery still shows 60% after four days of commuting.'
  },
  {
    name: 'Daniel Okafor',
    initials: 'DO',
    date: '3 Nov 2026',
    rating: 5,
    title: 'Built like a piece of furniture',
    body: 'The aluminium yoke and the knit cushions feel considered. Nothing creaks. The case is slim enough for a laptop bag.'
  },
  {
    name: 'Ines Rocha',
    initials: 'IR',
    date: '24 Oct 2026',
    rating: 4,
    title: 'Excellent sound, app needs a small update',
    body: 'Sound is warm and detailed. The equaliser presets are limited, but the default tuning is good enough that I stopped looking.'
  }
];

window.NX_COMPARE = {
  rows: [
    ['Price', '$549.00', '$399.00', '$229.00'],
    ['Noise cancelling', 'Adaptive', 'Active', 'Adaptive'],
    ['Battery', '40 hours', '32 hours', '8 h + 24 h case'],
    ['Weight', '284 g', '252 g', '5.1 g per bud'],
    ['Cushions', 'Memory foam, knit', 'Memory foam', 'Silicone, four sizes'],
    ['Spatial audio', 'Yes', 'Yes', 'Yes'],
    ['Case included', 'Yes, hard shell', 'Yes, soft pouch', 'Yes, charging case']
  ]
};
