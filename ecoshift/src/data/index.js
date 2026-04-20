// ─── Habit Categories ────────────────────────────────────────────────────────

export const CATEGORIES = [
  {
    id: 'food',
    name: 'Food & diet',
    icon: '🥗',
    color: { bg: '#dcf2dc', border: '#87cf87', text: '#185519', badge: '#1e7021' },
    questions: [
      {
        q: 'How often do you eat meat?',
        hint: 'Red meat like beef and lamb has the highest carbon footprint.',
        opts: ['Every day', 'A few times a week', 'Once a week', 'Vegetarian / vegan'],
        co2:  [2500, 1600, 900, 500],
      },
      {
        q: 'How much dairy do you consume?',
        hint: 'Dairy accounts for ~4% of global greenhouse gas emissions.',
        opts: ['Lots daily — milk, cheese, yoghurt', 'Moderate — a few times a week', 'Rarely or plant-based alternatives'],
        co2:  [800, 400, 120],
      },
      {
        q: 'How often do you buy local or seasonal produce?',
        hint: 'Imported out-of-season produce can emit 50× more than local.',
        opts: ['Rarely — mainly supermarket imports', 'Sometimes — I check labels', 'Often — local shops or farmers market'],
        co2:  [400, 200, 80],
      },
      {
        q: 'How much food do you waste per week?',
        hint: 'Food waste causes ~8–10% of global greenhouse gas emissions.',
        opts: ['A lot — I often throw things out', 'Some — a bag or two', 'Very little — I plan meals carefully'],
        co2:  [300, 150, 30],
      },
    ],
    fixes: [
      { title: 'Try 3 meat-free days a week', icon: '🥦', saving: 420, effort: 'low',
        desc: 'Swapping beef for lentils or tofu just 3 days/week saves ~420 kg CO₂/year — the equivalent of not flying London to Paris 3 times.' },
      { title: 'Switch to oat or almond milk', icon: '🌾', saving: 220, effort: 'low',
        desc: 'Dairy milk produces 3× more emissions than plant alternatives. One oat-milk coffee per day saves ~220 kg CO₂/year.' },
      { title: 'Buy seasonal, local vegetables', icon: '🧅', saving: 180, effort: 'medium',
        desc: 'Food flown in from abroad emits up to 50× more CO₂ than local produce. A weekly veg box saves ~180 kg CO₂/year and costs less.' },
      { title: 'Plan meals to cut food waste', icon: '📋', saving: 150, effort: 'low',
        desc: 'The UK wastes 9.5 million tonnes of food every year. Planning just 3 meals ahead each week saves ~150 kg CO₂ and around £60/month.' },
    ],
  },
  {
    id: 'transport',
    name: 'Transport',
    icon: '🚌',
    color: { bg: '#dbeafe', border: '#93c5fd', text: '#1e3a5f', badge: '#1d4ed8' },
    questions: [
      {
        q: 'How do you usually commute to work or school?',
        hint: 'Transport is the UK\'s largest source of greenhouse gas emissions.',
        opts: ['Drive alone by car', 'Car share or family drop-off', 'Bus or coach', 'Train or tram', 'Cycle or walk'],
        co2:  [2400, 1200, 400, 200, 0],
      },
      {
        q: 'How many short-haul flights (under 4 hours) do you take per year?',
        hint: 'A return London–Barcelona flight emits ~340 kg CO₂ per passenger.',
        opts: ['None', '1–2', '3–5', '6 or more'],
        co2:  [0, 600, 1500, 3200],
      },
      {
        q: 'Do you own a car?',
        hint: 'The type of car matters as much as how often you drive it.',
        opts: ['Yes — petrol or diesel', 'Yes — hybrid', 'Yes — fully electric', 'No car'],
        co2:  [2000, 1000, 400, 0],
      },
      {
        q: 'How often do you make long car journeys (100+ miles)?',
        hint: 'Long motorway journeys are more efficient per km but still significant.',
        opts: ['Rarely or never', 'Once a month', 'Once a week or more'],
        co2:  [0, 300, 1200],
      },
    ],
    fixes: [
      { title: 'Cycle or walk one commute day', icon: '🚴', saving: 480, effort: 'low',
        desc: 'Swapping one driving day a week for cycling saves ~480 kg CO₂/year, plus fuel, parking, and gym costs.' },
      { title: 'Take the train instead of flying', icon: '🚆', saving: 1400, effort: 'medium',
        desc: 'Rail emits ~14g CO₂/km vs 255g for planes. Switching one UK domestic flight to train saves ~1,400 kg CO₂.' },
      { title: 'Carpool for regular journeys', icon: '🚗', saving: 600, effort: 'low',
        desc: 'Sharing your car with just one other person halves your per-journey emissions — saving ~600 kg CO₂/year.' },
      { title: 'Go electric on your next car', icon: '⚡', saving: 1200, effort: 'high',
        desc: 'Switching from petrol to EV cuts driving emissions by ~70%. Over a typical car lifetime that is 20+ tonnes of CO₂ saved.' },
    ],
  },
  {
    id: 'home',
    name: 'Home energy',
    icon: '🏠',
    color: { bg: '#fef3c7', border: '#fcd34d', text: '#451a03', badge: '#b45309' },
    questions: [
      {
        q: 'How do you heat your home?',
        hint: 'Heating accounts for around 15% of total UK carbon emissions.',
        opts: ['Gas boiler', 'Oil boiler', 'Electric heating', 'Heat pump', 'District heating'],
        co2:  [2200, 2800, 1800, 600, 400],
      },
      {
        q: 'Do you leave heating on when no one is home?',
        hint: 'Smart thermostats can reduce heating energy use by up to 30%.',
        opts: ['Often — we leave it running all day', 'Sometimes — hard to manage', 'Rarely — we use a timer or smart thermostat'],
        co2:  [400, 200, 50],
      },
      {
        q: 'What is your average shower length?',
        hint: 'Heating water accounts for around 18% of home energy use.',
        opts: ['Over 15 minutes', '10 to 15 minutes', '5 to 10 minutes', 'Under 5 minutes'],
        co2:  [520, 360, 180, 80],
      },
      {
        q: 'Do you turn off power strips or unplug electronics when not in use?',
        hint: 'Standby power can account for up to 10% of a household electricity bill.',
        opts: ['Never — everything stays plugged in', 'Sometimes for a few devices', 'Usually for most devices', 'Always — everything is switched off'],
        co2:  [280, 180, 80, 20],
      },
    ],
    fixes: [
      { title: 'Install a smart thermostat', icon: '🌡', saving: 320, effort: 'low',
        desc: 'Smart thermostats stop heating empty rooms. Average saving: 320 kg CO\u2082 and \u00a3150/year.' },
      { title: 'Shorten showers by 2 minutes', icon: '\ud83d\udebf', saving: 140, effort: 'low',
        desc: 'Cutting your average shower from 10 to 8 minutes saves ~140 kg CO\u2082/year and reduces your water bill.' },
      { title: 'Switch off standby electronics', icon: '\ud83d\udd0c', saving: 100, effort: 'low',
        desc: 'Unplugging TVs, chargers and appliances at the wall when not in use saves ~100 kg CO\u2082 and up to \u00a355/year.' },
      { title: 'Lower your thermostat by 1\u00b0C', icon: '\u2744\ufe0f', saving: 280, effort: 'low',
        desc: 'Dropping from 21\u00b0C to 20\u00b0C saves roughly 280 kg CO\u2082 and 10% on your heating bill every year.' },
    ],
  },
  {
    id: 'shopping',
    name: 'Shopping & waste',
    icon: '🛍',
    color: { bg: '#ede9fe', border: '#c4b5fd', text: '#2e1065', badge: '#6d28d9' },
    questions: [
      {
        q: 'How many new clothing items do you buy per month?',
        hint: 'The fashion industry produces 10% of all global carbon emissions.',
        opts: ['10 or more — I love fast fashion', '4 to 9 items', '1 to 3 items', 'Mostly second-hand'],
        co2:  [1800, 900, 350, 80],
      },
      {
        q: 'How often do you use single-use items like plastic bags or disposable bottles?',
        hint: 'Producing single-use plastics is energy intensive and most end up in landfill or oceans.',
        opts: ['Daily — I rarely think about it', 'A few times a week', 'Occasionally', 'Almost never — I avoid them'],
        co2:  [300, 180, 80, 15],
      },
      {
        q: 'Do you usually carry reusable items when you go out?',
        hint: 'A reusable bag used 50 times has a much lower footprint than 50 single-use bags.',
        opts: ['No — I usually forget', 'Sometimes — depends on the day', 'Usually — I carry a bag at least', 'Always — bag, bottle and cup'],
        co2:  [220, 140, 60, 10],
      },
      {
        q: 'What do you do with items you no longer need?',
        hint: 'Extending the life of clothing by 9 months reduces its carbon footprint by 30%.',
        opts: ['Throw them in the bin', 'Donate to charity', 'Sell or swap them', 'Repair and keep using'],
        co2:  [200, 80, 30, 0],
      },
    ],
    fixes: [
      { title: 'Buy second-hand clothing first', icon: '\ud83d\udc57', saving: 740, effort: 'low',
        desc: 'Buying 5 items second-hand per month instead of new saves ~740 kg CO\u2082/year and typically costs 70% less.' },
      { title: 'Switch to a reusable bottle and bag', icon: '\ud83d\udeb6', saving: 120, effort: 'low',
        desc: 'Carrying a reusable bottle and bag eliminates hundreds of single-use items per year, saving ~120 kg CO\u2082.' },
      { title: 'Start a recycling and composting habit', icon: '\u267b\ufe0f', saving: 160, effort: 'low',
        desc: 'Properly sorting recycling and composting food scraps diverts waste from landfill, saving ~160 kg CO\u2082/year.' },
      { title: 'Repair before replacing gadgets', icon: '\ud83d\udd27', saving: 350, effort: 'medium',
        desc: 'Manufacturing a new smartphone emits ~70 kg CO\u2082. Getting it repaired costs less and saves ~350 kg/year.' },
    ],
  }
]

