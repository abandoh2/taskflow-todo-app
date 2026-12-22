import { describe, expect, it } from 'vitest';
import {
  isTaskOverdue,
  mapAuthError,
  validateEmail,
  validateListName,
  validatePassword,
  validateTaskTitle,
} from '../lib/validation';

describe('validation helpers', () => {
  it('validates email addresses', () => {
    expect(validateEmail('')).toBeTruthy();
    expect(validateEmail('not-an-email')).toBeTruthy();
    expect(validateEmail('user@example.com')).toBeNull();
  });

  it('validates passwords for login and signup', () => {
    expect(validatePassword('')).toBeTruthy();
    expect(validatePassword('123', { isSignup: true })).toBeTruthy();
    expect(validatePassword('123456', { isSignup: true })).toBeNull();
    expect(validatePassword('123', { isSignup: false })).toBeNull();
  });

  it('validates list names and task titles', () => {
    expect(validateListName('   ')).toBeTruthy();
    expect(validateListName('Work')).toBeNull();
    expect(validateTaskTitle('')).toBeTruthy();
    expect(validateTaskTitle('Buy milk')).toBeNull();
  });

  it('detects overdue incomplete tasks', () => {
    expect(isTaskOverdue('2020-01-01', false)).toBe(true);
    expect(isTaskOverdue('2020-01-01', true)).toBe(false);
    expect(isTaskOverdue(null, false)).toBe(false);
  });

  it('maps Supabase auth errors to friendly messages', () => {
    expect(mapAuthError('Invalid login credentials')).toMatch(/incorrect/i);
    expect(mapAuthError('User already registered')).toMatch(/already exists/i);
  });
});
