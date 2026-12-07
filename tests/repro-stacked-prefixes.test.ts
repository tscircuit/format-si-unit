import { expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

// tscircuit/core#6084: these invalid literals used to parse as a different
// number instead of throwing, e.g. "10kkΩ" -> 10 MΩ and "10kk" -> 10 Ω
const stackedPrefixCases: Array<[source: string, target: "Ω" | "F" | "Hz"]> = [
  ["10kk", "Ω"],
  ["10k-", "Ω"],
  ["10kΩΩ", "Ω"],
  ["10kkΩ", "Ω"],
  ["1kMΩ", "Ω"],
  ["10k 1%", "Ω"],
  ["1kpF", "F"],
  ["100nnF", "F"],
  ["1kMHz", "Hz"],
]

test("rejects stacked prefixes and leftover unit text", () => {
  for (const [source, target] of stackedPrefixCases) {
    expect(() => parseAndConvertSiUnit(source, target)).toThrow(
      `Invalid value "${source}": unknown unit`,
    )
  }
})
