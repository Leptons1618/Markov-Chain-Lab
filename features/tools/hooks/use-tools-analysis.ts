"use client"

import { useEffect, useState } from "react"

import type { AutomatonType, MarkovChain } from "@/core/domain/types"
import { analyzeLanguage } from "@/lib/language-analysis"
import { chainToRegularGrammar } from "@/lib/grammar-conversion"
import type { Grammar } from "@/lib/grammar"
import {
  buildTransitionMatrix,
  computeConvergenceRate,
  computeStationaryDistribution,
  type ChainProperties,
} from "@/lib/markov-analysis"

export interface ToolsConvergenceAnalysis {
  stationaryDistribution: number[]
  converged: boolean
  iterations: number
  chainProperties: ChainProperties
  convergenceRate?: number
}

export interface ToolsLanguageAnalysis {
  languageType: "regular" | "context-free" | "unknown"
  regularExpression?: string
  acceptedExamples: string[]
  rejectedExamples: string[]
  properties: {
    isFinite: boolean
    isEmpty: boolean
    isUniversal: boolean
    alphabet: string[]
  }
  description?: string
}

export function useToolsAnalysis(chain: MarkovChain, automatonType: AutomatonType) {
  const [convergenceAnalysis, setConvergenceAnalysis] = useState<ToolsConvergenceAnalysis | null>(null)
  const [languageAnalysis, setLanguageAnalysis] = useState<ToolsLanguageAnalysis | null>(null)
  const [grammar, setGrammar] = useState<Grammar | null>(null)

  useEffect(() => {
    if (chain.states.length === 0 || chain.transitions.length === 0) {
      setConvergenceAnalysis(null)
      return
    }

    try {
      const matrix = buildTransitionMatrix(chain.states, chain.transitions)
      const analysis = computeStationaryDistribution(chain.states, chain.transitions)
      const convergenceRate = computeConvergenceRate(matrix)
      setConvergenceAnalysis({
        ...analysis,
        convergenceRate: convergenceRate ?? undefined,
      })
    } catch {
      setConvergenceAnalysis(null)
    }
  }, [chain.states, chain.transitions])

  useEffect(() => {
    if ((automatonType !== "dfa" && automatonType !== "nfa") || chain.states.length === 0) {
      setLanguageAnalysis(null)
      return
    }

    try {
      setLanguageAnalysis(analyzeLanguage(chain))
    } catch {
      setLanguageAnalysis(null)
    }
  }, [automatonType, chain.states, chain.transitions])

  useEffect(() => {
    if (chain.states.length === 0) {
      setGrammar(null)
      return
    }

    try {
      setGrammar(chainToRegularGrammar(chain, automatonType))
    } catch {
      setGrammar(null)
    }
  }, [automatonType, chain])

  return {
    convergenceAnalysis,
    languageAnalysis,
    grammar,
  }
}
