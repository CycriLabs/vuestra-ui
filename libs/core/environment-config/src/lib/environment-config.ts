export interface EnvironmentConfig {
  loggerLevel: number;
  loggerDetails: boolean;
  apiUrl: string;
  authUrl: string;
  batchesUrl: string;
  languages: string[];
  defaultLanguage: string;
  queryClient: {
    retry: boolean;
    refetchOnWindowFocus: boolean;
  };
}
