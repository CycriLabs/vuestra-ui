import {
  CategoryClassification,
  CategoryClassifications,
  CategoryDto,
} from '@vuestra/finances/api';

export interface CategoryNode {
  category: CategoryDto;
  children: CategoryDto[];
}

export interface CategoryGroup {
  classification: CategoryClassification;
  nodes: CategoryNode[];
}

/**
 * Arranges categories as root categories with their subcategories, grouped by
 * classification. Subcategories whose root is missing are shown as roots.
 */
export function buildCategoryTree(categories: CategoryDto[]): CategoryGroup[] {
  const ids = new Set(categories.map(category => category.id));
  const children = new Map<string, CategoryDto[]>();
  for (const category of categories) {
    if (category.parentId && ids.has(category.parentId)) {
      children.set(category.parentId, [
        ...(children.get(category.parentId) ?? []),
        category,
      ]);
    }
  }

  const roots = categories.filter(
    category => !category.parentId || !ids.has(category.parentId)
  );
  return CategoryClassifications.map(classification => ({
    classification,
    nodes: roots
      .filter(root => root.classification === classification)
      .map(root => ({ category: root, children: children.get(root.id) ?? [] })),
  })).filter(group => group.nodes.length > 0);
}
