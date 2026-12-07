import { expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

test("rejects inputs that are not strings, numbers or points", () => {
  expect(() => parseAndConvertSiUnit(true as never, "Ω")).toThrow(
    "expected a string, number or { x, y } point, got boolean",
  )
  for (const input of [{}, [], { x: "10mm" }]) {
    expect(() => parseAndConvertSiUnit(input as never)).toThrow(
      "expected a string, number or { x, y } point, got object",
    )
  }
  expect(() =>
    parseAndConvertSiUnit({ x: { x: "1mm", y: "2mm" }, y: "3mm" } as never),
  ).toThrow("got object")
})
