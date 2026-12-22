"use client"

import { useState, type MouseEvent } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Heart } from "lucide-react"

export default function AnimatedHeart({ isLiked, onClick, className = "" }: { isLiked: boolean; onClick: () => void; className?: string }) {
  const [burst, setBurst] = useState(0)
  const reduceMotion = useReducedMotion()
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault()
    event.stopPropagation()
    if (!isLiked && !reduceMotion) setBurst(value => value + 1)
    else setBurst(0)
    onClick()
  }
  return (
    <div className={className || "relative"}>
      <motion.button type="button" aria-label={isLiked ? "Retirer des favoris" : "Ajouter aux favoris"} aria-pressed={isLiked} onClick={handleClick} whileTap={reduceMotion ? undefined : { scale: 0.82 }} className="relative z-10 flex size-8 items-center justify-center rounded-full text-white">
        {!isLiked && <span aria-hidden="true" className="life-heart-glass pointer-events-none absolute inset-1" />}
        <svg viewBox="0 0 24 24" aria-hidden="true" className={`relative size-6 ${isLiked ? "fill-[#E10A2B] text-[#E10A2B]" : "fill-transparent text-white"}`} stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round"><path d="M12 21C10 19 3 14.6 3 8.9 3 3.8 9 2.2 12 6.6 15 2.2 21 3.8 21 8.9 21 14.6 14 19 12 21Z" /></svg>
      </motion.button>
      {burst > 0 && <div key={burst} className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => <motion.span key={index} className="absolute" initial={{ scale: 0, opacity: 1 }} animate={{ scale: [0, 1, 0], opacity: [0, 1, 0], x: Math.cos(index * Math.PI / 4) * 27, y: Math.sin(index * Math.PI / 4) * 27 }} transition={{ duration: 0.55 }}><Heart className="size-3 fill-[#E10A2B] text-[#E10A2B]" /></motion.span>)}
      </div>}
    </div>
  )
}
