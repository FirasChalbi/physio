// app/favoris/page.tsx — Favorites page matching the Life design
"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Heart, ShoppingBag, Trash2 } from "lucide-react"
import SiteHeader from "@/components/SiteHeader"
import Footer from "@/components/Footer"
import { MerchantDealCard, OfferDealCard, type MerchantCardData, type OfferCardData } from "@/components/LifeCards"

type Category = { _id: string; name: string; slug: string }

export default function FavorisPage() {
  const [offers, setOffers] = useState<OfferCardData[]>([])
  const [merchants, setMerchants] = useState<MerchantCardData[]>([])
  const [allMerchants, setAllMerchants] = useState<MerchantCardData[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [favSlugs, setFavSlugs] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const slugs: string[] = JSON.parse(localStorage.getItem("life_favorites") || "[]")
    setFavSlugs(slugs)
    if (slugs.length === 0) {
      setLoading(false)
      return
    }
    Promise.all([
      fetch("/api/offers").then((r) => r.json()),
      fetch("/api/merchants").then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
    ])
      .then(([allOffers, merch, cats]) => {
        const offerList = Array.isArray(allOffers) ? allOffers : []
        const merchList = Array.isArray(merch) ? merch : []
        const savedOffers = offerList.filter((o: OfferCardData) => slugs.includes(o.slug) || slugs.includes(o._id))
        const savedMerchants = merchList.filter((m: MerchantCardData) => slugs.includes(m.slug) || slugs.includes(m._id))
        const normalized = [...new Set(slugs.map((value) => [...savedOffers, ...savedMerchants].find((item) => item._id === value)?.slug || value))]
        localStorage.setItem("life_favorites", JSON.stringify(normalized))
        setFavSlugs(normalized)
        setOffers(savedOffers)
        setAllMerchants(merchList)
        setMerchants(savedMerchants)
        setCategories(Array.isArray(cats) ? cats : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const toggleFav = (slug: string) => {
    const updated = favSlugs.filter((s) => s !== slug)
    localStorage.setItem("life_favorites", JSON.stringify(updated))
    setFavSlugs(updated)
    setOffers((prev) => prev.filter((o) => o.slug !== slug))
    setMerchants((prev) => prev.filter((m) => m.slug !== slug))
  }

  const clearAll = () => {
    localStorage.setItem("life_favorites", JSON.stringify([]))
    setFavSlugs([])
    setOffers([])
    setMerchants([])
  }

  const totalSaved = offers.length + merchants.length
  const getCatName = (id: string) => categories.find((c) => c._id === id)?.name || "Bon plan"
  const getMerchName = (id: string) => allMerchants.find((m) => m._id === id)?.name || ""

  return (
    <div className="min-h-screen pb-24 md:pb-0 flex flex-col" style={{ background: "var(--surface-0)" }}>
      <SiteHeader
        title="Favoris"
        showBack
        rightSlot={
          totalSaved > 0 ? (
            <button
              onClick={clearAll}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#E10A2B] bg-[#FFF0F2] hover:bg-[#FFE1E6] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Tout effacer
            </button>
          ) : undefined
        }
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-4 py-6">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#E10A2B] mb-1">
              Votre sélection
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: "var(--text-primary)" }}>
              Mes favoris
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
              {loading
                ? "Chargement..."
                : `${totalSaved} coup${totalSaved > 1 ? "s" : ""} de cœur sauvegardé${totalSaved > 1 ? "s" : ""}`}
            </p>
          </div>
          {totalSaved > 0 && (
            <button
              onClick={clearAll}
              className="sm:hidden inline-flex items-center gap-1 text-xs font-semibold text-[#E10A2B]"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Effacer
            </button>
          )}
        </div>

        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {[1, 2, 3, 4].map((i) => (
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

        {!loading && totalSaved === 0 && (
          <div className="text-center py-20 px-4">
            <div className="w-20 h-20 rounded-2xl mx-auto mb-5 flex items-center justify-center bg-[#FFF0F2]">
              <Heart className="w-9 h-9 text-[#E10A2B]" strokeWidth={1.8} />
            </div>
            <h2 className="text-xl font-extrabold mb-2" style={{ color: "var(--text-primary)" }}>
              Aucun favori pour le moment
            </h2>
            <p className="text-sm max-w-xs mx-auto mb-6" style={{ color: "var(--text-secondary)" }}>
              Appuyez sur le cœur d&apos;une adresse ou d&apos;un bon plan pour le retrouver facilement ici.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-white bg-[#E10A2B] hover:bg-[#C20824] shadow-sm transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              Découvrir les adresses
            </Link>
          </div>
        )}

        {!loading && merchants.length > 0 && (
          <section className="mb-8">
            <h2 className="text-base sm:text-lg font-extrabold mb-3.5" style={{ color: "var(--text-primary)" }}>
              Adresses sauvegardées
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {merchants.map((m) => (
                <MerchantDealCard key={m._id} merchant={m} isFavorite onToggleFav={toggleFav} />
              ))}
            </div>
          </section>
        )}

        {!loading && offers.length > 0 && (
          <section>
            <h2 className="text-base sm:text-lg font-extrabold mb-3.5" style={{ color: "var(--text-primary)" }}>
              Bons plans sauvegardés
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {offers.map((o) => (
                <OfferDealCard
                  key={o._id}
                  offer={o}
                  categoryName={getCatName(o.categoryId)}
                  merchantName={getMerchName(o.merchantId)}
                  isFavorite
                  onToggleFav={toggleFav}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  )
}
