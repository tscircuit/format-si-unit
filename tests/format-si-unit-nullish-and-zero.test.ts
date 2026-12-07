import { expect, test } from "bun:test"
import { formatSiUnit } from "../index"

test("formatSiUnit handles edge cases", () => {
  expect(formatSiUnit(0)).toBe("0")
  expect(formatSiUnit()).toBe("")
  expect(formatSiUnit(null)).toBe("")
})
