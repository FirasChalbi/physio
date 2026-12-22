import Link from "next/link"
import { ArrowUpRight, Instagram, MapPin } from "lucide-react"
import Logo from "@/components/Logo"

const exploreLinks = [
  { label: "Les bons plans", href: "/offers" },
  { label: "Les meilleures adresses", href: "/merchants" },
  { label: "Catégories", href: "/categories" },
  { label: "Carte", href: "/map" },
]

const accountLinks = [
  { label: "Mes favoris", href: "/favoris" },
  { label: "Mes réservations", href: "/reservations" },
  { label: "Mon profil", href: "/account" },
]

export default function Footer() {
  return (
    <footer
      className="mt-12 md:mt-16 border-t border-[var(--border)] bg-[var(--surface-2)]/65"
      style={{ color: "var(--text-primary)" }}
    >
      <div className="max-w-[1440px] mx-auto px-5 lg:px-8 xl:px-10 pt-8 md:pt-12 pb-5 md:pb-6">
        <div className="grid grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.05fr] gap-x-5 gap-y-8 md:gap-x-10 lg:gap-x-12">
          <div className="col-span-2 lg:col-span-1">
            <Logo size="lg" />
            <p className="text-base md:text-lg font-bold tracking-tight mt-4 max-w-xs leading-snug">
              Les meilleures adresses autour de vous.
            </p>
            <p className="text-sm mt-2 leading-relaxed max-w-xs text-[var(--text-secondary)]">
              Restaurants, hôtels, sorties, loisirs et bien-être en Île-de-France.
            </p>
            <Link
              href="/map"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#E10A2B] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#C20824] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10A2B]"
            >
              <MapPin className="size-4" aria-hidden="true" /> Explorer la carte <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <nav aria-label="Explorer Life" className="min-w-0">
            <h2 className="text-sm font-bold mb-4">Explorer</h2>
            <ul className="space-y-3.5 text-sm text-[var(--text-secondary)]">
              {exploreLinks.map(({ label, href }) => <li key={href}><Link href={href} className="transition-colors hover:text-[#E10A2B] focus-visible:text-[#E10A2B]">{label}</Link></li>)}
            </ul>
          </nav>

          <nav aria-label="Mon espace Life" className="min-w-0">
            <h2 className="text-sm font-bold mb-4">Mon espace</h2>
            <ul className="space-y-3.5 text-sm text-[var(--text-secondary)]">
              {accountLinks.map(({ label, href }) => <li key={href}><Link href={href} className="transition-colors hover:text-[#E10A2B] focus-visible:text-[#E10A2B]">{label}</Link></li>)}
            </ul>
          </nav>

          <div className="col-span-2 lg:col-span-1">
            <h2 className="text-sm font-bold mb-4">Suivez Life</h2>
            <a href="https://www.instagram.com/life.app.fr/" target="_blank" rel="noopener noreferrer" aria-label="Suivre Life sur Instagram" className="group flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 transition-colors hover:border-[#E10A2B]/35 focus-visible:outline-2 focus-visible:outline-[#E10A2B]">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F2] text-[#E10A2B] dark:bg-[#E10A2B]/15"><Instagram className="size-5" aria-hidden="true" /></span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">Instagram</span><span className="block text-xs text-[var(--text-secondary)] mt-0.5">@life.app.fr</span></span>
              <ArrowUpRight className="size-4 shrink-0 text-[var(--text-secondary)] transition-colors group-hover:text-[#E10A2B]" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-8 md:mt-10 pt-5 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[var(--text-secondary)]">
            © {new Date().getFullYear()} Life. Tous droits réservés.
          </p>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E10A2B]">
            <MapPin className="size-3.5" aria-hidden="true" /> Île-de-France
          </span>
        </div>
      </div>
    </footer>
  )
}
