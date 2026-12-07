import { expect, test } from "bun:test"
import { parseSiUnit } from "../index"

test("parseSiUnit handles small numbers", () => {
  expect(parseSiUnit("1m")).toBe(0.001)
  expect(parseSiUnit("1µ")).toBe(0.000001)
  expect(parseSiUnit("1μ")).toBe(0.000001) // U+03BC Greek mu
  expect(parseSiUnit("1u")).toBe(0.000001)
  expect(parseSiUnit("100µ")).toBeCloseTo(0.0001)
  expect(parseSiUnit("1n")).toBe(0.000000001)
  expect(parseSiUnit("1f")).toBe(0.000000000000001)
})
