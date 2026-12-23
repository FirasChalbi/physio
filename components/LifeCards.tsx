// components/LifeCards.tsx — Unified card components matching the Life reference design
"use client"

import Link from "next/link"
import { Star, Ticket, Tag, Heart, Martini } from "lucide-react"
import { RestaurantIcon, HotelIcon, CafeIcon } from "@/components/LifeIcons"
import ImageCarousel from "@/components/ImageCarousel"
import AnimatedHeart from "@/components/AnimatedHeart"

export function getCategoryIcon(label?: string) {
  const s = (label || "").toLowerCase()
  if (/restau|cuisine|gastronomie|bistro|pizza|burger/.test(s)) return RestaurantIcon
  if (/nightlife|cocktail|\bbar\b|\bpub\b|discoth[èe]que/.test(s)) return Martini
  if (/h[ôo]tel|s[ée]jour|h[ée]berg|cabane|nuit/.test(s)) return HotelIcon
  if (/caf[ée]|salon|brunch|boulanger|p[âa]tisser/.test(s)) return CafeIcon
  if (/spa|bien-[êe]tre|beaut[ée]|sant[ée]|massage|soin|coiff/.test(s)) return Heart
  if (/loisir|sortie|activit[ée]|famille|sport|fitness/.test(s)) return Ticket
  return Tag
}

function formatRating(val?: number | string) {
  const n = typeof val === "string" ? parseFloat(val.replace(",", ".")) : val
  if (!n || Number.isNaN(n)) return null
  return n.toFixed(1).replace(".", ",")
}

function formatPrice(price?: number | string | null) {
  const n = typeof price === "string" ? parseFloat(price.replace(",", ".")) : Number(price)
  if (!Number.isFinite(n)) return "0"
  return n.toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })
}

function shortCategory(label: string) {
  if (/restau|gastronom|bistro|brasserie/i.test(label)) return "Restaurant"
  if (/hébergement insolite|cabane/i.test(label)) return "Séjour insolite"
  return label
}

export interface MerchantCardData {
  _id: string
  name: string
  slug: string
  tag?: string
  logo?: string
  coverImage?: string
  city?: string
  municipality?: string
  images?: string[]
  categories?: string[]
  rating?: number
  reviewCount?: number
  average_rating?: string
  review_count?: string
  featured?: boolean
  videoUrl?: string
  viewCount?: number
  active?: boolean
  menu?: { price: number }[]
  services?: { price: number }[]
}

