"use client"

import * as Select from "@radix-ui/react-select"
import { Check, ChevronDown, MapPin } from "lucide-react"

export default function CityPicker({ value, options, onChange }: { value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <Select.Root value={value} onValueChange={onChange}>
      <Select.Trigger aria-label="Choisir une ville" className="group flex min-w-0 max-w-[150px] sm:max-w-none shrink-0 items-center gap-1.5 rounded-full py-2 pl-1.5 pr-2 text-xs sm:text-sm font-semibold text-[#111216] outline-none transition-colors hover:bg-[#FFF0F2] focus-visible:ring-2 focus-visible:ring-[#E10A2B]/30 data-[state=open]:bg-[#FFF0F2]">
        <MapPin className="size-4 shrink-0 text-[#E10A2B]" strokeWidth={2.2} />
        <span className="min-w-0 truncate"><Select.Value /></span>
        <Select.Icon asChild><ChevronDown className="size-3.5 shrink-0 transition-transform motion-reduce:transition-none group-data-[state=open]:rotate-180" /></Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content position="popper" align="end" sideOffset={10} collisionPadding={12} className="z-[100] w-[min(240px,calc(100vw-24px))] max-h-[var(--radix-select-content-available-height)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] text-[var(--text-primary)] shadow-[0_10px_35px_rgba(17,18,22,0.18)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none">
          <Select.Viewport className="p-2">
            <Select.Group>
              <Select.Label className="px-2.5 py-2 text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">Choisir une ville</Select.Label>
              {options.map(city => <Select.Item key={city} value={city} className="relative flex min-h-10 cursor-pointer select-none items-center gap-2.5 rounded-xl py-2 pl-2.5 pr-8 text-sm font-medium outline-none transition-colors data-[highlighted]:bg-[var(--surface-2)] data-[state=checked]:bg-[#FFF0F2] data-[state=checked]:text-[#E10A2B] dark:data-[state=checked]:bg-[#E10A2B]/15 dark:data-[state=checked]:text-[#FF8A9E]">
                <MapPin aria-hidden="true" className="size-4 shrink-0 text-[#E10A2B]" strokeWidth={1.8} />
                <Select.ItemText>{city}</Select.ItemText>
                <Select.ItemIndicator className="absolute right-2.5"><Check className="size-4" strokeWidth={2.5} /></Select.ItemIndicator>
              </Select.Item>)}
            </Select.Group>
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  )
}
