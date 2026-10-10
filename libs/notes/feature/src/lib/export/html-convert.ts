/**
 * Quill stores all lists as `<ol>` with `data-list` on the items. This turns
 * them into regular `<ul>`/`<ol>` (checklists as `<ul class="checklist">`)
 * so exported HTML works everywhere.
 */
export function normalizeQuillHtml(html: string): string {
  const doc = new DOMParser().parseFromString(
    `<body>${html}</body>`,
    'text/html'
  );
  doc.querySelectorAll('ol').forEach(list => {
    const groups: { kind: string; items: Element[] }[] = [];
    for (const item of Array.from(list.children)) {
      const kind = item.getAttribute('data-list') ?? 'ordered';
      const group = groups[groups.length - 1];
      const normalized =
        kind === 'checked' || kind === 'unchecked' ? 'check' : kind;
      if (group?.kind === normalized) {
        group.items.push(item);
      } else {
        groups.push({ kind: normalized, items: [item] });
      }
    }
    const fragment = doc.createDocumentFragment();
    for (const group of groups) {
      const element = doc.createElement(group.kind === 'ordered' ? 'ol' : 'ul');
      if (group.kind === 'check') {
        element.className = 'checklist';
      }
      for (const item of group.items) {
        if (group.kind === 'check') {
          item.setAttribute(
            'data-checked',
            String(item.getAttribute('data-list') === 'checked')
          );
        }
        item.removeAttribute('data-list');
        item.querySelectorAll('.ql-ui').forEach(ui => ui.remove());
        element.append(item);
      }
      fragment.append(element);
    }
    list.replaceWith(fragment);
  });
  return doc.body.innerHTML;
}

function inline(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return (node.textContent ?? '').replace(/([*_`[\]\\])/g, '\\$1');
  }
  if (!(node instanceof Element)) {
    return '';
  }
  const content = Array.from(node.childNodes).map(inline).join('');
  switch (node.tagName) {
    case 'STRONG':
    case 'B':
      return content.trim() ? `**${content}**` : content;
    case 'EM':
    case 'I':
      return content.trim() ? `*${content}*` : content;
    case 'S':
    case 'DEL':
      return content.trim() ? `~~${content}~~` : content;
    case 'CODE':
      return `\`${node.textContent ?? ''}\``;
    case 'BR':
      return '  \n';
    case 'A': {
      const noteId = node.getAttribute('data-note-link');
      const href = noteId
        ? `note://${noteId}`
        : (node.getAttribute('href') ?? '');
      return `[${content}](${href})`;
    }
    case 'IMG':
      return `![${node.getAttribute('alt') ?? ''}](${node.getAttribute('src') ?? ''})`;
    default:
      return content;
  }
}

function list(element: Element, depth: number): string {
  const ordered = element.tagName === 'OL';
  const checklist = element.classList.contains('checklist');
  return Array.from(element.children)
    .map((item, index) => {
      const indent = '  '.repeat(
        depth + Number(item.className.match(/ql-indent-(\d)/)?.[1] ?? 0)
      );
      const marker = ordered
        ? `${index + 1}.`
        : checklist
          ? `- [${item.getAttribute('data-checked') === 'true' ? 'x' : ' '}]`
          : '-';
      const nested = Array.from(item.children)
        .filter(child => child.tagName === 'UL' || child.tagName === 'OL')
        .map(child => `\n${list(child, depth + 1)}`)
        .join('');
      const text = Array.from(item.childNodes)
        .filter(
          child =>
            !(child instanceof Element && ['UL', 'OL'].includes(child.tagName))
        )
        .map(inline)
        .join('')
        .trim();
      return `${indent}${marker} ${text}${nested}`;
    })
    .join('\n');
}

function block(element: Element): string {
  switch (element.tagName) {
    case 'H1':
    case 'H2':
    case 'H3':
    case 'H4':
      return `${'#'.repeat(Number(element.tagName[1]))} ${inline(element).trim()}`;
    case 'BLOCKQUOTE':
      return inline(element)
        .split('\n')
        .map(line => `> ${line}`)
        .join('\n');
    case 'PRE':
      return `\`\`\`\n${element.textContent ?? ''}\n\`\`\``;
    case 'DIV':
      if (element.classList.contains('ql-code-block-container')) {
        const lines = Array.from(element.children).map(
          line => line.textContent ?? ''
        );
        return `\`\`\`\n${lines.join('\n')}\n\`\`\``;
      }
      return Array.from(element.children).map(block).join('\n\n');
    case 'UL':
    case 'OL':
      return list(element, 0);
    case 'HR':
      return '---';
    default:
      return inline(element).trim();
  }
}

/** Converts (Quill) HTML to Markdown. */
export function htmlToMarkdown(html: string): string {
  const doc = new DOMParser().parseFromString(
    `<body>${normalizeQuillHtml(html)}</body>`,
    'text/html'
  );
  return Array.from(doc.body.childNodes)
    .map(node => (node instanceof Element ? block(node) : inline(node).trim()))
    .filter(text => text.length > 0)
    .join('\n\n');
}

/** Minimal Markdown to HTML for imports: headings, lists, quotes, emphasis, links. */
export function markdownToHtml(markdown: string): string {
  const escape = (value: string) =>
    value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const inlineMd = (value: string) =>
    escape(value)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
      .replace(/~~([^~]+)~~/g, '<s>$1</s>')
      .replace(
        /\[([^\]]+)\]\((https?:[^)\s]+)\)/g,
        '<a href="$2" rel="noopener noreferrer" target="_blank">$1</a>'
      );

  const out: string[] = [];
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('```')) {
      const code: string[] = [];
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) {
        code.push(escape(lines[i]));
      }
      out.push(`<pre>${code.join('\n')}</pre>`);
      continue;
    }
    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    const task = line.match(/^\s*[-*]\s+\[([ xX])\]\s+(.*)$/);
    const bullet = line.match(/^\s*[-*+]\s+(.*)$/);
    const ordered = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (heading) {
      out.push(
        `<h${heading[1].length}>${inlineMd(heading[2])}</h${heading[1].length}>`
      );
    } else if (task) {
      out.push(
        `<ol><li data-list="${task[1].trim() ? 'checked' : 'unchecked'}">${inlineMd(task[2])}</li></ol>`
      );
    } else if (bullet) {
      out.push(`<ol><li data-list="bullet">${inlineMd(bullet[1])}</li></ol>`);
    } else if (ordered) {
      out.push(`<ol><li data-list="ordered">${inlineMd(ordered[1])}</li></ol>`);
    } else if (line.startsWith('>')) {
      out.push(
        `<blockquote>${inlineMd(line.replace(/^>\s?/, ''))}</blockquote>`
      );
    } else if (line.trim()) {
      out.push(`<p>${inlineMd(line)}</p>`);
    } else {
      out.push('<p><br></p>');
    }
  }
  // merge consecutive single-item lists produced above
  return out.join('').replace(/<\/ol><ol>/g, '');
}
