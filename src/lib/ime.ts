export const IME_POST_COMPOSITION_GUARD_MS = 120

export interface ImeKeyboardEventLike {
  key?: string
  keyCode?: number
  which?: number
  isComposing?: boolean
  preventDefault?: () => void
}

export function isImeKeyEvent(event?: ImeKeyboardEventLike | null): boolean {
  if (!event) {
    return false
  }
  return Boolean(
    event.isComposing
    || event.keyCode === 229
    || event.which === 229
    || event.key === 'Process',
  )
}

export function createImeGuard(graceMs = IME_POST_COMPOSITION_GUARD_MS) {
  let composing = false
  let lastEndedAt = Number.NEGATIVE_INFINITY

  const inPostCompositionGrace = () => {
    const elapsed = Date.now() - lastEndedAt
    return elapsed >= 0 && elapsed < graceMs
  }

  return {
    onCompositionStart() {
      composing = true
    },
    onCompositionEnd() {
      composing = false
      lastEndedAt = Date.now()
    },
    onBlur() {
      composing = false
    },
    isComposing(event?: ImeKeyboardEventLike | null) {
      return composing || isImeKeyEvent(event) || inPostCompositionGrace()
    },
  }
}
