import { expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

test("parses IEC 60062 RKM notation and SPICE meg prefix", () => {
  expect(parseAndConvertSiUnit("4k7", "Ω").value).toBe(4700)
  expect(parseAndConvertSiUnit("2u2", "F").value).toBeCloseTo(2.2e-6, 12)
  expect(parseAndConvertSiUnit("1R5", "Ω").value).toBe(1.5)
  expect(parseAndConvertSiUnit("R47", "Ω").value).toBe(0.47)
  expect(parseAndConvertSiUnit("100R", "Ω").value).toBe(100)
  expect(parseAndConvertSiUnit("3V3", "V").value).toBe(3.3)
  expect(parseAndConvertSiUnit("1meg", "Ω").value).toBe(1_000_000)
  expect(parseAndConvertSiUnit("2.2megohm", "Ω").value).toBe(2_200_000)
})

test("lowercase f in RKM is the femto prefix; only uppercase F is a farad radix", () => {
  expect(parseAndConvertSiUnit("4f7", "F").value).toBeCloseTo(4.7e-15, 27)
  expect(parseAndConvertSiUnit("2f2", "F").value).toBeCloseTo(2.2e-15, 27)
  expect(parseAndConvertSiUnit("2F2", "F").value).toBeCloseTo(2.2, 12)
})

test("throws on unparseable or trailing-garbage strings instead of truncating", () => {
  expect(() => parseAndConvertSiUnit("abc", "Ω")).toThrow()
  expect(() => parseAndConvertSiUnit("4k7k", "Ω")).toThrow()
})
