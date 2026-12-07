import { SI_PREFIXES, getSiPrefixMultiplier } from "./get-si-prefix-multiplier"
import { isNumeralFragment, scanQuantity } from "./scan-quantity"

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

type UnitScale = {
  base: BaseTscircuitUnit
  factor: number
}

type Unit = UnitScale & {
  /** Whether one SI prefix may precede this unit, as in "kΩ" or "mm" */
  prefixable: boolean
}

const UNITS: Record<string, Unit> = {
  Hz: { base: "Hz", factor: 1, prefixable: true },
  g: { base: "g", factor: 1, prefixable: true },
  Ω: { base: "Ω", factor: 1, prefixable: true },
  // U+2126 OHM SIGN, which looks the same as the U+03A9 omega above
  "\u2126": { base: "Ω", factor: 1, prefixable: true },
  ohm: { base: "Ω", factor: 1, prefixable: true },
  Ohm: { base: "Ω", factor: 1, prefixable: true },
  R: { base: "Ω", factor: 1, prefixable: false },
  milliohm: { base: "Ω", factor: 1e-3, prefixable: false },
  megohm: { base: "Ω", factor: 1e6, prefixable: false },
  Megohm: { base: "Ω", factor: 1e6, prefixable: false },
  V: { base: "V", factor: 1, prefixable: true },
  A: { base: "A", factor: 1, prefixable: true },
  ma: { base: "A", factor: 1e-3, prefixable: false },
  F: { base: "F", factor: 1, prefixable: true },
  H: { base: "H", factor: 1, prefixable: true },
  l: { base: "ml", factor: 1e3, prefixable: true },
  L: { base: "ml", factor: 1e3, prefixable: true },
  deg: { base: "deg", factor: 1, prefixable: false },
  rad: { base: "deg", factor: 180 / Math.PI, prefixable: true },
  s: { base: "ms", factor: 1e3, prefixable: true },
  m: { base: "mm", factor: 1e3, prefixable: true },
  cm: { base: "mm", factor: 10, prefixable: false },
  dm: { base: "mm", factor: 100, prefixable: false },
  in: { base: "mm", factor: 25.4, prefixable: false },
  IN: { base: "mm", factor: 25.4, prefixable: false },
  ft: { base: "mm", factor: 304.8, prefixable: false },
  FT: { base: "mm", factor: 304.8, prefixable: false },
  yd: { base: "mm", factor: 914.4, prefixable: false },
  mi: { base: "mm", factor: 1.609344e6, prefixable: false },
  mil: { base: "mm", factor: 0.0254, prefixable: false },
}

/** Sorted longest-first so a multi-letter prefix wins over its first letter */
const PREFIXES_BY_LENGTH = SI_PREFIXES.filter((prefix) => prefix !== "").sort(
  (a, b) => b.length - a.length,
)

type ResolvedUnit = {
  symbol: string | null
  base: BaseTscircuitUnit | null
  factor: number
}

type Point = {
  x: number
  y: number
}

type PointInput = {
  x: string | number
  y: string | number
}

type Quantity<T> = {
  symbol: string | null
  base: BaseTscircuitUnit | null
  value: T | null
}

type ParsedQuantity<T> = {
  parsedUnit: string | null
  unitOfValue: BaseTscircuitUnit | null
  value: T | null
}

function findUnit(symbol: string): Unit | undefined {
  if (!Object.hasOwn(UNITS, symbol)) return undefined
  return UNITS[symbol]
}

/** Finds a prefixed unit like "kΩ" and returns its base unit and combined factor */
function findPrefixedUnit(symbol: string): UnitScale | undefined {
  for (const prefix of PREFIXES_BY_LENGTH) {
    if (!symbol.startsWith(prefix)) continue
    const unit = findUnit(symbol.slice(prefix.length))
    if (!unit?.prefixable) continue
    let factor = getSiPrefixMultiplier(prefix)! * unit.factor
    // Powers of ten can multiply to float noise, e.g. 1e-9 * 1e3 is
    // 0.0000010000000000000002, so round those back to the exact power
    if (unit.factor !== 1 && Number.isInteger(unit.factor)) {
      factor = Number(factor.toPrecision(15))
    }
    return { base: unit.base, factor }
  }
  return undefined
}

