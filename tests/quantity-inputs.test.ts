import { expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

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

test("rejects incompatible units in points", () => {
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
})

test("converts points and handles null coordinates", () => {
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
})
