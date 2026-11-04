/// <reference types='vitest' />
import angular from '@analogjs/vite-plugin-angular';
import { defineConfig } from 'vite';

export default defineConfig(() => ({
  root: import.meta.dirname,
  cacheDir: '../../../node_modules/.vite/libs/dashboard/feature-shell',
  resolve: { tsconfigPaths: true },
  plugins: [
    // the vite configs only run the tests; without it, the plugin looks for a
    // tsconfig.app.json when Nx loads the config outside of Vitest
    angular({ tsconfig: './tsconfig.spec.json' }),
  ],
  // Uncomment this if you are using workers.
  // worker: {
  //  plugins: [],
  // },
  test: {
    name: 'libs-dashboard-feature-shell',
    watch: false,
    globals: true,
    environment: 'jsdom',
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    setupFiles: ['src/test-setup.ts'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: '../../../coverage/libs/dashboard/feature-shell',
      provider: 'v8' as const,
    },
  },
}));
