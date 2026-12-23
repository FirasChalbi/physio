// components/BottomNav.tsx — Shared mobile bottom navigation (Life design)
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
    Heart,
    Map,
    CalendarDays,
    User as UserIcon,
} from "lucide-react"
import { LifeHomeIcon } from "@/components/LifeIcons"

export default function BottomNav() {
    const pathname = usePathname()

    // Hide on admin/dashboard routes
    if (pathname?.startsWith("/admin")) return null

    const isActive = (href: string) => {
        if (href === "/") return pathname === "/" || ["/offers", "/merchants", "/categories", "/search"].some((route) => pathname === route || pathname?.startsWith(`${route}/`))
        if (href === "/account") return pathname === "/login" || pathname?.startsWith(href)
        return pathname === href || pathname?.startsWith(`${href}/`)
    }

    const items = [
        { href: "/", label: "Accueil", icon: LifeHomeIcon },
        { href: "/favoris", label: "Favoris", icon: Heart },
        { href: "/map", label: "Carte", icon: Map },
        { href: "/reservations", label: "Réservation", icon: CalendarDays },
        { href: "/account", label: "Profil", icon: UserIcon },
    ]

    return (
        <nav
            className="fixed bottom-0 left-0 right-0 z-50 border-t md:hidden"
            style={{
                background: "var(--header-bg)",
                backdropFilter: "blur(16px)",
                borderColor: "var(--border)",
                boxShadow: "0 -4px 20px rgba(17, 18, 22, 0.05)",
            }}
        >
            <div className="grid grid-cols-5 px-1 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
                {items.map(({ href, label, icon: Icon }) => {
                    const active = isActive(href)
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={active ? "page" : undefined}
                            className={`relative flex flex-col items-center gap-1 px-1 py-1 min-h-11 transition-colors ${href === "/map" ? "-mt-5" : ""}`}
                        >
                            {href === "/map" ? <span className="flex size-12 shrink-0 items-center justify-center rounded-full text-white shadow-lg" style={{ background: active ? "linear-gradient(135deg,#CC2444,#AA1D38)" : "linear-gradient(135deg,#FF2D55,#CC2444)", boxShadow: "0 4px 20px rgba(255,45,85,.3)" }}><Map className="size-6" strokeWidth={2} /></span> : <Icon
                                className={`w-6 h-6 transition-colors ${active ? "text-[#E10A2B]" : "text-[#111216] dark:text-[#E0E0E5]"}`}
                                fill={active && href === "/" ? "#E10A2B" : active && href === "/favoris" ? "#E10A2B" : "none"}
                                strokeWidth={active ? 2.2 : 1.8}
                            />}
                            <span
                                className={`text-[10.5px] leading-none transition-colors ${
                                    active
                                        ? "font-semibold text-[#E10A2B]"
                                        : "font-medium text-[#111216] dark:text-[#E0E0E5]"
                                }`}
                            >
                                {label}
                            </span>
                            <span className={`mt-0.5 h-[2.5px] w-7 rounded-full ${active ? "bg-[#E10A2B]" : "bg-transparent"}`} aria-hidden="true" />
                        </Link>
                    )
                })}
            </div>
        </nav>
    )
}
