import { useEffect, useCallback } from 'react';

export interface ShortcutConfig {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  action: () => void;
  description: string;
}

export function useKeyboardShortcuts(shortcuts: ShortcutConfig[]) {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Don't trigger shortcuts when typing in inputs
    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      event.target instanceof HTMLSelectElement
    ) {
      return;
    }

    for (const shortcut of shortcuts) {
      const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();
      const ctrlMatch = !!shortcut.ctrl === event.ctrlKey || event.metaKey;
      const shiftMatch = !!shortcut.shift === event.shiftKey;
      const altMatch = !!shortcut.alt === event.altKey;

      if (keyMatch && ctrlMatch && shiftMatch && altMatch) {
        event.preventDefault();
        shortcut.action();
        break;
      }
    }
  }, [shortcuts]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

// Common shortcuts for the app
export function getAppShortcuts(actions: {
  onNewLead: () => void;
  onSearch: () => void;
  onToggleSidebar: () => void;
  onToggleDarkMode: () => void;
  onExport: () => void;
}): ShortcutConfig[] {
  return [
    {
      key: 'n',
      ctrl: true,
      action: actions.onNewLead,
      description: 'New Lead',
    },
    {
      key: 'k',
      ctrl: true,
      action: actions.onSearch,
      description: 'Search leads',
    },
    {
      key: 'b',
      ctrl: true,
      action: actions.onToggleSidebar,
      description: 'Toggle sidebar',
    },
    {
      key: 'd',
      ctrl: true,
      action: actions.onToggleDarkMode,
      description: 'Toggle dark mode',
    },
    {
      key: 'e',
      ctrl: true,
      shift: true,
      action: actions.onExport,
      description: 'Export data',
    },
  ];
}
