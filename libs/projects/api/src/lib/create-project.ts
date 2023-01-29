import { ProjectType } from './project-type';

export interface CreateProjectDto {
  title: string;
  description: string;
  active: boolean;
  type: ProjectType;
}
