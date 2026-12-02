import { useEffect } from 'react'
import { useAppStore } from '../../store/index'
import { showShortcutClickHint } from '../notifications/shortcut-click-hint-notification'
import { shortcutActionForPointerClick } from './shortcut-click-hint-target'

/** Installs the click listener only while the setting is on, so the default costs nothing. */
export function ShortcutClickHintGate(): null {
  const enabled = useAppStore((s) => s.settings?.shortcutClickHints === true)
  useEffect(() => {
    if (!enabled) {
      return
    }
    const onClick = (event: MouseEvent): void => {
      const actionId = shortcutActionForPointerClick(event)
      if (actionId) {
        showShortcutClickHint(actionId)
      }
    }
    // Capture phase: controls that stop propagation still get the hint.
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [enabled])
  return null
}
