import { expect, test } from "bun:test"
import { formatSiUnit } from "../index"

test("formatSiUnit handles small numbers", () => {
  expect(formatSiUnit(0.001)).toBe("1m")
  expect(formatSiUnit(0.000001)).toBe("1µ")
  expect(formatSiUnit(0.0001)).toBe("100µ")
  expect(formatSiUnit(0.000000001)).toBe("1n")
})
