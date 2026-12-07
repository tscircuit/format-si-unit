import {
  type BaseTscircuitUnit,
  getBaseTscircuitUnit,
  unitMappingAndVariantSuffixes,
} from "./get-base-tscircuit-unit"
import { getSiPrefixMultiplier } from "./get-si-prefix-multiplier"

export type { BaseTscircuitUnit } from "./get-base-tscircuit-unit"

const UNITLESS_NUMBER_PATTERN =
  /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/
const NUMBER_WITH_UNIT_PATTERN =
  /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*([^\d\s.,+-][^\d\s,]*)$/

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
  if (v === undefined || v === null)
    return { parsedUnit: null, unitOfValue: null, value: null }
  if (typeof v === "number")
    return { value: v, parsedUnit: null, unitOfValue: null }
  if (typeof v === "object" && "x" in v && "y" in v) {
    const xResult = parseAndConvertSiUnit(v.x, unitOfValue)
    const yResult = parseAndConvertSiUnit(v.y, unitOfValue)
    if (xResult.value === null || yResult.value === null) {
      return { parsedUnit: null, unitOfValue: null, value: null }
    }
    return {
      parsedUnit: xResult.parsedUnit,
      unitOfValue: xResult.unitOfValue,
      value: {
        x: xResult.value,
        y: yResult.value,
      },
    }
  }

  const trimmed = v.trim()
  if (trimmed === "") {
    throw new Error(`Could not determine unit: "${v}"`)
  }
  if (UNITLESS_NUMBER_PATTERN.test(trimmed)) {
    return {
      value: Number(trimmed),
      parsedUnit: null,
      unitOfValue: null,
    }
  }

  const unitMatch = trimmed.match(NUMBER_WITH_UNIT_PATTERN)
  if (!unitMatch) {
    if (!/[^\d\s]/.test(trimmed)) {
      throw new Error(`Could not determine unit: "${v}"`)
    }
    throw new Error(`Could not parse SI unit value: "${v}"`)
  }

  const numberPart = unitMatch[1]!
  const unit = unitMatch[2]!
  const numericMagnitude = Number(numberPart)
  const bareSiPrefixMultiplier = getSiPrefixMultiplier(unit)

  if (unitOfValue && bareSiPrefixMultiplier != null) {
    return {
      parsedUnit: null,
      unitOfValue,
      value: numericMagnitude * bareSiPrefixMultiplier,
    }
  }

  if (
    bareSiPrefixMultiplier != null &&
    !unitMappingAndVariantSuffixes.has(unit)
  ) {
    return {
      parsedUnit: null,
      unitOfValue: null,
      value: numericMagnitude * bareSiPrefixMultiplier,
    }
  }

  const { baseUnit, conversionFactor } = getBaseTscircuitUnit(unit)

  return {
    parsedUnit: unit,
    unitOfValue: baseUnit,
    value: conversionFactor * numericMagnitude,
  }
}
