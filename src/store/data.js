// ROUTE — touring intelligence data layer.
// All numbers are simulated. No live platform APIs are called; connecting a
// platform seeds a plausible audience profile so the engine has data to reason about.

export const PLATFORMS = [
  { id: 'spotify', name: 'Spotify', metric: 'Monthly Listeners', color: '#1DB954' },
  { id: 'instagram', name: 'Instagram', metric: 'Followers', color: '#E1306C' },
  { id: 'tiktok', name: 'TikTok', metric: 'Followers', color: '#69C9D0' },
  { id: 'youtube', name: 'YouTube', metric: 'Subscribers', color: '#FF0000' },
]

export const GENRES = ['Indie', 'Alternative', 'Pop', 'Rock', 'Electronic', 'Hip-Hop', 'Folk']

// Base markets the engine knows about. listenerShare drives the demand model.
// lat/lng power the Route Map + distance optimiser.
export const CITIES = [
  { id: 'akl', city: 'Auckland', country: 'New Zealand', pop: 1650000, listenerShare: 0.34, engagement: 0.91, lat: -36.85, lng: 174.76 },
  { id: 'wlg', city: 'Wellington', country: 'New Zealand', pop: 420000, listenerShare: 0.21, engagement: 0.95, lat: -41.29, lng: 174.78 },
  { id: 'chc', city: 'Christchurch', country: 'New Zealand', pop: 390000, listenerShare: 0.18, engagement: 0.84, lat: -43.53, lng: 172.64 },
  { id: 'ham', city: 'Hamilton', country: 'New Zealand', pop: 185000, listenerShare: 0.11, engagement: 0.79, lat: -37.79, lng: 175.28 },
  { id: 'dud', city: 'Dunedin', country: 'New Zealand', pop: 130000, listenerShare: 0.09, engagement: 0.88, lat: -45.87, lng: 170.50 },
  { id: 'tga', city: 'Tauranga', country: 'New Zealand', pop: 155000, listenerShare: 0.07, engagement: 0.72, lat: -37.69, lng: 176.17 },
]

export const CITY_BY_ID = Object.fromEntries(CITIES.map((c) => [c.id, c]))

