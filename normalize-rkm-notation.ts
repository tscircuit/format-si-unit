const RKM_PATTERN =
  /^([+-]?)(\d*)(T|G|M|K|k|m|µ|μ|u|n|p|f|R|r|Ω|V|v|A|a|H|h|F)(\d+)\s*([a-zA-ZΩµμ]*)$/

const UNITY_RADIX_UNIT_MAP: Record<string, string> = {
  R: "Ω",
  r: "Ω",
  Ω: "Ω",
  V: "V",
  v: "V",
  A: "A",
  a: "A",
  H: "H",
  h: "H",
  F: "F",
}

const VALID_RKM_TRAILING_UNITS = new Set([
  "",
  "Ω",
  "ohm",
  "Ohm",
  "F",
  "H",
  "V",
  "A",
  "Hz",
  "s",
  "m",
  "g",
  "l",
  "L",
])

/**
 * Normalizes IEC 60062 RKM notation (e.g. "4k7" -> "4.7k", "2u2F" -> "2.2uF",
 * "1R5" -> "1.5Ω", "R47" -> "0.47Ω", "3V3" -> "3.3V", "1A5" -> "1.5A",
 * "1h5" -> "1.5H", "2F2" -> "2.2F", while preserving lowercase "f" as femto)
 * into standard decimal + unit syntax.
 */
export function normalizeRkmNotation(
  input: string,
  options?: { unitlessUnityRadix?: boolean },
): string {
  const trimmed = input.trim()
  const match = trimmed.match(RKM_PATTERN)
  if (!match) return input

  const [, sign, intPart, marker, fracPart, trailingUnit] = match
  const normalizedInt = intPart === "" ? "0" : intPart

  const unityUnit = UNITY_RADIX_UNIT_MAP[marker]
  if (unityUnit) {
    if (trailingUnit !== "" && trailingUnit !== unityUnit) {
      return input
    }
    const suffix = options?.unitlessUnityRadix ? "" : unityUnit
    return `${sign}${normalizedInt}.${fracPart}${suffix}`
  }

  if (!VALID_RKM_TRAILING_UNITS.has(trailingUnit)) {
    return input
  }

  return `${sign}${normalizedInt}.${fracPart}${marker}${trailingUnit}`
}
