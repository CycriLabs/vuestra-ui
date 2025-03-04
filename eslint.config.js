const nx = require('@nx/eslint-plugin');

module.exports = [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  ...nx.configs['flat/javascript'],
  {
    ignores: ['**/dist'],
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: true,
          allow: ['^.*/eslint(\\.base)?\\.config\\.[cm]?js$'],
          depConstraints: [
            {
              sourceTag: 'type:lib',
              onlyDependOnLibsWithTags: ['type:lib'],
            },
            {
              sourceTag: 'type:api',
              onlyDependOnLibsWithTags: ['type:lib', 'type:api'],
            },
            {
              sourceTag: 'type:util',
              onlyDependOnLibsWithTags: ['type:lib', 'type:api', 'type:util'],
            },
            {
              sourceTag: 'type:data-access',
              onlyDependOnLibsWithTags: [
                'type:lib',
                'type:api',
                'type:util',
                'type:data-access',
              ],
            },
            {
              sourceTag: 'type:ui',
              onlyDependOnLibsWithTags: [
                'type:lib',
                'type:api',
                'type:util',
                'type:ui',
              ],
            },
            {
              sourceTag: 'type:shared-feature',
              onlyDependOnLibsWithTags: [
                'type:lib',
                'type:api',
                'type:util',
                'type:data-access',
                'type:ui',
                'type:shared-feature',
              ],
            },
            {
              sourceTag: 'type:feature',
              onlyDependOnLibsWithTags: [
                'type:lib',
                'type:api',
                'type:util',
                'type:data-access',
                'type:ui',
                'type:shared-feature',
              ],
            },
            {
              sourceTag: 'type:app',
              onlyDependOnLibsWithTags: [
                'type:lib',
                'type:api',
                'type:util',
                'type:data-access',
                'type:ui',
                'type:shared-feature',
                'type:feature',
              ],
            },
            {
              sourceTag: '*',
              onlyDependOnLibsWithTags: ['*'],
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    // Override or add rules here
    rules: {},
  },
];