// Venue database keyed by city id.
export const VENUES = {
  akl: [
    { id: 'tuning-fork', name: 'The Tuning Fork', cap: 400, rating: 4.7, hire: 2500, genres: ['Indie', 'Alternative', 'Rock'], manager: 'Sarah Mills', email: 'bookings@tuningfork.co.nz', phone: '+64 9 358 1250' },
    { id: 'powerstation', name: 'Powerstation', cap: 850, rating: 4.6, hire: 4200, genres: ['Rock', 'Alternative', 'Electronic'], manager: 'James Reed', email: 'live@powerstation.net.nz', phone: '+64 9 377 3488' },
    { id: 'whammy', name: 'Whammy Bar', cap: 250, rating: 4.4, hire: 1400, genres: ['Indie', 'Alternative', 'Electronic'], manager: 'Tom Anderson', email: 'whammy@stbevan.co.nz', phone: '+64 9 555 0112' },
    { id: 'kings-arms', name: 'Galatos', cap: 600, rating: 4.5, hire: 3100, genres: ['Indie', 'Pop', 'Rock'], manager: 'Lena Park', email: 'shows@galatos.co.nz', phone: '+64 9 303 1928' },
    { id: 'town-hall', name: 'Auckland Town Hall', cap: 1500, rating: 4.8, hire: 7800, genres: ['Pop', 'Folk', 'Rock'], manager: 'David Cohen', email: 'events@aucklandlive.co.nz', phone: '+64 9 309 2677' },
  ],
  wlg: [
    { id: 'san-fran', name: 'San Fran', cap: 350, rating: 4.6, hire: 1900, genres: ['Indie', 'Alternative', 'Electronic'], manager: 'Mia Toko', email: 'book@sanfran.co.nz', phone: '+64 4 801 6797' },
    { id: 'meow', name: 'Meow', cap: 180, rating: 4.5, hire: 1100, genres: ['Folk', 'Indie', 'Hip-Hop'], manager: 'Reuben Cox', email: 'gigs@welovemeow.co.nz', phone: '+64 4 385 8883' },
    { id: 'opera-house', name: 'Opera House', cap: 1300, rating: 4.7, hire: 6400, genres: ['Pop', 'Folk', 'Rock'], manager: 'Helen Pratt', email: 'venues@wellington.govt.nz', phone: '+64 4 801 4231' },
    { id: 'valhalla', name: 'Valhalla', cap: 220, rating: 4.2, hire: 1200, genres: ['Rock', 'Alternative'], manager: 'Nate Olsen', email: 'valhalla@gmail.com', phone: '+64 4 555 7781' },
    { id: 'hunter-lounge', name: 'Hunter Lounge', cap: 500, rating: 4.3, hire: 2600, genres: ['Indie', 'Pop', 'Electronic'], manager: 'Priya Nair', email: 'events@vuwsa.org.nz', phone: '+64 4 463 6985' },
  ],
  chc: [
    { id: 'darkroom', name: 'Darkroom', cap: 200, rating: 4.4, hire: 1150, genres: ['Indie', 'Alternative', 'Electronic'], manager: 'Cory Blake', email: 'bookings@darkroom.bar', phone: '+64 3 365 7212' },
    { id: 'blue-smoke', name: 'Blue Smoke', cap: 450, rating: 4.5, hire: 2400, genres: ['Folk', 'Indie', 'Pop'], manager: 'Anita Rua', email: 'shows@bluesmoke.co.nz', phone: '+64 3 943 5300' },
    { id: 'foundry', name: 'The Foundry', cap: 550, rating: 4.3, hire: 2700, genres: ['Rock', 'Alternative', 'Hip-Hop'], manager: 'Marcus Hale', email: 'foundry@ucsa.org.nz', phone: '+64 3 364 2999' },
    { id: 'town-hall-chc', name: 'Christchurch Town Hall', cap: 1400, rating: 4.7, hire: 6900, genres: ['Pop', 'Folk', 'Rock'], manager: 'Gail Winters', email: 'bookings@vbase.co.nz', phone: '+64 3 941 7777' },
    { id: 'flux', name: 'Flux', cap: 300, rating: 4.1, hire: 1500, genres: ['Electronic', 'Hip-Hop', 'Alternative'], manager: 'Eli Frost', email: 'flux@nightlife.nz', phone: '+64 3 555 4420' },
  ],
  ham: [
    { id: 'nivara', name: 'Nivara Lounge', cap: 250, rating: 4.4, hire: 1300, genres: ['Indie', 'Alternative', 'Folk'], manager: 'Hone Walker', email: 'gigs@nivara.co.nz', phone: '+64 7 834 9911' },
    { id: 'altitude', name: 'Altitude', cap: 400, rating: 4.0, hire: 1900, genres: ['Rock', 'Electronic', 'Hip-Hop'], manager: 'Steph Lowe', email: 'book@altitudebar.nz', phone: '+64 7 555 0090' },
    { id: 'meteor', name: 'The Meteor', cap: 320, rating: 4.5, hire: 1700, genres: ['Folk', 'Indie', 'Pop'], manager: 'Raewyn Tau', email: 'venue@themeteor.co.nz', phone: '+64 7 838 6919' },
    { id: 'clarence', name: 'Clarence St Theatre', cap: 380, rating: 4.3, hire: 1850, genres: ['Pop', 'Folk', 'Rock'], manager: 'Brent Hill', email: 'shows@clarencest.co.nz', phone: '+64 7 838 6000' },
  ],
  dud: [
    { id: 'dive', name: 'Dive', cap: 150, rating: 4.3, hire: 900, genres: ['Indie', 'Alternative', 'Folk'], manager: 'Kat Morrow', email: 'dive@dunedin.nz', phone: '+64 3 555 2210' },
    { id: 'errick', name: 'Errick’s', cap: 200, rating: 4.5, hire: 1100, genres: ['Indie', 'Electronic', 'Hip-Hop'], manager: 'Sam Pryor', email: 'gigs@erricks.co.nz', phone: '+64 3 477 6677' },
    { id: 'union-hall', name: 'Union Hall', cap: 600, rating: 4.4, hire: 2900, genres: ['Rock', 'Pop', 'Alternative'], manager: 'Tania Bell', email: 'events@ousa.org.nz', phone: '+64 3 479 5332' },
    { id: 'regent', name: 'Regent Theatre', cap: 1100, rating: 4.6, hire: 5200, genres: ['Pop', 'Folk', 'Rock'], manager: 'Glenn Ashby', email: 'book@regenttheatre.co.nz', phone: '+64 3 477 8597' },
  ],
  tga: [
    { id: 'totara-st', name: 'Totara Street', cap: 450, rating: 4.5, hire: 2200, genres: ['Indie', 'Rock', 'Electronic'], manager: 'Dwayne Kerr', email: 'book@totarastreet.co.nz', phone: '+64 7 555 1188' },
    { id: 'jam-factory', name: 'The Jam Factory', cap: 280, rating: 4.2, hire: 1400, genres: ['Folk', 'Indie', 'Pop'], manager: 'Lucy Vance', email: 'events@thejamfactory.co.nz', phone: '+64 7 578 9991' },
    { id: 'baycourt', name: 'Baycourt', cap: 550, rating: 4.4, hire: 2600, genres: ['Pop', 'Folk', 'Rock'], manager: 'Owen Pratt', email: 'baycourt@tauranga.govt.nz', phone: '+64 7 577 7188' },
  ],
}

export const CAPACITY_BANDS = [
  { id: 'b1', label: '100–250', min: 100, max: 250 },
  { id: 'b2', label: '250–500', min: 250, max: 500 },
  { id: 'b3', label: '500–1000', min: 500, max: 1000 },
  { id: 'b4', label: '1000+', min: 1000, max: 5000 },
]

const round = (n, step = 1) => Math.round(n / step) * step

// ---- Audience profile generated from connected platforms ----
export function buildAudience({ monthlyListeners, engagement, genre }) {
  const cities = CITIES.map((c) => {
    const cityListeners = Math.round(monthlyListeners * c.listenerShare * (0.85 + Math.random() * 0.3))
    const eng = Math.min(0.99, c.engagement * (0.9 + engagement * 0.2))
    // Demand score blends reach (city listeners vs best city) and engagement.
    const reachScore = Math.min(1, cityListeners / (monthlyListeners * 0.34))
    const demandScore = Math.round((reachScore * 0.7 + eng * 0.3) * 100)
    return {
      id: c.id,
      city: c.city,
      country: c.country,
      listeners: cityListeners,
      engagement: Math.round(eng * 100),
      demandScore,
    }
  }).sort((a, b) => b.demandScore - a.demandScore)
  return cities
}

