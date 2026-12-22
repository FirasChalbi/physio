// app/account/page.tsx — Profile page matching the Life design
"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import Link from "next/link"
import {
  User,
  LogOut,
  ShieldCheck,
  Store,
  Heart,
  CalendarDays,
  ChevronRight,
  MapPin,
  Tag,
} from "lucide-react"
import SiteHeader from "@/components/SiteHeader"
import Footer from "@/components/Footer"

export default function AccountPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login")
  }, [status, router])

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--surface-0)" }}>
        <div className="w-8 h-8 border-2 border-[#E10A2B] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!session?.user) return null

  const user = session.user as { name?: string; email?: string; image?: string; role?: string }
  const role = user.role || "client"
  const initials = (user.name || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  const roleConfig: Record<string, { label: string; icon: typeof User; color: string }> = {
    admin: { label: "Administrateur", icon: ShieldCheck, color: "#E10A2B" },
    merchant: { label: "Marchand", icon: Store, color: "#111216" },
    client: { label: "Membre Life", icon: User, color: "#E10A2B" },
  }
  const rc = roleConfig[role] || roleConfig.client
  const RoleIcon = rc.icon

  const menuItems = [
    ...(role === "admin" || role === "merchant"
      ? [{ label: "Tableau de bord", href: "/admin", icon: ShieldCheck, desc: "Gérer la plateforme et vos offres" }]
      : []),
    { label: "Mes favoris", href: "/favoris", icon: Heart, desc: "Adresses et bons plans sauvegardés" },
    { label: "Mes réservations", href: "/reservations", icon: CalendarDays, desc: "Suivre vos demandes et réservations" },
    { label: "Explorer la carte", href: "/map", icon: MapPin, desc: "Trouver des adresses autour de vous" },
    { label: "Tous les bons plans", href: "/offers", icon: Tag, desc: "Parcourir les offres du moment" },
  ]

  return (
    <div className="min-h-screen pb-24 md:pb-0 flex flex-col" style={{ background: "var(--surface-0)" }}>
      <SiteHeader title="Profil" showBack />

      <main className="flex-1 w-full max-w-3xl mx-auto px-3 sm:px-4 py-6">
        {/* Dark profile banner matching the homepage social-proof aesthetic */}
        <section className="rounded-2xl bg-[#111216] text-white p-5 sm:p-7 mb-6 flex items-center gap-4 sm:gap-5 shadow-md">
          {user.image ? (
            <img
              src={user.image}
              alt={user.name || "Profil"}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-2 ring-white/20 shrink-0"
            />
          ) : (
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center text-xl sm:text-2xl font-extrabold text-white bg-[#E10A2B] shrink-0">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-extrabold truncate">{user.name}</h1>
            <p className="text-xs sm:text-sm text-white/75 truncate mt-0.5">{user.email}</p>
            <span className="inline-flex items-center gap-1.5 mt-2.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/10 text-white border border-white/15">
              <RoleIcon className="w-3.5 h-3.5 text-[#FF4D6A]" />
              {rc.label}
            </span>
          </div>
        </section>

        {/* Menu cards */}
        <div className="space-y-2.5">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center gap-4 p-4 rounded-2xl border transition-all hover:border-[#E10A2B]/35 hover:shadow-md group"
                style={{
                  background: "var(--card)",
                  borderColor: "var(--card-border)",
                  boxShadow: "var(--card-shadow)",
                }}
              >
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 bg-[#FFF0F2] dark:bg-[#E10A2B]/15">
                  <Icon className="w-5 h-5 text-[#E10A2B]" strokeWidth={2} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm" style={{ color: "var(--text-primary)" }}>
                    {item.label}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                    {item.desc}
                  </p>
                </div>
                <ChevronRight
                  className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:text-[#E10A2B]"
                  style={{ color: "var(--text-tertiary)" }}
                />
              </Link>
            )
          })}
        </div>

        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="w-full mt-7 flex items-center justify-center gap-2 py-3.5 rounded-full border text-[#E10A2B] bg-[#FFF0F2] hover:bg-[#FFE1E6] transition-colors text-sm font-bold"
          style={{ borderColor: "rgba(225, 10, 43, 0.15)" }}
        >
          <LogOut className="w-4 h-4" />
          Se déconnecter
        </button>
      </main>

      <Footer />
    </div>
  )
}
