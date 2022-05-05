export enum IssueType {
  FEATURE = 'feature',
  BUG = 'bug',
  EPIC = 'epic',
  STORY = 'story',
}

export const IssueTypeNames = {
  [IssueType.FEATURE]: 'Feature',
  [IssueType.BUG]: 'Bug',
  [IssueType.EPIC]: 'Epic',
  [IssueType.STORY]: 'Story',
};