// ---- Forecast for a city given a target capacity ----
export function forecastCity(cityAudience, capacity, ticketPrice = 45) {
  // Conversion: share of local listeners who buy a ticket, scaled by demand.
  const conversion = 0.018 + (cityAudience.demandScore / 100) * 0.05
  const potentialTickets = Math.round(cityAudience.listeners * conversion)
  const expectedTickets = Math.min(potentialTickets, capacity)
  const capacityFilled = Math.round((expectedTickets / capacity) * 100)
  const revenue = expectedTickets * ticketPrice
  // Cost model: production + staffing scales with capacity.
  const productionCost = round(capacity * 9 + 1800, 50)
  const profit = revenue - productionCost
  const confidence = Math.min(96, Math.round(60 + cityAudience.demandScore * 0.3 + (capacityFilled > 60 ? 8 : 0)))
  return { potentialTickets, expectedTickets, capacityFilled, ticketPrice, revenue, productionCost, profit, confidence }
}

// ---- Recommend the ideal capacity for a city (drives the capacity engine) ----
export function recommendCapacity(cityAudience, ticketPrice = 45) {
  const conversion = 0.018 + (cityAudience.demandScore / 100) * 0.05
  const expectedAttendance = Math.round(cityAudience.listeners * conversion)
  // Aim for ~80% fill — best atmosphere + profitability.
  const recommendedCapacity = round(expectedAttendance / 0.8, 50)
  const band = CAPACITY_BANDS.find((b) => recommendedCapacity >= b.min && recommendedCapacity <= b.max) || CAPACITY_BANDS[0]
  const fill = Math.round((expectedAttendance / recommendedCapacity) * 100)
  const risk = fill >= 75 ? 'Low' : fill >= 55 ? 'Medium' : 'High'
  const profitability = fill >= 75 ? 'High' : fill >= 55 ? 'Medium' : 'Low'
  return { expectedAttendance, recommendedCapacity, band, fill, risk, profitability }
}

// ---- Score & rank venues in a city for a chosen capacity band ----
export function matchVenues(cityId, cityAudience, band, genre, ticketPrice = 45) {
  const venues = VENUES[cityId] || []
  return venues
    .map((v) => {
      // Capacity fit: how close venue cap is to the chosen band's centre.
      const target = (band.min + band.max) / 2
      const capFit = Math.max(0, 1 - Math.abs(v.cap - target) / target)
      const genreFit = v.genres.includes(genre) ? 1 : 0.55
      const ratingFit = v.rating / 5
      const f = forecastCity(cityAudience, v.cap, ticketPrice)
      const demandFit = cityAudience.demandScore / 100
      const profitFit = Math.max(0, Math.min(1, f.profit / (v.cap * 30)))
      const score = Math.round(
        (capFit * 0.3 + genreFit * 0.22 + ratingFit * 0.15 + profitFit * 0.18 + demandFit * 0.15) * 100,
      )
      const available = makeAvailableDates(v.id)
      const reasons = []
      if (capFit > 0.8) reasons.push('Capacity fits your draw')
      if (genreFit === 1) reasons.push(`Strong ${genre} room`)
      if (v.rating >= 4.5) reasons.push('Highly rated venue')
      if (profitFit > 0.6) reasons.push('High profit potential')
      if (f.capacityFilled >= 70) reasons.push('Likely to sell well')
      return { ...v, matchScore: Math.min(99, score), forecast: f, available, reasons, withinBand: v.cap >= band.min && v.cap <= band.max }
    })
    .sort((a, b) => b.matchScore - a.matchScore)
}

function makeAvailableDates(seed) {
  // Deterministic-ish set of future dates per venue.
  let h = 0
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) % 97
  const base = new Date(2026, 10, 1) // Nov 2026
  return [3, 9, 13, 18, 24].map((d, i) => {
    const day = ((h + d * (i + 2)) % 26) + 2
    const dt = new Date(base.getFullYear(), base.getMonth(), day)
    return dt.toISOString().slice(0, 10)
  })
}

// ---- Default content seeded into a new show file ----
export function defaultSchedule() {
  return [
    { id: 'load-in', label: 'Load In', time: '15:00' },
    { id: 'soundcheck', label: 'Soundcheck', time: '17:00' },
    { id: 'doors', label: 'Doors', time: '19:30' },
    { id: 'support', label: 'Support', time: '20:00' },
    { id: 'headline', label: 'Headline Set', time: '21:15' },
    { id: 'curfew', label: 'Curfew', time: '23:00' },
    { id: 'load-out', label: 'Load Out', time: '23:30' },
  ]
}

export function defaultTasks() {
  return [
    { id: 't1', label: 'Contact venue', done: false },
    { id: 't2', label: 'Send tech rider', done: false },
    { id: 't3', label: 'Book accommodation', done: false },
    { id: 't4', label: 'Confirm guest list', done: false },
    { id: 't5', label: 'Announce show', done: false },
  ]
}

