export interface DeleteCategoryDto {
  /** The category to delete; without it, all categories are deleted. */
  category?: string;
  /** Replacement category the transactions of the deleted one are moved to. */
  newCategory?: string;
}
