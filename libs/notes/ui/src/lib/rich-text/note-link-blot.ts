import Quill from 'quill';

const Inline = Quill.import(
  'blots/inline'
) as typeof import('parchment').InlineBlot;

export interface NoteLinkValue {
  id: string;
}

/**
 * Inline link to another note: `<a data-note-link="<id>">`. The attribute is
 * what the backend extracts for backlinks.
 */
export class NoteLinkBlot extends Inline {
  static override blotName = 'noteLink';
  static override tagName = 'A';
  static override className = 'note-link';

  static override create(value: NoteLinkValue | string) {
    const id = typeof value === 'string' ? value : value.id;
    const node = super.create() as HTMLElement;
    node.setAttribute('data-note-link', id);
    node.setAttribute('href', `notes/n/${id}`);
    return node;
  }

  static override formats(node: HTMLElement): string | undefined {
    return node.getAttribute('data-note-link') ?? undefined;
  }
}

let registered = false;

export function registerNoteLinks() {
  if (!registered) {
    Quill.register(NoteLinkBlot, true);
    registered = true;
  }
}
