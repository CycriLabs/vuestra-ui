import { Service } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  MutationObserver,
  QueryClient,
} from '@tanstack/angular-query-experimental';
import {
  createMutationCache,
  MutationNotifications,
  MutationNotifier,
  provideMutationNotifier,
} from './mutation-notifications';

@Service()
class TestNotifier implements MutationNotifier {
  readonly success = vi.fn();
  readonly error = vi.fn();
}

describe('createMutationCache', () => {
  function createClient(withNotifier = true): QueryClient {
    TestBed.configureTestingModule({
      providers: withNotifier ? [provideMutationNotifier(TestNotifier)] : [],
    });
    return TestBed.runInInjectionContext(
      () => new QueryClient({ mutationCache: createMutationCache() })
    );
  }

  function mutate(
    client: QueryClient,
    mutationFn: (variables: { id: string }) => Promise<string>,
    notify?: MutationNotifications
  ): Promise<unknown> {
    return new MutationObserver(client, {
      mutationFn,
      meta: { notify },
    })
      .mutate({ id: '42' })
      .catch(() => undefined);
  }

  it('should notify about success with resolved params', async () => {
    const client = createClient();

    await mutate(client, () => Promise.resolve('created'), {
      success: {
        title: 'success.title',
        message: 'success.message',
        params: (data: string, { id }: { id: string }) => ({ data, id }),
      },
    });

    expect(TestBed.inject(TestNotifier).success).toHaveBeenCalledWith({
      title: 'success.title',
      message: 'success.message',
      params: { data: 'created', id: '42' },
    });
  });

  it('should fall back to the error message for errors', async () => {
    const client = createClient();

    await mutate(client, () => Promise.reject(new Error('failed')), {
      error: { title: 'error.title' },
    });

    expect(TestBed.inject(TestNotifier).error).toHaveBeenCalledWith({
      title: 'error.title',
      message: 'failed',
      params: undefined,
    });
  });

  it('should not notify without a declared notification', async () => {
    const client = createClient();

    await mutate(client, () => Promise.resolve('created'), {
      error: { title: 'error.title' },
    });

    const notifier = TestBed.inject(TestNotifier);
    expect(notifier.success).not.toHaveBeenCalled();
    expect(notifier.error).not.toHaveBeenCalled();
  });

  it('should ignore notifications without a notifier', async () => {
    const client = createClient(false);

    await expect(
      mutate(client, () => Promise.resolve('created'), {
        success: { title: 'success.title' },
      })
    ).resolves.toBe('created');
  });
});
