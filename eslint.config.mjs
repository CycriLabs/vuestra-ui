import angularTemplate from '@angular-eslint/eslint-plugin-template';
import angularTemplateParser from '@angular-eslint/template-parser';
import nx from '@nx/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import { importX } from 'eslint-plugin-import-x';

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
              notDependOnLibsWithTags: ['scope:components', 'scope:pro'],
              bannedExternalImports: [
                '@jsverse/transloco',
                '@tanstack/angular-query-experimental',
              ],
            },
            {
              sourceTag: 'type:util',
              onlyDependOnLibsWithTags: ['type:lib', 'type:api', 'type:util'],
              notDependOnLibsWithTags: ['scope:components', 'scope:pro'],
              bannedExternalImports: [
                '@jsverse/transloco',
                '@tanstack/angular-query-experimental',
              ],
            },
            {
              sourceTag: 'type:data-access',
              onlyDependOnLibsWithTags: [
                'type:lib',
                'type:api',
                'type:util',
                'type:data-access',
              ],
              notDependOnLibsWithTags: ['scope:components', 'scope:pro'],
              bannedExternalImports: [
                '@jsverse/transloco',
                '@tanstack/angular-query-experimental',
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
              bannedExternalImports: [
                '@jsverse/transloco',
                '@tanstack/angular-query-experimental',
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
              bannedExternalImports: [
                '@jsverse/transloco',
                '@tanstack/angular-query-experimental',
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
              bannedExternalImports: [
                '@jsverse/transloco',
                '@tanstack/angular-query-experimental',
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
              bannedExternalImports: [
                '@jsverse/transloco',
                '@tanstack/angular-query-experimental',
              ],
            },
            {
              sourceTag: 'scope:core',
              onlyDependOnLibsWithTags: ['scope:core'],
            },
            {
              sourceTag: 'scope:components',
              onlyDependOnLibsWithTags: [
                'scope:core',
                'scope:components',
                'type:lib',
              ],
              notDependOnLibsWithTags: ['scope:pro'],
            },
            {
              sourceTag: 'scope:pro',
              onlyDependOnLibsWithTags: [
                'scope:core',
                'scope:components',
                'scope:pro',
                'type:lib',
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
    plugins: { 'import-x': importX },
    rules: {
      'import-x/newline-after-import': 'error',
      'import-x/order': ['error', { 'newlines-between': 'never' }],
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
      'max-lines': [
        'warn',
        {
          max: 300,
          skipBlankLines: true,
          skipComments: true,
        },
      ],
    },
  },
  {
    files: ['**/*.spec.ts', '**/*.spec.js'],
    rules: {
      'max-lines': 'off',
    },
  },
  {
    files: ['**/*.html'],
    languageOptions: {
      parser: angularTemplateParser,
    },
    plugins: {
      '@angular-eslint/template': angularTemplate,
    },
    rules: {
      '@angular-eslint/template/attributes-order': [
        'error',
        {
          alphabetical: true,
        },
      ],
      '@angular-eslint/template/no-inline-styles': [
        'warn',
        {
          allowBindToStyle: true,
        },
      ],
      '@angular-eslint/template/prefer-self-closing-tags': ['error'],
      '@angular-eslint/template/prefer-contextual-for-variables': [
        'error',
        {
          allowedAliases: {
            $even: ['isEven'],
            $odd: ['isOdd'],
          },
        },
      ],
      '@angular-eslint/template/prefer-control-flow': ['error'],
      '@angular-eslint/template/prefer-static-string-properties': ['error'],
    },
  },
  {
    files: ['**/*.ts'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        // the tsconfig of each file instead of one program of the whole repo
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      '@angular-eslint/template': angularTemplate,
    },
    processor: '@angular-eslint/template/extract-inline-html',
    rules: {
      '@angular-eslint/prefer-inject': ['error'],
      '@angular-eslint/prefer-signals': ['error'],
      '@angular-eslint/no-duplicates-in-metadata-arrays': ['error'],
      '@angular-eslint/no-uncalled-signals': ['error'],
      '@angular-eslint/prefer-on-push-component-change-detection': [
        'error',
        {
          allowExplicitOnPush: false,
        },
      ],
      '@angular-eslint/sort-keys-in-type-decorator': [
        'error',
        {
          Component: [
            'selector',
            'imports',
            'standalone',
            'template',
            'templateUrl',
            'styleUrl',
            'encapsulation',
            'changeDetection',
            'providers',
            'host',
          ],
        },
      ],
      '@angular-eslint/sort-lifecycle-methods': ['error'],
      '@angular-eslint/prefer-output-emitter-ref': ['error'],
      '@angular-eslint/prefer-output-readonly': ['error'],
      '@angular-eslint/prefer-host-metadata-property': ['error'],
      '@angular-eslint/prefer-service-decorator': ['error'],
      '@angular-eslint/prefer-standalone': ['error'],
      '@angular-eslint/use-component-view-encapsulation': 'warn',
    },
  },
];
