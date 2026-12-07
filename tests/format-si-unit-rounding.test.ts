import { expect, test } from "bun:test"
import { formatSiUnit } from "../index"

test("formatSiUnit handles numbers needing rounding", () => {
  expect(formatSiUnit(1234)).toBe("1.23k")
  expect(formatSiUnit(9999999)).toBe("10M")
})
