import { expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

test("rejects malformed and out of range numbers", () => {
  for (const source of [
    "",
    "   ",
    ".",
    ".V",
    "-",
    "+",
    "abc",
    "NaN",
    "Infinity",
  ]) {
    expect(() => parseAndConvertSiUnit(source, "V")).toThrow(
      `Invalid value "${source}": expected a number`,
    )
  }
  for (const source of [
    "1.2.3",
    "1e",
    "1e+",
    "1e-",
    "1e+V",
    "1e3.5",
    "1e V",
    "1e3e4",
    "10ee3",
    "1e.5",
    "10-5",
    "10 20",
  ]) {
    expect(() => parseAndConvertSiUnit(source)).toThrow(
      `Invalid value "${source}": malformed number`,
    )
  }
  for (const source of ["1e309", "-1e309", "1e308kΩ"]) {
    expect(() => parseAndConvertSiUnit(source, "Ω")).toThrow(
      `Invalid value "${source}": out of range`,
    )
  }
})

test("passes through non-finite JavaScript numbers", () => {
  expect(parseAndConvertSiUnit(Number.POSITIVE_INFINITY, "Ω").value).toBe(
    Number.POSITIVE_INFINITY,
  )
  expect(parseAndConvertSiUnit(Number.NaN, "Ω").value).toBeNaN()
})
