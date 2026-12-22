"use client"

import React, { useEffect, useState, useCallback, useRef, useMemo } from "react"
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle, useMapEvents, Polyline } from "react-leaflet"
import L, { Icon } from "leaflet"
// @ts-ignore — CSS side-effect import has no TS declarations
import "leaflet/dist/leaflet.css"
import MarkerClusterGroup from "react-leaflet-cluster"
import { useRouter } from "next/navigation"

/* ─── Types ─────────────────────────────────────────────── */
type Merchant = {
  _id: string; name: string; slug: string; latitude?: string; longitude?: string
  categories?: string[]; city?: string; municipality?: string; full_address?: string
  address?: string; phone?: string; average_rating?: string; review_count?: string
  images?: string[]; logo?: string; opening_hours?: Record<string, string>
  google_maps_url?: string
}

type Category = {
  _id: string; name: string; slug: string; icon?: string
}

const DEFAULT_MAP_TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
const MAP_TILE_URL = process.env.NEXT_PUBLIC_MAP_TILE_URL || DEFAULT_MAP_TILE_URL
const MAP_TILE_ATTRIBUTION = process.env.NEXT_PUBLIC_MAP_TILE_ATTRIBUTION
  || '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
const usesDefaultMapTiles = MAP_TILE_URL === DEFAULT_MAP_TILE_URL

/* ─── Category icon SVGs for map pins ───────────────────── */
const CATEGORY_SVGS: Record<string, string> = {
  restaurant: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
  shop: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z"/><path d="m3 9 2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9"/><path d="M12 3v6"/></svg>',
  fitness: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>',
  beauty: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>',
  hotel: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
  car: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>',
  pet: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 5.172C10 3.782 8.423 2.679 6.5 3c-2.823.47-4.113 6.006-4 7 .08.703 1.725 1.722 3.5 2.5 2.23 1.01 4.18.423 5.5-2 1.04-1.915.017-5.104-1.5-6.5-1.378-1.28-3.003-1.6-4.5-1.5z"/><path d="M14.267 5.172c0-1.39 1.577-2.493 3.5-2.172 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.5 2.5-2.23 1.01-4.18.423-5.5-2-1.04-1.915-.017-5.104 1.5-6.5 1.378-1.28 3.003-1.6 4.5-1.5z"/><path d="M8 14v.5"/><path d="M16 14v.5"/><path d="M11.25 16.25h1.5L12 17l-.75-.75Z"/><path d="M4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444c0-1.061-.162-2.2-.493-3.309m-9.243-6.082A8.801 8.801 0 0 1 12 5c.78 0 1.5.108 2.161.306"/></svg>',
  default: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
}

function getCategorySvg(categoryName?: string) {
  if (!categoryName) return CATEGORY_SVGS.default
  const lower = categoryName.toLowerCase()
  if (/restau|café|cafe|bistro|bistrot|food|eat/i.test(lower)) return CATEGORY_SVGS.restaurant
  if (/boutique|shop|store|commer|retail|mode|fashion/i.test(lower)) return CATEGORY_SVGS.shop
  if (/sport|fitness|gym|muscu|salle.*sport/i.test(lower)) return CATEGORY_SVGS.fitness
  if (/beauté|beaute|spa|bien-être|bien-etre|coiff|nail|ongle|wellness|esth/i.test(lower)) return CATEGORY_SVGS.beauty
  if (/hotel|hôtel|heberg|héberg|chambre/i.test(lower)) return CATEGORY_SVGS.hotel
  if (/auto|car|voiture|garage|mecan|mécan/i.test(lower)) return CATEGORY_SVGS.car
  if (/animal|pet|veto|vétér|chien|chat/i.test(lower)) return CATEGORY_SVGS.pet
  return CATEGORY_SVGS.shop // default for commerce
}

function createCategoryPinIcon(categoryName?: string) {
  const svg = getCategorySvg(categoryName)
  return L.divIcon({
    html: `<div style="
      width:36px;height:36px;border-radius:50%;
      background:linear-gradient(135deg,#FF2D55,#CC2444);
      display:flex;align-items:center;justify-content:center;
      color:#fff;box-shadow:0 4px 12px rgba(16,185,129,0.4);
      border:2px solid rgba(255,255,255,0.25);
    ">${svg}</div>`,
    className: "",
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -20],
  })
}

