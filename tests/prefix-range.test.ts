import { describe, expect, test } from "bun:test"
import { formatSiUnit, getSiPrefixMultiplier, parseSiUnit } from "../index"

// formatSiUnit only knew about T (1e12) down to p (1e-12), so values outside
// that range fell through to toPrecision's exponent form and rendered as
// garbage: 1e15 -> "1.00e+3T", 1e-15 -> "0.001p". The SI prefixes on either
// side of that range (peta and femto) are now supported, and any remaining
// out-of-range value is expanded to plain decimal digits instead of leaking
// exponential notation.
describe("formatSiUnit prefix range", () => {
  test("formats peta and femto magnitudes with their own prefixes", () => {
    expect(formatSiUnit(1e15)).toBe("1P")
    expect(formatSiUnit(1e-15)).toBe("1f")
    expect(formatSiUnit(2.5e-15)).toBe("2.5f")
    expect(formatSiUnit(-3e15)).toBe("-3P")
  })

  test("never emits exponential notation outside the prefix range", () => {
    for (const value of [1e18, 1e21, -1e18, 1e-18, 1e-21, 5e-24]) {
      expect(formatSiUnit(value)).not.toContain("e")
    }
    expect(formatSiUnit(1e18)).toBe("1000P")
    expect(formatSiUnit(1e-18)).toBe("0.001f")
    expect(formatSiUnit(1e-21)).toBe("0.000001f")
  })

  test("round-trips through parseSiUnit", () => {
    for (const value of [1e15, 2.5e-15, 1e-15, 1e12, 1e-12]) {
      expect(parseSiUnit(formatSiUnit(value))).toBeCloseTo(value, 20)
    }
  })
})

describe("parseSiUnit peta prefix", () => {
  test("parses peta", () => {
    expect(parseSiUnit("1P")).toBe(1e15)
    expect(getSiPrefixMultiplier("P")).toBe(1e15)
  })
})
