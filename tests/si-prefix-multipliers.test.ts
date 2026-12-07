import { expect, test } from "bun:test"
import { getSiPrefixMultiplier } from "../index"

test("getSiPrefixMultiplier handles common SI prefixes", () => {
  expect(getSiPrefixMultiplier("f")).toBe(1e-15)
  expect(getSiPrefixMultiplier("p")).toBe(1e-12)
  expect(getSiPrefixMultiplier("n")).toBe(1e-9)
  expect(getSiPrefixMultiplier("u")).toBe(1e-6)
  expect(getSiPrefixMultiplier("µ")).toBe(1e-6)
  expect(getSiPrefixMultiplier("m")).toBe(1e-3)
  expect(getSiPrefixMultiplier("k")).toBe(1e3)
  expect(getSiPrefixMultiplier("K")).toBe(1e3)
  expect(getSiPrefixMultiplier("M")).toBe(1e6)
  expect(getSiPrefixMultiplier("G")).toBe(1e9)
  expect(getSiPrefixMultiplier("T")).toBe(1e12)
})
