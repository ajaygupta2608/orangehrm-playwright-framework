import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  // Folders ESLint should never look at
  {
    ignores: [
      'node_modules/**',
      'playwright-report/**',
      'test-results/**',
      'blob-report/**',
      'playwright/.auth/**',
    ],
  },

  // Base JavaScript + TypeScript recommended rules
  js.configs.recommended,
  ...tseslint.configs.recommended,

  // Playwright rules, applied to test files only
  {
    ...playwright.configs['flat/recommended'],
    files: ['tests/**/*.ts'],
  },

  // Our own rules
  {
    files: ['**/*.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-console': 'warn', // use utils/logger.ts instead (Step 5)
    },
  },
  {
    files: ['tests/**/*.ts'],
    rules: {
      'playwright/no-focused-test': 'error', // blocks test.only
      'playwright/no-skipped-test': 'warn',
      'playwright/no-wait-for-timeout': 'error', // no hard sleeps
    },
  },

  // MUST be last: switches off rules that conflict with Prettier
  prettier,
);