export function defaultMarketing(dateISO) {
  const show = new Date(dateISO)
  const plan = [
    { days: 60, label: 'Announce Tour' },
    { days: 45, label: 'Launch Tickets' },
    { days: 30, label: 'Content Campaign' },
    { days: 14, label: 'Paid Ads' },
    { days: 7, label: 'Final Push' },
    { days: 1, label: 'Last Call' },
    { days: 0, label: 'Show Day Reminder' },
  ]
  return plan.map((p, i) => {
    const d = new Date(show)
    d.setDate(d.getDate() - p.days)
    return { id: `m${i}`, when: `${p.days} Days Out`, label: p.label, date: d.toISOString().slice(0, 10), done: false }
  })
}

// Recommended hire vehicles for a tour, scaled by crew + number of shows.
export function recommendVehicles(crewSize, shows) {
  const distance = Math.max(1, shows.length) * 320 // rough km between stops
  const base = [
    { type: 'Splitter Van', seats: 6, cargo: 'Medium', rating: 4.6, perDay: 180, company: 'BandWagon Rentals', best: 'Small touring party' },
    { type: '12-Seat Minibus + Trailer', seats: 12, cargo: 'Large', rating: 4.7, perDay: 295, company: 'RoadCrew Hire', best: 'Band + crew + backline' },
    { type: 'Sprinter (LWB)', seats: 9, cargo: 'Large', rating: 4.8, perDay: 240, company: 'Apex Vehicle Co', best: 'Comfort + gear balance' },
    { type: 'Box Truck + Crew Car', seats: 4, cargo: 'X-Large', rating: 4.4, perDay: 320, company: 'Haulage NZ', best: 'Heavy production loads' },
  ]
  return base
    .map((v) => {
      const days = Math.max(3, shows.length + 2)
      const fitsCrew = v.seats >= crewSize
      const cost = v.perDay * days
      const score = Math.round(
        (Math.min(1, v.seats / Math.max(1, crewSize)) * 0.4 + (v.rating / 5) * 0.3 + (fitsCrew ? 0.3 : 0)) * 100,
      )
      return { ...v, days, cost, fitsCrew, matchScore: Math.min(99, score), distance }
    })
    .sort((a, b) => b.matchScore - a.matchScore)
}

export const CREW_ROLES = ['Tour Manager', 'Sound Engineer', 'Lighting', 'Merch Manager', 'Driver']

// ---- Route geography: distances, drive time, and leg building ----

// Great-circle distance (km) between two {lat,lng}.
export function haversineKm(a, b) {
  const R = 6371
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s))
}

// Road distance ≈ great-circle × winding factor (NZ roads aren't straight).
export function roadKm(a, b) {
  return Math.round(haversineKm(a, b) * 1.35)
}

// Rough drive time at ~85 km/h average incl. stops.
export function driveTime(km) {
  const hrs = km / 85
  const h = Math.floor(hrs)
  const m = Math.round((hrs - h) * 60)
  return { hours: hrs, label: h > 0 ? `${h}h ${m}m` : `${m}m` }
}

// Build leg-by-leg route from an ordered list of shows (each must resolve to a city).
export function buildLegs(orderedCities) {
  const legs = []
  for (let i = 0; i < orderedCities.length - 1; i++) {
    const from = orderedCities[i]
    const to = orderedCities[i + 1]
    const km = roadKm(from, to)
    legs.push({ from, to, km, drive: driveTime(km) })
  }
  const totalKm = legs.reduce((s, l) => s + l.km, 0)
  const totalHours = legs.reduce((s, l) => s + l.drive.hours, 0)
  return { legs, totalKm, totalHours }
}

// Nearest-neighbour route optimiser: keep the first city fixed, then always
// hop to the closest unvisited city. Returns the reordered city list.
export function optimiseRoute(cities) {
  if (cities.length <= 2) return [...cities]
  const remaining = [...cities]
  const route = [remaining.shift()]
  while (remaining.length) {
    const last = route[route.length - 1]
    let bestI = 0
    let bestKm = Infinity
    remaining.forEach((c, i) => {
      const km = roadKm(last, c)
      if (km < bestKm) {
        bestKm = km
        bestI = i
      }
    })
    route.push(remaining.splice(bestI, 1)[0])
  }
  return route
}

// ---- Air travel: airports + currencies (manual flight logging, no live APIs) ----

// One primary airport per known market, plus a couple of common tour hubs.
export const AIRPORTS = [
  { code: 'AKL', name: 'Auckland', cityId: 'akl', city: 'Auckland', country: 'New Zealand' },
  { code: 'WLG', name: 'Wellington', cityId: 'wlg', city: 'Wellington', country: 'New Zealand' },
  { code: 'CHC', name: 'Christchurch', cityId: 'chc', city: 'Christchurch', country: 'New Zealand' },
  { code: 'HLZ', name: 'Hamilton', cityId: 'ham', city: 'Hamilton', country: 'New Zealand' },
  { code: 'DUD', name: 'Dunedin', cityId: 'dud', city: 'Dunedin', country: 'New Zealand' },
  { code: 'TRG', name: 'Tauranga', cityId: 'tga', city: 'Tauranga', country: 'New Zealand' },
  { code: 'ZQN', name: 'Queenstown', cityId: null, city: 'Queenstown', country: 'New Zealand' },
  { code: 'SYD', name: 'Sydney', cityId: null, city: 'Sydney', country: 'Australia' },
  { code: 'MEL', name: 'Melbourne', cityId: null, city: 'Melbourne', country: 'Australia' },
  { code: 'BNE', name: 'Brisbane', cityId: null, city: 'Brisbane', country: 'Australia' },
  { code: 'LAX', name: 'Los Angeles', cityId: null, city: 'Los Angeles', country: 'United States' },
  { code: 'LHR', name: 'London Heathrow', cityId: null, city: 'London', country: 'United Kingdom' },
]

