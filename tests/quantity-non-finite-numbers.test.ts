import { expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

test("passes through non-finite JavaScript numbers", () => {
  expect(parseAndConvertSiUnit(Number.POSITIVE_INFINITY, "Ω").value).toBe(
    Number.POSITIVE_INFINITY,
  )
  expect(parseAndConvertSiUnit(Number.NaN, "Ω").value).toBeNaN()
})
