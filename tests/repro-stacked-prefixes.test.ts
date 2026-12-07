import { expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

// tscircuit/core#6084: these typos parse as a different number instead of
// throwing, e.g. "10kkΩ" -> 10 MΩ and "10kk" -> 10 Ω.
// Marked test.failing until the parser rejects them.
const typos: Array<[typo: string, unit: "Ω" | "F" | "Hz"]> = [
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

test.failing("rejects stacked prefixes and leftover unit text", () => {
  for (const [typo, unit] of typos) {
    expect(() => parseAndConvertSiUnit(typo, unit)).toThrow(`"${typo}"`)
  }
})

test("shows what the typos parse to today", () => {
  expect(parseAndConvertSiUnit("10kk", "Ω").value).toBe(10)
  expect(parseAndConvertSiUnit("10k-", "Ω").value).toBe(10)
  expect(parseAndConvertSiUnit("10kΩΩ", "Ω").value).toBe(10)
  expect(parseAndConvertSiUnit("10kkΩ", "Ω").value).toBe(10_000_000)
  expect(parseAndConvertSiUnit("1kMΩ", "Ω").value).toBe(1e9)
  expect(parseAndConvertSiUnit("1kpF", "F").value).toBeCloseTo(1e-9, 20)
  expect(parseAndConvertSiUnit("100nnF", "F").value).toBeCloseTo(1e-16, 25)
  expect(parseAndConvertSiUnit("1kMHz", "Hz").value).toBe(1e9)
})
