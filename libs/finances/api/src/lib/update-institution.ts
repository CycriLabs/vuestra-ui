import { InstitutionType } from './institution-type';

export interface UpdateInstitutionDto {
  name?: string;
  color?: string;
  iconUrl?: string;
  type?: InstitutionType;
}