export const AIRPORT_BY_CODE = Object.fromEntries(AIRPORTS.map((a) => [a.code, a]))

export const CURRENCIES = ['NZD', 'AUD', 'USD', 'GBP', 'EUR']

export const CURRENCY_SYMBOL = { NZD: '$', AUD: '$', USD: '$', GBP: '£', EUR: '€' }

// Common touring airlines for the manual flight picker (free-text also allowed).
export const AIRLINES = ['Air New Zealand', 'Jetstar', 'Qantas', 'Virgin Australia', 'Emirates', 'Singapore Airlines', 'Other']

// ---- Ground transport: simulated van-hire marketplace ----
// A catalogue of plausible touring vehicles across suppliers. recommendVans()
// scores these for a given trip. No live rental APIs — fully simulated.
export const VAN_FLEET = [
  {
    id: 'transit-custom', name: 'Ford Transit Custom', class: 'Splitter Van',
    supplier: 'BandWagon Rentals', supplierRating: 4.6, reviews: 412,
    seats: 6, luggageBags: 8, cargo: 'Medium', cargoM3: 4.4, transmission: 'Manual', fuelType: 'Diesel',
    consumption: 8.2, perDay: 119, deposit: 750, excess: 1800,
    standardInsuranceIncluded: true, additionalInsurancePerDay: 22, reducedExcess: 350,
    allowsUnder25: true, under25SurchargePerDay: 18, additionalDriverPerDay: 9,
    oneWayAvailable: true, oneWayFee: 180, airportPickup: true, airportPickupFee: 0,
    mileage: 'Unlimited', fuelPolicy: 'Full to full', cancellation: 'Free up to 48h', equipmentFriendly: true, reliability: 0.9,
    minDriverAge: 21, licence: 'Full licence, held 1+ year',
  },
  {
    id: 'sprinter-lwb', name: 'Mercedes Sprinter LWB', class: 'Sprinter',
    supplier: 'Apex Vehicle Co', supplierRating: 4.8, reviews: 689,
    seats: 9, luggageBags: 14, cargo: 'Large', cargoM3: 9.5, transmission: 'Automatic', fuelType: 'Diesel',
    consumption: 9.4, perDay: 189, deposit: 1200, excess: 2500,
    standardInsuranceIncluded: true, additionalInsurancePerDay: 28, reducedExcess: 400,
    allowsUnder25: true, under25SurchargePerDay: 25, additionalDriverPerDay: 12,
    oneWayAvailable: true, oneWayFee: 240, airportPickup: true, airportPickupFee: 0,
    mileage: 'Unlimited', fuelPolicy: 'Full to full', cancellation: 'Free up to 72h', equipmentFriendly: true, reliability: 0.95,
    minDriverAge: 21, licence: 'Full licence, held 2+ years',
  },
  {
    id: 'minibus-trailer', name: '12-Seat Minibus + Trailer', class: 'Minibus',
    supplier: 'RoadCrew Hire', supplierRating: 4.7, reviews: 533,
    seats: 12, luggageBags: 18, cargo: 'X-Large', cargoM3: 12, transmission: 'Manual', fuelType: 'Diesel',
    consumption: 11.2, perDay: 255, deposit: 1500, excess: 3000,
    standardInsuranceIncluded: true, additionalInsurancePerDay: 34, reducedExcess: 500,
    allowsUnder25: false, under25SurchargePerDay: 0, additionalDriverPerDay: 14,
    oneWayAvailable: true, oneWayFee: 320, airportPickup: true, airportPickupFee: 45,
    mileage: '250 km/day', fuelPolicy: 'Full to full', cancellation: 'Free up to 7 days', equipmentFriendly: true, reliability: 0.88,
    minDriverAge: 25, licence: 'Full licence, held 2+ years',
  },
  {
    id: 'vito-tourer', name: 'Mercedes Vito Tourer', class: 'People Mover',
    supplier: 'CityVan NZ', supplierRating: 4.3, reviews: 271,
    seats: 8, luggageBags: 6, cargo: 'Small', cargoM3: 2.8, transmission: 'Automatic', fuelType: 'Diesel',
    consumption: 7.8, perDay: 139, deposit: 900, excess: 2200,
    standardInsuranceIncluded: true, additionalInsurancePerDay: 24, reducedExcess: 380,
    allowsUnder25: true, under25SurchargePerDay: 20, additionalDriverPerDay: 10,
    oneWayAvailable: false, oneWayFee: 0, airportPickup: true, airportPickupFee: 0,
    mileage: 'Unlimited', fuelPolicy: 'Full to full', cancellation: 'Free up to 48h', equipmentFriendly: false, reliability: 0.86,
    minDriverAge: 21, licence: 'Full licence, held 1+ year',
  },
  {
    id: 'hiace-commuter', name: 'Toyota Hiace Commuter', class: 'Minibus',
    supplier: 'Kiwi Auto Rentals', supplierRating: 4.5, reviews: 904,
    seats: 10, luggageBags: 10, cargo: 'Medium', cargoM3: 5.2, transmission: 'Automatic', fuelType: 'Petrol',
    consumption: 10.5, perDay: 149, deposit: 800, excess: 2000,
    standardInsuranceIncluded: true, additionalInsurancePerDay: 21, reducedExcess: 300,
    allowsUnder25: true, under25SurchargePerDay: 15, additionalDriverPerDay: 8,
    oneWayAvailable: true, oneWayFee: 150, airportPickup: true, airportPickupFee: 0,
    mileage: 'Unlimited', fuelPolicy: 'Full to full', cancellation: 'Free up to 48h', equipmentFriendly: true, reliability: 0.91,
    minDriverAge: 21, licence: 'Full or overseas licence',
  },
  {
    id: 'box-truck', name: 'Iveco Box Truck (Luton)', class: 'Box Truck',
    supplier: 'Haulage NZ', supplierRating: 4.4, reviews: 188,
    seats: 3, luggageBags: 30, cargo: 'XX-Large', cargoM3: 19, transmission: 'Manual', fuelType: 'Diesel',
    consumption: 14.5, perDay: 199, deposit: 1400, excess: 3500,
    standardInsuranceIncluded: true, additionalInsurancePerDay: 30, reducedExcess: 600,
    allowsUnder25: false, under25SurchargePerDay: 0, additionalDriverPerDay: 16,
    oneWayAvailable: true, oneWayFee: 280, airportPickup: false, airportPickupFee: 0,
    mileage: 'Unlimited', fuelPolicy: 'Full to full', cancellation: 'Free up to 7 days', equipmentFriendly: true, reliability: 0.83,
    minDriverAge: 25, licence: 'Full licence, held 2+ years (Class 1)',
  },
]

