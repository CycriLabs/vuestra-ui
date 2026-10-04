import { CategoryClassification } from './category-classification';

export interface CreateCategoryDto {
  name: string;
  color: string;
  icon: string;
  /** Subcategories inherit the classification of their parent. */
  classification?: CategoryClassification | null;
  parentId?: string | null;
}
