// app/offers/page.tsx — Offers listing page matching the Life design
"use client"

import { Suspense, useEffect, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Search, SlidersHorizontal, X, Tag, ArrowRight } from "lucide-react"
import SiteHeader from "@/components/SiteHeader"
import Footer from "@/components/Footer"
import { matchesCategory, matchesSearch, restaurantFirst, merchantPriority, uniqueCategories, categoryKey } from "@/lib/category-match"
import {
  OfferDealCard,
  MerchantDealCard,
  type OfferCardData,
  type MerchantCardData,
} from "@/components/LifeCards"

type Category = { _id: string; name: string; slug: string }
type Offer = OfferCardData & { featured?: boolean }
type Merchant = MerchantCardData

const CITIES = [
  "Versailles",
  "Saint-Germain-en-Laye",
  "Poissy",
  "Mantes-la-Jolie",
  "Rambouillet",
  "Les Mureaux",
  "Sartrouville",
  "Plaisir",
  "Trappes",
  "Conflans-Sainte-Honorine",
  "Vélizy-Villacoublay",
  "Élancourt",
]

function OffersContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const [categories, setCategories] = useState<Category[]>([])
  const [offers, setOffers] = useState<Offer[]>([])
  const [merchants, setMerchants] = useState<Merchant[]>([])
  const [loading, setLoading] = useState(true)
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const [searchQ, setSearchQ] = useState(searchParams.get("q") || "")
  const [selCat, setSelCat] = useState(searchParams.get("category") || searchParams.get("cat") || "")
  const [selCity, setSelCity] = useState(searchParams.get("city") || "")
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [sortBy, setSortBy] = useState<"newest" | "price_asc" | "price_desc" | "rating" | "discount">(
    (searchParams.get("sort") as "newest" | "price_asc" | "price_desc" | "rating" | "discount") || "newest"
  )

  useEffect(() => {
    Promise.all([
      fetch("/api/categories").then((r) => r.json()),
      fetch("/api/offers?status=active").then((r) => r.json()),
      fetch("/api/merchants").then((r) => r.json()),
    ])
      .then(([cats, offs, merch]) => {
        const catArr: Category[] = Array.isArray(cats) ? cats : []
        setCategories(restaurantFirst(catArr))
        setOffers(Array.isArray(offs) ? offs : [])
        setMerchants(Array.isArray(merch) ? merch : [])
        const slugParam = searchParams.get("category") || searchParams.get("cat")
        if (slugParam) {
          const found = catArr.find((c) => c.slug === slugParam || c._id === slugParam)
          if (found) setSelCat(found._id)
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))

    const favs: string[] = JSON.parse(localStorage.getItem("life_favorites") || "[]")
    setFavorites(new Set(favs))
  }, [])

  const toggleFav = (slug: string) => {
    const favs: string[] = JSON.parse(localStorage.getItem("life_favorites") || "[]")
    const updated = favs.includes(slug) ? favs.filter((f) => f !== slug) : [...favs, slug]
    localStorage.setItem("life_favorites", JSON.stringify(updated))
    setFavorites(new Set(updated))
  }

  const selectedCategory = categories.find((c) => c._id === selCat || c.slug === selCat)

  useEffect(() => {
    if (loading) return
    const params = new URLSearchParams()
    if (searchQ) params.set("q", searchQ)
    if (selCat && selectedCategory) params.set("category", selectedCategory.slug)
    else if (selCat) params.set("category", selCat)
    if (selCity) params.set("city", selCity)
    if (sortBy !== "newest") params.set("sort", sortBy)
    if (searchParams.get("featured") === "1") params.set("featured", "1")
    const qs = params.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }, [searchQ, selCat, selCity, sortBy, selectedCategory, loading, pathname, router])

  const getMerchantName = (id: string) => merchants.find((m) => m._id === id)?.name || ""
  const getCategoryName = (id: string) => categories.find((c) => c._id === id)?.name || "Bon plan"

  let filtered = offers
  if (searchQ) {
    filtered = filtered.filter(
      (o) => matchesSearch([o.title, o.shortDescription, o.city, getMerchantName(o.merchantId), getCategoryName(o.categoryId)], searchQ)
    )
  }
  if (selCat) {
    filtered = filtered.filter((o) => {
      const merchant = merchants.find(m => m._id === o.merchantId)
      const category = categories.find(c => c._id === o.categoryId)
      return o.categoryId === (selectedCategory?._id || selCat) || matchesCategory([category?.name || "", category?.slug || "", ...(merchant?.categories || [])], selectedCategory?.name || selCat)
    })
  }
  if (selCity) {
    filtered = filtered.filter(
      (o) =>
        o.city.toLowerCase().includes(selCity.toLowerCase()) ||
        selCity.toLowerCase().includes(o.city.toLowerCase())
    )
  }
  if (searchParams.get("featured") === "1") filtered = filtered.filter((o) => o.featured)

  const featuredIds = new Set(offers.filter(o => o.featured).map(o => o.merchantId))
  const categoryMerchants =
    selCat
      ? merchants.filter((m) => m.active !== false && matchesCategory(m.categories, selectedCategory?.name || selCat) && (!selCity || matchesSearch([m.city, m.municipality], selCity)) && (!searchQ || matchesSearch([m.name, ...(m.categories || []), m.city], searchQ))).sort((a, b) => merchantPriority(a, featuredIds, a._id) - merchantPriority(b, featuredIds, b._id))
      : []

  filtered = [...filtered].sort((a, b) => {
    if (sortBy === "price_asc") return a.dealPrice - b.dealPrice
    if (sortBy === "price_desc") return b.dealPrice - a.dealPrice
    if (sortBy === "rating") return (b.rating || 0) - (a.rating || 0)
    if (sortBy === "discount") return (b.discountPercent || 0) - (a.discountPercent || 0)
    return Number(Boolean(b.featured)) - Number(Boolean(a.featured))
  })

  const activeFilters = [selCat, selCity, sortBy !== "newest" ? sortBy : ""].filter(Boolean).length

  return (
    <div className="min-h-screen pb-24 md:pb-0 flex flex-col" style={{ background: "var(--surface-0)" }}>
      <SiteHeader title="Bons plans" showBack />

      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-4 py-6">
        {/* Heading + Search pill */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#E10A2B] mb-1">
              Île-de-France
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: "var(--text-primary)" }}>
              {selectedCategory ? selectedCategory.name : "Tous les bons plans"}
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
              {filtered.length} offre{filtered.length !== 1 ? "s" : ""} disponible{filtered.length !== 1 ? "s" : ""}
              {selCity ? ` à ${selCity}` : ""}
            </p>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <div
              className="flex-1 md:w-80 flex items-center gap-2.5 px-4 py-2.5 rounded-full border"
              style={{
                background: "var(--card)",
                borderColor: "var(--border)",
                boxShadow: "var(--card-shadow)",
              }}
            >
              <Search className="w-4 h-4 text-[#E10A2B] shrink-0" />
              <input
                type="text"
                placeholder="Rechercher une offre..."
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                className="bg-transparent text-sm outline-none w-full"
                style={{ color: "var(--text-primary)" }}
              />
              {searchQ && (
                <button onClick={() => setSearchQ("")} aria-label="Effacer">
                  <X className="w-4 h-4" style={{ color: "var(--text-tertiary)" }} />
                </button>
              )}
            </div>

            <button
              onClick={() => setFiltersOpen((o) => !o)}
              className={`relative inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold border transition-colors ${
                filtersOpen ? "bg-[#E10A2B] text-white border-[#E10A2B]" : "hover:bg-[#FFF0F2] hover:text-[#E10A2B]"
              }`}
              style={
                !filtersOpen
                  ? { background: "var(--surface-2)", borderColor: "transparent", color: "var(--text-primary)" }
                  : undefined
              }
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Filtres</span>
              {activeFilters > 0 && (
                <span
                  className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                    filtersOpen ? "bg-white text-[#E10A2B]" : "bg-[#E10A2B] text-white"
                  }`}
                >
                  {activeFilters}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Quick category pills */}
        <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide -mx-3 px-3 sm:mx-0 sm:px-0">
          <button
            onClick={() => setSelCat("")}
            className={`shrink-0 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
              !selCat ? "bg-[#E10A2B] text-white shadow-sm" : "hover:bg-[#FFF0F2] hover:text-[#E10A2B]"
            }`}
            style={selCat ? { background: "var(--surface-2)", color: "var(--text-primary)" } : undefined}
          >
            Tout
          </button>
          {uniqueCategories(categories).map((c) => {
            const active = selectedCategory ? categoryKey(selectedCategory) === categoryKey(c) : false
            return (
              <button
                key={c._id}
                onClick={() => setSelCat(active ? "" : c._id)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                  active ? "bg-[#E10A2B] text-white shadow-sm" : "hover:bg-[#FFF0F2] hover:text-[#E10A2B]"
                }`}
                style={!active ? { background: "var(--surface-2)", color: "var(--text-primary)" } : undefined}
              >
                {c.name}
              </button>
            )
          })}
        </div>

        {/* Collapsible filter panel */}
        {filtersOpen && (
          <div
            className="rounded-2xl border p-4 sm:p-5 mb-6 space-y-4"
            style={{ background: "var(--card)", borderColor: "var(--card-border)", boxShadow: "var(--card-shadow)" }}
          >
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: "var(--text-secondary)" }}>
                Ville
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelCity("")}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    !selCity ? "bg-[#111216] text-white" : "hover:bg-[#FFF0F2] hover:text-[#E10A2B]"
                  }`}
                  style={selCity ? { background: "var(--surface-2)", color: "var(--text-primary)" } : undefined}
                >
                  Toutes
                </button>
                {CITIES.map((c) => {
                  const active = selCity.toLowerCase() === c.toLowerCase()
                  return (
                    <button
                      key={c}
                      onClick={() => setSelCity(active ? "" : c)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        active ? "bg-[#111216] text-white" : "hover:bg-[#FFF0F2] hover:text-[#E10A2B]"
                      }`}
                      style={!active ? { background: "var(--surface-2)", color: "var(--text-primary)" } : undefined}
                    >
                      {c}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: "var(--text-secondary)" }}>
                Trier par
              </p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ["newest", "Plus récent"],
                    ["discount", "Meilleure remise"],
                    ["price_asc", "Prix croissant"],
                    ["price_desc", "Prix décroissant"],
                    ["rating", "Mieux noté"],
                  ] as const
                ).map(([val, label]) => {
                  const active = sortBy === val
                  return (
                    <button
                      key={val}
                      onClick={() => setSortBy(val)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        active ? "bg-[#E10A2B] text-white" : "hover:bg-[#FFF0F2] hover:text-[#E10A2B]"
                      }`}
                      style={!active ? { background: "var(--surface-2)", color: "var(--text-primary)" } : undefined}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            </div>

            {activeFilters > 0 && (
              <button
                onClick={() => {
                  setSelCat("")
                  setSelCity("")
                  setSortBy("newest")
                }}
                className="text-xs font-bold text-[#E10A2B] hover:underline"
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl overflow-hidden border animate-pulse"
                style={{ background: "var(--card)", borderColor: "var(--card-border)" }}
              >
                <div className="aspect-[4/3]" style={{ background: "var(--surface-2)" }} />
                <div className="p-3 space-y-2">
                  <div className="h-3.5 w-3/4 rounded" style={{ background: "var(--surface-2)" }} />
                  <div className="h-3 w-1/2 rounded" style={{ background: "var(--surface-2)" }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Offers Grid */}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filtered.map((offer) => (
              <OfferDealCard
                key={offer._id}
                offer={offer}
                categoryName={getCategoryName(offer.categoryId)}
                merchantName={getMerchantName(offer.merchantId)}
                isFavorite={favorites.has(offer.slug)}
                onToggleFav={toggleFav}
              />
            ))}
          </div>
        )}

        {/* Related Merchants */}
        {!loading && categoryMerchants.length > 0 && (
          <section className="mt-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg sm:text-xl font-extrabold" style={{ color: "var(--text-primary)" }}>
                Adresses · {selectedCategory?.name || selCat}
              </h2>
              <Link
                href={`/merchants?category=${encodeURIComponent(selectedCategory?.slug || selCat)}`}
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#E10A2B]"
              >
                Voir tout
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {categoryMerchants.slice(0, 8).map((m) => (
                <MerchantDealCard
                  key={m._id}
                  merchant={m}
                  isFavorite={favorites.has(m.slug)}
                  onToggleFav={toggleFav}
                />
              ))}
            </div>
          </section>
        )}

        {/* Empty State */}
        {!loading && filtered.length === 0 && categoryMerchants.length === 0 && (
          <div className="text-center py-20 px-4">
            <div className="w-20 h-20 rounded-2xl mx-auto mb-5 flex items-center justify-center bg-[#FFF0F2]">
              <Tag className="w-9 h-9 text-[#E10A2B]" strokeWidth={1.8} />
            </div>
            <h2 className="text-xl font-extrabold mb-2" style={{ color: "var(--text-primary)" }}>
              Aucune offre trouvée
            </h2>
            <p className="text-sm max-w-xs mx-auto mb-6" style={{ color: "var(--text-secondary)" }}>
              Essayez de modifier vos filtres ou votre recherche.
            </p>
            <button
              onClick={() => {
                setSearchQ("")
                setSelCat("")
                setSelCity("")
                setSortBy("newest")
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-white bg-[#E10A2B] hover:bg-[#C20824] transition-colors"
            >
              Voir toutes les offres
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default function OffersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--surface-0)" }}>
          <div className="w-8 h-8 border-2 border-[#E10A2B] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <OffersContent />
    </Suspense>
  )
}
