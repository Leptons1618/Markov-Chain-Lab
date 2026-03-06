/**
 * Grammar domain — re-exports grammar utilities with canonical types.
 */
export {
  validateGrammar,
  formatGrammar,
  getAllSymbols,
  isRegularGrammar,
  analyzeGrammar,
} from "@/lib/grammar"

export type {
  Grammar,
  ProductionRule,
  GrammarAnalysis,
} from "@/lib/grammar"

export { parseGrammar, grammarToChain } from "@/lib/grammar-parser"

export type { ParseError, ParseResult } from "@/lib/grammar-parser"

export {
  chainToRegularGrammar,
  chainToProbabilisticGrammar,
} from "@/lib/grammar-conversion"
