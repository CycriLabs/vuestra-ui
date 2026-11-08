export interface HttpConfigOptions {
  apiGateway: string;
  apiUrl: string;
  batchesUrl: string;
  queryClient?: Partial<{
    retry: boolean;
    refetchOnWindowFocus: boolean;
  }>;
  /**
   * Whether to load the TanStack Query devtools, by default only in dev mode.
   * Tests turn them off: mounting them into jsdom blocks the event loop.
   */
  devtools?: boolean;
}
