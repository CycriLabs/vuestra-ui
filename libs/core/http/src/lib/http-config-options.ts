export interface HttpConfigOptions {
  apiGateway: string;
  apiUrl: string;
  batchesUrl: string;
  queryClient?: Partial<{
    retry: boolean;
    refetchOnWindowFocus: boolean;
  }>;
  /**
   * Whether dev builds load the TanStack Query devtools, by default they do.
   * Production builds never contain them, whatever is set here.
   * Tests turn them off: mounting them into jsdom blocks the event loop.
   */
  devtools?: boolean;
}
