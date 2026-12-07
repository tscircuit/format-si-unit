/** "-4.7e3 kΩ" parses to { numberText: "-4.7e3", unitText: "kΩ" } */
export type SiTextAst = {
  numberText: string
  unitText: string
}

function isDigit(char: string | undefined): boolean {
  if (char === undefined) return false
  return char >= "0" && char <= "9"
}

function isSign(char: string | undefined): boolean {
  return char === "+" || char === "-"
}

function countDigits(text: string, start: number): number {
  let end = start
  while (isDigit(text[end])) end++
  return end - start
}

/** Length of the number at the start of text: sign? mantissa exponent? */
function getNumberLength(text: string): number {
  let end = 0
  if (isSign(text[end])) end++

  const integerDigits = countDigits(text, end)
  end += integerDigits

  let fractionDigits = 0
  if (text[end] === ".") {
    fractionDigits = countDigits(text, end + 1)
    end += 1 + fractionDigits
  }
  if (integerDigits === 0 && fractionDigits === 0) return 0

  if (text[end] === "e" || text[end] === "E") {
    let exponentStart = end + 1
    if (isSign(text[exponentStart])) exponentStart++
    const exponentDigits = countDigits(text, exponentStart)
    if (exponentDigits > 0) end = exponentStart + exponentDigits
  }
  return end
}

/** Text left after a number that is a broken number, not a unit: ".3", "e+" */
export function isBrokenNumber(unitText: string): boolean {
  const first = unitText[0]
  if (isDigit(first) || isSign(first) || first === ".") return true
  if (first !== "e" && first !== "E") return false

  const second = unitText[1]
  if (second === undefined) return true
  if (isDigit(second) || isSign(second) || second === ".") return true
  return second === "e" || second === "E" || second.trim() === ""
}

/** sign? mantissa exponent? whitespace? unitText */
export function parseSiText(input: string): SiTextAst {
  const text = input.trim()
  const numberLength = getNumberLength(text)
  if (numberLength === 0) {
    throw new Error(`Invalid value "${input}": expected a number`)
  }
  return {
    numberText: text.slice(0, numberLength),
    unitText: text.slice(numberLength).trimStart(),
  }
}
