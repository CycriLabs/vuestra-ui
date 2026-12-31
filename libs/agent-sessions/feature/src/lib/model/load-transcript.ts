import { TranscriptEntry, transcriptReader } from './transcript';

/** Longest time in ms to read lines before the page gets its turn. */
const MAX_SLICE = 8;

/**
 * Unpacks and reads the content of a transcript in short slices, so the page
 * still reacts meanwhile. Fails if the content is damaged gzip.
 */
export async function loadTranscript(
  content: Blob,
  fileName: string,
  signal: AbortSignal
): Promise<TranscriptEntry[]> {
  const bytes = content.stream();
  const text = (
    (await isGzip(content, fileName))
      ? bytes.pipeThrough(new DecompressionStream('gzip'))
      : bytes
  ).pipeThrough(new TextDecoderStream());

  const entries: TranscriptEntry[] = [];
  const read = transcriptReader();
  let sliceStart = performance.now();
  for await (const line of linesOf(text)) {
    entries.push(...read(line));
    // browsers slow down the timers of a hidden page, which needs no turn
    if (performance.now() - sliceStart > MAX_SLICE && !document.hidden) {
      await new Promise(resolve => setTimeout(resolve));
      sliceStart = performance.now();
    }
    signal.throwIfAborted();
  }
  return entries;
}

/** A compressed file can also have a name without `.gz`. */
async function isGzip(content: Blob, fileName: string): Promise<boolean> {
  const [first, second] = new Uint8Array(
    await content.slice(0, 2).arrayBuffer()
  );
  return fileName.endsWith('.gz') || (first === 0x1f && second === 0x8b);
}

async function* linesOf(text: ReadableStream<string>): AsyncGenerator<string> {
  const reader = text.getReader();
  try {
    let rest = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) {
        yield rest;
        return;
      }
      // only the new part is searched, as a line can consist of many of them
      const lines = value.split('\n');
      lines[0] = rest + lines[0];
      rest = lines.pop() ?? '';
      yield* lines;
    }
  } finally {
    // stops unpacking if the reading ends early
    void reader.cancel().catch(() => undefined);
  }
}