// Per-destination local transport logistics — the on-the-ground picture once
// you've landed or parked the van. Simulated, NZ-flavoured.
export const LOCAL_TRANSPORT = {
  akl: { airportTransfer: 'SkyDrive bus to CBD ~$18 · taxi ~$70 (35 min)', rideshare: 'Uber, Ola, Zoomy — wide coverage', taxi: 'Auckland Co-op Taxis +64 9 300 3000', parking: 'Tournament & Wilson parks near most venues; load-in zones on K Rd', publicTransport: 'AT HOP card · trains + buses citywide', tip: 'Traffic peaks 7–9am & 4–6pm — pad drive times to load-in.' },
  wlg: { airportTransfer: 'Airport Flyer bus to CBD ~$12 · taxi ~$35 (20 min)', rideshare: 'Uber, Ola — good coverage', taxi: 'Wellington Combined Taxis +64 4 384 4444', parking: 'Compact CBD — most venues walkable; Clifton/Wilson car parks', publicTransport: 'Snapper card · buses + Metlink trains', tip: 'Windy + hilly — small van easier than a trailer in the central city.' },
  chc: { airportTransfer: 'Purple Line bus to CBD ~$10 · taxi ~$45 (20 min)', rideshare: 'Uber, Zoomy — reliable', taxi: 'Gold Band Taxis +64 3 379 5795', parking: 'Plentiful CBD parking post-rebuild; on-street load-in easy', publicTransport: 'Metrocard · Metro bus network', tip: 'Flat & grid-planned — easiest NZ city to drive a big van.' },
  ham: { airportTransfer: 'Taxi/rideshare only ~$45 (15 min)', rideshare: 'Uber — moderate coverage', taxi: 'Hamilton Taxis +64 7 847 7477', parking: 'Free & paid lots near Victoria St venues', publicTransport: 'BUSIT network · limited evenings', tip: 'Drive in from Auckland (~1h45) — often cheaper than flying.' },
  dud: { airportTransfer: 'Airport ~30 km out — taxi ~$95 (30 min) or shuttle', rideshare: 'Uber limited — book taxis ahead', taxi: 'Dunedin Taxis +64 3 477 7777', parking: 'Cheap CBD parking; student-quarter venues tight', publicTransport: 'Bee Card · Orbus buses', tip: 'Airport is far — pre-book a transfer for late-night arrivals.' },
  tga: { airportTransfer: 'Taxi/rideshare ~$30 (12 min)', rideshare: 'Uber — moderate coverage', taxi: 'Tauranga Mount Taxis +64 7 578 6086', parking: 'Easy beachside & CBD parking', publicTransport: 'Bee Card · Baybus network', tip: 'Mount Maunganui venues are a short hop — allow for summer traffic.' },
}

const FUEL_PRICE = { Diesel: 2.35, Petrol: 2.85 } // NZD per litre (simulated)

