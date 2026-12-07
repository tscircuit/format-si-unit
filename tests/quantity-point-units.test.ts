import { expect, test } from "bun:test"
import { parseAndConvertSiUnit } from "../index"

test("rejects incompatible units in points", () => {
  expect(() => parseAndConvertSiUnit({ x: "10mm", y: "5V" })).toThrow(
    'Invalid value "5V": expected mm, got "V" (V)',
  )
  expect(() => parseAndConvertSiUnit({ x: "10k", y: "5mm" })).toThrow(
    'Invalid value "10k": mm cannot take a bare prefix "k"',
  )
  expect(() => parseAndConvertSiUnit({ x: "5mm", y: "10k" })).toThrow(
    'Invalid value "10k": mm cannot take a bare prefix "k"',
  )
  // Without a requested unit "10m" is meters, in either coordinate
  expect(() => parseAndConvertSiUnit({ x: "5Ω", y: "10m" })).toThrow(
    'Invalid value "10m": expected Ω, got "m" (mm)',
  )
  expect(() => parseAndConvertSiUnit({ x: "10m", y: "5Ω" })).toThrow(
    'Invalid value "5Ω": expected mm, got "Ω" (Ω)',
  )
  expect(() => parseAndConvertSiUnit({ x: "5ms", y: "10m" })).toThrow(
    'Invalid value "10m": expected ms, got "m" (mm)',
  )
  expect(() => parseAndConvertSiUnit({ x: "10m", y: "5ms" })).toThrow(
    'Invalid value "5ms": expected mm, got "ms" (ms)',
  )
})
