import { expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

test("parseAndConvertSiUnit parses unitless scientific notation, signed numbers, and surrounding whitespace", () => {
  expect(parseAndConvertSiUnit("1e3")).toEqual({
    parsedUnit: null,
    unitOfValue: null,
    value: 1000,
  })
  expect(parseAndConvertSiUnit("1e-3")).toEqual({
    parsedUnit: null,
    unitOfValue: null,
    value: 0.001,
  })
  expect(parseAndConvertSiUnit("-2.5E+2")).toEqual({
    parsedUnit: null,
    unitOfValue: null,
    value: -250,
  })
  expect(parseAndConvertSiUnit("+10")).toEqual({
    parsedUnit: null,
    unitOfValue: null,
    value: 10,
  })
  expect(parseAndConvertSiUnit(" 4.7 ")).toEqual({
    parsedUnit: null,
    unitOfValue: null,
    value: 4.7,
  })
  expect(parseAndConvertSiUnit(" 10mm ")).toEqual({
    parsedUnit: "mm",
    unitOfValue: "mm",
    value: 10,
  })
})
