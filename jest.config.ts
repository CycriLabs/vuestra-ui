const { getJestProjects } = require('@nx/jest');

export default {
  projects: [
    ...getJestProjects(),
    '<rootDir>/apps/eam-js',
    '<rootDir>/libs/components',
    '<rootDir>/libs/projects/feature-shell',
    '<rootDir>/libs/projects/api',
    '<rootDir>/libs/projects/data-access',
    '<rootDir>/libs/projects/ui',
    '<rootDir>/libs/utilities',
    '<rootDir>/libs/core',
    '<rootDir>/libs/users/api',
    '<rootDir>/libs/users/ui',
    '<rootDir>/libs/users/feature-shell',
    '<rootDir>/libs/dashboard/feature-shell',
    '<rootDir>/libs/settings/feature-shell',
    '<rootDir>/libs/auth/api',
    '<rootDir>/libs/auth/data-access',
    '<rootDir>/libs/auth/ui',
    '<rootDir>/libs/auth/feature-shell',
  ],
};
