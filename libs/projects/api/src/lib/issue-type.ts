export enum IssueType {
  FEATURE = 'FEATURE',
  BUG = 'BUG',
  EPIC = 'EPIC',
  STORY = 'STORY',
}

export const IssueTypeNames = {
  [IssueType.FEATURE]: 'Feature',
  [IssueType.BUG]: 'Bug',
  [IssueType.EPIC]: 'Epic',
  [IssueType.STORY]: 'Story',
};
