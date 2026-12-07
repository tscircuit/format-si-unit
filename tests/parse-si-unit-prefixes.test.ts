import { expect, test } from "bun:test"
import { parseSiUnit } from "../index"

test("parseSiUnit handles basic cases", () => {
  expect(parseSiUnit("1k")).toBe(1000)
  expect(parseSiUnit("1K")).toBe(1000)
  expect(parseSiUnit("1.5k")).toBe(1500)
  expect(parseSiUnit("1M")).toBe(1_000_000)
})
