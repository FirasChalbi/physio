// app/page.tsx — Homepage redesigned to faithfully match the "Life" reference design
"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import {
  Search,
  Star,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
} from "lucide-react"
import CategoryIcon from "@/components/CategoryIcon"
import SiteHeader from "@/components/SiteHeader"
import CityPicker from "@/components/CityPicker"
import { merchantPriority, restaurantFirst, matchesCategory, matchesSearch, uniqueCategories, categoryKey } from "@/lib/category-match"
import VideoSlider from "@/components/VideoSlider"
import Footer from "@/components/Footer"
import {
  MerchantDealCard,
  OfferDealCard,
  type MerchantCardData,
  type OfferCardData,
} from "@/components/LifeCards"

type Category = { _id: string; name: string; slug: string; icon?: string }
type Offer = OfferCardData & { featured?: boolean }
type Merchant = MerchantCardData & { verified?: boolean; active?: boolean; rank?: number; user_reviews?: { reviewer_photo?: string }[] }

const CITIES = [
  { name: "Plaisir", slug: "plaisir" },
  { name: "Versailles", slug: "versailles" },
  { name: "Trappes", slug: "trappes" },
  { name: "Rambouillet", slug: "rambouillet" },
  { name: "Saint-Germain", slug: "saint-germain-en-laye" },
  { name: "Mantes-la-Jolie", slug: "mantes-la-jolie" },
]
const REGION = "Île-de-France"
const DEFAULT_HERO_IMAGE = "/life-terrace.webp"

const QUICK_CATEGORIES = [
  { name: "Restaurants", href: "/merchants?category=restaurant" },
  { name: "Hôtels", href: "/merchants?category=sejours" },
  { name: "Cafés", href: "/merchants?category=cafe" },
  { name: "Loisirs", href: "/merchants?category=loisirs" },
  { name: "Bien-être", href: "/merchants?category=bien-etre" },
  { name: "Autres", href: "/categories" },
]

const CATEGORY_TABS = [
  { name: "Restaurants", slug: "restaurant", match: /restau|cuisine|gastronomie|caf[ée]|bistro/i },
  { name: "Beauté & Bien-être", slug: "bien-etre", match: /beaut[ée]|sant[ée]|spa|bien-[êe]tre|wellness|soin/i },
  { name: "Sport & Fitness", slug: "sport", match: /sport|fitness|gym|musculation/i },
  { name: "Loisirs & Sorties", slug: "loisirs", match: /loisir|sortie|activit[ée]|famille|night/i },
]

function SkeletonCard() {
  return (
    <div
      className="rounded-2xl overflow-hidden border animate-pulse"
      style={{ background: "var(--card)", borderColor: "var(--card-border)" }}
    >
      <div className="aspect-[4/3] w-full" style={{ background: "var(--surface-2)" }} />
      <div className="p-3 space-y-2">
        <div className="h-3.5 w-3/4 rounded" style={{ background: "var(--surface-2)" }} />
        <div className="h-3 w-1/2 rounded" style={{ background: "var(--surface-2)" }} />
        <div className="flex justify-between pt-1">
          <div className="h-3 w-16 rounded" style={{ background: "var(--surface-2)" }} />
          <div className="h-3 w-12 rounded" style={{ background: "var(--surface-2)" }} />
        </div>
      </div>
    </div>
  )
}

