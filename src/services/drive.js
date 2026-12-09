import { APP_CONFIG } from '../config.js';

const GIS_SRC = 'https://accounts.google.com/gsi/client';
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const BACKUP_NAME = APP_CONFIG.backup.fileName;
const rawClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '').trim();

export class DriveError extends Error {
  constructor(code, message, cause) {
    super(message);
    this.name = 'DriveError';
    this.code = code;
    this.cause = cause;
  }
}

function isConfiguredClientId(value) {
  return Boolean(value) && value.endsWith('.apps.googleusercontent.com') && !value.includes('XXXX');
}

export class DriveService {
  constructor() {
    this.clientId = isConfiguredClientId(rawClientId) ? rawClientId : '';
    this.token = null;
    this.expiresAt = 0;
    this.tokenClient = null;
    this.gisPromise = null;
    this.pending = null;
  }

  get configured() {
    return Boolean(this.clientId);
  }

  get signedIn() {
    return Boolean(this.token && Date.now() < this.expiresAt);
  }

  loadGis() {
    if (window.google?.accounts?.oauth2) return Promise.resolve(window.google);
    if (this.gisPromise) return this.gisPromise;
    this.gisPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-duplostim-gis]');
      if (existing) {
        existing.addEventListener('load', () => resolve(window.google), { once: true });
        existing.addEventListener('error', () => reject(new DriveError('gis', 'Google Identity failed to load')), {
          once: true,
        });
        return;
      }
      const script = document.createElement('script');
      script.src = GIS_SRC;
      script.async = true;
      script.defer = true;
      script.dataset.duplostimGis = 'true';
      script.onload = () => resolve(window.google);
      script.onerror = () => reject(new DriveError('gis', 'Google Identity failed to load'));
      document.head.append(script);
    });
    return this.gisPromise;
  }

  async signIn() {
    if (!this.configured) throw new DriveError('not-configured', 'Google Drive is not configured');
    if (this.signedIn) return this.token;
    const google = await this.loadGis();
    if (!google?.accounts?.oauth2) throw new DriveError('gis', 'Google Identity is unavailable');

    if (!this.tokenClient) {
      this.tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: this.clientId,
        scope: DRIVE_SCOPE,
        callback: (response) => {
          if (!this.pending) return;
          const { resolve, reject, timer } = this.pending;
          this.pending = null;
          clearTimeout(timer);
          if (response?.error) {
            reject(new DriveError('auth', response.error_description || response.error));
            return;
          }
          this.token = response.access_token;
          this.expiresAt = Date.now() + Math.max(60, Number(response.expires_in) || 3600) * 1000 - 60_000;
          resolve(this.token);
        },
      });
    }

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending = null;
        reject(new DriveError('auth-timeout', 'Google sign-in timed out'));
      }, 120_000);
      this.pending = { resolve, reject, timer };
      try {
        this.tokenClient.requestAccessToken();
      } catch (error) {
        clearTimeout(timer);
        this.pending = null;
        reject(new DriveError('auth', 'Google sign-in could not start', error));
      }
    });
  }

  disconnect() {
    const token = this.token;
    this.token = null;
    this.expiresAt = 0;
    try {
      if (token && window.google?.accounts?.oauth2?.revoke) {
        window.google.accounts.oauth2.revoke(token, () => {});
      }
    } catch {
      // Revoking is best-effort; the local token is already discarded.
    }
  }

  ensureToken() {
    if (!this.signedIn) throw new DriveError('auth', 'Sign in with Google first');
    return this.token;
  }

  async driveFetch(url, options = {}) {
    const token = this.ensureToken();
    const response = await fetch(url, {
      ...options,
      headers: {
        ...(options.headers ?? {}),
        Authorization: `Bearer ${token}`,
      },
    });
    if (response.status === 401) {
      this.token = null;
      this.expiresAt = 0;
      throw new DriveError('auth-expired', 'The Google session expired');
    }
    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new DriveError('drive', `Drive request failed (${response.status})`, detail);
    }
    return response;
  }

  async findBackupFile() {
    const params = new URLSearchParams({
      spaces: 'appDataFolder',
      q: `name='${BACKUP_NAME}' and trashed=false`,
      fields: 'files(id,name,modifiedTime,size)',
      orderBy: 'modifiedTime desc',
      pageSize: '1',
    });
    const response = await this.driveFetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`);
    const payload = await response.json();
    return payload.files?.[0] ?? null;
  }

  async backup(data) {
    this.ensureToken();
    const json = JSON.stringify(data);
    const existing = await this.findBackupFile();
    if (existing) {
      const response = await this.driveFetch(
        `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(existing.id)}?uploadType=media&fields=id,modifiedTime`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: json,
        },
      );
      return response.json();
    }

    const boundary = `duplostim_${Date.now().toString(36)}`;
    const metadata = { name: BACKUP_NAME, parents: ['appDataFolder'] };
    const body = [
      `--${boundary}`,
      'Content-Type: application/json; charset=UTF-8',
      '',
      JSON.stringify(metadata),
      `--${boundary}`,
      'Content-Type: application/json',
      '',
      json,
      `--${boundary}--`,
      '',
    ].join('\r\n');
    const response = await this.driveFetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,modifiedTime',
      {
        method: 'POST',
        headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
        body,
      },
    );
    return response.json();
  }

  async restore() {
    this.ensureToken();
    const file = await this.findBackupFile();
    if (!file) return null;
    const response = await this.driveFetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}?alt=media`,
    );
    try {
      return { data: await response.json(), file };
    } catch (error) {
      throw new DriveError('corrupt-backup', 'The Drive backup is not valid JSON', error);
    }
  }
}
