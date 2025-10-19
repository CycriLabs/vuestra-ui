import { PersonType } from './person';

export interface CreatePersonDto {
  personType: PersonType;
  firstName: string;
  lastName: string | null;
  email: string;
}
