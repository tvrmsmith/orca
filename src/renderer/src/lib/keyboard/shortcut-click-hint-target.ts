import { getKeybindingDefinition } from '../../../../shared/keybindings/definitions'
import type { KeybindingActionId } from '../../../../shared/keybindings/types'

const SHORTCUT_CLICK_HINT_ATTRIBUTE = 'data-shortcut-action'

/** Spread onto a clickable control whose click runs the same command as the action's shortcut. */
export function shortcutClickHintProps(actionId: KeybindingActionId): {
  'data-shortcut-action': KeybindingActionId
} {
  return { [SHORTCUT_CLICK_HINT_ATTRIBUTE]: actionId }
}

type PointerClick = Pick<MouseEvent, 'isTrusted' | 'detail' | 'button' | 'target'>

export function shortcutActionForPointerClick(event: PointerClick): KeybindingActionId | null {
  // Enter/Space activation and script clicks report detail 0; only real pointer presses should teach the key.
  if (!event.isTrusted || event.detail < 1 || event.button !== 0) {
    return null
  }
  const target = event.target
  if (!(target instanceof Element)) {
    return null
  }
  const actionId = target
    .closest(`[${SHORTCUT_CLICK_HINT_ATTRIBUTE}]`)
    ?.getAttribute(SHORTCUT_CLICK_HINT_ATTRIBUTE) as KeybindingActionId | null | undefined
  return actionId && getKeybindingDefinition(actionId) ? actionId : null
}
