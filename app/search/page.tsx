// app/search/page.tsx — Full search results page matching the Life design
"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Search, ArrowRight } from "lucide-react"
import SiteHeader from "@/components/SiteHeader"
import Footer from "@/components/Footer"
import SearchAutocomplete from "@/components/SearchAutocomplete"
import { MerchantDealCard, OfferDealCard, type MerchantCardData, type OfferCardData } from "@/components/LifeCards"
import { matchesSearch, matchesSearchCategory, merchantPriority } from "@/lib/category-match"

function SearchContent() {
  const searchParams = useSearchParams()
  const q = searchParams.get("q") || ""
  const [merchants, setMerchants] = useState<MerchantCardData[]>([])
  const [offers, setOffers] = useState<OfferCardData[]>([])
  const [allMerchants, setAllMerchants] = useState<MerchantCardData[]>([])
  const [categories, setCategories] = useState<{ _id: string; name: string }[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [favorites, setFavorites] = useState<Set<string>>(new Set())

  useEffect(() => {
    const favs: string[] = JSON.parse(localStorage.getItem("life_favorites") || "[]")
    setFavorites(new Set(favs))
  }, [])

  useEffect(() => {
    if (!q.trim()) {
      setMerchants([])
      setOffers([])
      setTotal(0)
      setLoading(false)
      return
    }
    setLoading(true)
    let cancelled = false
    Promise.all([fetch("/api/merchants").then(r => r.json()), fetch("/api/offers?status=active").then(r => r.json()), fetch("/api/categories").then(r => r.json())])
      .then(([merchantData, offerData, categoryData]) => {
        if (cancelled) return
        const all: MerchantCardData[] = Array.isArray(merchantData) ? merchantData.filter(m => m.active !== false) : []
        const allOffers: (OfferCardData & { featured?: boolean })[] = Array.isArray(offerData) ? offerData : []
        const cats: { _id: string; name: string }[] = Array.isArray(categoryData) ? categoryData : []
        const featured = new Set(allOffers.filter(o => o.featured).map(o => o.merchantId))
        const merchantMatches = all.filter(m => matchesSearch([m.name, m.city, m.municipality, ...(m.categories || [])], q) || matchesSearchCategory(m.categories, q)).sort((a, b) => merchantPriority(a, featured, a._id) - merchantPriority(b, featured, b._id))
        const offerMatches = allOffers.filter(o => {
          const merchant = all.find(m => m._id === o.merchantId)
          const cat = cats.find(c => c._id === o.categoryId)
          return matchesSearch([o.title, o.shortDescription, o.city, merchant?.name, cat?.name, ...(merchant?.categories || [])], q) || matchesSearchCategory([cat?.name || "", ...(merchant?.categories || [])], q)
        }).sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
        setAllMerchants(all)
        setCategories(cats)
        setMerchants(merchantMatches)
        setOffers(offerMatches)
        setTotal(merchantMatches.length + offerMatches.length)
      })
      .catch(() => {
        if (cancelled) return
        setMerchants([])
        setOffers([])
        setTotal(0)
      })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [q])

  const toggleFav = (slug: string) => {
    const favs: string[] = JSON.parse(localStorage.getItem("life_favorites") || "[]")
    const updated = favs.includes(slug) ? favs.filter((f) => f !== slug) : [...favs, slug]
    localStorage.setItem("life_favorites", JSON.stringify(updated))
    setFavorites(new Set(updated))
  }

  return (
    <div className="min-h-screen pb-24 md:pb-0 flex flex-col" style={{ background: "var(--surface-0)" }}>
      <SiteHeader title="Recherche" showBack />

      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-4 py-6">
        <div className="max-w-2xl mb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#E10A2B] mb-1">
            Recherche
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-4" style={{ color: "var(--text-primary)" }}>
            {q ? `Résultats pour « ${q} »` : "Trouver une adresse"}
          </h1>
          <SearchAutocomplete
            key={q}
            initialQuery={q}
            idPrefix="search-page"
            variant="default"
            placeholders={["un restaurant", "un spa", "un hôtel", "un café", "un loisir"]}
          />
          {q && !loading && (
            <p className="text-xs sm:text-sm mt-3" style={{ color: "var(--text-secondary)" }}>
              {total} résultat{total !== 1 ? "s" : ""} trouvé{total !== 1 ? "s" : ""}
            </p>
          )}
        </div>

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

        {!loading && merchants.length > 0 && (<section className="mb-6"><h2 className="font-bold text-base mb-3">Adresses ({merchants.length})</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {merchants.map((m) => (
              <MerchantDealCard
                key={m._id}
                merchant={m}
                isFavorite={favorites.has(m.slug)}
                onToggleFav={toggleFav}
              />
            ))}
          </div></section>
        )}

        {!loading && offers.length > 0 && <section><h2 className="font-bold text-base mb-3">Bons plans ({offers.length})</h2><div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">{offers.map(offer => <OfferDealCard key={offer._id} offer={offer} merchantName={allMerchants.find(m => m._id === offer.merchantId)?.name} categoryName={categories.find(c => c._id === offer.categoryId)?.name} isFavorite={favorites.has(offer.slug)} onToggleFav={toggleFav} />)}</div></section>}

        {!loading && q && total === 0 && (
          <div className="text-center py-20 px-4">
            <div className="w-20 h-20 rounded-2xl mx-auto mb-5 flex items-center justify-center bg-[#FFF0F2]">
              <Search className="w-9 h-9 text-[#E10A2B]" strokeWidth={1.8} />
            </div>
            <h2 className="text-xl font-extrabold mb-2" style={{ color: "var(--text-primary)" }}>
              Aucun résultat
            </h2>
            <p className="text-sm max-w-xs mx-auto mb-6" style={{ color: "var(--text-secondary)" }}>
              Aucune adresse ne correspond à « {q} ». Essayez un autre mot-clé ou parcourez nos offres.
            </p>
            <Link
              href="/offers"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-white bg-[#E10A2B] hover:bg-[#C20824] transition-colors"
            >
              Voir toutes les offres
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {!loading && !q && (
          <div
            className="rounded-2xl border p-8 text-center"
            style={{ background: "var(--surface-2)", borderColor: "var(--border)" }}
          >
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Tapez un nom de restaurant, de ville ou d&apos;activité dans la barre de recherche ci-dessus.
            </p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--surface-0)" }}>
          <div className="w-8 h-8 border-2 border-[#E10A2B] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  )
}
