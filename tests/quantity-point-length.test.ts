import { expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

test("parseAndConvertSiUnit converts point objects", () => {
  expect(parseAndConvertSiUnit({ x: "1in", y: "2.54cm" })).toEqual({
    parsedUnit: "in",
    unitOfValue: "mm",
    value: { x: 25.4, y: 25.4 },
  })
})
