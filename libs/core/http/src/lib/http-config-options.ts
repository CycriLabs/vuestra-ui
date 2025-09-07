export interface HttpConfigOptions {
  apiUrl: string;
  batchesUrl: string;
  queryClient?: Partial<{
    retry: boolean;
    refetchOnWindowFocus: boolean;
  }>;
}
