// app/merchants/[slug]/page.tsx — Server Component: fetches data & generates metadata
import { Metadata } from "next"
import { notFound } from "next/navigation"
import MerchantClient, { Merchant, Offer } from "./MerchantClient"
import connectDB from "@/lib/mongodb"
import { getMerchantModel, getOfferModel } from "@/lib/models"

async function getMerchant(slug: string): Promise<Merchant | null> {
  try {
    await connectDB()
    const merchant = await getMerchantModel().findOne({ slug }).lean()
    return merchant ? JSON.parse(JSON.stringify(merchant)) : null
  } catch {
    return null
  }
}

async function getOffers(merchantId: string): Promise<Offer[]> {
  try {
    await connectDB()
    const offers = await getOfferModel().find({ merchantId, status: "active" }).sort({ createdAt: -1 }).lean()
    return JSON.parse(JSON.stringify(offers))
  } catch {
    return []
  }
}

/* ─── generateMetadata ──────────────────────────────── */
export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params
  const merchant = await getMerchant(slug)
  if (!merchant) return { title: "Marchand introuvable — LifeDeal" }

  const aboutText = merchant.about || merchant.description || ""
  return {
    title: `${merchant.name} — LifeDeal`,
    description: aboutText || `${merchant.name} à ${merchant.city || "Yvelines"}. Réservez sur LifeDeal.`,
    openGraph: {
      title: `${merchant.name} — LifeDeal`,
      description: aboutText || `Découvrez les offres de ${merchant.name} sur LifeDeal.`,
      images: [{ url: merchant.coverImage || merchant.logo || "" }],
      type: "website",
      url: `https://life-app.fr/merchants/${merchant.slug}`,
    },
    twitter: {
      card: "summary",
      title: `${merchant.name} — LifeDeal`,
      images: [merchant.coverImage || merchant.logo || ""],
    },
    alternates: {
      canonical: `https://life-app.fr/merchants/${merchant.slug}`,
    },
  }
}

/* ─── Page ──────────────────────────────────────────── */
export default async function MerchantPage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const merchant = await getMerchant(slug)
  if (!merchant) notFound()

  const offers = await getOffers(merchant._id)

  return <MerchantClient merchant={merchant} offers={offers} />
}
