import type { Card, SpaceId } from '../../shared/types'

/**
 * Alphabetical order of cards (D64), dictionary style: a phrase goes under its main word.
 * "el padre / la madre" is under P, "to run" under R, "¡Hasta luego!" under H.
 * Accents sort the way the language expects: ñ comes right after n in Spanish.
 */

/** Opening punctuation that is not part of the word: ¡ ¿ quotes, brackets and the slash of "el / la …". */
const LEADING_MARKS = /^[\s¡¿"'«»“”‘’([/]+/u

/** One leading article or marker per language; the English list matches termKeys in duplicates.ts. */
const LEADING_WORD: Record<SpaceId, RegExp> = {
  en: /^(to|a|an|the)\s+/,
  es: /^(el|la|los|las|lo|un|una|unos|unas)\s+/
}

const COLLATORS: Record<SpaceId, Intl.Collator> = {
  en: new Intl.Collator('en', { sensitivity: 'base', numeric: true }),
  es: new Intl.Collator('es', { sensitivity: 'base', numeric: true })
}

/**
 * The part of the word the card is filed under: opening marks and leading articles are removed
 * while a word remains, so "el / la estudiante" is filed under "estudiante".
 */
export function sortKey(term: string, spaceId: SpaceId): string {
  let key = term.toLowerCase().replace(LEADING_MARKS, '')
  for (;;) {
    const next = key.replace(LEADING_WORD[spaceId], '').replace(LEADING_MARKS, '')
    if (next === key || !next.trim()) return key.trim()
    key = next
  }
}

/** Cards from A to Z by sortKey; equal keys are ordered by the full word so the order never jumps. */
export function sortAlphabetically(cards: Card[], spaceId: SpaceId): Card[] {
  const collator = COLLATORS[spaceId]
  return cards
    .map((card) => ({ card, key: sortKey(card.term, spaceId) }))
    .sort((a, b) => collator.compare(a.key, b.key) || collator.compare(a.card.term, b.card.term))
    .map((entry) => entry.card)
}
