// Simpleng check ng email: may pangalan, @, domain at tuldok (hal. juan@gmail.com).
// Ang backend pa rin ang huling magsusuri.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

// Malakas na password: 8+ na character, may malaking titik, maliit na titik, numero at simbolo
// (hal. Juan@1234). Pareho ito sa rule ng backend (Password::min(8)->mixedCase()->numbers()->symbols()).
export function isStrongPassword(password: string): boolean {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}
