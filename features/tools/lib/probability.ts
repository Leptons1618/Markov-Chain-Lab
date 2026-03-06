const PROBABILITY_SCALE = 1_000_000

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

export const roundProbability = (value: number) => {
  const clamped = clamp01(value)
  return Math.round(clamped * PROBABILITY_SCALE) / PROBABILITY_SCALE
}

export const distributeEvenly = (total: number, count: number): number[] => {
  if (count <= 0) return []

  const normalizedTotal = clamp01(total)
  const shares: number[] = []
  let distributed = 0

  for (let index = 0; index < count; index++) {
    const slotsRemaining = count - index
    const remainingTotal = normalizedTotal - distributed
    const share = index === count - 1
      ? roundProbability(remainingTotal)
      : roundProbability(remainingTotal / slotsRemaining)
    const safeShare = clamp01(share)
    shares.push(safeShare)
    distributed += safeShare
  }

  return shares
}
