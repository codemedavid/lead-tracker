import type { ShortcutConfig } from '../hooks/useKeyboardShortcuts';

interface KeyboardShortcutsHelpProps { 
  isOpen: boolean; 
  onClose: () => void;
  shortcuts: ShortcutConfig[];
}

export function KeyboardShortcutsHelp({ 
  isOpen, 
  onClose,
  shortcuts,
}: KeyboardShortcutsHelpProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800">
            Keyboard Shortcuts
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600"
          >
            X
          </button>
        </div>
        <div className="p-4">
          <div className="space-y-2">
            {shortcuts.map((shortcut, index) => (
              <div
                key={index}
                className="flex items-center justify-between py-2 px-3 bg-slate-50 rounded-lg"
              >
                <span className="text-sm text-slate-600">
                  {shortcut.description}
                </span>
                <kbd className="px-2 py-1 bg-white border border-slate-200 rounded text-xs font-mono text-slate-600">
                  {shortcut.ctrl && 'Ctrl+'}
                  {shortcut.shift && 'Shift+'}
                  {shortcut.alt && 'Alt+'}
                  {shortcut.key.toUpperCase()}
                </kbd>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-4 text-center">
            Press ? anywhere to show this help
          </p>
        </div>
      </div>
    </div>
  );
}
