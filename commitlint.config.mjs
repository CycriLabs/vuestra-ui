const Configuration = {
  /*
   * Resolve and load @commitlint/config-conventional from node_modules.
   * Referenced packages must be installed
   */
  extends: ['@commitlint/config-conventional'],

  rules: {
    'scope-empty': [1, 'never'],
    'scope-enum': [
      1,
      'always',
      [
        '*',
        'vuestra',
        'horizons',
        'access',
        'agent-sessions',
        'attachments',
        'batches',
        'blog',
        'charts',
        'comments',
        'components',
        'core',
        'dashboard',
        'documents',
        'finances',
        'notes',
        'persons',
        'pro',
        'projects',
        'settings',
        'styles',
        'tickets',
        'users',
        'utilities',
      ],
    ],
    // Custom rule to enforce ticket number at the end of subject
    'subject-ticket-format': [1, 'always'],
  },
  plugins: [
    {
      rules: {
        'subject-ticket-format': ({ subject }) => {
          if (!subject) {
            return [false, 'Subject cannot be empty'];
          }

          // Regex to match ticket number in brackets at the end
          // Format: (LETTERS-NUMBERS) at the end of the subject
          const ticketPattern = /\s\(#\d+\)$/;
          return [
            ticketPattern.test(subject),
            `Subject must end with a ticket number in the format "(#123)"`,
          ];
        },
      },
    },
  ],
};

export default Configuration;
