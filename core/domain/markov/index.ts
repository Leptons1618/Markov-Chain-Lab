/**
 * Markov domain — re-exports analysis utilities with canonical types.
 */
export {
  buildTransitionMatrix,
  computeStationaryDistribution,
  computeConvergenceRate,
} from "@/lib/markov-analysis"

export type {
  ChainProperties,
  ConvergenceAnalysis,
} from "@/lib/markov-analysis"
