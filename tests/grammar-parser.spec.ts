import { test, expect } from "@playwright/test"
import { grammarToChain } from "@/lib/grammar-parser"
import type { Grammar } from "@/lib/grammar"

test.describe("grammarToChain terminal-only productions", () => {
  test("creates terminal transition to synthetic final state for S -> a", async () => {
    const grammar: Grammar = {
      variables: ["S"],
      terminals: ["a"],
      startVariable: "S",
      productions: [
        { variable: "S", alternatives: [["a"]] },
      ],
    }

    const { chain, errors } = grammarToChain(grammar, "dfa")

    expect(errors).toEqual([])
    expect(chain.states.length).toBe(2)

    const startState = chain.states.find((s) => s.name === "S")
    expect(startState).toBeTruthy()
    expect(startState?.isFinal).toBeFalsy()

    const finalState = chain.states.find((s) => s.name.startsWith("FINAL"))
    expect(finalState).toBeTruthy()
    expect(finalState?.isFinal).toBeTruthy()

    expect(chain.transitions).toHaveLength(1)
    const t = chain.transitions[0]
    expect(t.from).toBe(startState?.id)
    expect(t.to).toBe(finalState?.id)
    expect(t.label).toBe("a")
  })

  test("keeps epsilon acceptance on source while still consuming terminal for S -> a | epsilon", async () => {
    const grammar: Grammar = {
      variables: ["S"],
      terminals: ["a"],
      startVariable: "S",
      productions: [
        { variable: "S", alternatives: [["a"], []] },
      ],
    }

    const { chain, errors } = grammarToChain(grammar, "dfa")

    expect(errors).toEqual([])

    const startState = chain.states.find((s) => s.name === "S")
    expect(startState).toBeTruthy()
    expect(startState?.isFinal).toBeTruthy()

    const finalState = chain.states.find((s) => s.name.startsWith("FINAL"))
    expect(finalState).toBeTruthy()
    expect(finalState?.isFinal).toBeTruthy()

    const aTransition = chain.transitions.find((t) => t.from === startState?.id && t.label === "a")
    expect(aTransition).toBeTruthy()
    expect(aTransition?.to).toBe(finalState?.id)
  })

  test("handles mixed variable and terminal-only productions", async () => {
    const grammar: Grammar = {
      variables: ["S", "A"],
      terminals: ["a", "b"],
      startVariable: "S",
      productions: [
        { variable: "S", alternatives: [["a", "A"]] },
        { variable: "A", alternatives: [["b"]] },
      ],
    }

    const { chain, errors } = grammarToChain(grammar, "dfa")

    expect(errors).toEqual([])

    const s = chain.states.find((state) => state.name === "S")
    const a = chain.states.find((state) => state.name === "A")
    const finalState = chain.states.find((state) => state.name.startsWith("FINAL"))

    expect(s).toBeTruthy()
    expect(a).toBeTruthy()
    expect(finalState).toBeTruthy()

    const sToA = chain.transitions.find((t) => t.from === s?.id && t.to === a?.id)
    expect(sToA).toBeTruthy()
    expect(sToA?.label).toBe("a")

    const aToFinal = chain.transitions.find((t) => t.from === a?.id && t.to === finalState?.id)
    expect(aToFinal).toBeTruthy()
    expect(aToFinal?.label).toBe("b")

    expect(a?.isFinal).toBeFalsy()
  })
})
