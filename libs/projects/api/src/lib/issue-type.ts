export type IssueType = 'FEATURE' | 'BUG' | 'EPIC' | 'STORY';

export const IssueTypeMapping: Record<IssueType, string> = {
  ['FEATURE']: 'issueType.feature',
  ['BUG']: 'issueType.bug',
  ['EPIC']: 'issueType.epic',
  ['STORY']: 'issueType.story',
};
