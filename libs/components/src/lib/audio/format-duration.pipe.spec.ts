import { FormatDurationPipe } from './format-duration.pipe';

describe('FormatDurationPipe', () => {
  const pipe = new FormatDurationPipe();

  it('formats seconds like formatDuration', () => {
    expect(pipe.transform(65)).toBe('1:05');
    expect(pipe.transform(3725)).toBe('1:02:05');
  });
});
