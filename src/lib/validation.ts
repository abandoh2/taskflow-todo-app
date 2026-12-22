const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Email address is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
  return null;
}

export function validatePassword(password: string, { isSignup = false } = {}): string | null {
  if (!password) return 'Password is required.';
  if (isSignup && password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  return null;
}

export function validateListName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return 'List name cannot be empty.';
  if (trimmed.length > 120) return 'List name must be 120 characters or fewer.';
  return null;
}

export function validateTaskTitle(title: string): string | null {
  const trimmed = title.trim();
  if (!trimmed) return 'Task text cannot be empty.';
  if (trimmed.length > 300) return 'Task text must be 300 characters or fewer.';
  return null;
}

export function isTaskOverdue(dueDate: string | null, isCompleted: boolean): boolean {
  if (!dueDate || isCompleted) return false;
  const today = new Date();
  const todayStr = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');
  return dueDate < todayStr;
}

export function mapAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please try again.';
  }
  if (lower.includes('user already registered') || lower.includes('already exists')) {
    return 'An account with this email already exists. Please log in instead.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address via the link sent to your inbox before logging in.';
  }
  if (lower.includes('rate limit')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  return message || 'Something went wrong. Please try again.';
}
