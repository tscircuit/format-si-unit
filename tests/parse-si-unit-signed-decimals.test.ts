import { expect, test } from "bun:test"
import { parseSiUnit } from "../index"

test("parseSiUnit handles signed and decimal inputs", () => {
  expect(parseSiUnit("-2.2k")).toBe(-2200)
  expect(parseSiUnit("+.5M")).toBe(500_000)
  expect(parseSiUnit("1e3m")).toBe(1)
})
