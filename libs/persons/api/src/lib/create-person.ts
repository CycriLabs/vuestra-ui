export interface CreatePersonDto {
  /** Organizations have their own endpoint. */
  personType: 'NATURAL';
  firstName: string;
  lastName: string | null;
  email: string;
}
