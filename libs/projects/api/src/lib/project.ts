import { ProjectType } from './project-type';

export interface ProjectDto {
  title: string;
  slug: string;
  description: string;
  type: ProjectType;
  created: string;
  updated: string;
  active: boolean;
  creator?: string;
}