/* ─── User location marker ──────────────────────────────── */
const userIcon = new Icon({
  iconUrl: `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="10" fill="#06b6d4" stroke="white" stroke-width="2"/>
      <circle cx="12" cy="12" r="4" fill="white"/>
    </svg>
  `)}`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -14],
})

/* ─── Helpers ────────────────────────────────────────────── */
function toNum(v?: string | number) {
  if (!v) return 0
  return typeof v === "number" ? v : parseFloat(v.replace(",", ".")) || 0
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function getTodayHours(opening_hours?: Record<string, string>) {
  if (!opening_hours) return null
  const days = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"]
  return opening_hours[days[new Date().getDay()]] || null
}

/* ─── Route types ────────────────────────────────────────── */
type RouteInfo = {
  coordinates: [number, number][]
  distance: number   // in km
  duration: number   // in minutes
  destName: string
  destLat: number
  destLng: number
}

/* ─── OSRM route fetcher ────────────────────────────────── */
async function fetchRoute(
  fromLat: number, fromLng: number,
  toLat: number, toLng: number
): Promise<{ coordinates: [number, number][]; distance: number; duration: number } | null> {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson&steps=true`
    const res = await fetch(url)
    const data = await res.json()
    if (data.code !== "Ok" || !data.routes?.[0]) return null
    const route = data.routes[0]
    const coords: [number, number][] = route.geometry.coordinates.map(
      (c: [number, number]) => [c[1], c[0]] as [number, number]  // GeoJSON is [lng, lat], Leaflet needs [lat, lng]
    )
    return {
      coordinates: coords,
      distance: route.distance / 1000,    // meters → km
      duration: route.duration / 60,       // seconds → minutes
    }
  } catch {
    return null
  }
}

/* ─── Route polyline component ──────────────────────────── */
function RouteLine({ route }: { route: RouteInfo }) {
  const map = useMap()

  useEffect(() => {
    if (route.coordinates.length > 0) {
      const bounds = L.latLngBounds(route.coordinates.map(c => L.latLng(c[0], c[1])))
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 15 })
    }
  }, [map, route])

  return (
    <>
      {/* Glow / outline */}
      <Polyline
        positions={route.coordinates}
        pathOptions={{
          color: "#FF2D55",
          weight: 8,
          opacity: 0.25,
          lineCap: "round",
          lineJoin: "round",
        }}
      />
      {/* Main line */}
      <Polyline
        positions={route.coordinates}
        pathOptions={{
          color: "#FF2D55",
          weight: 4,
          opacity: 0.9,
          lineCap: "round",
          lineJoin: "round",
          dashArray: "12 6",
        }}
      />
      {/* Destination marker with pulse */}
      <Circle
        center={[route.destLat, route.destLng]}
        radius={60}
        pathOptions={{
          fillColor: "#FF2D55",
          fillOpacity: 0.3,
          color: "#FF2D55",
          weight: 2,
        }}
      />
    </>
  )
}

/* ─── Map controller ─────────────────────────────────────── */
function MapController({ userLocation }: { userLocation: { lat: number; lng: number } | null }) {
  const map = useMap()
  useEffect(() => {
    if (userLocation) map.setView([userLocation.lat, userLocation.lng], 13)
  }, [map, userLocation])
  return null
}

function FocusController({ focusLocation }: { focusLocation: { lat: number; lng: number; name?: string } | null }) {
  const map = useMap()
  const [focused, setFocused] = useState(false)
  useEffect(() => {
    if (focusLocation && !focused) {
      map.flyTo([focusLocation.lat, focusLocation.lng], 16, { duration: 1.5 })
      setFocused(true)
    }
  }, [map, focusLocation, focused])
  return null
}

function ClickHandler({ active, onPick }: { active: boolean; onPick: (ll: L.LatLng) => void }) {
  useMapEvents({ click: (e) => { if (active) onPick(e.latlng) } })
  return null
}

function ZoomControls() {
  const map = useMap()
  useEffect(() => {
    document.querySelectorAll(".leaflet-control-zoom").forEach(el => el.remove())
    L.control.zoom({ position: "bottomright" }).addTo(map)
  }, [map])
  return null
}

