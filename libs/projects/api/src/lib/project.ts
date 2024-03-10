import { ProjectState } from './project-state';
import { ProjectType } from './project-type';

export interface ProjectDto {
  title: string;
  slug: string;
  description: string;
  state: ProjectState;
  type: ProjectType;
  created: string;
  updated: string;
  creator?: string;
}
