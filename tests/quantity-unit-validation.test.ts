import { expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

test("rejects unknown units and prefixes on units that do not take one", () => {
  for (const source of [
    "1kmilliohm",
    "1kmegohm",
    "1kma",
    "1mcm",
    "1kdm",
    "1kdeg",
    "1kmil",
    "5min",
    "1kR",
    "10k Ω",
    "2constructor",
    "2kconstructor",
    "2__proto__",
    "10meg",
    "10W",
    "0.1uf",
    "4k7",
    "10eV",
    "1EHz",
    "10k\nΩ",
    "1kmm",
    "1kms",
    "1kml",
    "1kkm",
  ]) {
    expect(() => parseAndConvertSiUnit(source)).toThrow(
      `Invalid value "${source}": unknown unit`,
    )
  }
})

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
