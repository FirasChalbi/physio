import { normalize } from "@/lib/category-match"

function iconName(label: string) {
  const name = normalize(label)
  if (/restau|cuisine|gastronom|bistro|pizza|traiteur/.test(name)) return "restaurant"
  if (/hotel|sejour|heberg|cabane|chambre/.test(name)) return "hotel"
  if (/nightlife|cocktail|\bbar\b|\bpub\b|discotheque/.test(name)) return "nightlife"
  if (/boulanger|patisser/.test(name)) return "bakery"
  if (/cafe|coffee|salon de the|brunch/.test(name)) return "cafe"
  if (/beaute|spa|bien.?etre|massage|soin/.test(name)) return "heart"
  if (/evenement/.test(name)) return "calendar"
  if (/loisir|sortie|famille|activit/.test(name)) return "leisure"
  if (/\bsport|fitness/.test(name)) return "fitness"
  if (/plomb/.test(name)) return "plumbing"
  if (/electric/.test(name)) return "electricity"
  if (/serrur/.test(name)) return "lock"
  if (/garage|auto/.test(name)) return "auto"
  if (/transport/.test(name)) return "transport"
  if (/maison/.test(name)) return "home"
  if (/animaux/.test(name)) return "pets"
  if (/bons?\s*plans?/.test(name)) return "star"
  if (/shopping|boutique|epicerie/.test(name)) return "shopping"
  return "other"
}

export default function CategoryIcon({ label, className = "size-12" }: { label: string; className?: string }) {
  return <img src={`/category-icons/${iconName(label)}.webp?v=2`} alt="" aria-hidden="true" draggable={false} width={128} height={128} className={`${className} shrink-0 object-contain`} />
}
