/**
 * The birthday page's content is sealed at build time (scripts/seal-gift.mjs)
 * with a key derived from its passcode, so neither the passcode nor the
 * content appear in the files the site ships.
 *
 * SHA-256 is written out here rather than taken from WebCrypto, which only
 * exists on HTTPS: the page has to open on a plain-HTTP host too.
 *
 *   key       = H(salt ‖ passcode), then `rounds` − 1 times H(key ‖ salt)
 *   check     = H(key ‖ "gift-check")
 *   block i   = H(key ‖ uint32be(i)), XORed over the JSON payload
 *
 * Keep this in step with scripts/seal-gift.mjs.
 */

export type Sealed = {
  v: 1;
  salt: string;
  rounds: number;
  check: string;
  data: string;
  /** Shown on the lock screen, so it is not sealed. */
  hint: string | null;
};

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

const W = new Uint32Array(64);

const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

export function sha256(data: Uint8Array): Uint8Array {
  const length = data.length;
  const buffer = new Uint8Array(((length + 9 + 63) >> 6) << 6);
  buffer.set(data);
  buffer[length] = 0x80;
  const view = new DataView(buffer.buffer);
  const bits = length * 8;
  view.setUint32(buffer.length - 8, Math.floor(bits / 0x100000000));
  view.setUint32(buffer.length - 4, bits >>> 0);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  for (let offset = 0; offset < buffer.length; offset += 64) {
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(offset + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = W[i - 15];
      const b = W[i - 2];
      const s0 = rotr(a, 7) ^ rotr(a, 18) ^ (a >>> 3);
      const s1 = rotr(b, 17) ^ rotr(b, 19) ^ (b >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g;
      g = f;
      f = e;
      e = (d + t1) | 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) | 0;
    }

    h0 = (h0 + a) | 0;
    h1 = (h1 + b) | 0;
    h2 = (h2 + c) | 0;
    h3 = (h3 + d) | 0;
    h4 = (h4 + e) | 0;
    h5 = (h5 + f) | 0;
    h6 = (h6 + g) | 0;
    h7 = (h7 + h) | 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  [h0, h1, h2, h3, h4, h5, h6, h7].forEach((word, i) => outView.setUint32(i * 4, word));
  return out;
}

const utf8 = (text: string) => new TextEncoder().encode(text);

function concat(...parts: Uint8Array[]) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function fromBase64(text: string) {
  const binary = atob(text);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

function toBase64(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function equal(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

function deriveKey(passcode: string, salt: Uint8Array, rounds: number) {
  let key = sha256(concat(salt, utf8(passcode)));
  const buffer = new Uint8Array(32 + salt.length);
  buffer.set(salt, 32);
  for (let i = 1; i < rounds; i++) {
    buffer.set(key, 0);
    key = sha256(buffer);
  }
  return key;
}

function open<T>(sealed: Sealed, key: Uint8Array): T | null {
  if (!equal(sha256(concat(key, utf8("gift-check"))), fromBase64(sealed.check))) return null;

  const data = fromBase64(sealed.data);
  const block = new Uint8Array(36);
  block.set(key, 0);
  const counter = new DataView(block.buffer);
  for (let i = 0; i * 32 < data.length; i++) {
    counter.setUint32(32, i);
    const stream = sha256(block);
    const end = Math.min(32, data.length - i * 32);
    for (let j = 0; j < end; j++) data[i * 32 + j] ^= stream[j];
  }

  try {
    return JSON.parse(new TextDecoder().decode(data)) as T;
  } catch {
    return null;
  }
}

/** The content and a reusable key, or null when the passcode is wrong. */
export function unlock<T>(sealed: Sealed, passcode: string): { content: T; key: string } | null {
  const key = deriveKey(passcode, fromBase64(sealed.salt), sealed.rounds);
  const content = open<T>(sealed, key);
  return content ? { content, key: toBase64(key) } : null;
}

/** Re-open with a key kept from an earlier unlock (same visit). */
export function unlockWithKey<T>(sealed: Sealed, key: string): T | null {
  try {
    return open<T>(sealed, fromBase64(key));
  } catch {
    return null;
  }
}
