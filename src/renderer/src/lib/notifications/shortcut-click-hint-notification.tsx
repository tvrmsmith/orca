import { Keyboard } from 'lucide-react'
import { toast } from 'sonner'

import { formatKeybindingList } from '../../../../shared/keybindings/formatting'
import { getEffectiveKeybindingsForAction } from '../../../../shared/keybindings/effective'
import { getKeybindingDefinition } from '../../../../shared/keybindings/definitions'
import type { KeybindingActionId } from '../../../../shared/keybindings/types'
import { useAppStore } from '../../store/index'
import { translate } from '@/i18n/i18n'
import { localizedKeybindingTitle } from '@/components/settings/shortcuts/keybinding-title-copy'
import { getShortcutPlatform } from '@/lib/keyboard/shortcut-platform'

const HINT_DURATION_MS = 6_000
const clickCountsByAction = new Map<KeybindingActionId, number>()

export function showShortcutClickHint(actionId: KeybindingActionId): void {
  const definition = getKeybindingDefinition(actionId)
  if (!definition) {
    return
  }
  const platform = getShortcutPlatform()
  const store = useAppStore.getState()
  const bindings = getEffectiveKeybindingsForAction(actionId, platform, store.keybindings)
  if (bindings.length === 0) {
    return
  }
  const count = (clickCountsByAction.get(actionId) ?? 0) + 1
  clickCountsByAction.set(actionId, count)

  const title = localizedKeybindingTitle(definition)
  // One toast per action, updated in place, so repeated clicks count up instead of stacking.
  toast.message(
    translate('keybindings.shortcutClickHint.title', 'Next time, press {{shortcut}}', {
      shortcut: formatKeybindingList(bindings, platform)
    }),
    {
      id: `shortcut-click-hint:${actionId}`,
      description:
        count > 1
          ? translate(
              'keybindings.shortcutClickHint.descriptionRepeated',
              '{{action}} · clicked {{count}} times',
              { action: title, count }
            )
          : title,
      duration: HINT_DURATION_MS,
      dismissible: true,
      className: '!w-[360px] !max-w-[calc(100vw-2rem)] !gap-2 !py-2 !pl-3 !pr-2',
      classNames: {
        content: 'min-w-0 flex-1 !gap-0.5',
        title: 'truncate !leading-5',
        description: 'truncate !leading-4',
        actionButton: '!h-7 !shrink-0 !rounded-md !px-2.5'
      },
      icon: <Keyboard className="size-4 text-muted-foreground" />,
      action: {
        label: translate('keybindings.shortcutClickHint.turnOff', 'Turn off'),
        onClick: () => void useAppStore.getState().updateSettings({ shortcutClickHints: false })
      }
    }
  )
}
