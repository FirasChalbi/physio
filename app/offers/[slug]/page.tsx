// app/offers/[slug]/page.tsx — Server Component: fetches data & generates metadata
import { Metadata } from "next"
import { notFound } from "next/navigation"
import OfferClient, { Offer, Merchant, Review } from "./OfferClient"
import connectDB from "@/lib/mongodb"
import { getMerchantModel, getOfferModel, getReviewModel } from "@/lib/models"

async function getOffer(slug: string): Promise<Offer | null> {
    try {
        await connectDB()
        const offer = await getOfferModel().findOne({ slug }).lean()
        return offer ? JSON.parse(JSON.stringify(offer)) : null
    } catch {
        return null
    }
}

async function getMerchant(merchantId: string): Promise<Merchant | null> {
    try {
        await connectDB()
        const merchant = await getMerchantModel().findById(merchantId).lean()
        return merchant ? JSON.parse(JSON.stringify(merchant)) : null
    } catch {
        return null
    }
}

async function getReviews(offerId: string): Promise<Review[]> {
    try {
        await connectDB()
        const reviews = await getReviewModel().find({ offerId }).sort({ createdAt: -1 }).lean()
        return JSON.parse(JSON.stringify(reviews))
    } catch {
        return []
    }
}

/* ─── generateMetadata ──────────────────────────────── */
export async function generateMetadata(
    { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
    const { slug } = await params
    const offer = await getOffer(slug)
    if (!offer) return { title: "Offre introuvable — LifeDeal" }

    const merchant = offer.merchantId ? await getMerchant(offer.merchantId) : null
    const description = offer.shortDescription ||
        `${offer.title} à ${offer.dealPrice}€ au lieu de ${offer.originalPrice}€. ${offer.discountPercent}% de réduction chez ${merchant?.name || ""} à ${offer.city}.`

    return {
        title: `${offer.title} — LifeDeal`,
        description,
        openGraph: {
            title: `${offer.title} — LifeDeal`,
            description: offer.shortDescription || `Économisez ${offer.discountPercent}% chez ${merchant?.name || ""}.`,
            images: [{ url: offer.coverImage }],
            type: "website",
            url: `https://life-app.fr/offers/${offer.slug}`,
        },
        twitter: {
            card: "summary_large_image",
            title: `${offer.title} — LifeDeal`,
            images: [offer.coverImage],
        },
        alternates: {
            canonical: `https://life-app.fr/offers/${offer.slug}`,
        },
    }
}

/* ─── Page ──────────────────────────────────────────── */
export default async function OfferDetailPage(
    { params }: { params: Promise<{ slug: string }> }
) {
    const { slug } = await params
    const offer = await getOffer(slug)
    if (!offer) notFound()

    const [merchant, reviews] = await Promise.all([
        getMerchant(offer.merchantId),
        getReviews(offer._id),
    ])

    return <OfferClient offer={offer} merchant={merchant} reviews={reviews} />
}
