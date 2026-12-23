export const RU_PHONE_PLACEHOLDER = '+7 (___) ___-__-__'

export function digitsFromPhone(value) {
  return String(value || '').replace(/\D/g, '')
}

export function normalizeRuPhoneDigits(value) {
  let digits = digitsFromPhone(value)
  if (!digits) return ''

  if (digits.startsWith('8')) digits = `7${digits.slice(1)}`
  else if (digits.startsWith('9')) digits = `7${digits}`
  else if (!digits.startsWith('7')) digits = `7${digits}`

  return digits.slice(0, 11)
}

export function formatRuPhoneDigits(digits) {
  const clean = digitsFromPhone(digits).slice(0, 11)
  if (!clean) return ''

  const local = clean.startsWith('7') ? clean.slice(1) : clean
  if (!local.length) return clean.startsWith('7') ? '+7' : ''

  let result = `+7 (${local.slice(0, 3)}`
  if (local.length < 3) return result

  result += ')'
  if (local.length === 3) return result

  result += ` ${local.slice(3, 6)}`
  if (local.length <= 6) return result

  result += `-${local.slice(6, 8)}`
  if (local.length <= 8) return result

  result += `-${local.slice(8, 10)}`
  return result
}

export function formatRuPhone(value) {
  return formatRuPhoneDigits(normalizeRuPhoneDigits(value))
}

export function isCompleteRuPhone(value) {
  const digits = normalizeRuPhoneDigits(value)
  return digits.length === 11 && digits.startsWith('7')
}

function countDigits(value, from, to) {
  let count = 0
  for (let i = from; i < to; i += 1) {
    if (/\d/.test(value[i])) count += 1
  }
  return count
}

function caretAfterDigits(formatted, digitCount) {
  if (!formatted) return 0
  if (digitCount <= 0) return formatted.startsWith('+7') ? Math.min(2, formatted.length) : 0

  let seen = 0
  for (let i = 0; i < formatted.length; i += 1) {
    if (/\d/.test(formatted[i])) {
      seen += 1
      if (seen === digitCount) return i + 1
    }
  }

  return formatted.length
}

export function deleteRuPhoneDigits(formatted, caretStart, caretEnd, key = 'Backspace') {
  const value = String(formatted || '')
  const digits = digitsFromPhone(value)
  const start = caretStart ?? value.length
  const end = caretEnd ?? start

  let nextDigits = digits
  let digitCaret = 0

  if (start !== end) {
    const before = countDigits(value, 0, start)
    const selected = countDigits(value, start, end)
    nextDigits = digits.slice(0, before) + digits.slice(before + selected)
    digitCaret = before
  } else if (key === 'Delete') {
    const before = countDigits(value, 0, start)
    nextDigits = digits.slice(0, before) + digits.slice(before + 1)
    digitCaret = before
  } else {
    const before = countDigits(value, 0, start)
    if (before <= 0) return { value, caret: start }
    nextDigits = digits.slice(0, before - 1) + digits.slice(before)
    digitCaret = before - 1
  }

  const nextValue = formatRuPhoneDigits(nextDigits)
  return {
    value: nextValue,
    caret: caretAfterDigits(nextValue, digitCaret),
  }
}
