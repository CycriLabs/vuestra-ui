export interface HttpConfigOptions {
  apiGateway: string;
  apiUrl: string;
  batchesUrl: string;
  queryClient?: Partial<{
    retry: boolean;
    refetchOnWindowFocus: boolean;
  }>;
}
