import { expect, test } from "bun:test"
import { getSiPrefixMultiplier } from "../index"

test("getSiPrefixMultiplier returns undefined for unknown prefixes", () => {
  expect(getSiPrefixMultiplier("")).toBe(1)
  expect(getSiPrefixMultiplier("x")).toBeUndefined()
  expect(getSiPrefixMultiplier("MM")).toBeUndefined()
  expect(getSiPrefixMultiplier("meg")).toBeUndefined()
  expect(getSiPrefixMultiplier("milli")).toBeUndefined()
})
