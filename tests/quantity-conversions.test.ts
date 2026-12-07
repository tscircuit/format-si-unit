import { expect, test } from "bun:test"
import { type BaseTscircuitUnit, parseAndConvertSiUnit } from "../index"

test("converts valid quantity strings", () => {
  const conversions: Array<
    [
      source: string,
      target: BaseTscircuitUnit | undefined,
      expected: ReturnType<typeof parseAndConvertSiUnit>,
    ]
  > = [
    ["10kΩ", "Ω", { parsedUnit: "kΩ", unitOfValue: "Ω", value: 10_000 }],
    ["10 kΩ", "Ω", { parsedUnit: "kΩ", unitOfValue: "Ω", value: 10_000 }],
    // U+2126 OHM SIGN, not the U+03A9 omega used elsewhere
    [
      "10k\u2126",
      "Ω",
      { parsedUnit: "k\u2126", unitOfValue: "Ω", value: 10_000 },
    ],
    ["4.7KOhm", "Ω", { parsedUnit: "KOhm", unitOfValue: "Ω", value: 4700 }],
    ["100R", "Ω", { parsedUnit: "R", unitOfValue: "Ω", value: 100 }],
    ["1Megohm", "Ω", { parsedUnit: "Megohm", unitOfValue: "Ω", value: 1e6 }],
    ["10k", "Ω", { parsedUnit: null, unitOfValue: "Ω", value: 10_000 }],
    ["10m", "Ω", { parsedUnit: null, unitOfValue: "Ω", value: 0.01 }],
    ["1e3", "Ω", { parsedUnit: null, unitOfValue: null, value: 1000 }],
    ["10k", undefined, { parsedUnit: null, unitOfValue: null, value: 10_000 }],
    ["10m", undefined, { parsedUnit: "m", unitOfValue: "mm", value: 10_000 }],
    ["10m", "mm", { parsedUnit: "m", unitOfValue: "mm", value: 10_000 }],
    ["1\u00b5F", "F", { parsedUnit: "\u00b5F", unitOfValue: "F", value: 1e-6 }], // U+00B5 MICRO SIGN
    ["1\u00b5", "F", { parsedUnit: null, unitOfValue: "F", value: 1e-6 }],
    ["2.2e-6F", "F", { parsedUnit: "F", unitOfValue: "F", value: 2.2e-6 }],
    [".5uF", "F", { parsedUnit: "uF", unitOfValue: "F", value: 5e-7 }],
    ["1GHz", "Hz", { parsedUnit: "GHz", unitOfValue: "Hz", value: 1e9 }],
    ["1.5e-3kΩ", "Ω", { parsedUnit: "kΩ", unitOfValue: "Ω", value: 1.5 }],
    ["10.kΩ", "Ω", { parsedUnit: "kΩ", unitOfValue: "Ω", value: 10_000 }],
    ["10\u2126", "Ω", { parsedUnit: "\u2126", unitOfValue: "Ω", value: 10 }],
    ["1kg", undefined, { parsedUnit: "kg", unitOfValue: "g", value: 1000 }],
    ["10k", "g", { parsedUnit: null, unitOfValue: "g", value: 10_000 }],
    ["+5V", "V", { parsedUnit: "V", unitOfValue: "V", value: 5 }],
    [" -3.3 V ", "V", { parsedUnit: "V", unitOfValue: "V", value: -3.3 }],
    ["250ma", "A", { parsedUnit: "ma", unitOfValue: "A", value: 0.25 }],
    ["1\u03bcA", "A", { parsedUnit: "\u03bcA", unitOfValue: "A", value: 1e-6 }], // U+03BC GREEK MU
    ["10pH", "H", { parsedUnit: "pH", unitOfValue: "H", value: 1e-11 }],
    ["1nm", undefined, { parsedUnit: "nm", unitOfValue: "mm", value: 1e-6 }],
    ["1ns", undefined, { parsedUnit: "ns", unitOfValue: "ms", value: 1e-6 }],
    ["1nL", undefined, { parsedUnit: "nL", unitOfValue: "ml", value: 1e-6 }],
    ["1fs", undefined, { parsedUnit: "fs", unitOfValue: "ms", value: 1e-12 }],
    ["1mL", undefined, { parsedUnit: "mL", unitOfValue: "ml", value: 1 }],
    ["2ft", undefined, { parsedUnit: "ft", unitOfValue: "mm", value: 609.6 }],
    ["90deg", "deg", { parsedUnit: "deg", unitOfValue: "deg", value: 90 }],
  ]
  for (const [source, target, expected] of conversions) {
    expect(parseAndConvertSiUnit(source, target)).toEqual(expected)
  }
  expect(parseAndConvertSiUnit("1mrad").value).toBe(1e-3 * (180 / Math.PI))
  expect(parseAndConvertSiUnit("10mil").value).toBeCloseTo(0.254, 12)
})
