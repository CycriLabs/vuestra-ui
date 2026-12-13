import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EnvironmentConfig } from './environment-config';
import {
  EnvironmentConfigOptions,
  EnvironmentConfigService,
} from './environment-config.service';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('EnvironmentConfigService', () => {
  const mockConfig: EnvironmentConfig = {
    loggerLevel: 1,
    loggerDetails: true,
    apiUrl: 'https://api.example.com',
    batchesUrl: 'https://batches.example.com',
    languages: ['en', 'de'],
    defaultLanguage: 'en',
    queryClient: {
      retry: false,
      refetchOnWindowFocus: true,
    },
    auth: {
      iamServer: 'https://auth.example.com',
      clientId: 'vuestra-ui',
      forceLogin: false,
      realm: 'default',
    },
  };

  const mockDefaultConfig: EnvironmentConfig = {
    loggerLevel: 0,
    loggerDetails: false,
    apiUrl: 'https://default-api.example.com',
    batchesUrl: 'https://default-batches.example.com',
    languages: ['en', 'de'],
    defaultLanguage: 'en',
    queryClient: {
      retry: false,
      refetchOnWindowFocus: true,
    },
    auth: {
      iamServer: 'https://default-auth.example.com',
      clientId: 'vuestra-ui',
      forceLogin: false,
      realm: 'default',
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('fetch', () => {
    it('should fetch config from default URL when no options provided', async () => {
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue(mockConfig),
      };
      mockFetch.mockResolvedValue(mockResponse);

      const result = await EnvironmentConfigService.fetch();

      expect(mockFetch).toHaveBeenCalledWith('config.json');
      expect(mockResponse.json).toHaveBeenCalled();
      expect(result).toEqual(mockConfig);
    });

    it('should fetch config from custom URL when provided in options', async () => {
      const customUrl = 'custom-config.json';
      const options: EnvironmentConfigOptions = { url: customUrl };
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue(mockConfig),
      };
      mockFetch.mockResolvedValue(mockResponse);

      const result = await EnvironmentConfigService.fetch(options);

      expect(mockFetch).toHaveBeenCalledWith(customUrl);
      expect(result).toEqual(mockConfig);
    });

    it('should merge fetched config with default config when both are provided', async () => {
      const partialConfig = {
        loggerLevel: 2,
      } satisfies Partial<EnvironmentConfig>;
      const expectedMergedConfig = {
        ...mockDefaultConfig,
        ...partialConfig,
      } satisfies Partial<EnvironmentConfig>;
      const options: EnvironmentConfigOptions = {
        url: 'config.json',
        defaultConfig: mockDefaultConfig,
      };
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue(partialConfig),
      };
      mockFetch.mockResolvedValue(mockResponse);

      const result = await EnvironmentConfigService.fetch(options);

      expect(result).toEqual(expectedMergedConfig);
    });

    it('should return default config when fetch fails due to network error', async () => {
      const options: EnvironmentConfigOptions = {
        url: 'config.json',
        defaultConfig: mockDefaultConfig,
      };
      mockFetch.mockRejectedValue(new Error('Network error'));

      const result = await EnvironmentConfigService.fetch(options);

      expect(result).toEqual(mockDefaultConfig);
    });

    it('should return default config when response is not ok', async () => {
      const options: EnvironmentConfigOptions = {
        url: 'config.json',
        defaultConfig: mockDefaultConfig,
      };
      const mockResponse = {
        ok: false,
        status: 404,
      };
      mockFetch.mockResolvedValue(mockResponse);

      const result = await EnvironmentConfigService.fetch(options);

      expect(result).toEqual(mockDefaultConfig);
    });

    it('should return default config when JSON parsing fails', async () => {
      const options: EnvironmentConfigOptions = {
        url: 'config.json',
        defaultConfig: mockDefaultConfig,
      };
      const mockResponse = {
        ok: true,
        json: vi.fn().mockRejectedValue(new Error('Invalid JSON')),
      };
      mockFetch.mockResolvedValue(mockResponse);

      const result = await EnvironmentConfigService.fetch(options);

      expect(result).toEqual(mockDefaultConfig);
    });

    it('should return undefined when fetch fails and no default config is provided', async () => {
      const options: EnvironmentConfigOptions = {
        url: 'config.json',
      };
      mockFetch.mockRejectedValue(new Error('Network error'));

      const result = await EnvironmentConfigService.fetch(options);

      expect(result).toBeUndefined();
    });

    it('should handle empty options object', async () => {
      const options: EnvironmentConfigOptions = { url: '' };
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue(mockConfig),
      };
      mockFetch.mockResolvedValue(mockResponse);

      const result = await EnvironmentConfigService.fetch(options);

      expect(mockFetch).toHaveBeenCalledWith('config.json');
      expect(result).toEqual(mockConfig);
    });

    it('should throw error when response is not ok and no default config provided', async () => {
      const options: EnvironmentConfigOptions = {
        url: 'config.json',
      };
      const mockResponse = {
        ok: false,
        status: 500,
      };
      mockFetch.mockResolvedValue(mockResponse);

      const result = await EnvironmentConfigService.fetch(options);

      expect(result).toBeUndefined();
    });

    it('should overwrite nested object structure in merged config', async () => {
      const partialConfig = {
        queryClient: {
          retry: false,
          refetchOnWindowFocus: false,
        },
      } satisfies Partial<EnvironmentConfig>;
      const expectedConfig = {
        ...mockDefaultConfig,
        queryClient: {
          ...partialConfig.queryClient,
        },
      } satisfies Partial<EnvironmentConfig>;
      const options: EnvironmentConfigOptions = {
        url: 'config.json',
        defaultConfig: mockDefaultConfig,
      };
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue(partialConfig),
      };
      mockFetch.mockResolvedValue(mockResponse);

      const result = await EnvironmentConfigService.fetch(options);

      expect(result).toEqual(expectedConfig);
    });
  });
});
