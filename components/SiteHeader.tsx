// components/SiteHeader.tsx — Unified sticky header matching the Life design
"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession } from "next-auth/react"
import { Bell, User as UserIcon, ChevronLeft } from "lucide-react"
import Logo from "@/components/Logo"
import ThemeToggle from "@/components/ThemeToggle"
import NotificationDrawer from "@/components/NotificationDrawer"

interface SiteHeaderProps {
  title?: string
  showBack?: boolean
  backHref?: string
  rightSlot?: React.ReactNode
}

const navLinks = [
  { href: "/", label: "Accueil" },
  { href: "/offers", label: "Bons plans" },
  { href: "/merchants", label: "Adresses" },
  { href: "/map", label: "Carte" },
  { href: "/favoris", label: "Favoris" },
  { href: "/reservations", label: "Réservation" },
]

export default function SiteHeader({
  title,
  showBack = false,
  backHref = "/",
  rightSlot,
}: SiteHeaderProps) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [notifOpen, setNotifOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    fetch("/api/notifications?audience=user&limit=1")
      .then((r) => r.json())
      .then((d) => setUnreadCount(d.unreadCount || 0))
      .catch(() => {})
  }, [])

  const role = (session?.user as { role?: string } | undefined)?.role
  const accountHref = session
    ? role === "admin" || role === "merchant"
      ? "/admin"
      : "/account"
    : "/login"

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href)

  return (
    <>
      <header
        className="sticky top-0 z-50 border-b shrink-0"
        style={{
          background: "var(--header-bg)",
          backdropFilter: "blur(14px)",
          borderColor: "var(--border)",
        }}
      >
        <div className="max-w-7xl lg:max-w-[1440px] mx-auto px-4 lg:px-8 xl:px-10 h-12 md:h-16 lg:h-[72px] flex items-center justify-between gap-3">
          {/* Left: optional back button on mobile + Logo */}
          <div className="flex items-center gap-2.5 min-w-0">
            {showBack && (
              <Link
                href={backHref}
                className="p-1.5 -ml-1.5 rounded-full transition-colors hover:bg-[#FFF0F2] md:hidden"
                aria-label="Retour"
              >
                <ChevronLeft className="w-5 h-5" style={{ color: "var(--text-primary)" }} />
              </Link>
            )}
            <Logo size="lg" />
            {title && (
              <span
                className="text-base font-bold truncate md:hidden"
                style={{ color: "var(--text-primary)" }}
              >
                {title}
              </span>
            )}
          </div>

          {/* Center: Desktop navigation */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2 lg:rounded-full lg:bg-[var(--surface-2)] lg:p-1">
            {navLinks.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 lg:px-4 lg:py-2 rounded-full text-sm transition-all ${
                    active
                      ? "font-semibold text-[#E10A2B] bg-[#FFF0F2] dark:bg-[#E10A2B]/15 lg:bg-[var(--card)] lg:shadow-sm"
                      : "font-medium hover:text-[#E10A2B] hover:bg-[#F3F4F6] dark:hover:bg-white/5"
                  }`}
                  style={!active ? { color: "var(--text-secondary)" } : undefined}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          {/* Right: actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {rightSlot}
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            <button
              onClick={() => setNotifOpen(true)}
              aria-label="Notifications"
              className="relative w-9 h-9 rounded-full flex items-center justify-center transition-colors hover:bg-[#F3F4F6] dark:hover:bg-white/10"
            >
              <Bell className="w-5 h-5" strokeWidth={1.8} style={{ color: "var(--text-primary)" }} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#E10A2B] ring-2 ring-white dark:ring-[#1C1C1E]" />
              )}
            </button>
            <Link
              href={accountHref}
              aria-label="Profil"
              className="w-9 h-9 rounded-full flex items-center justify-center border transition-colors hover:border-[#E10A2B]/40 hover:bg-[#FFF0F2]"
              style={{
                borderColor: "var(--border)",
                background: "var(--surface-2)",
              }}
            >
              <UserIcon className="w-4.5 h-4.5" strokeWidth={1.8} style={{ color: "var(--text-primary)" }} />
            </Link>
          </div>
        </div>
      </header>

      <NotificationDrawer
        open={notifOpen}
        onClose={() => {
          setNotifOpen(false)
          setUnreadCount(0)
        }}
      />
    </>
  )
}