export function MerchantDealCard({
  merchant,
  isFavorite,
  onToggleFav,
  maxDiscount,
  offerCount,
  fromPrice,
  className = "",
}: {
  merchant: MerchantCardData
  isFavorite?: boolean
  onToggleFav?: (slug: string) => void
  maxDiscount?: number | null
  offerCount?: number
  fromPrice?: number
  className?: string
}) {
  const primaryCat = merchant.categories?.[0] || "Adresse"
  const CatIcon = getCategoryIcon(primaryCat)
  const ratingStr = formatRating(merchant.rating || merchant.average_rating)
  const reviews = merchant.reviewCount || parseInt(merchant.review_count || "0") || 0
  const imgs = [...new Set([merchant.coverImage || "", ...(Array.isArray(merchant.images) ? merchant.images : []), merchant.logo || ""].filter(Boolean))]
  const category = shortCategory(primaryCat)

  return (
    <Link
      href={`/merchants/${merchant.slug}`}
      className={`group min-w-0 flex flex-col rounded-xl sm:rounded-2xl overflow-hidden border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] ${className}`}
      style={{
        background: "var(--card)",
        borderColor: "var(--card-border)",
        boxShadow: "var(--card-shadow)",
      }}
    >
      {/* Image */}
      <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[12px] lg:rounded-t-2xl lg:rounded-b-none bg-[#F3F4F6]">
        {imgs.length > 0 ? (
          <ImageCarousel
            images={imgs}
            alt={merchant.name}
            showDots={false}
            showArrows={false}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#FFF0F2]">
            <CatIcon className="w-8 h-8 text-[#E10A2B]/40" />
          </div>
        )}
        {onToggleFav && (
          <AnimatedHeart className="absolute top-1.5 right-1.5 z-10" isLiked={Boolean(isFavorite)} onClick={() => onToggleFav(merchant.slug)} />
        )}
        {merchant.tag && <span className="absolute top-1.5 left-1.5 z-10 max-w-[75%] rounded-full bg-white/95 px-2 py-1 text-[9px] sm:text-xs font-bold leading-tight text-[#E10A2B] shadow-sm">{merchant.tag}</span>}

        {/* Bottom-left crimson category pill badge */}
        <span className="absolute bottom-1.5 left-1.5 lg:bottom-3 lg:left-3 z-10 inline-flex items-center gap-1 px-1.5 py-0.5 lg:px-2.5 lg:py-1 rounded-full text-[8px] sm:text-[10px] lg:text-xs font-medium leading-tight text-white bg-[#E10A2B] max-w-[85%]">
          <CatIcon className="size-2.5 shrink-0" />
          <span className="truncate">{category}</span>
        </span>
      </div>

      {/* Body */}
      <div className="p-2.5 sm:p-3.5 lg:p-4 flex flex-col flex-1">
        <h3
          className="text-[13.5px] sm:text-[15px] lg:text-base font-bold leading-tight line-clamp-1"
          title={merchant.name}
          style={{ color: "var(--text-primary)" }}
        >
          {merchant.name}
        </h3>
        <p
          className="text-[10px] sm:text-xs lg:text-sm mt-0.5 lg:mt-1.5 line-clamp-1"
          style={{ color: "var(--text-secondary)" }}
        >
          {primaryCat}{merchant.city || merchant.municipality ? ` · ${merchant.city || merchant.municipality}` : ""}
        </p>

        <div className="flex items-center justify-between gap-1 mt-auto pt-1.5 lg:pt-4">
          <div className="flex items-center gap-1 min-w-0">
            <Star className="w-3.5 h-3.5 text-[#F5B400] fill-[#F5B400] shrink-0" />
            <span className="text-xs lg:text-sm font-bold" style={{ color: "var(--text-primary)" }}>
              {ratingStr || "—"}
            </span>
            <span className="text-[10.5px] lg:text-xs truncate" style={{ color: "var(--text-secondary)" }}>
              ({reviews > 0 ? `${reviews} avis` : "nouveau"})
            </span>
          </div>

          {typeof fromPrice === "number" ? (
            <span className="text-[9px] shrink-0" style={{ color: "var(--text-secondary)" }}>Dès <strong className="text-[16px] sm:text-lg font-extrabold leading-none text-[#E10A2B]">{formatPrice(fromPrice)} €</strong></span>
          ) : maxDiscount && maxDiscount > 0 ? (
            <span className="text-xs font-extrabold text-[#E10A2B] shrink-0">
              -{maxDiscount}%
            </span>
          ) : offerCount && offerCount > 0 ? (
            <span className="text-[11px] font-bold text-[#E10A2B] shrink-0">
              {offerCount} offre{offerCount > 1 ? "s" : ""}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  )
}

export interface OfferCardData {
  _id: string
  title: string
  slug: string
  shortDescription?: string
  coverImage: string
  galleryImages?: string[]
  originalPrice: number
  dealPrice: number
  discountPercent: number
  rating?: number
  reviewCount?: number
  city: string
  merchantId: string
  categoryId: string
}

export function OfferDealCard({
  offer,
  categoryName,
  merchantName,
  isFavorite,
  onToggleFav,
  onClick,
  className = "",
}: {
  offer: OfferCardData
  categoryName?: string
  merchantName?: string
  isFavorite?: boolean
  onToggleFav?: (slug: string) => void
  onClick?: () => void
  className?: string
}) {
  const badgeLabel = categoryName || "Bon plan"
  const CatIcon = getCategoryIcon(badgeLabel)
  const ratingStr = formatRating(offer.rating)
  const imgs = [offer.coverImage, ...(Array.isArray(offer.galleryImages) ? offer.galleryImages : [])].filter(Boolean)

  return (
    <Link
      href={`/offers/${offer.slug}`}
      onClick={onClick}
      className={`group min-w-0 flex flex-col rounded-xl sm:rounded-2xl overflow-hidden border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] ${className}`}
      style={{
        background: "var(--card)",
        borderColor: "var(--card-border)",
        boxShadow: "var(--card-shadow)",
      }}
    >
      {/* Image */}
      <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[12px] lg:rounded-t-2xl lg:rounded-b-none bg-[#F3F4F6]">
        {imgs.length > 0 ? (
          <ImageCarousel
            images={imgs}
            alt={offer.title}
            showDots={false}
            showArrows={false}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#FFF0F2]">
            <CatIcon className="w-8 h-8 text-[#E10A2B]/40" />
          </div>
        )}

        {/* Discount badge top-left when > 0 */}
        {offer.discountPercent > 0 && (
          <span className="absolute top-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded-full text-[9px] font-bold text-white bg-black/65">
            -{offer.discountPercent}%
          </span>
        )}

        {onToggleFav && (
          <AnimatedHeart className="absolute top-1.5 right-1.5 z-10" isLiked={Boolean(isFavorite)} onClick={() => onToggleFav(offer.slug)} />
        )}

        {/* Bottom-left crimson category pill badge */}
        <span className="absolute bottom-1.5 left-1.5 lg:bottom-3 lg:left-3 z-10 inline-flex items-center gap-1 px-1.5 py-0.5 lg:px-2.5 lg:py-1 rounded-full text-[8px] sm:text-[10px] lg:text-xs font-medium leading-tight text-white bg-[#E10A2B] max-w-[85%]">
          <CatIcon className="size-2.5 shrink-0" />
          <span className="truncate">{shortCategory(badgeLabel)}</span>
        </span>
      </div>

      {/* Body */}
      <div className="p-2.5 sm:p-3.5 lg:p-4 flex flex-col flex-1">
        <h3
          className="text-[13.5px] sm:text-[15px] lg:text-base font-bold leading-tight line-clamp-2"
          style={{ color: "var(--text-primary)" }}
        >
          {offer.title}
        </h3>
        <p
          className="text-[11px] sm:text-xs lg:text-sm mt-0.5 lg:mt-1.5 line-clamp-1"
          style={{ color: "var(--text-secondary)" }}
        >
          {merchantName || badgeLabel}{offer.city ? ` · ${offer.city}` : ""}
        </p>

        <div className="flex items-center justify-between gap-1 mt-auto pt-2 lg:pt-4">
          <div className="flex items-center gap-1 min-w-0">
            <Star className="w-3.5 h-3.5 text-[#F5B400] fill-[#F5B400] shrink-0" />
            <span className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>
              {ratingStr || "—"}
            </span>
            <span className="text-[10.5px] truncate" style={{ color: "var(--text-secondary)" }}>
              ({offer.reviewCount || 0})
            </span>
          </div>

          <div className="flex items-baseline gap-1 shrink-0">
            <span className="text-[9px]" style={{ color: "var(--text-secondary)" }}>Dès</span>
            <span className="text-[16px] sm:text-lg leading-none font-extrabold text-[#E10A2B]">
              {formatPrice(offer.dealPrice)} €
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
