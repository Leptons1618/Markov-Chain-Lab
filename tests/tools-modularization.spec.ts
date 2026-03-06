import { expect, test } from "@playwright/test"

import { markov } from "@/core/domain"
import type { MarkovChain } from "@/core/domain/types"
import { getCanvasDimensions, scaleDesignToCanvas } from "@/features/tools/lib/canvas"
import { clamp01, distributeEvenly, roundProbability } from "@/features/tools/lib/probability"
import { clientToWorldPoint, fitStatesToViewport, getZoomPanAroundClientPoint } from "@/features/tools/lib/workspace-view"

test.describe("tools modularization helpers", () => {
  test("probability helpers clamp and distribute deterministically", async () => {
    expect(clamp01(-0.5)).toBe(0)
    expect(clamp01(1.5)).toBe(1)
    expect(roundProbability(0.3333339)).toBe(0.333334)

    const shares = distributeEvenly(1, 3)

    expect(shares).toHaveLength(3)
    expect(shares.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1, 6)
    for (const share of shares) {
      expect(Math.abs(share - 1 / 3)).toBeLessThanOrEqual(0.000001)
    }
  })

  test("scaleDesignToCanvas keeps design within the target viewport", async () => {
    const source: MarkovChain = {
      states: [
        { id: "a", name: "A", x: 100, y: 100, color: "#111" },
        { id: "b", name: "B", x: 1700, y: 1100, color: "#222" },
      ],
      transitions: [{ id: "t1", from: "a", to: "b", probability: 1 }],
    }

    const { width, height } = getCanvasDimensions("phone")
    const scaled = scaleDesignToCanvas(source, width, height)

    expect(scaled.transitions).toEqual(source.transitions)
    expect(scaled.states).toHaveLength(2)

    for (const state of scaled.states) {
      expect(state.x).toBeGreaterThanOrEqual(0)
      expect(state.x).toBeLessThanOrEqual(width)
      expect(state.y).toBeGreaterThanOrEqual(0)
      expect(state.y).toBeLessThanOrEqual(height)
    }
  })

  test("workspace view helpers preserve pointer anchors and fit designs", async () => {
    const rect = { left: 20, top: 10, width: 1000, height: 800 }
    const canvas = { width: 2000, height: 1500 }
    const view = {
      pan: { x: -120, y: 90 },
      scale: 1,
    }

    const worldPoint = clientToWorldPoint({ x: 520, y: 310 }, rect, canvas, view.pan, view.scale)
    const zoomedPan = getZoomPanAroundClientPoint(
      { x: 520, y: 310 },
      rect,
      canvas,
      view,
      2,
      { maxPanX: 3000, maxPanY: 3000 },
    )
    const worldPointAfterZoom = clientToWorldPoint({ x: 520, y: 310 }, rect, canvas, zoomedPan, 2)

    expect(worldPointAfterZoom.x).toBeCloseTo(worldPoint.x, 6)
    expect(worldPointAfterZoom.y).toBeCloseTo(worldPoint.y, 6)

    const fitted = fitStatesToViewport(
      [
        { x: 100, y: 100 },
        { x: 1700, y: 1100 },
      ],
      rect,
      canvas,
      {
        minScale: 0.1,
        maxScale: 3,
        maxPanX: 3000,
        maxPanY: 3000,
      },
    )

    expect(fitted).not.toBeNull()
    expect(fitted?.scale).toBeGreaterThan(0.1)
    expect(fitted?.scale).toBeLessThanOrEqual(3)
    expect(Math.abs(fitted?.pan.x ?? 0)).toBeLessThanOrEqual(3000)
    expect(Math.abs(fitted?.pan.y ?? 0)).toBeLessThanOrEqual(3000)
  })

  test("core domain markov barrel remains usable", async () => {
    const states = [
      { id: "s1", name: "S1", isInitial: true },
      { id: "s2", name: "S2", isFinal: true },
    ]
    const transitions = [
      { id: "t1", from: "s1", to: "s2", probability: 1 },
      { id: "t2", from: "s2", to: "s2", probability: 1 },
    ]

    const matrix = markov.buildTransitionMatrix(states, transitions)
    const analysis = markov.computeStationaryDistribution(states, transitions)

    expect(matrix).toEqual([
      [0, 1],
      [0, 1],
    ])
    expect(analysis.converged).toBeTruthy()
    expect(analysis.stationaryDistribution[1]).toBeCloseTo(1, 6)
  })
})
