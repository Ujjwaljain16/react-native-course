export type AuthMode = 'signup' | 'signin';

export type AuthFormInput = {
  mode: AuthMode;
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type AuthFormResult =
  | {
      ok: true;
      mode: AuthMode;
      fullName: string;
      email: string;
      password: string;
    }
  | {
      ok: false;
      error: string;
    };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_SIGNUP_PASSWORD_LENGTH = 8;

// Trims display name and email only. Passwords are NEVER trimmed or altered
// because leading/trailing spaces may be intentional characters.
export function validateAuthForm(input: AuthFormInput): AuthFormResult {
  const email = input.email.trim();
  const fullName = input.fullName.trim();
  const { password, confirmPassword, mode } = input;

  if (mode === 'signup' && fullName.length === 0) {
    return { ok: false, error: 'Please enter your full name.' };
  }

  if (email.length === 0) {
    return { ok: false, error: 'Please enter your email address.' };
  }

  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  if (password.length === 0) {
    return { ok: false, error: 'Please enter your password.' };
  }

  if (mode === 'signup') {
    if (password.length < MIN_SIGNUP_PASSWORD_LENGTH) {
      return {
        ok: false,
        error: `Password must be at least ${MIN_SIGNUP_PASSWORD_LENGTH} characters long.`,
      };
    }

    if (confirmPassword.length === 0) {
      return { ok: false, error: 'Please confirm your password.' };
    }

    if (password !== confirmPassword) {
      return { ok: false, error: 'Passwords do not match.' };
    }
  }

  return {
    ok: true,
    mode,
    fullName,
    email,
    password,
  };
}
