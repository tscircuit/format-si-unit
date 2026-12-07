import { expect, test } from "bun:test"
import { formatSiUnit } from "../index"

test("formatSiUnit handles basic cases", () => {
  expect(formatSiUnit(1000)).toBe("1k")
  expect(formatSiUnit(1500)).toBe("1.5k")
  expect(formatSiUnit(1_000_000)).toBe("1M")
})
