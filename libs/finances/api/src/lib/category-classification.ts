export const CategoryClassifications = ['INCOME', 'EXPENSE'] as const;

export type CategoryClassification = (typeof CategoryClassifications)[number];

export const CategoryClassificationNames: Record<
  CategoryClassification,
  string
> = {
  INCOME: 'Income',
  EXPENSE: 'Expense',
};
