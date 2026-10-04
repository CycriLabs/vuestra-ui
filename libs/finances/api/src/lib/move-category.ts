export interface MoveCategoryDto {
  /** The new root category; `null` turns the category into a root category. */
  parentId: string | null;
}
