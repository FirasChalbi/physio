export const normalize = (value?: string | null) => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim()

const groups = [
  /restau|gastronom|bistro|brasserie|pizza|cuisine/,
  /hotel|sejour|heberg|cabane|chambre|gite/,
  /cafe|coffee|brunch|salon de the|boulanger/,
  /loisir|sortie|activit|evenement|cinema|parc|musee/,
  /bien.?etre|beaute|spa|massage|soin|coiff|esthet/,
]

export function matchesCategory(labels: (string | undefined | null)[] | undefined, category: string) {
  const target = normalize(category)
  if (!target || !Array.isArray(labels)) return false
  const group = groups.find((pattern) => pattern.test(target))
  return labels.some((label) => {
    const value = normalize(label)
    return value && (value.includes(target) || target.includes(value) || group?.test(value))
  })
}

export function restaurantFirst<T extends { name: string; slug: string }>(categories: T[]) {
  return [...categories].sort((a, b) => Number(matchesCategory([b.name, b.slug], "restaurant")) - Number(matchesCategory([a.name, a.slug], "restaurant")))
}

export function categoryKey(category: { name: string; slug: string }) {
  return /^restaurants?$/.test(normalize(category.name)) || /^restaurants?$/.test(normalize(category.slug))
    ? "restaurant"
    : normalize(category.slug)
}

export function uniqueCategories<T extends { name: string; slug: string }>(categories: T[]) {
  const seen = new Set<string>()
  return restaurantFirst(categories).filter(category => {
    const key = categoryKey(category)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function matchesSearch(fields: (string | undefined)[], query: string) {
  const text = normalize(fields.filter(Boolean).join(" "))
  return normalize(query).split(/\s+/).every(word => text.includes(word))
}

export function matchesSearchCategory(labels: string[] | undefined, query: string) {
  const value = normalize(query)
  return /^(restaurants?|hotels?|sejours?|cafes?|loisirs?|sorties?|bien[ -]etre|beaute|spa|activites?)$/.test(value) && matchesCategory(labels, value)
}

export function merchantPriority(merchant: { rank?: number; featured?: boolean }, featuredIds?: Set<string>, id?: string) {
  if (merchant.featured || merchant.rank === 1 || (id && featuredIds?.has(id))) return 0
  return merchant.rank === 2 ? 1 : 2
}
