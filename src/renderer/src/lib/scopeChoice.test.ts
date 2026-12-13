import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CardSet, SetScope } from '../../../shared/types'
import { loadStudyScope, pruneScope, saveStudyScope, scopeLabel, scopeNames, toggleSet, toggleUnset } from './scopeChoice'

const set = (id: string, name: string) => ({ id, name, spaceId: 'en', cardCount: 1 }) as CardSet
const sets = [set('a', 'Verbs'), set('b', 'Travel'), set('c', 'Work')]

describe('Study set choice (D65)', () => {
  it('ticking sets builds the simplest scope', () => {
    const one = toggleSet({ kind: 'all' }, 'a')
    expect(one).toEqual({ kind: 'set', setId: 'a' })
    const two = toggleSet(one, 'b')
    expect(two).toEqual({ kind: 'sets', setIds: ['a', 'b'], includeUnset: false })
    expect(toggleUnset(two)).toEqual({ kind: 'sets', setIds: ['a', 'b'], includeUnset: true })
    // Unticking everything returns to all cards.
    expect(toggleSet(toggleSet(two, 'a'), 'b')).toEqual({ kind: 'all' })
    expect(toggleUnset({ kind: 'all' })).toEqual({ kind: 'none' })
  })

  it('labels the choice briefly and lists every name', () => {
    expect(scopeLabel({ kind: 'all' }, sets)).toBe('All cards')
    expect(scopeLabel({ kind: 'set', setId: 'b' }, sets)).toBe('Travel')
    const scope: SetScope = { kind: 'sets', setIds: ['c', 'a'], includeUnset: true }
    expect(scopeLabel(scope, sets)).toBe('Verbs + 2 more')
    expect(scopeNames(scope, sets)).toEqual(['Verbs', 'Work', 'No set'])
  })

  it('drops deleted sets and falls back to all cards', () => {
    expect(pruneScope({ kind: 'sets', setIds: ['a', 'gone'], includeUnset: false }, sets)).toEqual({ kind: 'set', setId: 'a' })
    expect(pruneScope({ kind: 'set', setId: 'gone' }, sets)).toEqual({ kind: 'all' })
    const kept: SetScope = { kind: 'sets', setIds: ['a', 'b'], includeUnset: false }
    expect(pruneScope(kept, sets)).toBe(kept)
  })

  describe('remembering the choice per language', () => {
    afterEach(() => vi.unstubAllGlobals())

    it('saves and loads, ignoring unreadable values', () => {
      const store = new Map<string, string>()
      vi.stubGlobal('window', {
        localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) }
      })
      saveStudyScope('es', { kind: 'sets', setIds: ['a', 'b'], includeUnset: true })
      expect(loadStudyScope('es')).toEqual({ kind: 'sets', setIds: ['a', 'b'], includeUnset: true })
      expect(loadStudyScope('en')).toEqual({ kind: 'all' })
      store.set('studyScope:en', 'not json')
      expect(loadStudyScope('en')).toEqual({ kind: 'all' })
    })
  })
})
