import { expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

test("parseAndConvertSiUnit converts known tscircuit units to base units", () => {
  expect(parseAndConvertSiUnit("10kΩ")).toEqual({
    parsedUnit: "kΩ",
    unitOfValue: "Ω",
    value: 10_000,
  })
  expect(parseAndConvertSiUnit("2.2uF")).toEqual({
    parsedUnit: "uF",
    unitOfValue: "F",
    value: 0.0000022,
  })
  expect(parseAndConvertSiUnit("1μF")).toEqual({
    parsedUnit: "μF",
    unitOfValue: "F",
    value: 0.000001,
  })
  expect(parseAndConvertSiUnit("90deg")).toEqual({
    parsedUnit: "deg",
    unitOfValue: "deg",
    value: 90,
  })
  expect(parseAndConvertSiUnit("1rad").value).toBeCloseTo(180 / Math.PI)
})
