export interface EnvironmentConfig {
  loggerLevel: number;
  loggerDetails: boolean;
  apiUrl: string;
  batchesUrl: string;
  languages: string[];
  defaultLanguage: string;
  queryClient: {
    retry: boolean;
    refetchOnWindowFocus: boolean;
  };
  auth: {
    /**
     * The URL of the IAM server, which is used for authentication and
     * authorization purposes. This is typically the URL of a Keycloak server
     * or another identity provider that supports OpenID Connect or OAuth 2.0
     * protocols.
     */
    iamServer: string;
    /**
     * The client ID for the application, which is used to identify the
     * application to the identity provider during the authentication process.
     * This should be a unique identifier for the application.
     */
    clientId: string;
    /**
     * The realm for the application, which is used to group related clients
     * and users within the identity provider.
     */
    realm: string;
    /**
     * Whether to force the user to log in.
     */
    forceLogin: boolean;
    /**
     * Defines whether https is required.
     * The default value is remoteOnly which only allows
     * http for localhost, while every other domains need
     * to be used with https.
     */
    requireHttps?: boolean | 'remoteOnly';
  };
}
