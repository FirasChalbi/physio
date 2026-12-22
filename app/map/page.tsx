// app/map/page.tsx — Interactive map page matching the Life design
"use client"

import React, { Suspense } from "react"
import dynamic from "next/dynamic"
import { useSearchParams } from "next/navigation"
import SiteHeader from "@/components/SiteHeader"

const MapComponent = dynamic(
  () => import("@/components/map/MapComponent"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex flex-col items-center justify-center gap-3" style={{ background: "var(--surface-0)" }}>
        <div className="w-10 h-10 border-2 border-[#E10A2B] border-t-transparent rounded-full animate-spin" />
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Chargement de la carte…</p>
      </div>
    ),
  }
) as React.ComponentType<{ focusLocation?: { lat: number; lng: number; name?: string } | null }>

function MapContent() {
  const searchParams = useSearchParams()
  const focusLat = searchParams.get("lat")
  const focusLng = searchParams.get("lng")
  const focusName = searchParams.get("name")
  const focusLocation = focusLat && focusLng
    ? { lat: parseFloat(focusLat), lng: parseFloat(focusLng), name: focusName || undefined }
    : null

  return (
    <div className="fixed inset-0 flex flex-col" style={{ background: "var(--surface-0)" }}>
      <SiteHeader title="Carte" showBack />
      <div className="flex-1 min-h-0 relative pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <MapComponent focusLocation={focusLocation} />
      </div>
    </div>
  )
}

export default function MapPage() {
  return (
    <Suspense
      fallback={
        <div className="fixed inset-0 flex items-center justify-center" style={{ background: "var(--surface-0)" }}>
          <div className="w-10 h-10 border-2 border-[#E10A2B] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <MapContent />
    </Suspense>
  )
}
