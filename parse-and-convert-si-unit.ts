import { SI_PREFIXES, getSiPrefixMultiplier } from "./get-si-prefix-multiplier"

export type BaseTscircuitUnit =
  | "ms"
  | "mm"
  | "g"
  | "deg"
  | "Hz"
  | "ml"
  | "V"
  | "A"
  | "Ω"
  | "F"
  | "H"

type UnitDefinition = {
  baseUnit: BaseTscircuitUnit
  factor: number
  /** Whether one SI prefix may be written in front of it, as in "kΩ" or "mm" */
  acceptsPrefix: boolean
}

const UNITS: Record<string, UnitDefinition> = {
  Hz: { baseUnit: "Hz", factor: 1, acceptsPrefix: true },
  g: { baseUnit: "g", factor: 1, acceptsPrefix: true },
  Ω: { baseUnit: "Ω", factor: 1, acceptsPrefix: true },
  // U+2126 OHM SIGN, which looks the same as the U+03A9 omega above
  "\u2126": { baseUnit: "Ω", factor: 1, acceptsPrefix: true },
  ohm: { baseUnit: "Ω", factor: 1, acceptsPrefix: true },
  Ohm: { baseUnit: "Ω", factor: 1, acceptsPrefix: true },
  R: { baseUnit: "Ω", factor: 1, acceptsPrefix: false },
  milliohm: { baseUnit: "Ω", factor: 1e-3, acceptsPrefix: false },
  megohm: { baseUnit: "Ω", factor: 1e6, acceptsPrefix: false },
  Megohm: { baseUnit: "Ω", factor: 1e6, acceptsPrefix: false },
  V: { baseUnit: "V", factor: 1, acceptsPrefix: true },
  A: { baseUnit: "A", factor: 1, acceptsPrefix: true },
  ma: { baseUnit: "A", factor: 1e-3, acceptsPrefix: false },
  F: { baseUnit: "F", factor: 1, acceptsPrefix: true },
  H: { baseUnit: "H", factor: 1, acceptsPrefix: true },
  l: { baseUnit: "ml", factor: 1e3, acceptsPrefix: true },
  L: { baseUnit: "ml", factor: 1e3, acceptsPrefix: true },
  deg: { baseUnit: "deg", factor: 1, acceptsPrefix: false },
  rad: { baseUnit: "deg", factor: 180 / Math.PI, acceptsPrefix: true },
  s: { baseUnit: "ms", factor: 1e3, acceptsPrefix: true },
  m: { baseUnit: "mm", factor: 1e3, acceptsPrefix: true },
  cm: { baseUnit: "mm", factor: 10, acceptsPrefix: false },
  dm: { baseUnit: "mm", factor: 100, acceptsPrefix: false },
  in: { baseUnit: "mm", factor: 25.4, acceptsPrefix: false },
  IN: { baseUnit: "mm", factor: 25.4, acceptsPrefix: false },
  ft: { baseUnit: "mm", factor: 304.8, acceptsPrefix: false },
  FT: { baseUnit: "mm", factor: 304.8, acceptsPrefix: false },
  yd: { baseUnit: "mm", factor: 914.4, acceptsPrefix: false },
  mi: { baseUnit: "mm", factor: 1.609344e6, acceptsPrefix: false },
  mil: { baseUnit: "mm", factor: 0.0254, acceptsPrefix: false },
}

/** Longest first, so a multi-letter prefix wins over its first letter */
const PREFIXES_LONGEST_FIRST = SI_PREFIXES.filter(
  (prefix) => prefix !== "",
).sort((a, b) => b.length - a.length)

/** sign? mantissa exponent? whitespace? unitText */
const SI_TEXT_PATTERN =
  /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(.*)$/s

/** Text left after a number that is a broken number rather than a unit */
const MALFORMED_NUMBER_PATTERN = /^(?:[\d.+-]|[eE](?:$|[+.\d\seE-]))/

/** "-4.7e3 kΩ" parses to { numberText: "-4.7e3", unitText: "kΩ" } */
type SiTextAst = {
  numberText: string
  unitText: string
}

type ResolvedUnit = {
  parsedUnit: string | null
  unitOfValue: BaseTscircuitUnit | null
  multiplier: number
}

function getUnitDefinition(unitText: string): UnitDefinition | undefined {
  if (!Object.hasOwn(UNITS, unitText)) return undefined
  return UNITS[unitText]
}

function parseSiText(input: string): SiTextAst {
  const match = input.trim().match(SI_TEXT_PATTERN)
  if (!match) {
    throw new Error(`Invalid value "${input}": expected a number`)
  }
  return { numberText: match[1]!, unitText: match[2]! }
}

/** Splits "kΩ" into the multiplier of "k" and the unit "Ω" */
function splitPrefixedUnit(unitText: string) {
  for (const prefix of PREFIXES_LONGEST_FIRST) {
    if (!unitText.startsWith(prefix)) continue
    const unit = getUnitDefinition(unitText.slice(prefix.length))
    if (unit?.acceptsPrefix) {
      return { prefixMultiplier: getSiPrefixMultiplier(prefix)!, unit }
    }
  }
  return undefined
}

