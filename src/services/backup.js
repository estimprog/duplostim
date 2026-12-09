import { APP_CONFIG } from '../config.js';

export const BACKUP_FORMAT = 'duplostim-backup';
export const BACKUP_VERSION = 1;
export const KDF_ITERATIONS = 310_000;

export class BackupError extends Error {
  constructor(code, message, cause) {
    super(message);
    this.name = 'BackupError';
    this.code = code;
    this.cause = cause;
  }
}

function getCrypto() {
  if (!globalThis.crypto?.subtle) throw new BackupError('crypto-unavailable', 'Web Crypto is not available');
  return globalThis.crypto;
}

function bytesToBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function compress(bytes) {
  if (typeof CompressionStream === 'undefined') return { bytes, compression: 'none' };
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
  return { bytes: new Uint8Array(await new Response(stream).arrayBuffer()), compression: 'gzip' };
}

async function decompress(bytes, compression) {
  if (compression === 'none') return bytes;
  if (compression !== 'gzip' || typeof DecompressionStream === 'undefined') {
    throw new BackupError('unsupported-compression', 'Unsupported backup compression');
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function deriveKey(password, salt, iterations) {
  const crypto = getCrypto();
  const encoder = new TextEncoder();
  const baseKey = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveKey',
  ]);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

function parseEnvelope(text) {
  let envelope;
  try {
    envelope = typeof text === 'string' ? JSON.parse(text) : text;
  } catch (error) {
    throw new BackupError('invalid-file', 'The backup is not valid JSON', error);
  }
  if (!envelope || envelope.format !== BACKUP_FORMAT) {
    throw new BackupError('invalid-file', 'This is not a DuploStim backup');
  }
  if (Number(envelope.version) > BACKUP_VERSION) {
    throw new BackupError('unsupported-version', 'This backup was made by a newer DuploStim version');
  }
  if (typeof envelope.payload !== 'string' || !envelope.payload) {
    throw new BackupError('invalid-file', 'The backup payload is missing');
  }
  return envelope;
}

export function inspectBackup(text) {
  const envelope = parseEnvelope(text);
  return {
    format: envelope.format,
    version: envelope.version,
    encrypted: Boolean(envelope.encrypted),
    compression: envelope.compression ?? 'none',
    iterations: Number(envelope.kdf?.iterations) || 0,
    exportedAt: envelope.exportedAt ?? null,
  };
}

export async function createBackupEnvelope(data, { password = '' } = {}) {
  const crypto = getCrypto();
  const exportedAt = new Date().toISOString();
  const text = JSON.stringify({
    ...data,
    app: APP_CONFIG.name,
    schemaVersion: BACKUP_VERSION,
    exportedAt,
    appVersion: APP_CONFIG.version,
  });
  const packed = await compress(new TextEncoder().encode(text));
  const base = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    app: APP_CONFIG.name,
    exportedAt,
    encrypted: Boolean(password),
    compression: packed.compression,
  };

  if (!password) {
    return {
      ...base,
      payload: bytesToBase64(packed.bytes),
    };
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt, KDF_ITERATIONS);
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, packed.bytes);
  return {
    ...base,
    kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations: KDF_ITERATIONS, salt: bytesToBase64(salt) },
    cipher: { name: 'AES-GCM', iv: bytesToBase64(iv) },
    payload: bytesToBase64(new Uint8Array(encrypted)),
  };
}

export async function readBackupEnvelope(text, { password = '' } = {}) {
  const envelope = parseEnvelope(text);
  let packedBytes;
  try {
    packedBytes = base64ToBytes(envelope.payload);
  } catch (error) {
    throw new BackupError('invalid-file', 'The backup payload is damaged', error);
  }
  let plainBytes;

  if (envelope.encrypted) {
    if (!password) throw new BackupError('password-required', 'This backup needs a password');
    let salt;
    let iv;
    try {
      salt = base64ToBytes(envelope.kdf?.salt ?? '');
      iv = base64ToBytes(envelope.cipher?.iv ?? '');
    } catch (error) {
      throw new BackupError('invalid-file', 'Encryption metadata is invalid', error);
    }
    const iterations = Number(envelope.kdf?.iterations) || KDF_ITERATIONS;
    if (salt.length !== 16 || iv.length !== 12) {
      throw new BackupError('invalid-file', 'Encryption metadata is invalid');
    }
    if (iterations < 50_000 || iterations > 1_000_000) {
      throw new BackupError('invalid-file', 'Unsupported key derivation settings');
    }
    const key = await deriveKey(password, salt, iterations);
    try {
      const decrypted = await getCrypto().subtle.decrypt({ name: 'AES-GCM', iv }, key, packedBytes);
      plainBytes = new Uint8Array(decrypted);
    } catch (error) {
      throw new BackupError('wrong-password', 'Wrong password or damaged backup', error);
    }
  } else {
    plainBytes = packedBytes;
  }

  let textPayload;
  try {
    const unpacked = await decompress(plainBytes, envelope.compression ?? 'none');
    textPayload = new TextDecoder().decode(unpacked);
  } catch (error) {
    if (error instanceof BackupError) throw error;
    throw new BackupError('corrupt', 'The backup could not be unpacked', error);
  }

  let payload;
  try {
    payload = JSON.parse(textPayload);
  } catch (error) {
    throw new BackupError('corrupt', 'The backup content is damaged', error);
  }
  if (!payload || ![APP_CONFIG.name, 'DuploStim'].includes(payload.app)) {
    throw new BackupError('invalid-file', 'The backup belongs to another app');
  }
  if (Number(payload.schemaVersion) > BACKUP_VERSION) {
    throw new BackupError('unsupported-version', 'This backup was made by a newer DuploStim version');
  }
  return payload;
}

export function backupFileName(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0');
  return `duplostim-backup-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}.duplostim`;
}
