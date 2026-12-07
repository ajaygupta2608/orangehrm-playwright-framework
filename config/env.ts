import dotenv from 'dotenv';
import path from 'path';

// Load the .env file from the project root (ignored if the file doesn't exist, e.g. in CI)
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

/**
 * Reads a required variable or fails immediately with a clear message.
 * Failing early is better than a confusing error 30 seconds into a test.
 */
function getRequired(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Missing environment variable "${name}". ` +
        `Copy .env.example to .env and fill in the values (in CI, set it as a GitHub variable/secret).`,
    );
  }
  return value;
}

export const env = {
  baseUrl: getRequired('BASE_URL'),
  adminUsername: getRequired('ADMIN_USERNAME'),
  adminPassword: getRequired('ADMIN_PASSWORD'),
  isCI: !!process.env.CI,
} as const;
