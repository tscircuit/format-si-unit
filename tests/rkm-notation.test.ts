import { describe, expect, test } from "bun:test"
import { parseAndConvertSiUnit, parseSiUnit } from "../index"

describe("IEC 60062 RKM notation and SI edge cases", () => {
  test("parseAndConvertSiUnit parses resistor RKM and trailing-R values", () => {
    expect(parseAndConvertSiUnit("4k7", "Ω")).toEqual({
      parsedUnit: null,
      unitOfValue: "Ω",
      value: 4700,
    })
    expect(parseAndConvertSiUnit("4K7", "Ω")).toEqual({
      parsedUnit: null,
      unitOfValue: "Ω",
      value: 4700,
    })
    expect(parseAndConvertSiUnit("+4k7", "Ω").value).toBe(4700)
    expect(parseAndConvertSiUnit("4k7")).toEqual({
      parsedUnit: null,
      unitOfValue: null,
      value: 4700,
    })
    expect(parseAndConvertSiUnit("10k5", "Ω").value).toBe(10500)
    expect(parseAndConvertSiUnit("2M2", "Ω").value).toBe(2_200_000)
    expect(parseAndConvertSiUnit("1R5", "Ω")).toEqual({
      parsedUnit: "Ω",
      unitOfValue: "Ω",
      value: 1.5,
    })
    expect(parseAndConvertSiUnit("0R47", "Ω").value).toBe(0.47)
    expect(parseAndConvertSiUnit("R47", "Ω").value).toBe(0.47)
    expect(parseAndConvertSiUnit("4m7", "Ω").value).toBeCloseTo(0.0047)
    expect(parseAndConvertSiUnit("4k7Ω")).toEqual({
      parsedUnit: "kΩ",
      unitOfValue: "Ω",
      value: 4700,
    })
    expect(parseAndConvertSiUnit("100R")).toEqual({
      parsedUnit: "R",
      unitOfValue: "Ω",
      value: 100,
    })
    expect(parseAndConvertSiUnit("0R")).toEqual({
      parsedUnit: "R",
      unitOfValue: "Ω",
      value: 0,
    })
    expect(parseAndConvertSiUnit("1R")).toEqual({
      parsedUnit: "R",
      unitOfValue: "Ω",
      value: 1,
    })
    expect(parseAndConvertSiUnit("100r")).toEqual({
      parsedUnit: "r",
      unitOfValue: "Ω",
      value: 100,
    })
    expect(parseAndConvertSiUnit("1r")).toEqual({
      parsedUnit: "r",
      unitOfValue: "Ω",
      value: 1,
    })
    expect(parseAndConvertSiUnit("4k7 Ω")).toEqual({
      parsedUnit: "kΩ",
      unitOfValue: "Ω",
      value: 4700,
    })
    expect(parseAndConvertSiUnit("4k7 ohm")).toEqual({
      parsedUnit: "kohm",
      unitOfValue: "Ω",
      value: 4700,
    })
  })

  test("parseAndConvertSiUnit parses unity radix letters (V, A, H, uppercase F) while keeping lowercase f as femto", () => {
    expect(parseAndConvertSiUnit("3V3")).toEqual({
      parsedUnit: "V",
      unitOfValue: "V",
      value: 3.3,
    })
    expect(parseAndConvertSiUnit("3v3")).toEqual({
      parsedUnit: "V",
      unitOfValue: "V",
      value: 3.3,
    })
    expect(parseAndConvertSiUnit("1A5")).toEqual({
      parsedUnit: "A",
      unitOfValue: "A",
      value: 1.5,
    })
    expect(parseAndConvertSiUnit("1h5")).toEqual({
      parsedUnit: "H",
      unitOfValue: "H",
      value: 1.5,
    })
    expect(parseAndConvertSiUnit("2F2", "F")).toEqual({
      parsedUnit: "F",
      unitOfValue: "F",
      value: 2.2,
    })
    expect(parseAndConvertSiUnit("2f2", "F").value).toBeCloseTo(2.2e-15)
    expect(parseAndConvertSiUnit("4f7", "F").value).toBeCloseTo(4.7e-15)
  })

  test("parseAndConvertSiUnit parses capacitor/inductor RKM, SPICE meg, and scientific notation", () => {
    expect(parseAndConvertSiUnit("2u2", "F").value).toBeCloseTo(2.2e-6)
    expect(parseAndConvertSiUnit("2µ2", "F").value).toBeCloseTo(2.2e-6)
    expect(parseAndConvertSiUnit("4n7", "F").value).toBeCloseTo(4.7e-9)
    expect(parseAndConvertSiUnit("4p7", "F").value).toBeCloseTo(4.7e-12)
    expect(parseAndConvertSiUnit("2u2F")).toEqual({
      parsedUnit: "uF",
      unitOfValue: "F",
      value: 2.2e-6,
    })
    expect(parseAndConvertSiUnit("4u7", "H").value).toBeCloseTo(4.7e-6)
    expect(parseAndConvertSiUnit("1m5", "H").value).toBeCloseTo(0.0015)

    expect(parseAndConvertSiUnit("1meg", "Ω").value).toBe(1e6)
    expect(parseAndConvertSiUnit("1Meg", "Ω").value).toBe(1e6)
    expect(parseAndConvertSiUnit("10MEG", "Ω").value).toBe(1e7)
    expect(parseAndConvertSiUnit("1megΩ")).toEqual({
      parsedUnit: "megΩ",
      unitOfValue: "Ω",
      value: 1e6,
    })
    expect(parseAndConvertSiUnit("1MEGΩ")).toEqual({
      parsedUnit: "MEGΩ",
      unitOfValue: "Ω",
      value: 1e6,
    })
    expect(parseAndConvertSiUnit("1MEGohm", "Ω")).toEqual({
      parsedUnit: "MEGohm",
      unitOfValue: "Ω",
      value: 1e6,
    })
    expect(parseAndConvertSiUnit("1megHz")).toEqual({
      parsedUnit: "megHz",
      unitOfValue: "Hz",
      value: 1e6,
    })
    expect(parseAndConvertSiUnit("1MEGHz")).toEqual({
      parsedUnit: "MEGHz",
      unitOfValue: "Hz",
      value: 1e6,
    })
    expect(parseAndConvertSiUnit("1megF")).toEqual({
      parsedUnit: "megF",
      unitOfValue: "F",
      value: 1e6,
    })
    expect(parseAndConvertSiUnit("1megV")).toEqual({
      parsedUnit: "megV",
      unitOfValue: "V",
      value: 1e6,
    })
    expect(parseAndConvertSiUnit("1megA")).toEqual({
      parsedUnit: "megA",
      unitOfValue: "A",
      value: 1e6,
    })

    expect(parseAndConvertSiUnit("1e-6")).toEqual({
      parsedUnit: null,
      unitOfValue: null,
      value: 1e-6,
    })
  })

  test("parseAndConvertSiUnit throws on malformed strings instead of silently truncating", () => {
    expect(() => parseAndConvertSiUnit("10k 1%")).toThrow()
    expect(() => parseAndConvertSiUnit("100n 50V")).toThrow()
    expect(() => parseAndConvertSiUnit("4k7k")).toThrow()
    expect(() => parseAndConvertSiUnit("1megkΩ")).toThrow()
    expect(() => parseAndConvertSiUnit("1megpF")).toThrow()
    expect(() => parseAndConvertSiUnit("1megkHz")).toThrow()
    expect(() => parseAndConvertSiUnit("1megmeg")).toThrow()
  })

  test("parseSiUnit parses RKM notation without breaking scientific notation", () => {
    expect(parseSiUnit("4k7")).toBe(4700)
    expect(parseSiUnit("2u2")).toBeCloseTo(2.2e-6)
    expect(parseSiUnit("1R5")).toBe(1.5)
    expect(parseSiUnit("R47")).toBe(0.47)
    expect(parseSiUnit("3V3")).toBe(3.3)
    expect(parseSiUnit("2f2")).toBeCloseTo(2.2e-15)
    expect(parseSiUnit("-4k7")).toBe(-4700)
    expect(parseSiUnit("1e3m")).toBe(1)
    expect(parseSiUnit("10mA")).toBeNaN()
    expect(parseSiUnit("abc")).toBeNaN()
  })
})
