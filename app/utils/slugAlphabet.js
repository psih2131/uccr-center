const MARKERS = new Set(['pp', 'pk', 'upk'])

const GENERIC_PREFIXES = new Set([
  'kurs',
  'kursy',
  'kursa',
  'kursov',
  'obuchenie',
  'obucheniyu',
  'obuchenija',
  'perepodgotovka',
  'perepodgotovki',
  'perepodgotovke',
  'profperepodgotovka',
  'diplom',
  'diploma',
  'na',
  'po',
  'dlya',
  'dlja',
])

const TRANSLIT_RULES = [
  ['shch', 'щ'],
  ['sch', 'щ'],
  ['shh', 'ш'],
  ['yo', 'ё'],
  ['zh', 'ж'],
  ['kh', 'х'],
  ['ts', 'ц'],
  ['tc', 'ц'],
  ['cz', 'ц'],
  ['ch', 'ч'],
  ['sh', 'ш'],
  ['yu', 'ю'],
  ['ya', 'я'],
  ['ye', 'е'],
  ['eh', 'э'],
  ['ju', 'ю'],
  ['ja', 'я'],
  ['jo', 'ё'],
]

const TRANSLIT_CHARS = {
  a: 'а',
  b: 'б',
  c: 'ц',
  d: 'д',
  e: 'е',
  f: 'ф',
  g: 'г',
  h: 'х',
  i: 'и',
  j: 'й',
  k: 'к',
  l: 'л',
  m: 'м',
  n: 'н',
  o: 'о',
  p: 'п',
  q: 'к',
  r: 'р',
  s: 'с',
  t: 'т',
  u: 'у',
  v: 'в',
  w: 'в',
  x: 'кс',
  y: 'ы',
  z: 'з',
}

const LETTER_ALIASES = {
  Ё: 'Е',
  Й: 'И',
}

function slugTokens(slug) {
  return String(slug || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

function coreSlugTokens(slug) {
  const tokens = slugTokens(slug)

  while (tokens.length) {
    let changed = false

    while (tokens.length && MARKERS.has(tokens[0])) {
      tokens.shift()
      changed = true
    }

    while (
      tokens.length
      && (MARKERS.has(tokens[tokens.length - 1]) || tokens[tokens.length - 1].length === 1)
    ) {
      tokens.pop()
      changed = true
    }

    if (
      tokens.length > 1
      && (GENERIC_PREFIXES.has(tokens[0]) || tokens[0].length <= 2)
    ) {
      tokens.shift()
      changed = true
    }

    if (!changed) break
  }

  return tokens
}

export function translitToCyrillic(value) {
  const source = String(value || '').toLowerCase()
  let result = ''
  let index = 0

  while (index < source.length) {
    const rule = TRANSLIT_RULES.find(([latin]) => source.startsWith(latin, index))
    if (rule) {
      result += rule[1]
      index += rule[0].length
      continue
    }

    const char = source[index]
    result += TRANSLIT_CHARS[char] || char
    index += 1
  }

  return result
}

function firstAlphabetLetter(value) {
  const match = String(value || '').toUpperCase().match(/[А-ЯЁ]/)
  if (!match) return ''
  return LETTER_ALIASES[match[0]] || match[0]
}

export function courseAlphabetKey(slug, title = '') {
  const tokens = coreSlugTokens(slug)
  const fromSlug = translitToCyrillic(tokens.join(' '))
  if (firstAlphabetLetter(fromSlug)) return fromSlug

  return String(title || '')
    .toLowerCase()
    .replace(/ё/g, 'е')
}

export function courseAlphabetLetter(slug, title = '') {
  return firstAlphabetLetter(courseAlphabetKey(slug, title))
    || firstAlphabetLetter(title)
    || '#'
}
