import { expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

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
