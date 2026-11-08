import { HttpRequest } from '@angular/common/http';
import {
  HttpTestingController,
  RequestMatch,
  TestRequest,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QueryClient } from '@vuestra/core/http';
import { vi } from 'vitest';

/**
 * Time to wait for requests and queries. Queries issue their requests
 * asynchronously, often only after other responses, which takes far longer
 * on a busy CI runner than locally.
 */
export const QUERY_TIMEOUT = 5000;

/**
 * Rounds in a row without any change until queries count as settled. A single
 * idle round is not enough: a dependent query only starts after the change
 * detection that follows the response it depends on.
 */
const IDLE_ROUNDS = 2;

/**
 * The real timers, taken before a spec fakes them, like `vi.waitFor` does.
 * Settling waits for macrotasks, which never run with faked timers.
 */
const realSetTimeout = globalThis.setTimeout;
const realNow = Date.now.bind(Date);

/**
 * Runs the macrotasks that are due, e.g. TanStack Query notifying its
 * observers. With faked timers, it advances them by a millisecond: a timer of
 * 0ms that is set while timers run is due 1ms later. Later timers, e.g. of
 * polling, are left to the spec.
 */
async function nextMacrotask(): Promise<void> {
  if (vi.isFakeTimers()) {
    await vi.advanceTimersByTimeAsync(1);
  }
  await new Promise(resolve => realSetTimeout(resolve));
}

/**
 * Waits for exactly one request matching the given criteria.
 *
 * @param match URL, criteria or predicate of the request.
 * @param timeout Time to wait in milliseconds.
 * @returns The request, to be flushed by the caller.
 */
export function expectRequest(
  match: string | RequestMatch | ((req: HttpRequest<unknown>) => boolean),
  timeout = QUERY_TIMEOUT
): Promise<TestRequest> {
  const httpController = TestBed.inject(HttpTestingController);
  return vi.waitFor(() => httpController.expectOne(match), { timeout });
}

/**
 * Waits until TanStack Query has processed all responses, i.e. no query is
 * fetching, no mutation is running and the query cache no longer changes.
 * Specs of components use {@link settleFixture} instead, which also renders
 * between the rounds, so that queries depending on others can start.
 *
 * @param timeout Time to wait in milliseconds.
 */
export function settleQueries(timeout = QUERY_TIMEOUT): Promise<void> {
  return settle(() => Promise.resolve(), timeout);
}

/**
 * Waits until the component and TanStack Query are idle: no query is
 * fetching, no mutation is running, and neither the query cache nor the
 * rendered component change over several rounds of change detection. Covers
 * chains of queries, e.g. a search that starts once the organization it
 * searches in is loaded, after which the search results are rendered.
 *
 * @param fixture Fixture of the component to render between the rounds.
 * @param timeout Time to wait in milliseconds.
 */
export function settleFixture(
  fixture: ComponentFixture<unknown>,
  timeout = QUERY_TIMEOUT
): Promise<void> {
  return settle(async () => {
    await fixture.whenStable();
    return (fixture.nativeElement as HTMLElement).innerHTML;
  }, timeout);
}

async function settle(
  render: () => Promise<string | void>,
  timeout: number
): Promise<void> {
  const queryClient = TestBed.inject(QueryClient);
  const deadline = realNow() + timeout;
  let previous: string | undefined;
  let idleRounds = 0;
  for (;;) {
    // TanStack Query notifies its observers, i.e. the components, on the next
    // macrotask, the change detection that follows runs on another one
    await nextMacrotask();
    const rendered = await render();
    const running = queryClient.isFetching() + queryClient.isMutating();
    const current = JSON.stringify([snapshot(queryClient), rendered]);
    idleRounds = running === 0 && current === previous ? idleRounds + 1 : 0;
    if (idleRounds >= IDLE_ROUNDS) {
      return;
    }
    if (realNow() > deadline) {
      throw new Error(
        running > 0
          ? `${running} queries or mutations are still running`
          : `queries or the component still change after ${timeout}ms`
      );
    }
    previous = current;
  }
}

/** The state of all queries and mutations that a settled test relies on. */
function snapshot(queryClient: QueryClient): unknown {
  return [
    queryClient
      .getQueryCache()
      .getAll()
      .map(query => [
        query.queryHash,
        query.state.status,
        query.state.fetchStatus,
        query.state.dataUpdateCount,
        query.state.errorUpdateCount,
        query.getObserversCount(),
      ]),
    queryClient
      .getMutationCache()
      .getAll()
      .map(mutation => [mutation.mutationId, mutation.state.status]),
  ];
}
