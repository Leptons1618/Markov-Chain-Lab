import type { MarkovChain } from "@/core/domain/types"

import type { ToolMode } from "./behavior"

export interface StarterTemplate {
  id: string
  name: string
  description: string
  automatonType: "markov" | "dfa" | "nfa"
  recommendedMode: ToolMode
  chain: MarkovChain
}

const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    id: "weather-loop",
    name: "Weather Loop",
    description: "A simple Markov chain for steady-state and convergence experiments.",
    automatonType: "markov",
    recommendedMode: "learn",
    chain: {
      states: [
        { id: "sunny", name: "Sunny", x: 320, y: 220, color: "#f59e0b", isInitial: true },
        { id: "cloudy", name: "Cloudy", x: 560, y: 220, color: "#64748b" },
        { id: "rainy", name: "Rainy", x: 440, y: 430, color: "#0ea5e9", isFinal: true },
      ],
      transitions: [
        { id: "t1", from: "sunny", to: "sunny", probability: 0.5 },
        { id: "t2", from: "sunny", to: "cloudy", probability: 0.3 },
        { id: "t3", from: "sunny", to: "rainy", probability: 0.2 },
        { id: "t4", from: "cloudy", to: "sunny", probability: 0.2 },
        { id: "t5", from: "cloudy", to: "cloudy", probability: 0.5 },
        { id: "t6", from: "cloudy", to: "rainy", probability: 0.3 },
        { id: "t7", from: "rainy", to: "sunny", probability: 0.25 },
        { id: "t8", from: "rainy", to: "cloudy", probability: 0.35 },
        { id: "t9", from: "rainy", to: "rainy", probability: 0.4 },
      ],
    },
  },
  {
    id: "binary-even",
    name: "Even Binary DFA",
    description: "Accepts binary strings with an even number of 1s.",
    automatonType: "dfa",
    recommendedMode: "validate",
    chain: {
      states: [
        { id: "even", name: "Even", x: 340, y: 280, color: "#10b981", isInitial: true, isFinal: true },
        { id: "odd", name: "Odd", x: 620, y: 280, color: "#ef4444" },
      ],
      transitions: [
        { id: "t1", from: "even", to: "even", probability: 1, label: "0" },
        { id: "t2", from: "even", to: "odd", probability: 1, label: "1" },
        { id: "t3", from: "odd", to: "odd", probability: 1, label: "0" },
        { id: "t4", from: "odd", to: "even", probability: 1, label: "1" },
      ],
    },
  },
  {
    id: "branching-grammar",
    name: "Branching Grammar NFA",
    description: "A small labeled automaton for grammar conversion and ambiguity checks.",
    automatonType: "nfa",
    recommendedMode: "workbench",
    chain: {
      states: [
        { id: "q0", name: "q0", x: 300, y: 260, color: "#8b5cf6", isInitial: true },
        { id: "q1", name: "q1", x: 520, y: 180, color: "#ec4899" },
        { id: "q2", name: "q2", x: 520, y: 360, color: "#22c55e", isFinal: true },
      ],
      transitions: [
        { id: "t1", from: "q0", to: "q1", probability: 1, label: "a" },
        { id: "t2", from: "q0", to: "q2", probability: 1, label: "a" },
        { id: "t3", from: "q1", to: "q2", probability: 1, label: "b" },
        { id: "t4", from: "q2", to: "q2", probability: 1, label: "b" },
      ],
    },
  },
]

export function getStarterTemplates(mode?: ToolMode): StarterTemplate[] {
  if (!mode) return STARTER_TEMPLATES
  return STARTER_TEMPLATES.filter((template) => template.recommendedMode === mode)
}

export function getStarterTemplateById(templateId: string): StarterTemplate | undefined {
  return STARTER_TEMPLATES.find((template) => template.id === templateId)
}