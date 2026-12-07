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
