"use client"

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { CalendarDays, Check, ChevronRight, Heart, Star } from "lucide-react"
import CategoryIcon from "@/components/CategoryIcon"
import Logo from "@/components/Logo"

const WELCOME_KEY = "life_welcome_completed_v1"
const slides = [
  { title: "Explorez la carte", accent: "interactive", description: "Trouvez en un clin d’œil les restaurants, loisirs et activités autour de vous." },
  { title: "Retrouvez vos", accent: "meilleures adresses", description: "Restaurants, loisirs, sorties et événements sélectionnés près de chez vous." },
  { title: "Réservez, découvrez", accent: "et profitez", description: "Réservez une table, planifiez une sortie et vivez les meilleures expériences locales." },
]

const LA_TRATTORIA = {
  name: "La Trattoria",
  subtitle: "Restaurant · Cuisine italienne",
  city: "Le Plessis-Robinson",
  rating: 4.1,
  reviewCount: 590,
  tags: ["Cuisine italienne", "Pizzeria"],
  logo: "https://ik.imagekit.io/yalla/Life/logos/681216354_122107494980851078_416414328432825605_n.jpg",
  coverImage: "https://ik.imagekit.io/yalla/Life/merchants/678944570_122095324929291365_2257696074512252341_n.jpg",
  sideLeft: "/life-weekly.webp",
  sideRight: "/life-terrace.webp",
}

function SlideIllustration({ index }: { index: number }) {
  if (index === 0) return (
    <div className="welcome-map-visual" aria-hidden="true">
      <div className="welcome-phone"><div className="welcome-phone-camera" /><img src="/life-onboarding-map.webp" alt="" draggable={false} /></div>
    </div>
  )
  if (index === 1) return (
    <div className="welcome-merchant-visual" aria-hidden="true">
      <img className="welcome-side-photo left" src={LA_TRATTORIA.sideLeft} alt="" draggable={false} />
      <img className="welcome-side-photo right" src={LA_TRATTORIA.sideRight} alt="" draggable={false} />
      <div className="welcome-merchant-card">
        <div className="relative overflow-hidden rounded-t-[17px] aspect-[1.75] bg-neutral-100">
          <img src={LA_TRATTORIA.coverImage} alt={LA_TRATTORIA.name} className="size-full object-cover" draggable={false} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
          <span className="absolute top-2.5 right-2.5 size-8 rounded-full bg-black/25 backdrop-blur-xs flex items-center justify-center">
            <Heart className="size-4.5 text-white" strokeWidth={2} />
          </span>
        </div>
        <div className="p-3 sm:p-4 text-left">
          <div className="flex items-center gap-2.5">
            <div className="size-11 rounded-xl bg-white overflow-hidden flex shrink-0 items-center justify-center border border-neutral-200 shadow-xs">
              <img src={LA_TRATTORIA.logo} alt={LA_TRATTORIA.name} className="size-full object-cover" draggable={false} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-[15px] leading-tight text-[#111216] truncate">{LA_TRATTORIA.name}</p>
              <p className="text-[10.5px] text-neutral-500 mt-0.5 truncate">{LA_TRATTORIA.subtitle}</p>
            </div>
            <span className="size-5 rounded-full bg-[#2563EB] text-white flex shrink-0 items-center justify-center">
              <Check className="size-3" strokeWidth={3} />
            </span>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] text-neutral-600">
            <div className="flex text-[#F5B400]">
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} className={`size-3.5 ${i < Math.round(LA_TRATTORIA.rating) ? "fill-current" : "text-neutral-300"}`} />
              ))}
            </div>
            <span className="font-bold text-[#111216]">{LA_TRATTORIA.rating.toFixed(1).replace(".", ",")}</span>
            <span>({LA_TRATTORIA.reviewCount} avis)</span>
            <span className="text-neutral-300">|</span>
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-600">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Ouvert
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2.5 text-[10px] font-medium text-neutral-700">
            {LA_TRATTORIA.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-neutral-100 px-2.5 py-1">{tag}</span>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-center gap-2 rounded-full bg-[#E10A2B] text-white py-2.5 text-sm font-semibold shadow-sm">
            <CalendarDays className="size-4" /> Réserver
          </div>
        </div>
      </div>
    </div>
  )
  const tiles = ["Restaurants", "Loisirs", "Événements", "Bons plans"]
  return <div className="welcome-tile-grid" aria-hidden="true">{tiles.map((name, i) => (
    <motion.div key={name} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07, duration: 0.3 }} className="flex flex-col items-center justify-center gap-3 rounded-[22px] bg-[#fff1f3] px-2 py-4 sm:py-5">
      <CategoryIcon label={name} className="size-16 sm:size-20" />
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
  const splashVideoRef = useRef<HTMLVideoElement>(null)
  const started = useRef(false)
  const active = phase === "splash" || phase === "intro"

  useLayoutEffect(() => {
    if (started.current || !pathname) return
    started.current = true
    if (pathname !== "/") {
      setPhase("done")
      return
    }
    let isMobile = false
    try { isMobile = typeof window.matchMedia === "function" && window.matchMedia("(max-width: 767px)").matches } catch { isMobile = window.innerWidth < 768 }
    if (!isMobile) {
      setPhase("done")
      return
    }
    try {
      if (localStorage.getItem(WELCOME_KEY) === "1") {
        setPhase("done")
        return
      }
    } catch { /* Storage may be unavailable. */ }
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
    const video = splashVideoRef.current
    let cancelled = false
    if (video) {
      video.muted = false
      video.volume = 1
      void video.play().catch((error: DOMException) => {
        if (cancelled) return
        if (error.name === "NotAllowedError") {
          // Mobile browsers may require user activation for audible autoplay.
          // Keep the splash automatic when that policy blocks sound.
          video.muted = true
          void video.play().catch(() => { if (!cancelled) setPhase("intro") })
        } else if (error.name !== "AbortError") setPhase("intro")
      })
    }
    const timeout = window.setTimeout(() => setPhase("intro"), 12000)
    return () => {
      cancelled = true
      window.clearTimeout(timeout)
      video?.pause()
    }
  }, [phase])

  useEffect(() => { if (active) dialogRef.current?.focus() }, [active, phase, step])

  const complete = () => {
    try { localStorage.setItem(WELCOME_KEY, "1") } catch { /* Storage may be unavailable. */ }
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
            <video ref={splashVideoRef} src="/life-splash.mp4" autoPlay playsInline preload="auto" onEnded={() => setPhase("intro")} onError={() => setPhase("intro")} className="absolute inset-0 w-full h-full object-cover object-center" aria-label="Animation de bienvenue Life" />
            <button type="button" onClick={() => setPhase("intro")} className="absolute bottom-7 right-6 rounded-full bg-white/85 text-[#111216] px-4 py-2 text-xs font-semibold backdrop-blur-md shadow-sm">Passer l’intro</button>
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
