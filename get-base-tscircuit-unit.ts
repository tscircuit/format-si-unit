import { getSiPrefixMultiplier } from "./get-si-prefix-multiplier"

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

export type ResolvedTscircuitUnit = {
  baseUnit: BaseTscircuitUnit
  conversionFactor: number
}

type UnitDefinition = {
  baseUnit: BaseTscircuitUnit
  unprefixedVariants: Record<string, number>
  variants: Record<string, number>
}

const unitMappings: Record<BaseTscircuitUnit, UnitDefinition> = {
  Hz: {
    baseUnit: "Hz",
    unprefixedVariants: {
      Hz: 1,
    },
    variants: {
      MHz: 1e6,
      kHz: 1e3,
      Hz: 1,
    },
  },
  g: {
    baseUnit: "g",
    unprefixedVariants: {
      g: 1,
    },
    variants: {
      kg: 1e3,
      g: 1,
    },
  },
  Ω: {
    baseUnit: "Ω",
    unprefixedVariants: {
      Ω: 1,
      R: 1,
      r: 1,
      ohm: 1,
      Ohm: 1,
    },
    variants: {
      mΩ: 1e-3,
      mohm: 1e-3,
      mOhm: 1e-3,
      milliohm: 1e-3,
      Ω: 1,
      R: 1,
      r: 1,
      ohm: 1,
      Ohm: 1,
      kΩ: 1e3,
      KΩ: 1e3,
      kohm: 1e3,
      kOhm: 1e3,
      KOhm: 1e3,
      Kohm: 1e3,
      MΩ: 1e6,
      Mohm: 1e6,
      MOhm: 1e6,
      megohm: 1e6,
      Megohm: 1e6,
      GΩ: 1e9,
      Gohm: 1e9,
      GOhm: 1e9,
      TΩ: 1e12,
      Tohm: 1e12,
      TOhm: 1e12,
    },
  },
  V: {
    baseUnit: "V",
    unprefixedVariants: {
      V: 1,
    },
    variants: {
      mV: 1e-3,
      V: 1,
      kV: 1e3,
      KV: 1e3,
      MV: 1e6,
      GV: 1e9,
      TV: 1e12,
    },
  },
  A: {
    baseUnit: "A",
    unprefixedVariants: {
      A: 1,
    },
    variants: {
      µA: 1e-6,
      μA: 1e-6,
      mA: 1e-3,
      ma: 1e-3,
      A: 1,
      kA: 1e3,
      MA: 1e6,
    },
  },
  F: {
    baseUnit: "F",
    unprefixedVariants: {
      F: 1,
    },
    variants: {
      pF: 1e-12,
      nF: 1e-9,
      µF: 1e-6,
      μF: 1e-6,
      uF: 1e-6,
      mF: 1e-3,
      F: 1,
      kF: 1e3,
      KF: 1e3,
      MF: 1e6,
    },
  },
  H: {
    baseUnit: "H",
    unprefixedVariants: {
      H: 1,
    },
    variants: {
      pH: 1e-12,
      nH: 1e-9,
      µH: 1e-6,
      μH: 1e-6,
      uH: 1e-6,
      mH: 1e-3,
      H: 1,
      kH: 1e3,
      KH: 1e3,
      MH: 1e6,
    },
  },
  ml: {
    baseUnit: "ml",
    unprefixedVariants: {
      l: 1e3,
      L: 1e3,
    },
    variants: {
      ml: 1,
      mL: 1,
      l: 1e3,
      L: 1e3,
    },
  },
  deg: {
    baseUnit: "deg",
    unprefixedVariants: {
      deg: 1,
      rad: 180 / Math.PI,
    },
    variants: {
      deg: 1,
      rad: 180 / Math.PI,
    },
  },
  ms: {
    baseUnit: "ms",
    unprefixedVariants: {
      s: 1000,
    },
    variants: {
      fs: 1e-12,
      ps: 1e-9,
      ns: 1e-6,
      us: 1e-3,
      µs: 1e-3,
      μs: 1e-3,
      ms: 1,
      s: 1000,
    },
  },
  mm: {
    baseUnit: "mm",
    unprefixedVariants: {
      m: 1000,
    },
    variants: {
      nm: 1e-6,
      µm: 1e-3,
      μm: 1e-3,
      um: 1e-3,
      mm: 1,
      cm: 10,
      dm: 100,
      m: 1000,
      km: 1e6,
      in: 25.4,
      ft: 304.8,
      IN: 25.4,
      FT: 304.8,
      yd: 914.4,
      mi: 1.609344e6,
      mil: 0.0254,
    },
  },
}

export const unitMappingAndVariantSuffixes = new Set<string>()
for (const [baseUnit, definition] of Object.entries(unitMappings)) {
  unitMappingAndVariantSuffixes.add(baseUnit)
  for (const variant of Object.keys(definition.variants)) {
    unitMappingAndVariantSuffixes.add(variant)
  }
}

export function getBaseTscircuitUnit(unit: string): ResolvedTscircuitUnit {
  for (const definition of Object.values(unitMappings)) {
    if (Object.hasOwn(definition.variants, unit)) {
      return {
        baseUnit: definition.baseUnit,
        conversionFactor: definition.variants[unit]!,
      }
    }
  }

  for (const definition of Object.values(unitMappings)) {
    for (const [unprefixedUnit, conversionFactor] of Object.entries(
      definition.unprefixedVariants,
    )) {
      if (!unit.endsWith(unprefixedUnit)) continue

      const prefix = unit.slice(0, -unprefixedUnit.length)
      const prefixMultiplier = getSiPrefixMultiplier(prefix)

      if (prefixMultiplier == null) continue

      return {
        baseUnit: definition.baseUnit,
        conversionFactor: prefixMultiplier * conversionFactor,
      }
    }
  }

  throw new Error(`Unknown SI unit: "${unit}"`)
}
