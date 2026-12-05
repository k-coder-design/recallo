import { describe, expect, it } from 'vitest'
import { sortKey } from './cardSort'
import { setup } from './test-helpers'

describe('A → Z order of cards (D64)', () => {
  it('files a phrase under its main word, ignoring opening marks and leading articles', () => {
    expect(sortKey('to run', 'en')).toBe('run')
    expect(sortKey('The bottom line', 'en')).toBe('bottom line')
    expect(sortKey('el padre / la madre', 'es')).toBe('padre / la madre')
    expect(sortKey('¡Hasta luego! / ¡Hasta pronto!', 'es')).toBe('hasta luego! / ¡hasta pronto!')
    expect(sortKey('¿Cómo te llamás?', 'es')).toBe('cómo te llamás?')
    expect(sortKey('el / la estudiante', 'es')).toBe('estudiante')
  })

  it('keeps an article that is the whole word', () => {
    expect(sortKey('the', 'en')).toBe('the')
    expect(sortKey('la', 'es')).toBe('la')
  })

  it('sorts English cards by the main word', () => {
    const t = setup()
    for (const term of ['hilarious', 'the bottom line', 'charming', 'to embrace', 'dwell on']) t.addCard({ term })
    expect(t.cards.list('en', { sort: 'az' }).map((c) => c.term)).toEqual([
      'the bottom line',
      'charming',
      'dwell on',
      'to embrace',
      'hilarious'
    ])
  })

  it('sorts Spanish cards with ñ after n and accents ignored', () => {
    const t = setup()
    for (const term of ['el padre / la madre', 'ñoño', '¡Hasta luego!', 'nunca', '¿Cómo te llamás?', 'árbol']) {
      t.addCard({ spaceId: 'es', term })
    }
    expect(t.cards.list('es', { sort: 'az' }).map((c) => c.term)).toEqual([
      'árbol',
      '¿Cómo te llamás?',
      '¡Hasta luego!',
      'nunca',
      'ñoño',
      'el padre / la madre'
    ])
  })

  it('works inside a set and keeps newest first by default', () => {
    const t = setup()
    const set = t.sets.create({ spaceId: 'en', name: 'Movie' })
    t.addCard({ term: 'zany', setId: set.id })
    t.addCard({ term: 'gripping', setId: set.id })
    t.addCard({ term: 'apple' })
    expect(t.cards.list('en', { scope: { kind: 'set', setId: set.id }, sort: 'az' }).map((c) => c.term)).toEqual([
      'gripping',
      'zany'
    ])
    expect(t.cards.list('en').map((c) => c.term)).toEqual(['apple', 'gripping', 'zany'])
  })

  it('keeps the best match first while searching', () => {
    const t = setup()
    for (const term of ['runway', 'jog', 'run']) t.addCard({ term, meaning: term === 'jog' ? 'run slowly' : 'something' })
    expect(t.cards.list('en', { search: 'run', sort: 'az' }).map((c) => c.term)).toEqual(['run', 'runway', 'jog'])
  })
})
