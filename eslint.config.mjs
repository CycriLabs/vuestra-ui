import nx from '@nx/eslint-plugin';

export default [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  ...nx.configs['flat/javascript'],
  {
    ignores: [
      '**/dist',
      '**/vite.config.*.timestamp*',
      '**/vitest.config.*.timestamp*',
    ],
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
    files: [
      '**/*.ts',
      '**/*.tsx',
      '**/*.cts',
      '**/*.mts',
      '**/*.js',
      '**/*.jsx',
      '**/*.cjs',
      '**/*.mjs',
    ],
    // Override or add rules here
    rules: {
      'no-console': 'error',
    },
  },
];
