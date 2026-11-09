// Simpleng check ng email: may pangalan, @, domain at tuldok (hal. juan@gmail.com).
// Ang backend pa rin ang huling magsusuri.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}
