import { ProjectState } from './project-state';
import { ProjectType } from './project-type';

export interface ProjectDto {
  id: string;
  title: string;
  slug: string;
  description?: string;
  state: ProjectState;
  type: ProjectType;
  manager?: string;
  startDate?: string;
  dueDate?: string;
  creator: string;
  created: string;
  updated: string;
}
