import { expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

test("parseAndConvertSiUnit converts length, time, and volume variants", () => {
  expect(parseAndConvertSiUnit("2.54cm")).toEqual({
    parsedUnit: "cm",
    unitOfValue: "mm",
    value: 25.4,
  })
  expect(parseAndConvertSiUnit("1in")).toEqual({
    parsedUnit: "in",
    unitOfValue: "mm",
    value: 25.4,
  })
  expect(parseAndConvertSiUnit("5s")).toEqual({
    parsedUnit: "s",
    unitOfValue: "ms",
    value: 5000,
  })
  expect(parseAndConvertSiUnit("1.5L")).toEqual({
    parsedUnit: "L",
    unitOfValue: "ml",
    value: 1500,
  })
})