// Recommend & score van-hire options for a touring trip.
// opts: { cityId, days, passengers, under25, airportPickup, equipmentHeavy,
//         additionalDrivers, oneWay, longDistance }
export function recommendVans(opts = {}) {
  const {
    days = 3,
    passengers = 4,
    under25 = false,
    airportPickup = false,
    equipmentHeavy = false,
    additionalDrivers = 0,
    oneWay = false,
    longDistance = false,
  } = opts

  const kmPerDay = longDistance ? 300 : 150
  const totalKm = days * kmPerDay

  const scored = VAN_FLEET.map((v) => {
    const available = (!under25 || v.allowsUnder25) && (!oneWay || v.oneWayAvailable)

    // ---- Cost breakdown ----
    const rentalCost = v.perDay * days
    const litres = (totalKm / 100) * v.consumption
    const fuelCost = Math.round(litres * (FUEL_PRICE[v.fuelType] || 2.6))
    const under25Cost = under25 && v.allowsUnder25 ? v.under25SurchargePerDay * days : 0
    const additionalDriverCost = additionalDrivers > 0 ? v.additionalDriverPerDay * additionalDrivers * days : 0
    const airportFee = airportPickup ? v.airportPickupFee : 0
    const oneWayCost = oneWay && v.oneWayAvailable ? v.oneWayFee : 0
    const totalCost = rentalCost + fuelCost + under25Cost + additionalDriverCost + airportFee + oneWayCost

    // ---- Suitability score /100 ----
    // price (0.30) — cheaper total cost scores higher (relative to fleet range, filled in after)
    // capacity (0.22) — seats + luggage vs trip needs
    // reliability (0.18)
    // reviews (0.10) — supplier rating + volume
    // touring (0.20) — equipment friendliness, cargo, airport/one-way fit
    const seatFit = passengers > 0 ? Math.min(1, v.seats / passengers) : 1
    const overhead = v.seats >= passengers ? Math.min(1, passengers / v.seats + 0.35) : 0.4
    const capacityScore = Math.min(1, seatFit * 0.6 + overhead * 0.4) * (v.seats >= passengers ? 1 : 0.5)
    const luggageScore = Math.min(1, v.luggageBags / Math.max(4, passengers * 2))
    const reviewScore = (v.supplierRating / 5) * 0.7 + Math.min(1, v.reviews / 800) * 0.3
    let touringScore = (v.equipmentFriendly ? 0.5 : 0.2) + luggageScore * 0.5
    if (equipmentHeavy) touringScore = v.equipmentFriendly ? Math.min(1, touringScore + 0.15) : touringScore * 0.6
    if (airportPickup && v.airportPickup) touringScore = Math.min(1, touringScore + 0.05)
    touringScore = Math.min(1, touringScore)

    return {
      ...v, available, days, totalKm,
      cost: { rentalCost, fuelCost, fuelLitres: Math.round(litres), under25Cost, additionalDriverCost, airportFee, oneWayCost, totalCost },
      insurance: {
        standardIncluded: v.standardInsuranceIncluded, excess: v.excess,
        reducedExcessOption: v.reducedExcess, additionalInsurancePerDay: v.additionalInsurancePerDay,
        additionalInsuranceTotal: v.additionalInsurancePerDay * days,
        under25Surcharge: under25 && v.allowsUnder25 ? v.under25SurchargePerDay : 0,
        additionalDriverPerDay: v.additionalDriverPerDay,
      },
      _parts: { capacityScore, reviewScore, touringScore, reliability: v.reliability },
    }
  })

  // Price score is relative to the fleet's cost range.
  const costs = scored.filter((v) => v.available).map((v) => v.cost.totalCost)
  const minCost = Math.min(...costs)
  const maxCost = Math.max(...costs)
  const span = Math.max(1, maxCost - minCost)

  const ranked = scored.map((v) => {
    const priceScore = v.available ? 1 - (v.cost.totalCost - minCost) / span : 0
    const p = v._parts
    let score = Math.round(
      (priceScore * 0.3 + p.capacityScore * 0.22 + p.reliability * 0.18 + p.reviewScore * 0.1 + p.touringScore * 0.2) * 100,
    )
    if (!v.available) score = Math.round(score * 0.3)
    const { _parts, ...rest } = v
    return { ...rest, suitability: Math.max(1, Math.min(99, score)), priceScore }
  }).sort((a, b) => {
    if (a.available !== b.available) return a.available ? -1 : 1
    return b.suitability - a.suitability
  })

  // ---- Assign descriptive tags ----
  const avail = ranked.filter((v) => v.available)
  if (avail.length) {
    avail[0].tag = 'Best Overall Value'
    const cheapest = [...avail].sort((a, b) => a.cost.totalCost - b.cost.totalCost)[0]
    if (cheapest && cheapest.id !== avail[0].id) cheapest.tag = 'Cheapest Option'
    const bands = [...avail]
      .filter((v) => v.equipmentFriendly)
      .sort((a, b) => b.cargoM3 - a.cargoM3 || b.luggageBags - a.luggageBags)[0]
    if (bands && !bands.tag) bands.tag = 'Best for Bands & Equipment'
  }

  return ranked
}

export function accommodationFor(cityName) {
  const tiers = [
    { tag: 'Best Value', name: `${cityName} City Hotel`, price: 165, rating: 4.4, distance: '1.2 km', parking: true, crew: 5 },
    { tag: 'Cheapest', name: `${cityName} Lodge`, price: 99, rating: 3.9, distance: '3.4 km', parking: false, crew: 4 },
    { tag: 'Closest', name: `The Stagedoor Inn`, price: 189, rating: 4.3, distance: '0.3 km', parking: true, crew: 6 },
    { tag: 'Premium', name: `${cityName} Grand`, price: 295, rating: 4.8, distance: '1.8 km', parking: true, crew: 8 },
  ]
  return tiers
}

