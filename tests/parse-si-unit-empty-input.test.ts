import { expect, test } from "bun:test"
import { parseSiUnit } from "../index"

test("parseSiUnit handles edge cases", () => {
  expect(parseSiUnit("0")).toBe(0)
  expect(parseSiUnit()).toBeUndefined()
  expect(parseSiUnit(null)).toBeUndefined()
  expect(parseSiUnit("")).toBeUndefined()
  expect(parseSiUnit("   ")).toBeUndefined()
})
