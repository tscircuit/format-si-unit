import { expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

test("parseAndConvertSiUnit passes through nullish and unitless values", () => {
  expect(parseAndConvertSiUnit(undefined)).toEqual({
    parsedUnit: null,
    unitOfValue: null,
    value: null,
  })
  expect(parseAndConvertSiUnit(null)).toEqual({
    parsedUnit: null,
    unitOfValue: null,
    value: null,
  })
  expect(parseAndConvertSiUnit(4.7)).toEqual({
    parsedUnit: null,
    unitOfValue: null,
    value: 4.7,
  })
  expect(parseAndConvertSiUnit("4.7")).toEqual({
    parsedUnit: null,
    unitOfValue: null,
    value: 4.7,
  })
})
