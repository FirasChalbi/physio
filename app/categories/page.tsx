import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import CategoryIcon from "@/components/CategoryIcon"
import SiteHeader from "@/components/SiteHeader"
import Footer from "@/components/Footer"
import connectDB from "@/lib/mongodb"
import { getCategoryModel } from "@/lib/models/Category"
import { uniqueCategories } from "@/lib/category-match"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Catégories — Life",
  description: "Découvrez toutes les catégories d'adresses et de bons plans sur Life.",
  alternates: { canonical: "https://life-app.fr/categories" },
}

export default async function CategoriesPage() {
  await connectDB()
  const categories = await getCategoryModel()
    .find({ active: true }, { name: 1, slug: 1, description: 1 })
    .sort({ order: 1, name: 1 })
    .lean()

  return (
    <div className="min-h-screen pb-24 md:pb-0 flex flex-col" style={{ background: "var(--surface-0)" }}>
      <SiteHeader title="Catégories" showBack />

      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-4 py-7">
        <div className="mb-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#E10A2B] mb-1">
            Explorer
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: "var(--text-primary)" }}>
            Toutes les catégories
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            Trouvez les meilleures adresses en Île-de-France par univers.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {[{ name: "Bons plans", slug: "bons-plans", description: "Découvrez les offres près de chez vous." }, ...uniqueCategories(categories).filter(category => category.slug !== "bons-plans")].map((category) => (
            <Link
              key={category.slug}
              href={category.slug === "bons-plans" ? "/offers" : `/categories/${encodeURIComponent(category.slug)}`}
              className="group rounded-2xl border p-5 transition-all hover:-translate-y-0.5 hover:border-[#E10A2B]/35 hover:shadow-md flex flex-col"
              style={{
                background: "var(--card)",
                borderColor: "var(--card-border)",
                boxShadow: "var(--card-shadow)",
              }}
            >
              <div className="w-16 h-16 rounded-2xl bg-[#FFF4F5] flex items-center justify-center mb-4 transition-colors group-hover:bg-[#FFE1E6]">
                <CategoryIcon label={category.name} />
              </div>
              <h2 className="text-base font-bold leading-snug" style={{ color: "var(--text-primary)" }}>
                {category.name}
              </h2>
              {category.description && (
                <p className="text-xs mt-1.5 line-clamp-2 flex-1" style={{ color: "var(--text-secondary)" }}>
                  {category.description}
                </p>
              )}
              <span className="inline-flex items-center gap-1 mt-4 text-xs font-bold text-[#E10A2B]">
                Découvrir
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  )
}
