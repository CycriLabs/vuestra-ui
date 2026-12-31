import { gzipSync } from 'node:zlib';
import { loadTranscript } from './load-transcript';

const line = (text: string) =>
  JSON.stringify({ type: 'user', message: { content: text } });

function load(
  content: string | Uint8Array<ArrayBuffer>,
  name = 'run-1.jsonl',
  signal = new AbortController().signal
) {
  return loadTranscript(new Blob([content]), name, signal);
}

const texts = async (entries: ReturnType<typeof load>) =>
  (await entries).map(entry => ('text' in entry ? entry.text : entry.kind));

describe('loadTranscript', () => {
  // longer than the parts a stream delivers, with characters of several bytes
  const long = 'ä€'.repeat(300_000);
  const content = [line('one'), '{"broken', line(long), line('last')].join(
    '\n'
  );
  const expected = ['one', 'other', long, 'last'];

  it('should read all valid lines', async () => {
    expect(await texts(load(content))).toEqual(expected);
  });

  it.each(['run-1.jsonl.gz', 'run-1.jsonl'])(
    'should unpack gzip with the name %s',
    async name => {
      const packed = new Uint8Array(gzipSync(content));
      expect(await texts(load(packed, name))).toEqual(expected);
    }
  );

  it('should read an empty file', async () => {
    expect(await load('')).toEqual([]);
  });

  it('should fail for incomplete gzip', async () => {
    const packed = new Uint8Array(gzipSync(content));
    await expect(
      load(packed.slice(0, packed.length / 2), 'run-1.jsonl.gz')
    ).rejects.toThrow();
  });

  it('should fail if a file named .gz is not gzip', async () => {
    await expect(load(content, 'run-1.jsonl.gz')).rejects.toThrow();
  });

  it('should let the page react while it reads', async () => {
    const turns = vi.fn();
    const timer = setInterval(turns);
    await load(Array.from({ length: 50_000 }, () => line('x')).join('\n'));
    clearInterval(timer);

    expect(turns).toHaveBeenCalled();
  });

  it('should stop when the page is left', async () => {
    await expect(
      load(content, 'run-1.jsonl', AbortSignal.abort())
    ).rejects.toThrow();
  });
});