export default function HomePage() {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [offers, setOffers] = useState<Offer[]>([])
  const [merchants, setMerchants] = useState<Merchant[]>([])
  const [loading, setLoading] = useState(true)
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([])

  // Hero search state
  const [searchQuery, setSearchQuery] = useState("")
  const [heroCity, setHeroCity] = useState(REGION)
  const [heroBgImage, setHeroBgImage] = useState(DEFAULT_HERO_IMAGE)
  const reduceMotion = useReducedMotion()

  // Filters
  const [activeCity, setActiveCity] = useState("all")
  const nearbyRailRef = useRef<HTMLDivElement>(null)
  const [nearbyScroll, setNearbyScroll] = useState({ previous: false, next: false })
  const [activeCategoryTab, setActiveCategoryTab] = useState("restaurant")
  const [allOffersCity, setAllOffersCity] = useState("all")
  const [allOffersCategory, setAllOffersCategory] = useState("all")

  const selectHeroCity = (city: string) => {
    setHeroCity(city)
    setActiveCity(CITIES.find(option => option.name === city)?.slug || "all")
  }

  useEffect(() => {
    Promise.all([
      fetch("/api/categories").then((r) => r.json()),
      fetch("/api/offers?status=active").then((r) => r.json()),
      fetch("/api/merchants").then((r) => r.json()),
    ])
      .then(([cats, offs, merch]) => {
        setCategories(Array.isArray(cats) ? restaurantFirst(cats) : [])
        setOffers(Array.isArray(offs) ? offs : [])
        setMerchants(Array.isArray(merch) ? merch : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))

    try {
      const favs = JSON.parse(localStorage.getItem("life_favorites") || "[]")
      setFavorites(new Set(Array.isArray(favs) ? favs : []))
    } catch { /* Storage may be disabled or corrupted. */ }
    try {
      const recent = JSON.parse(localStorage.getItem("life_recent") || "[]")
      setRecentlyViewed(Array.isArray(recent) ? recent : [])
    } catch { /* Storage may be disabled or corrupted. */ }
  }, [])

  const toggleFav = (slug: string) => {
    try {
      const raw = JSON.parse(localStorage.getItem("life_favorites") || "[]")
      const favs: string[] = Array.isArray(raw) ? raw : []
      const updated = favs.includes(slug) ? favs.filter((f) => f !== slug) : [...favs, slug]
      localStorage.setItem("life_favorites", JSON.stringify(updated))
      setFavorites(new Set(updated))
    } catch {
      setFavorites((prev) => {
        const next = new Set(prev)
        if (next.has(slug)) next.delete(slug)
        else next.add(slug)
        return next
      })
    }
  }

  const saveViewed = (slug: string) => {
    try {
      const raw = JSON.parse(localStorage.getItem("life_recent") || "[]")
      const existing: string[] = Array.isArray(raw) ? raw : []
      const updated = [slug, ...existing.filter((s) => s !== slug)].slice(0, 10)
      localStorage.setItem("life_recent", JSON.stringify(updated))
      setRecentlyViewed(updated)
    } catch { /* Storage may be disabled. */ }
  }

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const q = searchQuery.trim()
    if (heroCity !== REGION) {
      const params = new URLSearchParams({ city: heroCity })
      if (q) params.set("q", q)
      router.push(`/merchants?${params.toString()}`)
      return
    }
    if (q) {
      router.push(`/search?q=${encodeURIComponent(q)}`)
      return
    }
    router.push("/merchants")
  }

  const idStr = (id: unknown) => (typeof id === "string" ? id : String(id || ""))
  const getCategoryName = (id: string) => categories.find((c) => c._id === id)?.name || "Bon plan"
  const getMerchantName = (id: string) => merchants.find((m) => m._id === id)?.name || ""
  const getOfferCount = (merchantId: unknown) => offers.filter((o) => o.merchantId === idStr(merchantId)).length
  const getFromPrice = (merchantId: string) => {
    const prices = offers.filter((offer) => offer.merchantId === merchantId && offer.dealPrice > 0).map((offer) => offer.dealPrice)
    return prices.length ? Math.min(...prices) : undefined
  }
  const getMaxDiscount = (merchantId: unknown) => {
    const list = offers.filter((o) => o.merchantId === idStr(merchantId))
    if (list.length === 0) return null
    return Math.max(...list.map((o) => o.discountPercent))
  }

  const activeMerchants = useMemo(() => merchants.filter((m) => m.active !== false), [merchants])

  // Total reviews for the dark social proof banner
  const totalReviews = useMemo(() => {
    const sum = activeMerchants.reduce(
      (acc, m) => acc + (m.reviewCount || parseInt(m.review_count || "0") || 0),
      0
    )
    return sum
  }, [activeMerchants])

  const avgRating = useMemo(() => {
    const rated = activeMerchants
      .map((m) => m.rating || parseFloat(m.average_rating || "0"))
      .filter((n) => n > 0)
    if (rated.length === 0) return "—"
    const avg = rated.reduce((a, b) => a + b, 0) / rated.length
    return avg.toFixed(1).replace(".", ",")
  }, [activeMerchants])

  // Hero & promo images
  const cityHeroImages = useMemo(() => {
    if (heroCity === REGION) return [DEFAULT_HERO_IMAGE]
    const local = activeMerchants.filter(merchant => matchesSearch([merchant.city, merchant.municipality], heroCity))
    const ranked = [...local].sort((a, b) => Number(matchesCategory(b.categories, "restaurant")) - Number(matchesCategory(a.categories, "restaurant")) || merchantPriority(a) - merchantPriority(b))
    return [...new Set([...ranked.flatMap(merchant => [merchant.coverImage, ...(merchant.images || []).slice(0, 2)]).filter((src): src is string => Boolean(src)), DEFAULT_HERO_IMAGE])]
  }, [activeMerchants, heroCity])

  useEffect(() => {
    let cancelled = false
    let pending: HTMLImageElement | undefined
    function loadImage(index: number) {
      if (cancelled || index >= cityHeroImages.length) return
      const src = cityHeroImages[index]
      pending = new window.Image()
      pending.onload = () => { if (!cancelled) setHeroBgImage(src) }
      pending.onerror = () => loadImage(index + 1)
      pending.src = src
    }
    loadImage(0)
    return () => {
      cancelled = true
      if (pending) { pending.onload = null; pending.onerror = null }
    }
  }, [cityHeroImages])
  const promoImage = "/life-weekly.webp"
  const weeklyDiscount = Math.max(0, ...offers.map((offer) => offer.discountPercent || 0))

  // Filtered nearby merchants
  const activeCityData = CITIES.find((c) => c.slug === activeCity)
  const featuredIds = useMemo(() => new Set(offers.filter(offer => offer.featured).map(offer => offer.merchantId)), [offers])
  const nearbyMerchants = useMemo(() => {
    const base =
      activeCity === "all"
        ? [...activeMerchants]
        : activeMerchants.filter((m) => {
            return Boolean(activeCityData && matchesSearch([m.city, m.municipality], activeCityData.name))
          })
    return base.sort((a, b) => merchantPriority(a, featuredIds, a._id) - merchantPriority(b, featuredIds, b._id)).slice(0, 15)
  }, [activeMerchants, activeCity, activeCityData, featuredIds])

  const updateNearbyScroll = () => {
    const rail = nearbyRailRef.current
    if (!rail) return
    setNearbyScroll({ previous: rail.scrollLeft > 1, next: rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 1 })
  }

  useEffect(() => {
    const rail = nearbyRailRef.current
    if (!rail) return
    rail.scrollLeft = 0
    updateNearbyScroll()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(updateNearbyScroll)
    observer.observe(rail)
    return () => observer.disconnect()
  }, [activeCity, nearbyMerchants.length, loading])

  const scrollNearby = (direction: -1 | 1) => {
    const rail = nearbyRailRef.current
    if (rail) rail.scrollBy({ left: direction * rail.clientWidth, behavior: reduceMotion ? "instant" : "smooth" })
  }

  const videoMerchants = useMemo(() => {
    const order = ["la-trattoria-le-plessis-robinson", "levaldaoste-vaires-sur-marne"]
    const bySlug = order
      .map((slug) => activeMerchants.find((m) => m.slug === slug && Boolean(m.videoUrl)))
      .filter((m): m is Merchant => Boolean(m))
    return bySlug
  }, [activeMerchants])

  // Recommendations & popular
  const recMerchants = useMemo(
    () => activeMerchants.filter((m) => m.rank === 1).slice(0, 8),
    [activeMerchants]
  )
  const popularMerchants = useMemo(() => {
    const ranked = activeMerchants.filter((m) => m.rank === 2)
    if (ranked.length >= 4) return ranked.slice(0, 8)
    const byReviews = [...activeMerchants]
      .filter((m) => m.rank !== 1)
      .sort(
        (a, b) =>
          (parseInt(b.review_count || "0") || b.reviewCount || 0) -
          (parseInt(a.review_count || "0") || a.reviewCount || 0)
      )
    return [...ranked, ...byReviews.filter((m) => !ranked.some((r) => r._id === m._id))].slice(0, 8)
  }, [activeMerchants])

  // Category tab offers
  const activeCatTab = CATEGORY_TABS.find((t) => t.slug === activeCategoryTab) || CATEGORY_TABS[0]
  const categoryOffers = useMemo(() => {
    return offers
      .filter((o) => {
        const cat = categories.find((c) => c._id === o.categoryId)
        const merchant = activeMerchants.find(m => m._id === o.merchantId)
        return Boolean((cat && activeCatTab.match.test(cat.name)) || matchesCategory(merchant?.categories, activeCatTab.slug))
      })
      .slice(0, 8)
  }, [offers, categories, activeCatTab, activeMerchants])

  // All offers filters
  const uniqueCities = useMemo(
    () => Array.from(new Set(offers.map((o) => o.city).filter(Boolean))).sort(),
    [offers]
  )
  const filteredOffers = useMemo(() => {
    const chosenCategory = categories.find(c => c._id === allOffersCategory)
    const matchingIds = new Set(categories.filter(c => chosenCategory && categoryKey(c) === categoryKey(chosenCategory)).map(c => c._id))
    return offers.filter((o) => {
      const offerCity = (o.city || "").toLowerCase()
      const cityMatch =
        allOffersCity === "all" ||
        offerCity.includes(allOffersCity.toLowerCase()) ||
        (offerCity !== "" && allOffersCity.toLowerCase().includes(offerCity))
      const catMatch = allOffersCategory === "all" || o.categoryId === allOffersCategory || matchingIds.has(o.categoryId)
      return cityMatch && catMatch
    })
  }, [offers, allOffersCity, allOffersCategory, categories])

  const recentOffers = useMemo(
    () => recentlyViewed.map((s) => offers.find((o) => o.slug === s)).filter((o): o is Offer => Boolean(o)),
    [recentlyViewed, offers]
  )

  return (
    <div className="min-h-screen pb-24 md:pb-0" style={{ background: "var(--surface-0)" }}>
      {/* ═══════════ STICKY HEADER ═══════════ */}
      <SiteHeader />

      <main className="life-home max-w-7xl lg:max-w-[1440px] mx-auto lg:px-8 xl:px-10">
        <div className="relative lg:mt-5">
        {/* ═══════════ DARK SOCIAL-PROOF BANNER ═══════════ */}
        <section className="relative z-20 px-1 sm:px-4 pt-0 md:pt-3 -mb-6 lg:absolute lg:right-8 lg:bottom-8 lg:mb-0 lg:p-0 lg:w-[290px] xl:w-[320px]">
          <div className="rounded-[16px] bg-[#151515] text-white px-3 py-2.5 grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 shadow-sm overflow-hidden min-h-[48px] lg:grid-cols-[auto_1fr] lg:rounded-[20px] lg:px-4 lg:py-3 lg:gap-x-3 lg:gap-y-3 lg:bg-black/35 lg:backdrop-blur-md lg:border lg:border-white/20">
            <div className="min-w-0 lg:col-span-2">
              <p className="text-[15px] sm:text-base lg:text-lg font-bold leading-none tracking-tight mb-1">Life</p>
              <p className="text-[7.5px] sm:text-xs lg:text-[12px] text-white/85 leading-none whitespace-nowrap tracking-[-0.025em]">
                Les meilleures adresses en Île-de-France
              </p>
            </div>

            {/* Overlapping avatar stack */}
            <div className="flex items-center -space-x-[5px] shrink-0" aria-hidden="true" title="Illustration de la communauté Life">
              {[0, 1, 2, 3, 4].map((i) => (
                    <img
                      key={i}
                      src={`/life-person-${i + 1}.webp`}
                      alt=""
                      className="size-[26px] sm:size-9 rounded-full object-cover ring-1 ring-[#151515]"
                    />
                  ))}
            </div>

            {/* Rating summary */}
            <div className="flex flex-col items-end shrink-0">
              <div className="flex items-center gap-0.5 mb-0.5">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#F5B400] fill-[#F5B400]" />
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] sm:text-xs font-semibold text-white/90 whitespace-nowrap">
                  {totalReviews > 699 ? "+699" : totalReviews} avis
                </span>
                <span className="px-[4px] py-[2px] rounded-full border border-white/70 text-[9px] sm:text-[11px] font-medium text-white leading-none whitespace-nowrap">
                  {avgRating}/5
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════ ATMOSPHERIC PHOTO HERO + UNIFIED SEARCH PILL ═══════════ */}
        <section className="md:px-4 lg:px-0">
          <div className="relative min-h-[244px] sm:min-h-[354px] md:min-h-[404px] lg:min-h-[390px] xl:min-h-[410px] flex flex-col justify-between lg:justify-center px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16 pt-12 sm:pt-14 pb-5 sm:pb-8 lg:py-9">
            {/* The banner overlaps this photo; the photo itself fades into the page. */}
            <div className="life-hero-photo absolute inset-0 overflow-hidden md:rounded-t-3xl lg:rounded-[28px] pointer-events-none lg:!mask-none">
              <AnimatePresence initial={false}>
                <motion.img key={heroBgImage} src={heroBgImage} alt="" initial={{ opacity: 0 }} animate={{ opacity: 1, zIndex: 1 }} exit={{ opacity: 0, zIndex: 0 }} transition={{ duration: reduceMotion ? 0 : 0.5, ease: "easeInOut" }} className="absolute inset-0 h-full w-full object-cover object-center" />
              </AnimatePresence>
              <div className="absolute inset-0 z-[2]" style={{ background: "linear-gradient(95deg, rgba(17,18,22,0.68) 0%, rgba(17,18,22,0.38) 52%, rgba(17,18,22,0.04) 100%)" }} />
              <div className="life-hero-bottom-blur absolute inset-x-0 bottom-0 z-[3] h-14 sm:h-20 lg:hidden" />
            </div>

            {/* Copy */}
            <div className="relative z-10 max-w-[245px] sm:max-w-xl lg:max-w-[620px] px-2 sm:px-0">
              <div className="relative overflow-hidden h-4 sm:h-5 mb-1.5 lg:mb-4" aria-live="polite">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.p key={heroCity} initial={{ opacity: 0, y: reduceMotion ? 0 : 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.25 }} className="absolute inset-x-0 text-[10px] sm:text-xs font-semibold uppercase text-white/90">{heroCity}</motion.p>
                </AnimatePresence>
              </div>
              <h1 className="text-[21px] sm:text-4xl md:text-[44px] lg:text-[48px] xl:text-[54px] font-bold text-white leading-[1.08] lg:leading-[1.05] tracking-tight lg:tracking-[-0.045em]">
                Découvrez les meilleures adresses autour de vous
              </h1>
              <p className="text-[12px] sm:text-base lg:text-lg text-white/90 mt-2 lg:mt-5 max-w-md lg:max-w-lg leading-snug lg:leading-relaxed">
                Restaurants, hôtels, sorties, loisirs et bons plans.
              </p>
            </div>

            {/* Unified floating white search pill */}
            <form
              onSubmit={handleHeroSearch}
              className="relative z-10 mt-3 lg:mt-8 w-full max-w-2xl lg:max-w-[540px] xl:max-w-[620px] bg-[#faf9fb] rounded-full lg:rounded-2xl shadow-[0_7px_14px_rgba(0,0,0,0.40)] p-1 pl-3 lg:p-2 lg:pl-4 flex items-center gap-2 lg:gap-3 border border-black/5"
            >
              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                <button type="submit" aria-label="Rechercher" className="shrink-0 p-1 text-[#E10A2B]"><Search className="w-5 h-5" strokeWidth={2.2} /></button>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Que recherchez-vous ?"
                  className="w-full bg-transparent text-[12px] sm:text-sm lg:text-base text-[#111216] placeholder:text-[#6B7280] outline-none py-2"
                />
              </div>

              <div className="h-6 w-px bg-black/12 shrink-0" />

              <CityPicker value={heroCity} options={[REGION, ...CITIES.map(city => city.name)]} onChange={selectHeroCity} />

              <button
                type="submit"
                className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 lg:px-6 lg:py-3.5 rounded-full lg:rounded-xl bg-[#E10A2B] hover:bg-[#C20824] text-white text-sm font-semibold transition-colors shrink-0"
              >
                Rechercher
              </button>
            </form>
          </div>
        </section>
        </div>

        {/* ═══════════ CATEGORY ICON TILES ROW ═══════════ */}
        <section className="px-3 sm:px-4 pt-3 pb-3 lg:px-0 lg:pt-5 lg:pb-7">
          <div className="grid grid-cols-6 gap-2 sm:gap-3.5 md:gap-5 lg:gap-3 max-w-4xl lg:max-w-none mx-auto">
            {QUICK_CATEGORIES.map(({ name, href }) => (
              <Link
                key={name}
                href={href}
                className="group flex flex-col items-center justify-center gap-1.5 lg:gap-2 rounded-2xl bg-[#FFF4F5] dark:bg-[#E10A2B]/15 min-h-[62px] lg:min-h-[84px] px-0.5 py-2 lg:py-3 transition-all active:scale-95 lg:hover:-translate-y-0.5 lg:hover:bg-[#FFE6EA] dark:lg:hover:bg-[#E10A2B]/25"
              >
                <div className="flex items-center justify-center">
                  <CategoryIcon label={name} className="size-10 sm:size-12 lg:size-14" />
                </div>
                <span
                  className="text-[9px] sm:text-xs lg:text-sm lg:font-semibold font-medium text-center leading-tight line-clamp-1"
                  style={{ color: "var(--text-primary)" }}
                >
                  {name}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* ═══════════ BONS PLANS PRÈS DE VOUS ═══════════ */}
        <section className="px-3 sm:px-4 lg:px-0 mb-3 sm:mb-7 lg:mb-10">
          <div className="flex items-center justify-between mb-2 lg:mb-4">
            <h2
              className="text-lg sm:text-2xl lg:text-[30px] font-extrabold tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              Bons plans près de vous
            </h2>
            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden md:flex items-center gap-2">
                <button type="button" aria-label="Voir les adresses précédentes" onClick={() => scrollNearby(-1)} disabled={!nearbyScroll.previous} className="flex size-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--text-primary)] transition-colors hover:text-[#E10A2B] disabled:opacity-35 disabled:cursor-not-allowed"><ChevronLeft className="size-5" /></button>
                <button type="button" aria-label="Voir les adresses suivantes" onClick={() => scrollNearby(1)} disabled={!nearbyScroll.next} className="flex size-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--text-primary)] transition-colors hover:text-[#E10A2B] disabled:opacity-35 disabled:cursor-not-allowed"><ChevronRight className="size-5" /></button>
              </div>
              <Link href={activeCityData ? `/merchants?city=${encodeURIComponent(activeCityData.name)}` : "/merchants"} className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#E10A2B] hover:text-[#C20824]">
                Voir tout <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* City filter pills */}
          <div className="flex gap-1.5 lg:gap-2 overflow-x-auto pb-2.5 lg:pb-5 scrollbar-hide -mx-3 px-3 sm:mx-0 sm:px-0">
            <button
              onClick={() => selectHeroCity(REGION)}
              className={`shrink-0 px-3 py-1.5 lg:px-4 lg:py-2 rounded-full text-[11px] sm:text-sm font-semibold transition-all ${
                activeCity === "all"
                  ? "bg-[#E10A2B] text-white shadow-sm"
                  : "hover:bg-[#FFF0F2] hover:text-[#E10A2B]"
              }`}
              style={
                activeCity !== "all"
                  ? { background: "var(--surface-2)", color: "var(--text-primary)" }
                  : undefined
              }
            >
              Tout
            </button>
            {CITIES.map((city) => {
              const active = activeCity === city.slug
              return (
                <button
                  key={city.slug}
                  onClick={() => selectHeroCity(city.name)}
                  className={`shrink-0 px-3 py-1.5 lg:px-4 lg:py-2 rounded-full text-[11px] sm:text-sm font-semibold transition-all ${
                    active
                      ? "bg-[#E10A2B] text-white shadow-sm"
                      : "hover:bg-[#FFF0F2] hover:text-[#E10A2B]"
                  }`}
                  style={
                    !active
                      ? { background: "var(--surface-2)", color: "var(--text-primary)" }
                      : undefined
                  }
                >
                  {city.name}
                </button>
              )
            })}
          </div>

          {/* One swipeable row, with a small preview of the next card on mobile. */}
          {loading ? (
            <div className="life-nearby-rail grid grid-flow-col gap-3 sm:gap-4 lg:gap-5 overflow-hidden">
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : nearbyMerchants.length > 0 ? (
            <div ref={nearbyRailRef} onScroll={updateNearbyScroll} tabIndex={0} role="region" aria-label="Bons plans près de vous, défilement horizontal" className="life-nearby-rail grid grid-flow-col gap-3 sm:gap-4 lg:gap-5 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-2 outline-none focus-visible:ring-2 focus-visible:ring-[#E10A2B]/40">
              {nearbyMerchants.map((m) => (
                <MerchantDealCard
                  key={m._id}
                  merchant={m}
                  isFavorite={favorites.has(m.slug)}
                  onToggleFav={toggleFav}
                  maxDiscount={getMaxDiscount(m._id)}
                  offerCount={getOfferCount(m._id)}
                  fromPrice={getFromPrice(m._id)}
                  className="snap-start"
                />
              ))}
            </div>
          ) : (
            <div
              className="rounded-2xl border py-10 text-center"
              style={{ background: "var(--surface-2)", borderColor: "var(--border)" }}
            >
              <p className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
                Aucune adresse trouvée dans cette ville pour le moment.
              </p>
              <button
                onClick={() => selectHeroCity(REGION)}
                className="mt-2 text-xs font-bold text-[#E10A2B] hover:underline"
              >
                Voir toutes les villes
              </button>
            </div>
          )}
        </section>

        {/* ═══════════ CRIMSON PROMO BANNER ═══════════ */}
        <section className="px-3 sm:px-4 lg:px-0 mb-9 lg:mb-14">
          <Link
            href="/offers?sort=discount"
                className="group relative flex items-center justify-between gap-2 rounded-xl sm:rounded-2xl lg:rounded-[24px] overflow-hidden px-3 sm:px-8 lg:px-10 py-3 sm:py-7 lg:py-10 lg:min-h-[230px] shadow-sm transition-transform active:scale-[0.99]"
            style={{
              background: "linear-gradient(110deg, #9E041B 0%, #D90429 55%, #B80620 100%)",
            }}
          >
            <div className="relative z-10 w-[53%] max-w-md">
              <h2 className="text-[16px] sm:text-2xl md:text-3xl font-extrabold text-white leading-tight">
                Les meilleurs bons plans de la semaine
              </h2>
              <p className="text-[10px] sm:text-sm text-white/90 mt-1 leading-snug">
                {weeklyDiscount > 0 ? `Jusqu’à -${weeklyDiscount} % sur une sélection d’adresses.` : "Découvrez les offres de restaurants, hôtels et activités."}
              </p>
              <span className="inline-flex items-center gap-1.5 mt-2 px-3 py-1.5 rounded-full bg-white text-[#E10A2B] text-[10px] sm:text-sm font-bold shadow-sm transition-transform group-hover:translate-x-0.5">
                Voir les offres
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* Right visual cutout */}
            <div className="absolute inset-y-0 right-0 w-[50%] sm:w-[45%]">
              <div className="absolute inset-0 overflow-hidden rounded-l-[55%]">
                <img
                  src={promoImage}
                  alt="Offre de la semaine"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </div>
          </Link>
        </section>

        {!loading && videoMerchants.length > 0 && <section className="px-3 sm:px-4 lg:px-0 mb-8 lg:mb-14">
          <h2 className="text-lg sm:text-xl font-extrabold tracking-tight" style={{ color: "var(--text-primary)" }}>Nouveautés sur Life</h2>
          <p className="mt-1 mb-4 text-xs sm:text-sm" style={{ color: "var(--text-secondary)" }}>On visite pour vous les adresses les mieux notées de l’application.</p>
          <VideoSlider merchants={videoMerchants} favorites={favorites} onToggleFav={toggleFav} />
        </section>}

        {/* ═══════════ NOS RECOMMANDATIONS ═══════════ */}
        {!loading && recMerchants.length > 0 && (
          <section className="px-3 sm:px-4 mb-9">
            <div className="flex items-center justify-between mb-3.5">
              <h2
                className="text-lg sm:text-xl font-extrabold tracking-tight"
                style={{ color: "var(--text-primary)" }}
              >
                Nos recommandations
              </h2>
              <Link
                href="/merchants"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#E10A2B]"
              >
                Voir tout
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {recMerchants.map((m) => (
                <MerchantDealCard
                  key={m._id}
                  merchant={m}
                  isFavorite={favorites.has(m.slug)}
                  onToggleFav={toggleFav}
                  maxDiscount={getMaxDiscount(m._id)}
                  offerCount={getOfferCount(m._id)}
                  fromPrice={getFromPrice(m._id)}
                />
              ))}
            </div>
          </section>
        )}

        {/* ═══════════ PAR CATÉGORIE ═══════════ */}
        {!loading && offers.length > 0 && (
          <section className="px-3 sm:px-4 mb-9">
            <div className="flex items-center justify-between mb-3">
              <h2
                className="text-lg sm:text-xl font-extrabold tracking-tight"
                style={{ color: "var(--text-primary)" }}
              >
                Offres par catégorie
              </h2>
              <Link
                href={`/offers?category=${activeCategoryTab}`}
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#E10A2B]"
              >
                Voir tout
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-3.5 scrollbar-hide -mx-3 px-3 sm:mx-0 sm:px-0">
              {CATEGORY_TABS.map((tab) => {
                const active = activeCategoryTab === tab.slug
                return (
                  <button
                    key={tab.slug}
                    onClick={() => setActiveCategoryTab(tab.slug)}
                    className={`shrink-0 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                      active
                        ? "bg-[#E10A2B] text-white shadow-sm"
                        : "hover:bg-[#FFF0F2] hover:text-[#E10A2B]"
                    }`}
                    style={
                      !active
                        ? { background: "var(--surface-2)", color: "var(--text-primary)" }
                        : undefined
                    }
                  >
                    {tab.name}
                  </button>
                )
              })}
            </div>
            {categoryOffers.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {categoryOffers.map((o) => (
                  <OfferDealCard
                    key={o._id}
                    offer={o}
                    categoryName={getCategoryName(o.categoryId)}
                    merchantName={getMerchantName(o.merchantId)}
                    isFavorite={favorites.has(o.slug)}
                    onToggleFav={toggleFav}
                    onClick={() => saveViewed(o.slug)}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm py-6 text-center" style={{ color: "var(--text-secondary)" }}>
                Aucune offre dans cette catégorie pour le moment.
              </p>
            )}
          </section>
        )}

        {/* ═══════════ EXPLORER PAR VILLE ═══════════ */}
        {!loading && (
          <section className="px-3 sm:px-4 mb-9">
            <h2
              className="text-lg sm:text-xl font-extrabold tracking-tight mb-3.5"
              style={{ color: "var(--text-primary)" }}
            >
              Explorer par ville
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {CITIES.slice(0, 4).map((city) => {
                const matchOffer = offers.find(
                  (o) => (o.city || "").toLowerCase() === city.name.toLowerCase()
                )
                const matchMerch = activeMerchants.find(
                  (m) => (m.city || "").toLowerCase() === city.name.toLowerCase()
                )
                const bg = matchOffer?.coverImage || matchMerch?.coverImage || DEFAULT_HERO_IMAGE
                return (
                  <Link
                    key={city.slug}
                    href={`/offers?city=${encodeURIComponent(city.name)}`}
                    className="group relative h-28 sm:h-36 rounded-2xl overflow-hidden shadow-sm active:scale-[0.98] transition-transform"
                  >
                    <img
                      src={bg}
                      alt={city.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                    <div className="relative z-10 h-full p-4 flex flex-col justify-end">
                      <span className="text-[10.5px] font-semibold text-[#FF8A9E]">
                        Bons plans à
                      </span>
                      <h3 className="text-base sm:text-xl font-extrabold text-white leading-tight">
                        {city.name}
                      </h3>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        )}

        {/* ═══════════ LES PLUS POPULAIRES ═══════════ */}
        {!loading && popularMerchants.length > 0 && (
          <section className="px-3 sm:px-4 mb-9">
            <div className="flex items-center justify-between mb-3.5">
              <h2
                className="text-lg sm:text-xl font-extrabold tracking-tight"
                style={{ color: "var(--text-primary)" }}
              >
                Les plus populaires
              </h2>
              <Link
                href="/merchants?sort=popular"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#E10A2B]"
              >
                Voir tout
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {popularMerchants.map((m) => (
                <MerchantDealCard
                  key={m._id}
                  merchant={m}
                  isFavorite={favorites.has(m.slug)}
                  onToggleFav={toggleFav}
                  maxDiscount={getMaxDiscount(m._id)}
                  offerCount={getOfferCount(m._id)}
                  fromPrice={getFromPrice(m._id)}
                />
              ))}
            </div>
          </section>
        )}

        {/* ═══════════ RÉCEMMENT CONSULTÉES ═══════════ */}
        {!loading && recentOffers.length > 0 && (
          <section className="px-3 sm:px-4 mb-9">
            <h2
              className="text-lg sm:text-xl font-extrabold tracking-tight mb-3.5"
              style={{ color: "var(--text-primary)" }}
            >
              Récemment consultées
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {recentOffers.slice(0, 4).map((o) => (
                <OfferDealCard
                  key={o._id}
                  offer={o}
                  categoryName={getCategoryName(o.categoryId)}
                  merchantName={getMerchantName(o.merchantId)}
                  isFavorite={favorites.has(o.slug)}
                  onToggleFav={toggleFav}
                  onClick={() => saveViewed(o.slug)}
                />
              ))}
            </div>
          </section>
        )}

        {/* ═══════════ TOUTES LES OFFRES ═══════════ */}
        {!loading && offers.length > 0 && (
          <section className="px-3 sm:px-4 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2
                className="text-lg sm:text-xl font-extrabold tracking-tight"
                style={{ color: "var(--text-primary)" }}
              >
                Toutes les offres
              </h2>
              <span className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                {filteredOffers.length} offre{filteredOffers.length > 1 ? "s" : ""}
              </span>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-3 px-3 sm:mx-0 sm:px-0">
                <button
                  onClick={() => setAllOffersCity("all")}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    allOffersCity === "all" ? "bg-[#E10A2B] text-white" : ""
                  }`}
                  style={
                    allOffersCity !== "all"
                      ? { background: "var(--surface-2)", color: "var(--text-primary)" }
                      : undefined
                  }
                >
                  Toutes les villes
                </button>
                {uniqueCities.map((c) => {
                  const active = allOffersCity === c.toLowerCase()
                  return (
                    <button
                      key={c}
                      onClick={() => setAllOffersCity(c.toLowerCase())}
                      className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        active ? "bg-[#E10A2B] text-white" : ""
                      }`}
                      style={
                        !active
                          ? { background: "var(--surface-2)", color: "var(--text-primary)" }
                          : undefined
                      }
                    >
                      {c}
                    </button>
                  )
                })}
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-3 px-3 sm:mx-0 sm:px-0">
                <button
                  onClick={() => setAllOffersCategory("all")}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    allOffersCategory === "all" ? "bg-[#111216] text-white" : ""
                  }`}
                  style={
                    allOffersCategory !== "all"
                      ? { background: "#FFF0F2", color: "#E10A2B" }
                      : undefined
                  }
                >
                  Toutes catégories
                </button>
                {uniqueCategories(categories).map((c) => {
                  const active = allOffersCategory === c._id
                  return (
                    <button
                      key={c._id}
                      onClick={() => setAllOffersCategory(c._id)}
                      className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        active ? "bg-[#111216] text-white" : ""
                      }`}
                      style={
                        !active
                          ? { background: "#FFF0F2", color: "#E10A2B" }
                          : undefined
                      }
                    >
                      {c.name}
                    </button>
                  )
                })}
              </div>
            </div>

            {filteredOffers.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {filteredOffers.map((o) => (
                  <OfferDealCard
                    key={o._id}
                    offer={o}
                    categoryName={getCategoryName(o.categoryId)}
                    merchantName={getMerchantName(o.merchantId)}
                    isFavorite={favorites.has(o.slug)}
                    onToggleFav={toggleFav}
                    onClick={() => saveViewed(o.slug)}
                  />
                ))}
              </div>
            ) : (
              <div
                className="rounded-2xl border py-14 text-center"
                style={{ background: "var(--surface-2)", borderColor: "var(--border)" }}
              >
                <ShoppingBag className="w-10 h-10 mx-auto mb-3 text-[#E10A2B]/50" />
                <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                  Aucune offre ne correspond à vos filtres
                </p>
              </div>
            )}
          </section>
        )}
      </main>

      <Footer />
    </div>
  )
}
