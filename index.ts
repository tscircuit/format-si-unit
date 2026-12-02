const SI_PREFIXES = [
  { value: 1e15, symbol: "P" },
  { value: 1e12, symbol: "T" },
  { value: 1e9, symbol: "G" },
  { value: 1e6, symbol: "M" },
  { value: 1e3, symbol: "k" },
  { value: 1, symbol: "" },
  { value: 1e-3, symbol: "m" },
  { value: 1e-6, symbol: "µ" },
  { value: 1e-9, symbol: "n" },
  { value: 1e-12, symbol: "p" },
  { value: 1e-15, symbol: "f" },
]

const FALLBACK_PREFIX = SI_PREFIXES[SI_PREFIXES.length - 1]!

/**
 * Expand JavaScript's exponential notation ("1.00e+3", "1e-9") into plain
 * decimal digits. `Number.prototype.toPrecision` and `String(number)` fall
 * back to exponent form for magnitudes at or above 1e21 and below 1e-6, which
 * would otherwise leak "1.00e+3" style output for values outside the largest
 * and smallest SI prefixes (e.g. 1e18 -> "1.00e+3P").
 */
const expandExponential = (value: string): string => {
  if (!value.includes("e")) return value

  const [mantissa, exponentPart] = value.split("e")
  const exponent = Number(exponentPart)
  const negative = mantissa!.startsWith("-")
  const unsigned = negative ? mantissa!.slice(1) : mantissa!
  const [integerPart, fractionPart = ""] = unsigned.split(".")
  const digits = `${integerPart}${fractionPart}`
  const pointPosition = integerPart!.length + exponent

  let expanded: string
  if (pointPosition <= 0) {
    expanded = `0.${"0".repeat(-pointPosition)}${digits}`
  } else if (pointPosition >= digits.length) {
    expanded = `${digits}${"0".repeat(pointPosition - digits.length)}`
  } else {
    expanded = `${digits.slice(0, pointPosition)}.${digits.slice(pointPosition)}`
  }

  return negative ? `-${expanded}` : expanded
}

/**
 * Render a scaled value with three significant figures, never in exponential
 * notation, and without trailing zeros after the decimal point.
 */
const formatScaledValue = (scaled: number): string => {
  const rounded = Number(scaled.toPrecision(3))
  if (rounded === 0) return "0"

  const plain = expandExponential(String(rounded))
  if (!plain.includes(".")) return plain
  return plain.replace(/\.?0+$/, "")
}

export function formatSiUnit(value?: number | null): string {
  if (value == null) return ""
  if (value === 0) return "0"

  const absValue = Math.abs(value)

  let prefixIndex = SI_PREFIXES.findIndex((p) => {
    const scaled = absValue / p.value
    return scaled >= 1 && scaled < 1000
  })
  if (prefixIndex === -1) {
    prefixIndex = SI_PREFIXES.indexOf(FALLBACK_PREFIX)
  }

  let prefix = SI_PREFIXES[prefixIndex]!
  let scaled = value / prefix.value

  // toPrecision(3) can round the magnitude up to 1000 (e.g. 999.5 -> "1.00e+3"),
  // which both loses the "1k" form and emits exponential notation. When that
  // happens, roll over to the next-larger prefix so 999.5 -> "1k", 999999 -> "1M".
  while (prefixIndex > 0 && Math.abs(Number(scaled.toPrecision(3))) >= 1000) {
    prefixIndex -= 1
    prefix = SI_PREFIXES[prefixIndex]!
    scaled = value / prefix.value
  }

  return `${formatScaledValue(scaled)}${prefix.symbol}`
}

export { formatMm } from "./format-mm"
export { getSiPrefixMultiplier } from "./get-si-prefix-multiplier"
export { parseAndConvertSiUnit } from "./parse-and-convert-si-unit"
export type { BaseTscircuitUnit } from "./parse-and-convert-si-unit"
export { parseSiUnit } from "./parse-si-unit"
