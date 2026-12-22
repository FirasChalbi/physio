import type { SVGProps } from "react"

type IconProps = SVGProps<SVGSVGElement>

export function LifeHomeIcon(props: IconProps) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d="M2.8 10.4 12 2.8l9.2 7.6v9.1a1 1 0 0 1-1 1h-5.3v-6.1H9.1v6.1H3.8a1 1 0 0 1-1-1z" fill={props.fill || "none"} />
  </svg>
}

export function RestaurantIcon(props: IconProps) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d="M4 2.5v6c0 2 1.1 3 3 3s3-1 3-3v-6M7 2.5v19" />
    <path d="M17.5 2.5c-2.3 0-3.9 3.6-3.9 6.4 0 1.8 1 3.1 3 3.4V21.5h1.8v-9.2c1.9-.3 3-1.6 3-3.4 0-2.8-1.6-6.4-3.9-6.4Z" fill="currentColor" strokeWidth=".7" />
  </svg>
}

export function HotelIcon(props: IconProps) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d="M5 12V6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5V12M3 20v-5.5A2.5 2.5 0 0 1 5.5 12h13a2.5 2.5 0 0 1 2.5 2.5V20M3 17h18M4 20v1M20 20v1"/><rect x="6.5" y="7.5" width="4.5" height="4.5" rx="1.5"/><rect x="13" y="7.5" width="4.5" height="4.5" rx="1.5"/>
  </svg>
}

export function CafeIcon(props: IconProps) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d="M4 10h13v5.5a5.5 5.5 0 0 1-5.5 5.5h-2A5.5 5.5 0 0 1 4 15.5zM17 10h1.5a3.5 3.5 0 0 1 0 7H16.7M7 7c2-2-2-3 0-5M11 7c2-2-2-3 0-5M15 7c2-2-2-3 0-5"/>
  </svg>
}

export function LotusIcon(props: IconProps) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d="M12 20C7 16 7 9 12 3c5 6 5 13 0 17ZM12 20C5 20 2 15 2 8c5 0 8 4 10 12ZM12 20c7 0 10-5 10-12-5 0-8 4-10 12ZM12 20c-4 1-8 0-10-3M12 20c4 1 8 0 10-3"/>
  </svg>
}