function resolveUnitText({
  input,
  unitText,
  expectedUnit,
}: {
  input: string
  unitText: string
  expectedUnit: BaseTscircuitUnit | undefined
}): ResolvedUnit {
  if (unitText === "") {
    return { parsedUnit: null, unitOfValue: null, multiplier: 1 }
  }

  let unit = getUnitDefinition(unitText)
  const barePrefixMultiplier = getSiPrefixMultiplier(unitText)

  // With no requested unit, a lone prefix ("10k") stands alone, but "m" is
  // still meters because it is a unit
  if (
    barePrefixMultiplier !== undefined &&
    expectedUnit === undefined &&
    unit === undefined
  ) {
    return {
      parsedUnit: null,
      unitOfValue: null,
      multiplier: barePrefixMultiplier,
    }
  }

  // A lone prefix scales the requested unit, so "10m" is 10 mΩ for
  // resistance, unless it is already a unit of that kind ("m" for "mm")
  if (
    barePrefixMultiplier !== undefined &&
    expectedUnit !== undefined &&
    unit?.baseUnit !== expectedUnit
  ) {
    const requestedUnit = getUnitDefinition(expectedUnit)
    if (
      requestedUnit?.baseUnit !== expectedUnit ||
      !requestedUnit.acceptsPrefix
    ) {
      throw new Error(
        `Invalid value "${input}": ${expectedUnit} cannot take a bare prefix "${unitText}"`,
      )
    }
    return {
      parsedUnit: null,
      unitOfValue: expectedUnit,
      multiplier: barePrefixMultiplier,
    }
  }

  let multiplier: number
  if (unit !== undefined) {
    multiplier = unit.factor
  } else {
    const prefixed = splitPrefixedUnit(unitText)
    if (prefixed === undefined) {
      if (MALFORMED_NUMBER_PATTERN.test(unitText)) {
        throw new Error(`Invalid value "${input}": malformed number`)
      }
      throw new Error(`Invalid value "${input}": unknown unit "${unitText}"`)
    }
    unit = prefixed.unit
    multiplier = prefixed.prefixMultiplier * unit.factor
    // Powers of ten can multiply to float noise, e.g. 1e-9 * 1e3 is
    // 0.0000010000000000000002, so round those back to the exact power
    if (unit.factor !== 1 && Number.isInteger(unit.factor)) {
      multiplier = Number(multiplier.toPrecision(15))
    }
  }

  if (expectedUnit !== undefined && unit.baseUnit !== expectedUnit) {
    throw new Error(
      `Invalid value "${input}": expected ${expectedUnit}, got "${unitText}" (${unit.baseUnit})`,
    )
  }
  return { parsedUnit: unitText, unitOfValue: unit.baseUnit, multiplier }
}

type ScalarResult = {
  parsedUnit: string | null
  unitOfValue: BaseTscircuitUnit | null
  value: number | null
}

function parseScalar(
  input: unknown,
  unitOfValue: BaseTscircuitUnit | undefined,
): ScalarResult {
  if (input === undefined || input === null)
    return { parsedUnit: null, unitOfValue: null, value: null }
  if (typeof input === "number")
    return { parsedUnit: null, unitOfValue: null, value: input }
  if (typeof input !== "string") {
    throw new Error(
      `Invalid value: expected a string, number or { x, y } point, got ${typeof input}`,
    )
  }

  const ast = parseSiText(input)
  const unit = resolveUnitText({
    input,
    unitText: ast.unitText,
    expectedUnit: unitOfValue,
  })
  const converted = Number(ast.numberText) * unit.multiplier
  if (!Number.isFinite(converted)) {
    throw new Error(`Invalid value "${input}": out of range`)
  }
  return {
    parsedUnit: unit.parsedUnit,
    unitOfValue: unit.unitOfValue,
    value: converted,
  }
}

export function parseAndConvertSiUnit(
  v: {
    x: string | number
    y: string | number
  },
  unitOfValue?: BaseTscircuitUnit,
): {
  parsedUnit: string | null
  unitOfValue: BaseTscircuitUnit | null
  value: { x: number; y: number } | null
}
export function parseAndConvertSiUnit(
  v: string | number | undefined | null,
  unitOfValue?: BaseTscircuitUnit,
): {
  parsedUnit: string | null
  unitOfValue: BaseTscircuitUnit | null
  value: number | null
}
export function parseAndConvertSiUnit(
  v:
    | string
    | number
    | undefined
    | null
    | { x: string | number; y: string | number },
  unitOfValue?: BaseTscircuitUnit,
): {
  parsedUnit: string | null
  unitOfValue: BaseTscircuitUnit | null
  value: null | number | { x: number; y: number }
} {
  if (typeof v === "object" && v !== null && "x" in v && "y" in v) {
    const { x, y } = v
    let xResult = parseScalar(x, unitOfValue)
    let yResult = parseScalar(y, unitOfValue)
    if (unitOfValue === undefined) {
      if (
        xResult.unitOfValue !== null &&
        yResult.unitOfValue !== null &&
        xResult.unitOfValue !== yResult.unitOfValue
      ) {
        throw new Error(
          `Invalid value "${y}": expected ${xResult.unitOfValue}, got "${yResult.parsedUnit}" (${yResult.unitOfValue})`,
        )
      }
      // A coordinate with no unit takes the other one's, so { x: "10k",
      // y: "5mm" } fails like ("10k", "mm") does
      if (xResult.unitOfValue === null && yResult.unitOfValue !== null) {
        xResult = parseScalar(x, yResult.unitOfValue)
      } else if (yResult.unitOfValue === null && xResult.unitOfValue !== null) {
        yResult = parseScalar(y, xResult.unitOfValue)
      }
    }
    if (xResult.value === null || yResult.value === null) {
      return { parsedUnit: null, unitOfValue: null, value: null }
    }
    return {
      parsedUnit: xResult.parsedUnit ?? yResult.parsedUnit,
      unitOfValue: xResult.unitOfValue ?? yResult.unitOfValue,
      value: { x: xResult.value, y: yResult.value },
    }
  }
  return parseScalar(v, unitOfValue)
}
