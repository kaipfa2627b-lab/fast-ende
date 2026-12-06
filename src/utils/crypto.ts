const STORAGE_PREFIX = 'skoolz_pin_hash_';

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function hashPin(pin: string, salt?: Uint8Array): Promise<string> {
  const activeSalt = salt ?? crypto.getRandomValues(new Uint8Array(16));
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: activeSalt.buffer as ArrayBuffer,
      iterations: 100_000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  const derivedBytes = new Uint8Array(derivedBits);
  return `${toBase64(activeSalt)}:${toBase64(derivedBytes)}`;
}

export async function verifyPinHash(pin: string, storedRecord: string): Promise<boolean> {
  const parts = storedRecord.split(':');
  if (parts.length !== 2) return false;
  try {
    const salt = fromBase64(parts[0]);
    const expected = await hashPin(pin, salt);
    if (expected.length !== storedRecord.length) return false;
    let diff = 0;
    for (let i = 0; i < expected.length; i++) {
      diff |= expected.charCodeAt(i) ^ storedRecord.charCodeAt(i);
    }
    return diff === 0;
  } catch {
    return false;
  }
}

export function getStoredPinHash(uid: string): string | null {
  return localStorage.getItem(`${STORAGE_PREFIX}${uid}`);
}

export function setStoredPinHash(uid: string, hash: string): void {
  localStorage.setItem(`${STORAGE_PREFIX}${uid}`, hash);
}

export const TEST_BYPASS_PIN = '123123';