// ---------------------------------------------------------------------------
// Real listener-geography import (Spotify for Artists "Where people listen")
// ---------------------------------------------------------------------------
// The public Spotify Web API does not expose monthly-listeners-by-city, so the
// accurate demand signal comes from the artist's Spotify for Artists export.
// These helpers parse that CSV (or pasted "City, Listeners" rows) and rebuild
// the audience array — same shape as buildAudience — from the real numbers.

// Map common city-name spellings to ROUTE's known city ids so imported rows
// line up with the venue database. Unknown cities are still kept (so demand is
// visible) but won't have venues until added to VENUES.
const CITY_ALIASES = {
  auckland: 'akl',
  'tāmaki makaurau': 'akl',
  wellington: 'wlg',
  'te whanganui-a-tara': 'wlg',
  christchurch: 'chc',
  'ōtautahi': 'chc',
  hamilton: 'ham',
  'kirikiriroa': 'ham',
  dunedin: 'dud',
  'ōtepoti': 'dud',
  tauranga: 'tga',
}

const slug = (name) =>
  name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 24)

function matchCityId(rawCity) {
  // S4A rows often read "Auckland, New Zealand" — split city from country.
  const parts = String(rawCity).split(',').map((s) => s.trim())
  const cityPart = parts[0]
  const country = parts[1] || null
  const key = cityPart.toLowerCase()
  const id = CITY_ALIASES[key]
  return {
    id: id || `imp-${slug(cityPart)}`,
    name: cityPart,
    known: Boolean(id),
    country: id ? CITY_BY_ID[id].country : country,
  }
}

const toNumber = (v) => {
  const n = parseInt(String(v).replace(/[^0-9]/g, ''), 10)
  return Number.isFinite(n) ? n : 0
}

// Split a CSV line respecting simple double-quoted fields.
function splitCsvLine(line) {
  const out = []
  let cur = ''
  let q = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (q && line[i + 1] === '"') { cur += '"'; i++ } else q = !q
    } else if (ch === ',' && !q) {
      out.push(cur); cur = ''
    } else cur += ch
  }
  out.push(cur)
  return out.map((s) => s.trim())
}

// Parse a Spotify for Artists city export, or pasted "City, Listeners" rows.
// Returns { rows: [{ city, listeners }], total, matched, unmatched }.
export function parseListenerCSV(text) {
  const lines = String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  if (!lines.length) return { rows: [], total: 0, matched: 0, unmatched: 0 }

  const first = splitCsvLine(lines[0]).map((h) => h.toLowerCase())
  const hasHeader = first.some((h) => /city|location|market|listener|stream|fan|count/.test(h))

  let cityIdx = 0
  let start = 0
  if (hasHeader) {
    start = 1
    const ci = first.findIndex((h) => /city|location|market|region/.test(h))
    if (ci !== -1) cityIdx = ci
  }

  // Listener count = the rightmost numeric column. This is robust to exports
  // that put the country in its own (sometimes unquoted) column, so a row like
  // "Auckland, New Zealand, 24500" still reads city="Auckland", listeners=24500.
  const lastNumeric = (cols) => {
    for (let j = cols.length - 1; j >= 0; j--) {
      if (j === cityIdx) continue
      if (/\d/.test(cols[j])) {
        const n = toNumber(cols[j])
        if (n) return n
      }
    }
    return 0
  }

  const merged = new Map()
  for (let i = start; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i])
    if (cols.length < 2) continue
    const city = cols[cityIdx]
    const listeners = lastNumeric(cols)
    if (!city || !listeners) continue
    // Country may sit in its own column (e.g. "Sydney","Australia","7400").
    let countryCol = null
    for (let j = cityIdx + 1; j < cols.length; j++) {
      if (cols[j] && !/^[\d.,\s]+$/.test(cols[j])) { countryCol = cols[j]; break }
    }
    const m = matchCityId(city)
    const prev = merged.get(m.id)
    if (prev) prev.listeners += listeners
    else merged.set(m.id, { id: m.id, city: m.name, known: m.known, country: m.country || countryCol, listeners })
  }

  const rows = [...merged.values()].sort((a, b) => b.listeners - a.listeners)
  const total = rows.reduce((s, r) => s + r.listeners, 0)
  return {
    rows,
    total,
    matched: rows.filter((r) => r.known).length,
    unmatched: rows.filter((r) => !r.known).length,
  }
}

// Build the audience array (same shape as buildAudience) from real per-city
// listener counts. demandScore blends reach (city vs top city) with engagement.
export function buildAudienceFromGeo(rows, { engagement = 0.65, country = 'New Zealand' } = {}) {
  if (!rows || !rows.length) return []
  const top = Math.max(...rows.map((r) => r.listeners)) || 1
  return rows
    .map((r) => {
      const known = CITY_BY_ID[r.id]
      const baseEng = known ? known.engagement : 0.8
      const eng = Math.min(0.99, baseEng * (0.9 + engagement * 0.2))
      const reachScore = Math.min(1, r.listeners / top)
      const demandScore = Math.round((reachScore * 0.7 + eng * 0.3) * 100)
      return {
        id: r.id,
        city: known ? known.city : r.city,
        country: known ? known.country : r.country || country,
        listeners: r.listeners,
        engagement: Math.round(eng * 100),
        demandScore,
        imported: true,
        hasVenues: Boolean(VENUES[r.id]),
      }
    })
    .sort((a, b) => b.demandScore - a.demandScore)
}
