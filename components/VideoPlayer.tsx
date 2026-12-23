"use client"

import { useEffect, useRef, useState } from "react"
import { Play, Pause, Volume2, VolumeX, Maximize2, Share2, MessageCircle, MapPin } from "lucide-react"
import Link from "next/link"
import AnimatedHeart from "@/components/AnimatedHeart"

export default function VideoPlayer({ url, poster, title, logo, slug, active, isLiked, onLike, onSelect, viewCount }: { url: string; poster?: string; title: string; logo?: string; slug: string; active: boolean; isLiked: boolean; onLike: () => void; onSelect: () => void; viewCount?: number }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [visible, setVisible] = useState(false)
  const [failed, setFailed] = useState(false)
  const [logoFailed, setLogoFailed] = useState(false)
  const manuallyPaused = useRef(false)
  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (typeof IntersectionObserver === "undefined") { setVisible(true); return }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.5 })
    observer.observe(video)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (active && visible && !manuallyPaused.current) void video.play().catch(() => setPlaying(false))
    else video.pause()
  }, [active, visible])
  const toggle = () => {
    const video = ref.current
    if (!video) return
    if (video.paused) { manuallyPaused.current = false; void video.play().catch(() => setPlaying(false)) }
    else { manuallyPaused.current = true; video.pause() }
  }
  const merchantHref = `/merchants/${slug}`
  const share = async () => {
    const url = new URL(merchantHref, window.location.origin).href
    try { if (navigator.share) await navigator.share({ title, url }); else await navigator.clipboard.writeText(url) } catch { /* Share was cancelled. */ }
  }
  return <div className={`relative h-full overflow-hidden rounded-xl bg-black transition-all duration-300 ${active ? "opacity-100" : "opacity-75 scale-[0.96]"}`}>
    <video ref={ref} src={visible || active ? url : undefined} poster={poster} muted={muted} playsInline loop preload={active ? "auto" : "metadata"} className="h-full w-full object-cover" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)} aria-label={title} onClick={active ? toggle : onSelect} />
    <div className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-b from-black/65 to-transparent p-2 pb-5">
      <Link href={merchantHref} className="inline-flex max-w-full items-center gap-2 text-white text-xs font-semibold">
        {logo && !logoFailed ? <img src={logo} alt="" className="size-7 rounded-full border border-white/50 object-contain bg-black/45" onError={() => setLogoFailed(true)} /> : <span className="size-7 rounded-full flex items-center justify-center bg-white text-[#E10A2B]"><MapPin className="size-4" /></span>}
        <span className="truncate">{title}</span>
      </Link>
    </div>
    {failed ? <span className="absolute bottom-14 left-2 rounded bg-black/70 px-2 py-1 text-xs text-white">Vidéo indisponible</span> : <>
      {!playing && <button type="button" onClick={active ? toggle : onSelect} aria-label={`Lire ${title}`} className="absolute inset-0 flex items-center justify-center z-10 bg-black/15"><span className="rounded-full bg-white/20 backdrop-blur-xs p-3 text-white"><Play className="size-7 fill-white" /></span></button>}
      <div className={`absolute bottom-24 right-1 z-20 flex flex-col gap-3 text-white ${active ? "" : "hidden"}`}>
        <button type="button" aria-label={playing ? "Pause" : "Lire"} onClick={toggle} className="rounded-full bg-black/45 backdrop-blur-xs p-1.5">{playing ? <Pause className="size-5" /> : <Play className="size-5" />}</button>
        <button type="button" aria-label={muted ? "Activer le son" : "Couper le son"} onClick={() => setMuted(value => !value)} className="rounded-full bg-black/45 backdrop-blur-xs p-1.5">{muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}</button>
        <button type="button" aria-label="Plein écran" onClick={() => { const video = ref.current; if (video?.requestFullscreen) void video.requestFullscreen().catch(() => {}); else (video as HTMLVideoElement & { webkitEnterFullscreen?: () => void })?.webkitEnterFullscreen?.() }} className="rounded-full bg-black/45 backdrop-blur-xs p-1.5"><Maximize2 className="size-5" /></button>
      </div>
    </>}
    <div className={`absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/90 to-transparent px-3 pt-6 pb-2 text-white ${active ? "" : "hidden"}`}>
      <div className="flex items-center gap-2">
        <AnimatedHeart isLiked={isLiked} onClick={onLike} />
        <Link href={merchantHref} aria-label={`Voir les avis de ${title}`} className="rounded-full bg-black/20 backdrop-blur-xs p-1.5"><MessageCircle className="size-5" /></Link>
        <button type="button" aria-label="Partager" onClick={share} className="rounded-full bg-black/20 backdrop-blur-xs p-1.5"><Share2 className="size-5" /></button>
        {typeof viewCount === "number" && <span className="ml-auto text-xs font-semibold text-white/85">{viewCount.toLocaleString("fr-FR")} vues</span>}
      </div>
    </div>
  </div>
}
