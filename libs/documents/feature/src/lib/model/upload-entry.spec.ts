import { percentage } from './upload-entry';

describe('percentage', () => {
  it('rounds the share of the sent bytes', () => {
    expect(percentage(1, 3)).toBe(33);
    expect(percentage(5, 4)).toBe(100);
  });

  it('is 0 while the total is unknown', () => {
    expect(percentage(10, null)).toBe(0);
  });
});
