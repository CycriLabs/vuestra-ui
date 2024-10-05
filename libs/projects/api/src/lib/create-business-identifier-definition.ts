export interface CreateBusinessIdentifierDefinitionDto {
  patternId: string;
  pattern: string;
  start?: number;
  step?: number;
  format?: string;
}
