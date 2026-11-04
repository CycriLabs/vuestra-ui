/** The key that opens the command bar together with Ctrl or ⌘. */
export const COMMAND_BAR_KEY = 'k';

/** Whether the shortcut uses ⌘ instead of Ctrl; false outside the browser. */
export function isApplePlatform(): boolean {
  if (typeof navigator === 'undefined') {
    return false;
  }
  const platform =
    (navigator as Navigator & { userAgentData?: { platform: string } })
      .userAgentData?.platform ?? navigator.userAgent;
  return /Mac|iPhone|iPad/i.test(platform);
}

/** Whether the event is the shortcut that opens the command bar. */
export function isCommandBarShortcut(event: KeyboardEvent): boolean {
  return (
    event.key.toLowerCase() === COMMAND_BAR_KEY &&
    (event.metaKey || event.ctrlKey) &&
    !event.altKey &&
    !event.shiftKey
  );
}
