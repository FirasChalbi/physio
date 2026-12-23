// app/error.tsx — Route error boundary with retry and visible diagnostic message
"use client"

import { useEffect } from "react"

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("[Life error boundary]", error)
  }, [error])

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-white text-[#111216]">
      <div className="w-full max-w-md rounded-2xl border border-black/10 p-6 text-center shadow-sm">
        <h2 className="text-lg font-extrabold mb-2">Une erreur est survenue</h2>
        <p className="text-xs text-[#6B7280] mb-4">
          {error?.message || "Erreur inattendue lors du chargement de la page."}
        </p>
        {error?.digest && (
          <p className="text-[10px] text-[#9CA3AF] mb-4 font-mono">
            ref: {error.digest}
          </p>
        )}
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#E10A2B] text-white text-sm font-bold hover:bg-[#C20824] transition-colors"
        >
          Réessayer
        </button>
      </div>
    </div>
  )
}
