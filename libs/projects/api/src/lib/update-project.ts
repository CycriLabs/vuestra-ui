import { ProjectState } from './project-state';
import { ProjectType } from './project-type';

export interface UpdateProjectDto {
  title?: string;
  description?: string;
  state?: ProjectState;
  type?: ProjectType;
  manager?: string;
  startDate?: string;
  dueDate?: string;
}
