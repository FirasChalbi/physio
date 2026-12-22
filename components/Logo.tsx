// components/Logo.tsx — Reusable Life brand logo
import Link from "next/link"

interface LogoProps {
  size?: "sm" | "md" | "lg"
  href?: string
  className?: string
}

export default function Logo({ size = "md", href = "/", className = "" }: LogoProps) {
  const sizes = {
    sm: { icon: "w-4 h-4", life: "text-base" },
    md: { icon: "w-5 h-5", life: "text-xl" },
    lg: { icon: "w-6 h-8", life: "text-[28px]" },
  }
  const s = sizes[size]

  const content = (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <img
        src="/logo2.png"
        alt=""
        className={`${s.icon} object-contain shrink-0`}
      />
      <span
        className={`${s.life} font-extrabold tracking-tight leading-none`}
        style={{ color: "var(--text-primary)" }}
      >
        Life
      </span>
    </span>
  )

  if (!href) return content
  return <Link href={href} className="inline-flex items-center">{content}</Link>
}
