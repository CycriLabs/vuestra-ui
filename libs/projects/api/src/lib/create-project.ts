import { ProjectType } from './project-type';

export interface CreateProjectDto {
  name: string;
  description: string;
  type: ProjectType;
  isActive?: boolean;
}
