"use client"

import type React from "react"

interface ToolsCanvasSurfaceProps {
  canvasRef: React.RefObject<HTMLDivElement | null>
  canvasContentRef: React.RefObject<HTMLDivElement | null>
  isPanning: boolean
  draggingStateId: string | null
  panOffset: { x: number; y: number }
  scale: number
  canvasWidth: number
  canvasHeight: number
  onClick: (event: React.MouseEvent<HTMLDivElement>) => void
  onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void
  onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => void
  onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => void
  onWheel: (event: React.WheelEvent<HTMLDivElement>) => void
  children: React.ReactNode
}

export function ToolsCanvasSurface({
  canvasRef,
  canvasContentRef,
  isPanning,
  draggingStateId,
  panOffset,
  scale,
  canvasWidth,
  canvasHeight,
  onClick,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onWheel,
  children,
}: ToolsCanvasSurfaceProps) {
  return (
    <div
      ref={canvasRef}
      className={`w-full h-full bg-gradient-to-br from-muted/5 via-background to-muted/10 relative overflow-hidden select-none ${
        isPanning ? "cursor-grabbing" : draggingStateId ? "cursor-move" : "cursor-crosshair"
      }`}
      style={{
        touchAction: draggingStateId ? "none" : "pan-x pan-y pinch-zoom",
      }}
      onClick={onClick}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onWheel={onWheel}
      onContextMenu={(event) => event.preventDefault()}
      onTouchStart={(event) => {
        if ((event.target as HTMLElement).closest("[data-node-id]")) {
          event.preventDefault()
        }
      }}
    >
      <div
        ref={canvasContentRef}
        style={{
          transform: `translate3d(${panOffset.x}px, ${panOffset.y}px, 0) scale(${scale})`,
          transformOrigin: "0 0",
          width: canvasWidth,
          height: canvasHeight,
          position: "absolute",
          left: "50%",
          top: "50%",
          marginLeft: -canvasWidth / 2,
          marginTop: -canvasHeight / 2,
          willChange: draggingStateId || isPanning ? "transform" : "auto",
          transition: draggingStateId || isPanning ? "none" : "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        {children}
      </div>
    </div>
  )
}