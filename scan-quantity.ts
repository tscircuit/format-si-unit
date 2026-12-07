/** "-4.7e3 kΩ" scans to { numeral: "-4.7e3", suffix: "kΩ" } */
export type ScannedQuantity = {
  numeral: string
  suffix: string
}

function isDigit(char: string | undefined): boolean {
  if (char === undefined) return false
  return char >= "0" && char <= "9"
}

function isSign(char: string | undefined): boolean {
  return char === "+" || char === "-"
}

function countDigits(source: string, start: number): number {
  let index = start
  while (isDigit(source[index])) index++
  return index - start
}

/** End index of the leading numeral: sign? significand exponent? */
function scanNumeralEnd(source: string): number {
  let index = 0
  if (isSign(source[index])) index++

  const intDigits = countDigits(source, index)
  index += intDigits

  let fracDigits = 0
  if (source[index] === ".") {
    fracDigits = countDigits(source, index + 1)
    index += 1 + fracDigits
  }
  if (intDigits === 0 && fracDigits === 0) return 0

  if (source[index] === "e" || source[index] === "E") {
    let expIndex = index + 1
    if (isSign(source[expIndex])) expIndex++
    const expDigits = countDigits(source, expIndex)
    if (expDigits > 0) index = expIndex + expDigits
  }
  return index
}

/** Trailing fragment after a numeral that looks like a malformed number: ".3", "e+" */
export function isNumeralFragment(suffix: string): boolean {
  const first = suffix[0]
  if (isDigit(first) || isSign(first) || first === ".") return true
  if (first !== "e" && first !== "E") return false

  const second = suffix[1]
  if (second === undefined) return true
  if (isDigit(second) || isSign(second) || second === ".") return true
  return second === "e" || second === "E" || second.trim() === ""
}

/** sign? significand exponent? whitespace? suffix */
export function scanQuantity(source: string): ScannedQuantity {
  const trimmed = source.trim()
  const end = scanNumeralEnd(trimmed)
  if (end === 0) {
    throw new Error(`Invalid value "${source}": expected a number`)
  }
  return {
    numeral: trimmed.slice(0, end),
    suffix: trimmed.slice(end).trimStart(),
  }
}
