"use client"

import Image from "next/image"
import Link from "next/link"

interface LogoProps {
  variant?: "full" | "icon"
  className?: string
  showText?: boolean
}

export function Logo({ variant = "full", className = "", showText = true }: LogoProps) {
  const logoSrc = variant === "icon" ? "/logo-icon.svg" : "/logo.svg"
  const logoSize = variant === "icon" ? 32 : 40

  const containerClass = variant === "full" && !showText
    ? `relative ${className}`
    : `flex items-center gap-2 ${className}`

  return (
    <Link href="/" className={containerClass}>
      <div className="relative flex-shrink-0">
        {variant === "full" && !showText ? (
          <img
            src={logoSrc}
            alt="MarkovLearn Logo"
            className="w-full h-full object-contain"
          />
        ) : (
          <Image
            src={logoSrc}
            alt="MarkovLearn Logo"
            width={logoSize}
            height={logoSize}
            className="object-contain"
            priority
          />
        )}
      </div>
      {showText && (
        <span className="flex flex-col leading-none">
          <span className="bg-gradient-to-r from-amber-600 via-emerald-600 to-cyan-600 bg-clip-text text-lg font-semibold tracking-[0.08em] text-transparent">
            MARKOV
          </span>
          <span className="text-[0.68rem] font-medium uppercase tracking-[0.32em] text-muted-foreground">
            Learning Lab
          </span>
        </span>
      )}
    </Link>
  )
}
