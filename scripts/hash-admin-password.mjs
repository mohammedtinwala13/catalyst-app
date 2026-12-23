// Helper to generate a PBKDF2-SHA-256 ADMIN_PASSWORD_HASH for Cloudflare secrets.
// Usage: node scripts/hash-admin-password.mjs "YourStrongPasswordHere"
import { webcrypto } from 'node:crypto';

const password = process.argv[2];
if (!password || password.length < 12) {
  console.error('Usage: node scripts/hash-admin-password.mjs "<password of at least 12 characters>"');
  process.exit(1);
}

const iterations = 100_000;
const salt = new Uint8Array(16);
webcrypto.getRandomValues(salt);

const encoder = new TextEncoder();
const keyMaterial = await webcrypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
const bits = await webcrypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, keyMaterial, 256);

const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
console.log(`pbkdf2$${iterations}$${toHex(salt)}$${toHex(bits)}`);