// ─── Food Miles Data ──────────────────────────────────────────────────────────

export const FOOD_DATA = {
  'spaghetti bolognese': [
    { name: 'Spaghetti',   flag: '🇮🇹', origin: 'Italy',     km: 1800,  co2: 0.18, lat: 41.87, lng: 12.56, swap: 'Local durum wheat pasta' },
    { name: 'Beef mince',  flag: '🇦🇷', origin: 'Argentina', km: 11000, co2: 2.80, lat: -38.41, lng: -63.61, swap: 'Lentils or local lamb mince' },
    { name: 'Tomatoes',    flag: '🇪🇸', origin: 'Spain',     km: 1500,  co2: 0.30, lat: 40.46, lng: -3.74, swap: 'Seasonal UK tomatoes (summer)' },
    { name: 'Olive oil',   flag: '🇬🇷', origin: 'Greece',    km: 2800,  co2: 0.25, lat: 39.07, lng: 21.82, swap: 'Local cold-pressed rapeseed oil' },
    { name: 'Parmesan',    flag: '🇮🇹', origin: 'Italy',     km: 1800,  co2: 0.45, lat: 41.87, lng: 12.56, swap: 'Local mature cheddar' },
    { name: 'Garlic',      flag: '🇨🇳', origin: 'China',     km: 9500,  co2: 0.12, lat: 35.86, lng: 104.19, swap: 'British garlic (July–Sept)' },
  ],
  'avocado toast': [
    { name: 'Avocado',     flag: '🇲🇽', origin: 'Mexico',       km: 9500,  co2: 0.85, lat: 23.63, lng: -102.55, swap: 'Seasonal houmous or edamame' },
    { name: 'Sourdough',   flag: '🇬🇧', origin: 'Local bakery',  km: 50,   co2: 0.08, lat: 51.50, lng: -0.12, swap: null },
    { name: 'Lemon',       flag: '🇿🇦', origin: 'South Africa',  km: 9700,  co2: 0.06, lat: -30.55, lng: 22.93, swap: 'Local apple cider vinegar' },
    { name: 'Olive oil',   flag: '🇮🇹', origin: 'Italy',         km: 1800,  co2: 0.15, lat: 41.87, lng: 12.56, swap: 'Local rapeseed oil' },
    { name: 'Chilli flakes',flag:'🇮🇳', origin: 'India',         km: 7500,  co2: 0.04, lat: 20.59, lng: 78.96, swap: null },
  ],
  'salmon pasta': [
    { name: 'Salmon',      flag: '🇳🇴', origin: 'Norway',    km: 1800,  co2: 0.55, lat: 60.47, lng: 8.46, swap: 'Local mackerel or herring' },
    { name: 'Pasta',       flag: '🇮🇹', origin: 'Italy',     km: 1800,  co2: 0.18, lat: 41.87, lng: 12.56, swap: null },
    { name: 'Cream',       flag: '🇬🇧', origin: 'Local',     km: 80,   co2: 0.22, lat: 51.50, lng: -0.12, swap: 'Oat cream alternative' },
    { name: 'Lemon',       flag: '🇪🇸', origin: 'Spain',     km: 1500,  co2: 0.05, lat: 40.46, lng: -3.74, swap: null },
    { name: 'Capers',      flag: '🇲🇦', origin: 'Morocco',   km: 2300,  co2: 0.08, lat: 31.79, lng: -7.09, swap: null },
  ],
  'chicken curry': [
    { name: 'Chicken',     flag: '🇬🇧', origin: 'Local',     km: 120,  co2: 0.45, lat: 51.50, lng: -0.12, swap: 'Chickpeas (same texture, less CO₂)' },
    { name: 'Coconut milk',flag: '🇵🇭', origin: 'Philippines',km: 10500,co2: 0.32, lat: 12.87, lng: 121.77, swap: 'Local oat cream' },
    { name: 'Basmati rice',flag: '🇵🇰', origin: 'Pakistan',  km: 6500,  co2: 0.58, lat: 30.37, lng: 69.34, swap: 'Local pearl barley or quinoa' },
    { name: 'Spice blend', flag: '🇮🇳', origin: 'India',     km: 7500,  co2: 0.08, lat: 20.59, lng: 78.96, swap: null },
    { name: 'Tomatoes',    flag: '🇪🇸', origin: 'Spain',     km: 1500,  co2: 0.30, lat: 40.46, lng: -3.74, swap: 'UK tinned tomatoes' },
  ],
  'default': [
    { name: 'Main protein',flag: '🌍', origin: 'Various',      km: 6000,  co2: 1.40, lat: 15.0,  lng: 20.0, swap: 'Local seasonal protein' },
    { name: 'Vegetables',  flag: '🌍', origin: 'Various',      km: 3000,  co2: 0.40, lat: 25.0,  lng: 100.0, swap: 'Seasonal local veg' },
    { name: 'Grain/starch',flag: '🇪🇺', origin: 'Europe',     km: 1500,  co2: 0.20, lat: 50.8,  lng: 10.4, swap: null },
    { name: 'Oil/sauce',   flag: '🌍', origin: 'Mediterranean',km: 2500,  co2: 0.30, lat: 35.0,  lng: 15.0, swap: 'Local cold-pressed oil' },
    { name: 'Seasoning',   flag: '🌏', origin: 'Asia',         km: 8000,  co2: 0.10, lat: 25.0,  lng: 100.0, swap: null },
  ],
}

