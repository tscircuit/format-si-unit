import { describe, expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

describe("parseAndConvertSiUnit rejects stacked prefixes and invalid units", () => {
  test("rejects stacked SI prefixes before known units", () => {
    for (const invalidInput of [
      "10kkΩ",
      "1kMΩ",
      "1kmΩ",
      "1kkR",
      "1kkohm",
      "1kpF",
      "100nnF",
      "1uuF",
      "1kMHz",
      "1kkHz",
      "1mmV",
      "1mmA",
      "1uµA",
      "1kpH",
      "1mms",
      "1kms",
      "1kmm",
      "1mmm",
      "1mcm",
      "1kkg",
      "1kml",
      "5min",
      "1kmil",
    ]) {
      expect(() => parseAndConvertSiUnit(invalidInput)).toThrow()
      expect(() => parseAndConvertSiUnit(invalidInput, "Ω")).toThrow()
    }
  })

  test("rejects unknown units and leftover trailing characters", () => {
    for (const invalidInput of [
      "10kk",
      "10k-",
      "10kΩΩ",
      "10k 1%",
      "10k 1",
      "10kΩ2",
      "1mm2",
      "1,5mm",
      "10W",
      "10xyz",
      "10-",
      "10..2kΩ",
      "2.5-3.1V",
      "abc",
      "kΩ",
      "",
      "   ",
      "2constructor",
      "2toString",
    ]) {
      expect(() => parseAndConvertSiUnit(invalidInput)).toThrow()
      expect(() => parseAndConvertSiUnit(invalidInput, "Ω")).toThrow()
    }
  })

  test("continues converting valid single-prefix and unprefixed units", () => {
    expect(parseAndConvertSiUnit("10kΩ", "Ω")).toEqual({
      parsedUnit: "kΩ",
      unitOfValue: "Ω",
      value: 10_000,
    })
    expect(parseAndConvertSiUnit("51R", "Ω")).toEqual({
      parsedUnit: "R",
      unitOfValue: "Ω",
      value: 51,
    })
    expect(parseAndConvertSiUnit("100r")).toEqual({
      parsedUnit: "r",
      unitOfValue: "Ω",
      value: 100,
    })
    expect(parseAndConvertSiUnit("0R")).toEqual({
      parsedUnit: "R",
      unitOfValue: "Ω",
      value: 0,
    })
    const parsedCapacitor = parseAndConvertSiUnit("100nF", "F")
    expect(parsedCapacitor.parsedUnit).toBe("nF")
    expect(parsedCapacitor.unitOfValue).toBe("F")
    expect(parsedCapacitor.value).toBeCloseTo(1e-7, 15)
    expect(parseAndConvertSiUnit("16MHz", "Hz")).toEqual({
      parsedUnit: "MHz",
      unitOfValue: "Hz",
      value: 16_000_000,
    })
    expect(parseAndConvertSiUnit("2.4GHz")).toEqual({
      parsedUnit: "GHz",
      unitOfValue: "Hz",
      value: 2_400_000_000,
    })
    const parsedMicrovolt = parseAndConvertSiUnit("10µV")
    expect(parsedMicrovolt.parsedUnit).toBe("µV")
    expect(parsedMicrovolt.unitOfValue).toBe("V")
    expect(parsedMicrovolt.value).toBeCloseTo(1e-5, 15)

    const parsedNanoamp = parseAndConvertSiUnit("10nA")
    expect(parsedNanoamp.parsedUnit).toBe("nA")
    expect(parsedNanoamp.unitOfValue).toBe("A")
    expect(parsedNanoamp.value).toBeCloseTo(1e-8, 15)

    const parsedFemtofarad = parseAndConvertSiUnit("10fF")
    expect(parsedFemtofarad.parsedUnit).toBe("fF")
    expect(parsedFemtofarad.unitOfValue).toBe("F")
    expect(parsedFemtofarad.value).toBeCloseTo(1e-14, 15)
    expect(parseAndConvertSiUnit("  2 kg  ")).toEqual({
      parsedUnit: "kg",
      unitOfValue: "g",
      value: 2000,
    })
    expect(parseAndConvertSiUnit("1e3kg")).toEqual({
      parsedUnit: "kg",
      unitOfValue: "g",
      value: 1_000_000,
    })
    expect(parseAndConvertSiUnit("10mil")).toEqual({
      parsedUnit: "mil",
      unitOfValue: "mm",
      value: 0.254,
    })
  })
})
