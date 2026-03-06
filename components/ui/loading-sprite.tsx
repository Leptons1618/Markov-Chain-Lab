"use client"

import { cn } from "@/lib/utils"

type LoadingSpriteVariant = "squirrel" | "rabbit" | "badger"

interface LoadingSpriteProps {
  variant?: LoadingSpriteVariant
  title?: string
  subtitle?: string
  className?: string
  compact?: boolean
}

function SpriteFace({ variant }: { variant: LoadingSpriteVariant }) {
  if (variant === "rabbit") {
    return (
      <svg viewBox="0 0 120 120" className="h-full w-full">
        <ellipse cx="40" cy="18" rx="10" ry="24" fill="#f8d4df" />
        <ellipse cx="79" cy="18" rx="10" ry="24" fill="#f8d4df" />
        <ellipse cx="40" cy="18" rx="6" ry="18" fill="#fff2f6" />
        <ellipse cx="79" cy="18" rx="6" ry="18" fill="#fff2f6" />
        <circle cx="60" cy="60" r="34" fill="#fff7f2" />
        <circle cx="48" cy="56" r="4" fill="#1f2937" />
        <circle cx="72" cy="56" r="4" fill="#1f2937" />
        <ellipse cx="60" cy="67" rx="8" ry="6" fill="#f49bb3" />
        <path d="M52 76c3 5 13 5 16 0" stroke="#1f2937" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      </svg>
    )
  }

  if (variant === "badger") {
    return (
      <svg viewBox="0 0 120 120" className="h-full w-full">
        <circle cx="60" cy="60" r="36" fill="#d8d7de" />
        <path d="M38 36c-10 7-16 18-16 31 0 22 17 38 38 38s38-16 38-38c0-13-6-24-16-31l-8 18H46z" fill="#4b5563" />
        <path d="M54 26h12v62H54z" fill="#fff8f1" />
        <circle cx="46" cy="58" r="4" fill="#111827" />
        <circle cx="74" cy="58" r="4" fill="#111827" />
        <ellipse cx="60" cy="70" rx="9" ry="6" fill="#111827" />
        <path d="M52 80c3 4 13 4 16 0" stroke="#111827" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 120 120" className="h-full w-full">
      <circle cx="60" cy="60" r="34" fill="#f6b26b" />
      <circle cx="34" cy="40" r="12" fill="#8d5524" />
      <circle cx="86" cy="40" r="12" fill="#8d5524" />
      <circle cx="48" cy="58" r="4" fill="#1f2937" />
      <circle cx="72" cy="58" r="4" fill="#1f2937" />
      <ellipse cx="60" cy="69" rx="8" ry="6" fill="#fff0db" />
      <path d="M53 78c2.5 4 11.5 4 14 0" stroke="#1f2937" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M94 86c14-3 22-13 18-24-3-8-12-11-18-9 9 3 13 12 10 20-2 6-6 10-10 13z" fill="#8d5524" />
    </svg>
  )
}

const companionCopy: Record<LoadingSpriteVariant, string> = {
  squirrel: "Squirrel is sorting acorns and bytes.",
  rabbit: "Rabbit is lining up the next hop.",
  badger: "Badger is checking every burrow twice.",
}

export function LoadingSprite({
  variant = "squirrel",
  title = "One tiny moment",
  subtitle,
  className,
  compact = false,
}: LoadingSpriteProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center text-center", compact ? "gap-2" : "gap-3", className)}>
      <div className={cn("loading-sprite-stage", compact ? "h-20 w-20" : "h-28 w-28")}>
        <div className="loading-sprite-shadow" />
        <div className="loading-sprite-buddy">
          <SpriteFace variant={variant} />
        </div>
        <div className="loading-sprite-trinket" />
      </div>
      <div className="space-y-1">
        <p className={cn("font-medium text-foreground", compact ? "text-sm" : "text-base")}>{title}</p>
        <p className={cn("text-muted-foreground", compact ? "text-xs" : "text-sm")}>
          {subtitle || companionCopy[variant]}
        </p>
      </div>
    </div>
  )
}