// ─── Voucher Rewards ──────────────────────────────────────────────────────────

export const VOUCHERS = [
  { id: 'v1', name: 'Planet Organic',    icon: '🌿', desc: '10% off your next in-store purchase',       pts: 200,  color: '#dcf2dc', border: '#87cf87' },
  { id: 'v2', name: 'Whole Foods Market',icon: '🥦', desc: '£5 voucher on any order over £30',          pts: 350,  color: '#dcfce7', border: '#86efac' },
  { id: 'v3', name: 'Riverford Organic', icon: '🥕', desc: 'Free delivery on your next veg box',        pts: 500,  color: '#fef3c7', border: '#fcd34d' },
  { id: 'v4', name: 'Abel & Cole',       icon: '🍎', desc: '£10 off your first organic box order',      pts: 750,  color: '#dbeafe', border: '#93c5fd' },
  { id: 'v5', name: 'Natoora',           icon: '🌱', desc: '15% off any seasonal produce box',          pts: 1000, color: '#ede9fe', border: '#c4b5fd' },
]

// ─── Badges ───────────────────────────────────────────────────────────────────

export const BADGES = [
  { id: 'b1', icon: '🌱', label: 'First step',    desc: 'Complete your first category',         check: s => s.completedCats.size >= 1 },
  { id: 'b2', icon: '🏆', label: 'Full audit',    desc: 'Complete all 4 habit categories',      check: s => s.completedCats.size >= 4 },
  { id: 'b3', icon: '⚡', label: 'Quick wins',    desc: 'Commit to 2 or more changes',          check: s => s.committed.length >= 2 },
  { id: 'b4', icon: '🌍', label: '500 kg saved',  desc: 'Commit to saving 500 kg CO₂/yr',       check: s => s.savedKg >= 500 },
  { id: 'b5', icon: '🔥', label: '7-day streak',  desc: 'Check in 7 days in a row',             check: s => s.streak.filter(Boolean).length >= 7 },
  { id: 'b6', icon: '🥇', label: 'Below average', desc: 'Footprint below UK average (10t CO₂)', check: s => s.totalKg > 0 && s.totalKg < 10000 },
]

// ─── Constants ────────────────────────────────────────────────────────────────

export const UK_AVERAGE_KG = 10000
export const TREE_KG_PER_YEAR = 21     // kg CO₂ absorbed by one tree per year
