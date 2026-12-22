// app/reservations/page.tsx — Reservations page matching the Life design
"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Calendar, Clock, Phone, User, CheckCircle, XCircle, AlertCircle, CalendarDays, ArrowRight } from "lucide-react"
import SiteHeader from "@/components/SiteHeader"
import Footer from "@/components/Footer"

type Reservation = {
  _id: string
  offerTitle: string
  offerImage: string
  merchantName: string
  name: string
  phone: string
  date: string
  time: string
  status: "pending" | "confirmed" | "cancelled"
  createdAt: string
}

const statusConfig = {
  pending: { label: "En attente", icon: AlertCircle, color: "#B45309", bg: "#FEF3C7" },
  confirmed: { label: "Confirmée", icon: CheckCircle, color: "#047857", bg: "#D1FAE5" },
  cancelled: { label: "Annulée", icon: XCircle, color: "#E10A2B", bg: "#FFF0F2" },
}

function fmtDate(d: string) {
  if (!d) return ""
  const [y, m, day] = d.split("-")
  const months = ["jan", "fév", "mar", "avr", "mai", "jun", "jul", "aoû", "sep", "oct", "nov", "déc"]
  return `${parseInt(day)} ${months[parseInt(m) - 1]} ${y}`
}

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const sid = localStorage.getItem("lifedeal_sid")
    if (!sid) {
      setLoading(false)
      return
    }
    fetch(`/api/reservations?sessionId=${sid}`)
      .then((r) => r.json())
      .then((data) => {
        setReservations(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen pb-24 md:pb-0 flex flex-col" style={{ background: "var(--surface-0)" }}>
      <SiteHeader title="Réservations" showBack />

      <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-4 py-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#E10A2B] mb-1">
              Suivi
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: "var(--text-primary)" }}>
              Mes réservations
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
              {loading
                ? "Chargement..."
                : `${reservations.length} réservation${reservations.length > 1 ? "s" : ""}`}
            </p>
          </div>
          <Link
            href="/offers"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-[#E10A2B] bg-[#FFF0F2] hover:bg-[#FFE1E6] transition-colors"
          >
            Explorer les offres
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-2xl p-4 animate-pulse border"
                style={{ background: "var(--card)", borderColor: "var(--card-border)", height: 120 }}
              />
            ))}
          </div>
        )}

        {!loading && reservations.length === 0 && (
          <div className="text-center py-20 px-4">
            <div className="w-20 h-20 rounded-2xl mx-auto mb-5 flex items-center justify-center bg-[#FFF0F2]">
              <CalendarDays className="w-9 h-9 text-[#E10A2B]" strokeWidth={1.8} />
            </div>
            <h2 className="text-xl font-extrabold mb-2" style={{ color: "var(--text-primary)" }}>
              Aucune réservation
            </h2>
            <p className="text-sm max-w-xs mx-auto mb-6" style={{ color: "var(--text-secondary)" }}>
              Explorez les meilleures adresses en Île-de-France et réservez votre prochain bon plan !
            </p>
            <Link
              href="/offers"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-white bg-[#E10A2B] hover:bg-[#C20824] shadow-sm transition-colors"
            >
              Découvrir les offres
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {!loading && reservations.length > 0 && (
          <div className="space-y-3.5">
            {reservations.map((r) => {
              const sc = statusConfig[r.status] || statusConfig.pending
              const StatusIcon = sc.icon
              return (
                <div
                  key={r._id}
                  className="rounded-2xl border overflow-hidden transition-shadow hover:shadow-md"
                  style={{
                    background: "var(--card)",
                    borderColor: "var(--card-border)",
                    boxShadow: "var(--card-shadow)",
                  }}
                >
                  <div className="flex gap-3.5 p-4">
                    {r.offerImage ? (
                      <img src={r.offerImage} alt="" className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover shrink-0" />
                    ) : (
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl shrink-0 flex items-center justify-center bg-[#FFF0F2]">
                        <CalendarDays className="w-7 h-7 text-[#E10A2B]" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFF0F2] text-[#E10A2B] mb-1">
                        {r.merchantName}
                      </span>
                      <h3 className="text-sm sm:text-base font-bold line-clamp-1 mb-2" style={{ color: "var(--text-primary)" }}>
                        {r.offerTitle}
                      </h3>
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                        <span className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                          <Calendar className="w-3.5 h-3.5 text-[#E10A2B]" />
                          {fmtDate(r.date)}
                        </span>
                        <span className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                          <Clock className="w-3.5 h-3.5 text-[#E10A2B]" />
                          {r.time}
                        </span>
                        <span className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                          <User className="w-3.5 h-3.5 text-[#E10A2B]" />
                          {r.name}
                        </span>
                        <span className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                          <Phone className="w-3.5 h-3.5 text-[#E10A2B]" />
                          {r.phone}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div
                    className="flex items-center justify-between px-4 py-2.5 border-t"
                    style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
                  >
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
                      style={{ color: sc.color, background: sc.bg }}
                    >
                      <StatusIcon className="w-3.5 h-3.5" />
                      {sc.label}
                    </span>
                    <span className="text-[11px]" style={{ color: "var(--text-tertiary)" }}>
                      {new Date(r.createdAt).toLocaleDateString("fr-FR")}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