/* ─── Main Component ─────────────────────────────────────── */
export default function MapComponent({ focusLocation }: { focusLocation?: { lat: number; lng: number; name?: string } | null }) {
  const router = useRouter()
  const [merchants, setMerchants] = useState<Merchant[]>([])
  const [filtered, setFiltered] = useState<Merchant[]>([])
  const [loading, setLoading] = useState(true)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [isLocating, setIsLocating] = useState(false)
  const [manualMode, setManualMode] = useState(false)
  const [selCategory, setSelCategory] = useState("")
  const [selMunicipality, setSelMunicipality] = useState("")
  const [searchQ, setSearchQ] = useState("")
  const [panelOpen, setPanelOpen] = useState(false)
  const [filterCategories, setFilterCategories] = useState<string[]>([])
  const [municipalities, setMunicipalities] = useState<string[]>([])
  const [isClient, setIsClient] = useState(false)
  const [nearbyDrawerOpen, setNearbyDrawerOpen] = useState(false)
  const [nearbyCollapsed, setNearbyCollapsed] = useState(false)

  /* ── Routing state ── */
  const [activeRoute, setActiveRoute] = useState<RouteInfo | null>(null)
  const [isRouteLoading, setIsRouteLoading] = useState(false)
  const [routeError, setRouteError] = useState<string | null>(null)
  const [liveTracking, setLiveTracking] = useState(false)
  const watchIdRef = useRef<number | null>(null)
  const [needsLocationForRoute, setNeedsLocationForRoute] = useState<Merchant | null>(null)

  useEffect(() => { setIsClient(true) }, [])

  /* Load merchants & categories */
  useEffect(() => {
    Promise.all([
      fetch("/api/merchants").then(r => r.json()),
      fetch("/api/categories").then(r => r.json()).catch(() => []),
    ])
      .then(([data, cats]: [Merchant[], Category[]]) => {
        const arr = Array.isArray(data) ? data : []
        const withCoords = arr.filter(m => toNum(m.latitude) !== 0 || toNum(m.longitude) !== 0)
        setMerchants(withCoords)
        setFiltered(withCoords)

        // Build filter options
        const fcats = new Set<string>()
        const munis = new Set<string>()
        withCoords.forEach(m => {
          m.categories?.forEach(c => fcats.add(c))
          if (m.municipality) munis.add(m.municipality)
          else if (m.city) munis.add(m.city)
        })
        setFilterCategories(Array.from(fcats).sort())
        setMunicipalities(Array.from(munis).sort())

        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  /* Apply filters */
  useEffect(() => {
    let result = merchants
    if (selCategory) result = result.filter(m => m.categories?.includes(selCategory))
    if (selMunicipality) result = result.filter(m => (m.municipality || m.city) === selMunicipality)
    if (searchQ) result = result.filter(m => m.name.toLowerCase().includes(searchQ.toLowerCase()))
    setFiltered(result)
  }, [merchants, selCategory, selMunicipality, searchQ])

  /* Geolocation */
  const locate = useCallback(() => {
    setIsLocating(true)
    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setIsLocating(false)
        setManualMode(false)
      },
      () => setIsLocating(false),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }, [])

  const handleMapClick = useCallback((ll: L.LatLng) => {
    setUserLocation({ lat: ll.lat, lng: ll.lng })
    setManualMode(false)
  }, [])

  /* ── Start in-app route ── */
  const startRoute = useCallback(async (merchant: Merchant) => {
    const destLat = toNum(merchant.latitude)
    const destLng = toNum(merchant.longitude)
    if (!destLat && !destLng) return

    if (!userLocation) {
      // Need user location first — prompt them
      setNeedsLocationForRoute(merchant)
      setIsLocating(true)
      navigator.geolocation?.getCurrentPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude }
          setUserLocation(loc)
          setIsLocating(false)
          setNeedsLocationForRoute(null)
          // Now actually start the route with the obtained location
          doFetchRoute(loc.lat, loc.lng, destLat, destLng, merchant.name)
        },
        () => {
          setIsLocating(false)
          setNeedsLocationForRoute(null)
          setRouteError("Impossible d'obtenir votre position. Cliquez sur la carte pour la définir manuellement.")
          setManualMode(true)
          setTimeout(() => setRouteError(null), 4000)
        },
        { enableHighAccuracy: true, timeout: 10000 }
      )
      return
    }

    doFetchRoute(userLocation.lat, userLocation.lng, destLat, destLng, merchant.name)
  }, [userLocation])

  const doFetchRoute = useCallback(async (
    fromLat: number, fromLng: number,
    toLat: number, toLng: number,
    destName: string
  ) => {
    setIsRouteLoading(true)
    setRouteError(null)
    const result = await fetchRoute(fromLat, fromLng, toLat, toLng)
    setIsRouteLoading(false)
    if (result) {
      setActiveRoute({
        ...result,
        destName,
        destLat: toLat,
        destLng: toLng,
      })
    } else {
      setRouteError("Impossible de calculer l'itinéraire.")
      setTimeout(() => setRouteError(null), 3000)
    }
  }, [])

  const cancelRoute = useCallback(() => {
    setActiveRoute(null)
    stopLiveTracking()
  }, [])

  /* ── Live GPS tracking ── */
  const startLiveTracking = useCallback(() => {
    if (!navigator.geolocation) return
    setLiveTracking(true)
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setUserLocation(loc)
        // Re-fetch route from new position if route active
        if (activeRoute) {
          fetchRoute(loc.lat, loc.lng, activeRoute.destLat, activeRoute.destLng).then(result => {
            if (result) {
              setActiveRoute(prev => prev ? {
                ...prev,
                coordinates: result.coordinates,
                distance: result.distance,
                duration: result.duration,
              } : null)
            }
          })
        }
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    )
  }, [activeRoute])

  const stopLiveTracking = useCallback(() => {
    setLiveTracking(false)
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current)
      watchIdRef.current = null
    }
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current)
      }
    }
  }, [])

  // If user set location manually and was waiting for route
  useEffect(() => {
    if (userLocation && needsLocationForRoute) {
      const m = needsLocationForRoute
      setNeedsLocationForRoute(null)
      startRoute(m)
    }
  }, [userLocation, needsLocationForRoute])

  const getDistance = (m: Merchant) => {
    if (!userLocation) return null
    const lat = toNum(m.latitude)
    const lng = toNum(m.longitude)
    if (!lat || !lng) return null
    return haversineKm(userLocation.lat, userLocation.lng, lat, lng)
  }

  const nearbySorted = React.useMemo(() => {
    if (!userLocation) return []
    const withDist = filtered
      .map(m => ({ m, d: getDistance(m) }))
      .filter((x): x is { m: Merchant; d: number } => x.d !== null)
      .sort((a, b) => a.d - b.d)
    return withDist
  }, [filtered, userLocation])

  if (!isClient) return (
    <div className="w-full h-full flex items-center justify-center" style={{ background: "#0a0a0f" }}>
      <div className="w-8 h-8 border-2 border-[#FF2D55] border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="relative w-full h-full" style={{ background: "var(--surface-0)" }}>

      {/* ── Search bar overlay ── */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] w-[calc(100%-2rem)] max-w-sm">
        <div className="flex items-center gap-2 px-4 py-3 rounded-full"
          style={{ background: "var(--header-bg)", backdropFilter: "blur(16px)", border: "1px solid var(--border)", boxShadow: "var(--card-shadow)" }}>
          <svg className="w-4 h-4 text-[#E10A2B] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Rechercher un marchand..."
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
            className="bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] outline-none w-full"
          />
          {searchQ && (
            <button onClick={() => setSearchQ("")} className="text-[#6a6a80] hover:text-white">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* ── Action buttons (right side) ── */}
      <div className="absolute top-20 right-4 z-[1000] flex flex-col gap-2">
        {/* Filter toggle */}
        <button
          onClick={() => setPanelOpen(p => !p)}
          className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-all"
          style={{
            background: panelOpen ? "#E10A2B" : "var(--card)",
            border: "1px solid var(--border)",
          }}
          title="Filtres"
        >
          <svg className={`w-5 h-5 ${panelOpen ? "text-white" : "text-[var(--text-primary)]"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
          </svg>
        </button>

        {/* Locate */}
        <button
          onClick={locate}
          disabled={isLocating}
          className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-all"
          style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          title="Ma position"
        >
          {isLocating ? (
            <div className="w-4 h-4 border-2 border-[#FF2D55] border-t-transparent rounded-full animate-spin" />
          ) : (
            <svg className="w-5 h-5 text-[#FF2D55]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
            </svg>
          )}
        </button>

        {/* Manual mode */}
        <button
          onClick={() => setManualMode(m => !m)}
          className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-all"
          style={{
            background: manualMode ? "rgba(6,182,212,0.2)" : "var(--card)",
            border: `1px solid ${manualMode ? "rgba(6,182,212,0.4)" : "var(--border)"}`,
          }}
          title="Cliquer sur la carte"
        >
          <svg className={`w-5 h-5 ${manualMode ? "text-cyan-400" : "text-[#6a6a80]"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" />
          </svg>
        </button>
      </div>

      {/* ── Filter panel (slide-in from right) ── */}
      {panelOpen && (
        <div
          className="absolute top-0 right-0 bottom-0 z-[999] w-72 overflow-y-auto"
          style={{ background: "rgba(10,10,15,0.97)", backdropFilter: "blur(20px)", borderLeft: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div className="p-5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-white text-base">Filtres</h2>
              <button onClick={() => setPanelOpen(false)} className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "rgba(255,255,255,0.06)" }}>
                <svg className="w-4 h-4 text-[#6a6a80]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Category filter */}
            {filterCategories.length > 0 && (
              <div className="mb-5">
                <p className="text-[11px] font-semibold text-[#6a6a80] uppercase tracking-wider mb-3">Catégorie</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelCategory("")}
                    className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                    style={{
                      background: !selCategory ? "linear-gradient(135deg,#FF2D55,#CC2444)" : "rgba(255,255,255,0.05)",
                      color: !selCategory ? "#fff" : "#8888a0",
                    }}
                  >Tout</button>
                  {filterCategories.slice(0, 12).map(c => (
                    <button key={c} onClick={() => setSelCategory(selCategory === c ? "" : c)}
                      className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                      style={{
                        background: selCategory === c ? "rgba(255,45,85,0.15)" : "rgba(255,255,255,0.05)",
                        border: `1px solid ${selCategory === c ? "rgba(255,45,85,0.3)" : "transparent"}`,
                        color: selCategory === c ? "#FF2D55" : "#8888a0",
                      }}
                    >{c}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Municipality filter */}
            {municipalities.length > 0 && (
              <div className="mb-5">
                <p className="text-[11px] font-semibold text-[#6a6a80] uppercase tracking-wider mb-3">Municipalité</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelMunicipality("")}
                    className="px-3 py-1.5 rounded-full text-xs font-medium"
                    style={{
                      background: !selMunicipality ? "linear-gradient(135deg,#FF2D55,#CC2444)" : "rgba(255,255,255,0.05)",
                      color: !selMunicipality ? "#fff" : "#8888a0",
                    }}
                  >Tout</button>
                  {municipalities.slice(0, 15).map(m => (
                    <button key={m} onClick={() => setSelMunicipality(selMunicipality === m ? "" : m)}
                      className="px-3 py-1.5 rounded-full text-xs font-medium"
                      style={{
                        background: selMunicipality === m ? "rgba(255,45,85,0.15)" : "rgba(255,255,255,0.05)",
                        border: `1px solid ${selMunicipality === m ? "rgba(255,45,85,0.3)" : "transparent"}`,
                        color: selMunicipality === m ? "#FF2D55" : "#8888a0",
                      }}
                    >{m}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Reset */}
            {(selCategory || selMunicipality) && (
              <button
                onClick={() => { setSelCategory(""); setSelMunicipality("") }}
                className="w-full py-2.5 rounded-xl text-sm font-medium"
                style={{ background: "rgba(255,255,255,0.06)", color: "#FF2D55" }}
              >Réinitialiser les filtres</button>
            )}
          </div>
        </div>
      )}

      {/* ── Count badge ── */}
      <div
        className="absolute bottom-6 left-4 z-[1000] px-3 py-2 rounded-xl text-xs font-medium"
        style={{ background: "var(--header-bg)", backdropFilter: "blur(16px)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}
      >
        <span className="text-[var(--text-primary)] font-bold text-sm">{filtered.length}</span> marchand{filtered.length !== 1 ? "s" : ""}
        {(selCategory || selMunicipality || searchQ) && (
          <span className="text-[#FF2D55] ml-1">· filtré{filtered.length !== 1 ? "s" : ""}</span>
        )}
      </div>

      {/* ── Près de vous panel ── */}
      {userLocation && nearbySorted.length > 0 && (
        <div className="absolute bottom-16 left-0 right-0 z-[1000] px-4">
          <div
            className="rounded-2xl overflow-hidden"
            style={{ background: "rgba(10,10,15,0.97)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.06)", boxShadow: "0 -8px 32px rgba(0,0,0,0.5)" }}
          >
            <div className="flex items-center justify-between px-4 pt-3 pb-2">
              <h3 className="text-sm font-semibold text-white">Près de vous</h3>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setNearbyDrawerOpen(true)}
                  className="text-xs font-medium text-[#FF2D55] hover:text-[#FF4D7A] transition-colors"
                >Voir tout</button>
                <button
                  onClick={() => setNearbyCollapsed(c => !c)}
                  className="w-6 h-6 rounded-full flex items-center justify-center transition-transform"
                  style={{ background: "rgba(255,255,255,0.06)" }}
                >
                  <svg
                    className={`w-3.5 h-3.5 text-[#6a6a80] transition-transform duration-200 ${nearbyCollapsed ? "rotate-180" : ""}`}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>
            </div>
            {!nearbyCollapsed && (
            <div className="flex gap-3 overflow-x-auto pb-3 px-4 scrollbar-hide">
              {nearbySorted.slice(0, 6).map(({ m, d }) => (
                <button
                  key={m._id}
                  onClick={() => router.push(`/merchants/${m.slug}`)}
                  className="shrink-0 w-36 text-left rounded-xl overflow-hidden active:scale-95 transition-transform"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}
                >
                  <div className="h-20 w-full relative">
                    {m.images && m.images[0] ? (
                      <img src={m.images[0]} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.03)" }}>
                        <svg className="w-6 h-6 text-[#4a4a5a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    <div className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full flex items-center justify-center" style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}>
                      <svg className="w-3 h-3 text-[#FF2D55]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-semibold text-white truncate">{m.name}</p>
                    <p className="text-[10px] text-[#6a6a80] mt-0.5">{m.categories?.[0] || "Marchand"}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <svg className="w-3 h-3 text-[#FF2D55]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="text-[10px] text-[#FF2D55] font-medium">{d.toFixed(1)} km</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            )}
          </div>
        </div>
      )}

      {/* ── Nearby full drawer ── */}
      {nearbyDrawerOpen && (
        <div className="absolute inset-0 z-[1001] flex flex-col" style={{ background: "rgba(10,10,15,0.98)", backdropFilter: "blur(24px)" }}>
          <div className="flex items-center justify-between px-4 h-14 flex-shrink-0 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
            <h2 className="text-sm font-semibold text-white">Près de vous · <span className="text-[#FF2D55]">{nearbySorted.length}</span></h2>
            <button onClick={() => setNearbyDrawerOpen(false)} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(255,255,255,0.06)" }}>
              <svg className="w-4 h-4 text-[#6a6a80]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {nearbySorted.map(({ m, d }) => (
              <button
                key={m._id}
                onClick={() => { setNearbyDrawerOpen(false); router.push(`/merchants/${m.slug}`) }}
                className="w-full text-left flex gap-3 p-3 rounded-xl transition-colors active:scale-[0.98]"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}
              >
                <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                  {m.images && m.images[0] ? (
                    <img src={m.images[0]} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.03)" }}>
                      <svg className="w-5 h-5 text-[#4a4a5a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{m.name}</p>
                  <p className="text-xs text-[#6a6a80] mt-0.5">{m.categories?.slice(0, 2).join(" · ") || "Marchand"}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    {m.average_rating && (
                      <div className="flex items-center gap-1">
                        <span className="text-amber-400 text-xs">★</span>
                        <span className="text-xs text-white font-medium">{m.average_rating}</span>
                        {m.review_count && <span className="text-[10px] text-[#6a6a80]">({m.review_count})</span>}
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <svg className="w-3 h-3 text-[#FF2D55]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="text-xs text-[#FF2D55] font-medium">{d.toFixed(1)} km</span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Manual mode hint ── */}
      {manualMode && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-[1000] px-4 py-2 rounded-xl text-xs font-medium text-cyan-400"
          style={{ background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.25)" }}>
          Cliquez sur la carte pour définir votre position
        </div>
      )}

      {/* ── Map ── */}
      <MapContainer
        center={[48.8, 1.95]}
        zoom={10}
        style={{ height: "100%", width: "100%" }}
        zoomControl={false}
        zoomAnimation
      >
        <MapController userLocation={userLocation} />
        <FocusController focusLocation={focusLocation ?? null} />
        <ZoomControls />
        <ClickHandler active={manualMode} onPick={handleMapClick} />

        {/* Map tiles; the no-key OSM fallback is darkened to match the app theme. */}
        <TileLayer
          attribution={MAP_TILE_ATTRIBUTION}
          className={usesDefaultMapTiles ? "map-tiles-dark" : undefined}
          url={MAP_TILE_URL}
        />

        {/* User location */}
        {userLocation && (
          <>
            <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
              <Popup className="dark-popup">
                <div style={{ background: "#0e0e16", color: "#fff", padding: "8px 12px", borderRadius: "10px", minWidth: "120px" }}>
                  <p style={{ fontWeight: 600, fontSize: "13px", color: "#06b6d4" }}>Votre position</p>
                </div>
              </Popup>
            </Marker>
            <Circle
              center={[userLocation.lat, userLocation.lng]}
              radius={500}
              pathOptions={{ fillColor: "#FF2D55", fillOpacity: 0.08, color: "#FF2D55", weight: 1.5, dashArray: "4 4" }}
            />
          </>
        )}

        {/* Focused merchant marker (from merchant page navigation) */}
        {focusLocation && (
          <>
            <Marker
              position={[focusLocation.lat, focusLocation.lng]}
              icon={L.divIcon({
                html: `<div style="
                  width:44px;height:44px;border-radius:50%;
                  background:linear-gradient(135deg,#FF2D55,#CC2444);
                  display:flex;align-items:center;justify-content:center;
                  color:#fff;box-shadow:0 0 0 6px rgba(16,185,129,0.25),0 4px 16px rgba(16,185,129,0.5);
                  border:3px solid rgba(255,255,255,0.4);
                  animation:pulse-pin 1.5s ease-out infinite;
                "><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div>`,
                className: "",
                iconSize: [44, 44],
                iconAnchor: [22, 22],
                popupAnchor: [0, -24],
              })}
            >
              <Popup className="dark-popup">
                <div style={{ background: "#0e0e16", borderRadius: "12px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.08)", minWidth: "180px" }}>
                  <div style={{ padding: "10px 12px" }}>
                    <p style={{ fontWeight: 700, fontSize: "14px", color: "#fff", marginBottom: "4px" }}>{focusLocation.name || "Emplacement"}</p>
                    <p style={{ fontSize: "11px", color: "#FF2D55" }}>{focusLocation.lat.toFixed(4)}, {focusLocation.lng.toFixed(4)}</p>
                  </div>
                </div>
              </Popup>
            </Marker>
            <Circle
              center={[focusLocation.lat, focusLocation.lng]}
              radius={200}
              pathOptions={{ fillColor: "#FF2D55", fillOpacity: 0.12, color: "#FF2D55", weight: 2, dashArray: "6 4" }}
            />
          </>
        )}

        {/* Merchant markers */}
        <MarkerClusterGroup
          chunkedLoading
          maxClusterRadius={60}
          showCoverageOnHover={false}
          spiderfyOnMaxZoom={false}
          iconCreateFunction={(cluster: any) => {
            const count = cluster.getChildCount()
            return L.divIcon({
              html: `<div style="
                width:36px;height:36px;border-radius:50%;
                background:linear-gradient(135deg,#FF2D55,#CC2444);
                display:flex;align-items:center;justify-content:center;
                color:#fff;font-size:12px;font-weight:700;
                box-shadow:0 4px 12px rgba(16,185,129,0.4);
                border:2px solid rgba(255,255,255,0.2);
              ">${count}</div>`,
              className: "",
              iconSize: [36, 36],
              iconAnchor: [18, 18],
            })
          }}
        >
          {filtered.map(m => {
            const lat = toNum(m.latitude)
            const lng = toNum(m.longitude)
            if (!lat && !lng) return null
            const dist = getDistance(m)
            const todayHours = getTodayHours(m.opening_hours)
            const addr = m.full_address || m.address || m.city || ""

            return (
              <Marker key={m._id} position={[lat, lng]} icon={createCategoryPinIcon(m.categories?.[0])}>
                <Popup minWidth={220} className="dark-popup">
                  <div style={{ background: "#0e0e16", borderRadius: "12px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.08)", minWidth: "220px" }}>
                    {/* Image */}
                    {m.images && m.images[0] && (
                      <div style={{ height: "100px", overflow: "hidden" }}>
                        <img src={m.images[0]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      </div>
                    )}
                    <div style={{ padding: "10px 12px" }}>
                      <p style={{ fontWeight: 700, fontSize: "14px", color: "#fff", marginBottom: "3px" }}>{m.name}</p>

                      {/* Categories */}
                      {m.categories && m.categories.length > 0 && (
                        <p style={{ fontSize: "11px", color: "#FF2D55", marginBottom: "4px" }}>
                          {m.categories.slice(0, 2).join(" · ")}
                        </p>
                      )}

                      {/* Rating */}
                      {m.average_rating && (
                        <div style={{ display: "flex", alignItems: "center", gap: "4px", marginBottom: "4px" }}>
                          <span style={{ color: "#f59e0b", fontSize: "12px" }}>★</span>
                          <span style={{ color: "#fff", fontSize: "12px", fontWeight: 600 }}>{m.average_rating}</span>
                          {m.review_count && <span style={{ color: "#6a6a80", fontSize: "11px" }}>({m.review_count} avis)</span>}
                        </div>
                      )}

                      {/* Address */}
                      {addr && <p style={{ fontSize: "11px", color: "#8888a0", marginBottom: "4px" }}>{addr}</p>}

                      {/* Today's hours */}
                      {todayHours && (
                        <p style={{ fontSize: "11px", color: todayHours === "Fermé" ? "#ef4444" : "#FF2D55", marginBottom: "4px" }}>
                          ● {todayHours}
                        </p>
                      )}

                      {/* Distance */}
                      {dist !== null && (
                        <p style={{ fontSize: "11px", color: "#6a6a80", marginBottom: "8px" }}>
                          📍 {dist.toFixed(1)} km
                        </p>
                      )}

                      {/* Actions */}
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          onClick={() => router.push(`/merchants/${m.slug}`)}
                          style={{
                            flex: 1, padding: "7px 0", borderRadius: "8px", fontSize: "12px", fontWeight: 600,
                            background: "linear-gradient(135deg,#FF2D55,#CC2444)", color: "#fff", border: "none", cursor: "pointer"
                          }}
                        >Voir la page</button>
                        {(m.latitude && m.longitude) ? (
                          <button
                            onClick={(e) => { e.stopPropagation(); startRoute(m) }}
                            disabled={isRouteLoading}
                            style={{
                              padding: "7px 10px", borderRadius: "8px", fontSize: "12px", fontWeight: 600,
                              background: activeRoute?.destName === m.name ? "rgba(255,45,85,0.15)" : "rgba(255,255,255,0.06)",
                              color: activeRoute?.destName === m.name ? "#FF2D55" : "#a0a0b8",
                              border: `1px solid ${activeRoute?.destName === m.name ? "rgba(255,45,85,0.3)" : "rgba(255,255,255,0.08)"}`,
                              display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", gap: "4px"
                            }}
                          >
                            {isRouteLoading ? (
                              <span style={{ width: 14, height: 14, border: "2px solid #FF2D55", borderTopColor: "transparent", borderRadius: "50%", display: "inline-block", animation: "spin 0.6s linear infinite" }} />
                            ) : (
                              <>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M3 12h3l3-9 3 18 3-9h6" />
                                </svg>
                                <span style={{ fontSize: "10px" }}>Itinéraire</span>
                              </>
                            )}
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            )
          })}
        </MarkerClusterGroup>

        {/* ── Route polyline ── */}
        {activeRoute && <RouteLine route={activeRoute} />}
      </MapContainer>

      {/* ── Navigation panel ── */}
      {activeRoute && (
        <div
          className="absolute bottom-0 left-0 right-0 z-[1002]"
          style={{
            background: "rgba(10,10,15,0.97)",
            backdropFilter: "blur(24px)",
            borderTop: "1px solid rgba(255,45,85,0.2)",
            boxShadow: "0 -8px 40px rgba(0,0,0,0.6)",
          }}
        >
          {/* Green accent bar */}
          <div style={{ height: "3px", background: "linear-gradient(90deg, #FF2D55, #06b6d4, #FF2D55)", animation: "shimmer 2s ease infinite" }} />
          <div className="px-4 py-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg,#FF2D55,#CC2444)" }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 12h3l3-9 3 18 3-9h6" />
                  </svg>
                </div>
                <div>
                  <p className="text-white text-sm font-bold">{activeRoute.destName}</p>
                  <p className="text-[#6a6a80] text-[11px]">Navigation active</p>
                </div>
              </div>
              <button
                onClick={cancelRoute}
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}
              >
                <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Stats row */}
            <div className="flex gap-3 mb-3">
              <div
                className="flex-1 px-3 py-2.5 rounded-xl text-center"
                style={{ background: "rgba(255,45,85,0.08)", border: "1px solid rgba(255,45,85,0.15)" }}
              >
                <p className="text-[#FF2D55] text-lg font-bold">{activeRoute.distance.toFixed(1)}</p>
                <p className="text-[10px] text-[#6a6a80] font-medium">km</p>
              </div>
              <div
                className="flex-1 px-3 py-2.5 rounded-xl text-center"
                style={{ background: "rgba(6,182,212,0.08)", border: "1px solid rgba(6,182,212,0.15)" }}
              >
                <p className="text-cyan-400 text-lg font-bold">{Math.ceil(activeRoute.duration)}</p>
                <p className="text-[10px] text-[#6a6a80] font-medium">min</p>
              </div>
              <div
                className="flex-1 px-3 py-2.5 rounded-xl text-center"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}
              >
                <p className="text-white text-lg font-bold">
                  {new Date(Date.now() + activeRoute.duration * 60000).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                </p>
                <p className="text-[10px] text-[#6a6a80] font-medium">ETA</p>
              </div>
            </div>

            {/* Live tracking toggle */}
            <div className="flex gap-2">
              <button
                onClick={liveTracking ? stopLiveTracking : startLiveTracking}
                className="flex-1 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all"
                style={{
                  background: liveTracking ? "linear-gradient(135deg,#FF2D55,#CC2444)" : "rgba(255,255,255,0.06)",
                  color: liveTracking ? "#fff" : "#a0a0b8",
                  border: `1px solid ${liveTracking ? "transparent" : "rgba(255,255,255,0.08)"}`,
                }}
              >
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: liveTracking ? "#fff" : "#FF2D55", animation: liveTracking ? "pulse-dot 1.5s ease infinite" : "none" }} />
                {liveTracking ? "Suivi GPS actif" : "Activer suivi GPS"}
              </button>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${activeRoute.destLat},${activeRoute.destLng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  color: "#a0a0b8",
                  border: "1px solid rgba(255,255,255,0.08)",
                  textDecoration: "none",
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
                Google Maps
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ── Route loading overlay ── */}
      {isRouteLoading && (
        <div className="absolute inset-0 z-[1003] flex items-center justify-center" style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }}>
          <div className="px-6 py-4 rounded-2xl flex flex-col items-center gap-3" style={{ background: "rgba(10,10,15,0.95)", border: "1px solid rgba(255,45,85,0.2)" }}>
            <div className="w-8 h-8 border-2 border-[#FF2D55] border-t-transparent rounded-full animate-spin" />
            <p className="text-white text-sm font-medium">Calcul de l'itinéraire…</p>
          </div>
        </div>
      )}

      {/* ── Route error toast ── */}
      {routeError && (
        <div
          className="absolute top-20 left-1/2 -translate-x-1/2 z-[1003] px-4 py-3 rounded-xl text-xs font-medium max-w-xs text-center"
          style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171" }}
        >
          {routeError}
        </div>
      )}

      {/* ── Dark popup CSS override ── */}
      <style>{`
        .leaflet-container {
          background: var(--surface-0);
        }
        .dark .map-tiles-dark {
          filter: grayscale(0.25) invert(1) hue-rotate(180deg) brightness(0.72) contrast(0.9);
        }
        .leaflet-popup-content-wrapper {
          background: transparent !important;
          box-shadow: 0 8px 32px rgba(0,0,0,0.6) !important;
          border-radius: 14px !important;
          padding: 0 !important;
          border: none !important;
        }
        .leaflet-popup-content {
          margin: 0 !important;
          width: auto !important;
        }
        .leaflet-popup-tip {
          background: #0e0e16 !important;
        }
        .leaflet-popup-close-button {
          color: #6a6a80 !important;
          font-size: 18px !important;
          right: 8px !important;
          top: 6px !important;
        }
        .leaflet-popup-close-button:hover { color: #fff !important; }
        .leaflet-control-zoom a {
          background: var(--card) !important;
          color: #E10A2B !important;
          border-color: var(--border) !important;
        }
        .leaflet-control-zoom a:hover { background: rgba(255,45,85,0.1) !important; }
        .leaflet-control-attribution {
          background: var(--header-bg) !important;
          color: var(--text-secondary) !important;
          font-size: 10px !important;
        }
        .leaflet-control-attribution a { color: #FF2D55 !important; }
        @keyframes pulse-pin {
          0% { box-shadow: 0 0 0 0 rgba(16,185,129,0.4), 0 4px 16px rgba(16,185,129,0.5); }
          70% { box-shadow: 0 0 0 12px rgba(16,185,129,0), 0 4px 16px rgba(16,185,129,0.5); }
          100% { box-shadow: 0 0 0 0 rgba(16,185,129,0), 0 4px 16px rgba(16,185,129,0.5); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes shimmer {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 1; }
        }
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.7); }
        }
      `}</style>
    </div>
  )
}
