export type ProjectType = 'SOFTWARE' | 'MARKETING' | 'BUSINESS';

export const ProjectTypeMapping: Record<ProjectType, string> = {
  ['SOFTWARE']: 'projectType.software',
  ['MARKETING']: 'projectType.marketing',
  ['BUSINESS']: 'projectType.business',
};