function resolveUnit({
  source,
  suffix,
  target,
}: {
  source: string
  suffix: string
  target: BaseTscircuitUnit | undefined
}): ResolvedUnit {
  if (suffix === "") {
    return { symbol: null, base: null, factor: 1 }
  }

  const unit = findUnit(suffix)
  const prefixFactor = getSiPrefixMultiplier(suffix)

  // With no target unit, a bare prefix ("10k") stands alone, but "m" is
  // still meters because it is a unit
  if (
    prefixFactor !== undefined &&
    target === undefined &&
    unit === undefined
  ) {
    return { symbol: null, base: null, factor: prefixFactor }
  }

  // A bare prefix scales the target unit, so "10m" is 10 mΩ for resistance,
  // unless it is already a unit of that kind ("m" for "mm")
  if (
    prefixFactor !== undefined &&
    target !== undefined &&
    unit?.base !== target
  ) {
    const targetUnit = findUnit(target)
    if (
      targetUnit === undefined ||
      targetUnit.base !== target ||
      !targetUnit.prefixable
    ) {
      throw new Error(
        `Invalid value "${source}": ${target} cannot take a bare prefix "${suffix}"`,
      )
    }
    return { symbol: null, base: target, factor: prefixFactor }
  }

  let scale: UnitScale | undefined = unit
  if (scale === undefined) {
    scale = findPrefixedUnit(suffix)
    if (scale === undefined) {
      if (isNumeralFragment(suffix)) {
        throw new Error(`Invalid value "${source}": malformed number`)
      }
      throw new Error(`Invalid value "${source}": unknown unit "${suffix}"`)
    }
  }

  if (target !== undefined && scale.base !== target) {
    throw new Error(
      `Invalid value "${source}": expected ${target}, got "${suffix}" (${scale.base})`,
    )
  }
  return { symbol: suffix, base: scale.base, factor: scale.factor }
}

function isPoint(input: unknown): input is PointInput {
  return (
    typeof input === "object" && input !== null && "x" in input && "y" in input
  )
}

function parseScalar(
  input: unknown,
  target: BaseTscircuitUnit | undefined,
): Quantity<number> {
  if (input === undefined || input === null) {
    return { symbol: null, base: null, value: null }
  }
  if (typeof input === "number") {
    return { symbol: null, base: null, value: input }
  }
  if (typeof input !== "string") {
    throw new Error(
      `Invalid value: expected a string, number or { x, y } point, got ${typeof input}`,
    )
  }

  const { numeral, suffix } = scanQuantity(input)
  const unit = resolveUnit({ source: input, suffix, target })
  const value = Number(numeral) * unit.factor
  if (!Number.isFinite(value)) {
    throw new Error(`Invalid value "${input}": out of range`)
  }
  return { symbol: unit.symbol, base: unit.base, value }
}

function parsePoint(
  point: PointInput,
  target: BaseTscircuitUnit | undefined,
): Quantity<Point> {
  let x = parseScalar(point.x, target)
  let y = parseScalar(point.y, target)
  if (target === undefined) {
    if (x.base !== null && y.base !== null && x.base !== y.base) {
      throw new Error(
        `Invalid value "${point.y}": expected ${x.base}, got "${y.symbol}" (${y.base})`,
      )
    }
    // A coordinate with no unit takes the other one's, so { x: "10k",
    // y: "5mm" } fails like ("10k", "mm") does
    if (x.base === null && y.base !== null) {
      x = parseScalar(point.x, y.base)
    } else if (y.base === null && x.base !== null) {
      y = parseScalar(point.y, x.base)
    }
  }
  // Runtime guard for JS callers passing null/undefined coordinates
  if (x.value === null || y.value === null) {
    return { symbol: null, base: null, value: null }
  }
  return {
    symbol: x.symbol ?? y.symbol,
    base: x.base ?? y.base,
    value: { x: x.value, y: y.value },
  }
}

function toParsedQuantity<T>(quantity: Quantity<T>): ParsedQuantity<T> {
  return {
    parsedUnit: quantity.symbol,
    unitOfValue: quantity.base,
    value: quantity.value,
  }
}

export function parseAndConvertSiUnit(
  input: PointInput,
  target?: BaseTscircuitUnit,
): ParsedQuantity<Point>
export function parseAndConvertSiUnit(
  input: string | number | undefined | null,
  target?: BaseTscircuitUnit,
): ParsedQuantity<number>
export function parseAndConvertSiUnit(
  input: string | number | undefined | null | PointInput,
  target?: BaseTscircuitUnit,
): ParsedQuantity<number | Point> {
  if (isPoint(input)) {
    return toParsedQuantity(parsePoint(input, target))
  }
  return toParsedQuantity(parseScalar(input, target))
}
