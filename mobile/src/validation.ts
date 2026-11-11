// Simpleng check ng email: may pangalan, @, domain at tuldok (hal. juan@gmail.com).
// Ang backend pa rin ang huling magsusuri.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

// Mga rule ng password (pareho sa backend: Password::min(8)->mixedCase()->numbers()->symbols()).
export const PASSWORD_RULES = [
  { key: 'length', test: (p: string) => p.length >= 8 },
  { key: 'upper', test: (p: string) => /[A-Z]/.test(p) },
  { key: 'lower', test: (p: string) => /[a-z]/.test(p) },
  { key: 'number', test: (p: string) => /[0-9]/.test(p) },
  { key: 'symbol', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
] as const;

// Malakas na password: pasado lahat ng rule sa itaas (hal. Juan@1234).
export function isStrongPassword(password: string): boolean {
  return PASSWORD_RULES.every((r) => r.test(password));
}
