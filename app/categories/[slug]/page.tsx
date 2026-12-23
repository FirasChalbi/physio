import { redirect } from "next/navigation"

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (slug === "bons-plans") redirect("/offers")
  redirect(`/merchants?category=${encodeURIComponent(slug)}`)
}
