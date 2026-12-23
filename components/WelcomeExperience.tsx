"use client"

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { CalendarDays, Check, ChevronRight, Heart, MapPin, Star, Ticket } from "lucide-react"
import { RestaurantIcon } from "@/components/LifeIcons"
import Logo from "@/components/Logo"

const WELCOME_KEY = "life_welcome_completed_v1"
const slides = [
  { title: "Explorez la carte", accent: "interactive", description: "Trouvez en un clin d’œil les restaurants, loisirs et activités autour de vous." },
  { title: "Retrouvez vos", accent: "meilleures adresses", description: "Restaurants, loisirs, sorties et événements sélectionnés près de chez vous." },
  { title: "Réservez, découvrez", accent: "et profitez", description: "Réservez une table, planifiez une sortie et vivez les meilleures expériences locales." },
]

function SlideIllustration({ index }: { index: number }) {
  if (index === 0) return (
    <div className="welcome-map-visual" aria-hidden="true">
      <div className="welcome-phone"><div className="welcome-phone-camera" /><img src="/life-onboarding-map.webp" alt="" draggable={false} /></div>
    </div>
  )
  if (index === 1) return (
    <div className="welcome-merchant-visual" aria-hidden="true">
      <img className="welcome-side-photo left" src="/life-weekly.webp" alt="" draggable={false} />
      <img className="welcome-side-photo right" src="/life-terrace.webp" alt="" draggable={false} />
      <div className="welcome-merchant-card">
        <div className="relative overflow-hidden rounded-t-[15px] aspect-[1.85]">
          <img src="/life-onboarding-restaurant.webp" alt="" className="size-full object-cover" draggable={false} />
          <Heart className="absolute top-2 right-2 size-7 text-white drop-shadow" strokeWidth={2} />
        </div>
        <div className="p-3 sm:p-4 text-left">
          <div className="flex items-center gap-2.5">
            <div className="size-11 rounded-xl bg-[#FFF0F2] overflow-hidden flex shrink-0 items-center justify-center border border-neutral-100">
              <img src="/life-onboarding-restaurant.webp" alt="" className="size-full object-cover grayscale contrast-110" draggable={false} />
            </div>
            <div className="min-w-0 flex-1"><p className="font-bold text-[15px] leading-tight text-[#111216]">La Ferme de Voisins</p><p className="text-[10px] text-neutral-500 mt-0.5">Restaurant · Événements</p></div>
            <span className="size-5 rounded-full bg-blue-500 text-white flex shrink-0 items-center justify-center"><Check className="size-3.5" strokeWidth={3} /></span>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-neutral-600">
            <div className="flex text-[#F5B400]">{Array.from({length: 5}, (_, i) => <Star key={i} className="size-3.5 fill-current" />)}</div>
            <span>(426 avis)</span>
            <span className="text-neutral-300">|</span>
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-600"><span className="size-1.5 rounded-full bg-emerald-500" />Ouvert</span>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2.5 text-[10px] font-medium text-neutral-700"><span className="rounded-full bg-neutral-100 px-2.5 py-1">Cuisine française</span><span className="rounded-full bg-neutral-100 px-2.5 py-1">Gastronomique</span></div>
          <div className="mt-3 flex items-center justify-center gap-2 rounded-full bg-[#E10A2B] text-white py-2.5 text-sm font-semibold shadow-sm"><CalendarDays className="size-4" /> Réserver</div>
        </div>
      </div>
    </div>
  )
  const tiles = [{ name: "Restaurants", Icon: RestaurantIcon }, { name: "Loisirs", Icon: Ticket }, { name: "Événements", Icon: CalendarDays }, { name: "Bons plans", Icon: Star }]
  return <div className="welcome-tile-grid" aria-hidden="true">{tiles.map(({ name, Icon }, i) => (
    <motion.div key={name} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07, duration: 0.3 }} className="flex flex-col items-center justify-center gap-3 rounded-[22px] bg-[#fff1f3] px-2 py-4 sm:py-5">
      <Icon className={`size-10 sm:size-12 text-[#E10A2B] ${name === "Loisirs" ? "-rotate-45" : ""}`} strokeWidth={1.9} />
      <span className="font-bold text-sm sm:text-base">{name}</span>
    </motion.div>
  ))}</div>
}

