import { InstitutionType } from './institution-type';

export interface InstitutionDto {
  id: string;
  name: string;
  color: string;
  iconUrl: string;
  type: InstitutionType;
  creator: string;
  created: string;
  updated: string;
}
