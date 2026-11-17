import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'pestwatch_token';

export async function saveToken(token: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function getToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function clearToken() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}
// "Remember me": email lang ang tinatandaan (hindi ang password o ang session),
// para mapunan ito sa Login sa susunod na pagbukas ng app.
const EMAIL_KEY = 'pestwatch_remembered_email';

export async function saveRememberedEmail(email: string) {
  await SecureStore.setItemAsync(EMAIL_KEY, email.trim());
}

export async function getRememberedEmail() {
  return SecureStore.getItemAsync(EMAIL_KEY);
}

export async function clearRememberedEmail() {
  await SecureStore.deleteItemAsync(EMAIL_KEY);
}
