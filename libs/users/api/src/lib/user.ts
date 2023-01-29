/**
 * TODO(Marc): must be generified (#90)
 */
export interface UserDto {
  id: number;
  name: string;
  fullName?: string;
  location?: string;
  avatar?: string;
  email?: string;
  email_verified?: boolean;
  family_name?: string;
  given_name?: string;
  preferred_username?: string;
  sub?: string;
}
