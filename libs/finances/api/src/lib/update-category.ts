import { CategoryClassification } from './category-classification';

export interface UpdateCategoryDto {
  name?: string;
  color?: string;
  icon?: string;
  classification?: CategoryClassification;
}
