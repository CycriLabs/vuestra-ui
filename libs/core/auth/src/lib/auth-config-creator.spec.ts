import { HttpConfiguration } from '@eam-js/core/http';
import { describe, expect, it } from 'vitest';
import {
  AuthConfigOptions,
  createAuthConfig,
  createAuthModuleConfig,
} from './auth-config-creator';

describe('auth-config-creator', () => {
  describe('createAuthConfig', () => {
    it('should create auth config with required options', () => {
      const options: Partial<AuthConfigOptions> = {
        clientId: 'test-client-id',
        iamServer: 'https://iam.example.com',
        realm: 'test-realm',
        showDebugInformation: true,
      };

      const result = createAuthConfig(options);

      expect(result).toBeDefined();
      expect(result.issuer).toBe('https://iam.example.com/realms/test-realm');
      expect(result.redirectUri).toBe('http://localhost:3000/');
      expect(result.clientId).toBe('test-client-id');
      expect(result.responseType).toBe('code');
      expect(result.scope).toBe('openid profile email offline_access');
      expect(result.showDebugInformation).toBe(true);
    });

    it('should handle different IAM server URLs', () => {
      const options: Partial<AuthConfigOptions> = {
        clientId: 'test-client-id',
        iamServer: 'https://auth.different-domain.org',
        realm: 'production',
      };

      const result = createAuthConfig(options);

      expect(result.issuer).toBe(
        'https://auth.different-domain.org/realms/production'
      );
    });
  });

  describe('createAuthModuleConfig', () => {
    it('should create OAuthModuleConfig with resource server URLs', () => {
      const httpConfiguration = {
        apiUrl: 'https://api.example.com',
        batchesUrl: 'https://batches.example.com',
      } as HttpConfiguration;

      const result = createAuthModuleConfig(httpConfiguration);

      expect(result.resourceServer.allowedUrls).toEqual([
        'https://api.example.com',
        'https://batches.example.com',
      ]);
      expect(result.resourceServer.sendAccessToken).toBe(true);
    });
  });
});
