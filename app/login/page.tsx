"use client"

import { useEffect, useState, type FormEvent } from "react"
import { signIn, useSession } from "next-auth/react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react"
import Logo from "@/components/Logo"

const fieldClass = "h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] pl-11 pr-12 text-base outline-none focus:border-[#E10A2B] focus:ring-2 focus:ring-[#E10A2B]/15"

export default function LoginPage() {
  const { data: session } = useSession()
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [pending, setPending] = useState<"credentials" | "google" | null>(null)

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("error")) {
      setError("La connexion avec Google a échoué. Réessayez ou utilisez votre e-mail.")
    }
  }, [])

  useEffect(() => {
    if (!session?.user) return
    const role = (session.user as { role?: string }).role
    window.location.replace(role === "admin" || role === "merchant" ? "/admin" : "/account")
  }, [session])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setPending("credentials")
    const form = new FormData(event.currentTarget)
    try {
      const result = await signIn("credentials", { email: form.get("email"), password: form.get("password"), redirect: false })
      if (!result?.ok) setError("E-mail ou mot de passe incorrect.")
    } catch {
      setError("Connexion indisponible. Réessayez dans un instant.")
    } finally {
      setPending(null)
    }
  }

  async function handleGoogle() {
    setError("")
    setPending("google")
    try {
      await signIn("google", { redirectTo: "/account" })
    } catch {
      setError("Impossible de démarrer la connexion avec Google.")
      setPending(null)
    }
  }

  return (
    <main className="grid min-h-dvh bg-[var(--surface-0)] text-[var(--text-primary)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <aside className="relative hidden overflow-hidden bg-[#191416] lg:flex lg:items-end lg:p-14 xl:p-20">
        <img src="/life-terrace.webp" alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
        <div className="relative max-w-md text-white">
          <p className="text-xs font-bold tracking-widest uppercase text-white/85">Île-de-France</p>
          <p className="mt-3 text-4xl xl:text-5xl font-extrabold tracking-tight leading-[1.08]">Les meilleures adresses autour de vous.</p>
        </div>
      </aside>

      <div className="flex flex-col px-5 pt-5 pb-28 sm:px-10 lg:px-14 lg:pt-8 lg:pb-12">
        <Link href="/" className="inline-flex w-fit min-h-11 items-center gap-2 text-sm font-semibold text-[var(--text-secondary)] hover:text-[#E10A2B]">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Retour à l’accueil
        </Link>

        <section className="mx-auto w-full max-w-[420px] pt-7 sm:pt-12 lg:my-auto lg:py-12" aria-labelledby="login-title">
          <Logo size="lg" href="" />
          <h1 id="login-title" className="mt-6 text-4xl font-extrabold tracking-tight">Connexion</h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">Retrouvez vos favoris, réservations et bons plans.</p>

          {error && <p role="alert" className="mt-6 rounded-xl bg-[#FFF0F2] p-3 text-sm font-semibold text-[#B30725]">{error}</p>}

          <button type="button" onClick={handleGoogle} disabled={pending !== null}
            className="mt-7 flex min-h-12 w-full items-center justify-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] px-4 text-sm font-bold hover:border-[#E10A2B]/50 disabled:opacity-60">
            <span className="grid size-6 place-items-center rounded-full bg-white font-extrabold text-[#4285F4]" aria-hidden="true">G</span>
            {pending === "google" ? "Redirection…" : "Continuer avec Google"}
          </button>

          <div className="my-6 flex items-center gap-3 text-xs text-[var(--text-secondary)]">
            <span className="h-px flex-1 bg-[var(--border)]" />
            ou avec votre e-mail
            <span className="h-px flex-1 bg-[var(--border)]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold">E-mail</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#E10A2B]" aria-hidden="true" />
                <input id="login-email" name="email" type="email" autoComplete="email" placeholder="vous@exemple.fr" required className={fieldClass} />
              </div>
            </div>
            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-sm font-semibold">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#E10A2B]" aria-hidden="true" />
                <input id="login-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="••••••••" required className={fieldClass} />
                <button type="button" aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-1 grid w-11 place-items-center text-[var(--text-secondary)]">
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={pending !== null} className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#E10A2B] px-5 text-sm font-bold text-white hover:bg-[#C20824] disabled:opacity-60">
              {pending === "credentials" ? "Connexion…" : "Se connecter"}
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}
