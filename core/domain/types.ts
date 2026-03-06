/**
 * Canonical domain types shared across all modules.
 * Single source of truth — other modules re-export from here.
 */

export interface State {
  id: string
  name: string
  x: number
  y: number
  color: string
  isInitial?: boolean
  isFinal?: boolean
}

export interface Transition {
  id: string
  from: string
  to: string
  probability: number
  label?: string
}

export interface MarkovChain {
  states: State[]
  transitions: Transition[]
}

export interface SimulationMetrics {
  stateVisits: Record<string, number>
  transitionUsage: Record<string, number>
  pathHistory: string[]
}

export interface SavedDesign {
  id: string
  name: string
  savedAt: string
  chain: MarkovChain
}

export type AutomatonType = "markov" | "dfa" | "nfa"

export type ActiveTab = "build" | "simulate" | "analyze" | "grammar"

/**
 * Lightweight state/transition types for analysis functions
 * that don't need canvas coordinates (x, y, color).
 */
export interface AnalysisState {
  id: string
  name: string
  isInitial?: boolean
  isFinal?: boolean
}

export interface AnalysisChain {
  states: AnalysisState[]
  transitions: Transition[]
}
