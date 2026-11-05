import { CategoryDto } from '@vuestra/finances/api';
import { buildCategoryTree } from './category-tree';

function category(
  id: string,
  classification: CategoryDto['classification'],
  parentId?: string
): CategoryDto {
  return {
    id,
    name: id,
    color: '#000',
    icon: 'category',
    classification,
    parentId,
    creator: '',
    created: '',
    updated: '',
  };
}

describe('buildCategoryTree', () => {
  it('groups roots by classification with their subcategories', () => {
    const groups = buildCategoryTree([
      category('food', 'EXPENSE'),
      category('salary', 'INCOME'),
      category('groceries', 'EXPENSE', 'food'),
    ]);

    expect(groups.map(group => group.classification)).toEqual([
      'INCOME',
      'EXPENSE',
    ]);
    expect(groups[1].nodes).toEqual([
      {
        category: expect.objectContaining({ id: 'food' }),
        children: [expect.objectContaining({ id: 'groceries' })],
      },
    ]);
  });

  it('shows subcategories of unknown roots as roots', () => {
    const groups = buildCategoryTree([category('orphan', 'EXPENSE', 'gone')]);

    expect(groups[0].nodes[0].category.id).toBe('orphan');
  });

  it('omits empty classifications', () => {
    expect(buildCategoryTree([])).toEqual([]);
  });
});
