import { expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

test("parseAndConvertSiUnit uses bare SI prefixes with and without a requested unit", () => {
  expect(parseAndConvertSiUnit("10k")).toEqual({
    parsedUnit: null,
    unitOfValue: null,
    value: 10_000,
  })
  expect(parseAndConvertSiUnit("10k", "Ω")).toEqual({
    parsedUnit: null,
    unitOfValue: "Ω",
    value: 10_000,
  })
})
