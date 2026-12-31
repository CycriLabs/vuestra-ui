import { Marked } from 'marked';

const marked = new Marked({
  gfm: true,
  renderer: {
    // form fields are removed below, the state of a task must stay readable
    checkbox: ({ checked }) => (checked ? '☑ ' : '☐ '),
  },
});

/** Elements that are kept; none of them loads anything. */
const ALLOWED = new Set(
  (
    'a abbr b blockquote br caption code col colgroup dd del details div dl ' +
    'dt em h1 h2 h3 h4 h5 h6 hr i ins kbd li mark ol p pre q s samp small ' +
    'span strong sub summary sup table tbody td tfoot th thead tr u ul var'
  ).split(' ')
);

/** Elements that are replaced by a link to what they would load. */
const MEDIA = new Set(['img', 'video', 'audio']);

/**
 * Elements whose content is kept; the content of all other elements is
 * removed with them, as it is no text to read, e.g. of `script` or `style`.
 */
const UNWRAPPED = new Set(
  (
    'address article aside center figcaption figure font footer form header ' +
    'label main nav picture section'
  ).split(' ')
);

/** Attributes that are kept, apart from the target of links. */
const ATTRIBUTES = new Set(['align', 'colspan', 'open', 'rowspan', 'start']);

/**
 * Turns Markdown of an untrusted author, e.g. of an agent, into HTML that
 * runs no script and sends no request when it is shown: images and other
 * media become links. Only known elements and attributes are kept.
 *
 * @param imageLabel Put in front of the link to an image, e.g. "Image".
 */
export function untrustedMarkdownToHtml(
  markdown: string,
  imageLabel: string
): string {
  // the document is inert: it runs no scripts and loads no images
  const document = new DOMParser().parseFromString('', 'text/html');
  const { body } = document;
  try {
    const html = marked.parse(markdown, { async: false });
    body.append(
      ...new DOMParser().parseFromString(html, 'text/html').body.childNodes
    );
  } catch {
    body.textContent = markdown;
  }

  removeComments(document);
  // children first, so the content of an unwrapped element is clean already
  for (const element of [...body.querySelectorAll('*')].reverse()) {
    clean(element, imageLabel);
  }
  // the media elements around them needed them until now
  body.querySelectorAll('source').forEach(source => source.remove());
  return body.innerHTML;
}

function removeComments(document: Document) {
  const comments = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_COMMENT
  );
  const found: Node[] = [];
  while (comments.nextNode()) {
    found.push(comments.currentNode);
  }
  found.forEach(comment => comment.parentNode?.removeChild(comment));
}

function clean(element: Element, imageLabel: string) {
  const name = element.localName;
  if (MEDIA.has(name)) {
    element.replaceWith(mediaLink(element, imageLabel));
  } else if (UNWRAPPED.has(name)) {
    while (element.firstChild) {
      element.before(element.firstChild);
    }
    element.remove();
  } else if (ALLOWED.has(name)) {
    cleanAttributes(element);
  } else if (name !== 'source') {
    element.remove();
  }
}

function cleanAttributes(element: Element) {
  const url =
    element.localName === 'a' ? webUrl(element.getAttribute('href')) : null;
  for (const attribute of [...element.attributes]) {
    if (!ATTRIBUTES.has(attribute.name)) {
      element.removeAttribute(attribute.name);
    }
  }
  if (url) {
    linkTo(element, url);
  }
}

/** The label and description of an image, linked to it if possible. */
function mediaLink(element: Element, imageLabel: string): Node {
  const source = element.querySelector('source');
  const raw =
    element.getAttribute('src') ??
    source?.getAttribute('src') ??
    firstOfSrcset(element) ??
    (source && firstOfSrcset(source));
  const url = webUrl(raw);
  const name =
    element.getAttribute('alt')?.trim() || element.textContent?.trim() || url;
  const text = name ? `${imageLabel}: ${name}` : imageLabel;
  const { ownerDocument } = element;
  // links can't be nested
  if (!url || element.parentElement?.closest('a')) {
    return ownerDocument.createTextNode(text);
  }
  const link = ownerDocument.createElement('a');
  link.textContent = text;
  linkTo(link, url);
  return link;
}

function firstOfSrcset(element: Element): string | undefined {
  return element.getAttribute('srcset')?.trim().split(/\s/)[0];
}

function linkTo(link: Element, url: string) {
  link.setAttribute('href', url);
  link.setAttribute('target', '_blank');
  link.setAttribute('rel', 'noopener noreferrer');
}

/** The URL if it is absolute and safe to open; `null` for all others. */
function webUrl(value: string | null | undefined): string | null {
  const text = value?.trim();
  const url = text && URL.canParse(text) ? new URL(text) : null;
  return url && ['http:', 'https:', 'mailto:'].includes(url.protocol)
    ? url.href
    : null;
}
