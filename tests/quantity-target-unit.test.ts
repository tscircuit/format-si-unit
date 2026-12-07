import { expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

test("rejects a unit of the wrong kind", () => {
  expect(() => parseAndConvertSiUnit("10V", "Ω")).toThrow(
    'Invalid value "10V": expected Ω, got "V" (V)',
  )
  expect(() => parseAndConvertSiUnit("10kV", "Ω")).toThrow(
    'Invalid value "10kV": expected Ω, got "kV" (V)',
  )
  expect(() => parseAndConvertSiUnit("10in", "Ω")).toThrow(
    'Invalid value "10in": expected Ω, got "in" (mm)',
  )
  expect(() => parseAndConvertSiUnit("10R", "V")).toThrow(
    'Invalid value "10R": expected V, got "R" (Ω)',
  )
  expect(() => parseAndConvertSiUnit("10m", "ms")).toThrow(
    'Invalid value "10m": ms cannot take a bare prefix "m"',
  )
  for (const target of ["mm", "ms", "ml", "deg"] as const) {
    expect(() => parseAndConvertSiUnit("10k", target)).toThrow(
      `Invalid value "10k": ${target} cannot take a bare prefix "k"`,
    )
  }
})
