"use client"

import { getCategoryIcon } from "@/components/LifeCards"

export default function CategoryIcon({ label }: { label: string }) {
  const Icon = getCategoryIcon(label)
  return <Icon className="w-6 h-6 text-[#E10A2B]" strokeWidth={1.9} />
}
