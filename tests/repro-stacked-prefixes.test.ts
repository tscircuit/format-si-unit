import { expect, test } from "bun:test"
import { type BaseTscircuitUnit, parseAndConvertSiUnit } from "../index"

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

test("rejects malformed and out of range numbers", () => {
  for (const source of [
    "",
    "   ",
    ".",
    ".V",
    "-",
    "+",
    "abc",
    "NaN",
    "Infinity",
  ]) {
    expect(() => parseAndConvertSiUnit(source, "V")).toThrow(
      `Invalid value "${source}": expected a number`,
    )
  }
  for (const source of [
    "1.2.3",
    "1e",
    "1e+",
    "1e-",
    "1e+V",
    "1e3.5",
    "1e V",
    "1e3e4",
    "10ee3",
    "1e.5",
    "10-5",
    "10 20",
  ]) {
    expect(() => parseAndConvertSiUnit(source)).toThrow(
      `Invalid value "${source}": malformed number`,
    )
  }
  for (const source of ["1e309", "-1e309", "1e308kΩ"]) {
    expect(() => parseAndConvertSiUnit(source, "Ω")).toThrow(
      `Invalid value "${source}": out of range`,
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
  expect(() => parseAndConvertSiUnit({ x: "10mm", y: "5V" })).toThrow(
    'Invalid value "5V": expected mm, got "V" (V)',
  )
  expect(() => parseAndConvertSiUnit({ x: "10k", y: "5mm" })).toThrow(
    'Invalid value "10k": mm cannot take a bare prefix "k"',
  )
  expect(() => parseAndConvertSiUnit({ x: "5mm", y: "10k" })).toThrow(
    'Invalid value "10k": mm cannot take a bare prefix "k"',
  )
  // Without a requested unit "10m" is meters, in either coordinate
  expect(() => parseAndConvertSiUnit({ x: "5Ω", y: "10m" })).toThrow(
    'Invalid value "10m": expected Ω, got "m" (mm)',
  )
  expect(() => parseAndConvertSiUnit({ x: "10m", y: "5Ω" })).toThrow(
    'Invalid value "5Ω": expected mm, got "Ω" (Ω)',
  )
  expect(() => parseAndConvertSiUnit({ x: "5ms", y: "10m" })).toThrow(
    'Invalid value "10m": expected ms, got "m" (mm)',
  )
  expect(() => parseAndConvertSiUnit({ x: "10m", y: "5ms" })).toThrow(
    'Invalid value "5ms": expected mm, got "ms" (ms)',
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

test("rejects inputs that are not strings, numbers or points", () => {
  expect(() => parseAndConvertSiUnit(true as never, "Ω")).toThrow(
    "expected a string, number or { x, y } point, got boolean",
  )
  for (const input of [{}, [], { x: "10mm" }]) {
    expect(() => parseAndConvertSiUnit(input as never)).toThrow(
      "expected a string, number or { x, y } point, got object",
    )
  }
  expect(() =>
    parseAndConvertSiUnit({ x: { x: "1mm", y: "2mm" }, y: "3mm" } as never),
  ).toThrow("got object")
})

test("handles points and numeric inputs", () => {
  expect(parseAndConvertSiUnit({ x: null, y: "5mm" } as never)).toEqual({
    parsedUnit: null,
    unitOfValue: null,
    value: null,
  })
  expect(parseAndConvertSiUnit({ x: "5mm", y: null } as never).value).toBe(null)
  expect(() => parseAndConvertSiUnit({ x: null, y: "bad" } as never)).toThrow(
    'Invalid value "bad": expected a number',
  )
  expect(parseAndConvertSiUnit({ x: "10k", y: "5Ω" })).toEqual({
    parsedUnit: "Ω",
    unitOfValue: "Ω",
    value: { x: 10_000, y: 5 },
  })
  expect(parseAndConvertSiUnit({ x: "5Ω", y: "10k" })).toEqual({
    parsedUnit: "Ω",
    unitOfValue: "Ω",
    value: { x: 5, y: 10_000 },
  })
  expect(parseAndConvertSiUnit({ x: "10m", y: "5Ω" }, "Ω")).toEqual({
    parsedUnit: "Ω",
    unitOfValue: "Ω",
    value: { x: 0.01, y: 5 },
  })
  expect(parseAndConvertSiUnit({ x: 0, y: "5mm" })).toEqual({
    parsedUnit: "mm",
    unitOfValue: "mm",
    value: { x: 0, y: 5 },
  })
  expect(parseAndConvertSiUnit(Number.POSITIVE_INFINITY, "Ω").value).toBe(
    Number.POSITIVE_INFINITY,
  )
  expect(parseAndConvertSiUnit(Number.NaN, "Ω").value).toBeNaN()
})

test("reads one prefix followed by a matching unit", () => {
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
