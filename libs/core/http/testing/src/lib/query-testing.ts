import { HttpRequest } from '@angular/common/http';
import {
  HttpTestingController,
  RequestMatch,
  TestRequest,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@vuestra/core/http';
import { vi } from 'vitest';

/**
 * Time to wait for requests and queries. Queries issue their requests
 * asynchronously, often only after other responses, which takes far longer
 * on a busy CI runner than locally.
 */
export const QUERY_TIMEOUT = 5000;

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
 * fetching and no mutation is running.
 *
 * @param timeout Time to wait in milliseconds.
 */
export async function settleQueries(timeout = QUERY_TIMEOUT): Promise<void> {
  const queryClient = TestBed.inject(QueryClient);
  await vi.waitFor(
    () => {
      const running = queryClient.isFetching() + queryClient.isMutating();
      if (running > 0) {
        throw new Error(`${running} queries or mutations are still running`);
      }
    },
    { timeout }
  );
}
