import { expect, test } from "bun:test"
import { getSiPrefixMultiplier } from "../index"

test("getSiPrefixMultiplier keeps prefixes case-sensitive", () => {
  expect(getSiPrefixMultiplier("m")).toBe(1e-3)
  expect(getSiPrefixMultiplier("M")).toBe(1e6)
})
