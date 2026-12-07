import { randomBytes } from 'crypto';

/**
 * Short random string, safe to use in parallel tests.
 * Example: "lx3k9a-4f2a1c"
 */
export function uniqueSuffix(): string {
  return `${Date.now().toString(36)}-${randomBytes(3).toString('hex')}`;
}

/**
 * Builds a unique username. OrangeHRM allows 5 to 40 characters.
 * Example: uniqueUsername('qa_user') -> "qa_user_lx3k9a-4f2a1c"
 */
export function uniqueUsername(prefix = 'qa_user'): string {
  return `${prefix}_${uniqueSuffix()}`.slice(0, 40);
}

/**
 * Makes plain text safe to use inside a RegExp.
 * Handy when asserting on text that may contain characters like "." or "(".
 */
export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
