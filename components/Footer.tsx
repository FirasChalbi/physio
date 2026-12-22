// components/Footer.tsx — Site-wide footer matching the Life design
"use client"

import Link from "next/link"
import { Instagram } from "lucide-react"
import Logo from "@/components/Logo"

const footerLinks = [
  { label: "Accueil", href: "/" },
  { label: "Offres", href: "/offers" },
  { label: "Marchands", href: "/merchants" },
  { label: "Catégories", href: "/categories" },
  { label: "Carte", href: "/map" },
  { label: "Favoris", href: "/favoris" },
  { label: "Réservations", href: "/reservations" },
  { label: "Profil", href: "/account" },
]

export default function Footer() {
  return (
    <footer
      className="mt-12 pb-24 md:pb-8"
      style={{ background: "var(--surface-0)", borderTop: "1px solid var(--border)" }}
    >
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-10">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <Logo size="md" />
            <p className="text-xs mt-2 leading-relaxed max-w-xs" style={{ color: "var(--text-secondary)" }}>
              Les meilleures adresses et bons plans en Île-de-France : restaurants, hôtels, sorties, loisirs et bien-être.
            </p>
          </div>
          <a
            href="https://www.instagram.com/life.app.fr/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram Life"
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-transform hover:scale-110 active:scale-95"
            style={{ background: "#FFF0F2", color: "#E10A2B" }}
          >
            <Instagram className="w-4 h-4" />
          </a>
        </div>

        <nav className="flex flex-wrap gap-x-5 gap-y-2 mb-7">
          {footerLinks.map(({ label, href }) => (
            <Link
              key={label}
              href={href}
              className="text-xs font-medium transition-colors hover:text-[#E10A2B]"
              style={{ color: "var(--text-secondary)" }}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div
          className="pt-5 flex items-center justify-between"
          style={{ borderTop: "1px solid var(--border)" }}
        >
          <p className="text-[11px]" style={{ color: "var(--text-tertiary)" }}>
            © {new Date().getFullYear()} Life. Tous droits réservés.
          </p>
          <span className="text-[11px] font-semibold text-[#E10A2B]">
            Île-de-France
          </span>
        </div>
      </div>
    </footer>
  )
}
