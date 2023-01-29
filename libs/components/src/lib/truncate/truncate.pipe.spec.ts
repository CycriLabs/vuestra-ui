import { createPipeFactory, SpectatorPipe } from '@ngneat/spectator/jest';
import { TruncatePipe } from './truncate.pipe';

describe('TruncatePipe', () => {
  let spectator: SpectatorPipe<TruncatePipe>;
  const createPipe = createPipeFactory(TruncatePipe);

  it('should truncate text', () => {
    const text = 'This is a very long text and ends here.';

    spectator = createPipe(`{{ '${text}' | truncate }}`);

    expect(spectator.element).toHaveText('This is a very long text ...');
  });

  it('should truncate text (prop)', () => {
    const text = 'This is a very long text and ends here.';

    spectator = createPipe(`{{ prop | truncate }}`, {
      hostProps: {
        prop: text,
      },
    });

    expect(spectator.element).toHaveText('This is a very long text ...');
  });

  it('should truncate text depending on provided length', () => {
    const text = 'This is a very long text and ends here.';

    spectator = createPipe(`{{ '${text}' | truncate:10 }}`);

    expect(spectator.element).toHaveText('This is a ...');
  });

  it('should truncate text with custom ellipsis', () => {
    const text = 'This is a very long text and ends here.';

    spectator = createPipe(`{{ '${text}' | truncate:10:false:'+++' }}`);

    expect(spectator.element).toHaveText('This is a +++');
  });

  it('should truncate text, split in words', () => {
    const text = 'This is a very long text and ends here.';

    spectator = createPipe(`{{ '${text}' | truncate:13:false }}`);

    expect(spectator.element).toHaveText('This is a ver...');
  });

  it('should truncate text, do not split words', () => {
    const text = 'This is a very long text and ends here.';

    spectator = createPipe(`{{ '${text}' | truncate:13:true }}`);

    expect(spectator.element).toHaveText('This is a...');
  });
});
