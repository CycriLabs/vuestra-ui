import { InstitutionType } from './institution-type';

export interface CreateInstitutionDto {
  name: string;
  type: InstitutionType;
  color: string;
  iconUrl?: string;
}
