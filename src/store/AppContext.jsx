import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  buildAudience,
  buildAudienceFromGeo,
  forecastCity,
  defaultSchedule,
  defaultTasks,
  defaultMarketing,
  accommodationFor,
  CITIES,
  VENUES,
} from './data'

const AppContext = createContext(null)
const KEY = 'route.state.v1'

const initialState = {
  onboarded: false,
  artist: {
    name: '',
    genre: 'Indie',
    monthlyListeners: 0,
    engagement: 0.6,
    connected: {},
  },
  audience: [],
  // Live platform connections (OAuth tokens + fetched stats), keyed by platform id.
  integrations: {},
  // Imported listeners-by-city (Spotify for Artists) — the real demand source.
  listenerGeo: null,
  tour: { name: 'Untitled Tour', year: 2026 },
  shows: [],
  crew: [],
  vehicles: [],
  flights: [],
  transport: [],
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...initialState, ...JSON.parse(raw) }
  } catch {
    /* ignore */
  }
  return initialState
}

let idc = Date.now()
const uid = () => `${(idc++).toString(36)}`

export function AppProvider({ children }) {
  const [state, setState] = useState(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  const api = useMemo(() => {
    const patch = (fn) => setState((s) => ({ ...s, ...fn(s) }))

    const patchShow = (id, fn) =>
      setState((s) => ({
        ...s,
        shows: s.shows.map((sh) => (sh.id === id ? { ...sh, ...fn(sh) } : sh)),
      }))

    return {
      connectArtist({ name, genre, monthlyListeners, engagement, connected }) {
        const audience = buildAudience({ monthlyListeners, engagement, genre })
        patch(() => ({
          onboarded: true,
          artist: { name, genre, monthlyListeners, engagement, connected },
          audience,
        }))
      },

      // ---- Live platform connections ----
      // Store/refresh a connected platform (tokens + any fetched profile stats).
      setIntegration(platformId, data) {
        patch((s) => ({
          integrations: {
            ...s.integrations,
            [platformId]: { ...(s.integrations[platformId] || {}), ...data },
          },
        }))
      },
      removeIntegration(platformId) {
        patch((s) => {
          const next = { ...s.integrations }
          delete next[platformId]
          return { integrations: next }
        })
      },

      // ---- Real listener geography (Spotify for Artists import) ----
      importListenerGeo({ rows, total, source = 'Spotify for Artists' }) {
        patch(() => ({
          listenerGeo: { rows, total, source, importedAt: new Date().toISOString() },
        }))
      },
      clearListenerGeo() {
        patch(() => ({ listenerGeo: null }))
      },

      // Rebuild the audience/demand model from the imported real city data.
      // Marks the artist onboarded so the rest of the app unlocks immediately.
      applyRealAudience({ name, genre, engagement } = {}) {
        setState((s) => {
          const geo = s.listenerGeo
          if (!geo || !geo.rows?.length) return s
          const eng = engagement ?? s.artist.engagement ?? 0.65
          const audience = buildAudienceFromGeo(geo.rows, { engagement: eng })
          return {
            ...s,
            onboarded: true,
            artist: {
              ...s.artist,
              name: name || s.artist.name || 'My Artist',
              genre: genre || s.artist.genre,
              monthlyListeners: geo.total,
              engagement: eng,
              audienceSource: 'import',
            },
            audience,
          }
        })
      },

      reset() {
        localStorage.removeItem(KEY)
        setState(initialState)
      },

      setTourName(name) {
        patch(() => ({ tour: { ...state.tour, name } }))
      },

      addShow({ cityId, cityName, venue, date }) {
        const id = uid()
        const cityAudience = state.audience.find((c) => c.id === cityId)
        const forecast = cityAudience
          ? forecastCity(cityAudience, venue.cap, 45)
          : { expectedTickets: 0, revenue: 0, profit: 0, productionCost: 0, capacityFilled: 0, ticketPrice: 45 }
        const show = {
          id,
          cityId,
          cityName,
          date,
          status: 'Pending',
          venue: {
            id: venue.id,
            name: venue.name,
            cap: venue.cap,
            rating: venue.rating,
            hire: venue.hire,
            manager: venue.manager,
            email: venue.email,
            phone: venue.phone,
          },
          bookingStatus: 'Enquiry sent',
          forecast,
          messages: [],
          accommodation: accommodationFor(cityName),
          chosenStay: null,
          schedule: defaultSchedule(),
          guestList: [],
          techRider: '',
          hospitalityRider: '',
          documents: [],
          tasks: defaultTasks(),
          marketing: defaultMarketing(date),
          settlement: null,
        }
        patch((s) => ({ shows: [...s.shows, show].sort((a, b) => a.date.localeCompare(b.date)) }))
        return id
      },

      removeShow(id) {
        patch((s) => ({ shows: s.shows.filter((sh) => sh.id !== id) }))
      },

      // Reassign the existing tour dates to a new city order (route optimisation).
      // Keeps the same calendar dates; changes which city is played when.
      applyRouteOrder(orderedShowIds) {
        patch((s) => {
          const dates = s.shows.map((sh) => sh.date).sort((a, b) => a.localeCompare(b))
          const byId = Object.fromEntries(s.shows.map((sh) => [sh.id, sh]))
          const reordered = orderedShowIds.map((id, i) => {
            const sh = byId[id]
            const date = dates[i]
            return { ...sh, date, marketing: defaultMarketing(date) }
          })
          return { shows: reordered.sort((a, b) => a.date.localeCompare(b.date)) }
        })
      },

      // Populate a realistic sample tour so the app is instantly explorable.
      loadDemoTour() {
        const monthlyListeners = 84000
        const engagement = 0.74
        const genre = 'Indie'
        const audience = buildAudience({ monthlyListeners, engagement, genre })
        const picks = [
          { cityId: 'akl', venueIdx: 3, date: '2026-11-06', status: 'Confirmed' },
          { cityId: 'wlg', venueIdx: 0, date: '2026-11-09', status: 'Confirmed' },
          { cityId: 'chc', venueIdx: 1, date: '2026-11-13', status: 'Pending' },
          { cityId: 'dud', venueIdx: 2, date: '2026-11-16', status: 'Pending' },
          { cityId: 'ham', venueIdx: 0, date: '2026-11-20', status: 'Confirmed' },
        ]
        const shows = picks.map((p, i) => {
          const city = CITIES.find((c) => c.id === p.cityId)
          const venue = VENUES[p.cityId][p.venueIdx]
          const ca = audience.find((c) => c.id === p.cityId)
          const forecast = ca
            ? forecastCity(ca, venue.cap, 45)
            : { expectedTickets: 0, revenue: 0, profit: 0, productionCost: 0, capacityFilled: 0, ticketPrice: 45 }
          return {
            id: uid(),
            cityId: p.cityId,
            cityName: city.city,
            date: p.date,
            status: p.status,
            venue: {
              id: venue.id, name: venue.name, cap: venue.cap, rating: venue.rating,
              hire: venue.hire, manager: venue.manager, email: venue.email, phone: venue.phone,
            },
            bookingStatus: p.status === 'Confirmed' ? 'Confirmed' : 'Enquiry sent',
            forecast,
            messages: [],
            accommodation: accommodationFor(city.city),
            chosenStay: i % 2 === 0 ? 'Best Value' : null,
            schedule: defaultSchedule(),
            guestList: [],
            techRider: '',
            hospitalityRider: '',
            documents: i === 0 ? [{ id: uid(), name: 'Venue Contract.pdf', type: 'Contract' }] : [],
            tasks: defaultTasks().map((t, ti) => ({ ...t, done: ti < i })),
            marketing: defaultMarketing(p.date),
            settlement: null,
          }
        })
        patch(() => ({
          onboarded: true,
          artist: {
            name: 'Aurora Lane', genre, monthlyListeners, engagement,
            connected: { spotify: 84000, instagram: 31000, tiktok: 52000 },
          },
          audience,
          tour: { name: 'Neon Skyline Tour', year: 2026 },
          shows: shows.sort((a, b) => a.date.localeCompare(b.date)),
        }))
      },

      setShowStatus(id, status) {
        patchShow(id, () => ({ status }))
      },

      toggleTask(showId, taskId) {
        patchShow(showId, (sh) => ({
          tasks: sh.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
        }))
      },

      toggleMarketing(showId, mId) {
        patchShow(showId, (sh) => ({
          marketing: sh.marketing.map((m) => (m.id === mId ? { ...m, done: !m.done } : m)),
        }))
      },

      sendMessage(showId, body) {
        patchShow(showId, (sh) => ({
          messages: [...sh.messages, { id: uid(), from: 'you', body, at: new Date().toISOString() }],
        }))
      },

      chooseStay(showId, tag) {
        patchShow(showId, (sh) => ({ chosenStay: tag }))
      },

      updateSchedule(showId, itemId, time) {
        patchShow(showId, (sh) => ({
          schedule: sh.schedule.map((it) => (it.id === itemId ? { ...it, time } : it)),
        }))
      },

      addGuest(showId, guest) {
        patchShow(showId, (sh) => ({ guestList: [...sh.guestList, { id: uid(), ...guest }] }))
      },
      removeGuest(showId, guestId) {
        patchShow(showId, (sh) => ({ guestList: sh.guestList.filter((g) => g.id !== guestId) }))
      },

      setRider(showId, field, value) {
        patchShow(showId, () => ({ [field]: value }))
      },

      addDocument(showId, doc) {
        patchShow(showId, (sh) => ({ documents: [...sh.documents, { id: uid(), ...doc }] }))
      },
      removeDocument(showId, docId) {
        patchShow(showId, (sh) => ({ documents: sh.documents.filter((d) => d.id !== docId) }))
      },

      saveSettlement(showId, settlement) {
        patchShow(showId, () => ({ settlement }))
      },

      addCrew(member) {
        patch((s) => ({ crew: [...s.crew, { id: uid(), ...member }] }))
      },
      removeCrew(crewId) {
        patch((s) => ({ crew: s.crew.filter((c) => c.id !== crewId) }))
      },

      addVehicle(vehicle) {
        patch((s) => ({ vehicles: [...s.vehicles, { id: uid(), ...vehicle }] }))
      },
      removeVehicle(vehicleId) {
        patch((s) => ({ vehicles: s.vehicles.filter((v) => v.id !== vehicleId) }))
      },

      // ---- Flights (manual logging) ----
      addFlight(flight) {
        patch((s) => ({
          flights: [...s.flights, { id: uid(), ...flight }].sort((a, b) =>
            (a.departAt || '').localeCompare(b.departAt || ''),
          ),
        }))
      },
      updateFlight(flightId, fields) {
        patch((s) => ({
          flights: s.flights
            .map((f) => (f.id === flightId ? { ...f, ...fields } : f))
            .sort((a, b) => (a.departAt || '').localeCompare(b.departAt || '')),
        }))
      },
      removeFlight(flightId) {
        patch((s) => ({ flights: s.flights.filter((f) => f.id !== flightId) }))
      },

      // ---- Ground transport (saved / booked van hire) ----
      addTransport(entry, status = 'saved') {
        patch((s) => ({ transport: [...s.transport, { id: uid(), status, savedAt: new Date().toISOString(), ...entry }] }))
      },
      removeTransport(transportId) {
        patch((s) => ({ transport: s.transport.filter((t) => t.id !== transportId) }))
      },
      setTransportStatus(transportId, status) {
        patch((s) => ({ transport: s.transport.map((t) => (t.id === transportId ? { ...t, status } : t)) }))
      },
      updateTransport(transportId, fields) {
        patch((s) => ({ transport: s.transport.map((t) => (t.id === transportId ? { ...t, ...fields } : t)) }))
      },
    }
  }, [state])

  const value = useMemo(() => ({ state, ...api }), [state, api])
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
