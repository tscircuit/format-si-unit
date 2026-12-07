import { expect, test } from "bun:test"
import { parseSiUnit } from "../index"

test("parseSiUnit returns NaN for invalid inputs", () => {
  expect(parseSiUnit("abc")).toBeNaN()
  expect(parseSiUnit("1kk")).toBeNaN()
  expect(parseSiUnit("1 k")).toBeNaN()
  expect(parseSiUnit("10mA")).toBeNaN()
})
