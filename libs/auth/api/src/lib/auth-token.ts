/**
 * TODO(Marc): must be generified (#90)
 */
export interface AuthTokenDto {
  token: string;
  access_token: string;
  expires_in: number;
  'not-before-policy': number;
  refresh_expires_in: number;
  refresh_token: string;
  scope: string;
  session_state: string;
  token_type: string;
}
