import type { MarkovChain } from "@/core/domain/types"

export type DeviceType = "phone" | "tablet" | "desktop"

export function getDeviceType(): DeviceType {
  if (typeof window !== "undefined") {
    const width = window.innerWidth
    if (width < 640) return "phone"
    if (width < 1024) return "tablet"
    return "desktop"
  }

  return "desktop"
}

export function getCanvasDimensions(deviceType = getDeviceType()) {
  return {
    width: deviceType === "phone" ? 1200 : deviceType === "tablet" ? 1600 : 2000,
    height: deviceType === "phone" ? 900 : deviceType === "tablet" ? 1200 : 1500,
  }
}

export function scaleDesignToCanvas(design: MarkovChain, targetWidth: number, targetHeight: number): MarkovChain {
  if (!design.states || design.states.length === 0) {
    return design
  }

  const xs = design.states.map((state) => state.x)
  const ys = design.states.map((state) => state.y)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)

  const designWidth = Math.max(10, maxX - minX)
  const designHeight = Math.max(10, maxY - minY)

  const paddingX = targetWidth * 0.1
  const paddingY = targetHeight * 0.1
  const availableWidth = targetWidth - paddingX * 2
  const availableHeight = targetHeight - paddingY * 2

  const scaleX = availableWidth / designWidth
  const scaleY = availableHeight / designHeight
  const scale = Math.min(scaleX, scaleY, 1)

  const scaledWidth = designWidth * scale
  const scaledHeight = designHeight * scale
  const offsetX = (targetWidth - scaledWidth) / 2 - minX * scale
  const offsetY = (targetHeight - scaledHeight) / 2 - minY * scale

  return {
    states: design.states.map((state) => ({
      ...state,
      x: state.x * scale + offsetX,
      y: state.y * scale + offsetY,
    })),
    transitions: design.transitions,
  }
}