export default function WelcomeExperience({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const reduceMotion = useReducedMotion()
  const [phase, setPhase] = useState<"idle" | "splash" | "intro" | "done">("idle")
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(1)
  const dialogRef = useRef<HTMLDivElement>(null)
  const started = useRef(false)
  const active = phase === "splash" || phase === "intro"

  useLayoutEffect(() => {
    if (started.current || pathname?.startsWith("/admin") || pathname === "/login") return
    started.current = true
    // Always open splash & welcome on every load for testing (restore WELCOME_KEY check when done)
    let prefersReduced = false
    try { prefersReduced = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches } catch { /* Ignore matchMedia errors. */ }
    setPhase(prefersReduced ? "intro" : "splash")
  }, [pathname])

  useEffect(() => {
    if (!active) return
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = oldOverflow }
  }, [active])

  useEffect(() => {
    if (phase !== "splash") return
    const timeout = window.setTimeout(() => setPhase("intro"), 12000)
    return () => window.clearTimeout(timeout)
  }, [phase])

  useEffect(() => { if (active) dialogRef.current?.focus() }, [active, phase, step])

  const complete = () => {
    setPhase("done")
  }
  const go = (next: number) => {
    if (next > 2) { complete(); return }
    if (next < 0) return
    setDirection(next > step ? 1 : -1)
    setStep(next)
  }

  return <>
    <div inert={active} aria-hidden={active || undefined}>{children}</div>
    <AnimatePresence>
      {active && <motion.div key="welcome" ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Bienvenue sur Life" className="welcome-overlay" initial={{ opacity: 1 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.025 }} transition={{ duration: reduceMotion ? 0 : 0.4, ease: "easeInOut" }} onKeyDown={event => {
        if (event.key === "Escape") { phase === "splash" ? setPhase("intro") : complete(); return }
        if (phase === "intro" && event.key === "ArrowRight") go(step + 1)
        if (phase === "intro" && event.key === "ArrowLeft") go(step - 1)
        if (event.key === "Tab") {
          const buttons = Array.from(dialogRef.current?.querySelectorAll<HTMLButtonElement>("button:not([disabled])") || [])
          if (!buttons.length) return
          if (event.shiftKey && (document.activeElement === buttons[0] || document.activeElement === dialogRef.current)) { event.preventDefault(); buttons[buttons.length - 1]?.focus() }
          else if (!event.shiftKey && document.activeElement === buttons[buttons.length - 1]) { event.preventDefault(); buttons[0]?.focus() }
        }
      }}>
        <AnimatePresence mode="wait" initial={false}>
          {phase === "splash" ? <motion.div key="splash" className="welcome-splash" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <video src="/life-splash.mp4" autoPlay muted playsInline preload="auto" onEnded={() => setPhase("intro")} onError={() => setPhase("intro")} className="absolute inset-x-0 top-0 w-full h-[112%] object-cover object-top origin-top scale-[1.06]" aria-label="Animation de bienvenue Life" />
            <button type="button" onClick={() => setPhase("intro")} className="absolute bottom-7 right-6 rounded-full bg-white/80 text-black px-4 py-2 text-xs font-semibold backdrop-blur-md">Passer l’intro</button>
          </motion.div> : <motion.div key="intro" className="welcome-intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduceMotion ? 0 : 0.3 }}>
            <div className="welcome-panel">
              <div className="welcome-wave" aria-hidden="true" />
              <div className="welcome-logo"><Logo size="lg" href="" /></div>
              <AnimatePresence mode="wait" initial={false} custom={direction}>
                <motion.div key={step} custom={direction} variants={{ enter: (d: number) => ({ opacity: 0, x: reduceMotion ? 0 : d * 35 }), center: { opacity: 1, x: 0 }, exit: (d: number) => ({ opacity: 0, x: reduceMotion ? 0 : d * -35 }) }} initial="enter" animate="center" exit="exit" transition={{ duration: reduceMotion ? 0 : 0.24 }} className="welcome-slide" onPanEnd={(_, info) => { if (info.offset.x < -55) go(step + 1); else if (info.offset.x > 55) go(step - 1) }}>
                  <div className="welcome-copy"><h1>{slides[step].title}<br/><span>{slides[step].accent}</span></h1><p>{slides[step].description}</p></div>
                  <div className="welcome-art"><SlideIllustration index={step} /></div>
                </motion.div>
              </AnimatePresence>
              <div className={`welcome-controls ${step === 2 ? "is-last" : ""}`}>
                {step < 2 && <button type="button" onClick={complete} className="welcome-skip">Passer</button>}
                <div className="welcome-dots" aria-label={`Étape ${step + 1} sur 3`}>{slides.map((_, i) => <button type="button" key={i} onClick={() => go(i)} aria-label={`Étape ${i + 1}`} aria-current={i === step ? "step" : undefined} className={i === step ? "active" : ""}><span /></button>)}</div>
                <button type="button" onClick={() => go(step + 1)} className="welcome-next">{step === 2 ? "Commencer" : <>Suivant <ChevronRight className="size-5" /></>}</button>
              </div>
            </div>
          </motion.div>}
        </AnimatePresence>
      </motion.div>}
    </AnimatePresence>
  </>
}
