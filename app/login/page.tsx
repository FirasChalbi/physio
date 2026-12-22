// app/login/page.tsx — Login page matching the Life design
"use client"

import { useState, useEffect } from "react"
import { signIn, useSession } from "next-auth/react"
import Link from "next/link"
import { Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft } from "lucide-react"
import Logo from "@/components/Logo"

export default function LoginPage() {
  const { data: session, status } = useSession()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      if (!sessionStorage.getItem("loginRedirectAttempted")) {
        sessionStorage.setItem("loginRedirectAttempted", "1")
        const role = (session.user as { role?: string }).role
        window.location.href = role === "admin" || role === "merchant" ? "/admin" : "/account"
      }
    } else if (status === "unauthenticated") {
      sessionStorage.removeItem("loginRedirectAttempted")
    }
  }, [status, session])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    })

    if (result?.error) {
      setError("Email ou mot de passe incorrect")
      setLoading(false)
    } else {
      const sessionRes = await fetch("/api/auth/session")
      const sess = await sessionRes.json()
      const role = sess?.user?.role

      if (role === "admin" || role === "merchant") {
        window.location.href = "/admin"
      } else {
        window.location.href = "/account"
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 pb-24 md:pb-4" style={{ background: "var(--surface-0)" }}>
      <div className="w-full max-w-md">
        <div className="mb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold hover:text-[#E10A2B] transition-colors"
            style={{ color: "var(--text-secondary)" }}
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à l&apos;accueil
          </Link>
        </div>

        {/* Dark brand banner */}
        <div className="rounded-t-3xl bg-[#111216] text-white px-6 py-6 flex flex-col items-center text-center">
          <div className="px-4 py-1.5 rounded-full bg-white/95 mb-3">
            <Logo size="md" href="" />
          </div>
          <h1 className="text-xl font-extrabold">Connexion</h1>
          <p className="text-xs text-white/75 mt-1">
            Retrouvez vos favoris, réservations et bons plans en Île-de-France.
          </p>
        </div>

        {/* Form card */}
        <div
          className="rounded-b-3xl border border-t-0 p-6 md:p-8 shadow-lg"
          style={{
            background: "var(--card)",
            borderColor: "var(--card-border)",
          }}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="px-4 py-3 rounded-xl text-xs font-semibold text-[#E10A2B] bg-[#FFF0F2] border border-[#E10A2B]/20">
                {error}
              </div>
            )}

            <div>
              <label
                className="text-xs font-bold uppercase tracking-wider mb-1.5 block"
                style={{ color: "var(--text-secondary)" }}
              >
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#E10A2B]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="votre@email.com"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none border transition-all focus:border-[#E10A2B] focus:ring-2 focus:ring-[#E10A2B]/15"
                  style={{
                    background: "var(--surface-2)",
                    borderColor: "var(--border)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>
            </div>

            <div>
              <label
                className="text-xs font-bold uppercase tracking-wider mb-1.5 block"
                style={{ color: "var(--text-secondary)" }}
              >
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#E10A2B]" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-10 pr-11 py-3 rounded-xl text-sm outline-none border transition-all focus:border-[#E10A2B] focus:ring-2 focus:ring-[#E10A2B]/15"
                  style={{
                    background: "var(--surface-2)",
                    borderColor: "var(--border)",
                    color: "var(--text-primary)",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: "var(--text-tertiary)" }}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 flex items-center justify-center gap-2 py-3.5 rounded-full text-sm font-bold text-white bg-[#E10A2B] hover:bg-[#C20824] disabled:opacity-60 transition-colors shadow-sm"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  Se connecter
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
