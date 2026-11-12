import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

import { aiApi } from './aiApi';
import { api } from './api';
import { AI_URL, API_URL } from './config';

// ---------------------------------------------------------------------------------------
// Address ng server (laptop) na puwedeng palitan SA LOOB ng app, para hindi na kailangang
// mag-build ulit ng APK kapag nagbago ang IP ng laptop (iba ang Wi-Fi o hotspot).
// Naka-save sa phone; kapag wala, ang address sa config.ts / eas.json ang gamit.
// ---------------------------------------------------------------------------------------

const KEY = 'pestwatch_server_host';
const API_PORT = 8000;
const AI_PORT = 8001;

export type ServerUrls = { api: string; ai: string };

let custom: string | null = null;

// "192.168.1.3", "http://192.168.1.3:8000/api/v1" o "laptop.local" -> "192.168.1.3"
export function cleanHost(input: string): string {
  return input
    .trim()
    .replace(/^[a-z]+:\/\//i, '')
    .replace(/[/?#].*$/, '')
    .replace(/:\d+$/, '');
}

export function urlsFor(host: string): ServerUrls {
  return { api: `http://${host}:${API_PORT}/api/v1`, ai: `http://${host}:${AI_PORT}` };
}

function apply(urls: ServerUrls) {
  api.defaults.baseURL = urls.api;
  aiApi.defaults.baseURL = urls.ai;
}

// Kasalukuyang gamit: ang naka-save na host, o ang default
export function currentUrls(): ServerUrls {
  return custom ? urlsFor(custom) : { api: API_URL, ai: AI_URL };
}

export function customHost(): string | null {
  return custom;
}

// Ang host lang mula sa default na API URL (pang-placeholder sa input)
export function defaultHost(): string {
  return cleanHost(API_URL);
}

// Tinatawag isang beses bago ang unang request (sa AuthProvider)
export async function loadServerHost() {
  try {
    custom = await SecureStore.getItemAsync(KEY);
  } catch {
    custom = null;
  }
  if (custom) {
    apply(urlsFor(custom));
  }
}

export async function saveServerHost(host: string | null) {
  custom = host ? cleanHost(host) : null;
  if (custom) {
    await SecureStore.setItemAsync(KEY, custom);
  } else {
    await SecureStore.deleteItemAsync(KEY);
  }
  apply(currentUrls());
}

// Subukan kung maaabot ang backend at ang AI service sa host na ito
export async function testServer(host: string): Promise<{ api: boolean; ai: boolean }> {
  const urls = urlsFor(cleanHost(host));
  const check = (url: string) =>
    axios
      .get(url, { timeout: 6000, headers: { Accept: 'application/json' } })
      .then(() => true)
      .catch((e) => Boolean(e?.response)); // may sumagot (kahit 401/404) = naaabot ang server
  const [apiOk, aiOk] = await Promise.all([check(`${urls.api}/pests`), check(`${urls.ai}/`)]);
  return { api: apiOk, ai: aiOk };
}
