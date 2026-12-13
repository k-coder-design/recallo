import type { CardSet, SetScope, SpaceId } from '../../../shared/types'

/** What is ticked in the Study set picker (D65): sets and "No set"; nothing ticked means all cards. */
export interface ScopeChoice {
  setIds: string[]
  includeUnset: boolean
}

export const ALL_CARDS: SetScope = { kind: 'all' }

export function choiceOf(scope: SetScope): ScopeChoice {
  if (scope.kind === 'set') return { setIds: [scope.setId], includeUnset: false }
  if (scope.kind === 'none') return { setIds: [], includeUnset: true }
  if (scope.kind === 'sets') return { setIds: scope.setIds, includeUnset: scope.includeUnset }
  return { setIds: [], includeUnset: false }
}

/** The simplest scope for a choice: one set stays the one-set scope, so studying it works exactly as before. */
export function scopeOf(choice: ScopeChoice): SetScope {
  const setIds = [...new Set(choice.setIds)]
  if (setIds.length === 0) return choice.includeUnset ? { kind: 'none' } : ALL_CARDS
  if (setIds.length === 1 && !choice.includeUnset) return { kind: 'set', setId: setIds[0] as string }
  return { kind: 'sets', setIds, includeUnset: choice.includeUnset }
}

export function toggleSet(scope: SetScope, setId: string): SetScope {
  const choice = choiceOf(scope)
  const setIds = choice.setIds.includes(setId) ? choice.setIds.filter((id) => id !== setId) : [...choice.setIds, setId]
  return scopeOf({ ...choice, setIds })
}

export function toggleUnset(scope: SetScope): SetScope {
  const choice = choiceOf(scope)
  return scopeOf({ ...choice, includeUnset: !choice.includeUnset })
}

/** Drops sets that no longer exist; if nothing is left, all cards are studied. */
export function pruneScope(scope: SetScope, sets: CardSet[]): SetScope {
  const choice = choiceOf(scope)
  const known = new Set(sets.map((set) => set.id))
  const next = scopeOf({ ...choice, setIds: choice.setIds.filter((id) => known.has(id)) })
  return sameScope(next, scope) ? scope : next
}

export function sameScope(a: SetScope, b: SetScope): boolean {
  return JSON.stringify(scopeOf(choiceOf(a))) === JSON.stringify(scopeOf(choiceOf(b)))
}

/** Names of the chosen sets in the order of the set list, "No set" last. */
export function scopeNames(scope: SetScope, sets: CardSet[]): string[] {
  const choice = choiceOf(scope)
  const names = sets.filter((set) => choice.setIds.includes(set.id)).map((set) => set.name)
  if (choice.includeUnset) names.push('No set')
  return names
}

/** A short label: "All cards", "Verbs", "Verbs + 2 more". */
export function scopeLabel(scope: SetScope, sets: CardSet[]): string {
  const names = scopeNames(scope, sets)
  if (names.length === 0) return scope.kind === 'all' ? 'All cards' : 'Set'
  return names.length === 1 ? (names[0] as string) : `${names[0]} + ${names.length - 1} more`
}

const storageKey = (spaceId: SpaceId) => `studyScope:${spaceId}`

/** The last Study choice of the language, from localStorage; anything unreadable means all cards. */
export function loadStudyScope(spaceId: SpaceId): SetScope {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(storageKey(spaceId)) ?? 'null')
    if (!raw || typeof raw !== 'object') return ALL_CARDS
    const value = raw as { setIds?: unknown; includeUnset?: unknown }
    const setIds = Array.isArray(value.setIds) ? value.setIds.filter((id): id is string => typeof id === 'string' && id !== '') : []
    return scopeOf({ setIds, includeUnset: value.includeUnset === true })
  } catch {
    return ALL_CARDS
  }
}

export function saveStudyScope(spaceId: SpaceId, scope: SetScope): void {
  try {
    window.localStorage.setItem(storageKey(spaceId), JSON.stringify(choiceOf(scope)))
  } catch {
    // Storage is unavailable — the choice simply will not be remembered.
  }
}
