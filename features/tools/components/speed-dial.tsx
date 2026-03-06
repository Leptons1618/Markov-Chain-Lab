"use client"

import type React from "react"

import { useCallback, useEffect, useRef, useState } from "react"

interface SpeedDialProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
}

export function SpeedDial({ value, onChange, min = 50, max = 1000, step = 50 }: SpeedDialProps) {
  const [isDragging, setIsDragging] = useState(false)
  const dialRef = useRef<HTMLDivElement>(null)

  const percentage = ((value - min) / (max - min)) * 100
  const angle = (percentage / 100) * 270 - 135

  const handleMouseDown = useCallback((event: React.MouseEvent) => {
    event.preventDefault()
    setIsDragging(true)
  }, [])

  useEffect(() => {
    if (!isDragging) return

    const handleMouseMove = (event: MouseEvent) => {
      if (!dialRef.current) return

      const rect = dialRef.current.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const dx = event.clientX - centerX
      const dy = event.clientY - centerY
      let nextAngle = Math.atan2(dy, dx) * (180 / Math.PI)
      nextAngle += 90
      if (nextAngle < 0) nextAngle += 360

      let normalizedAngle = nextAngle
      if (normalizedAngle > 180) normalizedAngle -= 360
      normalizedAngle = Math.max(-135, Math.min(135, normalizedAngle))

      const nextPercentage = ((normalizedAngle + 135) / 270) * 100
      const nextValue = Math.round((min + (nextPercentage / 100) * (max - min)) / step) * step
      const clampedValue = Math.max(min, Math.min(max, nextValue))

      if (clampedValue !== value) {
        onChange(clampedValue)
      }
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    document.addEventListener("mousemove", handleMouseMove)
    document.addEventListener("mouseup", handleMouseUp)

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isDragging, max, min, onChange, step, value])

  const handleWheel = useCallback((event: React.WheelEvent) => {
    event.preventDefault()
    const delta = event.deltaY > 0 ? step : -step
    const nextValue = Math.max(min, Math.min(max, value + delta))
    const clampedValue = Math.round(nextValue / step) * step

    if (clampedValue !== value) {
      onChange(clampedValue)
    }
  }, [max, min, onChange, step, value])

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <div
          ref={dialRef}
          className="relative flex h-20 w-20 cursor-pointer touch-none select-none items-center justify-center rounded-full border-2 border-border bg-muted/30"
          onMouseDown={handleMouseDown}
          onWheel={handleWheel}
        >
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="hsl(var(--muted-foreground) / 0.2)"
              strokeWidth="2"
              strokeDasharray={`${270 * Math.PI * 40 / 180} ${360 * Math.PI * 40 / 180}`}
              transform="rotate(-135 50 50)"
            />
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="2.5"
              strokeDasharray={`${(percentage / 100) * 270 * Math.PI * 40 / 180} ${360 * Math.PI * 40 / 180}`}
              transform="rotate(-135 50 50)"
              style={{ transition: "none" }}
            />
          </svg>

          <div
            className="absolute h-6 w-1 origin-bottom rounded-full bg-primary"
            style={{
              transform: `rotate(${angle}deg)`,
              transformOrigin: "50% 100%",
              top: "50%",
              left: "50%",
              marginLeft: "-2px",
              marginTop: "-24px",
              transition: "none",
            }}
          />
        </div>
        <div className="absolute -bottom-5 left-0 right-0 flex justify-between text-[9px] text-muted-foreground">
          <span>Fast</span>
          <span>Slow</span>
        </div>
      </div>
    </div>
  )
}
