const preventIn = ['INPUT', 'SELECT', 'TEXTAREA'];

export function isTypingInForm($event: Event): boolean {
  const target: HTMLElement = $event.target as HTMLElement;
  const nodeName = target.nodeName.toUpperCase();
  if (preventIn.indexOf(nodeName) > -1) {
    return true;
  }

  if (target.isContentEditable) {
    return true;
  }

  return false;
}
