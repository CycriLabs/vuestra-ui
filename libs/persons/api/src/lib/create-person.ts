import { PersonType } from './person';

export interface CreatePersonDto {
  personType: PersonType;
  name: string;
  email: string;
}
