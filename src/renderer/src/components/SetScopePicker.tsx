import { useEffect, useRef, useState } from 'react'
import type { CardSet, SetScope } from '../../../shared/types'
import { IS_PHONE } from '../lib/platform'
import { ALL_CARDS, choiceOf, scopeLabel, scopeNames, toggleSet, toggleUnset } from '../lib/scopeChoice'
import { ActionSheet } from './ActionSheet'

interface Props {
  sets: CardSet[]
  scope: SetScope
  onChange: (scope: SetScope) => void
}

/**
 * The Study set picker (D65): "All cards", or any sets ticked together, with or without "No set".
 * On the Mac — a list under the button; on the phone — a sheet at the bottom of the screen.
 */
export function SetScopePicker({ sets, scope, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const label = scopeLabel(scope, sets)

  useEffect(() => {
    if (!open || IS_PHONE) return
    const onDown = (event: MouseEvent) => {
      if (box.current && !box.current.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const list = <ScopeList sets={sets} scope={scope} onChange={onChange} />

  return (
    <div className="scope-dropdown" ref={box}>
      <button
        type="button"
        className="scope-button"
        aria-haspopup="true"
        aria-expanded={open}
        title={scopeNames(scope, sets).join(', ') || label}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="scope-button-label">{label}</span>
        <span className="scope-button-caret" aria-hidden="true">
          ▾
        </span>
      </button>
      {open &&
        (IS_PHONE ? (
          <ActionSheet title="Study" actions={[]} cancelLabel="Done" onClose={() => setOpen(false)}>
            {list}
          </ActionSheet>
        ) : (
          <div className="scope-popover">{list}</div>
        ))}
    </div>
  )
}

function ScopeList({ sets, scope, onChange }: Props) {
  const choice = choiceOf(scope)
  return (
    <div className="scope-list" role="group" aria-label="Sets to study">
      <label className="scope-option scope-option-all">
        <input type="checkbox" checked={scope.kind === 'all'} onChange={() => onChange(ALL_CARDS)} />
        <span className="scope-option-name">All cards</span>
      </label>
      {sets.map((set) => (
        <label key={set.id} className="scope-option">
          <input type="checkbox" checked={choice.setIds.includes(set.id)} onChange={() => onChange(toggleSet(scope, set.id))} />
          <span className="scope-option-name">{set.name}</span>
          <span className="scope-option-count">{set.cardCount}</span>
        </label>
      ))}
      <label className="scope-option">
        <input type="checkbox" checked={choice.includeUnset} onChange={() => onChange(toggleUnset(scope))} />
        <span className="scope-option-name">No set</span>
      </label>
    </div>
  )
}
