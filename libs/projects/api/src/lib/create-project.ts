import { CreateBusinessIdentifierDefinitionDto } from './create-business-identifier-definition';
import { ProjectState } from './project-state';
import { ProjectType } from './project-type';

export interface CreateProjectDto {
  title: string;
  description: string;
  state: ProjectState;
  type: ProjectType;
}

export interface CreateProjectPayloadDto {
  project: CreateProjectDto;
  identifierDefinition: CreateBusinessIdentifierDefinitionDto;
}
