import { CategoryClassification } from './category-classification';

export interface CategoryDto {
  id: string;
  name: string;
  color: string;
  icon: string;
  classification: CategoryClassification;
  /** The root category; unset for root categories. */
  parentId?: string;
  creator: string;
  created: string;
  updated: string;
}
